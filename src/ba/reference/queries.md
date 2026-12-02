---
translation_locale: ba
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Һорауҙар {#queries}

Iroha һорауҙар иҫәп-хисап хәлен уҡый, уны үҙгәртмәйенсә. хәҙерге мәғлүмәттәр моделе ике киң һорау формаларын аса:

- бер объектҡа йәки бер ҡиммәткә кире ҡайтарыусы айырым һорауҙар
- **ҡабатлана торған һорауҙар**, улар тулы элементтарҙың төркөмдәрен ҡайтара

Һорау конверттарын ҡул менән төҙөү урынына SDK типтағы конструкторҙарҙы йәки CLI ҡулланығыҙ. Түбәндәге исемдәр - `iroha_data_model::query` тарафынан асыҡланған ағымдағы һорау төрҙәре.

Ҡушымталарҙағы исемлектәр өсөн фильтрлауҙы, сортлауҙы, һайланған яландарҙы, агрегаттарҙы һәм курсор менән биттәргә бүлеүҙе тәьмин иткән [Torii коллекция һорауҙарын](/ba/cookbook/query-ledger-state.md) ҡулланығыҙ. Ҡул ҡуйылған `POST /v1/query` айырым һорауҙарҙы һәм ҡабатлана торған һорауҙарҙың ун башламын ҡабул итә. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` һәм `FindAssetEscrowsByAssetDefinitionV1` ваҡытлыса курсор режимын талап итә, ул беренсе төркөмдө дауамһыҙ ҡайтара. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` һәм `FindAssetFiLinkV1` һаҡланған курсорҙарҙы ла ҡабул итә. Был унауһы ла бөтәһенә тап килгән предикатты, сикләнгән һанауҙы, нуль күсереүҙе һәм метамәғлүмәттәр буйынса сортлау булмауын талап итә. Torii башҡа теләһә ниндәй ҡабатлана торған форманы HTTP 400 `query_validation_failed` хатаһы һәм `signed_query_shape_not_admitted` менән башланған, һорауҙы атаған һәм коллекция ос нөктәләрен һанаған хәбәр менән кире ҡаға. Түбәндәге каталог сылбырҙағы башҡарыу ҡулланған һорауҙарҙы ла үҙ эсенә ала; һорауҙың бында булыуы ҡул ҡуйылған `/v1/query` уны ҡабул итә тигәнде аңлатмай.

## Эшләү ваҡыты һәм конфигурацияһы {#runtime-and-configuration}

|Һорау |Маҡсат |
| --- | --- |
|`FindAbiVersion` |ABI версияһын кире ҡайтарығыҙ. |
|`FindExecutorDataModel` |Ҡабул итеүсе мәғлүмәттәр моделе һүрәтләмәһен кире ҡайтарығыҙ. |
|`FindParameters` |Сылбырлы башҡарыусының конфигурация параметрҙарын кире ҡайтарыу. |

## Иҫәптәр һәм рөхсәттәре {#accounts-and-permissions}

|Һорау |Маҡсат |
| --- | --- |
|`FindAccountById` |ID каноник иҫәп буйынса бер иҫәбен табығыҙ. |
|`FindAccountByAlias` |Бухгалтер иҫәбенә исем ҡушымтаһын хәл итегеҙ. |
|`FindAccounts` |Теркәлгән иҫәптәрҙе яҙығыҙ. |
|`FindAccountIds` |Исемлек теркәлгән иҫәбенә IDs. |
|`FindAccountsWithAsset` |Билдәле актив билдәләмәһе булған иҫәптәрҙе исемлеккә индер. |
|`FindAliasesByAccountId` |Иҫәпкә бәйләнгән исемдәрҙе яҙығыҙ. |
|`FindAccountRecoveryPolicyByAlias` |Исеме өсөн кире ҡайтыу сәйәсәтен табығыҙ. |
|`FindAccountRecoveryRequestByAlias` |Исеме өсөн кире ҡайтарыу тураһындағы һорауҙы табығыҙ. |
|`FindRoles` |Ролдәрҙе исемлеккә килтерегеҙ. |
|`FindRoleIds` |исемлек роле IDs. |
|`FindRolesByAccountId` |Хисапҡа бирелгән ролдәрҙе исемлеккә килтерегеҙ. |
|`FindPermissionsByAccountId` |Хисапҡа бирелгән рөхсәттәре исемлеген яҙығыҙ. |

## Домендар һәм пирҙар {#domains-and-peers}

|Һорау |Маҡсат |
| --- | --- |
|`FindDomainById` |`DomainId` менән бер домен табығыҙ. |
|`FindDomains` |Теркәлгән домендар исемлеге. |
|`FindDomainsByAccountId` |Иҫәпкә эйә булған домендарҙы исемлеккә килтерегеҙ. |
|`FindDomainEndorsements` |Домендар менән танышыу документтарын яҙығыҙ. |
|`FindDomainEndorsementPolicy` |Доменды раҫлау сәйәсәтен кире ҡайтарығыҙ. |
|`FindDomainCommittee` |Домен комитетын кире ҡайтарығыҙ. |
| `FindPeers` | Реестрға билдәле ышаныслы тиңдәштәрҙе исемлеккә сығарығыҙ. |

## NFTs һәм RWAs активтары {#assets-nfts-and-rwas}

|Һорау |Маҡсат |
| --- | --- |
|`FindAssets` |Активтар балансын исемлекләгеҙ. |
|`FindAssetDefinitions` |Активтарҙың билдәләмәләрен исемлеккә килтерегеҙ. |
|`FindAssetsByAccountId` |Иҫәптә тотолған активтарҙы исемлеккә индер. |
|`FindAssetById` |`AssetId` менән бер актив балансын табығыҙ. |
|`FindAssetDefinitionById` |ID менән бер актив билдәләмәһен табығыҙ. |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Бер актив билдәләмәһенең UID сәйәсәттәрен исемлеккә сығарығыҙ. Кәрәк булһа, уларҙы UID буйынса һөҙөгөҙ. Был сәйәсәттәрҙе актив билдәләмәһенең хужаһы ғына уҡый ала. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Активты тотоусыларҙың барыһы өсөн дә UID буйынса мотлаҡ теркәү ғәмәлдәме икәнен актив билдәләмәһенең хужаһына күрһәтегеҙ. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Финанс ойошмаһының талаптарға тап килеүе тураһындағы мәғлүмәтте, йөкмәткеһе асылмаған һылтанма буйынса уның раҫлауын һәм янсыҡтың әле ғәмәлдә булған бәйләнешен уҡығыҙ. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Актив билдәләмәһе, активтың айырым данаһы, ебәреүсе янсыҡ, башҡарыу саҡырыуының хешы һәм күсереүҙең башҡарыу яҙмаһындағы индексы буйынса үҙгәрешһеҙ күсереү квитанцияһын табығыҙ. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Активтың көтөлгән данаһын һәм UID ҡиммәтен күрһәтеп, билдәле бер бәйләнеште раҫлау йәки күсереү өсөн финанс ойошмаһының ағымдағы контексын уҡығыҙ. |
|`FindNfts` |Список NFTs. |
|`FindNftsByAccountId` |NFTs исемлеге иҫәбенә эйә. |
|`FindRwas` |Реаль донъя активтары исемлегендә теркәлгән. |

## Варианттар һәм иҫбатлау ҡағыҙҙары {#escrow-and-proof-records}

Эскроу һорауҙары [протоколға индерелгән актив эскроуы ISIs](/ba/blockchain/escrow.md) булдырған яҙмаларҙы тикшерә, шул иҫәптән баҙар эскроуҙарын, дөйөм актив бикләүҙәрен һәм шартлы эскроуҙарҙы.

|Һорау |Маҡсат |
| --- | --- |
|`FindAssetEscrows` |Активтар иҫәбе тураһында яҙ. |
|`FindAssetEscrowById` |ID менән бер активты һаҡлап ҡалыу. |
|`FindAssetEscrowsBySeller` |Һатыусы тарафынан һаҡланған активтарҙы иҫкә алыу. |
|`FindAssetEscrowsByBuyer` |Һатып алыусы тарафынан һаҡланған активтарҙы иҫкә алыу. |
|`FindAssetEscrowsByStatus` |Статусы буйынса активтарҙы иҫкә алыу. |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Яҙмалар һаны нуль булғанда ла, активтың бер данаһы өсөн башланғыс хәле билдәләнгән эскроу өлкәһен һәм ундағы бөтә яҙмаларҙы уҡығыҙ. |
|`FindProofRecordById` |ID менән бер иҫбатлау яҙмаһын табығыҙ. |
|`FindProofRecords` |Дәлилдәрҙе яҙығыҙ. |
|`FindProofRecordsByBackend` |Дәлилдәр өсөн иҫбатлау яҙмаларын яҙығыҙ. |
|`FindProofRecordsByStatus` |Хәлдәр буйынса иҫбатлау яҙмаларын исемлеккә индер. |

## SORA Nexus, мәғлүмәттәрҙең булыуы һәм пакеттар {#nexus-data-availability-and-packages}

|Һорау |Маҡсат |
| --- | --- |
|`FindRepoAgreements` |Сылбырҙа һаҡланған репо һәм кире репо килешеүҙәрен исемлекләгеҙ. |
|`FindTwitterBindingByHash` |Хеш ярҙамында Twitter бәйләнешен хәл. |
|`FindDaPinIntentByTicket` |Билет буйынса мәғлүмәттәр менән тәьмин итеү маҡсатын табығыҙ. |
|`FindDaPinIntentByManifest` |Мәғлүмәт менән билдәләү маҡсатын табығыҙ. |
|`FindDaPinIntentByAlias` |Исеме буйынса пин-интент тап. |
|`FindDaPinIntentByLaneEpochSequence` |Юлдар, эпохалар һәм эҙемтәләр буйынса билдәләү маҡсатын табығыҙ. |
|`FindSorafsProviderOwner` |SoraFS менән тәьмин итеүсе хужаһын хәл итергә. |
|`FindDataspaceNameOwnerById` |Мәғлүмәт киңлеге псевдонимының әүҙем SNS эйәһен асыҡлау. |
|`FindMusubiExactPackageV1` |Бер төп нөсхә һәм уның хәҙерге үҙгәрештәрен уҡығыҙ.|
|`FindMusubiExactReleaseV1` |Дөрөҫөн генә әйткәндә, бер фотоны уҡығыҙ. |
|`FindMusubiProviderBundleAttestationV1` |Бер провайдерҙың архив-банкет аттестацияһын уҡығыҙ. |
|`FindMusubiResolverIndexV1` |Оҙаҡлатылған хәл итеүсе индексын битегеҙ. |
|`FindMusubiVersionsV1` |Бер пакет өсөн биттәр тамамланған версиялар. |
|`FindMusubiMaintainersV1` |Сайт ҡараусыларҙы һәм саҡырыуҙарҙы ҡабул итә. |
|`FindMusubiArchiveLocationsV1` |Бер архив өсөн SoraFS урындарын тамамлаған биттәр. |
|`FindMusubiArchiveRetentionV1` |Файл архив-һаҡлау яҙмалары. |
|`FindMusubiAliasV1` |Хәҙерге маҡсатты һәм глобаль алфавитты уҡығыҙ. |
|`FindMusubiAliasHistoryV1` |Глобаль алфавиттың үҙгәрешһеҙ ретаргеты тарихын биттәренә яҙығыҙ. |
|`FindMusubiOrderedPrefixV1` |Бер тәртиптәге структура префиксы аҫтында биттәр пакеттары. |

## Трекерҙар, килешеүҙәр, транзакциялар һәм блоктар {#triggers-contracts-transactions-and-blocks}

|Һорау |Маҡсат |
| --- | --- |
|`FindActiveTriggerIds` |Актив ҡуҙғытыусыны исемлеккә индер IDs. |
|`FindTriggers` |Тылсымлы исемлек. |
|`FindTriggerById` |ID менән бер атуарҙы табығыҙ. |
|`FindContractManifestByArtifactId` |Аҡыллы килешеү манифесын уның мәғлүмәт киңлеге артефакты идентификаторы буйынса табығыҙ.|
|`FindTransactions` |Ваҡытлы килешеүҙәр исемлеге |
|`FindBlocks` |Список блоктары. |
|`FindBlockHeaders` |Блок башлыҡтары исемлеген яҙығыҙ. |

## Фильтрлау һәм сәхифәне биҙәү {#filtering-and-pagination}

Фильтрлау, сортлау, яландарҙы һайлау һәм исемлек курсорҙары буйынса барыу өсөн коллекцияларға арналған SDK конструкторҙарын йәки CLI `list` командаларын ҡулланығыҙ. Ҡул ҡуйылған ҡабатлана торған һорауҙар тулы элементтарҙы ҡайтара: уларҙың селекторының мәғлүмәтһеҙ бер генә макеты бар һәм ул бер ҡасан да проекцияламай. JSON авторлыҡ конверты билдәһеҙ параметрҙарҙы, шул иҫәптән `ids_projection`, `lane_id` һәм `dsid` параметрҙарын кире ҡаға. Һаҡланған курсор тик беренсе һорауға хеҙмәт күрһәткән Torii процесында ғына йәшәй, шуға күрә курсор ҡалмайынса һәр дауамды шул уҡ экземплярға ебәрегеҙ; яңынан эшләтеп ебәргәндән йәки резервҡа күскәндән һуң һорауҙы яңынан башлағыҙ.
