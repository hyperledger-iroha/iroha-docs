---
translation_locale: zh-hans
translation_source: /reference/torii-endpoints.md
translation_source_hash: df7f684fe52e56fc145883bb687cf91cf4d654a9143eb45b57ae05bb2f23ef3d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Torii 端点 {#torii-endpoints}

Torii 是 Iroha 3 的 HTTP、SSE 和 WebSocket 网关。它同时提供面向账本的 APIs 和运营端点。

目前的协议规则是:

- 规范二进制格式为 Norito
- 同时提供两种表示形式的端点，在请求没有 `Accept` 标头，或只包含品质值非零的 `*/*` 或 `application/*` 范围时，以 JSON 响应；如需 Norito，请发送 `Accept: application/x-norito`
- 在Prometheus格式中显示了指标.

对于格式细节,内容谈判,布局标志,方案哈希和 Norito RPC 指导,请参见[Norito 参考](/zh-hans/reference/norito.md).

## 共同的端点 {#common-endpoints}

|端点|格式| 用途                                                          |
| -------------------------------- | -------------- | ---------------------------------------------------------------- |
|`POST /v1/pipeline/transactions`|Norito|提交签署的交易|
|`POST /v1/query`|Norito|提交一个签名的查询|
|`GET /v1/events/ws`|WebSocket|订阅活动流程|
|`GET /v1/events/sse`|SSE|订阅 SSE 以上的事件流|
|`GET /v1/blocks/stream`|WebSocket|流动提交的区块|
|`GET /v1/peers`|JSON|在线对等节点 ID；需要运维人员请求签名|
|`GET /livez`|文本|只有流程活力;它并不意味着协议准备性 |
| `GET /readyz` | 文本 | 当共识准入和信标保管可用时就绪；在紧急 Fast 启动期间，或已配置的 ISO 20022 桥接无法持久化审计记录时返回 `503` |
| `GET /health` | 文本 | Torii 存活性；返回 `Healthy` |
|`GET /v1/api/version`|文本|规范已签名区块的传输格式版本；创世之前返回 `503`|
| `GET /status` | Norito 或 JSON | 高层级诊断状态 |
|`GET /metrics`|普罗梅蒂乌斯|普罗梅斯的剪伤端点|
|`GET /v1/schema`|JSON|当启用时,节点服务的数据模型方案快照|
|`GET /openapi.json`|JSON|已签入仓库的 OpenAPI 契约，已裁剪为此构建的目录路由|
|`GET /v1/parameters`|JSON|节点参数快照|
|`GET /v1/node/capabilities`|JSON|节点能力和数据模型元数据|
|`GET /v1/time/now`|JSON|节点墙时钟快照|
|`GET /v1/time/status`|JSON|时间同步状态；需要运维人员请求签名|
| `GET /v1/configuration`          | JSON           | 节点设置 ([操作员签名](#operator-request-protocol))                       |

对于 SSE 请求,广告原始流量加上输入后退:

```http
Accept: text/event-stream, application/json
```

Torii 首先在请求层上谈判 JSON 或 Norito 的代表性,然后验证原生`text/event-stream`响应.因此只发送`text/event-stream`被拒绝使用`406`;[流事件操作指南](/zh-hans/cookbook/stream-events.md)使用完整标题.

`/openapi.json` 是已签入仓库的契约，涵盖标记为纳入 OpenAPI 投影的目录路由。它包含 `/livez`、`/health` 和 `/readyz`。请根据目标节点提供的文档生成路由客户端，并直接检查其探测端点。实际接口范围取决于构建特性和运行时配置。使用 [Torii API 控制台](/zh-hans/reference/torii-api-console.md)可加载该在线文档、测试 JSON 路由、复制 curl 请求，并根据当前模式生成客户端代码。

每个名单支持的 OpenAPI 操作都包含一个`x-iroha-route-auth`对象.名单支持 MCP 的工具都暴露出与 `_meta["iroha/routeAuth"]`相同的合同.两个投影都携带`schemaVersion`, `stableRouteId`, `authentication`和 `admission`.处理版本 `1`作为一个准确的合同:拒绝不支持的 `schemaVersion` 而不是猜测其认证或录取标签应该如何解释.路线元数据描述了请求边界;它不会取代该边界所要求的凭证.

## 试看直播 Taira 路线 {#try-live-taira-routes}

公共的 Taira 测试网暴露出应用客户端仅用于阅读探索的相同的 Torii JSON 表面.这些命令不需要密钥:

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

试看资源对当前世界状况:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

如果公开测试网络路线返回 `502`,时间停止,或报告一个和的队列,将其视为端点可用性问题,然后在调整客户端代码之前再尝试.

## 达成共识和运行时端点 {#consensus-and-runtime-endpoints}

下列每个 Sumeragi 路由都要求运维人员对请求签名。状态、诊断、流、执行通道、密钥和参数路由还要求构建启用遥测。运行时升级、发布和遏制路由同样要求运维人员对请求签名；`GET /v1/runtime/abi/active` 和 `GET /v1/runtime/metrics` 要求规范的账户请求签名，而 `GET /v1/runtime/abi/hash` 是公开的。

|端点|格式| 用途                                                 |
| ----------------------------------------- | -------------- | ------------------------------------------------------- |
|`GET /v1/sumeragi/status`|Norito 或 JSON |权威的减产者持有的共识状态|
|`GET /v1/sumeragi/diagnostics`|JSON|无权威的管道,排队和通道诊断|
| `GET /v1/sumeragi/status/sse` | SSE | 持续的权威共识状态流 |
| `GET /v1/sumeragi/lanes`                  | Norito 或 JSON |全局链中已提交的执行通道，以及本节点的执行通道实例状态|
|`GET /v1/sumeragi/consensus-keys`|JSON|活跃的共识密钥|
|`GET /v1/sumeragi/bls-keys`|JSON|活跃的 BLS 共识密钥|
|`GET /v1/sumeragi/params`|JSON| 连锁电流 Sumeragi 参数                    |
|`GET /v1/sumeragi/evidence`|JSON|选择性按查询字符串过的证据记录|
|`GET /v1/sumeragi/evidence/count`|JSON|证据记录数量|
|`GET /v1/runtime/abi/active`|JSON|活跃运行时描述器 ABI |
|`GET /v1/runtime/abi/hash`|JSON|活跃运行时 ABI 哈希|
|`GET /v1/runtime/metrics`|JSON|运行时指标快照|
| `GET /v1/runtime/upgrades` | JSON | 已提交的运行时选择、提供证明的委员会以及已记录的变更集 |
|`POST /v1/runtime/upgrades/propose`|JSON|起草安排运行时变更集的 SORA 议会提案|
| `POST /v1/runtime/upgrades/attest/{id}` | JSON | 为已排期的变更集签署本节点的证明 |
| `GET /v1/runtime/release` | JSON | 本节点的发行版摘要，以及它是否执行已提交和已排期的运行时选择 |
| `GET /v1/runtime/containments` | JSON | 已记录的运行时定义紧急遏制措施 |
|`POST /v1/runtime/upgrades/cancel/{id}`|JSON|起草撤回已排期变更集的 SORA 议会提案|

提案、取消和证明路由会返回供运维人员签名并提交的指令；它们本身并不实施治理。已排期的变更集只有在当前委员会的每位成员都已提供证明，且通知期已按已提交时间届满时，才会在其生效高度激活；否则它会失效且永不生效。紧急遏制措施会在其授权提交后的下一个区块生效。它可以关闭准入，同时保留范围严格限定的完成操作。

## 应用与 SORA Nexus 路由族 {#app-and-sora-route-families}

当 Torii 以面向应用的特性集构建时，会为浏览器、SORA Nexus 服务、桥接流程、证明和存储提供额外的 JSON 路由族。并非每种网络配置都启用全部路由族。

`/openapi.json` 对其包含的操作具有权威性，但并不涵盖进程挂载的每一条路由。仅向生成的 SDKs 公开或完全未投影的目录路由虽已挂载，却不在该文档中。在固定的提交版本中，这些路由包括 Kaigi 通话路由、`/v1/app-api/*`、`/v1/kagemusha/{scheme}/wallets/*` 下的 KAGEMUSHA 钱包读取路由，以及公开的 SoraFS `/sorafs/cid/*` 和 `/.well-known/sorafs/manifest` 路由。请直接探测这些路由。

|路线家族| 用途                                                                                                                   |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
|`/v1/accounts/*`, `/v1/domains/*`,`/v1/assets/*` |JSON 阅读,查询辅助器,登录辅助器以及投资组合或持有者的视图|
|`/v1/nfts/*`, `/v1/rwas/*`,`/v1/confidential/*` |NFT,现实资产,以及机密资产视图|
|`/v1/aliases/*`, `/v1/assets/aliases/*`,`/v1/sns/*`, `/v1/identifiers/*` |姓名,别名和识别符分辨率|
|`/v1/explorer/*`|基于探索器的账户,资产,区块,交易,指令,指标和流量视图.|
|`/v1/transactions/*`, `/v1/pipeline/*`,`/v1/iso20022/*` |交易历史,管道恢复或状态以及 ISO 20022助理|
|`/v1/contracts/*`|合同代码,部署,捆绑,呼叫,视图,事件,活动,推进和状态路线|
|`/v1/multisig/*`, `/v1/controls/*` |多签署的提案,批准和转移控制辅助者 |
|`/v1/bridge/*`, `/v1/ledger/*`,`/v1/proofs/*` |终止性,状态证明,区块证明,证明保留和证明查询路线|
|`/v1/da/*`|数据可用性摄入,清单,证明政策,承诺和明确意图 |
| `/v1/zk/*`                                                                | ZK 根、证明验证、投票计票、验证密钥、证明记录和附件|
|`/v1/gov/*`, `/v1/ministry/*` |管理提案,投票表,理事会状态,保护名字空间,议程建议,颁布和最终制定|
| `/v1/nexus/*`, `/v1/sccp/*`                                               | SORA Nexus 数据空间、执行通道和跨链证明辅助工具|
|`/v1/musubi/*`|Musubi 包装注册表阅和指令制造商|
|`/v1/subscriptions/*`|订阅计划,订阅生命周期,使用和收费助手|
|`/v1/sorafs/*`, `/sorafs/*`,`/.well-known/sorafs/*` |SoraFS 供应商的发现,能力验证,固定操作,存储收集和公开内容服务 |
| `/v1/soracloud/*`, `/v1/soradns/*`, `/api/*`                |SoraCloud 服务生命周期、私有计算/模型流程、公共发现和托管应用路由|
|`/v1/connect/*`, `/v1/vpn/*` |Iroha 连接会话, WebSocket 运输,VPN 会议,个人资料和收据|
|`/v1/app-api/*`, `/v1/api/*`,`/v1/content/*` |应用程序 API 绑定和捆绑/CID 支持的内容路由 |
|`/v1/operator/*`, `/v1/mcp` |运营商认证和本地 MCP JSON-RPC 桥梁 |
| `/v1/kagemusha/*`, `/v1/repo/*`, `/v1/space-directory/*`, `/v1/ram-lfe/*` | KAGEMUSHA 注册与钱包最终性读取、回购协议、数据空间清单及 [RAM-LFE 辅助操作](/zh-hans/blockchain/ram-lfe.md#torii-routes) |
|`/v1/kaigi/*`, `/v1/webhooks/*`,`/v1/notify/*`, `/v1/telemetry/*` |合作,网络连接,推送通知和直播远程测量集成|

## 集合查询 {#collection-queries}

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

请求接受 `filter`（例如 `owned_by = "<I105_ACCOUNT>" and quantity >= 10.5`）、`sort`（`-quantity,id`，最多 8 个键）、`select`（最多 64 个字段）、`limit`、`cursor` 和 `include_total`。页面包含 `items`、必需的 `next_cursor`（非空令牌或 `null`），以及仅在请求时才提供的 `total`。未知参数和请求体成员会以 `invalid_query` 被拒绝。

权限行包含 `name` 和 `payload`，其中包括直接授予和从角色继承的授权。订阅计划包含 `id`、`provider`、`billing` 和 `pricing`。订阅是扁平的行，包含 `id`、`owned_by`、小写的 `status`、其状态字段、`invoice` 和 `plan`。UAID 清单记录位于 `items` 中；UAID 限定路径和游标的作用域。

交易、账户交易、账户变动、资产变动、合约活动和合约事件都是历史集合。它们的行按从新到旧排列，并且拒绝自定义排序、`include_total=true` 和聚合。每一页都有有限的扫描预算，因此页面可能较短或为空，但仍附带续接；请持续跟随 `next_cursor`，直到它为 `null`。

Explorer 数据源使用 `GET /v1/explorer/{collection}` 和 `POST /v1/explorer/{collection}/query`，支持相同的 `filter`、`select`、`limit` 和 `cursor` 控制参数及分页封装。可用的数据源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。其默认上限为 25，最大值为 100。它们保持固定的服务器端顺序，因此会拒绝自定义排序、`include_total=true` 和聚合。合成成员过滤器在外层合取中接受一个字符串相等比较：账户可用 `domain` 和 `with_asset`，NFTs 和 RWAs 可用 `domain`，交易可用 `asset_id`，指令可用 `account` 或 `asset_id`。

示例请参阅[查询账本状态](/zh-hans/cookbook/query-ledger-state.md)，各集合的字段请参阅[集合查询契约](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)。

## 账户身份验证、可见性和 Explorer 游标 {#account-authentication-visibility-and-explorer-cursors}

### 应用程序账户请求协议 {#app-account-request-protocol}

面向应用的路由接受以下三种形式之一：不带任何身份验证标头、一个直接单密钥证明，或一个多重签名见证。每个身份验证标头最多只能出现一次。

为了得到直接的证明,请把四个标题都放在一起:

- `X-Iroha-Account`:正确的规范小字母 `0x`账户地址六字母或活跃的规范 ASCII 账户别名. I105 文本不安全作为一个 HTTP 字段值;使用规范六字母拼写为该帐户.
- `X-Iroha-Signature`:严格填充的64基签名有效载荷.
- `X-Iroha-Timestamp-Ms`：规范的无符号十进制 Unix 毫秒时间戳，且位于配置的时钟偏差窗口内。
- `X-Iroha-Nonce`: 1至256可打印 ASCII 字节 (`0x21` 通过 `0x7e`),在重播窗口中是唯一的.

已注册的单键控制器签署了这些字节:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

规范查询构造会将原始查询解析为 `application/x-www-form-urlencoded`（`+` 表示空格），对各键值对进行百分号解码，按 `(key, value)` 排序，然后重新进行表单编码。协议最多允许 64 个解码后的键值对和 64 KiB 原始查询文本。必须对传输时的确切正文字节进行哈希。不得在固定的 32 字节网络 ID 与大写方法之间插入分隔符。

V1 验证器还会在解析前将方法令牌限制为 32 字节、将百分号编码的请求路径限制为 64 KiB，并将直接账户身份限制为 36 KiB。账户别名有更严格的结构限制：三个名称段及其分隔符。超过任一限制会在签名验证或按源大小分配内存之前导致身份验证失败。

多重签名控制器必须改为将 `X-Iroha-Witness` 作为严格的、带填充的 Base64 规范 Norito 发送，并省略 `X-Iroha-Signature`、`X-Iroha-Timestamp-Ms` 和 `X-Iroha-Nonce`。在此形式下，`X-Iroha-Account` 是可选的；如果存在，它必须等于见证中的 `subject_account`。`CanonicalRequestWitnessV1` 包含 `schema_version`、`subject_account`、`timestamp_ms`、`nonce`、从方法到正文摘要的精确网络请求字节的 Iroha `Hash`（不含新鲜度字段），以及最多 64 个成员签名。每个成员都对不含签名数组的同一有效载荷的规范 Norito 编码签名。已验证成员必须满足该账户当前的多重签名策略。编码后的见证上限为 1 MiB。

提供无身份验证标题选择匿名访问.提供任何部分,混合,重复,错形,过时或重播的证明失败了身份验证;它从来没有回到匿名可见性.

### 运营商请求协议 {#operator-request-protocol}

标记为经营者认证的路线需要所有四个单标头:

- `x-iroha-operator-public-key`:规范的 Iroha 多密码公钥.
- `x-iroha-operator-timestamp-ms`:在毫秒的规范未签名的Unix时刻标志.
- `x-iroha-operator-nonce`: 1至256个可打印的 ASCII 字节,是重播窗口中的该键的唯一字节.
- `x-iroha-operator-signature`:严格填充的64基签名有效载荷.

标头值不得包含前后空白。运营人员密钥对以下内容签名：

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

路径,查询,体格,时刻印章和nonce规则是应用程序协议使用的相同的规范规规则.关键也必须由 `[torii.operator_signatures]`:列出在 `allowed_public_keys`,或明确启用`allow_node_key`当使用节点键时.重放缓存饱和时，系统会以 `503 Service Unavailable` 采用失败关闭策略。

准确的申请签名是必须的. `[torii.operator_auth].enabled = true`, 每个普通运营商路线也需要有效的路线 `x-iroha-operator-session`; 什么时候 `require_mtls = true`, 它还要求 `x-forwarded-client-cert` 任何一个因素都不能取代请求签名.

WebAuthn 注册和登录使用以下四个 JSON 端点:

|方法和端点| 用途                                  |
| --------------------------------------------- | ---------------------------------------- |
|`POST /v1/operator/auth/registration/options`|开始 WebAuthn 凭证注册|
|`POST /v1/operator/auth/registration/verify`|验证和坚持凭证|
|`POST /v1/operator/auth/login/options`|开始 WebAuthn 身份验证|
|`POST /v1/operator/auth/login/verify`|验证声明,并发出会议.|

配置 `torii.operator_auth.tokens` 用专门的启动链值.在任何证书存在之前,请发送一个为 `x-iroha-operator-token`开始首次注册.该代币从来不授权普通操作员路线,而听取者`x-api-token`值永远不会用于此流程.一旦一个凭证存在,注册另一个凭证需要进行验证的会话.登录验证返回会话代币以与每个新鲜的网络操作员请求签名一起发送.凭证在 `<torii.data_dir>/operator_auth/operator_webauthn.json`下保留.

ISO 20022路线采用两个独立的检查. 要求必须首先通过运营商许可名单和签字协议; ISO 处理器则需要相同的密钥,以占据以下描述的准确参与者或审计角色.

### 账本可见性和探险器曲者 {#ledger-visibility-and-explorer-cursors}

面向应用的账本读取采用上述可选应用账户边界。未签名请求只能读取配置为公开的数据空间。有效签名请求还可读取绑定到调用者当前 UAID 的数据空间，以及由精确的 `CanReadRestrictedDataspace { dataspace }` 权限指定的受限数据空间；账户拥有 `CanReadAllLedgerData` 时，可读取所有路由。

使用与呼叫者的授权主体相匹配的路线:

|方法和端点|验证和可见性|
| ------------------------------------- | --------------------------------------------------------------- |
| `POST /v1/transactions/query` | 可选的规范账户签名；应用调用者的数据空间可见性 |
|`GET /v1/triggers/completed`|运营商请求签名;读取节点本地完成记录|

同一可见性对象会过滤账户、域、资产定义、资产、NFT、RWA、持有者和 Explorer 读取。不存在的对象与位于调用者可见路由之外的对象有意保持不可区分。仅当交易记录的每个路由段均可见时，才显示已提交的交易和指令历史。因此，只要有一个参与方路由段超出调用者范围，多数据空间交易就会被隐藏；缺失、过时或格式错误的路由上下文仅对全局读取者可见。

由世界状态支持的六个 Explorer 集合使用不透明的规范 base64url 键集游标。默认页面限制为 25，最大值为 100，每页最多检查 512 个候选键。每个游标都绑定到其集合、筛选条件、规范最后键以及调用者的可见路由集摘要，因此不能在另一个查询中重放，也不能在调用者可见性发生变化后重放。

区块、交易、最新交易、指令和最新指令的历史游标还会固定已提交快照的高度和区块哈希。响应使用共享的分页封装：`items` 和必需的 `next_cursor`，扫描完成时后者为 `null`。快照坐标保留在不透明的游标内部。用于其他路由或过滤器集合的游标、发生变化的可见性摘要，或节点已无法验证的快照，都会以失败关闭方式处理。阻塞工作线程运行期间，历史扫描始终处于 Torii 的查询准入许可范围之内。

Explorer SSE 流会发出经过筛选的摘要，并随着账本权限变化重新计算可见性：失去准入时持有的访问权限会关闭该数据源，而撤销之后才获得的数据空间授权会缩小后续输出。诸如 `GET /v1/events/sse` 之类的事件流，一旦读取方失去该流已观察到的任何数据空间范围，就会结束。原生 `GET /v1/blocks/stream` 路由有所不同：它会发出完整的已签名区块，在握手期间要求 `CanReadAllLedgerData`，并在该权限后来被撤销时关闭。不要将原生流用于限定在数据空间范围内的 Explorer。

## ISO 20022 桥 {#iso-20022-bridge}

Torii 在每个构建中都会将 ISO 20022 桥接挂载到 `/v1/iso20022/*` 下；只有设置了 `torii.iso_bridge.enabled` 时，它才会处理提交。该桥接的范围是有意限定的：它不是通用的 ISO 20022 清算网关，而是一个受支持的子集，用于将选定的支付消息转换为已签名的 Iroha 转账，并跟踪其账本状态。

在允许任何提交之前配置一个持久的本地 `torii.iso_bridge.store_dir`. 配置字段仅是可选的,因此节点可以启动只用于阅读或诊断使用:每个认证的 ISO 提交都需要目录,并且在没有持久性或重播重放防护标记或富记录写失败时返回可复试`503 Service Unavailable`.

### Torii ISO 20022 端点 {#torii-iso-20022-endpoints}

|方法和端点| 用途                                                                                            |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
|`POST /v1/iso20022/pacs008`|提交 FI 到 FI 客户信贷转账,并构建匹配的 Iroha 资产转账|
|`POST /v1/iso20022/pacs009`|提交用于 PvP 或与证券相关的现金资助的 FI 到 FI 信用转账|
|`POST /v1/iso20022/pacs002`|提交对方所拥有的支付状态报告;结算需要提交的交易证据 |
|`POST /v1/iso20022/pacs004`|提交对方所拥有的付款申报表|
|`POST /v1/iso20022/camt056`|提交原始人的取消支付请求|
|`POST /v1/iso20022/sese023`|提交证券结算说明|
|`POST /v1/iso20022/sese024`|提交对方所有的证券结算状态信息 |
|`POST /v1/iso20022/sese025`|提交对方持有的证券结算确认|
|`POST /v1/iso20022/colr012`|提交一个担保替代信息|
|`GET /v1/iso20022/messages/{msg_id}`|阅读一条经典的桥梁记录|
|`GET /v1/iso20022/audit/messages`|阅读"改"的信息审计表|
|`GET /v1/iso20022/messages/{msg_id}/pacs002`|将当前支付状况归纳为 `pacs.002` XML |
|`GET /v1/iso20022/messages/{msg_id}/pacs004`|提交当前支付申报表为 `pacs.004` XML |
|`GET /v1/iso20022/messages/{msg_id}/camt029`|输出当前取消分辨率为 `camt.029` XML |
|`GET /v1/iso20022/messages/{msg_id}/sese024`|转换当前结算状态为 `sese.024` XML |
|`GET /v1/iso20022/messages/{msg_id}/sese025`|提交当前结算确认号为 `sese.025` XML |

`pacs.008` 提交的内容必须提供信息 ID, 银行间结算金额,货币,结算日期,债务人和债权人 IBANs, 债务人和债权人 BICs. 当设置参考数据时,桥也会检查 BIC, IBAN, 和 ISO 在生成的交易进入管道之前,4217个货币交叉路口.

`pacs.009`提交的信息必须包含业务消息 ID,信息定义 ID,创建时间,银行间结算额,货币,结算日期,指示和指令代理人 BICs,债务人和信贷者 IBANs.如果信息包含`Purp`,桥梁目前只接受用于证券的资金: `Purp=SECU`.

其他 `pacs.008` 和 `pacs.009` 提交端点接受 XML ISO 封装，或桥接测试所用的扁平字段格式。可选的 `SplmtryData` 字段可以固定目标 Iroha 账本、源和目标账户 IDs 或地址以及资产定义 ID。响应为 `202 Accepted`，并包含 `message_id`、`transaction_hash`、`status`、`pacs002_code` 和解析后的账本/账户/资产上下文。

### 参与者授权和生命周期所有权 {#participant-authorization-and-lifecycle-ownership}

每个启用桥都有参与者目录.每个参与者入口都有一个独特的参与者 ID,一个或多个运营商公钥,一个或更多的财务标识符,允许配置文件集以及`originator`, `counterparty`或两个角色.运营商密钥和财务识别符不能属于多个参与者.单独配置 `audit_admin_keys`;审计管理员密钥也不能成为参与者的突变密钥.

所有 ISO 路由都要求新的操作员签名。对于首次提交 `pacs.008`、`pacs.009`、`sese.023` 或 `colr.012`，经过身份验证的操作员必须属于应用标头 `From` 中的金融身份所标识的参与者。`To` 身份必须解析为具有 `counterparty` 角色的已配置参与者，并且所选配置文件必须同时获准用于双方。持久准入记录会保存发起方、交易对手方、准入参与者和操作员密钥，以及原始配置文件和嵌入式签名策略。

生命周期授权来源于该不可改变的记录,而不是来自调用者选择的值:

|生命周期信息|要求参与者|
| ---------------------------------------------- | -------------------------------------------------- |
|`pacs.002`, `pacs.004`,`sese.024`, `sese.025` |具有 `counterparty`角色的原始对方 |
|`camt.056`|具有 `originator`角色的原始创始人|

原始的个人资料和签名政策将保留在整个文件中调用者不能选择一个较弱的配置文件来更新. `pacs.002` 代表结算的代码 (`ACSC`, `ACCP`, `SETT`, 或 `SETTLED`) 只有当原始记录被调整为结算 Torii 已提交交易证据.

原始交易的任一方都可以读取其消息记录和生成的发件箱文档。审计端点只返回已认证参与者为发起方或交易对手方的记录。单独配置的审计管理员可以获得全局只读审计视图，但不能提交或更改消息。系统不会泄露未知参与者或无关消息标识符是否存在。

### 持久重播身份和签署的输出箱文件 {#durable-replay-identity-and-signed-outbox-documents}

重放防护标记构成严格的准入边界。若标记不可读、过大、格式错误、命名错误、存在冲突或明确不兼容，Torii 会中止启动。若详细记录的模式版本明确不兼容，参与者、配置或签名策略不在当前配置中，或者有效的重放防护标记缺失或不匹配，也会中止启动。

其他详细记录损坏的处理方式不同：不可读或过大的文件、无效 JSON、无效的当前架构记录、非规范文件名以及相互冲突的重放身份，会被记入日志或跳过。不可读或无效的当前版本审计索引会根据保留的记录重新生成；只有明确不兼容的审计索引版本才会中止启动。请监控启动日志并核对重新生成的审计清单，不要假定每个损坏的详细记录文件都会阻止节点提供服务。

每条保留的详细记录都保存不可变的参与者来源。即使详细记录内容被清除，一个独立的持久重放防护标记仍会在完整的去重 TTL 期间保留消息 ID、有效载荷哈希、业务消息 ID 和 UETR。

Torii 会在签署或处理生命周期消息之前持久化重放准入记录。它绝不会逐出未到期的重放身份。如果配置容量完全由受保护记录或未到期的重放身份占用，提交会收到可重试的 `503 Service Unavailable`，且不会改变生命周期或记账状态。

每个生成的 `pacs.002`, `pacs.004`, `camt.029`, `sese.024`或 `sese.025` 文档都以`application/xml` 为回应标题返回:

|标题| 含义                                               |
| ------------------------------ | ----------------------------------------------------- |
|`X-Iroha-Iso-Signature-Domain`|总是 `iroha.iso20022.outbound.v2`|
|`X-Iroha-Iso-Signer`|配置桥签名器的公开标准钥匙|
|`X-Iroha-Iso-Signature`|在域分隔的 XML 字节上使用Base64签名|

验证 UTF-8 字节序列 `iroha.iso20022.outbound.v2`,一个零字节,以及精确的响应体上的签名. 在验证之前不要重新格式化或正常化 XML.

### 额外的解析和绘图支持 {#additional-parser-and-mapping-support}

IVM ISO 辅助器还验证并实现下列信息家族,用于封装验证,定居地图化或下游调整.它们没有独立的 Torii 路线.

|消息家庭|目前的支持|
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
|`head.001`|商业应用程序标题验证 ISO 封,包括 `BizMsgIdr`, `MsgDefIdr`,创建时间和可选的发送/接收者 BIC 字段|
|`pacs.007`, `pacs.028`,`pacs.029` |支付逆转,状态要求和调查解决/状态分析|
|`pain.001`, `pain.002` |客户支付启动和支付状态报告验证 |
|`camt.052`, `camt.053`,`camt.054` | 账户报告、对账单和通知的验证                                                                                               |

## Kaigi 会议 {#kaigi-sessions}

Kaigi 在 SORA Nexus 上提供付费的实时音频/视频室. 使用它,当应用程序需要创建账本支持的会话,变更名单,继电清单,加密信号和使用计量,而不是将所有会议状态关闭链.

面向账本的生命周期是:

- `CreateKaigi`:在域名下创建呼叫,并存储其政策,时间表,元数据和可选的继电说明书.
- `JoinKaigi`:更新呼叫名单.在 `zk-roster-v1`模式下,公开呼叫视图显示了承诺和无效数量,而不是参与者帐户 IDs.
- `LeaveKaigi`：移除参与者。在 `zk-roster-v1` 模式下，参与者会证明自己的离开，这会移除其名单承诺并记录一个作废标识符。
- `RecordKaigiUsage`:添加计量时间和gas总数.
- `EndKaigi`:结束会议并记录最后的时刻.

Torii 揭示了以下面向应用程序的读数:

|路线|验证| 用途                                    |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
|`/v1/kaigi/calls/{call_id}`|公共|目前的呼叫记录|
|`/v1/kaigi/calls/{call_id}/participation`|规范的精确网络账户请求|已签名调用者自身的参与状态|
|`/v1/kaigi/calls/{call_id}/signals`|准确网络账户要求|页面化的提交信号传输元数据|
|`/v1/kaigi/calls/{call_id}/events`|准确网络账户要求|调用生命周期流程|
|`/v1/kaigi/relays`|允许上市的运营商请求|连接总结|
|`/v1/kaigi/relays/{relay_id}`|允许上市的运营商请求|一个继电器的注册和健康细节 |
|`/v1/kaigi/relays/health`|允许上市的运营商请求|综合继电器健康|
|`/v1/kaigi/relays/events`|准确网络账户要求|连接注册和健康活动流程|

必须启用应用 API。这四条通话路由不在 `/openapi.json` 中：通话记录、参与和信令路由仅向生成的 SDKs 公开，而通话事件流未被投影。

中继摘要和健康路由即使是只读的，也属于运营方接口；未签名的 `curl` 请求不是有效的可用性探测。会话状态还会通过 `KaigiRosterSummary`、`KaigiRelayManifestUpdated`、`KaigiRelayHealthUpdated` 和 `KaigiUsageSummary` 等 Kaigi 域事件反映。

### CLI 冒烟测试 {#cli-smoke-test}

开始使用 `iroha app kaigi` CLI 当您想验证 Torii 端点在连接 UI 之前接受 Kaigi 交易时.快启动命令会对配置的端点创建一个空间,打印其呼叫标识符,并加入元数据:

```bash
iroha app kaigi quickstart \
  --domain kaigi.universal \
  --summary-out kaigi-summary.json
```

对于编写的流量,明确管理房间生命周期:

```bash
iroha app kaigi create \
  --domain kaigi.universal \
  --call-name daily \
  --host <i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha app kaigi join \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi leave \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi record-usage \
  --domain kaigi.universal \
  --call-name daily \
  --duration-ms 120000 \
  --billed-gas 1500

iroha app kaigi end --domain kaigi.universal --call-name daily
```

使用 `--room-policy public` 对于继电器可以在没有观众门票的情况下暴露的房间,或 `--room-policy authenticated` 当出口必须需要观众身份验证时. `--privacy-mode zk-roster-v1` 只有在网络获得了 Kaigi 列表和使用验证键配置;否则连接,页面,在确定性验证过程中,私人使用记录失败.

### JavaScript 集成 {#javascript-integration}

目前的 [Iroha JavaScript 演示](https://github.com/soramitsu/iroha-demo-javascript)实现了透明,认证的一对一会议配置文件.它不暴露协议的`zk-roster-v1`证明流程.它的渲染器创建 WebRTC 的提议和应答,而特权桥梁使用本地 [`@iroha/iroha-js`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/javascript/iroha_js)工作副本来报价,签署,提交并等待完成的 Kaigi 交易.

查看 [在 JavaScript App](/zh-hans/guide/tutorials/kaigi.md)中嵌入 Kaigi,准确的路线身份验证,邀请格式,桥边界和当前的演示测试指令.

## 状态和指标 {#status-and-metrics}

状态和指标端点是第一个进入仪表板的东西:

- `/status` 揭示顶级对等节点,区块,队列和共识领域
- `/metrics` 暴露了Prometheus计量器,测量仪和历史图表

SORA Nexus 路由为强制要求。状态输出包含已配置的数据空间和执行通道；它们的目录及已提交路由状态决定报告的拓扑。

## JSON vs Norito {#json-vs-norito}

同时提供两种表示形式的端点（例如 `/status` 和 `/v1/sumeragi/status`），在请求没有 `Accept` 标头，或只包含品质值非零的 `*/*` 或 `application/*` 范围时，以 JSON 响应。请显式请求 Norito：

```http
Accept: application/x-norito
```

只产生一种表示形式的端点，会以 `406` 拒绝排除该表示形式的 `Accept` 值。当端点直接接受带类型的 Norito 时，请使用 `application/x-norito` 作为请求内容类型。传输细节请参阅 [Norito](/zh-hans/reference/norito.md#torii-and-norito-rpc)。

## 远程测量个人资料 {#telemetry-profiles}

端点可见性取决于节点顶层的 `telemetry_profile` 设置。当前配置提供五种配置级别：

|个人资料|`/status`|`/metrics`|开发人员的路线|
| ----------- | --------- | ---------- | ---------------- |
|`disabled`|没有.|没有.|没有.|
|`operator`|是的.|没有.|没有.|
|`extended`|是的.|是的.|没有.|
|`developer`|是的.|没有.|是的.|
|`full`|是的.|是的.|是的.|

## CLI 快捷方式 {#cli-shortcuts}

`iroha` CLI 已经包裹了许多这些端点:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  ops sumeragi params
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

## 上游引用 {#upstream-references}

- [README API 和可观测性概述](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/README.md)
- [ISO 20022 桥接实现](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii/src/iso20022_bridge.rs)
- [性能和指标](/zh-hans/guide/advanced/metrics.md)
