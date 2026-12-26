---
translation_locale: ba
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Рөхсәт токендары {#permission-tokens}

Рөхсәт токены аккаунт башҡара алған бер ғәмәлде һәм йыш ҡына был ғәмәл ҡағылған аныҡ объектты күрһәтә. Был биттә башҡарыусының мәғлүмәттәр моделендәге бөтә токен типтары, һәр береһенә кәрәкле файҙалы мәғлүмәттәр һәм токенды кем бирә алыуы күрһәтелгән. Ролдәр һәм рөхсәттәр төшөнсәләре менән танышыу өсөн [Рөхсәттәр](/ba/blockchain/permissions.md) ҡулланмаһын ҡарағыҙ.

Рөхсәттәрҙе тикшереүҙе башҡарыусы тәьмин итә. Был биттә ғәҙәттәге башҡарыусының ҡағиҙәләре тасуирлана. Үҙ башҡарыусыһын урынлаштырған селтәр башҡа ҡағиҙәләр ҡуллана ала.

## Токен форматы {#token-format}

Токен — `name` һәм `payload` ҡырҙары булған JSON объекты. Файҙалы мәғлүмәттәр токендың ниндәй объектҡа ҡағылыуын күрһәтә:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Ҡырҙары булмаған токендың файҙалы мәғлүмәттәр ҡиммәте — `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

Түбәндәге таблицаларҙа файҙалы мәғлүмәттәр бағанаһындағы һыҙыҡ `null` тигәнде аңлата. Токен исемдәре һәм файҙалы мәғлүмәттәр теүәл тап килергә тейеш. Исем билдәһеҙ булһа, селтәр рөхсәт биреү ғәмәлен кире ҡаға.

## Ғәҙәттәге токендар {#default-tokens}

### Селтәр төйөндәре, параметрҙар, ролдәр һәм башҡарыусы {#peers-parameters-roles-and-executor}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanManagePeers` | — | Селтәр төйөндәрен теркәү йәки теркәүҙән сығарыу. |
| `CanSetParameters` | — | Сылбырҙағы конфигурация параметрҙарын билдәләү. |
| `CanSetHijiriParameters` | — | Hijiri комиссия сәйәсәтен һәм аккаунттарға бәйле хәүеф тураһындағы яҙмаларҙы яңыртыу. Комиссия иҫәпләгәндә был яҙмалар бер ҡасан да ҡулланылмай. |
| `CanManageRoles` | — | Ролдәрҙе теркәү, теркәүҙән сығарыу, биреү йәки кире алыу. |
| `CanUpgradeExecutor` | — | Башҡарыу мөхитенең башҡарыусыһын яңыртыу. |

### Домендар {#domains}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanRegisterDomain` | — | Доменды теркәү. |
| `CanUnregisterDomain` | `domain` | Доменды теркәүҙән сығарыу. |
| `CanModifyDomainMetadata` | `domain` | Домендың метамәғлүмәттәрен үҙгәртеү. |

### Аккаунттар һәм псевдонимдар {#accounts-and-aliases}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Доменда аккаунт теркәү. |
| `CanUnregisterAccount` | `account` | Аккаунтты теркәүҙән сығарыу. |
| `CanModifyAccountMetadata` | `account` | Аккаунттың метамәғлүмәттәрен үҙгәртеү. |
| `CanReplaceAccountController` | `account` | Аккаунт контроллерын алмаштырыу. |
| `CanManageAccountAlias` | `scope` | Билдәләнгән өлкәлә аккаунт псевдонимдарын теркәү, бәйләү йәки яңыртыу. |
| `CanResolveAccountAlias` | `scope` | Билдәләнгән өлкәлә псевдонимдар буйынса аккаунттарҙы асыҡлау. |
| `CanDelegateAccountAliasResolution` | `scope` | Билдәләнгән өлкәлә псевдоним буйынса аккаунтты асыҡлау хоҡуғын биреү йәки кире алыу. |

`scope` бер псевдонимды, бер доменды йәки бер мәғлүмәт киңлегенең тамыр кимәлендәге псевдонимдарҙы һайлай. Был өс төр бер-береһенә бәйле түгел. Доменға инеү хоҡуғы уның мәғлүмәт киңлегенә инеү хоҡуғын бирмәй.

### Активтар {#assets}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Актив билдәләмәһен теркәүҙән сығарыу. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Актив билдәләмәһенең метамәғлүмәттәрен үҙгәртеү. |
| `CanManageAssetDefinitionAlias` | `scope` | Билдәләнгән өлкәлә актив билдәләмәләренең псевдонимдарын теркәү, бәйләү, юйыу йәки алмаштырыу. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Актив билдәләмәһенең конфиденциаллек сәйәсәте һәм тикшереүсе ролдәре менән идара итеү. |
| `CanManageKagemushaWallet` | `asset_definition` | Ҡул ҡуйыусының аккаунтын KAGEMUSHA схемаһының резервы итеп теркәү. |
| `CanMintAssetWithDefinition` | `asset_definition` | Билдәле бер билдәләмә буйынса актив берәмектәрен сығарыу. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Бер билдәләмә буйынса актив берәмектәрен аныҡ бер аккаунтҡа сығарыу. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Билдәле бер билдәләмәгә ярашлы актив берәмектәрен юҡ итеү. |
| `CanBurnAsset` | `asset` | Активтың аныҡ бер балансындағы берәмектәрҙе юҡ итеү. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Билдәле бер билдәләмәгә ярашлы активтарҙы күсереү. |
| `CanTransferAsset` | `asset` | Активтың аныҡ бер балансындағы берәмектәрҙе күсереү. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Билдәле бер билдәләмәгә ярашлы актив баланстарының метамәғлүмәттәрен үҙгәртеү. |
| `CanModifyAssetMetadata` | `asset` | Активтың аныҡ бер балансының метамәғлүмәттәрен үҙгәртеү. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Бер аккаунт һәм бер актив өсөн инеүсе һәм сығыусы күсереүҙәрҙе рөхсәт итеү йәки тыйыу. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Шул доменда һәм мәғлүмәт киңлегендә псевдонимы булған аккаунттарға көнлөк күсереү сиген ҡуйыу. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Бер аккаунтта һаҡларға рөхсәт ителгән иң ҙур балансты билдәләү. |

Һуңғы өс токен тураһында [Актив күсереүҙе көйләү](/ba/blockchain/financial-instruments.md#asset-transfer-controls) бүлеген ҡарағыҙ.

### NFT {#nfts}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Доменда NFT теркәү. |
| `CanUnregisterNft` | `nft` | NFT-ны теркәүҙән сығарыу. |
| `CanTransferNft` | `nft` | NFT-ны күсереү. |
| `CanModifyNftMetadata` | `nft` | NFT метамәғлүмәттәрен үҙгәртеү. |

### Эскроу һәм иҫәпләшеү {#escrow-and-settlement}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Актив эскроуына бәйле бәхәсте хәл итеү. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Аныҡ бер иҫәпләшеү өсөн бер баланстан актив берәмектәрен иҫәптән сығарыу. |
| `CanPrepareAmx` | `approval` | Мәғлүмәт киңлектәре араһында күсереү өсөн иҫәптән сығарыуҙың аныҡ бер ғәмәлен әҙерләү. |
| `CanManageFxCorridors` | — | FX түләү коридорҙары менән идара итеү вәкәләтен тапшырыу. |
| `CanSetFxCorridorPolicy` | `policy_id` | Бер FX түләү коридоры сәйәсәтенең сираттағы редакцияһын баҫтырып сығарыу. |

### Триггерҙар {#triggers}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Икенсе аккаунт исеменән эшләгән триггерҙы теркәү. |
| `CanRegisterGlobalDataTrigger` | `authority` | Үҙенең вәкәләтле аккаунтына ҡарамаған объекттарҙы күҙәткән мәғлүмәт триггерын теркәү. |
| `CanExecuteTrigger` | `trigger` | Триггерҙы башҡарыу. |
| `CanUnregisterTrigger` | `trigger` | Триггерҙы теркәүҙән сығарыу. |
| `CanModifyTrigger` | `trigger` | Триггерҙың ҡалған ҡабатлауҙар һанын үҙгәртеү. |
| `CanModifyTriggerMetadata` | `trigger` | Триггер метамәғлүмәттәрен үҙгәртеү. |

### Смарт-контракттар {#smart-contracts}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Ҡулланылмаған контракт байт-кодын алып ташлау һәм йәшәү циклы эшкәрткестәрен башҡарыу вәкәләтен тапшырыу. |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` рөхсәтен биреү йәки кире алыу. |
| `CanUseContractPermission` | `contract`, `permission` | Йәйелдерелгән бер контракт иғлан иткән рөхсәтте ҡулланыу. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Йәйелдерелгән бер контракттың йәшәү циклындағы бер эшкәрткесте башҡарыу. |

Контракт кодын теркәү өсөн токен кәрәкмәй. Теркәү үткән һәр аккаунт тикшерелгән артефактты теркәй һәм бының өсөн түләй ала.

### Реестр мәғлүмәттәрен уҡыу {#reading-ledger-data}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Реестрҙың бөтә торошон, шул иҫәптән аккаунт исемлектәрен, баланстарҙы, транзакцияларҙы һәм блоктарҙы уҡыу. |
| `CanReadAccountData` | `account` | Бер аккаунттың ябыҡ мәғлүмәттәрен уҡыу. |
| `CanReadRestrictedDataspace` | `dataspace` | Бер мәғлүмәт киңлегендәге дөйөм ҡулланыуға асыҡ булмаған мәғлүмәттәрҙе уҡыу. |
| `CanReadCertifiedOriginals` | — | Ресурс исемдәре һәм вәкәләтле аккаунттар тураһындағы раҫланған яҙмаларҙың төп нөсхәләрен тулыһынса уҡыу. |
| `CanReadStateRow` | `table`, `key_hex` | Глобаль тороштоң аныҡ бер юлын уҡыу. |
| `CanReadStateScope` | `scope` | Идара итеү ҡағиҙәләре ғәмәлдә булған бер өлкәләге торош юлдарын уҡыу. |

Был токендарҙың ниндәй уҡыу һорауҙарына кәрәклеге [Уҡыу һорауҙары](/ba/reference/queries.md#who-can-run-a-query) бүлегендә күрһәтелгән.

### Идара итеү {#governance}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Контрактты йәйелдерергә тәҡдим итеү. |
| `CanProposeRuntimeChangeSet` | — | Парламентҡа башҡарыу мөхите үҙгәрештәре тупланмаһын индереү ваҡытын билдәләргә йәки уны индереүҙе ғәмәлдән сығарырға тәҡдим итеү. |
| `CanProposeSccpRouteGovernance` | — | Парламентҡа SCCP менән идара итеү буйынса тәҡдимдәр индереү. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Референдумға тауыш биреү бюллетенен тапшырыу. |
| `CanEnactGovernance` | — | Референдумда хупланған ҡарарҙы көсөнә индереү. |
| `CanManageParliament` | — | Парламенттың параметрҙары һәм составы менән идара итеү. |
| `CanSlashGovernanceLock` | `referendum_id` | Референдум өсөн бикләнгән идара итеү залогын штраф рәүешендә кәметеү. |
| `CanRestituteGovernanceLock` | `referendum_id` | Ялыу ҡаралғандан һуң бикләнгән идара итеү залогының штраф итеп тотоп ҡалынған өлөшөн кире ҡайтарыу. |
| `CanManageVerifyingKeys` | — | Тикшереү асҡыстарын теркәү һәм алмаштырыу. |
| `CanManageConsensusKeys` | — | Консенсус асҡыстары һәм хуплау комитеттары менән идара итеү. |
| `CanManageConfidentialParams` | — | Конфиденциаль параметрҙарҙы баҫтырып сығарыу һәм уларҙың йәшәү циклындағы торошон үҙгәртеү. |
| `CanPublishContentBundle` | — | Генезистан һуң контент тупланмаларын баҫтырып сығарыу. |

### Мәғлүмәт киңлектәре һәм комиссияны түләүсе спонсорҙар {#dataspaces-and-fee-sponsors}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Мәғлүмәт киңлеге өсөн мөмкинлектәр манифестарын баҫтырып сығарыу. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Бер универсаль аккаунттың манифесын баҫтырып сығарыу, алмаштырыу, кире алыу йәки уның ғәмәл мөҙҙәтен тамамлау. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Бер доменда псевдонимы булған аккаунттарҙың манифестары менән идара итеү. |
| `CanManageFeeSponsorProgram` | `sponsor` | Бер спонсорҙың комиссия түләү программалары менән идара итеү. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Бер спонсор программаһына ярҙам алыусыларҙы индереү йәки унан сығарыу. |

### Soracloud {#soracloud}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud хеҙмәттәре менән идара итеү. |
| `CanGovernSoracloudFhe` | — | Soracloud системаһында шифрланған мәғлүмәттәр менән иҫәпләүҙәр сәйәсәтен көйләү. |

### SoraFS {#sorafs}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Манифест псевдонимын бәйләү йәки яңыртыу. |
| `CanDeclareSorafsCapacity` | — | Провайдерҙың һаҡлағыс һыйҙырышлылығын иғлан итеү. |
| `CanSubmitSorafsTelemetry` | — | Провайдерҙың һаҡлағыс һыйҙырышлылығы тураһындағы телеметрияны тапшырыу. |
| `CanFileSorafsCapacityDispute` | — | Һаҡлағыс һыйҙырышлылығы буйынса дәғүә белдереү. |
| `CanResolveSorafsCapacityDispute` | — | Һаҡлағыс һыйҙырышлылығы буйынса бәхәстең һуңғы һөҙөмтәһен теркәү. |
| `CanIssueSorafsReplicationOrder` | — | Репликацияға бойороҡтар биреү. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Бер провайдерҙың репликация эшен тамамлау. |
| `CanSetSorafsPricing` | — | Тарифтар селтәрен билдәләү. |
| `CanSetSorafsReservePolicy` | — | Резерв һәм ҡуртым реестры менән идара итеү. |
| `CanUpsertSorafsProviderCredit` | — | Провайдерҙың кредиты тураһындағы яҙмаларҙы булдырыу йәки яңыртыу. |
| `CanOperateSorafsRepair` | `provider_id` | Бер провайдерҙың төҙәтеү заявкалары менән эшләү. |
| `CanManageSorafsModeration` | — | Модерация буйынса тауыш биреүҙе көйләү, асыу, ҡарар сығарыу һәм һөҙөмтәне тулыһынса раҫлау. |
| `CanManageSorafsPopRegistry` | — | PoP биреүсенең сәйәсәтен ғәмәлгә индереү йәки алмаштырыу. |
| `CanOperateSorafsPopIssuer` | — | PoP танытмаларының һәм уларҙы кире алыуҙың торошон баҫтырып сығарыу. |
| `CanManageSorafsProofOutcomePolicy` | — | Һаҡлау иҫбатлауҙарын тикшереү асҡыстарын әүҙемләштереү йәки алмаштырыу. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Бер провайдерҙың иҫбатлау һөҙөмтәләрен теркәү. |
| `CanManageSorafsReputationJournalPolicy` | — | Абруйҙы теркәүсе модулдең сәйәсәтен ғәмәлгә индереү йәки алмаштырыу. |
| `CanRecordSorafsReputationJournal` | — | Абруй тураһындағы яҙмаларҙы тапшырыу. |
| `CanManageSorafsStreamTokenGateway` | — | Ағым токендары шлюзының сәйәсәттәре һәм операторҙары менән идара итеү. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Ағым токендары өсөн бер шлюзды эшләтеү. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Күҙәтеүсе булараҡ ағым токендары өсөн бер шлюзды тикшереү. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Ағым токендарын яуаплы һаҡлауҙы көйләү, теркәү йәки кире алыу. |
| `CanOperateSorafsStreamToken` | `provider_id` | Ағым токендары менән ғәмәлдәрҙе резервлау, тамамлау йәки уларҙың мөҙҙәтен бөтөрөү. |
| `CanCheckSorafsStreamToken` | `provider_id` | Күҙәтеүсе булараҡ ағым токендары менән ғәмәлдәрҙе тикшереү. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Һуңғы этапҡа күсереү өсөн яуаплы һаҡлауҙы көйләү, теркәү йәки кире алыу. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Һуңғы этапҡа күсереү ғәмәлдәрен резервлау, тамамлау йәки уларҙың мөҙҙәтен бөтөрөү. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Күҙәтеүсе булараҡ һуңғы этапҡа күсереүгә ҡул ҡуйыуҙы тикшереү. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Транзакция аккаунтын яуаплы һаҡлауҙы көйләү, теркәү йәки кире алыу. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Күҙәтеүсе булараҡ транзакция аккаунтын яуаплы һаҡлауҙы тикшереү. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Топологияға ҡул ҡуйыусының асҡыстарын яуаплы һаҡлауҙы көйләү, теркәү йәки кире алыу. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Топологияны хуплауҙы резервлау, тамамлау йәки уның мөҙҙәтен бөтөрөү. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Күҙәтеүсе булараҡ топологияны хуплауҙы тикшереү. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Сығарылыш манифесын яуаплы һаҡлауҙы көйләү, теркәү йәки кире алыу. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Сығарылыш манифесы менән ғәмәлдәрҙе резервлау, тамамлау йәки уларҙың мөҙҙәтен бөтөрөү. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Күҙәтеүсе булараҡ сығарылыш манифесының вәкәләтле аккаунтын тикшереү. |

### SoraNet һәм оракулдар {#soranet-and-oracles}

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN өсөн алдан иҫәпләнгән хаҡты кем тәҡдим итә алыуын билдәләү. |
| `CanIssueSoranetVpnQuote` | — | VPN ҡуртымы өсөн алдан иҫәпләнгән хаҡты ҡул ҡуйып тәҡдим итеү. |
| `CanIngestSoranetPrivacy` | — | SoraNet-та конфиденциаллеккә бәйле ваҡиғаларҙы йәки өлөштәрҙе тапшырыу. |
| `CanRegisterOracleFeed` | — | Оракулдың мәғлүмәт каналдарын теркәү. |
| `CanProposeOracleChange` | — | Оракулдың мәғлүмәт каналдарына үҙгәрештәр тәҡдим итеү. |
| `CanVoteOracleChangeStage` | `stage` | Оракулды үҙгәртеүҙең бер этабында тауыш биреү. |
| `CanRollbackOracleChange` | — | Оракулға индерелгән үҙгәреште кире ҡайтарыу. |
| `CanResolveOracleDispute` | — | Оракулға бәйле бәхәстәрҙе хәл итеү. |
| `CanManageTwitterBindings` | — | Twitter менән бәйләнештәрҙе теркәү йәки кире алыу. |

### NEVO DPN {#nevo-dpn}

Был токендар аккаунттарға NEVO DPN контракттарында ролдәр бирә.

| Рөхсәт токены | Файҙалы мәғлүмәттәр | Ғәмәл |
| --- | --- | --- |
| `DpnAdmin` | — | Контракттарҙы алып барыу һәм башҡа DPN токендары менән идара итеү. |
| `DpnUser` | — | Ҡушымта ҡулланыусыһы булараҡ ҡатнашыу. |
| `DpnInori` | — | Inori эш процесын башҡарыу. |
| `DpnSettlement` | — | Иҫәпләшеүҙәргә ҡул ҡуйыу. |
| `DpnEprGuard` | — | EPR сығанағын һаҡлаусы вазифаһын башҡарыу. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Бер доменда псевдонимы булған аккаунттарға `DpnUser` токенын биреү. |

## Токенды кем бирә ала {#who-can-grant-a-token}

Генезистан һуң ике төр аккаунт токен бирергә йәки уны кире алырға хоҡуҡлы:

- **Токенда күрһәтелгән объекттың хужаһы.** Мәҫәлән, актив билдәләмәһенең хужаһы `CanMintAssetWithDefinition` токенын, актив эйәһе `CanTransferAsset` токенын, ә домен хужаһы `CanRegisterNft` токенын бирә ала.
- **Нәҡ шундай уҡ токены булған аккаунт.** Ул токенды башҡаларға тапшыра ала.

Түбәндәге токендарҙы уларҙың эйәләре башҡаларға тапшыра алмай. Уларҙы таблицала күрһәтелгән аккаунт ҡына бирергә йәки кире алырға хоҡуҡлы:

| Рөхсәт токены | Кем бирә |
| --- | --- |
| `CanReadAccountData` | Токенда күрһәтелгән аккаунт. |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` токены эйәһе. |
| `CanResolveAccountAlias` | Псевдоним өлкәһенең хужаһы йәки шул өлкә өсөн `CanDelegateAccountAliasResolution` токены эйәһе. |
| Аныҡ бер псевдоним өсөн `CanManageAssetDefinitionAlias` | Псевдоним өлкәһенең хужаһы. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Актив берәмектәре иҫәптән сығарылған баланстың хужаһы. |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` токены эйәһе. |
| `CanManageFeeSponsorProgram` | Спонсор аккаунты. |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` токены эйәһе. |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` токены эйәһе. |
| `CanGrantDpnUserForAccountDomain` һәм `Dpn` токендары | `DpnAdmin` токенына туранан-тура эйә булған аккаунт. |

Киң вәкәләттәр биргән ҡайһы бер токендарҙы генезис блогында ғына бирергә йәки кире алырға мөмкин. Селтәрҙе эшләтеп ебәргәнсе үк уларҙың эйәләрен билдәләгеҙ:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Әүҙемләштереүҙе талап иткән токендар {#tokens-that-need-activation}

Идара итеү тәртибендә тейешле функция әүҙемләштерелгәнгә тиклем ғәҙәттәге башҡарыусы шул функцияла ҡулланылған түбәндәге токендарҙы ҡабул итмәй:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` токенын Парламент аныҡ бер аккаунтҡа бирә. Уны роль составына индереп булмай.

## Хужалыҡ хоҡуғы {#ownership}

Хужаға бәйле рөхсәт токендары ағымдағы мәғлүмәттәр моделендә ҡулланылған каноник объект ID ҡиммәттәренә һылтанырға тейеш. Мәҫәлән, аккаунт рөхсәттәре аккаунттарҙың доменһыҙ каноник ID ҡиммәттәренә, домен рөхсәттәре домендарҙың `domain.dataspace` рәүешендәге ID ҡиммәттәренә, ә актив рөхсәттәре актив билдәләмәләренең йәки активтарҙың каноник ID ҡиммәттәренә һылтана.

Транзакция вәкәләттәрҙе тикшереү хатаһы арҡаһында үтәлмәһә, ике шартты ла тикшерегеҙ:

- транзакцияға ҡул ҡуйған аккаунт — тап һеҙ көткән каноник аккаунт
- рөхсәт токены йәки роль инструкцияла ҡулланылған объекттың тап шул ID-һы өсөн бирелгән
