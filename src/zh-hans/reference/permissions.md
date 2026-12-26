---
translation_locale: zh-hans
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 权限令牌 {#permission-tokens}

权限令牌指定账户可以执行的一项操作，通常还指定该操作所适用的确切对象。本页列出执行器数据模型中的每种令牌类型、各自所需的载荷，以及可以授予它的账户。有关角色和权限的概念指南，参见[权限](/zh-hans/blockchain/permissions.md)。

权限检查由执行器强制执行。本页的规则描述的是默认执行器。安装了自有执行器的网络可以应用不同的规则。

## 令牌格式 {#token-format}

令牌是包含 `name` 和 `payload` 的 JSON 对象。载荷指定令牌所适用的对象：

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

没有字段的令牌，其载荷为 `null`：

```json
{ "name": "CanSetParameters", "payload": null }
```

在下面的表格中，载荷列中的短横线表示 `null`。令牌名称和载荷必须完全匹配。如果授予时使用未知名称，网络会拒绝。

## 默认令牌 {#default-tokens}

### 对等节点、参数、角色与执行器 {#peers-parameters-roles-and-executor}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanManagePeers` | — | 注册或注销对等节点。 |
| `CanSetParameters` | — | 设置链上配置参数。 |
| `CanSetHijiriParameters` | — | 更新 Hijiri 费用策略和账户风险记录。没有任何费用计算使用这些记录。 |
| `CanManageRoles` | — | 注册、注销、授予或撤销角色。 |
| `CanUpgradeExecutor` | — | 升级运行时执行器。 |

### 域 {#domains}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanRegisterDomain` | — | 注册域。 |
| `CanUnregisterDomain` | `domain` | 注销域。 |
| `CanModifyDomainMetadata` | `domain` | 修改域元数据。 |

### 账户与别名 {#accounts-and-aliases}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | 在域内注册账户。 |
| `CanUnregisterAccount` | `account` | 注销账户。 |
| `CanModifyAccountMetadata` | `account` | 修改账户元数据。 |
| `CanReplaceAccountController` | `account` | 替换账户的控制器。 |
| `CanManageAccountAlias` | `scope` | 注册、绑定或更新某个作用域中的账户别名。 |
| `CanResolveAccountAlias` | `scope` | 解析某个作用域中的账户别名。 |
| `CanDelegateAccountAliasResolution` | `scope` | 授予或撤销某个作用域中的别名解析权限。 |

`scope` 选择一个别名、一个域，或一个数据空间根级别的别名。这三种类型相互独立：拥有某个域的访问权限，并不意味着拥有其所属数据空间的访问权限。

### 资产 {#assets}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | 注销资产定义。 |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | 修改资产定义的元数据。 |
| `CanManageAssetDefinitionAlias` | `scope` | 注册、绑定、清除或替换某个作用域中的资产定义别名。 |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | 管理资产定义的机密策略和验证器角色。 |
| `CanManageKagemushaWallet` | `asset_definition` | 将签名者的账户注册为 KAGEMUSHA 方案的储备账户。 |
| `CanMintAssetWithDefinition` | `asset_definition` | 铸造特定资产定义的资产。 |
| `CanMintAssetToAccount` | `asset_definition`、`account` | 将一种资产定义的资产铸造到一个确切的账户。 |
| `CanBurnAssetWithDefinition` | `asset_definition` | 销毁特定资产定义的资产。 |
| `CanBurnAsset` | `asset` | 销毁特定的资产余额。 |
| `CanTransferAssetWithDefinition` | `asset_definition` | 转移特定资产定义的资产。 |
| `CanTransferAsset` | `asset` | 转移特定的资产余额。 |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | 修改特定资产定义的余额的元数据。 |
| `CanModifyAssetMetadata` | `asset` | 修改特定资产余额的元数据。 |
| `CanSetAssetTransferAvailability` | `account`、`asset_definition` | 启用或禁用某个账户中某种资产的转入和转出。 |
| `CanSetAssetTransferDailyLimit` | `asset_definition`、`account_domain`、`account_dataspace` | 为在该域和数据空间中拥有别名的账户设置每日转移限额。 |
| `CanSetAssetHoldingLimit` | `account`、`asset_definition` | 设置单个账户可以持有的最大余额。 |

有关最后三种令牌，参见[资产转移控制](/zh-hans/blockchain/financial-instruments.md#asset-transfer-controls)。

### NFT {#nfts}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | 在域中注册 NFT。 |
| `CanUnregisterNft` | `nft` | 注销 NFT。 |
| `CanTransferNft` | `nft` | 转移 NFT。 |
| `CanModifyNftMetadata` | `nft` | 修改 NFT 元数据。 |

### 托管与结算 {#escrow-and-settlement}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | 裁决存在争议的资产托管。 |
| `CanExecuteSettlement` | `debited_asset`、`settlement_id`、`intent_hash` | 为一次确切的结算扣减一个余额。 |
| `CanPrepareAmx` | `approval` | 为跨数据空间的转移准备一次确切的扣减。 |
| `CanManageFxCorridors` | — | 委托 FX 兑换走廊的治理。 |
| `CanSetFxCorridorPolicy` | `policy_id` | 发布某个 FX 兑换走廊策略的下一个修订版本。 |

### 触发器 {#triggers}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | 注册以另一个账户的身份运行的触发器。 |
| `CanRegisterGlobalDataTrigger` | `authority` | 注册数据触发器，用于监视不归其授权账户所有的对象。 |
| `CanExecuteTrigger` | `trigger` | 执行触发器。 |
| `CanUnregisterTrigger` | `trigger` | 注销触发器。 |
| `CanModifyTrigger` | `trigger` | 更改触发器的剩余重复次数。 |
| `CanModifyTriggerMetadata` | `trigger` | 修改触发器元数据。 |

### 智能合约 {#smart-contracts}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | 移除未使用的合约字节码，并委托生命周期钩子。 |
| `CanGrantSmartContractCodeManagement` | — | 授予或撤销 `CanManageSmartContractCode`。 |
| `CanUseContractPermission` | `contract`、`permission` | 使用某个已部署合约声明的权限。 |
| `CanInvokeContractEntrypoint` | `contract`、`entrypoint` | 运行某个已部署合约的一个生命周期钩子。 |

注册合约代码不需要令牌。任何已注册账户都可以注册经过验证的构件并支付费用。

### 读取账本数据 {#reading-ledger-data}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | 读取全部账本状态，包括账户列表、余额、交易和区块。 |
| `CanReadAccountData` | `account` | 读取某个账户的私密数据。 |
| `CanReadRestrictedDataspace` | `dataspace` | 读取某个数据空间的非公开数据。 |
| `CanReadCertifiedOriginals` | — | 读取经过认证的资源名称和授权账户原始记录的完整内容。 |
| `CanReadStateRow` | `table`、`key_hex` | 读取全局状态中的一个确切行。 |
| `CanReadStateScope` | `scope` | 读取某个受治理作用域中的状态行。 |

[查询](/zh-hans/reference/queries.md#who-can-run-a-query)列出了哪些查询需要这些令牌。

### 治理 {#governance}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | 提议部署合约。 |
| `CanProposeRuntimeChangeSet` | — | 提议由议会安排或取消运行时变更集。 |
| `CanProposeSccpRouteGovernance` | — | 向议会提交 SCCP 治理提案。 |
| `CanSubmitGovernanceBallot` | `referendum_id` | 在公投中提交选票。 |
| `CanEnactGovernance` | — | 实施已批准的公投。 |
| `CanManageParliament` | — | 管理议会参数和成员资格。 |
| `CanSlashGovernanceLock` | `referendum_id` | 罚没某次公投中锁定的治理押金。 |
| `CanRestituteGovernanceLock` | `referendum_id` | 在申诉后退还被罚没的治理押金。 |
| `CanManageVerifyingKeys` | — | 注册和轮换验证密钥。 |
| `CanManageConsensusKeys` | — | 管理共识密钥和背书委员会。 |
| `CanManageConfidentialParams` | — | 发布机密参数并更改其生命周期状态。 |
| `CanPublishContentBundle` | — | 在创世区块之后发布内容包。 |

### 数据空间与费用赞助方 {#dataspaces-and-fee-sponsors}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | 发布某个数据空间的能力清单。 |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`、`uaid` | 发布、替换、撤销某个通用账户的清单，或使其过期。 |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`、`domain` | 管理在某个域中拥有别名的账户的清单。 |
| `CanManageFeeSponsorProgram` | `sponsor` | 管理某个赞助方的费用赞助计划。 |
| `CanEnrollFeeSponsorProgram` | `program_id` | 登记或移除某个赞助计划的受益方。 |

### Soracloud {#soracloud}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanManageSoracloud` | — | 管理 Soracloud 服务。 |
| `CanGovernSoracloudFhe` | — | 治理 Soracloud 加密计算策略。 |

### SoraFS {#sorafs}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | 绑定或更新清单别名。 |
| `CanDeclareSorafsCapacity` | — | 为提供方声明存储容量。 |
| `CanSubmitSorafsTelemetry` | — | 为提供方提交容量遥测数据。 |
| `CanFileSorafsCapacityDispute` | — | 提出容量争议。 |
| `CanResolveSorafsCapacityDispute` | — | 记录容量争议的最终结果。 |
| `CanIssueSorafsReplicationOrder` | — | 签发复制订单。 |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | 完成某个提供方的复制工作。 |
| `CanSetSorafsPricing` | — | 设置价格表。 |
| `CanSetSorafsReservePolicy` | — | 治理准备金和租金账本。 |
| `CanUpsertSorafsProviderCredit` | — | 创建或更新提供方信用额度记录。 |
| `CanOperateSorafsRepair` | `provider_id` | 处理某个提供方的修复工单。 |
| `CanManageSorafsModeration` | — | 配置、开启、裁决和最终完成内容审核投票。 |
| `CanManageSorafsPopRegistry` | — | 激活或轮换 PoP 签发者策略。 |
| `CanOperateSorafsPopIssuer` | — | 发布 PoP 凭据和吊销状态。 |
| `CanManageSorafsProofOutcomePolicy` | — | 激活或轮换存储证明的验证密钥。 |
| `CanRecordSorafsProofOutcome` | `provider_id` | 记录某个提供方的证明结果。 |
| `CanManageSorafsReputationJournalPolicy` | — | 激活或轮换信誉记录者策略。 |
| `CanRecordSorafsReputationJournal` | — | 提交信誉条目。 |
| `CanManageSorafsStreamTokenGateway` | — | 治理流令牌网关的策略和运营方。 |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | 运营某个流令牌网关。 |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | 以观察者身份检查某个流令牌网关。 |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | 配置、登记或撤销流令牌保管。 |
| `CanOperateSorafsStreamToken` | `provider_id` | 预留、完成流令牌操作，或使其过期。 |
| `CanCheckSorafsStreamToken` | `provider_id` | 以观察者身份检查流令牌操作。 |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | 配置、登记或撤销最终晋级保管。 |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | 预留、完成最终晋级操作，或使其过期。 |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | 以观察者身份检查最终晋级签名。 |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | 配置、登记或撤销交易账户保管。 |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | 以观察者身份检查交易账户保管。 |
| `CanManageSorafsTopologyCustody` | `deployment_id` | 配置、登记或撤销拓扑签名者保管。 |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | 预留、完成拓扑批准，或使其过期。 |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | 以观察者身份检查拓扑批准。 |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | 配置、登记或撤销发布清单保管。 |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | 预留、完成发布清单操作，或使其过期。 |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | 以观察者身份检查发布清单的授权账户。 |

### SoraNet 与预言机 {#soranet-and-oracles}

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | 选择可以签发 VPN 报价的账户。 |
| `CanIssueSoranetVpnQuote` | — | 签发已签名的 VPN 租约报价。 |
| `CanIngestSoranetPrivacy` | — | 提交 SoraNet 隐私事件或份额。 |
| `CanRegisterOracleFeed` | — | 注册预言机数据源。 |
| `CanProposeOracleChange` | — | 提议更改预言机数据源。 |
| `CanVoteOracleChangeStage` | `stage` | 在预言机更改的某个阶段投票。 |
| `CanRollbackOracleChange` | — | 回滚预言机更改。 |
| `CanResolveOracleDispute` | — | 裁决预言机争议。 |
| `CanManageTwitterBindings` | — | 记录或撤销 Twitter 绑定。 |

### NEVO DPN {#nevo-dpn}

以下令牌赋予账户在 NEVO DPN 合约中的角色。

| 权限令牌 | 载荷 | 操作 |
| --- | --- | --- |
| `DpnAdmin` | — | 管理合约以及其他 DPN 令牌。 |
| `DpnUser` | — | 以应用用户身份参与。 |
| `DpnInori` | — | 运行 Inori 工作流。 |
| `DpnSettlement` | — | 签署结算。 |
| `DpnEprGuard` | — | 充当 EPR 来源守卫。 |
| `CanGrantDpnUserForAccountDomain` | `domain` | 向在某个域中拥有别名的账户授予 `DpnUser`。 |

## 谁可以授予令牌 {#who-can-grant-a-token}

创世区块之后，有两类账户可以授予或撤销令牌：

- **令牌所指定对象的所有者。** 例如，资产定义的所有者可以授予 `CanMintAssetWithDefinition`，资产持有者可以授予 `CanTransferAsset`，域所有者可以授予 `CanRegisterNft`。
- **已经持有完全相同令牌的账户。** 它可以将该令牌授予其他账户。

以下令牌的持有者不能将其授予其他账户。只有表中所示的账户可以授予或撤销它们：

| 权限令牌 | 授予方 |
| --- | --- |
| `CanReadAccountData` | 令牌所指定的账户。 |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` 的持有者。 |
| `CanResolveAccountAlias` | 别名作用域的所有者，或该作用域的 `CanDelegateAccountAliasResolution` 持有者。 |
| 针对一个确切别名的 `CanManageAssetDefinitionAlias` | 别名作用域的所有者。 |
| `CanExecuteSettlement`、`CanPrepareAmx` | 被扣减余额的所有者。 |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` 的持有者。 |
| `CanManageFeeSponsorProgram` | 赞助方账户。 |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` 的持有者。 |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` 的持有者。 |
| `CanGrantDpnUserForAccountDomain` 和 `Dpn` 令牌 | 直接持有 `DpnAdmin` 的账户。 |

某些权力较大的令牌只能在创世区块中授予或撤销。在启动网络之前规划好它们的持有者：

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## 需要激活的令牌 {#tokens-that-need-activation}

在治理机制激活使用以下令牌的功能之前，默认执行器不接受这些令牌：

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` 由议会授予一个确切的账户。角色不能包含它。

## 所有权 {#ownership}

与所有者相关的权限令牌必须引用当前数据模型所使用的规范对象 ID。例如，账户权限引用不含域的规范账户 ID，域权限引用 `domain.dataspace` 形式的域 ID，资产权限引用规范的资产定义 ID 或资产 ID。

如果交易因授权错误而失败，对两方面进行验证：

- 对交易签名的账户是预期的规范账户
- 权限令牌或角色是针对指令中使用的确切对象 ID 授予的
