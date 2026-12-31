---
translation_locale: zh-hans
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 通过 CLI 操作 Iroha 3 {#operate-iroha-3-via-cli}

`iroha` 二进制文件是 Iroha 3 的命令行客户端。使用它查询账本状态、提交交易，以及检查运维端点。

## 1. 前提条件 {#_1-prerequisites}

首先启动一个本地网络：

- [启动 Iroha 3](./launch-iroha.md)

以下示例假定 `iroha` 位于 `PATH` 中，并使用[启动 Iroha 3](./launch-iroha.md) 中创建的本地网络所生成的客户端配置：

```bash
./localnet/client.toml
```

## 2. CLI 基本设置 {#_2-basic-cli-setup}

显示顶层帮助：

```bash
iroha --help
```

每个命令组和命令都有自己的帮助，例如 `iroha ledger asset --help`。CLI 分为以下顶层命令组：

| 命令组 | 用途 |
| --- | --- |
| `account` | 账户及其元数据、角色、权限和历史记录 |
| `ledger` | 域、资产、NFT、角色、参数、多签账户、区块和事件 |
| `tx` | 交易状态、批次和交易辅助工具 |
| `explorer` | 带过滤和分页功能的区块浏览器数据 |
| `trigger` | 注册、查看和运行触发器 |
| `contract` | 合约代码、别名、调用、视图和本地调试 |
| `app` | 应用 API 辅助工具，例如别名设置和治理 |
| `dataspace` | 规划、应用和检查数据空间定义 |
| `ops` | 运维诊断 |
| `taira` | Taira 测试网：诊断、水龙头和新用户接入 |
| `tools` | 地址转换、密钥辅助工具和其他开发者实用工具 |
| `offline`, `soracloud`, `sccp` | 离线编码器和报告、SoraCloud 应用服务，以及 SORA 跨链转移和证明 |

全局选项放在命令组名称之前：

| 选项 | 效果 |
| --- | --- |
| `--config <PATH>` | 选择客户端配置 |
| `--fee-payer authority` | 由签名账户支付交易费用；每笔提交的交易都需要显式指定费用支付方 |
| `--output-format text` 或 `json` | 选择输出格式；在终端中默认为文本，在管道中默认为 JSON |
| `--machine` | 严格的自动化模式：输出 JSON，且不使用配置回退 |

如果要改由赞助方支付，使用 `--fee-payer sponsor`，并提供赞助方的 `--fee-program` 和 `--fee-program-revision`。

## 3. 试用公共 Taira 测试网 {#_3-try-the-public-taira-testnet}

在运行本地对等节点或创建签名者之前，你可以先尝试对 Taira 进行只读检查。这些命令使用公开的 Torii JSON 路由，不会花费测试网 XOR。

检查 Taira 状态：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

列出未经身份验证的读取者可见的域：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

列出几个资产定义及其当前供应量：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

如果你有当前版本的 `iroha` 二进制文件，运行 Taira 诊断辅助工具：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

只有在准备好测试需要签名的命令时，才创建 `taira.client.toml`。配置参见[连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)，水龙头参见[在 Taira 上获取测试网 XOR](/zh-hans/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)。在水龙头为账户充值之前，不要对 Taira 运行写入命令。

看到余额后，发送一笔小额交易：

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. 基本账本命令 {#_4-basic-ledger-commands}

列出所有域：

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

列表命令使用相同的选项：`--filter`、`--sort`、`--select`、`--limit` 和 `--cursor`。例如，只显示资产定义的两个字段：

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

读取客户端账户的 XOR 余额：

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

发送一笔简单的 ping 交易：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

提交交易的命令会获取费用报价、签名、提交，并等待交易被应用。回执中包含交易的 `hash`。用它再次查找该交易：

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

读取最近的区块或订阅区块事件：

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` 将每个事件输出为 Base64 编码的 Norito。如果要以 JSON 格式读取事件，使用[事件流路由](/zh-hans/cookbook/stream-events.md)。

### 创建域 {#create-a-domain}

域是租用的名称，因此 `ledger domain` 没有 `register` 命令。Musubi 钱包会获取一年租金的报价，支付租金，并将该域注册到你的账户：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` 将签名者复制到 Musubi 的私有钱包存储中，名称为 `local`。如果不带 `--wallet`，两个命令都使用名为 `default` 的钱包。

`iroha` 客户端也可以根据 JSON 意图文件完成同样的操作，你可以先审查该文件。[SNS 注册服务 API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) 对该意图作了说明。在一分钟内应用计划，否则需要重新创建：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

该意图固定了数据空间 ID、规范的所有者账户、租期和当前的报价保护值。不要从其他网络手动复制保护值。

## 5. 运维命令 {#_5-operator-commands}

共识运维命令需要验证节点接受的密钥。不要将其放入 `client.toml`，而应显式传入仅所有者可访问的文件。路径必须是绝对路径。生成的本地网络包含这样一个密钥：

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

非权威性的队列、流水线、选举和通道诊断：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

共识通道以及此节点在每条通道中的状态：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

已记录的验证节点不当行为证据：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

某些运维命令（例如 `ops sumeragi params`）还需要节点使用 `developer` 或 `full` [遥测配置](/zh-hans/reference/torii-endpoints.md#telemetry-profiles)。生成的本地网络使用 `extended`。如果要在没有运维密钥的情况下读取链上参数，使用：

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. 后续步骤 {#_6-where-to-go-next}

- [实战手册](/zh-hans/cookbook/)
- [SDK 教程](/zh-hans/guide/tutorials/)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [使用 Iroha 二进制文件](/zh-hans/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

如果要将完整的命令参考写入 Markdown 文件，运行：

```bash
iroha tools markdown-help > ./iroha-cli.md
```
