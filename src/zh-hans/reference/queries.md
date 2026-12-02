---
translation_locale: zh-hans
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# 查询 {#queries}

Iroha 查询可以读取账本状态而不对其进行更改。当前数据模型公开两种主要查询形式：

- **单项查询**：返回一个对象或一个值
- **可迭代查询**：返回由完整条目组成的批次

请使用 SDK 的强类型构建器或 CLI，不要手动构造查询封装。以下名称是 `iroha_data_model::query` 当前公开的查询类型。

对于应用中的列表，请使用 [Torii 集合查询](/zh-hans/cookbook/query-ledger-state.md)，它们提供筛选、排序、字段选择、聚合和游标分页。已签名的 `POST /v1/query` 接受单项查询以及十种可迭代查询的起始请求。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1` 和 `FindAssetEscrowsByAssetDefinitionV1` 要求使用临时游标模式，该模式只返回第一批结果，不提供续接。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1` 和 `FindAssetFiLinkV1` 还接受存储游标。这十种查询都要求使用全匹配谓词、有界计数和零偏移量，且不按元数据排序。对于其他任何可迭代查询形式，Torii 都会以 HTTP 400 `query_validation_failed` 拒绝，并返回一条以 `signed_query_shape_not_admitted` 开头的消息，其中会指明该查询并列出集合端点。下方目录还涵盖链上执行所使用的查询；某个查询出现在此处，并不意味着已签名的 `/v1/query` 接受它。

## 运行时与配置 {#runtime-and-configuration}

| 查询 | 用途 |
| --- | --- |
| `FindAbiVersion` | 返回执行器 ABI 版本。 |
| `FindExecutorDataModel` | 返回执行器的数据模型描述。 |
| `FindParameters` | 返回链上执行器配置参数。 |

## 账户与权限 {#accounts-and-permissions}

| 查询 | 用途 |
| --- | --- |
| `FindAccountById` | 按规范且不含域的账户 ID 查找一个账户。 |
| `FindAccountByAlias` | 将账户别名解析为账户。 |
| `FindAccounts` | 列出已注册账户。 |
| `FindAccountIds` | 列出已注册账户 IDs。 |
| `FindAccountsWithAsset` | 列出持有指定资产定义的账户。 |
| `FindAliasesByAccountId` | 列出绑定到某账户的别名。 |
| `FindAccountRecoveryPolicyByAlias` | 查找某个别名的恢复策略。 |
| `FindAccountRecoveryRequestByAlias` | 查找某个别名的恢复请求。 |
| `FindRoles` | 列出角色。 |
| `FindRoleIds` | 列出角色 IDs。 |
| `FindRolesByAccountId` | 列出授予某账户的角色。 |
| `FindPermissionsByAccountId` | 列出授予某账户的权限。 |

## 域与对等节点 {#domains-and-peers}

| 查询 | 用途 |
| --- | --- |
| `FindDomainById` | 按 `DomainId` 查找一个域。 |
| `FindDomains` | 列出已注册域。 |
| `FindDomainsByAccountId` | 列出某账户拥有的域。 |
| `FindDomainEndorsements` | 列出域背书记录。 |
| `FindDomainEndorsementPolicy` | 返回域背书策略。 |
| `FindDomainCommittee` | 返回域委员会。 |
| `FindPeers` | 列出账本已知的可信对等节点。 |

## 资产、NFTs 与 RWAs {#assets-nfts-and-rwas}

| 查询 | 用途 |
| --- | --- |
| `FindAssets` | 列出资产余额。 |
| `FindAssetDefinitions` | 列出资产定义。 |
| `FindAssetsByAccountId` | 列出某账户持有的资产。 |
| `FindAssetById` | 按 `AssetId` 查找一个资产余额。 |
| `FindAssetDefinitionById` | 按 ID 查找一个资产定义。 |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | 列出某个资产定义的 UID 策略，可按 UID 筛选。只有该资产定义的所有者可以读取这些策略。 |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | 向资产定义的所有者显示是否已对所有持有者启用强制 UID 登记。 |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | 读取金融机构的资格、该机构对不透明引用提供的证明，以及钱包当前的关联。 |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | 按资产定义、资产实例、来源钱包、执行调用的哈希值以及转账在执行记录中的索引，查找不可变更的转账回执。 |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | 指定预期的资产实例及 UID，读取与特定关联审批或转账有关的金融机构当前上下文。 |
| `FindNfts` | 列出 NFTs。 |
| `FindNftsByAccountId` | 列出某账户拥有的 NFTs。 |
| `FindRwas` | 列出已注册的现实世界资产批次。 |

## 托管与证明记录 {#escrow-and-proof-records}

托管查询用于检查[原生资产托管 ISIs](/zh-hans/blockchain/escrow.md)创建的记录，包括市场托管、通用资产锁定和条件托管。

| 查询 | 用途 |
| --- | --- |
| `FindAssetEscrows` | 列出资产托管记录。 |
| `FindAssetEscrowById` | 按 ID 查找一个资产托管记录。 |
| `FindAssetEscrowsBySeller` | 按卖方列出资产托管记录。 |
| `FindAssetEscrowsByBuyer` | 按买方列出资产托管记录。 |
| `FindAssetEscrowsByStatus` | 按状态列出资产托管记录。 |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | 读取单个资产实例已初始化的托管范围及其所有记录，即使记录数为零也可以读取。 |
| `FindProofRecordById` | 按 ID 查找一个证明记录。 |
| `FindProofRecords` | 列出证明记录。 |
| `FindProofRecordsByBackend` | 列出某证明后端的证明记录。 |
| `FindProofRecordsByStatus` | 按状态列出证明记录。 |

## SORA Nexus、数据可用性与包 {#nexus-data-availability-and-packages}

| 查询 | 用途 |
| --- | --- |
| `FindRepoAgreements` | 列出存储在链上的回购和逆回购协议。 |
| `FindTwitterBindingByHash` | 按哈希解析 Twitter 绑定。 |
| `FindDaPinIntentByTicket` | 按票据查找数据可用性固定意图。 |
| `FindDaPinIntentByManifest` | 按清单引用查找固定意图。 |
| `FindDaPinIntentByAlias` | 按别名查找固定意图。 |
| `FindDaPinIntentByLaneEpochSequence` | 按通道、纪元和序号查找固定意图。 |
| `FindSorafsProviderOwner` | 解析 SoraFS 提供商的所有者。 |
| `FindDataspaceNameOwnerById` | 解析数据空间别名当前有效的 SNS 所有者。 |
|`FindMusubiExactPackageV1`|阅读一个精确的包装记录及其当前修订.|
|`FindMusubiExactReleaseV1`|阅读一个准确的释放快照.|
|`FindMusubiProviderBundleAttestationV1`|阅读一个供应商的档案包证书.|
|`FindMusubiResolverIndexV1`|页面已完成的解决器索引.|
|`FindMusubiVersionsV1`|页面为一个包完成版本. |
|`FindMusubiMaintainersV1`|页面接受了维护人员和等待的邀请.|
|`FindMusubiArchiveLocationsV1`|页面最终确定了一个档案的 SoraFS 位置.|
|`FindMusubiArchiveRetentionV1`|页面档案存储记录.|
|`FindMusubiAliasV1`|阅读当前目标和全球名的修改.|
|`FindMusubiAliasHistoryV1`|页面是全球名的不可改变的重定目标历史.|
|`FindMusubiOrderedPrefixV1`|在一个顺序结构前下列页面包. |

## 触发器、合约、交易与区块 {#triggers-contracts-transactions-and-blocks}

| 查询 | 用途 |
| --- | --- |
| `FindActiveTriggerIds` | 列出活动触发器 IDs。 |
| `FindTriggers` | 列出触发器。 |
| `FindTriggerById` | 按 ID 查找一个触发器。 |
| `FindContractManifestByArtifactId` | 按数据空间工件 ID 查找智能合约清单。 |
| `FindTransactions` | 列出已完成共识提交的交易。 |
| `FindBlocks` | 列出区块。 |
| `FindBlockHeaders` | 列出区块头。 |

## 筛选与分页 {#filtering-and-pagination}

使用集合 SDK 构建器或 CLI `list` 命令来筛选、排序、选择字段并跟随列表游标。已签名的可迭代查询返回完整条目：其选择器只有一种不含数据的布局，并且从不进行投影。JSON 编写封装会拒绝未知参数，包括 `ids_projection`、`lane_id` 和 `dsid`。存储游标仅存在于处理首个请求的 Torii 进程中，因此请将每个续接请求发送到同一实例，直到不再返回游标；重启或故障转移之后，请重新开始查询。
