---
translation_locale: zh-hans
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 使用 Taira 和 Minamoto 在 SORA Nexus 上开发 {#build-on-sora-3-taira-and-minamoto}

SORA Nexus 基于 Iroha 3 运行。请先在 Taira 上开发和测试应用。只有在备好主网专用密钥、用于支付手续费的真实 XOR，并获得生产环境运行许可后，才将同一套客户端配置迁移到 Minamoto。

本指南介绍如何为 SORA Nexus 的两个公共网络配置 Iroha 客户端。

- Taira 测试网：`https://taira.sora.org`
- Minamoto 主网：`https://minamoto.sora.org`

将 Taira 用于集成测试、由水龙头提供资金的测试写入和部署演练。Minamoto 只用于已具备生产条件的主网活动。两个网络都以 XOR 收取费用：

- Taira 使用来自公共水龙头的测试网 XOR。
- Minamoto 使用真实的 XOR。不存在 Minamoto 水龙头。

## 开发者路径 {#builder-path}

| 步骤 | Taira 测试网 | Minamoto 主网 |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| 开始读取网络状态 | 无需密钥即可查询 `/status` | 无需密钥即可查询 `/status` |
|选择一个数据空间|使用公开的 `universal`，除非您的应用需要自己的受治理数据空间|仅在主网批准后使用相同的数据空间|
| 获取费用资产 | 使用公共的 Taira 水龙头 | 从有资金的 Minamoto 账户或经批准的国库流程接收 XOR |
| 测试写入 | 使用由水龙头提供的测试 XOR | 不要使用测试工具；写入会花费真实的 XOR |
| 推进到生产 | 保留重试逻辑、监控和签名者处理 | 使用独立的密钥、资金和发布控制 |

实际流程如下：

1. 针对 Taira 开发客户端，并使用公开的 `universal` 数据空间。
2. 添加签名者，并通过 Taira 水龙头为其充值。
3. 在 Taira 上反复运行应用逻辑，直到各种失败都可预期且可观测。
4. 创建独立的 Minamoto 签名者，用真实的 XOR 为其充值，并且只将相同的、经过验证的操作迁移到主网。

## 继续学习实战手册 {#continue-with-the-cookbook}

使用本指南选择网络、配置签名者并为费用充值。然后根据你要构建的应用行为，继续阅读对应的示例：

| 目标 | 示例 |
| --- | --- |
| 检查 Taira 并配置客户端 | [连接到 Taira](/zh-hans/cookbook/connect-to-taira.md) |
| 发送第一笔写入并验证其结果 | [提交并验证交易](/zh-hans/cookbook/submit-and-verify-transactions.md) |
| 注册、铸造和转移价值 | [同质化资产](/zh-hans/cookbook/fungible-assets.md) |
| 读取经过过滤的应用状态 | [查询账本状态](/zh-hans/cookbook/query-ledger-state.md) |
| 对已提交的变更作出响应 | [流式接收事件](/zh-hans/cookbook/stream-events.md) |

实战手册中的每个工作流都只聚焦一个主题，需要 Taira 资金或 SORA Nexus 网络背景信息时，会链接回本页。

## 1. 了解你要设置的内容 {#_1-understand-what-you-are-setting-up}

在 SORA Nexus 中，数据空间是承载机构或应用的状态、权限、治理、隐私与访问策略以及应用程序的环境。通道为数据空间路由、分发和认证交易批次。数据空间目录定义数据空间。通道目录则单独定义通道：每个通道属于一个数据空间（即其 `LaneConfig.dataspace_id`），而一个数据空间可以拥有多个通道。`LaneId` 和 `DataSpaceId` 是不同的标识符。全局链直接对通道 `0` 进行排序；其他活跃的公共通道认证有序批次，由全局链合并这些批次并针对共享状态执行。独立签名的数据空间根拥有自己的已签名创世、状态、共识实例和本地最终性，是一个单独的执行边界；仅有目录条目或通道并不会创建这样的根。请参阅[词汇表](/zh-hans/reference/glossary.md#data-space)。

客户端不会仅因修改 `client.toml` 就创建新的公开数据空间。客户端配置执行两项工作：

1. 让客户端指向正确的 Torii 端点
2. 固定网络 ID 和签名账户

账户 ID 不与某个域或数据空间绑定，`client.toml` 中也没有针对两者的设置。你通过所使用的名称来选择数据空间。对于大多数应用，从公共的 `universal` 数据空间开始即可。域名称的格式为 `domain.dataspace`，例如：

```text
wonderland.universal
```

如果需要新的组织数据空间，规划并应用一个数据空间定义。参见下文的[配置新的数据空间](#_8-provision-a-new-dataspace)。

## 2. 检查公共 Torii 端点 {#_2-check-the-public-torii-endpoint}

配置签名者之前，先检查目标端点是否正常运行。

对于 Taira：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

对于 Minamoto：

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

检查节点提供的数据空间与执行通道视图：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

对于主网，将同一命令用于 `https://minamoto.sora.org/status`。

## 面向智能体的 Taira MCP {#taira-mcp-for-agents}

Taira 还为智能体运行时提供 Torii 原生的 Model Context Protocol（MCP）桥接服务。当智能体需要实时读取测试网、执行脚本化诊断，或进行经过严格审查的写入演练，而又不想先构建自定义 Torii 客户端时，可以使用它。

| 设置 | 值 |
| --- | --- |
| MCP 端点 | `https://taira.sora.org/v1/mcp` |
| 网络根地址 | `https://taira.sora.org` |
| 预期用途 | Taira 测试网读取，以及由水龙头提供资金的写入演练 |
| 协议版本 | `2026-07-28`，无状态；该端点只接受 `POST` |
| 生产环境的对应端点 | Minamoto 使用 `https://minamoto.sora.org/v1/mcp`。在你的发布控制流程批准写入之前，将其保留为独立的只读条目 |

添加签名材料之前，先检查桥接服务：

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` 表示该部署未启用 MCP。

在智能体运行时中，将该 URL 配置为用户本地的 MCP 服务器。不要将智能体的 MCP 配置、API 令牌、转发的身份验证标头、`authority` 或 `private_key` 值提交到本文档仓库或应用仓库。

以下智能体提示规则适合用于 Taira：

- 调用工具之前，先从 MCP 服务器列出工具，并在每个新工作流开始之前重新列出。服务器不会推送工具变更。
- 优先使用经过整理的 `iroha.*` 工具，而不是原始的 `torii.*` 工具。
- 从只读操作开始：在提议写入之前，先检查状态、账户、资产、别名、区块、治理状态和交易状态。
- 在对在线测试网进行变更之前，必须有人的明确指示。对于预先签名的交易封装，使用 `iroha.transactions.submit_and_wait`，让智能体等待结果，而不是只提交。
- 在智能体的回复中汇总交易哈希值、最终状态和服务器验证错误。

### 使用智能体的开发工作流 {#development-workflow-with-agents}

将智能体用作 Iroha 客户端、交易构建器、诊断脚本和测试网运维手册的开发助手。严格限定智能体的权限范围：它可以检查代码、读取 Taira 状态、提出更改建议并运行本地测试，但在有人批准确切的操作之前，不应更改在线网络。

实用的工作流如下：

1. 让智能体在编写代码之前，先检查相关文档、SDK 代码、CLI 命令或 MCP 工具 schema。
2. 让智能体先编写最小的客户端路径：状态检查、账户查找、别名解析或余额查询。
3. 只有在只读调用能够在 Taira 上正常工作之后，才添加构建交易的代码。
4. 在线网络测试应需要显式启用，例如通过 `TAIRA_LIVE=1` 控制，这样普通的单元测试运行就绝不会花费测试网资金，也不会依赖网络可用性。
5. 要求智能体在提交任何交易之前，报告网络根地址、链、授权账户、指令摘要、费用资产和预期的状态变更。
6. 在将生成的代码推进到 CI 或主网工作流之前，审查其机密信息处理、重试行为、幂等性和拒绝处理。

对开发有用的只读 MCP 工具包括账户资产查找、别名解析、区块查找、交易查找、交易列表和流水线状态检查。在提交任何已签名的载荷之前，先使用这些工具确认一切符合预期。

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### 通过智能体执行的交易工作流 {#transaction-workflow-through-agents}

MCP 桥接服务可以提交已签名的 Iroha 交易，但并不会免除正常的交易要求。交易仍然需要正确的授权账户、权限、费用支付方式、网络 ID 和签名。

对于原始的 Iroha 交易，先使用 SDK 或 CLI 构建交易封装并签名，然后只向智能体提供编码为 `body_base64` 的规范已签名交易字节。智能体可以使用 `iroha.transactions.submit_and_wait` 提交该封装，也可以使用 `iroha.transactions.submit` 提交，再使用 `iroha.transactions.wait` 轮询。

不要将私钥粘贴到智能体提示中。如果智能体需要构建交易，让它使用本地代码，由该代码从用户的运行时环境、钥匙串、硬件签名器或已被忽略的测试网配置文件中加载机密信息。智能体绝不应将密钥材料写入 Markdown、测试数据、日志或提交中。

在提交交易之前，让智能体生成一份简短的交易计划：

- `network`：Taira 测试网根和网络 ID
- `authority`：签名并支付费用的账户
- `instructions`：注册、铸造、销毁、转移、元数据、权限或合约调用的摘要
- `fee asset`：将在 Taira 上扣取的资产
- `preflight reads`：已执行的账户、资产余额、权限、别名或区块检查
- `expected result`：确认后应可见的状态
- `idempotency`：重试同一请求时会发生什么

提交后，让智能体等待终态，然后通过读取查询验证状态变更。一份有用的完成报告包括：

- 交易哈希值
- 终态：`Applied`、`Rejected` 或 `Expired`
- 区块或区块浏览器详情（如果可用）
- 验证读取的结果
- 拒绝消息，以及失败看起来是否与权限、费用、验证、状态过时或端点可用性有关

带有防护措施的提示示例：

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

已签名的封装准备就绪时：

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

将 Taira MCP 视为公共测试网的控制面。Taira 密钥、测试网 XOR、水龙头账户和测试签名者都是一次性的，必须与 Minamoto 密钥和生产发布工作流分开。

## 现在就可以尝试的简单示例 {#toy-examples-you-can-try-now}

除非另有说明，这些示例都是只读的。它们在你生成密钥之前就可以使用，并且可以安全地在两个公共网络上运行。

比较 Taira 测试网和 Minamoto 主网的健康状况：

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

列出 Taira 的每个执行通道及其数据空间和可见性：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

需要主网视图时，对 Minamoto 运行相同的命令：

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

为仪表板、机器人或部署检查构建一个小型 Node.js 状态探测程序：

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

第一个涉及写入的小实验应是从 Taira 水龙头领取资金。它使用测试网 XOR，绝不应指向 Minamoto。

## 3. 创建 Taira 客户端配置 {#_3-create-a-taira-client-config}

最快的方式是使用 Musubi 钱包。它会创建密钥，从 Taira 读取网络 ID，并在项目之外存储一份可直接使用的客户端配置：

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

将存储的配置传给 `iroha` 客户端：

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

如果需要自行管理的配置文件，生成一个密钥对：

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

在密钥目录旁边创建 `taira.client.toml`：

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| 设置 | 含义 |
| --- | --- |
| `chain` | Taira 链 ID |
| `network_id` | Taira 创世区块的哈希值；每个签名都与它绑定 |
| `[account].profile` | 选择 Taira 地址格式；链 ID 和主机名都不会选择该格式 |
| `public_key` | `public.key` 的内容 |

Taira 重置会更改网络 ID。将你的值与网络报告的值以及运维人员公布的值进行比较：

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

运行只读检查：

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

在测试写入之前，运行公开的 Taira 诊断：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

发送交易之前，通过水龙头为 Taira 账户充值。参见[在 Taira 上获取测试网 XOR](#_4-get-testnet-xor-on-taira)。

账户有资金后，发送一笔小额测试交易：

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

该命令会获取费用报价、签名、提交，并等待交易被应用。Taira 是共享的公共测试网，因此交易队列已满时可能会延迟或拒绝交易。如果 `taira doctor` 报告队列饱和，先等待一段时间，再判断失败是否由配置错误引起。DNS、TLS 和 `status = "fail"` 诊断结果都不属于队列问题。

## 生成 SORA Nexus 账户 ID {#generate-a-sora-nexus-account-id}

SORA Nexus 账户 ID 是规范的 I105 地址。它将对账户公钥的承诺与目标网络前缀一起编码，因此不会泄露密钥。同一个公钥在 Taira 和 Minamoto 上会编码成不同的 ID，生产环境用户应为 Minamoto 单独生成一个密钥对。

生成或加载用于控制账户的 Ed25519 密钥对：

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

将公钥转换为 Taira 账户 ID：

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

使用主网前缀转换 Minamoto 公钥：

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

凡 SORA Nexus API 或 CLI 命令要求规范账户 ID 的地方，都应使用生成的账户 ID，例如余额查询、严格账户字段或别名绑定。将对应私钥保存在客户端配置中，并使用 `[account].profile = "taira"` 或 `[account].profile = "minamoto"` 选择同一个公开网络。

生成 ID 本身并不会创建有资金的链上账户。在 Taira 上，水龙头可以创建账户并为其充值，以便进行测试网写入。在 Minamoto 上，使用经批准的主网接入流程或国库流程。

### 密钥存储与备份 {#key-storage-and-backup}

账户 ID 和公钥可以共享。对应的私钥、密码短语、种子和恢复材料必须作为机密信息处理。

对 SORA Nexus 账户采用以下做法：

- 将私钥存储在加密的密码管理器、由硬件支持的密钥库或专用签名服务中。不要将密钥提交到源代码管理，也不要将生产密钥留在 shell 历史记录、日志、聊天、工单或未加密的备份中。
- 为每个保管库或生产签名者使用唯一的高熵密码短语。将密码短语存储在密码管理器或分割保管流程中，不要与加密的私钥放在同一个文件或备份包中。
- 将 Taira 和 Minamoto 的密钥分开。将 Taira 密钥视为一次性的测试网材料，将 Minamoto 密钥视为对生产资金的控制权。
- 备份私钥、公钥、账户 ID、账户配置方案，以及恢复签名者所需的任何账户恢复说明或保管说明。如果私钥没有附带网络上下文，恢复时很容易误用。
- 对于生产签名者，至少保留一份加密的离线备份和一份位于不同地理位置的加密备份。在依赖备份之前，先通过小型只读操作测试恢复。
- 如果私钥、密码短语、备份介质或签名主机可能已经泄露，轮换或更换签名者。

更多详情参见[存储加密密钥](/zh-hans/guide/security/storing-cryptographic-keys.md)和[密码安全](/zh-hans/guide/security/password-security.md)。

## 4. 在 Taira 上获取测试网 XOR {#_4-get-testnet-xor-on-taira}

Taira 水龙头会向你的账户发送测试网 XOR。如果账户不存在，它会创建该账户，并支付交易费用。

使用 Musubi 钱包时，一条命令即可完成所有操作：

```bash
musubi wallet fund
musubi wallet balance
```

如果该命令中断，它会输出日志文件的路径。将该路径传给 `musubi wallet fund --resume <JOURNAL>`，即可继续跟踪同一请求，而不是发起第二个请求。

如果要直接为 `taira.client.toml` 中的账户充值：

1. 读取水龙头策略。
2. 准备并签署领取请求。CLI 会求解水龙头的工作量证明难题。
3. 提交领取请求并等待结果。

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

该策略说明由谁发放资金以及发放多少。准备领取请求之前，将其中的发放方与网络运维人员公布的发放方进行比较。代码为 `account_faucet_disabled` 的 `503` 表示该部署没有水龙头。

该策略是未签名的发现数据。自动化流程应固定预期的授权主体、资产定义及金额，而非信任每次响应。若准备好的交易与所传入的值不同，`prepare` 会拒绝该交易。

日志目录必须是新目录。它保存已签名的领取请求，因此中断的请求可以继续执行，而无需再次发起领取：

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

发送交易之前，确认余额：

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

若领取已生效但资产尚不可见，请等待并重试读取，再发送写入。

水龙头是一项公共服务。如果请求返回 `502` 或超时，先等待一段时间，再考虑更改密钥或配置。

该水龙头只提供 Taira 测试网资金。不要在 Minamoto 流程中使用测试网 XOR、水龙头账户或 Taira 测试签名者。

## 5. 创建 Minamoto 客户端配置 {#_5-create-a-minamoto-client-config}

使用 Minamoto 前，请向运营方确认主网服务端点，并验证 TLS 证书与主机名匹配。

为 Minamoto 使用单独的密钥对。不要在主网上复用 Taira 密钥。

创建 `minamoto.client.toml`：

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

顶层的 `chain` 是 SORA Nexus 主网的链 ID。`[account].profile = "minamoto"` 选择 Minamoto 的 I105 链区分符；端点主机名和链 ID 不会隐式选择它。

通过你信任的渠道从主网运维人员处获取网络 ID。该端点也会在 `/v1/accounts/capabilities` 报告网络 ID，但只能将该响应用于比较：端点无法证明自己的身份。

使用主网前缀将 Minamoto 公钥转换为规范的 I105 账户 ID：

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

在账户通过主网接入流程或治理流程完成开通并获得资金之前，只运行读取类检查：

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

不要对 Minamoto 运行 Taira 水龙头命令。

## 6. 使用 XOR 为 Minamoto 账户注资 {#_6-fund-a-minamoto-account-with-xor}

Minamoto 费用以生产环境的 XOR 支付，并且 Minamoto 没有公共水龙头。通过经批准的主网接入转账或国库转账为所配置的账户充值，或者从现有的有资金的 Minamoto 账户接收 XOR。

提交写入之前，先通过只读检查验证规范账户 ID 和资金情况。将 Minamoto XOR 视为生产资金：先在 Taira 上演练相同的操作，使用独立的生产密钥，并且不要假定主网交易可以重置。

Taira XOR 不能支付 Minamoto 费用。测试网余额和水龙头领取的资金不会转移到 Minamoto。

## 7. 在现有数据空间中工作 {#_7-work-inside-an-existing-dataspace}

对数据空间内的账本对象使用完全限定域名。例如，公开数据空间中的项目域应采用：

```text
apps.universal
```

域是租用的。有资金的账户可以通过支付一年的租金以及交易费用来获得未被占用的名称。Musubi 钱包可以一步完成租金报价和域注册：

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

添加 `--prepare` 可以只签名而不提交，然后将输出的日志文件路径传给 `--submit`。

如果要先以文件形式审查计划，在 JSON 意图文件中描述该域，并使用 `iroha` 规划器。[SNS 注册服务 API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) 说明了各个意图字段：

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

在一分钟内应用计划，否则需要重新创建。计划与其网络、授权账户以及创建时所依据的账本状态绑定，因此 Taira 计划不能在 Minamoto 上使用。使用 `minamoto.client.toml` 单独生成并批准主网计划。

账户别名使用相同的数据空间后缀：

```text
alice@apps.universal
alice@universal
```

严格的账户字段仍使用规范的 I105 账户 ID。将别名视为人类可读的绑定，它们会解析为规范账户 ID。

## 8. 配置新的数据空间 {#_8-provision-a-new-dataspace}

新的数据空间会改变父网络，因此父网络运维人员和数据空间所有者都要参与。你在一个小型 TOML 文件中描述数据空间，然后由 `iroha dataspace` 命令规划、应用并检查它。新的数据空间由父网络的验证节点运行。

新的数据空间是在其父网络上提交的目录变更，而不是客户端设置。受支持的命令是 `iroha dataspace plan|apply|status`。它会在父网络现有的验证者上，为私有应用注册一个数据空间。该运行时要求父网络使用 HTTPS，并拥有四个与已签名创世名册相符的当前 NPoS 验证者；它会拒绝由所有者提供的委员会、SSH 或边缘配置以及 `[monitor]` 设置。父网络的验证者为新数据空间的通道认证区块；全局链通过引用合并这些区块，并针对共享状态执行其中的交易，因此该数据空间并不是独立签名的数据空间根。受限可见性会过滤 Torii 读取和对等节点间的消息传播，但每个父网络验证者和观察者仍会执行并存储该通道的数据：受限并不意味着机密。

此工作流尚未达到在生产网络中使用的标准。应在测试网络上演练。

### 前提条件 {#prerequisites}

| 角色 | 需要具备 |
| --- | --- |
| 父网络运维人员 | 四个使用权益证明并通过 HTTPS 提供 Torii 服务的验证节点，且每个验证节点都已注册 `Committee` 凭据 |
| 父网络运维人员 | 一个标识网络及其验证节点的信任配置文件，并通过你信任的渠道发送给你 |
| 数据空间所有者 | 一个有资金且持有 `CanSetParameters` 的账户，注册数据空间需要该权限 |
| 数据空间所有者 | 验证节点接受的运维密钥，用于需要身份验证的读取；它不是所有者密钥 |

这些命令还需要一个公共信任配置文件。网络运营方使用 `iroha dataspace export-profile` 为每个父网络导出该文件，其依据是已签名创世、创世公钥、四个验证者的对等节点记录，以及独立选定的网络 ID、链 ID 和账户判别符。请通过可信渠道从运营方获取该文件：端点自身的响应不能选择其信任根。只要验证者身份及其构建和配置指纹仍然相符，就可以在该父网络上的新部署中复用此配置文件。经过认证的网络读取还需要一个单独的运营方凭据，所选验证者必须将其列入允许列表；请将它与所有者密钥分开保管。

### 描述数据空间 {#describe-the-dataspace}

创建 `dataspaces/payments.toml`：

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` 限制你支付的全部费用：名称租用费用和所有交易费用。所有者密钥文件必须只有你可以读取。数据空间默认是私有的，其名称的租期为一年。

### 规划、应用和检查 {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` 检查验证节点、你的权限和你的资金，然后保存一份计划供审查。它不会发送交易。
- `apply` 注册数据空间，授予其所有权，并租用其名称。
- `status` 从网络读取结果，绝不提交任何内容。

这些命令不接受客户端配置。它们的状态保存在 `~/.iroha-dataspaces` 中。保留该目录：超时后再次运行同一命令，即可继续执行同一操作。

操作身份由网络、所有者和数据空间名称派生，因此另一个父网络（例如 Minamoto）上的数据空间需要自己的定义、信任配置文件和操作；Taira 操作不能被推广。完整的规划与恢复规则请参阅[部署契约](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md)。

当 `status` 报告 `deployment_complete` 为 `true` 时，操作即告完成。此时新的数据空间也会出现在公共目录中：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[数据空间部署规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md)详细说明了信任配置文件、恢复和验证。运维人员还可以检查每条通道是否都有对应的清单：

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## 相关页面 {#related-pages}

- [安装 Iroha 3](/zh-hans/get-started/install-iroha.md)
- [通过 CLI 操作 Iroha 3](/zh-hans/get-started/operate-iroha-via-cli.md)
- [为私有数据空间赞助费用](/zh-hans/get-started/private-dataspace-fee-sponsor.md)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [创世区块参考](/zh-hans/reference/genesis.md)
- [SORA Nexus 白皮书](/downloads/sora-nexus-whitepaper.pdf)（PDF，英文）
