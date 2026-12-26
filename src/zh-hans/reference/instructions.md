---
translation_locale: zh-hans
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# Iroha 特殊指令 {#iroha-special-instructions}

Iroha 特殊指令（ISI）是更改账本状态的带类型的命令。本页列出数据模型内置的每条指令，便于你查找在 SDK 中使用的确切名称。示例和指导参见[指令](/zh-hans/blockchain/instructions.md)。

## 可用性 {#availability}

数据模型中包含某条指令，并不表示每个网络都能使用它。下面的表格使用以下值，表示指令在默认执行器下的可用性：

| 可用性 | 含义 |
| --- | --- |
| 默认 | 任何网络都接受该指令，但须满足[权限](/zh-hans/reference/permissions.md)要求。 |
| 创世区块 | 网络仅在创世区块中接受该指令。 |
| 需激活 | 在受治理的变更集激活相应功能之前，网络拒绝该指令。 |
| 需执行器支持 | 默认执行器拒绝该指令。网络必须安装允许该指令的执行器。 |
| 关闭 | 数据模型可以解码该指令，但任何网络都不能运行它。 |

## 核心指令 {#core-instructions}

`RegisterBox` 等 Box 类型将针对多种对象类型的同一操作归为一组。以下所有指令默认可用。

| 指令 | 变体 |
| --- | --- |
| [`RegisterBox`](/zh-hans/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/zh-hans/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/zh-hans/blockchain/instructions.md#mint-burn) | `Asset` 数量、`TriggerRepetitions` |
| [`BurnBox`](/zh-hans/blockchain/instructions.md#mint-burn) | `Asset` 数量、`TriggerRepetitions` |
| [`TransferBox`](/zh-hans/blockchain/instructions.md#transfer) | `Domain`、`AssetDefinition`、`Asset` 数量、`Nft` |
| [`TransferAssetBatch`](/zh-hans/blockchain/instructions.md#transfer) | 在一条指令中进行多笔资产转移 |
| [`SetKeyValueBox`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`、`Account`、`AssetDefinition`、`Nft`、`Trigger` 元数据 |
| [`RemoveKeyValueBox`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`、`Account`、`AssetDefinition`、`Nft`、`Trigger` 元数据 |
| `SetAssetKeyValue`、`RemoveAssetKeyValue` | 单个资产余额的元数据 |
| [`GrantBox`](/zh-hans/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/zh-hans/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/zh-hans/blockchain/instructions.md#setparameter) | 链参数更新 |
| [`ExecuteTrigger`](/zh-hans/blockchain/instructions.md#executetrigger) | 触发器执行 |
| [`Upgrade`](/zh-hans/blockchain/instructions.md#other-instructions) | 执行器升级 |
| [`Log`](/zh-hans/blockchain/instructions.md#other-instructions) | 执行器日志条目 |
| [`CustomInstruction`](/zh-hans/blockchain/instructions.md#other-instructions) | 由执行器定义的 JSON 载荷。默认执行器只接受多签载荷。 |
| `Keepalive` | 请求生成一个区块，以应用已到期的治理或跨链桥工作 |

通用的 `Register<Domain>` 载荷保留给创世区块使用。创世区块之后，使用 `EnsureAlias` 创建域。

注册表中还会出现 `InvalidInstruction`。它是一个占位符，代表节点无法解码的指令。切勿提交它。

## 账户与别名 {#accounts-and-aliases}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `EnsureAlias` | 创建或修复域、数据空间别名或账户别名。 | 默认 |
| `RenewAliasLease`、`ConfigureAliasAutoRenew` | 手动或自动续订别名租约。 | 默认 |
| `RebindAccountAlias`、`CompareAndSetPrimaryAccountAlias` | 将别名指向另一个账户，或选择账户的主别名。 | 默认 |
| `SetAssetDefinitionAlias`、`SetContractAlias` | 将别名绑定到资产定义或合约。 | 默认 |
| `AddSignatory`、`RemoveSignatory`、`SetAccountQuorum` | 更改多签账户的成员或法定人数。 | 默认 |
| `ReplaceAccountController` | 替换控制账户的密钥或多签策略。 | 默认 |
| `SetAccountRecoveryPolicy`、`ClearAccountRecoveryPolicy` | 选择可以恢复账户的监护人。 | 默认 |
| `ProposeAccountRecovery`、`ApproveAccountRecovery`、`CancelAccountRecovery`、`FinalizeAccountRecovery` | 执行一次账户恢复。 | 默认 |
| `SetAccountSigningKeyV1` | 安装或吊销链下签名密钥。 | 需激活 |
| `RegisterIdentifierPolicy`、`ActivateIdentifierPolicy`、`ClaimIdentifier`、`RevokeIdentifier` | 管理指向账户的私密标识符，例如电子邮件地址。 | 默认 |

参见[账户](/zh-hans/blockchain/accounts.md)和[域](/zh-hans/blockchain/domains.md)。

## 资产 {#assets}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | 注册由数据空间直接拥有的资产定义。 | 默认 |
| `SetAssetTransferAvailability` | 启用或禁用某个账户的转入和转出。 | 默认 |
| `SetAssetTransferBlacklist` | 阻止或允许某个账户的转出。 | 默认 |
| `SetAssetTransferControl` | 设置每日、每周和每月的转出限额。 | 默认 |
| `SetAssetHoldingLimit` | 设置单个账户可以持有的最大余额。 | 默认 |
| `ActivateRetailDailyLimitV1`、`BindRetailIdentityV1`、`RetailMonetaryMovementV1` | 发行每人每日共用一个限额的资产。 | 默认 |
| `SetAssetUidPolicyV1`、`SetAssetUidPolicyReaderV1` | 对同一个人的所有账户应用同一策略。 | 默认 |
| `ActivateAssetUidEnrollmentV1`、`SetAssetUidSystemAccountV1` | 要求对资产的每个持有者进行分类。 | 默认 |
| `SetAssetFiV1`、`SetAssetFiLinkAttestationV1`、`SetAssetFiLinkV1`、`TransferToLinkedFiV1` | 将钱包关联到金融机构，并将资金转移到所关联的机构。 | 默认 |
| `AssertAssetFiContextV1`、`AssertAssetFiTransferReceiptV1` | 如果机构记录不匹配，则使交易失败。 | 默认 |
| `InitializeAssetEscrowReadScopeV1` | 对资产进行准备，使其所有者可以列出该资产的所有托管。 | 默认 |

参见[资产](/zh-hans/blockchain/assets.md)和[金融工具](/zh-hans/blockchain/financial-instruments.md)。

## 托管 {#escrow}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| [原生资产托管](/zh-hans/blockchain/escrow.md) | `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow`、`OpenEscrowDispute`、`ResolveEscrowDispute` | 默认 |
| [通用资产锁定](/zh-hans/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`、`DrawdownAssetLock`、`CancelAssetLock`、`ExpireAssetLock` | 默认 |
| [条件托管](/zh-hans/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`、`AttestEscrowCondition`、`ExpireConditionalEscrow` | 默认 |
| [由合约控制的锁定](/zh-hans/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`、`DrawdownControlledAssetLockV1`、`CancelControlledAssetLockV1`、`ExpireControlledAssetLockV1` | 默认，从合约中调用 |

## 金融工具 {#financial-instruments}

[金融工具](/zh-hans/blockchain/financial-instruments.md)介绍了每个指令族。

| 指令 | 变体 | 可用性 |
| --- | --- | --- |
| `BondInstructionBox` | `Register`、`RecordCashflow`、`FundCashflow`、`ClaimCashflow`、`CloseCashflow`、`Call`、`DeclareDefault`、`ReplacePayingAgent`、`RetireTreasuryUnits` | 默认 |
| `RepoInstructionBox` | `Initiate`、`Reverse`、`MarginCall` | 默认 |
| `SettlementInstructionBox` | `Dvp`、`Pvp`、`Atomic`、`SetFxCorridorPolicy`、`FundFxCorridorEscrow`、`RefundFxCorridorEscrow`、`SettleFxCorridor` | 默认 |
| [`RwaInstructionBox`](/zh-hans/blockchain/rwas.md) | `Register`、`Transfer`、`Merge`、`Redeem`、`Freeze`、`Unfreeze`、`Hold`、`Release`、`ForceTransfer`、`SetControls`、`SetKeyValue`、`RemoveKeyValue` | 需执行器支持 |
| `OfferNftV1`、`BuyNftV1`、`CancelNftOfferV1` | — | 需执行器支持 |
| `DeFiInstructionBox` | `SubmitIntent`、`SettleIntent`、`RegisterVault`、`VaultRequest`、`RegisterOperator`、`OperatorHeartbeat`、`ConfigureAmmHook`、`HookExecution`、`RegisterMarginMarket`、`UpdateMarginAccount`、`RegisterRwaMarket`、`ReportRwaNav` | 需执行器支持 |

## 智能合约 {#smart-contracts}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterSmartContractBytes`、`RegisterSmartContractCode` | 先存储合约字节码，再存储其清单。 | 默认 |
| `UploadSmartContractCodeChunk`、`FinalizeSmartContractCodeUpload`、`CancelSmartContractCodeUpload` | 分块上传大型字节码。 | 默认 |
| `RemoveSmartContractBytes` | 移除未使用的字节码。 | 默认 |
| `CommitContractDeployment` | 将已存储的代码部署到新的或现有的合约地址。 | 默认 |
| `ActivateContractInstance`、`DeactivateContractInstance` | 将代码绑定到合约地址，或将其暂停。 | 默认 |
| `OfferContractOwnership`、`AcceptContractOwnership`、`CancelContractOwnershipOffer` | 将合约移交给另一个所有者。 | 默认 |
| `SetContractParliamentDelegation` | 允许议会升级或暂停合约，或取消该许可。 | 默认 |
| `RegisterCurrentBindingTriggerV1`、`ProposeCurrentBindingMultisigV1` | 注册触发器或多签提案，使其使用运行时处于激活状态的代码。 | 需激活 |
| `RegisterSmartContractCodeC10V1`、`RegisterTriggerC10V1` | 为 C10 运行时服务注册代码和触发器。 | 需激活 |

参见[智能合约](/zh-hans/blockchain/smart-contracts.md)。

## 隐私结算与兑换 {#private-settlement-and-swaps}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| [原子隐私结算](/zh-hans/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`、`RotatePrivateSettlementPoolPolicyV1`、`RegisterAtomicPrivateSettlementPrepareV1`、`FinalizeAtomicPrivateSettlementV1`、`AbortAtomicPrivateSettlementV1` | 默认，但节点功能处于关闭状态 |
| 填充结算池 | `ActivatePaddedPrivateSettlementPoolV1`、`RotatePaddedPrivateSettlementPoolPolicyV1` | 需激活 |
| 隐私兑换 | `RegisterPrivateSwapPoolV1`、`UpdatePrivateSwapPoolV1`、`RegisterPricedSettlementPrepareV1`、`RecordPricedSettlementCommitV1`、`ReleaseExpiredPricedSettlementV1` | 需激活 |

## 隐私与零知识证明 {#privacy-and-zero-knowledge-proofs}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `VerifyProof`、`PruneProofs` | 验证证明并保留其记录，或移除旧记录。 | 默认 |
| `RegisterVerifyingKey`、`UpdateVerifyingKey` | 管理验证密钥。 | 创世区块 |
| `RegisterZkAsset`、`ScheduleConfidentialPolicyTransition`、`CancelConfidentialPolicyTransition` | 选择以机密方式持有资产的方法。 | 创世区块 |
| `CreateElection`、`SubmitBallot`、`FinalizeElection` | 举行零知识选举。 | 需执行器支持 |
| `PublishPedersenParams`、`SetPedersenParamsLifecycle`、`PublishPoseidonParams`、`SetPoseidonParamsLifecycle` | 管理机密参数。 | 需执行器支持 |
| `SubmitPrivacyProofV1`、`SubmitPrivacyZkX509CertificateV1` | 向隐私协议提交证明。 | 默认 |
| `PublishPrivacyRootV1`、`SchedulePrivacyConsensusPolicyUpdateV1`、`SchedulePrivacyProtocolLimitsUpdateV1` | 发布根，并安排策略或限制的更改。 | 默认 |
| `BootstrapPrivacyOrchardPoolV1`、`BootstrapPrivacyProofManagedPoolV1`、`BootstrapPrivacyPgcAccountsV1`、`BootstrapPrivacyZkAmsRegistryV1` | 创建隐私协议的初始状态。 | 默认 |
| `RegisterPrivacyZkAcePolicyV1`、`RotatePrivacyZkAcePolicyV1`、`RevokePrivacyZkAcePolicyV1` | 管理 zkACE 策略。 | 默认 |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`、`RotatePrivacyBootleLanternIssuerPolicyV1`、`RevokePrivacyBootleLanternIssuerPolicyV1` | 管理 Bootle–Lantern 签发者策略。 | 默认 |
| `RegisterPrivacyVegaIssuerV1`、`RotatePrivacyVegaIssuerV1`、`RevokePrivacyVegaIssuerV1` | 管理 Vega 签发者。 | 默认 |
| `RegisterPrivacyZkX509TrustAnchorV1`、`RotatePrivacyZkX509TrustAnchorV1`、`RevokePrivacyZkX509TrustAnchorV1` | 管理 zk-X.509 信任锚。 | 默认 |
| `RegisterPrivacyZkX509CertificatePolicyV1`、`RotatePrivacyZkX509CertificatePolicyV1`、`RevokePrivacyZkX509CertificatePolicyV1` | 管理 zk-X.509 证书策略。 | 默认 |
| `RegisterPrivacyZkX509CrlV1`、`RotatePrivacyZkX509CrlV1`、`RevokePrivacyZkX509CrlV1` | 管理 zk-X.509 吊销列表。 | 默认 |
| `BootstrapPrivacyIronwoodPoolV1`、`SubmitPrivacyIronwoodProofV1`、`SchedulePrivacyIronwoodLimitsUpdateV1` | 运行 Ironwood 池。 | 需激活 |
| `RegisterRamLfeProgramPolicy`、`ActivateRamLfeProgramPolicy`、`DeactivateRamLfeProgramPolicy` | 管理 [RAM-LFE](/zh-hans/blockchain/ram-lfe.md) 程序。 | 默认 |

参见[匿名交易](/zh-hans/blockchain/anonymous-transactions.md)。

## 对等节点、质押与费用 {#peers-staking-and-fees}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | 注册带有持有证明的委员会对等节点。 | 默认 |
| `RegisterConsensusKey`、`RotateConsensusKey`、`DisableConsensusKey`、`ApplyThresholdKeyLifecycleCertificateV1` | 管理共识密钥。 | 默认 |
| `RegisterPublicLaneCandidate`、`RegisterPublicLaneValidator`、`ActivatePublicLaneValidator`、`ExitPublicLaneValidator`、`RebindPublicLaneValidatorPeer` | 以验证节点身份加入、运行和离开公共通道。 | 默认 |
| `BondPublicLaneStake`、`SchedulePublicLaneUnbond`、`FinalizePublicLaneUnbond`、`ClaimPublicLaneRewards` | 质押、解除质押和领取奖励。 | 默认 |
| `SlashPublicLaneValidator` | 罚没验证节点的质押。 | 创世区块 |
| `CreateFeeSponsorProgram`、`StageFeeSponsorProgramRevision`、`ActivateFeeSponsorProgramRevision`、`PauseFeeSponsorProgram`、`BeginCloseFeeSponsorProgram`、`CloseFeeSponsorProgram` | 管理为其他账户支付费用的计划。 | 默认 |
| `EnrollFeeSponsorBeneficiary`、`UnenrollFeeSponsorBeneficiary`、`FundFeeSponsorProgram`、`WithdrawFeeSponsorProgram`、`RegisterVerifiedFeeSponsorVaultAllocation` | 管理赞助计划的受益方和资金。 | 默认 |

参见[质押](/zh-hans/blockchain/staking.md)和[私有数据空间费用赞助方](/zh-hans/get-started/private-dataspace-fee-sponsor.md)。

## 数据空间 {#dataspaces}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterPrivateDataspace`、`AnchorPrivateDataspace` | 注册私有数据空间并锚定其状态。 | 默认 |
| `PublishSpaceDirectoryManifest`、`RevokeSpaceDirectoryManifest`、`ExpireSpaceDirectoryManifest` | 管理能力清单。 | 默认 |
| `RegisterAmxDataspaceV1`、`RegisterAmxParticipantV1`、`BeginAmxV1`、`PrepareAmxV1`、`SettleAmxV1`、`ExpireAmxV1`、`RelayAmxPreparedV1`、`RelayAmxHandoffV1`、`RelayGlobalAmxHandoffV1` | 在一笔原子交易（AMX）中于数据空间之间移动资产。 | 默认 |
| `RegisterDomainCommittee`、`SetDomainEndorsementPolicy`、`SubmitDomainEndorsement` | 管理域背书。 | 需执行器支持 |

参见 [SORA Nexus 服务](/zh-hans/blockchain/sora-nexus-services.md)。

## 治理与运行时 {#governance-and-runtime}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `ProposeDeployContract`、`ProposeContractLifecycleGovernance`、`ProposeContractEmergencyHold` | 提议受保护的合约部署、生命周期更改或紧急冻结。 | 默认 |
| `ProposeGlobalDataTriggerPermissionGovernance` | 提议授予或撤销全局数据触发器权限。 | 默认 |
| `ProposeRuntimeUpgradeProposal` | 提议运行时变更集。 | 默认 |
| `ProposeEndorsedRuntimeUpgradeProposal` | 提议带有验证节点背书的运行时变更集。 | 需激活 |
| `ProposeSccpRouteGovernance`、`ProposeSorafsProviderGovernance`、`ProposeValidationFeePolicy`、`ProposeValidationFeePayoutLifecycle` | 提议 SCCP、SoraFS 提供方或验证费的更改。 | 默认 |
| `CreateParliamentGovernanceAttemptV1`、`SubmitParliamentLifecycleTransitionV1` | 启动议会审议流程并推动其进入下一步。 | 默认 |
| `CastZkBallot`、`CastPlainBallot`、`UpdatePlainConviction` | 在公投中投票。 | 默认 |
| `SlashGovernanceLock`、`RestituteGovernanceLock` | 罚没或退还治理押金。 | 默认 |
| `RegisterCitizen`、`UnregisterCitizen` | 加入或退出公民注册表。 | 默认 |
| `SubmitAgendaProposal` | 向议程理事会提交提案。 | 默认 |
| `CreateAnonymousRuntimeUpgradeAttemptV1`、`CreateAnonymousParliamentAttemptV1`、`SubmitAnonymousParliamentTransitionV1`、`RegisterParliamentCredentialV1` | 使用匿名选票进行议会投票。 | 需激活 |
| `AttestRuntimeSupportV1`、`ContainRuntimeV1` | 声明支持某个运行时变更，或限制有故障的运行时变更。 | 默认 |
| `RegisterRuntimeObligationV1`、`RegisterContractRuntimeObligationV1`、`CompleteRuntimeObligationV1` | 在运行时变更期间，保护用于完成未了结义务的步骤。 | 需激活 |
| `RatifyRuntimeAdoptionAnchorV1`、`RaiseRuntimeStartupFloorV1`、`RetireRuntimeDefinitionV1`、`StageRuntimeCarrierArtifactV1` | 维护网络的运行时历史。 | 需激活 |
| `AuthorizeChildRuntimeActionV1`、`AttestChildRuntimeSupportV1` | 管理子网络的运行时。 | 需激活 |
| `ScheduleParliamentCandidateActivationV1`、`ScheduleTairaParliamentBootstrapV1`、`ScheduleTairaTimeIronwoodV1`、`ScheduleTairaKeyedStateV1`、`ScheduleTairaReadScopeV1` | 安排一次特定的运行时激活。 | 需激活 |

参见[治理](/zh-hans/blockchain/governance.md)。

## 跨链桥 {#bridges}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `SubmitBridgeProof`、`RecordBridgeReceipt` | 提交跨链桥证明并记录其回执。 | 默认 |
| `InitializeSccpV1` | 设置 SORA 跨链协议（SCCP）。其他 SCCP 指令都依赖它。 | 创世区块 |
| `RecordSccpMessage`、`SubmitSccpInboundMessageV1`、`SettleSccpV1`、`SubmitSccpOutboundVoidV1` | 发送和结算 SCCP 消息。 | 默认 |
| `AdvanceSccpLightClientV1`、`ReportSccpLightClientEquivocationV1` | 更新 SCCP 轻客户端，或报告相互冲突的区块头。 | 默认 |
| `SubmitSccpForgeryEvidenceV1`、`ProveSccpForgedMintV1` | 报告伪造的 SCCP 消息。 | 默认 |
| `AcceptSccpPausePanelSeatV1`、`EndorseSccpFastPauseV1` | 快速暂停 SCCP 路由。 | 默认 |
| `FundSccpReconciliationV1`、`ProveSccpRotationV1` | 为路由对账提供资金，或证明密钥轮换。 | 需激活 |

## Soracloud {#soracloud}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `DeploySoracloudService`、`UpgradeSoracloudService`、`RollbackSoracloudService`、`AdvanceSoracloudRollout`、`DeploySoracloudAppInfra`、`UpgradeSoracloudAppInfra` | 部署和更新服务。 | 默认 |
| `SetSoracloudServiceConfig`、`DeleteSoracloudServiceConfig`、`SetSoracloudServiceSecret`、`DeleteSoracloudServiceSecret`、`MutateSoracloudState` | 管理服务的配置、机密信息和状态。 | 默认 |
| `RecordSoracloudRuntimeReceipt`、`ReportSoracloudServiceLeaseUsage` | 记录服务的执行和用量。 | 默认 |
| `AdvertiseSoracloudInrouHost`、`WithdrawSoracloudInrouHost`、`ReconcileSoracloudInrouPlacements`、`SetSoracloudInrouReplicaRuntimeState`、`ClearSoracloudInrouReplicaRuntimeState` | 管理 Inrou 主机和副本。 | 默认 |
| `DeploySoracloudAgentApartment`、`RenewSoracloudAgentLease`、`RestartSoracloudAgentApartment`、`RevokeSoracloudAgentPolicy`、`AllowSoracloudAgentAutonomyArtifact`、`RunSoracloudAgentAutonomy`、`RecordSoracloudAgentAutonomyExecution` | 运行智能体。 | 默认 |
| `RequestSoracloudAgentWalletSpend`、`ApproveSoracloudAgentWalletSpend`、`EnqueueSoracloudAgentMessage`、`AcknowledgeSoracloudAgentMessage` | 管理智能体的支出和消息。 | 默认 |
| `StartSoracloudTrainingJob`、`CheckpointSoracloudTrainingJob`、`RetrySoracloudTrainingJob` | 跟踪训练作业。 | 默认 |
| `RegisterSoracloudModelArtifact`、`RegisterSoracloudModelWeight`、`PromoteSoracloudModelWeight`、`RollbackSoracloudModelWeight`、`RegisterSoracloudUploadedModelBundle`、`FinalizeSoracloudUploadedModelBundle` | 管理模型和权重。 | 默认 |
| `JoinSoracloudHfSharedLease`、`LeaveSoracloudHfSharedLease`、`RenewSoracloudHfSharedLease` | 共享托管模型的租约。 | 默认 |
| `RegisterSoracloudFhePolicy`、`RotateSoracloudFhePolicy`、`RevokeSoracloudFhePolicy`、`RunSoracloudFheJob`、`RecordSoracloudDecryptionRequest` | 对加密数据进行计算。 | 默认 |
| `RecordSoracloudMailboxMessage`、`ApplySoracloudOrderedMailboxResult` | 有序邮箱。 | 关闭 |

## SoraFS {#sorafs}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterPinManifest`、`ApprovePinManifest`、`RetirePinManifest`、`BindManifestAlias`、`AssertSorafsPublicationV1` | 管理固定内容。 | 默认 |
| `InitializeSorafsProviderAdmissionV1`、`SetProviderIngestCompletionAuthority`、`RevokeProviderIngestCompletionAuthority` | 设置存储提供方。 | 默认 |
| `ProposeSorafsAuthorityGovernanceV1`、`CreateSorafsAuthorityParliamentAttemptV1` | 提议更改 SoraFS 授权账户。 | 需激活 |
| `RegisterCapacityDeclaration`、`RecordCapacityTelemetry`、`RegisterCapacityDispute`、`ResolveSorafsCapacityDispute` | 声明存储容量，并对其提出争议。 | 默认 |
| `IssueReplicationOrder`、`CompleteReplicationOrder`、`ReviseReplicationOrderAssignments`、`ExpireReplicationOrder` | 管理复制订单。 | 默认 |
| `SetPricingSchedule`、`UpsertProviderCredit` | 设置价格和提供方信用额度。 | 默认 |
| `SetSorafsOrderbookPolicy`、`SubmitSorafsOrderbookOrder`、`CancelSorafsOrderbookOrder`、`MatchSorafsOrderbook`、`MaintainSorafsOrderbook`、`RecordSorafsOrderbookSettlementReceipt` | 在订单簿中交易存储空间。 | 默认 |
| `SetSorafsReservePolicy`、`RegisterSorafsReserveAccount`、`RequestSorafsReserveMovement`、`DecideSorafsReserveMovement`、`ChargeSorafsReserveRent`、`AdvanceSorafsReserveLifecycle`、`DrawSorafsReserveCredit`、`RepaySorafsReserveCredit`、`SubmitSorafsReserveAppeal`、`DecideSorafsReserveAppeal` | 管理提供方准备金和租金。 | 默认 |
| `SubmitSorafsRepairTask`、`ApplySorafsRepairTaskAction`、`SubmitSorafsRepairAppeal` | 修复已存储的数据。 | 默认 |
| `ApplySorafsRepairV1` | 选择修复定义并启动 SoraFS 修复，每个网络仅执行一次。 | 需激活 |
| `SetSorafsProofOutcomeSignerPolicy`、`SubmitSorafsProofOutcome` | 记录存储证明的结果。 | 默认 |
| `SetSorafsPopIssuerPolicy`、`CommitSorafsPopCredentialBatch`、`PublishSorafsPopRevocationList` | 管理 PoP 凭据。 | 默认 |
| `SetSorafsReputationJournalAuthorityPolicy`、`AppendSorafsPorReputationJournalEntry`、`AppendSorafsStreamTokenReputationJournalEntry` | 记录提供方的信誉。 | 默认 |
| `SetSorafsModerationPolicy`、`SubmitSorafsModerationAppeal`、`RegisterSorafsModerationJurorEligibility`、`FinalizeSorafsModerationSortition`、`AcceptSorafsModerationJurorAssignment`、`ActivateSorafsModerationCase`、`SubmitSorafsModerationCommit`、`SubmitSorafsModerationReveal`、`RaiseSorafsModerationChallenge`、`ResolveSorafsModerationChallenge`、`ExpireSorafsModerationChallenge`、`FinalizeSorafsModerationCase` | 处理内容审核案件。 | 默认 |
| `MutateSorafsStreamTokenCustody`、`MutateSorafsStreamTokenAuthority`、`MutateSorafsStreamTokenGateway`、`MutateSorafsFinalPromotionAuthority`、`MutateSorafsFinalPromotionAccountCustody` | 管理流令牌和发布的授权账户。 | 默认 |
| `RegisterProviderOwner`、`UnregisterProviderOwner`、`MutateSorafsReleaseManifestAuthority`、`MutateSorafsTopologyAuthority` | 提供方所有权，以及发布清单和拓扑的授权账户。 | 关闭 |

## 内容、SoraDNS 与 Musubi 软件包 {#content-soradns-and-musubi-packages}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `PublishContentBundle`、`RetireContentBundle` | 发布或停用内容包。 | 创世区块，或在治理机制激活内容发布功能之后 |
| `PublishDirectory`、`RevokeResolver`、`UnrevokeResolver`、`AddReleaseSigner`、`RemoveReleaseSigner`、`SetDirectoryRotationPolicy` | 管理 SoraDNS 解析器目录。 | 创世区块 |
| `SubmitDirectoryDraft` | 提交 SoraDNS 目录草案。 | 需执行器支持 |
| `RegisterMusubiNamespaceBindingV1`、`RegisterMusubiArchiveV1`、`RegisterMusubiProviderBundleAttestationV1`、`AddMusubiArchiveLocationV1`、`PublishMusubiReleaseV1`、`AdvanceMusubiPinOutboxV1`、`CheckMusubiPinOutboxV1` | 发布 [Musubi](/zh-hans/guide/tutorials/musubi.md) 软件包。 | 默认 |
| `RetireMusubiArchiveLocationV1`、`SetMusubiReleaseYankV1`、`SetMusubiPackageMetadataV1`、`SetMusubiArtifactTakedownV1`、`SetMusubiRegistryPolicyV1`、`RecoverMusubiPackageV1`、`AssertMusubiReleaseDigestV1` | 维护软件包和注册表。 | 需执行器支持 |
| `InviteMusubiPackageMaintainerV1`、`AcceptMusubiPackageMaintainerV1`、`RevokeMusubiPackageMaintainerInvitationV1`、`SetMusubiPackageMaintainerRoleV1`、`RemoveMusubiPackageMaintainerV1` | 管理软件包的维护者。 | 需执行器支持 |
| `RegisterMusubiAliasV1`、`RetargetMusubiAliasV1` | 管理全局包别名。 | 需执行器支持 |

## 通话、VPN、游戏、预言机与离线货币 {#calls-vpn-games-oracles-and-offline-money}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `CreateKaigi`、`JoinKaigi`、`LeaveKaigi`、`EndKaigi`、`RecordKaigiUsage` | 进行 [Kaigi](/zh-hans/guide/tutorials/kaigi.md) 通话。 | 默认 |
| `RegisterKaigiRelay`、`UnregisterKaigiRelay`、`SetKaigiRelayManifest`、`ReportKaigiRelayHealth` | 管理 Kaigi 中继。 | 默认 |
| `SetKaigiMediaKeyV1`、`SetKaigiTariffV1`、`FundKaigiUsageV1`、`ClaimKaigiUsageV1`、`RefundKaigiUsageV1`、`PruneKaigiV1` | 使用每个成员各自的媒体密钥，以及付费通话。 | 需激活 |
| `OpenVpnLeaseEscrow`、`SettleVpnLease`、`RefundExpiredVpnLease` | 支付 [VPN](/zh-hans/guide/security/vpn.md) 租约费用。 | 默认 |
| `RegisterExecutionProofProfileV1`、`VerifyExecutionProofV1` | 验证程序执行证明。 | 默认 |
| `OpenGameSessionV1`、`JoinGameSessionV1`、`StartGameSessionV1`、`CommitGameCheckpointV1`、`CommitGameInputsV1`、`RevealGameInputsV1`、`ChallengeGameSessionV1`、`AdvanceGameDeadlineV1`、`SettleGameSessionV1`、`ExpireGameSessionV1`、`ClaimGamePayoutV1`、`StakeGameItemV1` | 运行游戏会话并结算其押注。 | 默认 |
| `CommitStockCheckpointV1`、`SettleStockSessionV1` | 为 Stock 重放会话设置检查点并进行结算。 | 需激活 |
| `InstallGamePartitionV1`、`RegisterGamePartitionPeerV1`、`SeedGameUnitV1`、`AdvanceGameUnitV1`、`ExportGameUnitV1`、`ImportGameUnitV1`、`RequestGameUnitExportV1`、`ReserveGameUnitImportV1`、`ExportReservedGameUnitV1`、`ImportReservedGameUnitV1`、`AcknowledgeGameUnitImportV1`、`CancelGameUnitExportRequestV1`、`CancelReservedGameUnitImportV1` | 将一个游戏拆分到多个账本，并在账本之间移动游戏单元。 | 需激活 |
| `RegisterOracleFeed`、`SubmitOracleObservation`、`AggregateOracleFeed`、`OpenOracleDispute`、`ResolveOracleDispute`、`ProposeOracleChange`、`VoteOracleChangeStage`、`RollbackOracleChange`、`SubmitDefiOracleAttestation` | 运行预言机数据源。 | 需执行器支持 |
| `RecordTwitterBinding`、`RevokeTwitterBinding`、`ClaimTwitterFollowReward`、`SendToTwitter`、`CancelTwitterEscrow` | 绑定社交账号，并向其发送奖励。 | 需执行器支持 |
| `KagemushaWalletLedgerV1` | 充值和赎回 KAGEMUSHA 离线货币。 | 默认 |
| `InstallKagemushaSpartanProgramsV1`、`ActivateKagemushaSpartanV1`、`UnloadKagemushaSpartanV1` | 使用 Spartan 证明赎回 KAGEMUSHA 货币。 | 需激活 |

如需以节点为准的权威 schema 以及获取该 schema 的命令，参见[数据模型 schema](./data-model-schema.md)。

::: details 图：核心指令系列

```mermaid
classDiagram
direction LR

class InstructionBox {
    RegisterBox
    UnregisterBox
    MintBox
    BurnBox
    TransferBox
    SetKeyValueBox
    RemoveKeyValueBox
    GrantBox
    RevokeBox
    SetParameter
    ExecuteTrigger
    Upgrade
    Log
    CustomInstruction
    NativeEscrowInstructions
}

class RegisterBox {
    Peer
    Domain
    Account
    AssetDefinition
    Nft
    Role
    Trigger
}

class TransferBox {
    Domain
    AssetDefinition
    Asset
    Nft
}

class MetadataBoxes {
    Domain
    Account
    AssetDefinition
    Nft
    Trigger
}

class NativeEscrowInstructions {
    OpenAssetEscrow
    OpenAssetLock
    OpenConditionalEscrow
    ResolveEscrowDispute
}

InstructionBox --> RegisterBox
InstructionBox --> TransferBox
InstructionBox --> MetadataBoxes
InstructionBox --> NativeEscrowInstructions
```

:::
