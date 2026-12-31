---
translation_locale: zh-hans
translation_source: /reference/norito.md
translation_source_hash: 38f263305df28e815e6c35a8f6d34e3b1017de3626f7c86ded2a01d33a0ae1e9
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Norito {#norito}

Norito 是 Iroha 的规范序列化层。当对等节点、SDK、CLI 工具、Torii、Kura 和生成的构件需要对完全相同的载荷达成一致时，就使用这种字节格式。

如果数据涉及共识、签名、哈希计算、持久化或跨 SDK 互操作性，使用 Norito。如果端点明确提供便于阅读的投影，供运维人员、仪表板或快速调试使用，则使用 JSON。

本页说明 Norito 帧的构建方式、解码器对帧的检查方式，以及 Iroha 开发者使用的辅助函数和选项。应用开发者通常可以让 SDK 生成和读取这些字节。

## Norito 的使用位置 {#where-norito-appears}

| 使用位置 | Norito 的使用方式 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 交易和查询 | 通过 Torii 提交的已签名交易载荷和查询载荷使用 Norito 编码。 |
| 创世区块 | `kagami genesis sign` 生成已签名的 `.nrt` 区块，供对等节点在启动时加载。 |
| Torii 带类型的响应 | 支持带类型的二进制响应的端点使用 `Accept: application/x-norito`。 |
| SDK | Rust、Python、JavaScript、Kotlin/Java、Swift、Android 和 .NET 客户端使用 Norito 构建器或绑定，而不是手动拼装字节。 |
| Kura 存储 | 区块及其附属记录和恢复日志以 Norito 数据的形式存储。 |
| 清单 | 当清单必须签名或计算哈希值时，SORA Nexus、数据可用性、SoraFS、流式传输和面向应用的清单使用 Norito。 |
| 流式传输 | Norito 流式传输使用 Norito 清单、分段头、控制帧和一致性测试数据。 |

Norito 不是智能合约语言。它是承载交易、合约调用、清单和带类型的 API 载荷的确定性封装和编解码器。

## 载荷模型 {#payload-model}

每个在传输中或磁盘上的 Norito 载荷都采用帧结构：先是头部，然后是编码后的载荷字节。不带头部的裸载荷仅用于内部哈希计算、基准测试，以及在传输之前立即为结果加上头部的辅助 API。

| 头部字段 | 大小 | 用途 |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| 魔数 | 4 字节 | ASCII `NRT0`，用于尽早拒绝非 Norito 数据。 |
| 主版本 | 1 字节 | 格式的主版本。当前载荷使用 `0`。 |
| 次版本 | 1 字节 | 载荷布局：`0x00` 表示标准布局，`0x01` 表示紧密布局。 |
| Schema 哈希值 | 16 字节 | 类型标识，带类型的解码器用它拒绝意外的载荷。 |
| 压缩方式 | 1 字节 | `0 = None`、`1 = Zstd`。未知值会被拒绝。 |
| 载荷长度 | 8 字节 | 未压缩载荷的长度，采用小端序 `u64`。 |
| CRC64 | 8 字节 | 未压缩载荷的 CRC64-XZ 校验和，采用小端序。 |
| 标志 | 1 字节 | 标准布局的布局标志；在紧密布局中始终为 `0x00`。 |

<ByteLayout name="norito">

1. 前四个字节拼成 `NRT0`。其他任何内容都不是 Norito。
2. 主版本为 `0`。
3. 次版本选择载荷布局：`00` 表示标准布局。
4. Schema 哈希值指明类型，因此解码器绝不会读取错误的类型。
5. 压缩字节为 `00` 时表示不压缩，为 `01` 时表示使用 Zstd。
6. 载荷长度是解压后的字节数。
7. CRC64 校验和用于检测损坏的载荷字节。
8. 标志描述长度前缀的布局。

</ByteLayout>

头部共 40 字节。解码器在重建带类型的值之前，会验证魔数、版本、受支持的标志掩码、载荷长度、校验和及 schema 哈希值。在标准布局中，未压缩帧的头部与载荷之间可以有零值字节，使载荷从其类型所需的对齐位置开始。解码器会检查这些字节的确切数量。

## 布局标志 {#layout-flags}

Norito 将布局选择存储在头部的最后一个字节中。默认的 v1 辅助函数会输出 `COMPACT_LEN`（`0x02`），表示每个值使用紧凑的长度前缀。如果调用方使用 `flags = 0x00` 编码，显式的固定宽度长度前缀仍然可以读取。

| 标志 | 十六进制 | 作用 |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | 每个值的长度前缀使用规范的无符号 varint。 |

其他所有位均为保留位。编码器绝不会输出保留位，解码器会拒绝包含保留位的头部。

标志是显式的。解码器不会根据载荷的形状或启发式方法推断布局。未知或无效的组合会被拒绝，使所有对等节点以相同的方式解释载荷。

### 紧密布局 {#dense-layout}

紧密布局是第二种载荷布局，体积更小。帧通过次版本 `0x01` 和标志 `0x00` 选择该布局。它与标准布局有以下区别：

- 每个长度前缀以及每个序列、映射和集合的计数都是最短形式的 varint
- 固定长度的字节数组和字节序列以原始字节存储，不为每个字节记录长度
- 枚举标签是 varint，而不是 4 字节整数
- 帧没有对齐填充

除非调用方要求使用紧密布局，否则编码器生成标准布局；采用一种布局的帧绝不会按另一种布局解码。存储辅助函数 `to_storage_bytes` 写入采用紧密布局的帧。没有任何账本定义选择紧密布局，因此交易、查询和区块使用标准布局。

## 编码规则 {#encoding-rules}

对于 Iroha 数据模型中常见的数据形状，Norito 使用确定性布局：

以下规则描述标准布局。

- 字符串为 `[len][utf8-bytes]`；如果启用了 `COMPACT_LEN`，`len` 遵循该标志。
- 如果设置了 `COMPACT_LEN`，每个值的长度使用紧凑的 varint。
- 如果没有 `COMPACT_LEN`，每个值的长度是 8 字节小端序 `u64`。
- 在 v1 中，序列长度头部是固定的 8 字节小端序 `u64`。
- `Vec<u8>` 编码为 `[len_u64][raw-bytes]`，而不是为每个字节记录一个长度。
- 其他序列将每个元素存储为 `[len][payload]`。
- 结构体按声明顺序存储其字段，每个字段都存储为 `[len][payload]`。二进制形式不包含字段名、字段数量或偏移表。
- 枚举由 4 字节小端序 `u32` 标签和随后的变体字段组成。
- 映射使用固定的 `u64` 编码条目数量，并采用确定性的键顺序。`HashMap` 条目在编码前按键排序；`BTreeMap` 使用其自然顺序。
- `BigInt` 使用最简的小端序二进制补码字节，并带有 `u32` 字节长度。该值是有符号的 4,096 位整数，因此最多需要 512 字节。
- `Numeric` 编码为 `(mantissa, scale)`，其中 mantissa 存储整数值，scale 存储小数位数。

这些规则对签名和哈希值很重要。两个 SDK 如果构建逻辑上相同的交易，就必须产生相同的规范字节。

## Schema 哈希 {#schema-hashes}

带类型的 Norito 载荷在头部携带 16 字节的 schema 哈希值。该哈希值是类型所声明协议名称（例如 `iroha.numeric.QuantityValueV1`）的 SHA-256 摘要的开头部分。Rust 类型通过 `#[derive(NoritoSchema)]` 和 `#[norito_schema(name = "...")]` 声明该名称，因此移动或重命名 Rust 类型不会改变其帧。

带类型的解码器会拒绝 schema 不匹配的数据。这可以防止客户端意外地将有效的 Norito 帧解码为错误的类型；当 SDK 测试数据包与节点数据模型出现偏差时，通常就会以这种方式失败。

## 压缩与加速 {#compression-and-acceleration}

Norito 支持显式压缩和自适应压缩，且不改变逻辑载荷：

| 功能 | 用途 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes` | 编码头部，后接未压缩的载荷。 |
| `to_compressed_bytes` | 使用 Zstd 编码，并在头部记录压缩标签。 |
| `to_bytes_auto` | 应用确定性的启发式方法，判断是否值得压缩。 |
| CRC64 加速 | 在所有平台上均可使用可移植的 CRC64-XZ；可用时，在 x86_64 上使用 CLMUL，在 aarch64 上使用 PMULL。 |
| `to_storage_bytes` | 以紧密布局编码一条存储记录，并在未压缩形式和 Zstd 形式中保留较小的一种。 |
| GPU CRC64 和压缩 | 可选的辅助函数可以加速处理大型载荷，不可用时回退到 CPU 路径。CRC64 支持 Metal 和 CUDA；压缩支持 Metal。 |

硬件加速绝不会改变解码后的内容。CRC 和 JSON 加速器必须与可移植实现的输出逐位一致。CPU 编码器和 GPU 编码器生成的 Zstd 帧字节可能不同，但解码后的载荷和 Norito 头部元数据始终是确定性的，可用于验证。

## JSON 支持 {#json-support}

Norito 包含原生 JSON 栈，供需要 JSON 但不希望脱离 Norito 类型系统的端点和工具使用。

| JSON 功能 | 使用场景 |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | 确定性的带类型 JSON 编码和解码。 |
| 格式化输出和写入器辅助函数 | CLI 输出、测试数据和流式 `std::io` 集成。 |
| DOM 值 | 通过 Norito 的 JSON 值模型以编程方式操作。 |
| 快速带类型 JSON | 基于结构带（structural tape）的解码和编码，用于高频响应类型。 |
| 零拷贝读取器 | 扫描词法单元，并尽可能直接借用输入中的字符串。 |
| Stage-1 加速器 | 可选的 AVX2、NEON、Metal 或 CUDA 结构索引，并可回退到标量实现。 |

Iroha 代码应优先使用 `norito::json` 辅助函数处理带类型的 API 载荷。在生产路径中加入普通的 `serde_json`，可能会偏离 SDK 和 Torii 提取器所预期的 schema 行为和字段处理行为。

## 派生宏支持 {#derive-support}

Rust 数据类型通常使用派生宏，而不是手动编写编解码器代码。派生层可以生成 Norito 二进制编解码器、schemas 和 JSON 辅助函数。

常用的字段属性有：

| 属性 | 作用 |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]` | 在 schema 和 JSON 中使用稳定的名称。二进制形式不存储字段名。 |
| `#[norito(skip)]` | 编码器省略该字段。解码器提供其 `Default` 值。 |
| `#[norito(default)]` | 如果 JSON 中缺少该字段，则使用 `Default`。二进制形式仍然要求该字段。 |
| `#[norito(skip_serializing_if = "...")]` | 谓词匹配时，从 JSON 中省略该字段。 |
| `#[norito(flatten)]` | 将嵌套结构体的字段直接放入外层对象。 |
| `#[norito(with = "module")]` | 将该字段的 JSON 编码和解码委托给辅助模块。 |

容器还接受 `rename_all`、`deny_unknown_fields`、`tag`、`content` 和 `validate`，其中最后一个属性指定一个函数，用于在二进制解码之后检查值。属性集合是封闭的：未知属性会导致编译时错误。

在可能的情况下，派生宏还提供编码长度提示和精确长度计算。编码器使用这些提示预留缓冲区，并避免额外的复制。

## Crate 功能族 {#crate-feature-families}

从源代码构建 Iroha 或 SDK 绑定时，Norito 功能决定可以使用哪些辅助函数和加速器：

| 功能族 | 启用的内容 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec` | 默认集合：压缩、列式编码、JSON 读取器和写入器，以及可移植的加速功能。 |
| `base-codec` | 最小的编解码器，支持 JSON。 |
| `compression` | 为带头部帧结构的载荷提供 Zstd 支持。 |
| `columnar` | Norito 列块、自适应行编解码器，以及用于大量扫描路径的借用视图；包含在默认的 `node-codec` 功能集中。 |
| `simd-accel` | 在可用时使用 CPU 加速，并提供确定性回退。 |
| `json` | 原生 JSON 解析器、写入器、DOM、带类型的派生宏和快速路径。 |
| `json-std-io` | 构建在 JSON 栈之上的读取器和写入器辅助函数。 |
| `parallel-stage1-rayon` | 使用多个线程构建 JSON 结构索引。 |
| `metal-stage1`、`cuda-stage1` | 可选的 GPU JSON 结构索引后端。 |
| `metal-crc64`、`cuda-crc64` | 可选的 GPU CRC64 辅助函数，用于大型载荷。 |
| `gpu-compression` | 可选的 Metal Zstd 加速，用于大型载荷。 |
| `stage1-validate` | 调试验证，将加速生成的 JSON 结构索引与标量输出进行比较。 |

不同 SDK 和发布配置可用的功能可能有所不同。传输格式仍由头部和 schema 决定，而不是由本地构建标志决定。派生宏、紧凑长度，以及针对可失败解码器的 panic 检查始终可用，不需要任何功能标志。

## Torii 与 Norito RPC {#torii-and-norito-rpc}

Torii 为许多运维路由提供 JSON，但带类型的二进制路由使用 Norito。当前带类型的 Norito HTTP 正文的媒体类型是 `application/x-norito`。

如果端点接受或返回带类型的 Norito，使用以下标头：

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

如果端点同时支持两种表示形式，客户端可以发送明确的偏好列表：

```http
Accept: application/x-norito, application/json
```

解码失败会作为带类型的 Torii 错误返回，并由遥测计数。常见原因包括魔数无效、版本不受支持、功能标志不受支持、校验和不匹配、UTF-8 格式错误、枚举标签无效以及 schema 不匹配。

`torii.transport.norito_rpc` 设置控制谁可以发送 Norito 请求体。`stage = "ga"` 是默认值，允许所有客户端；`"canary"` 只允许 `allowed_clients` 中的令牌；`"disabled"` 拒绝 Norito 请求体。如果要求入口代理出示客户端证书，设置 `require_mtls`。运维仪表板应将请求延迟、失败次数、活动连接数、响应字节数和 `torii_norito_decode_failures_total` 与 JSON 流量分开跟踪。

## Norito 流式传输 {#norito-streaming}

Norito 流式传输将同样的确定性方法扩展到媒体和实时传输接口。其主要组成部分包括：

| 流式传输功能 | 用途 |
| --- | --- |
| 清单 | 声明分段承诺、隐私路由、功能、编解码器配置、加密套件和内容密钥元数据。 |
| 分段头 | 绑定分段编号、时长、分块数量、时序、熵模式、音频摘要和 Merkle 根。 |
| 分块承诺 | 使观看者和中继能够在提供或解码载荷分块之前，根据清单对其进行验证。 |
| 控制帧 | 传送清单公告、反馈信息、密钥更新和功能协商消息。 |
| HPKE 密钥更新 | 使用协商确定的套件和单调递增的计数器轮换传输密钥。 |
| 功能协商 | 对受支持的功能位、数据报限制、反馈频率和隐私要求取交集。 |
| FEC 和反馈 | 针对有丢包的实时路径，使用确定性的接收方报告和校验决策。 |
| 一致性测试向量 | 跨语言测试数据证明各 SDK 解码出相同的清单、分段和熵流。 |

流式传输专用的编解码器和熵配置独立于核心 Norito 交易/查询格式，但其清单和控制数据仍使用 Norito，因此可以重现路由、计费和审计的证据。

## 运维建议 {#operational-guidance}

- 优先使用 SDK 构建器和生成的绑定，而不是手工构造的 Norito 字节。
- 将 schema 不匹配视为版本问题或测试数据问题，而不是暂时性网络故障。
- 将 `.nrt`、`.norito` 和清单构件归档到产生它们的发布包或事故资料包中。
- 对于需要签名、计算哈希值或持久化的数据，以 Norito 作为权威来源。将 JSON 投影用于仪表板和人工检查。
- 添加新的带类型的 Torii 端点时，说明它接受 JSON、Norito 还是两者都接受，并在 `/openapi.json` 中公布所支持的内容类型。
- 启用加速器之前，针对标量输出运行一致性测试。如果加速器失败，使用确定性的标量回退实现。载荷语义必须保持不变。

## 相关页面 {#related-pages}

- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [创世区块参考](/zh-hans/reference/genesis.md)
- [数据模型 schema](/zh-hans/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/zh-hans/guide/tutorials/javascript.md)
- [Python SDK](/zh-hans/guide/tutorials/python.md)
- [Swift 与 iOS SDK](/zh-hans/guide/tutorials/swift.md)

## 上游参考 {#upstream-references}

- [Norito 格式规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/norito/README.md)
