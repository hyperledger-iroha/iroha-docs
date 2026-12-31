---
translation_locale: zh-hans
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 查询 {#queries}

Iroha 查询读取账本状态，但不更改它。当前的数据模型提供两大类查询：

- **单一查询**，返回一个对象或一个值
- **可迭代查询**：返回由完整条目组成的批次

使用 SDK 的带类型的构建器或 CLI，而不要手工构造查询封装。以下名称是 `iroha_data_model::query` 目前提供的查询类型。

对于应用中的列表，请使用 [Torii 集合查询](/zh-hans/cookbook/query-ledger-state.md)，它们提供筛选、排序、字段选择、聚合和游标分页。已签名的 `POST /v1/query` 接受单项查询以及十种可迭代查询的起始请求。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1` 和 `FindAssetEscrowsByAssetDefinitionV1` 要求使用临时游标模式，该模式只返回第一批结果，不提供续接。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1` 和 `FindAssetFiLinkV1` 还接受存储游标。这十种查询都要求使用全匹配谓词、有界计数和零偏移量，且不按元数据排序。对于其他任何可迭代查询形式，Torii 都会以 HTTP 400 `query_validation_failed` 拒绝，并返回一条以 `signed_query_shape_not_admitted` 开头的消息，其中会指明该查询并列出集合端点。下方目录还涵盖链上执行所使用的查询；某个查询出现在此处，并不意味着已签名的 `/v1/query` 接受它。

## 谁可以运行查询 {#who-can-run-a-query}

查询由已注册账户签名，执行器检查该账户可以读取的内容。每个表格的**访问权限**列使用以下值，表示默认执行器下的访问权限：

| 访问权限 | 可以运行查询的账户 |
| --- | --- |
| 任何账户 | 每个已注册账户。 |
| 主体 | 查询所涉及的账户、持有该账户的 `CanReadAccountData` 的账户，或 `CanReadAllLedgerData` 的持有者。 |
| 全账本 | `CanReadAllLedgerData` 的持有者。 |

其他值指出所需的账户或[权限令牌](/zh-hans/reference/permissions.md)。`CanReadAllLedgerData` 只能在创世区块中授予，因此应在启动网络之前选定其持有者。

## 运行时与配置 {#runtime-and-configuration}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindAbiVersion` | 返回执行器的 ABI 版本。 | 任何账户 |
| `FindExecutorDataModel` | 返回执行器数据模型的描述。 | 任何账户 |
| `FindParameters` | 返回链上执行器配置参数。 | 任何账户 |

## 账户与权限 {#accounts-and-permissions}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindAccountById` | 按规范账户 ID 查找一个账户。 | 主体 |
| `FindAccountController` | 返回控制账户的密钥或多签策略。 | 主体 |
| `FindAccountByAlias` | 将账户别名解析为账户。 | `CanResolveAccountAlias` |
| `FindAccounts` | 列出已注册账户。 | 全账本 |
| `FindAccountIds` | 列出已注册账户的 ID。 | 全账本 |
| `FindAccountsWithAsset` | 列出持有给定资产定义的账户。 | 全账本 |
| `FindAliasesByAccountId` | 列出绑定到账户的别名。 | 主体，且需要 `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | 查找别名对应的恢复策略。 | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | 查找别名对应的恢复请求。 | `CanResolveAccountAlias` |
| `FindRoles` | 列出角色。 | 全账本 |
| `FindRoleIds` | 列出角色 ID。 | 全账本 |
| `FindRolesByAccountId` | 列出授予账户的角色。 | 主体 |
| `FindPermissionsByAccountId` | 列出授予账户的权限。 | 主体 |

## 域与对等节点 {#domains-and-peers}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindDomainById` | 按 `DomainId` 查找一个域。 | 任何账户 |
| `FindDomains` | 列出已注册的域。 | 任何账户 |
| `FindDomainsByAccountId` | 列出账户拥有的域。 | 主体 |
| `FindDomainEndorsements` | 列出域背书记录。 | 全账本 |
| `FindDomainEndorsementPolicy` | 返回域背书策略。 | 任何账户 |
| `FindDomainCommittee` | 返回域委员会。 | 任何账户 |
| `FindPeers` | 列出账本已知的受信任对等节点。 | 全账本 |

## 资产、NFT 与 RWA {#assets-nfts-and-rwas}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindAssets` | 列出资产余额。 | 全账本 |
| `FindAssetDefinitions` | 列出资产定义。 | 全账本 |
| `FindAssetsByAccountId` | 列出账户持有的资产。 | 主体 |
| `FindAssetById` | 按 `AssetId` 查找一个资产余额。 | 主体（持有者） |
| `FindAssetDefinitionById` | 按 ID 查找一个资产定义。 | 任何账户 |
| `FindAssetDefinitionDirectHome` | 查找直接拥有某个资产定义的数据空间。 | 任何账户 |
| `FindNfts` | 列出 NFT。 | 全账本 |
| `FindNftById` | 按 ID 查找一个 NFT。 | 全账本 |
| `FindNftsByAccountId` | 列出账户拥有的 NFT。 | 主体 |
| `FindNftSaleOfferById` | 查找一个 NFT 出售要约。 | 全账本 |
| `FindRwas` | 列出已注册的现实世界资产批次。 | 全账本 |

以下查询读取资产所有者可以附加到定义的身份记录和机构记录：

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | 列出某种资产的按人策略，或选择其中一项。 | 定义所有者 |
| `FindAssetUidEnrollmentV1` | 显示某种资产是否要求每个持有者都进行登记。 | 定义所有者 |
| `FindAssetFiContextV1` | 返回某种资产的金融机构上下文。 | 定义所有者 |
| `FindAssetFiLinkV1` | 返回某种资产的钱包所关联的机构。 | 定义所有者或该钱包 |
| `FindAssetFiTransferReceiptV1` | 查找一条机构转移回执。 | 定义所有者或该钱包 |

## 金融工具 {#financial-instruments}

有关创建这些记录的指令，参见[金融工具](/zh-hans/blockchain/financial-instruments.md)。

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindBonds` | 列出债券。 | 全账本 |
| `FindBondById` | 查找一只债券。 | 全账本 |
| `FindRepoAgreements` | 列出回购协议。 | 全账本 |
| `FindSettlementReceiptById` | 查找一次已完成结算的回执。 | 主体（结算 ID 中的账户） |
| `FindFxCorridorPolicyRegistry` | 返回所有 FX 兑换走廊策略。 | 全账本 |
| `FindFxCorridorPolicyById` | 查找一个 FX 兑换走廊策略。 | 全账本 |

## 托管与证明记录 {#escrow-and-proof-records}

托管查询用于检查由[原生资产托管 ISI](/zh-hans/blockchain/escrow.md) 创建的记录，包括市场托管、通用资产锁定和条件托管。

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindAssetEscrows` | 列出资产托管记录。 | 全账本 |
| `FindAssetEscrowById` | 按 ID 查找一个资产托管。 | 全账本 |
| `FindAssetEscrowsBySeller` | 按卖方列出资产托管。 | 主体（卖方） |
| `FindAssetEscrowsByBuyer` | 按买方列出资产托管。 | 主体（买方） |
| `FindAssetEscrowsByStatus` | 按状态列出资产托管。 | 全账本 |
| `FindAssetEscrowsByAssetDefinitionV1` | 列出某个资产定义的所有托管。 | 定义所有者 |
| `FindProofRecordById` | 按 ID 查找一条证明记录。 | 全账本 |
| `FindProofRecords` | 列出证明记录。 | 全账本 |
| `FindProofRecordsByBackend` | 列出某个证明后端的证明记录。 | 全账本 |
| `FindProofRecordsByStatus` | 按状态列出证明记录。 | 全账本 |
| `FindExecutionProofVerificationById` | 查找一个已验证执行证明的回执。 | 任何账户 |

## SORA Nexus、数据可用性与包 {#nexus-data-availability-and-packages}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | 列出费用赞助计划。 | 全账本 |
| `FindFeeSponsorProgramIds` | 列出费用赞助计划的 ID。 | 全账本 |
| `FindFeeSponsorProgramById` | 查找一个费用赞助计划。 | 主体（赞助方） |
| `FindFeeSponsorProgramsBySponsor` | 列出某个赞助方的计划。 | 主体（赞助方） |
| `FindDataspaceNameOwnerById` | 解析数据空间名称的所有者。 | 任何账户 |
| `FindDaPinIntentByTicket` | 按票证查找数据可用性固定意图。 | 全账本 |
| `FindDaPinIntentByManifest` | 按清单引用查找固定意图。 | 全账本 |
| `FindDaPinIntentByAlias` | 按别名查找固定意图。 | 全账本 |
| `FindDaPinIntentByLaneEpochSequence` | 按通道、纪元和序列查找固定意图。 | 全账本 |
| `FindMusubiExactPackageV1` | 读取一条确切的包记录及其当前修订版本。 | 任何账户 |
| `FindMusubiExactReleaseV1` | 读取一个确切发布版本的快照。 | 任何账户 |
| `FindMusubiProviderBundleAttestationV1` | 读取某个提供方对归档文件包的认证声明。 | 任何账户 |
| `FindMusubiResolverIndexV1` | 分页读取已最终确认的解析器索引。 | 任何账户 |
| `FindMusubiVersionsV1` | 分页读取某个包的已最终确认版本。 | 任何账户 |
| `FindMusubiMaintainersV1` | 分页读取已接受的维护者和待处理的邀请。 | 任何账户 |
| `FindMusubiArchiveLocationsV1` | 分页读取某个归档的已最终确认的 SoraFS 位置。 | 任何账户 |
| `FindMusubiArchiveRetentionV1` | 分页读取归档保留记录。 | 任何账户 |
| `FindMusubiAliasV1` | 读取全局别名的当前目标和修订版本。 | 任何账户 |
| `FindMusubiAliasHistoryV1` | 分页读取全局别名不可变的目标变更历史。 | 任何账户 |
| `FindMusubiOrderedPrefixV1` | 分页读取某个有序结构前缀下的包。 | 任何账户 |

## 预言机与社交绑定 {#oracles-and-social-bindings}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindOracleFeeds` | 列出预言机数据源。 | 任何账户 |
| `FindOracleFeedById` | 查找一个预言机数据源。 | 任何账户 |
| `FindOracleHistoryByFeedId` | 列出某个数据源保留的历史。 | 全账本 |
| `FindOracleProviderStatsByFeedId` | 列出某个数据源的提供方统计信息。 | 全账本 |
| `FindOracleProviderStatsByKey` | 查找某个提供方在某个数据源上的统计信息。 | 全账本 |
| `FindOracleDisputes` | 列出预言机争议。 | 全账本 |
| `FindOracleDisputesByFeedId` | 列出某个数据源的争议。 | 全账本 |
| `FindOracleDisputeById` | 查找一项争议。 | 全账本 |
| `FindOracleChanges` | 列出提议的数据源更改。 | 全账本 |
| `FindOracleChangeById` | 查找一项提议的数据源更改。 | 全账本 |
| `FindDefiOracleAttestationsByKey` | 列出某个域和主体的 DeFi 预言机认证声明。 | 全账本 |
| `FindLatestDefiOracleAttestation` | 查找某个域和主体的最新 DeFi 预言机认证声明。 | 全账本 |
| `FindTwitterBindingByHash` | 按哈希值解析 Twitter 绑定。 | 全账本 |
| `FindTwitterBindingsByUaid` | 列出某个通用账户的 Twitter 绑定。 | 全账本 |

## 触发器、合约、交易与区块 {#triggers-contracts-transactions-and-blocks}

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindActiveTriggerIds` | 列出活动触发器的 ID。 | 全账本 |
| `FindTriggers` | 列出触发器。 | 全账本 |
| `FindTriggerById` | 按 ID 查找一个触发器。 | 全账本 |
| `FindContractManifestByArtifactId` | 按数据空间和代码哈希值查找智能合约清单。 | 任何账户 |
| `FindGameSessionById` | 查找一个游戏会话。 | 任何账户 |
| `FindReplayGameSessionById` | 查找一个重放游戏会话及其已签名的输入。 | 任何账户 |
| `FindTransactions` | 列出已提交的交易。 | 全账本；如果过滤器选择了一个确切的授权账户，则为主体 |
| `FindBlocks` | 列出区块。 | 全账本 |
| `FindBlockHeaders` | 列出区块头。 | 全账本 |

## SoraFS {#sorafs}

SoraFS 查询读取账本保存的存储记录。

| 查询 | 用途 | 访问权限 |
| --- | --- | --- |
| `FindSorafsProviderOwner` | 解析 SoraFS 提供方的所有者。 | 任何账户 |
| `FindSorafsPinManifest`、`FindSorafsPinManifests` | 读取一个固定清单，或分页读取多个固定清单。 | 任何账户 |
| `FindSorafsOrderbookPolicy`、`FindSorafsOrderbookStatus` | 读取存储订单簿的策略和计数器。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`、`FindSorafsOrderbookOrders` | 读取订单。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | 读取订单的取消记录。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`、`FindSorafsOrderbookTrades` | 读取成交记录。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`、`FindSorafsOrderbookReceipts` | 读取结算回执。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`、`FindSorafsOrderbookChannels` | 读取结算信道。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | 分页读取订单簿事件。 | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | 读取准备金和租金策略。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`、`FindSorafsReserveProviders` | 读取提供方准备金账户。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`、`FindSorafsReserveMovements` | 读取准备金变动。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`、`FindSorafsReserveAppeals` | 读取准备金申诉。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | 分页读取准备金事件。 | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`、`FindSorafsRepairTasks` | 读取修复任务。 | 任何账户 |
| `FindSorafsRepairStatus`、`FindSorafsRepairEvents` | 读取修复计数器和事件。 | 任何账户 |
| `FindSorafsProofOutcome`、`FindSorafsProofOutcomeEvents` | 读取存储证明的结果。 | 任何账户 |
| `FindSorafsPopIssuerPolicy`、`FindSorafsPopRegistryStatus` | 读取 PoP 签发者策略和注册表计数器。 | 任何账户 |
| `FindSorafsPopCredentialCommitmentByDigest`、`FindSorafsPopCommitmentRootByVersion` | 读取 PoP 凭据承诺。 | 任何账户 |
| `FindSorafsPopRevocationPublicationByVersion`、`FindSorafsPopRevocationByNonceCommitment` | 读取 PoP 吊销记录。 | 任何账户 |
| `FindSorafsPopAuditDigestBySequence` | 读取一条 PoP 审计条目。 | 任何账户 |
| `FindSorafsCitizenBondBySerialCommitment`、`FindSorafsCitizenBondSnapshot` | 读取公民押金承诺。 | 全账本 |
| `FindSorafsReputationJournalAuthorityPolicy` | 读取信誉记录者策略。 | `CanManageSorafsReputationJournalPolicy`、`CanRecordSorafsReputationJournal` 或 `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`、`FindSorafsReputationJournalEvents` | 读取信誉条目。 | 任何账户 |
| `FindSorafsModerationPolicy`、`FindSorafsModerationStatus` | 读取内容审核策略和计数器。 | 任何账户 |
| `FindSorafsModerationAppeal`、`FindSorafsModerationCase` | 读取一项申诉或一个案件。 | 任何账户 |
| `FindSorafsModerationCommit`、`FindSorafsModerationReveal` | 读取陪审员的承诺或揭示。 | 任何账户 |
| `FindSorafsModerationChallenge`、`FindSorafsModerationOutcome` | 读取一项质疑或一个结果。 | 任何账户 |
| `FindSorafsModerationNoShow`、`FindSorafsModerationEvents` | 读取缺席处罚和事件。 | 任何账户 |
| `FindSorafsModerationJurorEligibility` | 读取陪审员的资格。 | 该陪审员，或 `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | 读取完整的内容审核快照。 | `CanManageSorafsModeration` |

## 过滤与分页 {#filtering-and-pagination}

使用集合 SDK 构建器或 CLI `list` 命令来筛选、排序、选择字段并跟随列表游标。已签名的可迭代查询返回完整条目：其选择器只有一种不含数据的布局，并且从不进行投影。JSON 编写封装会拒绝未知参数，包括 `ids_projection`、`lane_id` 和 `dsid`。存储游标仅存在于处理首个请求的 Torii 进程中，因此请将每个续接请求发送到同一实例，直到不再返回游标；重启或故障转移之后，请重新开始查询。

| 参数 | 含义 |
| --- | --- |
| `limit`、`offset` | 总共返回的行数，以及开头跳过的行数。 |
| `fetch_size` | 一个批次返回的行数。默认值为 100，最大值为 10,000。 |
| `sort_by_metadata_key`、`order` | 按元数据键对行进行升序或降序排序。 |

如果还有剩余的行，响应会包含游标。将游标发送到同一个 Torii 端点，并由同一个账户签名，即可读取下一个批次。
