---
translation_locale: zh-hant
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# Iroha 特殊指令 {#iroha-special-instructions}

Iroha 特殊指令（ISI）是變更帳本狀態的具型別命令。本頁列出資料模型內建的所有指令，方便您找到在 SDK 中應使用的確切名稱。如需範例與指引，請參閱[指令](/zh-hant/blockchain/instructions.md)。

## 可用性 {#availability}

指令可能存在於資料模型中，但並非在每個網路上都能使用。下列各表使用這些值，表示在預設執行器下的可用性：

| 可用性 | 意義 |
| --- | --- |
| 預設 | 任何網路都接受此指令，但須符合[權限](/zh-hant/reference/permissions.md)要求。 |
| 創世 | 網路只接受創世區塊中的此指令。 |
| 需要啟用 | 在受治理的變更集啟用其功能之前，網路會拒絕此指令。 |
| 需更換執行器 | 預設執行器會拒絕此指令。網路必須安裝可准入此指令的執行器。 |
| 封閉 | 資料模型可以解碼此指令，但沒有任何網路能執行它。 |

## 核心指令 {#core-instructions}

`RegisterBox` 這類指令組，會將針對多種物件型別的同一操作歸為一組。這些指令預設全部可用。

| 指令 | 變體 |
| --- | --- |
| [`RegisterBox`](/zh-hant/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/zh-hant/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/zh-hant/blockchain/instructions.md#mint-burn) | `Asset` 數量、`TriggerRepetitions` |
| [`BurnBox`](/zh-hant/blockchain/instructions.md#mint-burn) | `Asset` 數量、`TriggerRepetitions` |
| [`TransferBox`](/zh-hant/blockchain/instructions.md#transfer) | `Domain`、`AssetDefinition`、`Asset` 數量、`Nft` |
| [`TransferAssetBatch`](/zh-hant/blockchain/instructions.md#transfer) | 在單一指令中進行多筆資產移轉 |
| [`SetKeyValueBox`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`、`Account`、`AssetDefinition`、`Nft`、`Trigger` 中繼資料 |
| [`RemoveKeyValueBox`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`、`Account`、`AssetDefinition`、`Nft`、`Trigger` 中繼資料 |
| `SetAssetKeyValue`、`RemoveAssetKeyValue` | 單一資產餘額的中繼資料 |
| [`GrantBox`](/zh-hant/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/zh-hant/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/zh-hant/blockchain/instructions.md#setparameter) | 鏈參數更新 |
| [`ExecuteTrigger`](/zh-hant/blockchain/instructions.md#executetrigger) | 觸發器執行 |
| [`Upgrade`](/zh-hant/blockchain/instructions.md#other-instructions) | 執行器升級 |
| [`Log`](/zh-hant/blockchain/instructions.md#other-instructions) | 執行器日誌項目 |
| [`CustomInstruction`](/zh-hant/blockchain/instructions.md#other-instructions) | 由執行器定義的 JSON 酬載。預設執行器只接受多重簽章酬載。 |
| `Keepalive` | 請求產生一個區塊，以套用已到期應執行的治理或跨鏈橋工作 |

通用的 `Register<Domain>` 酬載保留供創世區塊使用。在創世之後，請使用 `EnsureAlias` 建立網域。

`InvalidInstruction` 也會出現在登錄表中。它是一個預留位置，代表節點無法解碼的指令。切勿送出它。

## 帳戶與別名 {#accounts-and-aliases}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `EnsureAlias` | 建立或修復網域、資料空間別名或帳戶別名。 | 預設 |
| `RenewAliasLease`、`ConfigureAliasAutoRenew` | 手動或自動續租別名。 | 預設 |
| `RebindAccountAlias`、`CompareAndSetPrimaryAccountAlias` | 將別名指向其他帳戶，或選擇帳戶的主要別名。 | 預設 |
| `SetAssetDefinitionAlias`、`SetContractAlias` | 將別名繫結至資產定義或合約。 | 預設 |
| `AddSignatory`、`RemoveSignatory`、`SetAccountQuorum` | 變更多重簽章帳戶的成員或法定人數。 | 預設 |
| `ReplaceAccountController` | 更換控制帳戶的金鑰或多重簽章政策。 | 預設 |
| `SetAccountRecoveryPolicy`、`ClearAccountRecoveryPolicy` | 選擇可以復原帳戶的守護人。 | 預設 |
| `ProposeAccountRecovery`、`ApproveAccountRecovery`、`CancelAccountRecovery`、`FinalizeAccountRecovery` | 執行一次帳戶復原。 | 預設 |
| `SetAccountSigningKeyV1` | 安裝或撤銷鏈外簽署金鑰。 | 需要啟用 |
| `RegisterIdentifierPolicy`、`ActivateIdentifierPolicy`、`ClaimIdentifier`、`RevokeIdentifier` | 管理指向帳戶的私密識別碼，例如電子郵件地址。 | 預設 |

請參閱[帳戶](/zh-hant/blockchain/accounts.md)與[網域](/zh-hant/blockchain/domains.md)。

## 資產 {#assets}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | 註冊由資料空間直接擁有的資產定義。 | 預設 |
| `SetAssetTransferAvailability` | 啟用或停用單一帳戶的轉入與轉出。 | 預設 |
| `SetAssetTransferBlacklist` | 封鎖或允許單一帳戶的轉出。 | 預設 |
| `SetAssetTransferControl` | 設定每日、每週與每月的轉出限額。 | 預設 |
| `SetAssetHoldingLimit` | 設定單一帳戶可持有的最大餘額。 | 預設 |
| `ActivateRetailDailyLimitV1`、`BindRetailIdentityV1`、`RetailMonetaryMovementV1` | 發行每人共用一個每日限額的資產。 | 預設 |
| `SetAssetUidPolicyV1`、`SetAssetUidPolicyReaderV1` | 對同一人的所有帳戶套用同一項政策。 | 預設 |
| `ActivateAssetUidEnrollmentV1`、`SetAssetUidSystemAccountV1` | 要求資產的每位持有者都必須經過分類。 | 預設 |
| `SetAssetFiV1`、`SetAssetFiLinkAttestationV1`、`SetAssetFiLinkV1`、`TransferToLinkedFiV1` | 將錢包連結至金融機構，並將資金移轉至所連結的機構。 | 預設 |
| `AssertAssetFiContextV1`、`AssertAssetFiTransferReceiptV1` | 若機構記錄不相符，就讓交易失敗。 | 預設 |
| `InitializeAssetEscrowReadScopeV1` | 準備資產，讓其擁有者能列出該資產的所有託管。 | 預設 |

請參閱[資產](/zh-hant/blockchain/assets.md)與[金融工具](/zh-hant/blockchain/financial-instruments.md)。

## 託管 {#escrow}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| [原生資產託管](/zh-hant/blockchain/escrow.md) | `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow`、`OpenEscrowDispute`、`ResolveEscrowDispute` | 預設 |
| [通用資產鎖定](/zh-hant/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`、`DrawdownAssetLock`、`CancelAssetLock`、`ExpireAssetLock` | 預設 |
| [條件式託管](/zh-hant/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`、`AttestEscrowCondition`、`ExpireConditionalEscrow` | 預設 |
| [由合約控制的鎖定](/zh-hant/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`、`DrawdownControlledAssetLockV1`、`CancelControlledAssetLockV1`、`ExpireControlledAssetLockV1` | 預設，須由合約發出 |

## 金融工具 {#financial-instruments}

[金融工具](/zh-hant/blockchain/financial-instruments.md)說明各個系列。

| 指令 | 變體 | 可用性 |
| --- | --- | --- |
| `BondInstructionBox` | `Register`、`RecordCashflow`、`FundCashflow`、`ClaimCashflow`、`CloseCashflow`、`Call`、`DeclareDefault`、`ReplacePayingAgent`、`RetireTreasuryUnits` | 預設 |
| `RepoInstructionBox` | `Initiate`、`Reverse`、`MarginCall` | 預設 |
| `SettlementInstructionBox` | `Dvp`、`Pvp`、`Atomic`、`SetFxCorridorPolicy`、`FundFxCorridorEscrow`、`RefundFxCorridorEscrow`、`SettleFxCorridor` | 預設 |
| [`RwaInstructionBox`](/zh-hant/blockchain/rwas.md) | `Register`、`Transfer`、`Merge`、`Redeem`、`Freeze`、`Unfreeze`、`Hold`、`Release`、`ForceTransfer`、`SetControls`、`SetKeyValue`、`RemoveKeyValue` | 需更換執行器 |
| `OfferNftV1`、`BuyNftV1`、`CancelNftOfferV1` | — | 需更換執行器 |
| `DeFiInstructionBox` | `SubmitIntent`、`SettleIntent`、`RegisterVault`、`VaultRequest`、`RegisterOperator`、`OperatorHeartbeat`、`ConfigureAmmHook`、`HookExecution`、`RegisterMarginMarket`、`UpdateMarginAccount`、`RegisterRwaMarket`、`ReportRwaNav` | 需更換執行器 |

## 智慧合約 {#smart-contracts}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterSmartContractBytes`、`RegisterSmartContractCode` | 儲存合約位元組碼，然後儲存其資訊清單。 | 預設 |
| `UploadSmartContractCodeChunk`、`FinalizeSmartContractCodeUpload`、`CancelSmartContractCodeUpload` | 分段上傳大型位元組碼。 | 預設 |
| `RemoveSmartContractBytes` | 移除未使用的位元組碼。 | 預設 |
| `CommitContractDeployment` | 將已儲存的程式碼部署至新的或現有的合約位址。 | 預設 |
| `ActivateContractInstance`、`DeactivateContractInstance` | 將程式碼繫結至合約位址，或將其暫停。 | 預設 |
| `OfferContractOwnership`、`AcceptContractOwnership`、`CancelContractOwnershipOffer` | 將合約移轉給其他擁有者。 | 預設 |
| `SetContractParliamentDelegation` | 允許議會升級或暫停合約，或停止允許。 | 預設 |
| `RegisterCurrentBindingTriggerV1`、`ProposeCurrentBindingMultisigV1` | 註冊觸發器或多重簽章提案，並在其執行時使用當時啟用的程式碼。 | 需要啟用 |
| `RegisterSmartContractCodeC10V1`、`RegisterTriggerC10V1` | 為 C10 執行階段服務註冊程式碼與觸發器。 | 需要啟用 |

請參閱[智慧合約](/zh-hant/blockchain/smart-contracts.md)。

## 隱私結算與兌換 {#private-settlement-and-swaps}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| [原子隱私結算](/zh-hant/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`、`RotatePrivateSettlementPoolPolicyV1`、`RegisterAtomicPrivateSettlementPrepareV1`、`FinalizeAtomicPrivateSettlementV1`、`AbortAtomicPrivateSettlementV1` | 預設，但節點功能為關閉 |
| 填補式結算池 | `ActivatePaddedPrivateSettlementPoolV1`、`RotatePaddedPrivateSettlementPoolPolicyV1` | 需要啟用 |
| 隱私兌換 | `RegisterPrivateSwapPoolV1`、`UpdatePrivateSwapPoolV1`、`RegisterPricedSettlementPrepareV1`、`RecordPricedSettlementCommitV1`、`ReleaseExpiredPricedSettlementV1` | 需要啟用 |

## 隱私與零知識證明 {#privacy-and-zero-knowledge-proofs}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `VerifyProof`、`PruneProofs` | 驗證證明並保留其記錄，或移除舊記錄。 | 預設 |
| `RegisterVerifyingKey`、`UpdateVerifyingKey` | 管理驗證金鑰。 | 創世 |
| `RegisterZkAsset`、`ScheduleConfidentialPolicyTransition`、`CancelConfidentialPolicyTransition` | 選擇資產能以何種方式機密持有。 | 創世 |
| `CreateElection`、`SubmitBallot`、`FinalizeElection` | 舉行零知識選舉。 | 需更換執行器 |
| `PublishPedersenParams`、`SetPedersenParamsLifecycle`、`PublishPoseidonParams`、`SetPoseidonParamsLifecycle` | 管理機密參數。 | 需更換執行器 |
| `SubmitPrivacyProofV1`、`SubmitPrivacyZkX509CertificateV1` | 向隱私協定送出證明。 | 預設 |
| `PublishPrivacyRootV1`、`SchedulePrivacyConsensusPolicyUpdateV1`、`SchedulePrivacyProtocolLimitsUpdateV1` | 發布根，並排定政策或限制的變更。 | 預設 |
| `BootstrapPrivacyOrchardPoolV1`、`BootstrapPrivacyProofManagedPoolV1`、`BootstrapPrivacyPgcAccountsV1`、`BootstrapPrivacyZkAmsRegistryV1` | 建立隱私協定的起始狀態。 | 預設 |
| `RegisterPrivacyZkAcePolicyV1`、`RotatePrivacyZkAcePolicyV1`、`RevokePrivacyZkAcePolicyV1` | 管理 zkACE 政策。 | 預設 |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`、`RotatePrivacyBootleLanternIssuerPolicyV1`、`RevokePrivacyBootleLanternIssuerPolicyV1` | 管理 Bootle–Lantern 發行者政策。 | 預設 |
| `RegisterPrivacyVegaIssuerV1`、`RotatePrivacyVegaIssuerV1`、`RevokePrivacyVegaIssuerV1` | 管理 Vega 發行者。 | 預設 |
| `RegisterPrivacyZkX509TrustAnchorV1`、`RotatePrivacyZkX509TrustAnchorV1`、`RevokePrivacyZkX509TrustAnchorV1` | 管理 zk-X.509 信任錨點。 | 預設 |
| `RegisterPrivacyZkX509CertificatePolicyV1`、`RotatePrivacyZkX509CertificatePolicyV1`、`RevokePrivacyZkX509CertificatePolicyV1` | 管理 zk-X.509 憑證政策。 | 預設 |
| `RegisterPrivacyZkX509CrlV1`、`RotatePrivacyZkX509CrlV1`、`RevokePrivacyZkX509CrlV1` | 管理 zk-X.509 撤銷清單。 | 預設 |
| `BootstrapPrivacyIronwoodPoolV1`、`SubmitPrivacyIronwoodProofV1`、`SchedulePrivacyIronwoodLimitsUpdateV1` | 運作 Ironwood 池。 | 需要啟用 |
| `RegisterRamLfeProgramPolicy`、`ActivateRamLfeProgramPolicy`、`DeactivateRamLfeProgramPolicy` | 管理 [RAM-LFE](/zh-hant/blockchain/ram-lfe.md) 程式。 | 預設 |

請參閱[匿名交易](/zh-hant/blockchain/anonymous-transactions.md)。

## 對等節點、質押與費用 {#peers-staking-and-fees}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | 以持有證明註冊委員會對等節點。 | 預設 |
| `RegisterConsensusKey`、`RotateConsensusKey`、`DisableConsensusKey`、`ApplyThresholdKeyLifecycleCertificateV1` | 管理共識金鑰。 | 預設 |
| `RegisterPublicLaneCandidate`、`RegisterPublicLaneValidator`、`ActivatePublicLaneValidator`、`ExitPublicLaneValidator`、`RebindPublicLaneValidatorPeer` | 以驗證節點身分加入、運作及離開公開通道。 | 預設 |
| `BondPublicLaneStake`、`SchedulePublicLaneUnbond`、`FinalizePublicLaneUnbond`、`ClaimPublicLaneRewards` | 質押、解除質押及領取獎勵。 | 預設 |
| `SlashPublicLaneValidator` | 罰沒驗證節點的質押。 | 創世 |
| `CreateFeeSponsorProgram`、`StageFeeSponsorProgramRevision`、`ActivateFeeSponsorProgramRevision`、`PauseFeeSponsorProgram`、`BeginCloseFeeSponsorProgram`、`CloseFeeSponsorProgram` | 管理為其他帳戶支付費用的方案。 | 預設 |
| `EnrollFeeSponsorBeneficiary`、`UnenrollFeeSponsorBeneficiary`、`FundFeeSponsorProgram`、`WithdrawFeeSponsorProgram`、`RegisterVerifiedFeeSponsorVaultAllocation` | 管理贊助方案的受益人與資金。 | 預設 |

請參閱[質押](/zh-hant/blockchain/staking.md)與[私有資料空間費用贊助者](/zh-hant/get-started/private-dataspace-fee-sponsor.md)。

## 資料空間 {#dataspaces}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterPrivateDataspace`、`AnchorPrivateDataspace` | 註冊私有資料空間並錨定其狀態。 | 預設 |
| `PublishSpaceDirectoryManifest`、`RevokeSpaceDirectoryManifest`、`ExpireSpaceDirectoryManifest` | 管理權能資訊清單。 | 預設 |
| `RegisterAmxDataspaceV1`、`RegisterAmxParticipantV1`、`BeginAmxV1`、`PrepareAmxV1`、`SettleAmxV1`、`ExpireAmxV1`、`RelayAmxPreparedV1`、`RelayAmxHandoffV1`、`RelayGlobalAmxHandoffV1` | 在單一原子交易中，於資料空間之間移轉資產（AMX）。 | 預設 |
| `RegisterDomainCommittee`、`SetDomainEndorsementPolicy`、`SubmitDomainEndorsement` | 管理網域背書。 | 需更換執行器 |

請參閱 [SORA Nexus 服務](/zh-hant/blockchain/sora-nexus-services.md)。

## 治理與執行階段 {#governance-and-runtime}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `ProposeDeployContract`、`ProposeContractLifecycleGovernance`、`ProposeContractEmergencyHold` | 提議受保護的合約部署、生命週期變更或緊急凍結。 | 預設 |
| `ProposeGlobalDataTriggerPermissionGovernance` | 提議授予或撤銷全域資料觸發器權限。 | 預設 |
| `ProposeRuntimeUpgradeProposal` | 提議執行階段變更集。 | 預設 |
| `ProposeEndorsedRuntimeUpgradeProposal` | 提議附有驗證節點背書的執行階段變更集。 | 需要啟用 |
| `ProposeSccpRouteGovernance`、`ProposeSorafsProviderGovernance`、`ProposeValidationFeePolicy`、`ProposeValidationFeePayoutLifecycle` | 提議 SCCP、SoraFS 提供者或驗證費的變更。 | 預設 |
| `CreateParliamentGovernanceAttemptV1`、`SubmitParliamentLifecycleTransitionV1` | 建立議會審議程序並推進其階段。 | 預設 |
| `CastZkBallot`、`CastPlainBallot`、`UpdatePlainConviction` | 在公投中投票。 | 預設 |
| `SlashGovernanceLock`、`RestituteGovernanceLock` | 罰沒或歸還治理保證金。 | 預設 |
| `RegisterCitizen`、`UnregisterCitizen` | 加入或退出公民登錄冊。 | 預設 |
| `SubmitAgendaProposal` | 向議程理事會送出提案。 | 預設 |
| `CreateAnonymousRuntimeUpgradeAttemptV1`、`CreateAnonymousParliamentAttemptV1`、`SubmitAnonymousParliamentTransitionV1`、`RegisterParliamentCredentialV1` | 以匿名選票進行議會投票。 | 需要啟用 |
| `AttestRuntimeSupportV1`、`ContainRuntimeV1` | 鑑證對執行階段變更的支援，或限制有缺陷的變更。 | 預設 |
| `RegisterRuntimeObligationV1`、`RegisterContractRuntimeObligationV1`、`CompleteRuntimeObligationV1` | 在執行階段變更期間，保護用來完成未結義務的步驟。 | 需要啟用 |
| `RatifyRuntimeAdoptionAnchorV1`、`RaiseRuntimeStartupFloorV1`、`RetireRuntimeDefinitionV1`、`StageRuntimeCarrierArtifactV1` | 維護網路的執行階段歷史。 | 需要啟用 |
| `AuthorizeChildRuntimeActionV1`、`AttestChildRuntimeSupportV1` | 管理子網路的執行階段。 | 需要啟用 |
| `ScheduleParliamentCandidateActivationV1`、`ScheduleTairaParliamentBootstrapV1`、`ScheduleTairaTimeIronwoodV1`、`ScheduleTairaKeyedStateV1`、`ScheduleTairaReadScopeV1` | 排定一項特定的執行階段啟用。 | 需要啟用 |

請參閱[治理](/zh-hant/blockchain/governance.md)。

## 跨鏈橋 {#bridges}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `SubmitBridgeProof`、`RecordBridgeReceipt` | 送出跨鏈橋證明並記錄其收據。 | 預設 |
| `InitializeSccpV1` | 設定 SORA 跨鏈協定（SCCP）。其他 SCCP 指令都需要它。 | 創世 |
| `RecordSccpMessage`、`SubmitSccpInboundMessageV1`、`SettleSccpV1`、`SubmitSccpOutboundVoidV1` | 傳送並結算 SCCP 訊息。 | 預設 |
| `AdvanceSccpLightClientV1`、`ReportSccpLightClientEquivocationV1` | 更新 SCCP 輕量用戶端，或回報互相衝突的標頭。 | 預設 |
| `SubmitSccpForgeryEvidenceV1`、`ProveSccpForgedMintV1` | 回報偽造的 SCCP 訊息。 | 預設 |
| `AcceptSccpPausePanelSeatV1`、`EndorseSccpFastPauseV1` | 快速暫停 SCCP 路由。 | 預設 |
| `FundSccpReconciliationV1`、`ProveSccpRotationV1` | 為路由對帳提供資金，或證明金鑰輪替。 | 需要啟用 |

## Soracloud {#soracloud}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `DeploySoracloudService`、`UpgradeSoracloudService`、`RollbackSoracloudService`、`AdvanceSoracloudRollout`、`DeploySoracloudAppInfra`、`UpgradeSoracloudAppInfra` | 部署與更新服務。 | 預設 |
| `SetSoracloudServiceConfig`、`DeleteSoracloudServiceConfig`、`SetSoracloudServiceSecret`、`DeleteSoracloudServiceSecret`、`MutateSoracloudState` | 管理服務的設定、機密資料與狀態。 | 預設 |
| `RecordSoracloudRuntimeReceipt`、`ReportSoracloudServiceLeaseUsage` | 記錄服務的執行與使用量。 | 預設 |
| `AdvertiseSoracloudInrouHost`、`WithdrawSoracloudInrouHost`、`ReconcileSoracloudInrouPlacements`、`SetSoracloudInrouReplicaRuntimeState`、`ClearSoracloudInrouReplicaRuntimeState` | 管理 Inrou 主機與複本。 | 預設 |
| `DeploySoracloudAgentApartment`、`RenewSoracloudAgentLease`、`RestartSoracloudAgentApartment`、`RevokeSoracloudAgentPolicy`、`AllowSoracloudAgentAutonomyArtifact`、`RunSoracloudAgentAutonomy`、`RecordSoracloudAgentAutonomyExecution` | 執行代理程式。 | 預設 |
| `RequestSoracloudAgentWalletSpend`、`ApproveSoracloudAgentWalletSpend`、`EnqueueSoracloudAgentMessage`、`AcknowledgeSoracloudAgentMessage` | 管理代理程式的支出與訊息。 | 預設 |
| `StartSoracloudTrainingJob`、`CheckpointSoracloudTrainingJob`、`RetrySoracloudTrainingJob` | 追蹤訓練工作。 | 預設 |
| `RegisterSoracloudModelArtifact`、`RegisterSoracloudModelWeight`、`PromoteSoracloudModelWeight`、`RollbackSoracloudModelWeight`、`RegisterSoracloudUploadedModelBundle`、`FinalizeSoracloudUploadedModelBundle` | 管理模型與權重。 | 預設 |
| `JoinSoracloudHfSharedLease`、`LeaveSoracloudHfSharedLease`、`RenewSoracloudHfSharedLease` | 共用代管模型的租約。 | 預設 |
| `RegisterSoracloudFhePolicy`、`RotateSoracloudFhePolicy`、`RevokeSoracloudFhePolicy`、`RunSoracloudFheJob`、`RecordSoracloudDecryptionRequest` | 對加密資料進行運算。 | 預設 |
| `RecordSoracloudMailboxMessage`、`ApplySoracloudOrderedMailboxResult` | 有序信箱。 | 封閉 |

## SoraFS {#sorafs}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `RegisterPinManifest`、`ApprovePinManifest`、`RetirePinManifest`、`BindManifestAlias`、`AssertSorafsPublicationV1` | 管理釘選的內容。 | 預設 |
| `InitializeSorafsProviderAdmissionV1`、`SetProviderIngestCompletionAuthority`、`RevokeProviderIngestCompletionAuthority` | 設定儲存提供者。 | 預設 |
| `ProposeSorafsAuthorityGovernanceV1`、`CreateSorafsAuthorityParliamentAttemptV1` | 提議變更 SoraFS 授權主體。 | 需要啟用 |
| `RegisterCapacityDeclaration`、`RecordCapacityTelemetry`、`RegisterCapacityDispute`、`ResolveSorafsCapacityDispute` | 宣告儲存容量，以及對其提出爭議。 | 預設 |
| `IssueReplicationOrder`、`CompleteReplicationOrder`、`ReviseReplicationOrderAssignments`、`ExpireReplicationOrder` | 管理複寫工單。 | 預設 |
| `SetPricingSchedule`、`UpsertProviderCredit` | 設定價格與提供者信用額度。 | 預設 |
| `SetSorafsOrderbookPolicy`、`SubmitSorafsOrderbookOrder`、`CancelSorafsOrderbookOrder`、`MatchSorafsOrderbook`、`MaintainSorafsOrderbook`、`RecordSorafsOrderbookSettlementReceipt` | 在訂單簿中交易儲存空間。 | 預設 |
| `SetSorafsReservePolicy`、`RegisterSorafsReserveAccount`、`RequestSorafsReserveMovement`、`DecideSorafsReserveMovement`、`ChargeSorafsReserveRent`、`AdvanceSorafsReserveLifecycle`、`DrawSorafsReserveCredit`、`RepaySorafsReserveCredit`、`SubmitSorafsReserveAppeal`、`DecideSorafsReserveAppeal` | 管理提供者的儲備與租金。 | 預設 |
| `SubmitSorafsRepairTask`、`ApplySorafsRepairTaskAction`、`SubmitSorafsRepairAppeal` | 修復已儲存的資料。 | 預設 |
| `ApplySorafsRepairV1` | 選用修復定義並啟動 SoraFS 修復，每個網路僅限一次。 | 需要啟用 |
| `SetSorafsProofOutcomeSignerPolicy`、`SubmitSorafsProofOutcome` | 記錄儲存證明的結果。 | 預設 |
| `SetSorafsPopIssuerPolicy`、`CommitSorafsPopCredentialBatch`、`PublishSorafsPopRevocationList` | 管理 PoP 認證資訊。 | 預設 |
| `SetSorafsReputationJournalAuthorityPolicy`、`AppendSorafsPorReputationJournalEntry`、`AppendSorafsStreamTokenReputationJournalEntry` | 記錄提供者信譽。 | 預設 |
| `SetSorafsModerationPolicy`、`SubmitSorafsModerationAppeal`、`RegisterSorafsModerationJurorEligibility`、`FinalizeSorafsModerationSortition`、`AcceptSorafsModerationJurorAssignment`、`ActivateSorafsModerationCase`、`SubmitSorafsModerationCommit`、`SubmitSorafsModerationReveal`、`RaiseSorafsModerationChallenge`、`ResolveSorafsModerationChallenge`、`ExpireSorafsModerationChallenge`、`FinalizeSorafsModerationCase` | 處理內容審核案件。 | 預設 |
| `MutateSorafsStreamTokenCustody`、`MutateSorafsStreamTokenAuthority`、`MutateSorafsStreamTokenGateway`、`MutateSorafsFinalPromotionAuthority`、`MutateSorafsFinalPromotionAccountCustody` | 管理串流權杖與發行版本的授權主體。 | 預設 |
| `RegisterProviderOwner`、`UnregisterProviderOwner`、`MutateSorafsReleaseManifestAuthority`、`MutateSorafsTopologyAuthority` | 提供者擁有權，以及發行資訊清單與拓撲的授權主體。 | 封閉 |

## 內容、SoraDNS 與 Musubi 套件 {#content-soradns-and-musubi-packages}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `PublishContentBundle`、`RetireContentBundle` | 發布或停用內容檔案包。 | 創世，或在治理程序啟用內容發布之後 |
| `PublishDirectory`、`RevokeResolver`、`UnrevokeResolver`、`AddReleaseSigner`、`RemoveReleaseSigner`、`SetDirectoryRotationPolicy` | 管理 SoraDNS 解析器目錄。 | 創世 |
| `SubmitDirectoryDraft` | 送出 SoraDNS 目錄草稿。 | 需更換執行器 |
| `RegisterMusubiNamespaceBindingV1`、`RegisterMusubiArchiveV1`、`RegisterMusubiProviderBundleAttestationV1`、`AddMusubiArchiveLocationV1`、`PublishMusubiReleaseV1`、`AdvanceMusubiPinOutboxV1`、`CheckMusubiPinOutboxV1` | 發布 [Musubi](/zh-hant/guide/tutorials/musubi.md) 套件。 | 預設 |
| `RetireMusubiArchiveLocationV1`、`SetMusubiReleaseYankV1`、`SetMusubiPackageMetadataV1`、`SetMusubiArtifactTakedownV1`、`SetMusubiRegistryPolicyV1`、`RecoverMusubiPackageV1`、`AssertMusubiReleaseDigestV1` | 維護套件與登錄庫。 | 需更換執行器 |
| `InviteMusubiPackageMaintainerV1`、`AcceptMusubiPackageMaintainerV1`、`RevokeMusubiPackageMaintainerInvitationV1`、`SetMusubiPackageMaintainerRoleV1`、`RemoveMusubiPackageMaintainerV1` | 管理套件維護者。 | 需更換執行器 |
| `RegisterMusubiAliasV1`、`RetargetMusubiAliasV1` | 管理全域套件別名。 | 需更換執行器 |

## 通話、VPN、遊戲、預言機與離線貨幣 {#calls-vpn-games-oracles-and-offline-money}

| 指令 | 用途 | 可用性 |
| --- | --- | --- |
| `CreateKaigi`、`JoinKaigi`、`LeaveKaigi`、`EndKaigi`、`RecordKaigiUsage` | 進行 [Kaigi](/zh-hant/guide/tutorials/kaigi.md) 通話。 | 預設 |
| `RegisterKaigiRelay`、`UnregisterKaigiRelay`、`SetKaigiRelayManifest`、`ReportKaigiRelayHealth` | 管理 Kaigi 中繼。 | 預設 |
| `SetKaigiMediaKeyV1`、`SetKaigiTariffV1`、`FundKaigiUsageV1`、`ClaimKaigiUsageV1`、`RefundKaigiUsageV1`、`PruneKaigiV1` | 使用每位成員各自的媒體金鑰與付費通話。 | 需要啟用 |
| `OpenVpnLeaseEscrow`、`SettleVpnLease`、`RefundExpiredVpnLease` | 支付 [VPN](/zh-hant/guide/security/vpn.md) 租約的費用。 | 預設 |
| `RegisterExecutionProofProfileV1`、`VerifyExecutionProofV1` | 驗證程式執行的證明。 | 預設 |
| `OpenGameSessionV1`、`JoinGameSessionV1`、`StartGameSessionV1`、`CommitGameCheckpointV1`、`CommitGameInputsV1`、`RevealGameInputsV1`、`ChallengeGameSessionV1`、`AdvanceGameDeadlineV1`、`SettleGameSessionV1`、`ExpireGameSessionV1`、`ClaimGamePayoutV1`、`StakeGameItemV1` | 進行遊戲工作階段並結算其押注。 | 預設 |
| `CommitStockCheckpointV1`、`SettleStockSessionV1` | 為 Stock 重放工作階段建立檢查點並進行結算。 | 需要啟用 |
| `InstallGamePartitionV1`、`RegisterGamePartitionPeerV1`、`SeedGameUnitV1`、`AdvanceGameUnitV1`、`ExportGameUnitV1`、`ImportGameUnitV1`、`RequestGameUnitExportV1`、`ReserveGameUnitImportV1`、`ExportReservedGameUnitV1`、`ImportReservedGameUnitV1`、`AcknowledgeGameUnitImportV1`、`CancelGameUnitExportRequestV1`、`CancelReservedGameUnitImportV1` | 將遊戲分割至多個帳本，並在帳本之間移動單位。 | 需要啟用 |
| `RegisterOracleFeed`、`SubmitOracleObservation`、`AggregateOracleFeed`、`OpenOracleDispute`、`ResolveOracleDispute`、`ProposeOracleChange`、`VoteOracleChangeStage`、`RollbackOracleChange`、`SubmitDefiOracleAttestation` | 運作預言機資料饋送。 | 需更換執行器 |
| `RecordTwitterBinding`、`RevokeTwitterBinding`、`ClaimTwitterFollowReward`、`SendToTwitter`、`CancelTwitterEscrow` | 繫結社群帳號，並向其發送獎勵。 | 需更換執行器 |
| `KagemushaWalletLedgerV1` | 儲值及贖回 KAGEMUSHA 離線貨幣。 | 預設 |
| `InstallKagemushaSpartanProgramsV1`、`ActivateKagemushaSpartanV1`、`UnloadKagemushaSpartanV1` | 以 Spartan 證明贖回 KAGEMUSHA 貨幣。 | 需要啟用 |

如需以節點為準的結構描述，以及擷取該結構描述的命令，請參閱[資料模型結構描述](./data-model-schema.md)。

::: details 圖表：核心指令系列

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
