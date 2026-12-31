---
translation_locale: zh-hans
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

`iroha3d` 是标准的 Iroha 3 对等节点守护进程。Cargo 软件包名为 `irohad`，因此在源码检出目录中使用以下命令调用该二进制文件：

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

本页列出运维人员用于启动、检查和恢复节点的选项。

对于公共 Taira 测试网，发布镜像使用 `iroha3d_taira`。它接受相同的 CLI，但还会强制执行规范的 Taira 链、验证节点、存储和运行时签名器配置方案。使用以下方式验证 Taira 配置，而不打开运行时凭据：

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

请使用由运维人员填充完成的规范 Taira 配置；仓库中的模板仍包含部署占位符。在 Taira 上测试时，不要替换为通用 SORA Nexus 配置或生产 SoraFS 设置。

## `--config` {#arg-config}

- **类型：** 文件路径
- **别名：** `-c`

[对等节点配置](/zh-hans/reference/peer-config/index.md)的路径。

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **类型：** 文件路径

用于共识验证的可选创世清单 JSON。

## `--check-config` {#arg-check-config}

验证解析后的配置和可用的创世材料，然后退出，不绑定网络套接字。配置和创世区块均有效时，守护进程输出 `Ready`；配置有效但本地没有创世区块时，输出 `Pending`。与真正启动时一样，如果缺少 SoraNet 传输身份或流式传输身份，会先创建该身份。

添加 `--json`，可将构建和配置的兼容性值输出为一个 JSON 对象。

## `--check-storage` {#arg-check-storage}

- **类型：** 标志
- **不能同时使用：** `--check-config`

读取已停止节点的区块存储而不对其进行更改，将存储的最新区块输出为一个 JSON 对象，并在无法读取某个区块时报错退出。该检查拒绝处理正在运行的节点所占用的存储。

## `--check-replay` {#arg-check-replay}

- **类型：** 标志
- **不能同时使用：** `--check-config`、`--check-storage`

将已停止节点的存储复制到临时目录，在其中恢复最新的快照，并重新执行之后的每个区块。该命令将结果输出为一个 JSON 对象；如果某个区块无法重现其经过认证的结果，则报错退出。升级节点之前，使用新的 `iroha3d` 构建运行该命令。

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **类型：** 标志

声明该节点的共识密钥从未为这条链签过名。Sumeragi 为每个密钥保存一份安全记录，在确认该记录没有丢失之前，不会签署任何内容。仅在首次使用新密钥启动时传递一次该标志。数据丢失后切勿传递该标志。

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **类型：** 标志
- **不能同时使用：** `--sumeragi-assert-fresh-key` 和各检查选项

将恢复的安全记录搁置，使节点在签名之前先与其他验证节点核对自己的历史。在恢复或克隆包含这些记录的磁盘映像之后，或者无法确定时，传递一次该标志。在 `3f + 1` 个成员的委员会中，每次最多恢复 `f` 个验证节点。

## 运行时检查点 {#runtime-checkpoints}

新节点可以借助检查点包从较新的状态启动，而不必执行整条链。

- `--receive-runtime-checkpoint-from <URL>` 从另一个节点的 Torii 地址下载检查点包，对其进行验证，并在副本上重放下一个区块。
- `--runtime-checkpoint-output <NEW_DIRECTORY>` 为检查点包选择一个新的私有目录。
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` 在另一个节点要求 API 令牌时提供该令牌。
- `--check-replay --export-runtime-checkpoint <HEIGHT>` 根据该节点保留的检查点创建检查点包。

这些命令不会启动节点。

## `--trace-config` {#arg-trace-config}

- **类型：** 标志
- **环境变量：** `TRACE_CONFIG`

在读取和解析各配置层时启用跟踪日志。

## `--config-blake3` {#arg-config-blake3}

- **类型：** 64 位十六进制 BLAKE3 摘要
- **要求：** `--config`

要求配置文件的字节与提供的摘要匹配。绑定完整性的文件必须是展平后的单个文件，不能包含 `extends`。

## `--terminal-colors` {#arg-terminal-colors}

- **类型：** 布尔值，以 `--terminal-colors=true` 或 `--terminal-colors=false` 形式传入
- **默认值：** 检测终端功能
- **环境变量：** `TERMINAL_COLORS`

控制 ANSI 彩色输出。

## `--language` {#arg-language}

- **类型：** 字符串

覆盖守护进程消息所使用的系统语言。

## `--sora` {#arg-sora}

- **类型：** 标志
- **环境变量：** `IROHA_SORA_PROFILE`

启用 SoraFS、SoraNet 握手和多通道共识所使用的 SORA Nexus 配置。你显式配置的 SORA Nexus 拓扑会保留。Taira 启动器始终使用该标志调用。

## FastPQ 覆盖选项 {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` 和 `--fastpq-poseidon-mode <MODE>` 只接受 `cpu` 或 `gpu`。其余选项用于覆盖遥测标签：

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

例如：

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## 离线导出与演练 {#offline-exports-and-rehearsals}

这些选项供网络运维人员和审计方使用，均不会启动节点。除非表中另有说明，否则它们须与 `--check-replay` 一起运行，后者在已停止节点的存储副本上工作。

| 选项 | 结果 |
| --- | --- |
| `--export-taira-history` | 将 Taira 重放索引和原始区块导出到新的私有目录 |
| `--attest-runtime-floor <HEIGHT>` | 一份关于所保留检查点的已签名声明；这是一项单独的操作，不能与 `--check-replay` 一起运行 |
| `--rehearse-sorafs-repair`、`--repair-execution-time-ms` | 在临时状态上运行一笔已签名的 SoraFS 修复交易 |
| `--rehearse-taira-activation`、`--rehearse-taira-sponsor-stage`、`--rehearse-taira-keyed-state` | 使用一次性密钥在临时状态上运行已排期的 Taira 更改 |
| `--recover-stock-row`、`--stock-row-output` | 一个 Stock 会话的公开证明 |
| `--runtime-addition-review-request`、`--runtime-addition-review-output` | 用于 SoraFS 授权账户升级的检查包 |
| `--world-payout-export-request`、`--world-payout-export-output` | 一条现有的费用记录，以及支持该记录的状态证明和最终性证明 |
| `--ironwood-context-export-request`、`--ironwood-context-export-output` | 原始的 Ironwood 状态记录，仅供运维人员使用 |
| `--fee-evidence-anchor-range`、`--fee-evidence-anchor`、`--fee-evidence-anchor-sha256`、`--fee-evidence-output` | 根据经过认证的费用记录生成的信任锚或证明 |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | 与 `--check-config` 一起使用，检查该账户能否在创世区块之后部署 SoraCloud 服务 |

演练会丢弃其所做的更改，不签署任何区块，也不发布任何内容。

## 生成的帮助信息 {#generated-help}

以下是固定版本的 `iroha3d` 构建的完整帮助信息：

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

要查看你自己的源码检出目录对应的帮助信息，运行：

```shell
iroha3d --help
```
