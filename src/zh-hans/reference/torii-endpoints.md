---
translation_locale: zh-hans
translation_source: /reference/torii-endpoints.md
translation_source_hash: 6334158abe5942cb2e173f44738a330c268b0572bf731a6a4477ac5f1b645366
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Torii 端点 {#torii-endpoints}

Torii 是 Iroha 3 的 HTTP、SSE 和 WebSocket 网关。它同时提供面向账本的 API 和运维端点。

当前的协议规则如下：

- 规范的二进制格式是 **Norito**
- 同时提供两种表示形式的端点，在请求没有 `Accept` 标头，或只包含品质值非零的 `*/*` 或 `application/*` 范围时，以 JSON 响应；如需 Norito，请发送 `Accept: application/x-norito`
- 指标以 Prometheus 格式提供

使用本页查找任务对应的路由族、所需的凭据，以及所有路由共用的规则。[Torii API 控制台](/zh-hans/reference/torii-api-console.md)列出文档中的每项操作及其参数和 schemas。

有关格式详情、内容协商、布局标志、schema 哈希值和 Norito RPC 的指南，参见 [Norito 参考](/zh-hans/reference/norito.md)。

## 常用端点 {#common-endpoints}

| 端点 | 格式 | 用途 |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito 或 JSON | 提交已签名的交易；`202` 表示已准入，而不是已执行 |
| `GET /v1/pipeline/transactions/status` | Norito 或 JSON | 读取一个交易哈希值的流水线状态 |
| `POST /v1/pipeline/transactions/batch` | Norito | 在一次请求中提交多笔相互独立的已签名交易 |
| `POST /v1/pipeline/transactions/details` | Norito 或 JSON | 使用已签名的查询读取一笔交易的完整记录 |
| `POST /v1/fees/quote` | JSON | 为未签名交易的费用意图获取报价 |
| `POST /v1/query` | Norito 或 JSON | 提交已签名的查询 |
| `GET /v1/events/ws` | WebSocket | 订阅事件流 |
| `GET /v1/events/sse` | SSE | 通过 SSE 订阅事件流 |
| `GET /v1/blocks/stream` | WebSocket | 流式接收已提交的区块 |
| `GET /v1/peers` | Norito 或 JSON | 在线的对等节点；需要运维签名 |
| `GET /livez` | 文本 | 仅表示进程存活，不代表协议已就绪 |
| `GET /readyz` | 文本 | 当共识准入和信标保管可用时就绪；在紧急 Fast 启动期间，或已配置的 ISO 20022 桥接无法持久化审计记录时返回 `503` |
| `GET /health` | 文本 | 确认 Torii 能够响应请求；不测试就绪状态 |
|`GET /v1/api/version`|文本|规范已签名区块的传输格式版本；创世之前返回 `503`|
| `GET /status` | Norito 或 JSON | 高层级诊断状态 |
| `GET /metrics` | Prometheus | Prometheus 抓取端点 |
| `GET /v1/schema` | JSON | 每一类数据模型类型的数量，以及 64 个示例类型名称 |
| `GET /openapi.json` | JSON | 当前活动的 Torii HTTP 路由的 OpenAPI 文档 |
| `GET /v1/parameters` | JSON | 节点参数快照 |
| `GET /v1/node/capabilities` | JSON | 节点功能和数据模型元数据 |
| `GET /v1/accounts/capabilities` | JSON | 网络标识和签名算法，无需账户即可读取 |
| `GET /v1/time/now` | JSON | 网络时间快照，包括偏移量和置信度 |
| `GET /v1/time/status` | JSON | 时间同步诊断信息；需要运维签名 |

当共识准入可用时，`/readyz` 返回 `Ready`。当共识驱动程序不存在或已停止、节点以紧急 Fast 模式运行，或已启用的 ISO 20022 桥接无法持久保存其审计记录时，它返回 `503`。使用 `/readyz` 控制是否放行流量，使用 `/livez` 决定是否重启。

SSE 路由响应 `Accept: text/event-stream`：

```http
Accept: text/event-stream
```

如果请求只接受其他媒体类型，则会以 `406` 拒绝。如果无法打开流（例如身份验证失败），Torii 返回带有相应状态码的普通 JSON 错误封装。事件流和区块流不为 `Last-Event-ID` 保留重放日志：`/v1/events/sse` 和 `/v1/events/ws` 只传送订阅之后发生的事件，而 `/v1/blocks/stream` 从其订阅请求中指定的区块高度继续。WebSocket 客户端提供子协议 `iroha-norito-v1`。完整的客户端参见[流式接收事件示例](/zh-hans/cookbook/stream-events.md)。

`/openapi.json` 是为 schema 中的路由生成的规范，并非完整的路由清单。节点会省略其构建中不包含的操作，而某些已挂载的路由（例如公共 SoraFS 网关和托管应用网关）不在该文档中。根据节点的实时文档生成路由客户端。使用 [Torii API 控制台](/zh-hans/reference/torii-api-console.md)加载该实时文档、测试 JSON 路由、复制 curl 请求，并根据当前 schema 生成客户端代码。

每个由目录支持的 OpenAPI 操作都包含一个 `x-iroha-route-auth` 对象。由目录支持的 MCP 工具以 `_meta["iroha/routeAuth"]` 形式提供相同的信息。两种投影都包含 `schemaVersion`、`stableRouteId`、`authentication` 和 `admission`。将版本 `1` 视为精确的格式：拒绝不受支持的 `schemaVersion`，而不要猜测应如何解释其身份验证标签或准入标签。路由元数据描述请求边界，并不取代该边界所要求的凭据。

## 身份验证概览 {#authentication-at-a-glance}

`authentication` 标签说明路由需要哪些凭据：

| `authentication` | 调用方发送的内容 |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | 没有该路由特有的要求 |
| `torii_default` | 默认无需发送任何内容；如果节点设置了 `torii.require_api_token`，则发送 `x-api-token` 标头 |
| `canonical_account_signature` | 已注册账户的[应用账户标头](#app-account-request-protocol) |
| `optional_canonical_account_signature` | 访问公共数据空间时无需发送任何内容；要包含该账户可以读取的受限数据空间，则发送应用账户标头 |
| `canonical_signed_body` | 本身已签名的请求体，例如交易或已签名的查询 |
| `operator_signature` | 允许列表中某个密钥的[运维标头](#operator-request-protocol) |
| `operator_credential_exchange` | 运维会话路由的 WebAuthn 注册数据或登录数据 |
| `onboarding_token` | `x-iroha-onboarding-token` 中的专用令牌，用于受赞助的账户接入 |
| `identity_bound_signature` | 由特定验证节点密钥或受治理的审计方密钥生成的运维式签名 |
| `protocol_handshake` | 由协议定义的凭据，例如 Connect 会话令牌或 SoraFS 流令牌 |
| `manifest_conditional_content` | 访问公开内容包时无需发送任何内容；访问受角色或赞助方限制的内容包时，发送应用账户标头 |
| `nested_route_authentication` | MCP 工具调用所选路由的凭据，通过工具参数传递 |

API 令牌是节点范围的控制措施。启用后，除表中的凭据之外还需要提供该令牌。具有本地最终性的私有数据空间始终需要 API 令牌。

## 试用 Taira 实时路由 {#try-live-taira-routes}

公共 Taira 测试网提供的 Torii JSON 接口，与应用程序客户端用于只读浏览的接口相同。以下命令不需要密钥：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

尝试针对当前世界状态读取资源：

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

如果公共测试网的路由返回 `502`、超时或报告队列饱和，将其视为端点可用性问题，稍后重试，然后再调试客户端代码。

## 共识与运行时端点 {#consensus-and-runtime-endpoints}

下面的每个 Sumeragi 路由都需要运维请求签名。除证据路由之外，所有路由还需要启用遥测功能的构建，以及公开这些路由的[遥测配置](#telemetry-profiles)。

| 端点 | 格式 | 用途 |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito 或 JSON | 由状态归约器维护的权威共识状态 |
| `GET /v1/sumeragi/diagnostics` | JSON | 非权威的流水线、队列和通道诊断信息 |
| `GET /v1/sumeragi/status/sse` | SSE | 持续的权威共识状态流 |
| `GET /v1/sumeragi/lanes` | Norito 或 JSON | 已提交的通道，以及该节点上每条通道的实例 |
| `GET /v1/sumeragi/consensus-keys` | JSON | 活动的共识密钥 |
| `GET /v1/sumeragi/bls-keys` | JSON | 活动的 BLS 共识密钥 |
| `GET /v1/sumeragi/params` | JSON | 当前的链上 Sumeragi 参数 |
| `GET /v1/sumeragi/evidence` | JSON | 证据记录，可通过查询字符串过滤 |
| `GET /v1/sumeragi/evidence/count` | JSON | 证据记录的数量 |

当前轮次、领导者、锁定和已提交高度都是状态快照的字段。要从验证节点集合之外验证最终性，使用 `/v1/bridge/finality/*` 证明，而不是运维诊断信息。

运行时升级是受治理的变更集。以下路由绝不会激活变更集：它们只起草供本地签名的提案和认证声明，网络在变更集的生效高度应用已批准的变更集。

| 端点 | 身份验证 | 用途 |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | 账户签名 | 活动的 IVM ABI 版本 |
| `GET /v1/runtime/abi/hash` | 无 | 活动的 IVM ABI 哈希值 |
| `GET /v1/runtime/metrics` | 账户签名 | 运行时指标快照 |
| `GET /v1/runtime/release` | 运维签名 | 该节点的发布版本，以及它能否执行当前和已排期的选择 |
| `GET /v1/runtime/upgrades` | 运维签名 | 已提交的运行时选择和所有已记录的变更集 |
| `POST /v1/runtime/upgrades/draft` | 运维签名 | 起草变更集，用于激活该发布版本附带的新增内容 |
| `POST /v1/runtime/upgrades/propose` | 运维签名 | 起草用于安排变更集的 SORA 议会提案 |
| `POST /v1/runtime/upgrades/attest/{id}` | 运维签名 | 起草该验证节点的声明，说明其发布版本支持某个已排期的变更集 |
| `POST /v1/runtime/upgrades/cancel/{id}` | 运维签名 | 起草用于撤回已排期变更集的提案 |
| `POST /v1/runtime/migrations/draft` | 运维签名 | 起草存储迁移的一个步骤 |
| `GET /v1/runtime/containments` | 运维签名 | 紧急遏制措施及其状态 |
| `GET /v1/runtime/boundaries` | 运维签名 | 历史边界：采用锚点、启动下限和检查点 |
| `GET /v1/runtime/checkpoint/package` | 运维签名 | 该节点向新节点提供的检查点包的描述符 |

## 应用与 SORA Nexus 路由族 {#app-and-sora-route-families}

使用面向应用的功能集构建时，Torii 会为区块浏览器、SORA 服务、跨链桥流程、证明和存储提供更多 JSON 路由族。标准节点构建包含该功能集，但只有当网络具有相应的状态或服务时，路由族才会返回有用的结果。

`/openapi.json` 描述在生成的应用 API 目录中注册的路由；对于其中包含的条目，它是权威的，但并不涵盖进程所挂载的每个路由。特别是，公开的本地 SoraFS CID 路由和 well-known 路由挂载在该生成文档之外，必须直接探测。

下面的表格按任务对所有路由族进行分组。“账户”表示[应用账户标头](#app-account-request-protocol)；“可选账户”表示未签名的请求只能看到公共数据空间；“运维”表示[运维标头](#operator-request-protocol)；“无”表示只适用节点范围的 API 令牌。[API 控制台](/zh-hans/reference/torii-api-console.md)列出每个路由族的其余路由。

名称中包含 `draft`、`prepare`、`plan`、`propose` 或 `instructions` 的路由返回未签名的指令或交易，由调用方在本地检查并签名。Torii 绝不接受私钥。

### 账户、名称与身份 {#accounts-names-and-identity}

| 路由族 | 身份验证 | 用途和主要路由 |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | 可选账户 | 列出账户，并读取单个账户的资产、历史、交易、角色和权限；`/v1/accounts/{uaid}/portfolio` 汇总一个通用账户 ID 名下各账户的持有量 |
| `/v1/accounts/{account_id}/signing-key` | 无 | 读取账户注册的链下签名密钥（如果有） |
| `/v1/accounts/onboard/*` | 接入令牌 | 创建由赞助方支付费用的账户；`/v1/accounts/onboarding/readiness` 报告该服务是否就绪 |
| `/v1/accounts/faucet/*` | 工作量证明谜题 | 在运行水龙头的网络上请求测试资金；从 `/v1/accounts/faucet/puzzle` 开始 |
| `/v1/accounts/recovery/*` | 账户 | 设置监护人，并提议、批准、取消或最终完成对已丢失控制器的替换 |
| `/v1/aliases/*` | 账户；`resolve` 和 `by-account` 为可选账户 | 解析账户别名，并规划别名的设置、续订和自动续订 |
| `/v1/sns/*` | 无 | 读取 SORA Name Service 名称和后缀策略 |
| `/v1/identifiers/*`、`/v1/identifier-policies` | 解析时为账户；策略和回执为无 | 根据已发布的策略，将加密的标识符（例如电话号码）解析为账户 |
| `/v1/multisig/*` | 账户 | 提议、批准、取消和查询多签提案 |
| `/v1/roles` | 可选账户 | 列出角色及其权限 |
| `/v1/space-directory/*` | 读取时为可选账户；起草时为账户 | 读取或起草将通用账户 ID 绑定到数据空间的清单 |

### 资产与支付 {#assets-and-payments}

| 路由族 | 身份验证 | 用途和主要路由 |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | 可选账户 | 列出和查询域 |
| `/v1/assets/*` | 可选账户；`transfer` 为账户 | 读取资产定义、持有者和变动，解析资产别名，并准备或提交转移 |
| `/v1/nfts`、`/v1/rwas` | 可选账户 | 列出和查询 NFT 和现实世界资产批次 |
| `/v1/nft-offers/*` | 无 | 读取一次性的 NFT 出售要约，以及原生 NFT 市场是否可用 |
| `/v1/bonds/*` | 无 | 读取债券及其持有者的应得权益 |
| `/v1/confidential/assets/{definition_id}/transitions` | 无 | 读取机密资产的策略转换 |
| `/v1/controls/asset-transfer/query` | 账户 | 读取适用于某次资产转移的冻结和限额控制 |
| `/v1/repo/agreements` | 列表为无；查询时为账户 | 列出回购协议 |
| `/v1/subscriptions/*` | 读取时为无；更改时为账户 | 读取计划和订阅，记录用量，以及收费、暂停、恢复或取消 |
| `/v1/retail/recipients/*` | 账户 | 通过运维人员配置的银行路由查找收款人 |
| `/v1/fees/quote`、`/v1/fee-sponsor-programs/by-id`、`/v1/fee-sponsor-enrollments/by-id` | 账户 | 为交易的费用意图获取报价，并读取费用赞助计划和登记信息 |
| `/v1/validation-fee/*` | 账户 | 获取验证费报价，并读取账户的月度状态、对账单、回执和治理提案 |
| `/v1/kagemusha/*` | 账户 | 登记离线现金钱包，并恢复其充值回执和账本最终性 |
| `/v1/iso20022/*` | 运维，以及参与方或审计角色 | 提交和跟踪 [ISO 20022 报文](#iso-20022-bridge) |

### 交易、历史与证明 {#transactions-history-and-proofs}

| 路由族 | 身份验证 | 用途和主要路由 |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | 提交时为已签名的请求体；`status` 为无；恢复和预检为运维 | 提交交易并跟踪其在流水线中的进展 |
| `/v1/transactions/query` | 可选账户 | 查询已提交的交易，最新的排在最前 |
| `/v1/explorer/*` | 可选账户；`metrics` 为账户 | 账户、资产、域、区块、交易和指令的[区块浏览器视图](#ledger-visibility-and-explorer-cursors)，并提供 SSE 流 |
| `/v1/ledger/*` | `headers`、`state` 和 `state-proof` 为无；区块和区块证明为账户 | 读取区块头、状态根，以及某个条目属于某个区块的证明 |
| `/v1/bridge/finality/*` | 无 | 读取最终性证明和证明包，供验证节点集合之外的客户端验证 |
| `/v1/proofs/*` | 单个证明为无；查询时为已签名的请求体；`retention` 为运维 | 读取已验证证明的记录 |
| `/v1/zk/*` | 密钥、证明和标签为无；其余为账户 | 读取验证密钥和证明记录，存储证明附件，并验证一个批次的证明 |
| `/v1/privacy/*` | `capabilities` 为账户；签发时为签发者凭据 | 读取隐私协议的功能，并在部署配置了签发者时签发匿名凭据 |
| `/v1/triggers/*` | `completed` 为运维；生命周期证明为无 | 读取已完成的触发器执行和触发器生命周期见证数据 |
| `/v1/amx/debit-approval/{height}` | 具有 `CanReadAllLedgerData` 的账户 | 证明原子跨数据空间交易在某个高度的扣减批准 |

### 合约、治理与应用 {#contracts-governance-and-applications}

| 路由族 | 身份验证 | 用途和主要路由 |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | 活动、事件和汇总为可选账户；`state` 为无；其余为账户 | 调用、模拟、查看和检查[智能合约](/zh-hans/blockchain/smart-contracts.md) |
| `/v1/gov/*` | 大多数路由为账户；匿名选票为无 | 读取公投、锁定和计票结果，起草议会提案和状态转换，并投票；`/v1/gov/stream` 流式传输更新 |
| `/v1/ministry/agenda/proposals/*` | 账户 | 为信息部起草和读取议程提案 |
| `/v1/musubi/*` | 账户 | 在 `queries/` 下查询 Musubi 包注册表，在 `instructions/` 下构建其指令 |
| `/v1/games/*` | 无 | 读取支持的游戏配置、会话和会话证明 |
| `/v1/ram-lfe/*` | 策略为无；执行时为账户 | 运行[隐藏函数程序](/zh-hans/blockchain/ram-lfe.md#torii-routes)并验证其回执 |
| `/v1/soracles/*` | 无 | 读取预言机数据源、其历史和最新的 DeFi 认证声明 |
| `/v1/connect/*` | Connect 会话令牌 | 在应用和钱包之间创建 [Iroha Connect](/zh-hans/cookbook/wallet-connect.md) 会话，并中继其 WebSocket 帧 |
| `/v1/kaigi/*` | 参见 [Kaigi 会话](#kaigi-sessions) | 读取会议记录、信令元数据和中继状态 |
| `/v1/notify/devices` | 账户 | 注册或移除接收推送通知的设备 |
| `/v1/webhooks/*` | 运维 | 注册、列出或删除 webhooks |
| `/v1/mcp` | 所选工具的路由所要求的凭据 | 将 Torii 路由作为 Model Context Protocol 工具提供；默认配置为 `read_only`，会隐藏运维路由 |

### SORA Nexus、跨链桥与存储 {#nexus-bridges-and-storage}

| 路由族 | 身份验证 | 用途和主要路由 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | 生命周期、质押和公共通道为无；隐私结算为账户或身份绑定签名 | 读取数据空间生命周期、验证节点、质押和待领取的奖励；准备质押；执行隐私结算和隐私兑换 |
| `/v1/sccp/*` | 无 | 读取 SCCP 轻客户端、委员会、消息、证明、控制措施和治理就绪状态 |
| `/v1/da/*` | 清单、承诺和策略为无；提取或生成证明时为账户 | 提取[数据可用性](/zh-hans/blockchain/sora-nexus-services.md)载荷，并生成或验证其承诺的证明 |
| `/v1/sorafs/*` | 取决于任务 | 固定、发布、修复和审计已存储的内容；发现提供方；跟踪申诉、内容审核、计费和透明度报告 |
| `/routing/v1/*` | 无 | 查找某个内容 ID 的提供方或某个对等节点的地址 |
| `/sorafs/cid/{cid}`、`/.well-known/sorafs/manifest` | 无 | 从该节点提供 SoraFS 内容 |
| `/v1/evidence/*` | 被指派的陪审员、审计方或审查者的账户 | 在有时限的会话中查看 SoraFS 内容审核证据，并查看依法保留状态和访问日志 |
| `/v1/soracloud/*` | 账户；公开发现为无 | 部署和运维 SoraCloud 服务、应用、智能体、模型和训练作业 |
| `/v1/content/{bundle}/{path}` | 取决于内容包清单 | 提供链上内容包中的文件 |
| `/api/*`、`/v1/app-api/*`、`/v1/api/cid/*` | 由托管服务设置 | 将请求路由到托管在 SoraCloud 上的应用 |
| `/v1/soradns/directory/*` | 无 | 读取最新的 SoraDNS 解析器目录及其事件 |
| `/v1/vpn/*` | 账户；`profile` 为无 | 获取 SoraNet VPN 会话的报价、开启会话并读取其回执 |
| `/v1/soranet/privacy/*` | 运维 | 收集保护隐私的中继遥测数据 |

SCCP 是 SORA 跨链协议。其路由只读取已提交的状态；转移需要一条已由议会激活的路由，并且该协议尚未达到生产使用标准。

### 节点运维 {#node-operation}

| 路由族 | 身份验证 | 用途和主要路由 |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | `capabilities` 为无；投影为运维或账户 | 读取节点的 ABI 版本、数据模型版本和查询功能 |
| `/v1/configuration`、`/v1/policy` | 运维 | 读取活动的节点配置和准入策略 |
| `/v1/operator/auth/*` | WebAuthn；管理凭据时为运维 | 注册运维安全密钥并开启[运维会话](#operator-request-protocol) |
| `/v1/telemetry/*` | 无 | 读取最新的对等节点遥测快照，或流式接收实时网络遥测数据 |
| `/v1/sumeragi/*`、`/v1/runtime/*` | 参见[共识和运行时](#consensus-and-runtime-endpoints) | 观察共识并准备运行时升级 |
| `/v1/debug/*`、`/debug/pprof/profile` | 运维 | 检查跨数据空间的证明缓存；CPU 性能分析需要启用 `profiling-endpoint` 功能的构建 |

### 流水线状态读取限制 {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` 可能会因资源限制而拒绝读取：

- **413，`history_read_exceeds_request_budget`：** 某个必需的历史条目超出请求预算。`details.field` 标识资源，`details.actual` 是所需数量，`details.expected` 是限制。响应不包含重试提示；以相同的预算重复相同的请求，无法解决此限制。
- **429：** 本地读取容量不足，无法完成请求。重试之前，按照 `Retry-After` 和对应的 `details.retry_after_seconds` 提示等待。

这两种拒绝都不能确定交易不存在，也不能确定最终的执行结果。

## 集合查询 {#collection-queries}

列出集合的路由（例如 `/v1/accounts`、`/v1/assets/definitions`、`/v1/nfts`、`/v1/transactions/query` 和 `/v1/subscriptions`）共用一种查询语言。将控制项作为查询参数发送到 `GET` 路由，或作为 JSON 成员发送到对应的 `POST .../query` 路由。

| 控制项 | 含义 |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | 针对行字段的条件，最大 32 KiB |
| `sort` | 最多 8 个字段，以逗号分隔；开头的 `-` 表示降序排序 |
| `select` | 最多 64 个要返回的字段 |
| `limit` | 每页的行数；除非运维人员另行更改，否则默认值为 100，最大值为 500 |
| `cursor` | 上一页的 `next_cursor` 值 |
| `include_total` | 统计所有匹配的行，并以 `total` 返回数量 |
| `aggregate` | 仅限 `POST`：对行进行分组，并计算 `count`、`sum`、`min`、`max`、`avg` 或 `distinct_count` |

过滤器使用 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in`、`not in`、`is null` 或 `exists()` 比较字段，并使用 `and`、`or` 和 `not` 组合条件。响应始终具有相同的结构：

```json
{ "items": [], "next_cursor": null }
```

继续读取，直到 `next_cursor` 为 `null`。某一页可能行数不足甚至为空，但仍有下一页。交易、账户历史、资产变动和合约事件等历史集合首先返回最新的行，并拒绝 `sort`、`include_total` 和 `aggregate`。

Torii 不会静默忽略任何内容：未知参数、集合未公开的字段或格式错误的值都会返回 `400`，并附带指明相应控制项的代码，例如 `invalid_filter` 或 `invalid_cursor`。检查过多行的查询会失败，并返回 `query_scan_limit_exceeded`；此时应缩小过滤范围。[集合查询规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)列出了每个集合的字段。

这些集合共享同一种查询语言和分页封装。在两种方法都存在的情况下，`GET` 和 `POST …/query` 共享相同的查询语义，且只有 `POST` 接受 `aggregate`。对于回购协议，`POST` 需要规范账户签名，而 `GET` 允许未签名读取：

| 集合 | 列表 | 查询 |
| --- | --- | --- |
| 域 | `GET /v1/domains` | `POST /v1/domains/query` |
| 账户 | `GET /v1/accounts` | `POST /v1/accounts/query` |
| 资产定义 | `GET /v1/assets/definitions` | `POST /v1/assets/definitions/query` |
| NFTs | `GET /v1/nfts` | `POST /v1/nfts/query` |
| RWA 批次 | `GET /v1/rwas` | `POST /v1/rwas/query` |
| 账户余额 | `GET /v1/accounts/{account_id}/assets` | `POST /v1/accounts/{account_id}/assets/query` |
| 资产持有人 | `GET /v1/assets/{definition_id}/holders` | `POST /v1/assets/{definition_id}/holders/query` |
| 资产变动 | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
| 交易 | — | `POST /v1/transactions/query` |
| 账户交易 | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
| 回购协议 | `GET /v1/repo/agreements` | `POST /v1/repo/agreements/query` |
| 账户权限 | `GET /v1/accounts/{account_id}/permissions` | `POST /v1/accounts/{account_id}/permissions/query` |
| 订阅计划 | `GET /v1/subscriptions/plans` | `POST /v1/subscriptions/plans/query` |
| 订阅 | `GET /v1/subscriptions` | `POST /v1/subscriptions/query` |
| UAID 清单 | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
| 账户变动 | `GET /v1/accounts/{account_id}/history` | `POST /v1/accounts/{account_id}/history/query` |
| 合约活动 | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| 合约事件 | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| 债券 | `GET /v1/bonds` | — |
| 债券权益 | `GET /v1/bonds/{bond_id}/entitlements` | — |

权限行包含 `name` 和 `payload`，其中包括直接授予和从角色继承的授权。订阅计划包含 `id`、`provider`、`billing` 和 `pricing`。订阅是扁平的行，包含 `id`、`owned_by`、小写的 `status`、其状态字段、`invoice` 和 `plan`。UAID 清单记录位于 `items` 中；UAID 限定路径和游标的作用域。

## 账户身份验证、可见性与区块浏览器游标 {#account-authentication-visibility-and-explorer-cursors}

### 应用账户请求协议 {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. 客户端为一个网络构建请求字节并对其签名。
2. 请求携带账户、公钥、签名、时间和 nonce。
3. Torii 检查密钥是否属于该账户、签名是否有效，以及请求是否为近期发出且从未使用过。
4. Torii 只读取该账户可以查看的数据空间。
5. 客户端收到结果。

</FlowScene>

面向应用的路由接受以下三种形式之一：不带身份验证标头、一份直接的单密钥证明，或一份多签见证数据。每个身份验证标头最多只能出现一次。

要直接提供证明，同时发送全部五个标头：

- `X-Iroha-Account`：账户地址的确切规范小写 `0x` 十六进制形式，或有效的规范 ASCII 账户别名。I105 文本不能安全地用作 HTTP 字段值；应使用该账户的规范十六进制写法。
- `X-Iroha-Public-Key`：签名者的规范公钥字节，不含算法标签，采用严格的带填充 base64。账户 ID 是对控制器的承诺，不包含密钥，因此请求必须提供该密钥。
- `X-Iroha-Signature`：采用严格的带填充 base64 编码的签名载荷。
- `X-Iroha-Timestamp-Ms`：规范的无符号十进制 Unix 时间戳，以毫秒为单位，且在所配置的时钟偏差窗口内。
- `X-Iroha-Nonce`：1 到 256 个可打印的 ASCII 字节（`0x21` 到 `0x7e`），在重放窗口内必须唯一。

已注册的单密钥控制器对以下确切字节签名：

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

构造规范查询时，将原始查询按 `application/x-www-form-urlencoded` 解析（`+` 表示空格），对其中的键值对进行百分号解码，按 `(key, value)` 排序，然后再次进行表单编码。该协议最多允许 64 个解码后的键值对和 64 KiB 的原始查询文本。严格按照传输的内容对正文字节计算哈希值。不要在固定的 32 字节网络 ID 与大写的方法名之间插入分隔符。

V1 验证器还会在解析之前施加上限：方法标记为 32 字节，经百分号编码的请求路径为 64 KiB，直接账户标识为 36 KiB。账户别名的结构限制更严格，最多为三个名称段及其分隔符。超出任一上限时，身份验证会在验证签名或按输入大小分配内存之前失败。

网络激活 `iroha.account.signing_key.v1` 新增内容后，账户可以注册单独的链下签名密钥。此类账户只能使用该密钥对 Torii 请求进行身份验证：由其控制器签名的请求和多签见证数据都会被拒绝。此时，签名覆盖的是围绕请求构建、绑定特定用途的封装，而不仅仅是请求字节。从 `GET /v1/accounts/{account_id}/signing-key` 读取已注册的密钥及其代次；有关该封装，参见[签名密钥规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)。

多签控制器则必须发送 `X-Iroha-Witness`，其内容为采用严格的带填充 base64 编码的规范 Norito，并省略 `X-Iroha-Public-Key`、`X-Iroha-Signature`、`X-Iroha-Timestamp-Ms` 和 `X-Iroha-Nonce`。在这种形式下，`X-Iroha-Account` 是可选的；如果存在，它必须等于见证数据的 `subject_account`。`CanonicalRequestWitnessV1` 包含 `schema_version`、`subject_account`、`timestamp_ms`、`nonce`、一个针对特定网络的请求字节计算的 Iroha `Hash`（范围截至请求体摘要，但不包含时效性字段）、最多 64 个成员签名，以及账户的多签策略。每个签名按索引指定其成员，索引按递增顺序排列。每个成员签署的是同一载荷的规范 Norito 编码，其中不包含签名和策略。Torii 检查策略是否与账户承诺匹配，并且经过验证的成员必须满足该策略。编码后的见证数据上限为 1 MiB。

不提供任何身份验证标头，即选择匿名访问。提供任何不完整、混合、重复、格式错误、过时或重放的证明，都会导致身份验证失败；绝不会回退到匿名可见性。

### 运维请求协议 {#operator-request-protocol}

标记为需要运维身份验证的路由要求提供全部四个标头，每个标头只能出现一次：

- `x-iroha-operator-public-key`：规范的 Iroha multihash 公钥。
- `x-iroha-operator-timestamp-ms`：规范的无符号十进制 Unix 时间戳，以毫秒为单位。
- `x-iroha-operator-nonce`：1 到 256 个可打印的 ASCII 字节，在重放窗口内对该密钥必须唯一。
- `x-iroha-operator-signature`：采用严格的带填充 base64 编码的签名载荷。

标头值的首尾不得包含空白字符。运维密钥对以下内容签名：

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

路径、查询、正文、时间戳和 nonce 的规则，与应用协议使用的规范规则相同。该密钥还必须获得 `[torii.operator_signatures]` 的准入：将其列入 `allowed_public_keys`，或在使用节点密钥时显式启用 `allow_node_key`。重放缓存饱和时一律拒绝，并返回 `503 Service Unavailable`。

确切的请求签名始终是必需的。如果 `[torii.operator_auth].enabled = true`，每个普通运维路由还需要有效的 `x-iroha-operator-session`；如果 `require_mtls = true`，则还需要来自受信任入口的 `x-forwarded-client-cert`。这两项要素都不能取代请求签名。

WebAuthn 注册和登录使用以下四个 JSON 端点：

| 方法和端点 | 用途 |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | 开始注册 WebAuthn 凭据 |
| `POST /v1/operator/auth/registration/verify` | 验证并持久保存凭据 |
| `POST /v1/operator/auth/login/options` | 开始 WebAuthn 身份验证 |
| `POST /v1/operator/auth/login/verify` | 验证断言并签发会话 |

在 `torii.operator_auth.tokens` 中配置专用的引导值。在任何凭据存在之前，将其中一个值作为 `x-iroha-operator-token` 发送，以开始首次注册。该令牌绝不会授权普通的运维路由，监听器的 `x-api-token` 值也绝不会被复用于该流程。一旦存在凭据，注册其他凭据就需要已通过身份验证的会话。登录验证会返回会话令牌，每次发送新的、针对特定网络的运维请求签名时，都要一并发送该令牌。凭据持久保存在 `<torii.data_dir>/operator_auth/operator_webauthn.json` 中。运维人员使用 `GET /v1/operator/auth/credentials` 列出凭据，使用 `DELETE /v1/operator/auth/credentials/{credential_id}` 移除凭据。

ISO 20022 路由执行两项独立的检查。请求必须首先通过此运维允许列表和签名协议；然后，ISO 处理程序要求同一个密钥具有下文所述的确切参与方角色或审计角色。

### 账本可见性与区块浏览器游标 {#ledger-visibility-and-explorer-cursors}

面向应用的账本读取采用上述可选应用账户边界。未签名请求只能读取配置为公开的数据空间。有效签名请求还可读取绑定到调用者当前 UAID 的数据空间，以及由精确的 `CanReadRestrictedDataspace { dataspace }` 权限指定的受限数据空间；账户拥有 `CanReadAllLedgerData` 时，可读取所有路由。

使用与调用方权限相匹配的路由：

| 方法和端点 | 身份验证和可见性 |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | 可选的账户签名；应用调用方的可见性 |
| `POST /v1/pipeline/transactions/details` | 已签名的查询请求体；读取一笔交易的完整内容 |
| `GET /v1/triggers/completed` | 运维请求签名；从已提交的执行结果中读取触发器完成记录 |

同一个可见性对象会过滤账户、域、资产定义、资产、NFT、RWA、持有者和区块浏览器的读取。不存在的对象，与位于调用方可见路由之外的对象，在设计上无法区分。只有当为交易记录的每个路由分支都可见时，才会显示已提交的交易历史和指令历史。因此，只要有一个参与分支位于调用方的范围之外，混合数据空间交易就会被隐藏；缺失、过时或格式错误的路由上下文，只对拥有全局读取权限的账户可见。

在 SSE、WebSocket、合约事件和重放路径上，Torii 会在应用用户过滤器、分页、计数或投影之前应用此范围。长期存在的流会随着账本权限的变化重新评估相同的授权，并在访问权限被撤销后以通用的授权失败终止。

区块浏览器集合接受[集合查询](#collection-queries)的 `filter`、`select`、`limit` 和 `cursor` 控制项，并拒绝 `sort`、`include_total` 和 `aggregate`。基于世界状态的集合（账户、域、资产定义、资产、NFT 和 RWA）使用不透明的规范 base64url 键集游标。默认每页限制为 25，最大值为 100，每页最多检查 512 个候选键。每个游标都绑定到其集合、过滤器、规范的最后一个键，以及调用方可见路由集的摘要，因此不能在其他查询中重放，也不能在调用方的可见性更改后重放。

可用的数据源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。使用 `GET /v1/explorer/{collection}` 或 `POST /v1/explorer/{collection}/query` 读取其中一个数据源。`blocks` 页面最多可包含 1,000 行。成员过滤器在外层合取中接受一个字符串相等比较：账户可用 `domain` 和 `with_asset`，NFTs 和 RWAs 可用 `domain`，交易可用 `asset_id`，指令可用 `account` 或 `asset_id`。

区块、交易、最新交易、指令和最新指令的历史游标还会固定已提交快照的高度和区块哈希值。每个响应都包含 `items` 和 `next_cursor`。如果游标属于其他路由或过滤器集、可见性摘要已更改，或节点已无法验证相应快照，则一律拒绝。在阻塞式工作线程运行期间，历史扫描始终受 Torii 查询准入许可的约束。

Explorer SSE 流会发出经过筛选的摘要，并随着账本权限变化重新计算可见性：失去准入时持有的访问权限会关闭该数据源，而撤销之后才获得的数据空间授权会缩小后续输出。诸如 `GET /v1/events/sse` 之类的事件流，一旦读取方失去该流已观察到的任何数据空间范围，就会结束。原生 `GET /v1/blocks/stream` 路由有所不同：它会发出完整的已签名区块，在握手期间要求 `CanReadAllLedgerData`，并在该权限后来被撤销时关闭。不要将原生流用于限定在数据空间范围内的 Explorer。

实时的 `GET /v1/sumeragi/status/sse` 共识诊断流也不是匿名的数据空间事件源。每次尝试连接时，它都要求提供完整的四个运维签名标头。客户端会为确切的流 URI 生成新的签名，并且不会跟随重定向，也不会通过自动传输重试重放已签名的尝试。

## ISO 20022 桥接 {#iso-20022-bridge}

Torii 在每个构建中都会将 ISO 20022 桥接挂载到 `/v1/iso20022/*` 下；只有设置了 `torii.iso_bridge.enabled` 时，它才会处理提交。该桥接的范围是有意限定的：它不是通用的 ISO 20022 清算网关，而是一个受支持的子集，用于将选定的支付消息转换为 Iroha 上已签名的原子结算，并跟踪其账本状态。

在准入任何提交之前，为 `torii.iso_bridge.store_dir` 配置持久化的本地目录。该配置字段之所以是可选的，只是为了让节点能够为只读用途或诊断用途启动：每次经过身份验证的 ISO 提交都需要该目录；如果没有持久化存储，或写入重放删除标记或完整记录失败，则返回可重试的 `503 Service Unavailable`。

### Torii ISO 20022 端点 {#torii-iso-20022-endpoints}

| 方法和端点 | 用途 |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | 提交金融机构间（FI-to-FI）的客户贷记转账，并构建对应的原子结算 |
| `POST /v1/iso20022/pacs009` | 提交金融机构间（FI-to-FI）的贷记转账，用于 PvP 或与证券相关的资金划拨 |
| `POST /v1/iso20022/pacs002` | 提交归交易对手方所有的支付状态报告；结算需要已提交交易的证据 |
| `POST /v1/iso20022/pacs004` | 提交归交易对手方所有的付款退回 |
| `POST /v1/iso20022/camt056` | 提交归发起方所有的付款取消请求 |
| `POST /v1/iso20022/sese023` | 提交证券结算指令 |
| `POST /v1/iso20022/sese024` | 提交归交易对手方所有的证券结算状态报文 |
| `POST /v1/iso20022/sese025` | 提交归交易对手方所有的证券结算确认 |
| `POST /v1/iso20022/colr012` | 提交抵押品置换报文 |
| `GET /v1/iso20022/messages/{msg_id}` | 读取一条报文的规范桥接记录 |
| `GET /v1/iso20022/audit/messages` | 读取可发现篡改的报文审计清单 |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | 将当前支付状态生成为 `pacs.002` XML |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | 将当前付款退回生成为 `pacs.004` XML |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | 将当前取消处理结果生成为 `camt.029` XML |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | 将当前结算状态生成为 `sese.024` XML |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | 将当前结算确认生成为 `sese.025` XML |

提交 `pacs.008` 时，必须提供报文 ID、UETR、银行间结算金额、币种、结算日期、付款人和收款人的 IBAN，以及付款人和收款人的 BIC。如果配置了参考数据，桥接还会在生成的交易进入流水线之前，检查 BIC、IBAN 和 ISO 4217 币种的对应关系。

提交 `pacs.009` 时，必须提供业务报文 ID、报文定义 ID、创建时间、UETR、银行间结算金额、币种、结算日期、指示代理行和被指示代理行的 BIC，以及付款人和收款人的 IBAN。如果报文包含 `Purp`，桥接只接受用于证券目的的资金划拨：`Purp=SECU`。

两个端点都只接受 XML ISO 封装。每条报文还必须在 `SplmtryData/Envlp` 中包含一个 `NexusSettlement` 元素，其命名空间为 `urn:iroha:iso20022:nexus:v1`。该元素说明发送方的结算意图，所有字段均为必填：

| 字段 | 含义 |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | 必须执行该结算的网络 |
| `ExpiresAtHeight` | 已提交区块的高度，超过该高度后不得运行该结算 |
| `SourceAccountId` | 付款人 IBAN 所映射到的账户 |
| `TargetAccountId` | 收款人 IBAN 所映射到的账户 |
| `AssetDefinitionId` | 币种所映射到的资产 |

这些值必须与网关运维人员为该报文配置的账户和资产相同；如果不匹配，桥接会拒绝报文，而不是选择其中一方。每个已配置的币种还有最高金额限制。随后，桥接提交一条 `SettleAtomic` 指令，因此结算要么全部完成，要么不做任何更改。

响应为 `202 Accepted`，其中包含 `message_id`、`transaction_hash`、`status`、`pacs002_code`，以及解析后的账本、账户和资产上下文。接受不等于结算：轮询报文记录或其 `pacs.002` 文档，直到交易提交。

### 参与方授权与生命周期归属 {#participant-authorization-and-lifecycle-ownership}

每个已启用的桥接都有一个参与方目录。每个参与方条目包含唯一的参与方 ID、一个或多个运维公钥、一个或多个金融机构标识符、一组允许的配置方案，以及 `originator` 角色、`counterparty` 角色或同时具有两者。运维密钥和金融机构标识符不能属于多个参与方。单独配置 `audit_admin_keys`；审计管理密钥不能同时用作参与方的变更密钥。

所有 ISO 路由都需要新生成的运维签名。对于初始的 `pacs.008`、`pacs.009`、`sese.023` 或 `colr.012` 提交，经过身份验证的运维人员必须属于由应用头中 `From` 金融机构标识所指明的参与方。`To` 标识必须解析为已配置且具有 `counterparty` 角色的参与方，并且所选的配置方案必须对双方都是允许的。持久化准入会记录发起方、交易对手方、执行准入的参与方和运维密钥，以及原始配置方案和内嵌签名策略。

生命周期授权根据该不可变记录推导，而不是根据调用方选择的值：

| 生命周期报文 | 要求的参与方 |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`、`pacs.004`、`sese.024`、`sese.025` | 具有 `counterparty` 角色的原始交易对手方 |
| `camt.056` | 具有 `originator` 角色的原始发起方 |

原始配置方案和签名策略在整个生命周期内保持固定，因此调用方无法为更新选择更弱的配置方案。只有当 Torii 拥有已提交的证据证明交易成功时，表示结算的 `pacs.002` 代码（`ACSC`、`ACCP`、`SETT` 或 `SETTLED`）才会将原始记录更改为已结算。在此之前，请求返回 `503`，代码为 `iso_settlement_outcome_pending`。

原始交易的任一方都可以读取其消息记录和生成的发件箱文档。审计端点只返回已认证参与者为发起方或交易对手方的记录。单独配置的审计管理员可以获得全局只读审计视图，但不能提交或更改消息。系统不会泄露未知参与者或无关消息标识符是否存在。

### 持久重放标识与已签名的发件箱文档 {#durable-replay-identity-and-signed-outbox-documents}

重放删除标记是严格的准入边界。如果删除标记无法读取、过大、格式错误、名称错误、相互冲突或明确不兼容，Torii 会中止启动。如果完整记录的 schema 版本明确不兼容，其参与方、配置方案或签名策略在当前配置中不存在，或者对应的有效删除标记缺失或不匹配，启动同样会中止。

完整记录的其他损坏采用不同的处理方式：无法读取或过大的文件、无效的 JSON、不符合当前 schema 的记录、非规范的文件名以及相互冲突的重放标识，会被记录到日志或跳过。当前版本的审计索引如果无法读取或无效，会根据保留的记录重新生成；只有明确不兼容的审计索引版本才会中止启动。应监控启动日志，并核对重新生成的审计清单，而不要假定每个损坏的完整记录文件都会使节点无法提供服务。

每条保留的完整记录都保存不可变的参与方来源信息。即使完整记录的详情已被清理，单独的持久化删除标记也会在完整的去重 TTL 期间保留报文 ID、载荷哈希值、业务报文 ID 和 UETR。

Torii 在签署或处理生命周期报文之前，会先持久保存重放准入信息。它绝不会清除尚未过期的重放标识。如果所配置的容量完全被受保护的记录或尚未过期的重放标识占用，提交会收到可重试的 `503 Service Unavailable`，并且不会更改生命周期状态或核算状态。

生成的每个 `pacs.002`、`pacs.004`、`camt.029`、`sese.024` 或 `sese.025` 文档都以 `application/xml` 形式返回，并带有以下响应标头：

| 标头 | 含义 |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | 始终为 `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | 所配置的桥接签名者的规范公钥 |
| `X-Iroha-Iso-Signature` | 对采用域分隔的 XML 字节的 Base64 签名 |

针对 UTF-8 字节序列 `iroha.iso20022.outbound.v2`、一个零字节以及确切的响应正文验证签名。验证之前不要重新格式化或规范化 XML。

### 其他解析器与映射支持 {#additional-parser-and-mapping-support}

IVM ISO 辅助程序还会验证并生成以下报文系列，用于封装验证、结算映射或下游核对。它们没有独立的 Torii 路由。

| 报文系列 | 当前支持 |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | ISO 封装的业务应用头验证，包括 `BizMsgIdr`、`MsgDefIdr`、创建时间，以及可选的发送方和接收方 BIC 字段 |
| `pacs.007`、`pacs.028`、`pacs.029` | 解析支付冲正、状态请求以及调查处理结果/状态 |
| `pain.001`、`pain.002` | 验证客户付款发起和支付状态报告 |
| `camt.052`、`camt.053`、`camt.054` | 验证账户报告、对账单和通知 |

## Kaigi 会话 {#kaigi-sessions}

Kaigi 在 Iroha 上记录会议的创建、成员变更、中继清单、用量和结束状态。媒体传输和信令传输由应用程序负责。私密操作证明操作者知道与确切的、经过认证的账本上下文对应的承诺打开值；签名者、参与者的原始账户、时长和计费的 gas 在账本上仍然可见。

生命周期由 `CreateKaigi`、`JoinKaigi`、`LeaveKaigi`、`RecordKaigiUsage` 和 `EndKaigi` 组成。在 `ZkRosterV1` 模式下，创建、加入、离开和结束各自都需要完整的承诺、作废符、当前名册根和授权证明。私密用量需要自己单独的用量证明。仅凭主持人的签名，不能取代主持人创建通话或结束通话的授权。

Torii 提供以下面向应用的读取：

| 路由 | 身份验证 | 用途 |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | 无 | 当前通话记录 |
|`/v1/kaigi/calls/{call_id}/participation`|规范的精确网络账户请求|已签名调用者自身的参与状态|
| `/v1/kaigi/calls/{call_id}/signals` | 针对确切网络的规范账户请求 | 分页的已提交信令元数据 |
| `/v1/kaigi/calls/{call_id}/events` | 针对确切网络的规范账户请求 | 通话生命周期流 |
| `/v1/kaigi/relays` | 允许列表中的运维请求 | 中继汇总 |
| `/v1/kaigi/relays/{relay_id}` | 允许列表中的运维请求 | 单个中继的注册详情和健康状况详情 |
| `/v1/kaigi/relays/health` | 允许列表中的运维请求 | 中继健康状况汇总 |
| `/v1/kaigi/relays/events` | 针对确切网络的规范账户请求 | 中继注册和健康状况事件流 |

面向应用的视图是投影，而不是完整的权威参与账本。准备证明时，从经过身份验证的保留状态中获取原始身份和参与序列。

通话路由 `participation` 和 `events` 不在 `/openapi.json` 中。

中继路由还取决于部署的应用 API 和遥测配置。Kaigi 域事件包括 `KaigiRosterSummary`、`KaigiRelayManifestUpdated`、`KaigiRelayHealthUpdated` 和 `KaigiUsageSummary`。仅凭路由可达，并不能确认证明、媒体、中继传输或部署已达到标准。

### CLI 冒烟测试 {#cli-smoke-test}

快速入门命令创建一个透明通话，并输出其标识符和连接提示。对于所选的现有完全限定域，所配置的账户必须拥有相应权限。每个提交交易的命令都需要显式指定费用支付方：`--fee-payer authority` 向提交交易的账户收取费用。

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

对于显式的透明生命周期，分别使用已注册的主持人账户和参与者账户。使用主持人的客户端配置执行主持人操作，使用参与者的配置执行参与者操作。

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

默认使用需要身份验证的房间，每次加入都需要主持人发出一份邀请。选择 `--room-policy public` 可允许任何账户加入。

对于私密通话，最简单的选择是 `--secret-file`：CLI 将调用方的秘密值保存在这个仅所有者可访问的文件中，并在本地为每个操作生成证明。如果要改用外部证明器，使用 `create --privacy-mode zk-roster-v1`，并提供 `--commitment-hex`、`--nullifier-hex`、`--roster-root-hex` 和 `--proof-hex`；之后的每个私密生命周期操作也需要其完整的证明构件。标量参数是规范的 32 字节小端序 Pasta 值，而不是带标记的账本哈希值。节点必须具有由 `zk.kaigi_authorization_vk` 和 `zk.kaigi_usage_vk` 选择的、处于活动状态的受治理密钥。证明失败或策略检查失败时，所请求的私密操作会被拒绝。

有关当前的证明生成器、保留状态工作流和生产使用限制，参见 [JavaScript 中的 Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)。

## 状态与指标 {#status-and-metrics}

状态端点和指标端点是首先应接入仪表板的内容：

- `/status` 提供顶层的对等节点、区块、队列和共识字段
- `/metrics` 提供 Prometheus 计数器、仪表和直方图

节点忙于更新账本时，`/status` 返回 `503`，代码为 `status_state_busy`。稍后重试；`/status/blocks` 和 `/health` 是更轻量的检查。

SORA Nexus 路由为强制要求。状态输出包含已配置的数据空间和执行通道；它们的目录及已提交路由状态决定报告的拓扑。

## JSON 与 Norito 对比 {#json-vs-norito}

同时提供两种表示形式的端点（例如 `/status` 和 `/v1/sumeragi/status`），在请求没有 `Accept` 标头，或只包含品质值非零的 `*/*` 或 `application/*` 范围时，以 JSON 响应。请显式请求 Norito：

```http
Accept: application/x-norito
```

只产生一种表示形式的端点，会以 `406` 拒绝排除该表示形式的 `Accept` 值。当端点直接接受带类型的 Norito 时，请使用 `application/x-norito` 作为请求内容类型。传输细节请参阅 [Norito](/zh-hans/reference/norito.md#torii-and-norito-rpc)。

## 遥测配置 {#telemetry-profiles}

端点可见性取决于节点顶层的 `telemetry_profile` 设置。当前配置提供五种配置级别：

| 配置 | `/status` | `/metrics` | 开发者路由 |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | 否 | 否 | 否 |
| `operator` | 是 | 否 | 否 |
| `extended` | 是 | 是 | 否 |
| `developer` | 是 | 否 | 是 |
| `full` | 是 | 是 | 是 |

默认配置为 `operator`。开发者路由包括 `/v1/sumeragi/params`、`/v1/sumeragi/bls-keys` 和 `/v1/debug/axt/cache`。共识流 `/v1/sumeragi/status/sse` 需要 `extended`、`developer` 或 `full`。其他共识路由和遥测路由在除 `disabled` 之外的所有配置中均可使用。

## CLI 快捷方式 {#cli-shortcuts}

`iroha` CLI 已经封装了其中许多端点：

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` 只能在使用 `developer` 或 `full` [遥测配置](#telemetry-profiles)的节点上运行。

## 上游参考 {#upstream-references}

- [README 中的 API 和可观测性概览](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [ISO 20022 桥接实现](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [性能与指标](/zh-hans/guide/advanced/metrics.md)
