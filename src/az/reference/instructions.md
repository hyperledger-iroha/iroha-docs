---
translation_locale: az
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha xüsusi təlimatları {#iroha-special-instructions}

Iroha Special Instruction (ISI) reyestrin vəziyyətini dəyişən tipli əmrdir. Bu səhifədə məlumat modelinə daxil olan bütün təlimatlar sadalanır ki, SDK ilə istifadə ediləcək dəqiq adı tapa biləsiniz. Nümunələr və tövsiyələr üçün [Təlimatlar](/az/blockchain/instructions.md) səhifəsinə baxın.

## Əlçatanlıq {#availability}

Təlimat məlumat modelində ola, lakin hər şəbəkədə istifadəyə yararlı olmaya bilər. Aşağıdakı cədvəllərdə standart icraçı üçün bu dəyərlər işlənir:

| Əlçatanlıq | Mənası |
| --- | --- |
| Standart | [İcazələrə](/az/reference/permissions.md) uyğun olmaq şərti ilə istənilən şəbəkə təlimatı qəbul edir. |
| Genezis | Şəbəkə təlimatı yalnız genezis blokunda qəbul edir. |
| Aktivləşdirmə | İdarəetmə ilə təsdiqlənən dəyişikliklər dəsti həmin funksiyanı aktivləşdirənə qədər şəbəkə təlimatı rədd edir. |
| İcraçı | Standart icraçı təlimatı rədd edir. Şəbəkədə onu qəbul edən icraçı quraşdırılmalıdır. |
| Qapalı | Məlumat modeli təlimatı dekodlaşdıra bilir, lakin heç bir şəbəkə onu icra edə bilmir. |

## Əsas təlimatlar {#core-instructions}

`RegisterBox` kimi qutular bir əməliyyatı bir neçə obyekt tipi üzrə birləşdirir. Onların hamısı standart olaraq əlçatandır.

| Təlimat | Variantlar |
| --- | --- |
| [`RegisterBox`](/az/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/az/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/az/blockchain/instructions.md#mint-burn) | `Asset` miqdarı, `TriggerRepetitions` |
| [`BurnBox`](/az/blockchain/instructions.md#mint-burn) | `Asset` miqdarı, `TriggerRepetitions` |
| [`TransferBox`](/az/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` miqdarı, `Nft` |
| [`TransferAssetBatch`](/az/blockchain/instructions.md#transfer) | bir təlimatda bir neçə aktiv köçürməsi |
| [`SetKeyValueBox`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` metaməlumatı |
| [`RemoveKeyValueBox`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` metaməlumatı |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | bir aktiv balansının metaməlumatı |
| [`GrantBox`](/az/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/az/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/az/blockchain/instructions.md#setparameter) | zəncir parametrinin yenilənməsi |
| [`ExecuteTrigger`](/az/blockchain/instructions.md#executetrigger) | triggerin icrası |
| [`Upgrade`](/az/blockchain/instructions.md#other-instructions) | icraçının yenilənməsi |
| [`Log`](/az/blockchain/instructions.md#other-instructions) | icraçının loq yazısı |
| [`CustomInstruction`](/az/blockchain/instructions.md#other-instructions) | İcraçının müəyyən etdiyi JSON məzmunu. Standart icraçı yalnız çoximzalı hesablara aid məzmunu qəbul edir. |
| `Keepalive` | vaxtı artıq çatmış idarəetmə və ya körpü işini tətbiq edən blok tələb edir |

Ümumi `Register<Domain>` məzmunu genezis bloku üçün ayrılıb. Genezisdən sonra domenləri `EnsureAlias` ilə yaradın.

Reyestrdə `InvalidInstruction` da görünür. O, qovşağın dekodlaşdıra bilmədiyi təlimatı əvəz edən şərti addır. Onu heç vaxt göndərməyin.

## Hesablar və ləqəblər {#accounts-and-aliases}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `EnsureAlias` | Domeni, məlumat məkanı ləqəbini və ya hesab ləqəbini yaradır və ya düzəldir. | Standart |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Ləqəbin icarəsini əl ilə və ya avtomatik yeniləyir. | Standart |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Ləqəbi başqa hesaba yönəldir və ya hesabın əsas ləqəbini seçir. | Standart |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Ləqəbi aktiv tərifinə və ya müqaviləyə bağlayır. | Standart |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Çoximzalı hesabın üzvlərini və ya kvorumunu dəyişir. | Standart |
| `ReplaceAccountController` | Hesabı idarə edən açarı və ya çoximzalı siyasəti əvəz edir. | Standart |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Hesabı bərpa edə bilən qəyyumları seçir. | Standart |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Bir hesab bərpasını həyata keçirir. | Standart |
| `SetAccountSigningKeyV1` | Zəncirdənkənar imza açarını quraşdırır və ya geri alır. | Aktivləşdirmə |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Hesaba işarə edən məxfi identifikatorları, məsələn, e-poçt ünvanını idarə edir. | Standart |

Bax: [Hesablar](/az/blockchain/accounts.md) və [Domenlər](/az/blockchain/domains.md).

## Aktivlər {#assets}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Birbaşa məlumat məkanına məxsus aktiv tərifini qeydiyyatdan keçirir. | Standart |
| `SetAssetTransferAvailability` | Bir hesab üçün daxil olan və çıxan köçürmələri aktivləşdirir və ya söndürür. | Standart |
| `SetAssetTransferBlacklist` | Bir hesabdan çıxan köçürmələri bloklayır və ya onlara icazə verir. | Standart |
| `SetAssetTransferControl` | Çıxan köçürmələr üçün günlük, həftəlik və aylıq limitlər təyin edir. | Standart |
| `SetAssetHoldingLimit` | Bir hesabın saxlaya biləcəyi ən böyük balansı təyin edir. | Standart |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Hər şəxs üçün bir günlük limiti olan aktiv buraxır. | Standart |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Eyni şəxsin bütün hesablarına bir siyasət tətbiq edir. | Standart |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Aktivin hər sahibinin təsnif edilməsini tələb edir. | Standart |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Pulqabıları maliyyə qurumları ilə əlaqələndirir və vəsaiti əlaqəli quruma köçürür. | Standart |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Qurumun qeydi uyğun gəlmədikdə tranzaksiyanı uğursuz edir. | Standart |
| `InitializeAssetEscrowReadScopeV1` | Aktivi elə hazırlayır ki, sahibi onun bütün eskroularını sadalaya bilsin. | Standart |

Bax: [Aktivlər](/az/blockchain/assets.md) və [Maliyyə alətləri](/az/blockchain/financial-instruments.md).

## Eskrou {#escrow}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| [Daxili aktiv eskrousu](/az/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Standart |
| [Ümumi aktiv kilidləri](/az/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Standart |
| [Şərti eskrou](/az/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Standart |
| [Müqavilənin idarə etdiyi kilidlər](/az/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Standart, müqavilədən |

## Maliyyə alətləri {#financial-instruments}

Hər ailə [Maliyyə alətləri](/az/blockchain/financial-instruments.md) səhifəsində izah olunur.

| Təlimat | Variantlar | Əlçatanlıq |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Standart |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Standart |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Standart |
| [`RwaInstructionBox`](/az/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | İcraçı |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | İcraçı |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | İcraçı |

## Smart müqavilələr {#smart-contracts}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Müqavilənin baytkodunu, sonra isə manifestini saxlayır. | Standart |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Böyük baytkodu hissə-hissə yükləyir. | Standart |
| `RemoveSmartContractBytes` | İstifadə olunmayan baytkodu silir. | Standart |
| `CommitContractDeployment` | Saxlanılan kodu yeni və ya mövcud müqavilə ünvanında yerləşdirir. | Standart |
| `ActivateContractInstance`, `DeactivateContractInstance` | Kodu müqavilə ünvanına bağlayır və ya onu dayandırır. | Standart |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Müqaviləni başqa sahibə keçirir. | Standart |
| `SetContractParliamentDelegation` | Parlamentə müqaviləni yeniləmək və ya dayandırmaq imkanı verir və ya bu imkanı geri alır. | Standart |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | İcra zamanı aktiv olan koddan istifadə edən triggeri və ya çoximzalı təklifi qeydiyyatdan keçirir. | Aktivləşdirmə |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | C10 icra mühiti xidməti üçün kodu və triggerləri qeydiyyatdan keçirir. | Aktivləşdirmə |

Bax: [Smart müqavilələr](/az/blockchain/smart-contracts.md).

## Məxfi hesablaşma və mübadilələr {#private-settlement-and-swaps}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| [Atomik məxfi hesablaşma](/az/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Standart, lakin qovşaqda bu funksiya söndürülüb |
| Doldurmalı hesablaşma fondları | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Aktivləşdirmə |
| Məxfi mübadilələr | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Aktivləşdirmə |

## Məxfilik və sıfır bilik sübutları {#privacy-and-zero-knowledge-proofs}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Sübutu yoxlayıb qeydini saxlayır və ya köhnə qeydləri silir. | Standart |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Yoxlama açarlarını idarə edir. | Genezis |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Aktivin konfidensial şəkildə necə saxlanıla biləcəyini seçir. | Genezis |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Sıfır bilik sübutları ilə seçki keçirir. | İcraçı |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Konfidensial parametrləri idarə edir. | İcraçı |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Məxfilik protokoluna sübut göndərir. | Standart |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Kökləri dərc edir, siyasət və ya limit dəyişikliklərini planlaşdırır. | Standart |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Məxfilik protokolunun başlanğıc vəziyyətini yaradır. | Standart |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE siyasətlərini idarə edir. | Standart |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern emitent siyasətlərini idarə edir. | Standart |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega emitentlərini idarə edir. | Standart |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 etibar dayaqlarını idarə edir. | Standart |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 sertifikat siyasətlərini idarə edir. | Standart |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | zk-X.509 üzrə geri alınmış sertifikatların siyahılarını idarə edir. | Standart |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood fondunu işlədir. | Aktivləşdirmə |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/az/blockchain/ram-lfe.md) proqramlarını idarə edir. | Standart |

Bax: [Anonim tranzaksiyalar](/az/blockchain/anonymous-transactions.md).

## Qovşaqlar, steykinq və komissiyalar {#peers-staking-and-fees}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Komitə qovşağını sahiblik sübutu ilə qeydiyyatdan keçirir. | Standart |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Konsensus açarlarını idarə edir. | Standart |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Açıq zolağın validatorları sırasına qoşulur, orada işləyir və oradan çıxır. | Standart |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Steyk qoyur, steyki geri götürür və mükafatları alır. | Standart |
| `SlashPublicLaneValidator` | Validatorun steykindən cərimə tutur. | Genezis |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Digər hesabların komissiyalarını ödəyən proqramı idarə edir. | Standart |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Sponsor proqramının benefisiarlarını və vəsaitini idarə edir. | Standart |

Bax: [Steykinq](/az/blockchain/staking.md) və [Özəl məlumat məkanının komissiya sponsoru](/az/get-started/private-dataspace-fee-sponsor.md).

## Məlumat məkanları {#dataspaces}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Özəl məlumat məkanını qeydiyyatdan keçirir və onun vəziyyətini reyestrə bağlayır. | Standart |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | İmkan manifestlərini idarə edir. | Standart |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Aktivləri bir atomik tranzaksiyada (AMX) məlumat məkanları arasında köçürür. | Standart |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Domenlərə verilən dəstək bəyanatlarını idarə edir. | İcraçı |

Bax: [SORA Nexus xidmətləri](/az/blockchain/sora-nexus-services.md).

## İdarəetmə və icra mühiti {#governance-and-runtime}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Qorunan müqavilənin yerləşdirilməsini, həyat dövrü dəyişikliyini və ya fövqəladə dayandırmanı təklif edir. | Standart |
| `ProposeGlobalDataTriggerPermissionGovernance` | Qlobal məlumat triggeri icazəsinin verilməsini və ya geri alınmasını təklif edir. | Standart |
| `ProposeRuntimeUpgradeProposal` | İcra mühiti üçün dəyişikliklər dəsti təklif edir. | Standart |
| `ProposeEndorsedRuntimeUpgradeProposal` | İcra mühiti üçün validatorların dəstəklədiyi dəyişikliklər dəsti təklif edir. | Aktivləşdirmə |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP, SoraFS provayderi və ya yoxlama komissiyası üzrə dəyişikliklər təklif edir. | Standart |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Parlament prosedurunu başladır və irəlilədir. | Standart |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Referendumda səs verir. | Standart |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | İdarəetmə girovundan cərimə tutur və ya girovu qaytarır. | Standart |
| `RegisterCitizen`, `UnregisterCitizen` | Vətəndaş reyestrinə qoşulur və ya oradan çıxır. | Standart |
| `SubmitAgendaProposal` | Gündəlik şurasına təklif göndərir. | Standart |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Anonim bülletenlərlə Parlament səsverməsi keçirir. | Aktivləşdirmə |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | İcra mühiti dəyişikliyinin dəstəkləndiyini attestasiya edir və ya nasaz dəyişikliyi məhdudlaşdırır. | Standart |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Yerinə yetirilməmiş öhdəliyi tamamlayan addımları icra mühiti dəyişiklikləri zamanı qoruyur. | Aktivləşdirmə |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Şəbəkənin icra mühiti tarixçəsini aparır. | Aktivləşdirmə |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Törəmə şəbəkənin icra mühitini idarə edir. | Aktivləşdirmə |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | İcra mühitinin bir konkret aktivləşdirilməsini planlaşdırır. | Aktivləşdirmə |

Bax: [İdarəetmə](/az/blockchain/governance.md).

## Körpülər {#bridges}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Körpü sübutunu göndərir və qəbzini qeyd edir. | Standart |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) protokolunu qurur. Digər SCCP təlimatları üçün o lazımdır. | Genezis |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP mesajlarını göndərir və onlar üzrə hesablaşma aparır. | Standart |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP yüngül müştərisini yeniləyir və ya ziddiyyətli başlıqları bildirir. | Standart |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Saxta SCCP mesajlarını bildirir. | Standart |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP marşrutunu tez dayandırır. | Standart |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Marşrut üzrə uzlaşdırmanı maliyyələşdirir və ya açar rotasiyasını sübut edir. | Aktivləşdirmə |

## Soracloud {#soracloud}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Xidmətləri yerləşdirir və yeniləyir. | Standart |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Xidmətin konfiqurasiyasını, gizli məlumatlarını və vəziyyətini idarə edir. | Standart |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Xidmətin icrasını və istifadəsini qeyd edir. | Standart |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou serverlərini və replikalarını idarə edir. | Standart |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Agentləri işlədir. | Standart |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Agentlərin xərclərini və mesajlarını idarə edir. | Standart |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Təlim işlərini izləyir. | Standart |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Modelləri və çəkiləri idarə edir. | Standart |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Hostinqdə olan modelin icarəsini bölüşür. | Standart |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Şifrələnmiş verilənlər üzərində hesablama aparır. | Standart |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Sıralı poçt qutusu. | Qapalı |

## SoraFS {#sorafs}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Bərkidilmiş məzmunu idarə edir. | Standart |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Saxlama provayderini quraşdırır. | Standart |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS-in səlahiyyətli hesabları üzrə dəyişikliklər təklif edir. | Aktivləşdirmə |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Saxlama tutumunu bəyan edir və ona etiraz edir. | Standart |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Replikasiya sifarişlərini idarə edir. | Standart |
| `SetPricingSchedule`, `UpsertProviderCredit` | Qiymətləri və provayder kreditini təyin edir. | Standart |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Sifarişlər siyahısında saxlama xidmətinin alqı-satqısını aparır. | Standart |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Provayder rezervlərini və icarə haqqını idarə edir. | Standart |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Saxlanılan verilənləri bərpa edir. | Standart |
| `ApplySorafsRepairV1` | Bərpa təriflərini seçir və SoraFS bərpasını hər şəbəkədə bir dəfə başladır. | Aktivləşdirmə |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Saxlama sübutlarının nəticələrini qeyd edir. | Standart |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP etimadnamələrini idarə edir. | Standart |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Provayderlərin nüfuzunu qeyd edir. | Standart |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Moderasiya işlərini aparır. | Standart |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Axın tokenləri və buraxılış üzrə səlahiyyətli hesabları idarə edir. | Standart |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Provayder sahibliyi, buraxılış manifesti və topologiya üzrə səlahiyyətli hesablar. | Qapalı |

## Məzmun, SoraDNS və Musubi paketləri {#content-soradns-and-musubi-packages}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Məzmun dəstini dərc edir və ya istifadədən çıxarır. | Genezis və ya sonra, idarəetmə məzmun dərcini aktivləşdirdikdə |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS həlledicilərinin kataloqunu idarə edir. | Genezis |
| `SubmitDirectoryDraft` | SoraDNS kataloqunun qaralamasını göndərir. | İcraçı |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/az/guide/tutorials/musubi.md) paketini dərc edir. | Standart |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Paketlərə və paket reyestrinə qulluq edir. | İcraçı |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Paketlərə cavabdeh şəxsləri idarə edir. | İcraçı |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Qlobal paket ləqəblərini idarə edir. | İcraçı |

## Zənglər, VPN, oyunlar, orakullar və oflayn pul {#calls-vpn-games-oracles-and-offline-money}

| Təlimatlar | Təyinatı | Əlçatanlıq |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/az/guide/tutorials/kaigi.md) zənglərini aparır. | Standart |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi retranslyatorlarını idarə edir. | Standart |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Hər üzv üçün ayrıca media açarından və ödənişli zənglərdən istifadə edir. | Aktivləşdirmə |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/az/guide/security/vpn.md) icarəsinin haqqını ödəyir. | Standart |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Proqram icrasının sübutlarını yoxlayır. | Standart |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Oyun sessiyasını aparır və qoyulan məbləğlər üzrə hesablaşır. | Standart |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock təkrar icra sessiyası üçün nəzarət nöqtəsi yaradır və hesablaşma aparır. | Aktivləşdirmə |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Oyunu reyestrlər arasında bölür və oyun vahidlərini onların arasında köçürür. | Aktivləşdirmə |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Orakul məlumat axınlarını işlədir. | İcraçı |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Sosial şəbəkə hesablarını bağlayır və onlara mükafat göndərir. | İcraçı |
| `KagemushaWalletLedgerV1` | KAGEMUSHA oflayn pulunu yükləyir və reyestr balansına qaytarır. | Standart |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | KAGEMUSHA pulunu Spartan sübutları ilə reyestr balansına qaytarır. | Aktivləşdirmə |

Qovşağın mötəbər sxemi və onu əldə edən əmr üçün [Məlumat modelinin sxemi](./data-model-schema.md) səhifəsinə baxın.

::: details Diaqram: əsas təlimat ailələri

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
