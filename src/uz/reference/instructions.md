---
translation_locale: uz
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha maxsus ko‘rsatmalari {#iroha-special-instructions}

Iroha maxsus ko‘rsatmasi (ISI) — reyestr holatini o‘zgartiradigan tiplangan buyruq. SDK bilan ishlatiladigan aniq nomni topishingiz uchun bu sahifada ma’lumotlar modeliga o‘rnatilgan barcha ko‘rsatmalar keltirilgan. Misollar va tavsiyalar uchun [Ko‘rsatmalar](/uz/blockchain/instructions.md) sahifasiga qarang.

## Mavjudligi {#availability}

Ko‘rsatma ma’lumotlar modelida bo‘lsa ham, undan har bir tarmoqda foydalanib bo‘lmasligi mumkin. Quyidagi jadvallarda standart ijrochi uchun shu qiymatlar ishlatiladi:

| Mavjudligi | Ma’nosi |
| --- | --- |
| Standart | Ko‘rsatmani [ruxsatlar](/uz/reference/permissions.md) doirasida har qanday tarmoq qabul qiladi. |
| Genezis | Tarmoq ko‘rsatmani faqat genezis blokida qabul qiladi. |
| Faollashtirish | Boshqaruv tomonidan belgilangan o‘zgarishlar to‘plami tegishli funksiyani faollashtirmaguncha tarmoq ko‘rsatmani rad etadi. |
| Ijrochi | Standart ijrochi ko‘rsatmani rad etadi. Tarmoq uni qabul qiladigan ijrochini o‘rnatishi kerak. |
| Yopiq | Ma’lumotlar modeli ko‘rsatmani dekodlay oladi, lekin hech bir tarmoq uni bajara olmaydi. |

## Asosiy ko‘rsatmalar {#core-instructions}

`RegisterBox` kabi o‘ramlar bitta amalni bir nechta obyekt turi bo‘yicha birlashtiradi. Ularning hammasi standart holatda mavjud.

| Ko‘rsatma | Variantlar |
| --- | --- |
| [`RegisterBox`](/uz/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/uz/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/uz/blockchain/instructions.md#mint-burn) | `Asset` miqdori, `TriggerRepetitions` |
| [`BurnBox`](/uz/blockchain/instructions.md#mint-burn) | `Asset` miqdori, `TriggerRepetitions` |
| [`TransferBox`](/uz/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` miqdori, `Nft` |
| [`TransferAssetBatch`](/uz/blockchain/instructions.md#transfer) | bitta ko‘rsatmada bir nechta aktiv o‘tkazmasi |
| [`SetKeyValueBox`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` metama’lumotlari |
| [`RemoveKeyValueBox`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` metama’lumotlari |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | bitta aktiv balansining metama’lumotlari |
| [`GrantBox`](/uz/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/uz/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/uz/blockchain/instructions.md#setparameter) | zanjir parametrini yangilash |
| [`ExecuteTrigger`](/uz/blockchain/instructions.md#executetrigger) | triggerni bajarish |
| [`Upgrade`](/uz/blockchain/instructions.md#other-instructions) | ijrochini yangilash |
| [`Log`](/uz/blockchain/instructions.md#other-instructions) | ijrochi jurnaliga yozuv |
| [`CustomInstruction`](/uz/blockchain/instructions.md#other-instructions) | Ijrochi belgilaydigan JSON foydali yuki. Standart ijrochi faqat ko‘p imzoli foydali yuklarni qabul qiladi. |
| `Keepalive` | muddati kelgan boshqaruv yoki ko‘prik ishini qo‘llaydigan blokni so‘raydi |

Umumiy `Register<Domain>` foydali yuki genezis bloki uchun ajratilgan. Genezisdan keyin domenlarni `EnsureAlias` bilan yarating.

Registrda `InvalidInstruction` ham uchraydi. U tugun dekodlay olmagan ko‘rsatma o‘rnida turadigan belgi. Uni hech qachon yubormang.

## Hisoblar va taxalluslar {#accounts-and-aliases}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `EnsureAlias` | Domen, ma’lumotlar makoni taxallusi yoki hisob taxallusini yaratish yoki tuzatish. | Standart |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Taxallus ijarasini qo‘lda yoki avtomatik uzaytirish. | Standart |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Taxallusni boshqa hisobga yo‘naltirish yoki hisobning asosiy taxallusini tanlash. | Standart |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Taxallusni aktiv ta’rifiga yoki shartnomaga bog‘lash. | Standart |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Ko‘p imzoli hisobning a’zolarini yoki kvorumini o‘zgartirish. | Standart |
| `ReplaceAccountController` | Hisobni boshqaradigan kalit yoki ko‘p imzoli siyosatni almashtirish. | Standart |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Hisobni tiklay oladigan vasiylarni tanlash. | Standart |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Bitta hisobni tiklash jarayonini o‘tkazish. | Standart |
| `SetAccountSigningKeyV1` | Zanjirdan tashqari imzolash kalitini o‘rnatish yoki bekor qilish. | Faollashtirish |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Hisobga ishora qiladigan maxfiy identifikatorlarni, masalan, elektron pochta manzilini boshqarish. | Standart |

[Hisoblar](/uz/blockchain/accounts.md) va [Domenlar](/uz/blockchain/domains.md) sahifalariga qarang.

## Aktivlar {#assets}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Bevosita ma’lumotlar makoniga tegishli aktiv ta’rifini ro‘yxatdan o‘tkazish. | Standart |
| `SetAssetTransferAvailability` | Bitta hisob uchun kiruvchi va chiquvchi o‘tkazmalarni yoqish yoki o‘chirish. | Standart |
| `SetAssetTransferBlacklist` | Bitta hisobdan chiquvchi o‘tkazmalarni bloklash yoki ularga ruxsat berish. | Standart |
| `SetAssetTransferControl` | Kunlik, haftalik va oylik chiquvchi o‘tkazma cheklovlarini belgilash. | Standart |
| `SetAssetHoldingLimit` | Bitta hisob saqlashi mumkin bo‘lgan eng katta balansni belgilash. | Standart |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Har bir shaxsga bitta kunlik cheklov qo‘yilgan aktivni chiqarish. | Standart |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Bir shaxsning barcha hisoblariga bitta siyosatni qo‘llash. | Standart |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Aktivning har bir egasi tasniflangan bo‘lishini talab qilish. | Standart |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Hamyonlarni moliya muassasalariga bog‘lash va mablag‘ni bog‘langan muassasaga o‘tkazish. | Standart |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Muassasa yozuvi mos kelmasa, tranzaksiyani xato bilan tugatish. | Standart |
| `InitializeAssetEscrowReadScopeV1` | Aktivni egasi uning barcha eskroularini ko‘ra oladigan qilib tayyorlash. | Standart |

[Aktivlar](/uz/blockchain/assets.md) va [Moliyaviy instrumentlar](/uz/blockchain/financial-instruments.md) sahifalariga qarang.

## Eskrou {#escrow}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Standart |
| [Umumiy aktiv qulflari](/uz/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Standart |
| [Shartli eskrou](/uz/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Standart |
| [Shartnoma boshqaradigan qulflar](/uz/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Standart, shartnomadan |

## Moliyaviy instrumentlar {#financial-instruments}

[Moliyaviy instrumentlar](/uz/blockchain/financial-instruments.md) sahifasida har bir guruh tushuntirilgan.

| Ko‘rsatma | Variantlari | Mavjudligi |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Standart |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Standart |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Standart |
| [`RwaInstructionBox`](/uz/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Ijrochi |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Ijrochi |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Ijrochi |

## Aqlli shartnomalar {#smart-contracts}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Shartnoma baytkodini, keyin uning manifestini saqlash. | Standart |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Katta baytkodni qismlarga bo‘lib yuklash. | Standart |
| `RemoveSmartContractBytes` | Foydalanilmayotgan baytkodni o‘chirish. | Standart |
| `CommitContractDeployment` | Saqlangan kodni yangi yoki mavjud shartnoma manziliga joylashtirish. | Standart |
| `ActivateContractInstance`, `DeactivateContractInstance` | Kodni shartnoma manziliga bog‘lash yoki uning ishini to‘xtatib turish. | Standart |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Shartnomani boshqa egaga o‘tkazish. | Standart |
| `SetContractParliamentDelegation` | Parlamentga shartnomani yangilash yoki to‘xtatib turish huquqini berish yoki bu huquqni olib qo‘yish. | Standart |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Bajarilish paytida faol bo‘lgan koddan foydalanadigan triggerni yoki ko‘p imzoli taklifni ro‘yxatdan o‘tkazish. | Faollashtirish |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | C10 bajarish muhiti xizmati uchun kod va triggerlarni ro‘yxatdan o‘tkazish. | Faollashtirish |

[Aqlli shartnomalar](/uz/blockchain/smart-contracts.md) sahifasiga qarang.

## Maxfiy hisob-kitob va almashtirishlar {#private-settlement-and-swaps}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| [Atomik maxfiy hisob-kitob](/uz/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Standart, lekin tugun funksiyasi o‘chirilgan |
| To‘ldirilgan hisob-kitob jamg‘armalari | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Faollashtirish |
| Maxfiy almashtirishlar | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Faollashtirish |

## Maxfiylik va nol bilimli isbotlar {#privacy-and-zero-knowledge-proofs}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Isbotni tekshirib, yozuvini saqlash yoki eski yozuvlarni o‘chirish. | Standart |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Tekshirish kalitlarini boshqarish. | Genezis |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Aktivni qanday maxfiy saqlash mumkinligini tanlash. | Genezis |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Nol bilimli saylov o‘tkazish. | Ijrochi |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Maxfiylik parametrlarini boshqarish. | Ijrochi |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Maxfiylik protokoliga isbot yuborish. | Standart |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Ildizlarni e’lon qilish hamda siyosat yoki cheklov o‘zgarishlarini rejalashtirish. | Standart |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Maxfiylik protokolining boshlang‘ich holatini yaratish. | Standart |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE siyosatlarini boshqarish. | Standart |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern emitent siyosatlarini boshqarish. | Standart |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega emitentlarini boshqarish. | Standart |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 ishonch langarlarini boshqarish. | Standart |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 sertifikat siyosatlarini boshqarish. | Standart |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | zk-X.509 bekor qilish ro‘yxatlarini boshqarish. | Standart |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood jamg‘armasini ishlatish. | Faollashtirish |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/uz/blockchain/ram-lfe.md) dasturlarini boshqarish. | Standart |

[Anonim tranzaksiyalar](/uz/blockchain/anonymous-transactions.md) sahifasiga qarang.

## Tugunlar, steyking va komissiyalar {#peers-staking-and-fees}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Qo‘mita tugunini kalitga egalik isboti bilan ro‘yxatdan o‘tkazish. | Standart |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Konsensus kalitlarini boshqarish. | Standart |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Ommaviy yo‘lakka validator sifatida qo‘shilish, unda ishlash va undan chiqish. | Standart |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Steyk qo‘yish, steykni qaytarib olish va mukofotlarni yig‘ish. | Standart |
| `SlashPublicLaneValidator` | Validatorning steykidan jarima undirish. | Genezis |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Boshqa hisoblar uchun komissiya to‘laydigan dasturni boshqarish. | Standart |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Homiylik dasturining foydalanuvchilari va mablag‘ini boshqarish. | Standart |

[Steyking](/uz/blockchain/staking.md) va [Maxfiy ma’lumotlar makoni uchun komissiyalarga homiylik qilish](/uz/get-started/private-dataspace-fee-sponsor.md) sahifalariga qarang.

## Ma’lumotlar makonlari {#dataspaces}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Maxfiy ma’lumotlar makonini ro‘yxatdan o‘tkazish va uning holatini mahkamlash. | Standart |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Imkoniyatlar manifestlarini boshqarish. | Standart |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Aktivlarni ma’lumotlar makonlari o‘rtasida bitta atomik tranzaksiyada (AMX) ko‘chirish. | Standart |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Domen tasdiqlarini boshqarish. | Ijrochi |

[SORA Nexus xizmatlari](/uz/blockchain/sora-nexus-services.md) sahifasiga qarang.

## Boshqaruv va bajarish muhiti {#governance-and-runtime}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Himoyalangan shartnomani joylashtirishni, uning hayot siklini o‘zgartirishni yoki favqulodda to‘xtatishni taklif qilish. | Standart |
| `ProposeGlobalDataTriggerPermissionGovernance` | Global ma’lumotlar triggeri uchun ruxsat berishni yoki uni bekor qilishni taklif qilish. | Standart |
| `ProposeRuntimeUpgradeProposal` | Bajarish muhiti o‘zgarishlari to‘plamini taklif qilish. | Standart |
| `ProposeEndorsedRuntimeUpgradeProposal` | Bajarish muhiti o‘zgarishlari to‘plamini validatorlar tasdiqlari bilan taklif qilish. | Faollashtirish |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP, SoraFS provayderi yoki validatsiya komissiyasi bo‘yicha o‘zgarishlarni taklif qilish. | Standart |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Parlament tartib-taomilini boshlash va uni keyingi bosqichga o‘tkazish. | Standart |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Referendumda ovoz berish. | Standart |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Boshqaruv garovidan jarima undirish yoki garovni qaytarish. | Standart |
| `RegisterCitizen`, `UnregisterCitizen` | Fuqarolar registriga qo‘shilish yoki undan chiqish. | Standart |
| `SubmitAgendaProposal` | Kun tartibi kengashiga taklif yuborish. | Standart |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Parlamentda anonim byulletenlar bilan ovoz berish o‘tkazish. | Faollashtirish |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Bajarish muhiti o‘zgarishi qo‘llab-quvvatlanishini tasdiqlash yoki nosoz o‘zgarishni cheklash. | Standart |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Ochiq majburiyatni yakunlaydigan bosqichlarni bajarish muhiti o‘zgarganda ham himoya qilish. | Faollashtirish |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Tarmoqning bajarish muhiti tarixini yuritish. | Faollashtirish |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Quyi tarmoqning bajarish muhitini boshqarish. | Faollashtirish |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Bajarish muhitining bitta aniq faollashtirilishini rejalashtirish. | Faollashtirish |

[Boshqaruv](/uz/blockchain/governance.md) sahifasiga qarang.

## Ko‘priklar {#bridges}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Ko‘prik isbotini yuborish va uning kvitansiyasini qayd etish. | Standart |
| `InitializeSccpV1` | SORA zanjirlararo protokolini (SCCP) sozlash. Boshqa SCCP ko‘rsatmalari uchun u kerak. | Genezis |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP xabarlarini yuborish va ular bo‘yicha hisob-kitob qilish. | Standart |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP yengil mijozini yangilash yoki bir-biriga zid sarlavhalar haqida xabar berish. | Standart |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Soxtalashtirilgan SCCP xabarlari haqida ma’lum qilish. | Standart |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP marshrutini tezda to‘xtatib turish. | Standart |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Marshrutni solishtirib tuzatish uchun mablag‘ ajratish yoki kalitlar almashtirilganini isbotlash. | Faollashtirish |

## Soracloud {#soracloud}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Xizmatlarni joylashtirish va yangilash. | Standart |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Xizmat konfiguratsiyasi, maxfiy qiymatlari va holatini boshqarish. | Standart |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Xizmatning bajarilishi va undan foydalanishni qayd etish. | Standart |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou xostlari va replikalarini boshqarish. | Standart |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Agentlarni ishga tushirish. | Standart |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Agent xarajatlari va xabarlarini boshqarish. | Standart |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Modelni o‘qitish vazifalarini kuzatib borish. | Standart |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Modellar va ularning vaznlarini boshqarish. | Standart |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Joylashtirilgan model ijarasidan birgalikda foydalanish. | Standart |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Shifrlangan ma’lumotlar ustida hisoblash. | Standart |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Tartiblangan pochta qutisi. | Yopiq |

## SoraFS {#sorafs}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Doimiy saqlashga biriktirilgan kontentni boshqarish. | Standart |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Saqlash provayderini sozlash. | Standart |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS vakolatlariga o‘zgarishlar taklif qilish. | Faollashtirish |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Saqlash sig‘imini e’lon qilish va u bo‘yicha e’tiroz bildirish. | Standart |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Replikatsiya buyurtmalarini boshqarish. | Standart |
| `SetPricingSchedule`, `UpsertProviderCredit` | Narxlar va provayder kreditini belgilash. | Standart |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Buyurtmalar kitobida saqlash sig‘imi savdosini yuritish. | Standart |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Provayder zaxiralari va ijara haqini boshqarish. | Standart |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Saqlangan ma’lumotlarni tuzatish. | Standart |
| `ApplySorafsRepairV1` | Tuzatish ta’riflarini tanlash va SoraFS tuzatishini boshlash, har bir tarmoqda bir marta. | Faollashtirish |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Saqlash isboti natijalarini qayd etish. | Standart |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP guvohnomalarini boshqarish. | Standart |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Provayder obro‘sini qayd etish. | Standart |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Moderatsiya ishlarini yuritish. | Standart |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Oqim tokeni va reliz vakolatlarini boshqarish. | Standart |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Provayderga egalik, reliz manifesti va topologiya vakolatlari. | Yopiq |

## Kontent, SoraDNS va Musubi paketlari {#content-soradns-and-musubi-packages}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Kontent to‘plamini e’lon qilish yoki foydalanishdan chiqarish. | Genezis yoki keyinroq, boshqaruv kontent e’lon qilishni faollashtirgandan so‘ng |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS nom aniqlovchilari katalogini boshqarish. | Genezis |
| `SubmitDirectoryDraft` | SoraDNS katalogi loyihasini yuborish. | Ijrochi |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/uz/guide/tutorials/musubi.md) paketini e’lon qilish. | Standart |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Paketlar va registrni yuritish. | Ijrochi |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Paketni yurituvchi shaxslarni boshqarish. | Ijrochi |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Global paket taxalluslarini boshqarish. | Ijrochi |

## Qo‘ng‘iroqlar, VPN, o‘yinlar, orakullar va oflayn pul {#calls-vpn-games-oracles-and-offline-money}

| Ko‘rsatmalar | Vazifasi | Mavjudligi |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/uz/guide/tutorials/kaigi.md) qo‘ng‘iroqlarini o‘tkazish. | Standart |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi uzatish tugunlarini boshqarish. | Standart |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Har bir ishtirokchi uchun alohida media kalitlari va pullik qo‘ng‘iroqlardan foydalanish. | Faollashtirish |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/uz/guide/security/vpn.md) ijarasi uchun to‘lash. | Standart |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Dastur bajarilishi isbotlarini tekshirish. | Standart |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | O‘yin seansini o‘tkazish va undagi steyklar bo‘yicha hisob-kitob qilish. | Standart |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock qayta ijro seansi uchun nazorat nuqtasini yozish va hisob-kitob qilish. | Faollashtirish |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | O‘yinni bir nechta reyestrga bo‘lish va birliklarni ular o‘rtasida ko‘chirish. | Faollashtirish |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Orakul ma’lumot oqimlarini yuritish. | Ijrochi |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Ijtimoiy tarmoq hisoblarini bog‘lash va ularga mukofot yuborish. | Ijrochi |
| `KagemushaWalletLedgerV1` | KAGEMUSHA oflayn pulini yuklash va qaytarib almashtirish. | Standart |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | KAGEMUSHA pulini Spartan isbotlari bilan qaytarib almashtirish. | Faollashtirish |

Tugunning o‘zi beradigan ishonchli sxema va uni saqlab oladigan buyruq uchun [Ma’lumotlar modeli sxemasi](./data-model-schema.md) sahifasiga qarang.

::: details Diagramma: asosiy ko‘rsatmalar oilalari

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
