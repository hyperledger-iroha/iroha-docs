---
translation_locale: zh-hans
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# SDK 教程 {#sdk-tutorials}

这些页面概述了主工作区随附的 Iroha 3 客户端入口，包括规范的软件包名称、安装路径和最简单的起点。

## 建议顺序 {#recommended-order}

1. [安装 Iroha 3](/zh-hans/get-started/install-iroha.md)
2. [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md)
3. 选择一个 SDK：
   - [Rust](/zh-hans/guide/tutorials/rust.md)
   - [Python](/zh-hans/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/zh-hans/guide/tutorials/javascript.md)
   - [Kotlin、Android 与 Java](/zh-hans/guide/tutorials/kotlin-java.md)
   - [Swift 与 iOS](/zh-hans/guide/tutorials/swift.md)
   - [C# 与 .NET](/zh-hans/guide/tutorials/csharp.md)
4. 如果需要完整的客户端应用程序作为参考，查看[示例应用](/zh-hans/guide/tutorials/sample-apps.md)。
5. 使用 [Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)，将绑定证明的会议生命周期操作与经过认证的账本状态集成。
6. 从 [Kotodama 语言之旅](/zh-hans/guide/tutorials/kotodama.md)开始编写合约，然后使用 [Musubi 包](/zh-hans/guide/tutorials/musubi.md)管理可复用的 Kotodama 源码库，并固定其链上注册表依赖。

## 选择 SDK {#choose-an-sdk}

每个 SDK 都应从与你所连接的节点相同的源代码修订版本构建。

| SDK | 软件包 | 要求 | 签名密钥算法 |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` 构建所启用的全部算法 |
| Python | `iroha-python` | Python 3.10 或更高版本 | 对获取报价的交易使用 Ed25519；其他算法通过密码学辅助函数使用 |
| JavaScript | `@iroha/iroha-js` | Node.js 24，ESM | 默认为 ML-DSA-65，也支持 Ed25519 及其他算法 |
| Kotlin 和 Java | `core-jvm`、`client-android` | Java 8 API 级别，或 Android API 24 | ML-DSA-65、Ed25519 及其他算法 |
| Swift | `IrohaSwift` | iOS 15 或 macOS 12，Swift 工具 5.9 | 默认为 ML-DSA-65，也支持 Ed25519 及其他算法 |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | 仅 Ed25519 |

除 Rust crate 之外，每个 SDK 的部分或全部账户、编码和签名工作都使用从 Iroha 源代码构建的原生库。各页面会列出哪些功能需要它。

## 共用示例 {#the-shared-example}

每个 SDK 页面都使用同一个小程序：

1. 连接到一个 Torii 端点。
2. 读取节点状态和一个账户的余额。
3. 转移一个单位的资产。
4. 等待交易变为 `Applied`。
5. 确认新收款人的余额为 `1 XOR`。

交易会指明其所属的网络，因此除端点之外，客户端还需要三个值：网络 ID、私钥，以及由该密钥控制的账户。网络 ID 是该网络创世区块的哈希值。它不是客户端配置中的 `chain` UUID。

### 执行转账 {#run-the-transfer}

先构建 SDK。对于 JavaScript，请使用刚检出且未经修改的工作树，以便在构建原生组件时记录原始源码的状态。使用 CLI 时可以跳过构建 SDK 的步骤。

启动[生成的网络](/zh-hans/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)。将压缩包保存到 Iroha 仓库的根目录。

[下载包含源代码的项目](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

使用 Python 3.11 或更高版本执行一个选项卡中的命令。每次运行都会向一位新收款人转账 `1 XOR`。

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

检查最后两行。要单独验证余额，请将 `<RECIPIENT>` 替换为输出中的地址。

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### 准备本地网络 {#prepare-a-local-network}

只有单独运行代码片段时才需要以下设置。

[生成并启动本地网络](/zh-hans/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)，然后创建收款方密钥，并导出示例所读取的值。生成的客户端拥有一个 Ed25519 密钥和已注资的 XOR 余额：

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` 表示配置中的 Ed25519 私钥，`ed0120` 表示 Ed25519 公钥。每个前缀之后的 64 位十六进制数字是 SDK 接受的原始密钥。该资产是 XOR，在此网络上也用于支付网络费用。在默认账户策略下，该转移会创建收款方账户。

::: warning
环境变量中只能使用一次性密钥。生产环境的应用程序应从密钥库或机密管理器加载密钥。
:::

### “完成”的含义 {#what-done-means}

HTTP 请求被接受并不表示交易已完成。只有当节点的全局状态显示交易已在某个区块中变为 `Applied` 之后，所有 SDK 才会报告成功。`Rejected` 和 `Expired` 是最终的失败状态。

如果提交后连接断开，则结果未知。保留交易哈希，并查询其状态。不要构建并发送第二笔交易：两笔交易可能都会被应用。

## 示例程序 {#samples}

上游工作区包含 JavaScript 示例、Swift/iOS 和 Android 示例项目，以及 C# 控制台示例程序。

- [示例应用概览](/zh-hans/guide/tutorials/sample-apps.md)
- [JavaScript 应用中的 Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)
- [Kotodama 中的确定性与随机性](/zh-hans/guide/tutorials/randomness.md)

## 权威来源 {#source-of-truth}

此处的所有 SDK 页面都源自当前的上游工作区：

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android`（以 Kotlin 为主的 Android 接口的 Java 镜像）
- `IrohaSwift`
- `csharp`
- `crates/musubi`

如有疑问，以这些目录中的 README 和软件包元数据为准；它们描述的是你正在构建的源代码修订版本。
