# Iroha Special Instructions

An Iroha Special Instruction (ISI) is a typed command that changes ledger state. This page lists every instruction built into the data model, so you can find the exact name to use with an SDK. For examples and guidance, see [Instructions](/blockchain/instructions.md).

## Availability

An instruction can be in the data model without being usable on every network. The tables below use these values under the default executor:

| Availability | Meaning |
| --- | --- |
| Default | Any network accepts the instruction, subject to [permissions](/reference/permissions.md). |
| Genesis | The network accepts the instruction only in the genesis block. |
| Activation | The network rejects the instruction until a governed change set activates its feature. |
| Executor | The default executor rejects the instruction. The network must install an executor that admits it. |
| Closed | The data model can decode the instruction, but no network can run it. |

## Core Instructions

Boxes such as `RegisterBox` group one operation over several object types. All of these are available by default.

| Instruction | Variants |
| --- | --- |
| [`RegisterBox`](/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/blockchain/instructions.md#mint-burn) | `Asset` quantity, `TriggerRepetitions` |
| [`BurnBox`](/blockchain/instructions.md#mint-burn) | `Asset` quantity, `TriggerRepetitions` |
| [`TransferBox`](/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` quantity, `Nft` |
| [`TransferAssetBatch`](/blockchain/instructions.md#transfer) | several asset transfers in one instruction |
| [`SetKeyValueBox`](/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` metadata |
| [`RemoveKeyValueBox`](/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` metadata |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | metadata of one asset balance |
| [`GrantBox`](/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/blockchain/instructions.md#setparameter) | chain parameter update |
| [`ExecuteTrigger`](/blockchain/instructions.md#executetrigger) | trigger execution |
| [`Upgrade`](/blockchain/instructions.md#other-instructions) | executor upgrade |
| [`Log`](/blockchain/instructions.md#other-instructions) | executor log entry |
| [`CustomInstruction`](/blockchain/instructions.md#other-instructions) | JSON payload defined by the executor. The default executor accepts only the multisig payloads. |
| `Keepalive` | asks for a block that applies governance or bridge work that is already due |

The generic `Register<Domain>` payload is reserved for the genesis block. After genesis, create domains with `EnsureAlias`.

`InvalidInstruction` also appears in the registry. It is a placeholder that stands for an instruction the node could not decode. Never submit it.

## Accounts and Aliases

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `EnsureAlias` | Create or repair a domain, data space alias, or account alias. | Default |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Renew an alias lease by hand or automatically. | Default |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Point an alias at another account, or choose an account's main alias. | Default |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Bind an alias to an asset definition or a contract. | Default |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Change the members or quorum of a multisig account. | Default |
| `ReplaceAccountController` | Replace the key or multisig policy that controls an account. | Default |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Choose the guardians who can recover an account. | Default |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Run one account recovery. | Default |
| `SetAccountSigningKeyV1` | Install or revoke an off-chain signing key. | Activation |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Manage private identifiers, such as an email address, that point to an account. | Default |

See [Accounts](/blockchain/accounts.md) and [Domains](/blockchain/domains.md).

## Assets

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Register an asset definition owned directly by a data space. | Default |
| `SetAssetTransferAvailability` | Enable or disable incoming and outgoing transfers for one account. | Default |
| `SetAssetTransferBlacklist` | Block or allow outgoing transfers from one account. | Default |
| `SetAssetTransferControl` | Set daily, weekly, and monthly outgoing limits. | Default |
| `SetAssetHoldingLimit` | Set the largest balance one account may hold. | Default |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Issue an asset with one daily limit per person. | Default |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Apply one policy to all accounts of the same person. | Default |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Require every holder of an asset to be classified. | Default |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Link wallets to financial institutions and move funds to the linked one. | Default |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Fail the transaction unless the institution record matches. | Default |
| `InitializeAssetEscrowReadScopeV1` | Prepare an asset so its owner can list all of its escrows. | Default |

See [Assets](/blockchain/assets.md) and [Financial Instruments](/blockchain/financial-instruments.md).

## Escrow

| Instructions | Purpose | Availability |
| --- | --- | --- |
| [Native asset escrow](/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Default |
| [Generic asset locks](/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Default |
| [Conditional escrow](/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Default |
| [Contract-controlled locks](/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Default, from a contract |

## Financial Instruments

[Financial Instruments](/blockchain/financial-instruments.md) explains each family.

| Instruction | Variants | Availability |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Default |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Default |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Default |
| [`RwaInstructionBox`](/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Executor |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Executor |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Executor |

## Smart Contracts

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Store contract bytecode, then its manifest. | Default |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Upload large bytecode in chunks. | Default |
| `RemoveSmartContractBytes` | Remove unused bytecode. | Default |
| `CommitContractDeployment` | Deploy stored code at a new or existing contract address. | Default |
| `ActivateContractInstance`, `DeactivateContractInstance` | Bind code to a contract address, or suspend it. | Default |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Move a contract to another owner. | Default |
| `SetContractParliamentDelegation` | Let Parliament upgrade or suspend a contract, or stop letting it. | Default |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Register a trigger or multisig proposal that uses the code active when it runs. | Activation |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | Register code and triggers for the C10 runtime service. | Activation |

See [Smart Contracts](/blockchain/smart-contracts.md).

## Private Settlement and Swaps

| Instructions | Purpose | Availability |
| --- | --- | --- |
| [Atomic private settlement](/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Default, but the node feature is off |
| Padded settlement pools | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Activation |
| Private swaps | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Activation |

## Privacy and Zero-Knowledge Proofs

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Verify a proof and keep its record, or remove old records. | Default |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Manage verifying keys. | Genesis |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Choose how an asset can be held confidentially. | Genesis |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Run a zero-knowledge election. | Executor |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Manage confidential parameters. | Executor |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Submit a proof to a privacy protocol. | Default |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Publish roots and schedule policy or limit changes. | Default |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Create the starting state of a privacy protocol. | Default |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | Manage zkACE policies. | Default |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Manage Bootle–Lantern issuer policies. | Default |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Manage Vega issuers. | Default |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | Manage zk-X.509 trust anchors. | Default |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | Manage zk-X.509 certificate policies. | Default |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Manage zk-X.509 revocation lists. | Default |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Run the Ironwood pool. | Activation |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | Manage [RAM-LFE](/blockchain/ram-lfe.md) programs. | Default |

See [Anonymous Transactions](/blockchain/anonymous-transactions.md).

## Peers, Staking, and Fees

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Register a committee peer with a proof of possession. | Default |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Manage consensus keys. | Default |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Join, run, and leave a public lane as a validator. | Default |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Stake, unstake, and collect rewards. | Default |
| `SlashPublicLaneValidator` | Slash a validator. | Genesis |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Manage a program that pays fees for other accounts. | Default |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Manage the beneficiaries and funds of a sponsor program. | Default |

See [Staking](/blockchain/staking.md) and [Private Data Space Fee Sponsor](/get-started/private-dataspace-fee-sponsor.md).

## Data Spaces {#dataspaces}

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Register a private data space and anchor its state. | Default |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Manage capability manifests. | Default |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Move assets between data spaces in one atomic transaction (AMX). | Default |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Manage domain endorsements. | Executor |

See [SORA Nexus Services](/blockchain/sora-nexus-services.md).

## Governance and Runtime

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Propose a protected contract deployment, a lifecycle change, or an emergency hold. | Default |
| `ProposeGlobalDataTriggerPermissionGovernance` | Propose granting or revoking a global data-trigger permission. | Default |
| `ProposeRuntimeUpgradeProposal` | Propose a runtime change set. | Default |
| `ProposeEndorsedRuntimeUpgradeProposal` | Propose a runtime change set with validator endorsements. | Activation |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | Propose SCCP, SoraFS provider, or validation-fee changes. | Default |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Start a Parliament procedure and move it forward. | Default |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Vote in a referendum. | Default |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Slash or return a governance bond. | Default |
| `RegisterCitizen`, `UnregisterCitizen` | Join or leave the citizen registry. | Default |
| `SubmitAgendaProposal` | Submit a proposal to the agenda council. | Default |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Run Parliament votes with anonymous ballots. | Activation |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Attest support for a runtime change, or restrict a faulty one. | Default |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Protect the steps that finish an open obligation across runtime changes. | Activation |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Maintain the runtime history of a network. | Activation |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Administer the runtime of a child network. | Activation |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Schedule one specific runtime activation. | Activation |

See [Governance](/blockchain/governance.md).

## Bridges

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Submit a bridge proof and record its receipt. | Default |
| `InitializeSccpV1` | Set up the SORA Cross-Chain Protocol (SCCP). The other SCCP instructions need it. | Genesis |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | Send and settle SCCP messages. | Default |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | Update an SCCP light client, or report conflicting headers. | Default |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Report forged SCCP messages. | Default |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | Pause an SCCP route quickly. | Default |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Fund a route reconciliation, or prove a key rotation. | Activation |

## Soracloud

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Deploy and update services. | Default |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Manage service configuration, secrets, and state. | Default |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Record service execution and usage. | Default |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Manage Inrou hosts and replicas. | Default |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Run agents. | Default |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Manage agent spending and messages. | Default |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Track training jobs. | Default |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Manage models and weights. | Default |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Share the lease of a hosted model. | Default |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Compute on encrypted data. | Default |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Ordered mailbox. | Closed |

## SoraFS

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Manage pinned content. | Default |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Set up a storage provider. | Default |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | Propose changes to SoraFS authorities. | Activation |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Declare and dispute storage capacity. | Default |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Manage replication orders. | Default |
| `SetPricingSchedule`, `UpsertProviderCredit` | Set prices and provider credit. | Default |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Trade storage in the orderbook. | Default |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Manage provider reserves and rent. | Default |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Repair stored data. | Default |
| `ApplySorafsRepairV1` | Select the repair definitions and start SoraFS repair, once per network. | Activation |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Record storage-proof outcomes. | Default |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | Manage PoP credentials. | Default |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Record provider reputation. | Default |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Run moderation cases. | Default |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Manage stream-token and release authorities. | Default |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Provider ownership, release-manifest, and topology authorities. | Closed |

## Content, SoraDNS, and Musubi Packages

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Publish or retire a content bundle. | Genesis, or later once governance activates content publishing |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | Manage the SoraDNS resolver directory. | Genesis |
| `SubmitDirectoryDraft` | Submit a SoraDNS directory draft. | Executor |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | Publish a [Musubi](/guide/tutorials/musubi.md) package. | Default |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Maintain packages and the registry. | Executor |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Manage package maintainers. | Executor |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Manage global package aliases. | Executor |

## Calls, VPN, Games, Oracles, and Offline Money

| Instructions | Purpose | Availability |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | Run [Kaigi](/guide/tutorials/kaigi.md) calls. | Default |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Manage Kaigi relays. | Default |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Use per-member media keys and paid calls. | Activation |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | Pay for a [VPN](/guide/security/vpn.md) lease. | Default |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Verify proofs of program execution. | Default |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Run a game session and settle its stakes. | Default |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Checkpoint and settle a Stock replay session. | Activation |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Split a game across ledgers and move units between them. | Activation |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Run oracle feeds. | Executor |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Bind social accounts and send rewards to them. | Executor |
| `KagemushaWalletLedgerV1` | Load and redeem KAGEMUSHA offline money. | Default |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Redeem KAGEMUSHA money with Spartan proofs. | Activation |

For the node-authoritative schema and a command that captures it, see [Data Model Schema](./data-model-schema.md).

::: details Diagram: Core Instruction Families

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
