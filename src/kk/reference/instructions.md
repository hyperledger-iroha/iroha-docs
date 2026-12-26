---
translation_locale: kk
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha арнайы нұсқаулары {#iroha-special-instructions}

Iroha арнайы нұсқауы (ISI) — тізілім күйін өзгертетін типтелген пәрмен. Бұл бетте деректер моделіне кіріктірілген барлық нұсқау тізілген, сондықтан SDK арқылы пайдаланатын дәл атауды таба аласыз. Мысалдар мен ұсынымдарды [Нұсқаулар](/kk/blockchain/instructions.md) бетінен қараңыз.

## Қолжетімділік {#availability}

Нұсқау деректер моделінде бар болса да, оны әр желіде пайдалану мүмкін болмауы ықтимал. Төмендегі кестелерде әдепкі орындаушы модульге қатысты мына мәндер қолданылады:

| Қолжетімділік | Мағынасы |
| --- | --- |
| Әдепкі | Кез келген желі нұсқауды [рұқсаттарға](/kk/reference/permissions.md) сәйкес қабылдайды. |
| Генезис | Желі нұсқауды тек генезис блогында қабылдайды. |
| Белсендіру | Басқарылатын өзгерістер жинағы мүмкіндікті белсендірмейінше, желі нұсқауды қабылдамайды. |
| Орындаушы модуль | Әдепкі орындаушы модуль нұсқауды қабылдамайды. Желі оны қабылдайтын орындаушы модульді орнатуы тиіс. |
| Жабық | Деректер моделі нұсқауды декодтай алады, бірақ оны ешбір желі орындай алмайды. |

## Негізгі нұсқаулар {#core-instructions}

`RegisterBox` сияқты орамалар бір операцияны бірнеше нысан түрі бойынша топтастырады. Олардың бәрі әдепкі бойынша қолжетімді.

| Нұсқау | Нұсқалары |
| --- | --- |
| [`RegisterBox`](/kk/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/kk/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/kk/blockchain/instructions.md#mint-burn) | `Asset` мөлшері, `TriggerRepetitions` |
| [`BurnBox`](/kk/blockchain/instructions.md#mint-burn) | `Asset` мөлшері, `TriggerRepetitions` |
| [`TransferBox`](/kk/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` мөлшері, `Nft` |
| [`TransferAssetBatch`](/kk/blockchain/instructions.md#transfer) | бір нұсқаудағы бірнеше актив аударымы |
| [`SetKeyValueBox`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` метадеректері |
| [`RemoveKeyValueBox`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` метадеректері |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | бір актив балансының метадеректері |
| [`GrantBox`](/kk/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/kk/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/kk/blockchain/instructions.md#setparameter) | тізбек параметрін жаңарту |
| [`ExecuteTrigger`](/kk/blockchain/instructions.md#executetrigger) | триггерді орындау |
| [`Upgrade`](/kk/blockchain/instructions.md#other-instructions) | орындаушы модульді жаңарту |
| [`Log`](/kk/blockchain/instructions.md#other-instructions) | орындаушы модульдің лог жазбасы |
| [`CustomInstruction`](/kk/blockchain/instructions.md#other-instructions) | орындаушы модуль анықтайтын JSON мазмұны. Әдепкі орындаушы модуль тек көп қолтаңба мазмұндарын қабылдайды. |
| `Keepalive` | орындалу мерзімі келген басқару немесе көпір жұмысын қолданатын блокты сұрайды |

Жалпылама `Register<Domain>` мазмұны генезис блогына ғана арналған. Генезистен кейін домендерді `EnsureAlias` арқылы жасаңыз.

Тізбеде `InvalidInstruction` те бар. Ол — түйін декодтай алмаған нұсқаудың орнын білдіретін толтырғыш. Оны ешқашан жібермеңіз.

## Аккаунттар және бүркеншік аттар {#accounts-and-aliases}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `EnsureAlias` | Доменді, деректер кеңістігінің бүркеншік атын немесе аккаунттың бүркеншік атын жасау не түзету. | Әдепкі |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Бүркеншік атты жалға алу мерзімін қолмен немесе автоматты түрде ұзарту. | Әдепкі |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Бүркеншік атты басқа аккаунтқа бағыттау немесе аккаунттың негізгі бүркеншік атын таңдау. | Әдепкі |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Бүркеншік атты актив анықтамасына немесе келісімшартқа байлау. | Әдепкі |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Көп қолтаңбалы аккаунттың мүшелерін немесе кворумын өзгерту. | Әдепкі |
| `ReplaceAccountController` | Аккаунтты басқаратын кілтті немесе көп қолтаңба саясатын ауыстыру. | Әдепкі |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Аккаунтты қалпына келтіре алатын қамқоршыларды таңдау. | Әдепкі |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Аккаунтты бір рет қалпына келтіру процесін жүргізу. | Әдепкі |
| `SetAccountSigningKeyV1` | Блокчейннен тыс қол қою кілтін орнату немесе қайтарып алу. | Белсендіру |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Аккаунтқа сілтейтін құпия идентификаторларды, мысалы электрондық пошта мекенжайын, басқару. | Әдепкі |

[Аккаунттар](/kk/blockchain/accounts.md) және [Домендер](/kk/blockchain/domains.md) бөлімдерін қараңыз.

## Активтер {#assets}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Тікелей деректер кеңістігіне тиесілі актив анықтамасын тіркеу. | Әдепкі |
| `SetAssetTransferAvailability` | Бір аккаунттың кіріс және шығыс аударымдарын қосу немесе өшіру. | Әдепкі |
| `SetAssetTransferBlacklist` | Бір аккаунттың шығыс аударымдарын бұғаттау немесе рұқсат ету. | Әдепкі |
| `SetAssetTransferControl` | Шығыс аударымдардың күндік, апталық және айлық шектеулерін орнату. | Әдепкі |
| `SetAssetHoldingLimit` | Бір аккаунт ұстай алатын ең үлкен балансты орнату. | Әдепкі |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Әр адамға бір күндік шектеуі бар активті шығару. | Әдепкі |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Бір адамның барлық аккаунтына бір саясатты қолдану. | Әдепкі |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Активтің әрбір ұстаушысының жіктелуін талап ету. | Әдепкі |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Әмияндарды қаржы институттарымен байланыстыру және қаражатты байланыстырылған институтқа аудару. | Әдепкі |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Институт жазбасы сәйкес келмесе, транзакцияны сәтсіз аяқтау. | Әдепкі |
| `InitializeAssetEscrowReadScopeV1` | Активті оның иесі барлық эскроуын тізіп шығара алатындай етіп дайындау. | Әдепкі |

[Активтер](/kk/blockchain/assets.md) және [Қаржы құралдары](/kk/blockchain/financial-instruments.md) бөлімдерін қараңыз.

## Эскроу {#escrow}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| [Активтерге арналған кіріктірілген эскроу](/kk/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Әдепкі |
| [Активтердің жалпылама құлыптары](/kk/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Әдепкі |
| [Шартты эскроу](/kk/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Әдепкі |
| [Келісімшарт басқаратын құлыптар](/kk/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Әдепкі, келісімшарттан |

## Қаржы құралдары {#financial-instruments}

[Қаржы құралдары](/kk/blockchain/financial-instruments.md) беті әр топты түсіндіреді.

| Нұсқау | Нұсқалары | Қолжетімділік |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Әдепкі |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Әдепкі |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Әдепкі |
| [`RwaInstructionBox`](/kk/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Орындаушы модуль |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Орындаушы модуль |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Орындаушы модуль |

## Смарт-келісімшарттар {#smart-contracts}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Келісімшарттың байт-кодын, содан кейін манифестін сақтау. | Әдепкі |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Үлкен байт-кодты бөлшектеп жүктеу. | Әдепкі |
| `RemoveSmartContractBytes` | Пайдаланылмайтын байт-кодты алып тастау. | Әдепкі |
| `CommitContractDeployment` | Сақталған кодты жаңа немесе бар келісімшарт мекенжайында орналастыру. | Әдепкі |
| `ActivateContractInstance`, `DeactivateContractInstance` | Кодты келісімшарт мекенжайына байлау немесе оның жұмысын тоқтата тұру. | Әдепкі |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Келісімшартты басқа иеге өткізу. | Әдепкі |
| `SetContractParliamentDelegation` | Парламентке келісімшартты жаңартуға немесе тоқтата тұруға рұқсат беру не ол рұқсатты алып тастау. | Әдепкі |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Орындалу сәтінде белсенді кодты пайдаланатын триггерді немесе көп қолтаңбалы ұсынысты тіркеу. | Белсендіру |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | C10 орындау ортасы қызметіне арналған код пен триггерлерді тіркеу. | Белсендіру |

[Смарт-келісімшарттар](/kk/blockchain/smart-contracts.md) бөлімін қараңыз.

## Құпия есеп айырысу және своптар {#private-settlement-and-swaps}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| [Атомарлық құпия есеп айырысу](/kk/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Әдепкі, бірақ түйіндегі мүмкіндік өшірулі |
| Тұрақты өлшемге дейін толтырылған есеп айырысу пулдары | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Белсендіру |
| Құпия своптар | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Белсендіру |

## Құпиялық және нөлдік білімді дәлелдемелер {#privacy-and-zero-knowledge-proofs}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Дәлелдемені тексеріп, оның жазбасын сақтау немесе ескі жазбаларды алып тастау. | Әдепкі |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Тексеру кілттерін басқару. | Генезис |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Активті құпия түрде ұстау тәсілін таңдау. | Генезис |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Нөлдік білімді сайлау өткізу. | Орындаушы модуль |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Құпия операция параметрлерін басқару. | Орындаушы модуль |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Құпиялық протоколына дәлелдеме жіберу. | Әдепкі |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Түбірлерді жариялау және саясат немесе шектеу өзгерістерін жоспарлау. | Әдепкі |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Құпиялық протоколының бастапқы күйін жасау. | Әдепкі |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE саясаттарын басқару. | Әдепкі |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern эмитенттерінің саясаттарын басқару. | Әдепкі |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega эмитенттерін басқару. | Әдепкі |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 сенім тіректерін басқару. | Әдепкі |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 сертификат саясаттарын басқару. | Әдепкі |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | zk-X.509 қайтарып алынған сертификаттар тізімдерін басқару. | Әдепкі |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood пулын жүргізу. | Белсендіру |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/kk/blockchain/ram-lfe.md) бағдарламаларын басқару. | Әдепкі |

[Анонимді транзакциялар](/kk/blockchain/anonymous-transactions.md) бөлімін қараңыз.

## Түйіндер, стейкинг және комиссиялар {#peers-staking-and-fees}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Комитет түйінін кілтке иелік дәлелдемесімен тіркеу. | Әдепкі |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Консенсус кілттерін басқару. | Әдепкі |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Жалпыға ашық жолаққа валидатор ретінде қосылу, жұмыс істеу және одан шығу. | Әдепкі |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Стейкке салу, стейктен шығару және сыйақы алу. | Әдепкі |
| `SlashPublicLaneValidator` | Валидаторға слэшинг қолдану. | Генезис |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Басқа аккаунттардың комиссиясын төлейтін бағдарламаны басқару. | Әдепкі |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Демеуші бағдарламасының алушылары мен қаражатын басқару. | Әдепкі |

[Стейкинг](/kk/blockchain/staking.md) және [Жабық деректер кеңістігінің комиссия демеушісі](/kk/get-started/private-dataspace-fee-sponsor.md) бөлімдерін қараңыз.

## Деректер кеңістіктері {#dataspaces}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Жабық деректер кеңістігін тіркеу және оның күйін тізілімге байлау. | Әдепкі |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Мүмкіндік манифестерін басқару. | Әдепкі |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Активтерді деректер кеңістіктері арасында бір атомарлық транзакциямен (AMX) жылжыту. | Әдепкі |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Домен растамаларын басқару. | Орындаушы модуль |

[SORA Nexus қызметтері](/kk/blockchain/sora-nexus-services.md) бөлімін қараңыз.

## Басқару және орындау ортасы {#governance-and-runtime}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Қорғалған келісімшартты орналастыруды, оның өмірлік циклін өзгертуді немесе төтенше тоқтата тұруды ұсыну. | Әдепкі |
| `ProposeGlobalDataTriggerPermissionGovernance` | Жаһандық деректер триггері рұқсатын беруді немесе қайтарып алуды ұсыну. | Әдепкі |
| `ProposeRuntimeUpgradeProposal` | Орындау ортасының өзгерістер жинағын ұсыну. | Әдепкі |
| `ProposeEndorsedRuntimeUpgradeProposal` | Орындау ортасының өзгерістер жинағын валидаторлар растамаларымен ұсыну. | Белсендіру |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP, SoraFS провайдері немесе валидация комиссиясы бойынша өзгерістер ұсыну. | Әдепкі |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Парламент рәсімін бастау және оны келесі кезеңге өткізу. | Әдепкі |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Референдумда дауыс беру. | Әдепкі |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Басқару кепіліне слэшинг қолдану немесе оны қайтару. | Әдепкі |
| `RegisterCitizen`, `UnregisterCitizen` | Азаматтар тізбесіне қосылу немесе одан шығу. | Әдепкі |
| `SubmitAgendaProposal` | Күн тәртібі кеңесіне ұсыныс жіберу. | Әдепкі |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Парламентте анонимді бюллетеньдермен дауыс беруді өткізу. | Белсендіру |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Орындау ортасы өзгерісіне қолдау бар екенін аттестаттау немесе ақаулы өзгерісті шектеу. | Әдепкі |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Орындау ортасы өзгергенде ашық міндеттемені аяқтайтын қадамдарды қорғау. | Белсендіру |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Желінің орындау ортасы тарихын жүргізу. | Белсендіру |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Еншілес желінің орындау ортасын әкімшілендіру. | Белсендіру |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Орындау ортасының нақты бір белсендірілуін жоспарлау. | Белсендіру |

[Басқару](/kk/blockchain/governance.md) бөлімін қараңыз.

## Көпірлер {#bridges}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Көпір дәлелдемесін жіберу және оның түбіртегін жазу. | Әдепкі |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) протоколын баптау. Басқа SCCP нұсқауларына ол қажет. | Генезис |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP хабарларын жіберу және олар бойынша есеп айырысу. | Әдепкі |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP жеңіл клиентін жаңарту немесе бір-біріне қайшы тақырыптар туралы хабарлау. | Әдепкі |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Жалған SCCP хабарлары туралы мәлімдеу. | Әдепкі |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP маршрутын жылдам кідірту. | Әдепкі |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Маршрутты салыстырып теңестіруді қаржыландыру немесе кілт ауыстырылғанын дәлелдеу. | Белсендіру |

## Soracloud {#soracloud}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Қызметтерді орналастыру және жаңарту. | Әдепкі |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Қызмет конфигурациясын, құпия мәндерін және күйін басқару. | Әдепкі |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Қызметтің орындалуын және пайдаланылуын жазу. | Әдепкі |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou хостары мен репликаларын басқару. | Әдепкі |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Агенттерді іске қосу. | Әдепкі |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Агенттердің шығыстары мен хабарларын басқару. | Әдепкі |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Модельді оқыту тапсырмаларын қадағалау. | Әдепкі |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Модельдер мен олардың салмақтарын басқару. | Әдепкі |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Орналастырылған модельді бірлесіп жалға алу. | Әдепкі |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Шифрланған деректермен есептеу жүргізу. | Әдепкі |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Реттелген пошта жәшігі. | Жабық |

## SoraFS {#sorafs}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Бекітіп қойылған (pin) контентті басқару. | Әдепкі |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Сақтау провайдерін баптау. | Әдепкі |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS уәкілетті аккаунттарына өзгерістер ұсыну. | Белсендіру |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Сақтау сыйымдылығын мәлімдеу және ол бойынша дау ашу. | Әдепкі |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Репликация тапсырыстарын басқару. | Әдепкі |
| `SetPricingSchedule`, `UpsertProviderCredit` | Бағаларды және провайдер кредитін орнату. | Әдепкі |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Сақтау көлемін тапсырыстар кітабы арқылы саудалау. | Әдепкі |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Провайдердің резервтері мен жалдау ақысын басқару. | Әдепкі |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Сақталған деректерді жөндеу. | Әдепкі |
| `ApplySorafsRepairV1` | Жөндеу анықтамаларын таңдап, SoraFS жөндеуін әр желіде бір рет бастау. | Белсендіру |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Сақтау дәлелдемелерінің нәтижелерін жазу. | Әдепкі |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP тіркелгі деректерін басқару. | Әдепкі |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Провайдердің беделін жазу. | Әдепкі |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Модерация істерін жүргізу. | Әдепкі |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Ағын токендері мен шығарылымдардың уәкілетті аккаунттарын басқару. | Әдепкі |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Провайдерге иелік, шығарылым манифесті мен топологияның уәкілетті аккаунттары. | Жабық |

## Контент, SoraDNS және Musubi пакеттері {#content-soradns-and-musubi-packages}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Контент бумасын жариялау немесе пайдаланудан шығару. | Генезис немесе кейінірек, басқару контент жариялауды белсендіргеннен кейін |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS резолверлерінің анықтамалығын басқару. | Генезис |
| `SubmitDirectoryDraft` | SoraDNS анықтамалығының жобасын жіберу. | Орындаушы модуль |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/kk/guide/tutorials/musubi.md) пакетін жариялау. | Әдепкі |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Пакеттер мен олардың тізбесін қолдап отыру. | Орындаушы модуль |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Пакеттерді қолдап отыратын адамдарды басқару. | Орындаушы модуль |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Пакеттердің жаһандық бүркеншік аттарын басқару. | Орындаушы модуль |

## Қоңыраулар, VPN, ойындар, оракулдар және офлайн ақша {#calls-vpn-games-oracles-and-offline-money}

| Нұсқаулар | Мақсаты | Қолжетімділік |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/kk/guide/tutorials/kaigi.md) қоңырауларын жүргізу. | Әдепкі |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi ретрансляторларын басқару. | Әдепкі |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Әр мүшеге жеке медиа кілттерін және ақылы қоңырауларды пайдалану. | Белсендіру |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/kk/guide/security/vpn.md) жалға алу ақысын төлеу. | Әдепкі |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Бағдарламаның орындалу дәлелдемелерін тексеру. | Әдепкі |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Ойын сеансын жүргізу және оның бәстері бойынша есеп айырысу. | Әдепкі |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock қайта орындау сеансының бақылау нүктесін жасау және ол бойынша есеп айырысу. | Белсендіру |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Ойынды бірнеше тізілімге бөлу және бірліктерді олардың арасында жылжыту. | Белсендіру |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Оракул деректері ағындарын жүргізу. | Орындаушы модуль |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Әлеуметтік желі аккаунттарын байлау және оларға сыйақы жіберу. | Орындаушы модуль |
| `KagemushaWalletLedgerV1` | KAGEMUSHA офлайн ақшасын толтыру және аккаунтқа қайта шығару. | Әдепкі |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | KAGEMUSHA ақшасын Spartan дәлелдемелерімен аккаунтқа қайта шығару. | Белсендіру |

Түйіннің өзі беретін негізгі схеманы және оны алатын пәрменді [Деректер моделінің схемасы](./data-model-schema.md) бетінен қараңыз.

::: details Диаграмма: негізгі нұсқау топтары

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
