---
translation_locale: zh-hans
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 9202bd60de6f2281a4456914306b234cebfce31601a6c5f543ea273d9a278d01
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 运行跨数据空间的原子隐私结算 {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` 在 2 到 255 个 SORA Nexus 数据空间中各协调一个机密结算分支，并在一笔全局状态交易中最终完成所有分支。被拒绝、已过期或已中止的结算包不会应用任何分支。透明的 Native AMX DvP/PvP 仍是一条独立的协议路径。

本页说明该协议对哪些内容保密、需要设置哪些链策略和节点限制，并跟踪一个结算包从证明到回执的全过程。

::: warning 尚未达到生产使用标准
该协议编译在每个节点中，没有节点开关。在治理机制于每个数据空间中激活结算池之前，它不执行任何操作。它尚未通过独立的密码学审查，也未达到生产使用标准。不要将其用于真实的 CBDC 价值。
:::

## 协议隐藏哪些内容 {#what-the-protocol-hides}

每个分支使用固定的两输入、三输出私密票据证明。委员会的验证节点验证该证明和不透明的状态转换；它们不会收到明文形式的参与方、资产、金额、备注或业务结果。获得授权的本地审计方解密经过填充的审计胶囊，检查其中的内容，并签署一份用途专用的批准。默认策略只需要受治理的审计方集合中的一份批准。

公开的承载交易和回执有意披露以下内容：

- 网络标识符和结算包标识符
- 参与数据空间的路由和参与方数量
- 时间信息和过期高度
- 稳定的不透明池标识符、根、作废符、承诺，以及固定的密文槽位
- 委员会授权信息，以及精确的 3-of-4 可用性证书、Prepare 证书和 Commit 证书
- 每个池的审计策略摘要，以及对应的密钥纪元和激活高度
- 赞助方、公开的网络费用、对补偿条款的承诺，以及终态

这提供的是内容机密性，而不是流量匿名性。时间、参与方数量、数据空间身份以及稳定池的活动仍然是公开的。如果一个数据空间只承载一种 CBDC，那么即使没有公布任何明文的资产标识符，也可能从路由推断出资产。

各方可以读取的内容：

| 读取方 | 可见内容 |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| 任何能读取账本的人 | 上面列出的公开内容 |
| 某个结算分支的委员会中的四个验证节点 | 该分支的证明、加密胶囊、不透明的状态变更和审计批准 |
| 该分支策略中指定的审计方 | 解密后的该分支参与方、资产、金额和备注，不包括其他分支 |
| 构建结算包的钱包 | 为其控制的每个分支生成证明所需的全部内容 |

### 来自普通账户的资金是公开的 {#funding-from-ordinary-accounts-is-public}

结算包的本金可以来自普通账户余额，而不是私密票据。每个付款方签署一个托管锁定，登记交易和最终完成交易则携带完整的付款计划。在这种模式下，支付本身是公开的：每笔转账的付款方、收款方、资产、金额和时间都记录在账本上。即使结算包后来中止，登记时也已将这些信息公开。只有资产到数据空间和池的映射，以及池内的费用、补偿和找零金额保持机密。

每个结算包还受两项限制：

- 赞助方可以在最终完成之前的任何时间中止，包括 Commit 证书已经存在之后。不要接受可能与交易对手方串通的赞助方。
- 结算池不能转出到普通账户余额。池的供应量在治理机制激活该池时设定。

## 部署要求 {#deployment-requirements}

结算一个结算包之前，运维人员需要具备以下全部条件：

1. 每个参与的数据空间恰好有四个验证节点，各自具有不同的 BLS 共识密钥和持有证明
2. 每条参与路由都有一条已提交的通道记录，并在结算包指定的高度解析
3. 每个数据空间中都有一个受治理的机密结算池，并通过 `ActivatePrivateSettlementPoolV1` 激活
4. 该池使用的私密票据证明实现，并且已提交的隐私策略允许使用该实现
5. 至少一个受治理的本地 `PrivateSettlementAuditPolicyV1`，其中包括相互独立的审计方签名密钥和混合加密密钥、密钥纪元、有效高度范围、胶囊填充等级和批准阈值
6. 足够的私密附属数据存储空间，可覆盖治理规定的保留期
7. 一个中立的赞助方账户，用于提交登记交易和最终完成交易，并支付其网络费用

审计方也可以运行验证节点，但必须使用相互独立的共识密钥、审计方签名密钥和审计方加密密钥。在监管要求的保留期内保留已停用的解密密钥，或者在停用这些密钥之前，对胶囊的重新封装进行治理和测试。

四验证节点的授权信息锚定在状态中，而不是由客户端提供。在清单的 `authority_context_height`，每个验证节点从共识状态解析出准确的有序通道/数据空间名册和活动通道化身，要求解析出的高度与之一致，并验证四个 BLS 密钥和持有证明。上传、Prepare 和最终回执准入都使用同一份历史授权信息。

激活或轮换池需要 `CanEnactGovernance` 权限。这两项操作都不能在创世区块中执行，因为路由是在前一个区块解析的。

## 设置链策略 {#set-the-chain-policy}

准入限制属于链状态，而不是节点配置，保存在自定义参数 `private_settlement_policy_v1` 中。如果该参数不存在，每个节点都使用以下内置的 V1 限制：

| 限制 | 内置值 | 含义 |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | 一个结算包中的最大分支数 |
| `max_expiry_blocks` | 7,200 | 从结算包的上下文高度到过期的最长跨度 |
| `audit_timeout_blocks` | 1,200 | 审计批准允许使用的区块数 |
| `prepare_timeout_blocks` | 1,200 | Prepare 允许使用的区块数 |
| `commit_timeout_blocks` | 1,200 | Commit 允许使用的区块数 |
| `capsule_padding_classes` | `0b1111` | 允许的胶囊大小：4、16、64 和 256 KiB |
| `max_proof_bytes` | 8 MiB | 证明的最大大小 |
| `max_capsule_bytes` | 1 MiB | 完整编码的审计胶囊的最大大小 |
| `max_carrier_bytes` | 4 MiB | 由赞助方签名的完整交易的最大大小 |
| `sidecar_retention_blocks` | 1,000,000 | 验证节点保留加密材料的区块数 |
| `min_auditor_approvals` | 1 | 审计策略可以使用的最低批准阈值 |

治理机制通过 `SetParameter` 更改限制。当前限制在预定高度之前一直有效，而该高度必须晚于当前限制所允许的最后一个过期高度。已登记的结算包仍可按照其开始时适用的限制最终完成或中止。

`max_capsule_bytes` 限制的是整个 `PrivateSettlementAuditCapsuleV1` 的规范 Norito 编码：AAD、nonce、密文、向量帧结构、审计方身份，以及每一行封装的 DEK。它并非只限制密文。`max_carrier_bytes` 限制的是由赞助方签名的完整规范交易，而不仅仅是经过认证的结算包。普通的网络交易限制仍作为独立的上限生效。

每个审计策略固定使用一个填充等级。钱包会将该策略下的每个胶囊填充到相同大小，因此胶囊大小与金额或备注无关。如果某个分支的审计数据超出该等级，钱包会在预留任何票据之前拒绝该分支。

## 设置节点容量 {#set-node-capacity}

`[nexus.atomic_private_settlement]` 只包含本地存储和请求限制。它们不会改变链接受的内容：

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

以上是默认值，不是性能建议。两个按赞助方计算的值限定了在 Prepare 证书存在之前，一个赞助方可以占用的记录数量。`max_inflight_requests` 分别适用于赞助方请求、验证节点和审计方请求，以及公开状态读取。达到限制的节点会返回 `503 private_settlement_overloaded`；如果只是某个账户繁忙，则返回 `429 private_settlement_account_busy`。两者都带有 `Retry-After: 1`，也都不说明结算包的结果。

## 结算工作流 {#settlement-workflow}

<FlowScene name="privateSettlement">

1. 钱包将每个分支的证明和加密明细发送给该分支的四个验证节点。
2. 审计方解密该分支的明细，进行检查，然后批准。
3. 每个委员会认证 Prepare。赞助方登记结算包，全局链将其锁定。
4. 每个委员会在账本上看到锁定后，认证 Commit。
5. 一笔全局交易要么应用所有分支，要么一个也不应用。

</FlowScene>

客户端在本地构建证明和加密胶囊。秘密见证数据必须留在原生钱包或原生工作进程中；不要将其序列化到应用日志、Python 对象、HTTP 请求或持久保存的协调记录中。

胶囊和每个审计方的 DEK 封装所认证的数据，包括锚定在状态中的确切委员会的摘要和 `authority_context_height`，以及网络、路由/化身、结算包、分支、策略、密钥纪元和明文承诺。封装后的密钥不能转用于其他名册或其他历史授权上下文。

然后，协调器对每个规范分支执行以下步骤：

1. 将临时加密材料发送给全部四个验证节点，将它们的份额合并成一个精确的 3-of-4 可用性证书，然后上传经过认证的分支。
2. 由获得授权的审计方获取并解密其胶囊，重新计算公开绑定，应用本地策略，并提交批准。
3. 向四个验证节点请求 Prepare 投票。每个验证节点在投票之前独立验证状态变更并将其持久暂存。在每个已暂存变更的响应节点上持久保存规范的 3-of-4 Prepare 证书。
4. 在每个分支都有 Prepare 证书之后，构建不可变的完整 Prepare 屏障。赞助方使用 `RegisterAtomicPrivateSettlementPrepareV1` 将其提交到全局账本。这笔交易会锁定结算包的每个作废符、输出和接收方，直到结算包最终完成、中止或过期。等待该交易被应用。
5. 请求并持久保存规范的 3-of-4 Commit 证书。验证节点只有在自己的账本状态包含已登记的锁定之后才会投票。
6. 由赞助方签署并提交一笔交易，其中恰好包含一条 `FinalizeAtomicPrivateSettlementV1` 指令，并带有完整的已认证结算包。在这笔交易中，要么所有分支都被应用，要么一个也不应用。在最终完成之前，赞助方也可以改为提交 `AbortAtomicPrivateSettlementV1`。
7. 查询公开的结算包状态和回执，直到达到全局最终性。在本地附属数据状态与这条不可变的全局终态记录对账完成之前，应将其视为临时状态。

登记和最终完成是两笔普通交易，因此赞助方需要分别为每笔交易支付网络费用。一个指定的分支可以私密地补偿赞助方，但仅当结算包完成结算时才会补偿。

如果协调器重启，它会从委员会成员处读回持久保存的 Prepare 和 Commit 证书。它绝不会根据未经身份验证的本地缓存重建证书。

Rust 客户端通过一组方法提供此流程，包括 `certify_and_upload_private_settlement_legs_v1`、`prepare_private_settlement_bundle_v1`、`register_private_settlement_prepare_and_wait_v1`、`commit_private_settlement_bundle_v1` 和 `submit_private_settlement_bundle_v1`。可安全重启的协调流程使用 `recover_or_prepare_private_settlement_bundle_v1` 和 `recover_or_commit_private_settlement_bundle_v1`。委员会调用和审计方调用需要显式的角色凭据；它们不会复用普通账户的签名者。

`AccountClient::private_settlement` 对已准备好的分支执行相同的流程，并保存一份持久日志，因此进程重启后会继续处理同一个结算包。[`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_private_settlement/README.md) crate 在此之前增加了原生证明生成、加密票据存储和恢复功能。其中的 `OneCallPrivateSettlementOperation` 只有在根据固定的创世区块验证了最终完成区块之后，才会返回结算结果。

## 安全轮换审计策略 {#rotate-an-auditor-policy-safely}

使用由隐私治理授权的 `RotatePrivateSettlementPoolPolicyV1` 指令。它必须指明准确的当前治理摘要，保持路由、池和资产绑定承诺不变，将治理修订号加一，使用严格更新的密钥纪元以及不同的策略摘要和治理摘要，并在包含该轮换的区块激活。只要仍有任何已登记的结算包在使用该池，轮换就会被拒绝。池的前沿、根、作废符、输出、重放集合和已最终确认的回执都会保留。不要在轮换的激活高度包含涉及同一路由和池的回执；该指令会拒绝这种边界情况。

公开的池投影保留已被取代的策略修订的完整沿袭关系。因此，轮换前最终确认的回执在重启后仍然有效，并且对完全相同的回执进行重放仍然是幂等的。该沿袭关系并不授权未完成的工作：任何使用旧策略并跨越激活边界的结算包，一律会在全局状态发生变化之前被拒绝。保留打开已存储胶囊所需的每一个旧解密密钥，或者在销毁密钥之前，完成经过治理和测试的胶囊重新封装。

## Torii 路由族 {#torii-route-family}

这些路由使用规范的 Norito 请求和响应对象。经过身份验证的响应和受限的响应使用私有的 `no-store` 缓存行为。

| 操作 | 方法和路径 | 主体 |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| 读取池上下文 | `POST /v1/nexus/private-settlements/context/{height}` | 规范账户签名 |
| 上传分支 | `POST /v1/nexus/private-settlements/legs` | 规范账户签名 |
| 可用性份额 | `POST /v1/nexus/private-settlements/legs/availability-shares` | 规范账户签名 |
| Prepare 投票 | `POST /v1/nexus/private-settlements/phases/prepare-votes` | 规范账户签名 |
| Commit 投票 | `POST /v1/nexus/private-settlements/phases/commit-votes` | 规范账户签名 |
| 持久保存阶段 QC | `POST /v1/nexus/private-settlements/phases/certificates` | 规范账户签名 |
| 恢复阶段 QC | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | 清单中的赞助方 |
| 分支状态 | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | 规范账户签名 |
| 委员会证明 | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | 名册中对应的验证节点 |
| 保留的证明 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | 名册中对应的验证节点 |
| 审计胶囊 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | 受治理的审计方 |
| 保留的胶囊 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | 受治理的审计方 |
| 审计方批准 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | 受治理的审计方 |
| 提交交易 | `POST /v1/nexus/private-settlements/bundles` | 清单中的赞助方 |
| 结算包状态 | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | 公开 |
| 回执或中止 | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | 公开 |

公开的状态和回执 API 只提供文档中列出的公开字段。特别是，普通的分支状态不会透露批准数量或受治理的审计方阈值。受限读取会有意将材料缺失、未授权和已过保留期的情况合并为同一类“不可用”响应。提交路由只接受恰好一条由赞助方直接签名的登记、最终完成或中止指令。其 `202` 响应只包含结算包 ID、观察到的准入高度和承载交易的哈希值；它并不表示排队中的中止操作已经最终确认。SDK 要求两个标识符都是带校验和的规范 Norito `Hash` JSON 字面量，并要求高度是精确的无符号 64 位整数；字段缺失、多余、类型错误、非规范、校验和无效、为负数、为负零、为小数或溢出时，一律拒绝。以结算包状态或回执作为终态的可信依据。当此节点没有终态记录时，回执路由会以状态码 200 返回 `Pending`；这并不表明该结算包存在。状态码同样必须精确匹配：这条承载交易准入路由要求 `202`，而其他所有 V1 隐私结算的成功响应都要求 `200`。客户端会将其他表示成功的 `2xx` 状态码视为契约偏离并予以拒绝，且不会通过客户端错误回显意外的响应正文。只有当服务器的拒绝代码匹配 `[A-Za-z0-9_.:-]{1,128}` 时，客户端才会将其公开，并且会丢弃响应解析或验证的原因，以防正文内容或攻击者选定的 JSON 字段名通过记录错误原因的日志再次暴露。

## 故障与恢复 {#failure-and-recovery}

审计方批准缺失或过时、验证节点投票少于三票、根或纪元错误、作废符重复、证明或胶囊被替换、分支顺序不规范、结算包已过期，以及补偿条款不匹配，都会在全局状态变更之前失败。Commit 证书绝不会更改私密状态。

验证节点在确认附属数据、暂存的状态变更和阶段证书之前，会先对其执行 fsync。重启时，它们根据规范的持久记录重建预留，然后与不可变的全局回执、中止标记或过期状态进行对账。即使没有需要对账的终态候选项，受监管的对账进程也会在同步观察到的权威高度执行终态保留清理，并且在清理出错时安全拒绝。只有权威的全局终态记录才会释放已暂存的锁定。重放完全相同的已最终确认回执是幂等的；存在冲突的重放则会确定性地失败。

预留标识包含完整的路由。作废符使用 `(route, pool_id, nullifier)`，输出使用 `(route, pool_id, commitment)`。另一条路由上相同的不透明值是相互独立的；同一路由上的冲突在重启后仍保持锁定。结算包不会预留池的头部。分支根据一个保留的根生成证明，该根最多可以落后 1,024 个纪元；结算包最终完成时，验证节点会将其输出追加到当前的树中，因此在此期间其他结算包可以在同一个池中结算。

运维告警应只使用不透明的结算包、路由、阶段、摘要、高度和原因类别字段。绝不要将解密后的胶囊、账户或资产标识符、金额、备注、查看密钥数据、证明见证数据或解析器载荷放入日志、事件、指标标签或跟踪 span。

## 按价格结算 {#settle-at-a-price}

带价格的结算按照一个流动性提供方报价簿中的汇率兑换两种货币。每种货币都留在自己的数据空间中。公开声明会指明池、方向，以及该交易跨越了多少个价格区间，但不包含两边的金额和提供方的储备。

这是位于 `/v1/nexus/private-swaps/` 下的一组独立的指令和路由。在治理机制激活运行时附加组件 `iroha.private_swap.v1`，或网络的已签名创世区块选用它之前，它处于未激活状态。它尚未达到生产使用标准。

## 用于真实价值之前的达标验证 {#qualification-before-real-value}

仓库测试并不能使其成为达到生产使用标准的 CBDC 结算系统。对于你打算部署的确切构建和配置，至少应收集以下资料：

- 针对证明、胶囊、策略、密钥轮换、补偿和重放的对抗性用例
- 针对计划使用的每一种参与方数量，使用真实的四验证节点委员会进行测试，并涵盖验证节点和协调器重启、消息丢失以及网络分区
- 针对 Torii、对等节点流量、区块、存储、快照、事件、日志和遥测的信息泄露分析
- 在目标硬件上测得的延迟和资源使用情况
- 对证明关系、审计胶囊和补偿绑定，以及跨数据空间状态机的独立审查

[协议规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement.md)和[威胁模型](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement_threat_model.md)说明了各项假设以及尚未满足的发布要求。
