---
translation_locale: ba
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Махсус Iroha инструкциялары {#iroha-special-instructions}

Iroha-ның махсус инструкцияһы (ISI) — реестр торошон үҙгәрткән, тибы билдәләнгән команда. SDK менән эшләгәндә инструкцияның теүәл исемен таба алыуығыҙ өсөн был биттә мәғлүмәттәр моделенә индерелгән бөтә инструкциялар һанап үтелә. Миҫалдарҙы һәм күрһәтмәләрҙе [Инструкциялар](/ba/blockchain/instructions.md) бүлегендә ҡарағыҙ.

## Ҡулланыу мөмкинлеге {#availability}

Инструкция мәғлүмәттәр моделенә инһә лә, уны һәр селтәрҙә ҡулланып булмауы мөмкин. Түбәндәге таблицаларҙа ғәҙәттәге башҡарыусы өсөн ошо ҡиммәттәр ҡулланыла:

| Ҡулланыу мөмкинлеге | Мәғәнәһе |
| --- | --- |
| Ғәҙәттә | [Рөхсәттәр](/ba/reference/permissions.md) етерлек булһа, инструкцияны теләһә ниндәй селтәр ҡабул итә. |
| Генезис | Селтәр инструкцияны генезис блогында ғына ҡабул итә. |
| Әүҙемләштереү | Идара итеү тәртибендә раҫланған үҙгәрештәр йыйылмаһы тейешле мөмкинлекте әүҙемләштергәнсе, селтәр инструкцияны кире ҡаға. |
| Башҡарыусы | Ғәҙәттәге башҡарыусы инструкцияны кире ҡаға. Селтәрҙә уны ҡабул иткән башҡарыусыны урынлаштырырға кәрәк. |
| Ябыҡ | Мәғлүмәттәр моделе инструкцияны декодлай ала, әммә уны бер селтәр ҙә үтәй алмай. |

## Төп инструкциялар {#core-instructions}

`RegisterBox` кеүек контейнерҙар төрлө типтағы объекттарға ҡарата бер үк ғәмәлде берләштерә. Айырым күрһәтелмәһә, уларҙың барыһын да ҡулланырға мөмкин.

| Инструкция | Варианттар |
| --- | --- |
| [`RegisterBox`](/ba/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/ba/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/ba/blockchain/instructions.md#mint-burn) | `Asset` берәмектәре һаны, `TriggerRepetitions` |
| [`BurnBox`](/ba/blockchain/instructions.md#mint-burn) | `Asset` берәмектәре һаны, `TriggerRepetitions` |
| [`TransferBox`](/ba/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` берәмектәре һаны, `Nft` |
| [`TransferAssetBatch`](/ba/blockchain/instructions.md#transfer) | бер инструкцияла бер нисә актив күсереү ғәмәле |
| [`SetKeyValueBox`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` метамәғлүмәттәре |
| [`RemoveKeyValueBox`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` метамәғлүмәттәре |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | бер актив балансының метамәғлүмәттәре |
| [`GrantBox`](/ba/blockchain/instructions.md#grant-revoke) |`Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/ba/blockchain/instructions.md#grant-revoke) |`Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/ba/blockchain/instructions.md#setparameter) | Сылбыр параметрын яңыртыу |
| [`ExecuteTrigger`](/ba/blockchain/instructions.md#executetrigger) | Триггерҙы үтәү |
| [`Upgrade`](/ba/blockchain/instructions.md#other-instructions) | Башҡарыусыны яңыртыу |
| [`Log`](/ba/blockchain/instructions.md#other-instructions) | Башҡарыусы журналындағы яҙма |
| [`CustomInstruction`](/ba/blockchain/instructions.md#other-instructions) | Башҡарыусы билдәләгән JSON форматындағы файҙалы мәғлүмәттәр. Ғәҙәттәге башҡарыусы күп ҡултамға өсөн файҙалы мәғлүмәттәрҙе генә ҡабул итә. |
| `Keepalive` | идара итеүгә йәки күпергә ҡағылышлы, үтәү ваҡыты еткән ғәмәлдәрҙе башҡарған блок һорай |

Дөйөм `Register<Domain>` файҙалы мәғлүмәттәре генезис блогы өсөн генә тәғәйенләнгән. Генезис блогынан һуң домендарҙы `EnsureAlias` ярҙамында булдырығыҙ.

Реестрҙа `InvalidInstruction` да бар. Ул төйөн декодлай алмаған инструкция урынына ҡуйыла. Уны бер ҡасан да ебәрмәгеҙ.

## Аккаунттар һәм псевдонимдар {#accounts-and-aliases}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `EnsureAlias` | Доменды, мәғлүмәт киңлеге псевдонимын йәки аккаунт псевдонимын булдырыу йә төҙәтеү. | Ғәҙәттә |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Псевдонимдың ҡуртым мөҙҙәтен ҡулдан йәки автоматик рәүештә оҙайтыу. | Ғәҙәттә |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Псевдонимды икенсе аккаунтҡа бәйләү йәки аккаунттың төп псевдонимын һайлау. | Ғәҙәттә |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Псевдонимды актив билдәләмәһенә йәки контрактҡа бәйләү. | Ғәҙәттә |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Күп ҡултамғалы аккаунттың ағзаларын йәки кворумын үҙгәртеү. | Ғәҙәттә |
| `ReplaceAccountController` | Аккаунт менән идара итеү өсөн ҡулланылған асҡысты йәки күп ҡултамға сәйәсәтен алмаштырыу. | Ғәҙәттә |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Аккаунтты тергеҙә алған ышаныслы вәкилдәрҙе һайлау. | Ғәҙәттә |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Бер аккаунтты тергеҙеү процедураһын башҡарыу. | Ғәҙәттә |
| `SetAccountSigningKeyV1` | Блокчейндан тыш ҡул ҡуйыу асҡысын урынлаштырыу йәки кире алыу. | Әүҙемләштереү |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Аккаунтты күрһәткән йәшерен идентификаторҙар, мәҫәлән, электрон почта адресы менән идара итеү. | Ғәҙәттә |

[Аккаунттар](/ba/blockchain/accounts.md) һәм [Домендар](/ba/blockchain/domains.md) бүлектәрен ҡарағыҙ.

## Активтар {#assets}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Туранан-тура мәғлүмәт киңлегенә ҡараған актив билдәләмәһен теркәү. | Ғәҙәттә |
| `SetAssetTransferAvailability` | Бер аккаунтҡа күсереүҙәрҙе ҡабул итергә һәм ебәрергә рөхсәт итеү йәки быны тыйыу. | Ғәҙәттә |
| `SetAssetTransferBlacklist` | Бер аккаунттан күсереүҙәрҙе блоклау йәки уларға рөхсәт итеү. | Ғәҙәттә |
| `SetAssetTransferControl` | Ебәрелгән суммаларға көнлөк, аҙналыҡ һәм айлыҡ сиктәр ҡуйыу. | Ғәҙәттә |
| `SetAssetHoldingLimit` | Бер аккаунтта рөхсәт ителгән иң юғары балансты билдәләү. | Ғәҙәттә |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Һәр кешегә бер көнлөк сик билдәләп, актив сығарыу. | Ғәҙәттә |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Бер кешенең бөтә аккаунттарына бер үк сәйәсәтте ҡулланыу. | Ғәҙәттә |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Активҡа эйә булған һәр кемдең категорияһын билдәләүҙе талап итеү. | Ғәҙәттә |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Янсыҡтарҙы финанс ойошмаларына бәйләү һәм аҡсаны янсыҡ бәйләнгән ойошмаға күсереү. | Ғәҙәттә |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Ойошма тураһындағы яҙма тап килмәһә, транзакцияны хата менән тамамлау. | Ғәҙәттә |
| `InitializeAssetEscrowReadScopeV1` | Актив хужаһы уға ҡағылышлы бөтә эскроуҙарҙың исемлеген ала алһын өсөн активты әҙерләү. | Ғәҙәттә |

[Активтар](/ba/blockchain/assets.md) һәм [Финанс инструменттары](/ba/blockchain/financial-instruments.md) бүлектәрен ҡарағыҙ.

## Эскроу {#escrow}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Ғәҙәттә |
| [Активтарҙы дөйөм тәртиптә бикләү](/ba/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Ғәҙәттә |
| [Шартлы эскроу](/ba/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Ғәҙәттә |
| [Контракт идара иткән бикләүҙәр](/ba/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Ғәҙәттә, контракттан |

## Финанс инструменттары {#financial-instruments}

Һәр төркөм [Финанс инструменттары](/ba/blockchain/financial-instruments.md) бүлегендә аңлатыла.

| Инструкция | Варианттар | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Ғәҙәттә |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Ғәҙәттә |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Ғәҙәттә |
| [`RwaInstructionBox`](/ba/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Башҡарыусы |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Башҡарыусы |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Башҡарыусы |

## Смарт-контракттар {#smart-contracts}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Тәүҙә контракттың байт-кодын, шунан манифесын һаҡлау. | Ғәҙәттә |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Ҙур күләмле байт-кодты өлөшләп тейәү. | Ғәҙәттә |
| `RemoveSmartContractBytes` | Ҡулланылмаған байт-кодты юйыу. | Ғәҙәттә |
| `CommitContractDeployment` | Һаҡланған кодты контракттың яңы йәки ғәмәлдәге адресында йәйелдереү. | Ғәҙәттә |
| `ActivateContractInstance`, `DeactivateContractInstance` | Кодты контракт адресына бәйләү йәки уның эшен ваҡытлыса туҡтатыу. | Ғәҙәттә |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Контрактты икенсе хужаға тапшырыу. | Ғәҙәттә |
| `SetContractParliamentDelegation` | Парламентҡа контрактты яңыртырға йәки эшен ваҡытлыса туҡтатырға рөхсәт биреү йә был рөхсәтте кире алыу. | Ғәҙәттә |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Үтәлеү мәлендә әүҙем булған кодты ҡулланған триггерҙы йәки күп ҡултамғалы тәҡдимде теркәү. | Әүҙемләштереү |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | C10 башҡарыу мөхите хеҙмәте өсөн кодты һәм триггерҙарҙы теркәү. | Әүҙемләштереү |

[Смарт-контракттар](/ba/blockchain/smart-contracts.md) бүлеген ҡарағыҙ.

## Йәшерен иҫәпләшеүҙәр һәм алмашыуҙар {#private-settlement-and-swaps}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| [Атомар йәшерен иҫәпләшеү](/ba/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Ғәҙәттә, әммә төйөндә был мөмкинлек һүндерелгән |
| Өҫтәмә мәғлүмәттәр менән тулыландырылған иҫәпләшеү пулдары | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Әүҙемләштереү |
| Йәшерен алмашыуҙар | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Әүҙемләштереү |

## Конфиденциаллек һәм мәғлүмәтте асмайынса иҫбатлауҙар {#privacy-and-zero-knowledge-proofs}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Иҫбатлауҙы тикшереп, уның яҙмаһын һаҡлау йәки иҫке яҙмаларҙы юйыу. | Ғәҙәттә |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Тикшереү асҡыстары менән идара итеү. | Генезис |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Активҡа конфиденциаль рәүештә эйә булыу ысулын һайлау. | Генезис |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Мәғлүмәтте асмайынса иҫбатлауҙар ҡулланып һайлау үткәреү. | Башҡарыусы |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Конфиденциаль параметрҙар менән идара итеү. | Башҡарыусы |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Конфиденциаллек протоколына иҫбатлау ебәреү. | Ғәҙәттә |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Тамырҙарҙы баҫтырып сығарыу һәм сәйәсәтте йәки сиктәрҙе үҙгәртеүҙе планлаштырыу. | Ғәҙәттә |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Конфиденциаллек протоколының башланғыс торошон булдырыу. | Ғәҙәттә |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE сәйәсәттәре менән идара итеү. | Ғәҙәттә |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern биреүселәре сәйәсәттәре менән идара итеү. | Ғәҙәттә |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega биреүселәре менән идара итеү. | Ғәҙәттә |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 ышаныс терәктәре менән идара итеү. | Ғәҙәттә |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 сертификаттары сәйәсәттәре менән идара итеү. | Ғәҙәттә |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Кире алынған zk-X.509 сертификаттары исемлектәре менән идара итеү. | Ғәҙәттә |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood пулын эшләтеү. | Әүҙемләштереү |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/ba/blockchain/ram-lfe.md) программалары менән идара итеү. | Ғәҙәттә |

[Аноним транзакциялар](/ba/blockchain/anonymous-transactions.md) бүлеген ҡарағыҙ.

## Селтәр төйөндәре, стейкинг һәм комиссиялар {#peers-staking-and-fees}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Асҡысҡа эйә булыуҙы иҫбатлап, комитет төйөнөн теркәү. | Ғәҙәттә |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Консенсус асҡыстары менән идара итеү. | Ғәҙәттә |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Валидатор булараҡ асыҡ һыҙатҡа ҡушылыу, унда эшләү һәм унан сығыу. | Ғәҙәттә |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Өлөштө залогҡа һалыу, залогтан сығарыу һәм бүләктәрҙе алыу. | Ғәҙәттә |
| `SlashPublicLaneValidator` | Валидаторҙың залогын штраф рәүешендә кәметеү. | Генезис |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Башҡа аккаунттар өсөн комиссия түләгән программа менән идара итеү. | Ғәҙәттә |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Спонсор программаһынан файҙаланыусылар һәм программаның аҡсаһы менән идара итеү. | Ғәҙәттә |

[Стейкинг](/ba/blockchain/staking.md) һәм [Ябыҡ мәғлүмәт киңлегендә комиссияны түләүсе спонсор](/ba/get-started/private-dataspace-fee-sponsor.md) бүлектәрен ҡарағыҙ.

## Мәғлүмәт киңлектәре {#dataspaces}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Ябыҡ мәғлүмәт киңлеген теркәү һәм уның торошон беркетеү. | Ғәҙәттә |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Мөмкинлектәр манифестары менән идара итеү. | Ғәҙәттә |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Бер атомар транзакцияла (AMX) активтарҙы мәғлүмәт киңлектәре араһында күсереү. | Ғәҙәттә |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Доменды хуплау яҙмалары менән идара итеү. | Башҡарыусы |

[SORA Nexus хеҙмәттәре](/ba/blockchain/sora-nexus-services.md) бүлеген ҡарағыҙ.

## Идара итеү һәм башҡарыу мөхите {#governance-and-runtime}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Контрактты яҡланған тәртиптә йәйелдерергә, йәшәү циклын үҙгәртергә йәки ғәҙәттән тыш хәлдә эште ваҡытлыса туҡтатырға тәҡдим итеү. | Ғәҙәттә |
| `ProposeGlobalDataTriggerPermissionGovernance` | Мәғлүмәт триггеры өсөн глобаль рөхсәт бирергә йәки уны кире алырға тәҡдим итеү. | Ғәҙәттә |
| `ProposeRuntimeUpgradeProposal` | Башҡарыу мөхите өсөн үҙгәрештәр йыйылмаһын тәҡдим итеү. | Ғәҙәттә |
| `ProposeEndorsedRuntimeUpgradeProposal` | Башҡарыу мөхите өсөн үҙгәрештәр йыйылмаһын валидаторҙарҙың хуплау яҙмалары менән бергә тәҡдим итеү. | Әүҙемләштереү |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP-ға, SoraFS провайдерына йәки тикшереү комиссияһына ҡағылышлы үҙгәрештәр тәҡдим итеү. | Ғәҙәттә |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Парламент процедураһын башлау һәм уны артабанғы этапҡа күсереү. | Ғәҙәттә |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Референдумда тауыш биреү. | Ғәҙәттә |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Идара итеүҙә ҡатнашыу өсөн һалынған залогты штраф рәүешендә кәметеү йәки кире ҡайтарыу. | Ғәҙәттә |
| `RegisterCitizen`, `UnregisterCitizen` | Граждандар реестрына инеү йәки унан сығыу. | Ғәҙәттә |
| `SubmitAgendaProposal` | Көн тәртибе буйынса советҡа тәҡдим индереү. | Ғәҙәттә |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Парламентта аноним бюллетендәр менән тауыш биреүҙе үткәреү. | Әүҙемләштереү |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Башҡарыу мөхитендәге үҙгәреште хуплауҙы таныҡлау йәки хаталы үҙгәреште сикләү. | Ғәҙәттә |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Башҡарыу мөхите үҙгәргәндә үтәлеп бөтмәгән йөкләмәне тамамлау өсөн кәрәкле аҙымдарҙы һаҡлау. | Әүҙемләштереү |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Селтәрҙең башҡарыу мөхите тарихын алып барыу. | Әүҙемләштереү |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Буйһонған селтәрҙең башҡарыу мөхите менән идара итеү. | Әүҙемләштереү |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Башҡарыу мөхитендә бер аныҡ мөмкинлекте әүҙемләштереүҙе планлаштырыу. | Әүҙемләштереү |

[Идара итеү](/ba/blockchain/governance.md) бүлеген ҡарағыҙ.

## Күперҙәр {#bridges}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Күпер иҫбатлауын ебәреү һәм уның квитанцияһын теркәү. | Ғәҙәттә |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) протоколын көйләү. Ул башҡа SCCP инструкциялары өсөн кәрәк. | Генезис |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP хәбәрҙәрен ебәреү һәм улар буйынса иҫәпләшеү. | Ғәҙәттә |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP еңел клиентын яңыртыу йәки бер-береһенә ҡаршы килгән блок башлыҡтары тураһында хәбәр итеү. | Ғәҙәттә |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Ялған SCCP хәбәрҙәре тураһында хәбәр итеү. | Ғәҙәттә |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP маршрутының эшен тиҙ арала ваҡытлыса туҡтатыу. | Ғәҙәттә |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Маршрут буйынса мәғлүмәттәрҙе сағыштырып тикшереүҙе финанслау йәки асҡыстарҙы алмаштырыуҙы иҫбатлау. | Әүҙемләштереү |

## Soracloud {#soracloud}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Хеҙмәттәрҙе йәйелдереү һәм яңыртыу. | Ғәҙәттә |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Хеҙмәттең конфигурацияһы, йәшерен мәғлүмәттәре һәм торошо менән идара итеү. | Ғәҙәттә |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Хеҙмәттең башҡарылыуын һәм унан файҙаланыуҙы теркәү. | Ғәҙәттә |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou хостары һәм репликалары менән идара итеү. | Ғәҙәттә |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Агенттарҙы эшләтеү. | Ғәҙәттә |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Агенттың сығымдары һәм хәбәрҙәре менән идара итеү. | Ғәҙәттә |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Өйрәтеү биремдәренең үтәлешен күҙәтеү. | Ғәҙәттә |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Моделдәр һәм уларҙың ауырлыҡ коэффициенттары менән идара итеү. | Ғәҙәттә |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Хостта урынлаштырылған моделде бергәләп ҡуртымға алыу. | Ғәҙәттә |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Шифрланған мәғлүмәттәр менән иҫәпләүҙәр башҡарыу. | Ғәҙәттә |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Хәбәрҙәр тәртибе һаҡланған почта йәшниге. | Ябыҡ |

## SoraFS {#sorafs}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Беркетелгән контент менән идара итеү. | Ғәҙәттә |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Һаҡлау хеҙмәте провайдерын көйләү. | Ғәҙәттә |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS-тың вәкәләтле аккаунттарына ҡағылышлы үҙгәрештәр тәҡдим итеү. | Әүҙемләштереү |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Һаҡлағыс һыйҙырышлылығын иғлан итеү һәм белдерелгән күләмде бәхәскә ҡуйыу. | Ғәҙәттә |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Репликация йөкләмәләре менән идара итеү. | Ғәҙәттә |
| `SetPricingSchedule`, `UpsertProviderCredit` | Хаҡтарҙы һәм провайдерға бирелгән кредитты билдәләү. | Ғәҙәттә |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Заявкалар китабы аша һаҡлағыс урынын һатыу һәм һатып алыу. | Ғәҙәттә |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Провайдерҙың резервтары һәм ҡуртым хаҡы менән идара итеү. | Ғәҙәттә |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Һаҡланған мәғлүмәттәрҙе төҙәтеү. | Ғәҙәттә |
| `ApplySorafsRepairV1` | Төҙәтеү билдәләмәләрен һайлау һәм SoraFS-та төҙәтеүҙе башлау. Һәр селтәрҙә бер тапҡыр башҡарыла. | Әүҙемләштереү |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Мәғлүмәттәрҙе һаҡлауҙы иҫбатлау һөҙөмтәләрен теркәү. | Ғәҙәттә |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP танытмалары менән идара итеү. | Ғәҙәттә |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Провайдерҙың абруйы тураһындағы мәғлүмәттәрҙе теркәү. | Ғәҙәттә |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Модерация эштәрен ҡарау. | Ғәҙәттә |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Ағым токендары һәм сығарылыштар өсөн вәкәләтле аккаунттар менән идара итеү. | Ғәҙәттә |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Провайдерға эйә булыу, сығарылыш манифесы һәм топология өсөн вәкәләтле аккаунттар. | Ябыҡ |

## Контент, SoraDNS һәм Musubi пакеттары {#content-soradns-and-musubi-packages}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Контент тупланмаһын баҫтырып сығарыу йәки ҡулланыуҙан алыу. | Генезиста йәки һуңыраҡ, идара итеү ҡарары менән контентты баҫтырып сығарыу мөмкинлеге әүҙемләштерелгәс |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS исемдәрен адресҡа әйләндереүсе хеҙмәттәр каталогы менән идара итеү. | Генезис |
| `SubmitDirectoryDraft` | SoraDNS каталогының ҡараламаһын ебәреү. | Башҡарыусы |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/ba/guide/tutorials/musubi.md) пакетын баҫтырып сығарыу. | Ғәҙәттә |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Пакеттарҙы һәм реестрҙы хеҙмәтләндереү. | Башҡарыусы |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Пакетты хеҙмәтләндереүселәр менән идара итеү. | Башҡарыусы |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Пакеттарҙың глобаль псевдонимдары менән идара итеү. | Башҡарыусы |

## Шылтыратыуҙар, VPN, уйындар, оракулдар һәм офлайн аҡса {#calls-vpn-games-oracles-and-offline-money}

| Инструкциялар | Тәғәйенләнеше | Ҡулланыу мөмкинлеге |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/ba/guide/tutorials/kaigi.md) аша шылтыратыу. | Ғәҙәттә |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi ретрансляторҙары менән идара итеү. | Ғәҙәттә |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Һәр ҡатнашыусы өсөн айырым медиа асҡыстарын һәм түләүле шылтыратыуҙарҙы ҡулланыу. | Әүҙемләштереү |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/ba/guide/security/vpn.md) ҡуртымы өсөн түләү. | Ғәҙәттә |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Программаның башҡарылыуын иҫбатлауҙарҙы тикшереү. | Ғәҙәттә |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Уйын сеансын үткәреү һәм унда залогҡа һалынған өлөштәр буйынса иҫәпләшеү. | Ғәҙәттә |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock уйынын ҡабат башҡарыу сеансы өсөн контроль нөктә булдырыу һәм иҫәпләшеү. | Әүҙемләштереү |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Уйынды бер нисә реестрға бүлеү һәм уйын берәмектәрен улар араһында күсереү. | Әүҙемләштереү |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Оракул мәғлүмәттәре ағымдарын эшләтеү. | Башҡарыусы |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Социаль селтәрҙәрҙәге аккаунттарҙы бәйләү һәм уларға бүләктәр ебәреү. | Башҡарыусы |
| `KagemushaWalletLedgerV1` | KAGEMUSHA офлайн аҡсаһын янсыҡҡа тейәү һәм кире алмаштырыу. | Ғәҙәттә |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Spartan иҫбатлауҙары ярҙамында KAGEMUSHA аҡсаһын кире алмаштырыу. | Әүҙемләштереү |

Төйөндә төп сығанаҡ булып торған схеманы һәм уны алыу командаһын [Мәғлүмәттәр моделе схемаһы](./data-model-schema.md) бүлегендә ҡарағыҙ.

::: details Диаграмма: инструкцияларҙың төп төркөмдәре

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
