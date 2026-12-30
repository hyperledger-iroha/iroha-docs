---
translation_locale: zh-hans
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 客户端配置 {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

Iroha CLI 和 SDK 客户端使用 TOML 配置。仓库在 `defaults/client.toml` 中提供当前的默认配置；生成的本地网络也会将匹配的 `client.toml` 写入其输出目录。

::: details 客户端配置模板

<<< @/snippets/client.template.toml

:::

## 构建客户端配置 {#build-a-client-configuration}

选择网络并下载起始模板。替换您自己机器上的占位符。与运营商验证链和网络标识符。将私钥保存在单独的文件中。

<ClientTemplate />

## 核心字段 {#core-fields}

客户端配置至少要标识链、网络、Torii 端点和签名账户：

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` 选择所提交的交易属于哪条链。
- `network_id_file` 指定 Kagami 在已签名创世区块旁写入的 `genesis.expected_hash` 文件。要将该值直接写入配置文件，使用 `network_id = "hash:..."`。两者必须且只能设置一个。网络 ID 来自创世区块，因此可以区分共用同一链 ID 的两个网络。
- `network_id` 是从创世配置派生的网络身份，每个已签名请求都与其绑定。必须且只能配置 `network_id` 或 `network_id_file` 之一；节点通过 `GET /v1/accounts/capabilities` 公布该值。
- `torii_url` 指向对等节点的 Torii HTTP API。
- `[account].chain_discriminant` 选择 [I105 账户地址](/zh-hans/reference/i105.md)的网络前缀。对于公共 SORA 网络，你可以改写为 `profile = "taira"` 或 `profile = "minamoto"`。
- `[account].public_key` 及其私钥用于对交易签名。`private_key_file` 和 `private_key` 必须且只能设置一个。密钥文件必须是只有其所有者才能读取的普通文件。

未知键会被拒绝。账户 ID 不包含域，因此 `[account]` 没有 `domain` 字段。

该账户必须已经存在于链上。对于默认的本地网络，这由随附的创世清单处理。

## 基本身份验证 {#basic-authentication}

可选的 `[basic_auth]` 部分会在客户端请求中添加 HTTP `Authorization` 标头。Iroha 对等节点不会直接解释这些凭据；当 Torii 位于 Nginx 等反向代理之后时，使用它们。

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## 交易设置 {#transaction-settings}

交易行为通过 `[transaction]` 部分配置：

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` 是交易的有效期，以毫秒为单位。
- `status_timeout_ms` 控制客户端等待交易状态的时间。
- `nonce = true` 要求客户端包含一个 nonce，使重复的交易产生不同的哈希值。

所示的值为默认值。`time_to_live_ms` 必须至少为 1000，并且 `status_timeout_ms` 不能长于 `time_to_live_ms`。

该配置不说明由谁支付交易费用。使用 CLI 时，在每个提交交易的命令中选择支付方，例如 `--fee-payer authority`。

## 环境变量覆盖 {#environment-overrides}

SDK 和 CLI 会读取以下变量。已设置的变量优先于文件：

| 变量 | 字段 |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect 队列设置 {#connect-queue-settings}

`iroha` CLI 还会读取可选的 `[connect]` 部分，用于本地队列状态：

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI 使用此目录检查和导出 [Iroha Connect](/zh-hans/cookbook/wallet-connect.md) 队列诊断信息。默认值为 `~/.iroha/connect`。该部分属于 CLI：使用 Rust SDK 加载同一文件的程序必须先将其移除。

## 生成配置 {#generating-configurations}

对于一次性的本地网络，优先使用 Kagami，因为它会写入相互匹配的 Iroha 3 配置、创世区块、脚本和 README：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

使用 `bash ./localnet/start.sh` 启动对等节点，然后将生成的 `./localnet/client.toml` 用于 CLI：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

对于由多台独立机器组成的网络，`kagami network create` 会为运维人员账户写入 `client.toml`。参见[网络部署密钥](/zh-hans/guide/configure/keys-for-network-deployment.md)。
