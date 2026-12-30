---
translation_locale: ba
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+reviewed-supplemental-naming-link
---

# Уҡыу һорауҙары {#queries}

Iroha уҡыу һорауҙары реестр торошон үҙгәртмәйенсә уҡый. Ағымдағы мәғлүмәттәр моделендә уҡыу һорауҙары ике ҙур төркөмгә бүленә:

- **бер һөҙөмтәле уҡыу һорауҙары** бер объект йәки бер ҡиммәт ҡайтара
- **ҡабатлана торған һорауҙар**, улар тулы элементтарҙың төркөмдәрен ҡайтара

Уҡыу һорауҙарының конверттарын ҡулдан төҙөү урынына SDK-ның типтарҙы иҫәпкә алған төҙөү сараларын йәки CLI ҡулланығыҙ. Түбәндә `iroha_data_model::query` модулендә хәҙерге ваҡытта булған уҡыу һорауы типтарының исемдәре бирелә.

Ҡушымталарҙағы исемлектәр өсөн фильтрлауҙы, сортлауҙы, һайланған яландарҙы, агрегаттарҙы һәм курсор менән биттәргә бүлеүҙе тәьмин иткән [Torii коллекция һорауҙарын](/ba/cookbook/query-ledger-state.md) ҡулланығыҙ. Ҡул ҡуйылған `POST /v1/query` айырым һорауҙарҙы һәм ҡабатлана торған һорауҙарҙың ун башламын ҡабул итә. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` һәм `FindAssetEscrowsByAssetDefinitionV1` ваҡытлыса курсор режимын талап итә, ул беренсе төркөмдө дауамһыҙ ҡайтара. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` һәм `FindAssetFiLinkV1` һаҡланған курсорҙарҙы ла ҡабул итә. Был унауһы ла бөтәһенә тап килгән предикатты, сикләнгән һанауҙы, нуль күсереүҙе һәм метамәғлүмәттәр буйынса сортлау булмауын талап итә. Torii башҡа теләһә ниндәй ҡабатлана торған форманы HTTP 400 `query_validation_failed` хатаһы һәм `signed_query_shape_not_admitted` менән башланған, һорауҙы атаған һәм коллекция ос нөктәләрен һанаған хәбәр менән кире ҡаға. Түбәндәге каталог сылбырҙағы башҡарыу ҡулланған һорауҙарҙы ла үҙ эсенә ала; һорауҙың бында булыуы ҡул ҡуйылған `/v1/query` уны ҡабул итә тигәнде аңлатмай.

## Уҡыу һорауын кем башҡара ала {#who-can-run-a-query}

Уҡыу һорауына теркәлгән аккаунт ҡул ҡуя, ә башҡарыусы ул аккаунтҡа нимә уҡырға рөхсәт ителгәнен тикшерә. Ғәҙәттәге башҡарыусы ҡулланылғанда һәр таблицаның **Инеү хоҡуғы** бағанаһында түбәндәге ҡиммәттәр осрай:

| Инеү хоҡуғы | Уҡыу һорауын кем башҡара ала |
| --- | --- |
| Теләһә ҡайһы аккаунт | Теркәү үткән һәр аккаунт. |
| Субъект | Уҡыу һорауы ҡағылған аккаунт, шул аккаунт өсөн `CanReadAccountData` токены эйәһе йәки `CanReadAllLedgerData` токены эйәһе. |
| Бөтә реестр | `CanReadAllLedgerData` токены эйәһе. |

Башҡа ҡиммәттәр кәрәкле аккаунтты йәки [рөхсәт токенын](/ba/reference/permissions.md) күрһәтә. `CanReadAllLedgerData` токенын генезис блогында ғына бирергә мөмкин, шуға күрә уның эйәләрен селтәрҙе эшләтеп ебәргәнсе һайлағыҙ.

## Башҡарыу мөхите һәм конфигурация {#runtime-and-configuration}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindAbiVersion` | Башҡарыусының ABI версияһын ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindExecutorDataModel` | Башҡарыусының мәғлүмәттәр моделе тасуирламаһын ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindParameters` | Сылбырҙағы башҡарыусы конфигурацияһының параметрҙарын ҡайтара. | Теләһә ҡайһы аккаунт |

## Аккаунттар һәм рөхсәттәр {#accounts-and-permissions}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindAccountById` | Каноник аккаунт ID-һы буйынса бер аккаунтты таба. | Субъект |
| `FindAccountController` | Аккаунт менән идара иткән асҡысты йәки күп ҡултамғалы сәйәсәтте ҡайтара. | Субъект |
| `FindAccountByAlias` | Псевдоним буйынса аккаунтты асыҡлай. | `CanResolveAccountAlias` |
| `FindAccounts` | Теркәлгән аккаунттар исемлеген ҡайтара. | Бөтә реестр |
| `FindAccountIds` | Теркәлгән аккаунттарҙың ID исемлеген ҡайтара. | Бөтә реестр |
| `FindAccountsWithAsset` | Күрһәтелгән билдәләмәгә ярашлы активы булған аккаунттар исемлеген ҡайтара. | Бөтә реестр |
| `FindAliasesByAccountId` | Аккаунтҡа бәйләнгән псевдонимдар исемлеген ҡайтара. | Субъект һәм `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Псевдоним өсөн тергеҙеү сәйәсәтен таба. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Псевдоним өсөн тергеҙеү һорауын таба. | `CanResolveAccountAlias` |
| `FindRoles` | Ролдәр исемлеген ҡайтара. | Бөтә реестр |
| `FindRoleIds` | Ролдәрҙең ID исемлеген ҡайтара. | Бөтә реестр |
| `FindRolesByAccountId` | Аккаунтҡа бирелгән ролдәр исемлеген ҡайтара. | Субъект |
| `FindPermissionsByAccountId` | Аккаунтҡа бирелгән рөхсәттәр исемлеген ҡайтара. | Субъект |

## Домендар һәм селтәр төйөндәре {#domains-and-peers}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindDomainById` | `DomainId` буйынса бер доменды таба. | Теләһә ҡайһы аккаунт |
| `FindDomains` | Теркәлгән домендар исемлеген ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindDomainsByAccountId` | Аккаунтҡа ҡараған домендар исемлеген ҡайтара. | Субъект |
| `FindDomainEndorsements` | Доменды хуплау тураһындағы яҙмалар исемлеген ҡайтара. | Бөтә реестр |
| `FindDomainEndorsementPolicy` | Доменды хуплау сәйәсәтен ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindDomainCommittee` | Домен комитетын ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindPeers` | Реестрға билдәле ышаныслы селтәр төйөндәре исемлеген ҡайтара. | Бөтә реестр |

## Активтар, NFT һәм RWA {#assets-nfts-and-rwas}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindAssets` | Актив баланстары исемлеген ҡайтара. | Бөтә реестр |
| `FindAssetDefinitions` | Актив билдәләмәләре исемлеген ҡайтара. | Бөтә реестр |
| `FindAssetsByAccountId` | Аккаунттағы активтар исемлеген ҡайтара. | Субъект |
| `FindAssetById` | `AssetId` буйынса бер актив балансын таба. | Субъект (актив эйәһе) |
| `FindAssetDefinitionById` | ID буйынса бер актив билдәләмәһен таба. | Теләһә ҡайһы аккаунт |
| `FindAssetDefinitionDirectHome` | Актив билдәләмәһенә туранан-тура эйә булған мәғлүмәт киңлеген таба. | Теләһә ҡайһы аккаунт |
| `FindNfts` | NFT исемлеген ҡайтара. | Бөтә реестр |
| `FindNftById` | ID буйынса бер NFT-ны таба. | Бөтә реестр |
| `FindNftsByAccountId` | Аккаунтҡа ҡараған NFT исемлеген ҡайтара. | Субъект |
| `FindNftSaleOfferById` | NFT һатыу буйынса бер тәҡдимде таба. | Бөтә реестр |
| `FindRwas` | Теркәлгән реаль донъялағы активтар лоттарының исемлеген ҡайтара. | Бөтә реестр |

Был уҡыу һорауҙары актив хужаһы билдәләмәгә беркетә алған шәхес һәм ойошма тураһындағы яҙмаларҙы уҡый:

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Актив өсөн һәр кешегә айырым билдәләнгән сәйәсәттәр исемлеген ҡайтара йәки уларҙың береһен һайлай. | Билдәләмә хужаһы |
| `FindAssetUidEnrollmentV1` | Активтың һәр эйәһенә теркәлеү мотлаҡмы икәнен күрһәтә. | Билдәләмә хужаһы |
| `FindAssetFiContextV1` | Активтың финанс ойошмаһына бәйле контексын ҡайтара. | Билдәләмә хужаһы |
| `FindAssetFiLinkV1` | Ошо актив буйынса янсыҡ ниндәй ойошмаға бәйләнгәнен ҡайтара. | Билдәләмә хужаһы йәки янсыҡ |
| `FindAssetFiTransferReceiptV1` | Ойошма аша бер күсереүҙең квитанцияһын таба. | Билдәләмә хужаһы йәки янсыҡ |

## Финанс инструменттары {#financial-instruments}

Был яҙмаларҙы булдырыусы инструкцияларҙы [Финанс инструменттары](/ba/blockchain/financial-instruments.md) бүлегендә ҡарағыҙ.

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindBonds` | Облигациялар исемлеген ҡайтара. | Бөтә реестр |
| `FindBondById` | Бер облигацияны таба. | Бөтә реестр |
| `FindRepoAgreements` | Кире һатып алыу килешеүҙәре исемлеген ҡайтара. | Бөтә реестр |
| `FindSettlementReceiptById` | Тәмамланған бер иҫәпләшеүҙең квитанцияһын таба. | Субъект (иҫәпләшеү ID-һында күрһәтелгән аккаунт) |
| `FindFxCorridorPolicyRegistry` | FX түләү коридорҙарының бөтә сәйәсәттәрен ҡайтара. | Бөтә реестр |
| `FindFxCorridorPolicyById` | FX түләү коридорының бер сәйәсәтен таба. | Бөтә реестр |

## Эскроу һәм иҫбатлау яҙмалары {#escrow-and-proof-records}

Эскроу буйынса уҡыу һорауҙары [активтарҙың реестрҙағы эскроуы өсөн ISI](/ba/blockchain/escrow.md) булдырған яҙмаларҙы тикшерә. Улар араһына сауҙа майҙансығы эскроуҙары, активтарҙы дөйөм тәртиптә бикләү һәм шартлы эскроуҙар инә.

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindAssetEscrows` | Актив эскроуы яҙмаларының исемлеген ҡайтара. | Бөтә реестр |
| `FindAssetEscrowById` | ID буйынса бер актив эскроуын таба. | Бөтә реестр |
| `FindAssetEscrowsBySeller` | Һатыусы буйынса актив эскроуҙары исемлеген ҡайтара. | Субъект (һатыусы) |
| `FindAssetEscrowsByBuyer` | Һатып алыусы буйынса актив эскроуҙары исемлеген ҡайтара. | Субъект (һатып алыусы) |
| `FindAssetEscrowsByStatus` | Статус буйынса актив эскроуҙары исемлеген ҡайтара. | Бөтә реестр |
| `FindAssetEscrowsByAssetDefinitionV1` | Бер актив билдәләмәһенә ҡараған бөтә эскроуҙар исемлеген ҡайтара. | Билдәләмә хужаһы |
| `FindProofRecordById` | ID буйынса бер иҫбатлау яҙмаһын таба. | Бөтә реестр |
| `FindProofRecords` | Иҫбатлау яҙмалары исемлеген ҡайтара. | Бөтә реестр |
| `FindProofRecordsByBackend` | Бер иҫбатлау модуленә ҡараған иҫбатлау яҙмалары исемлеген ҡайтара. | Бөтә реестр |
| `FindProofRecordsByStatus` | Статус буйынса иҫбатлау яҙмалары исемлеген ҡайтара. | Бөтә реестр |
| `FindExecutionProofVerificationById` | Тикшереү үткән бер башҡарыу иҫбатлауының квитанцияһын таба. | Теләһә ҡайһы аккаунт |

## SORA Nexus, мәғлүмәттәрҙең булыуы һәм пакеттар {#nexus-data-availability-and-packages}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Комиссияны түләүсе спонсорҙарҙың программалары исемлеген ҡайтара. | Бөтә реестр |
| `FindFeeSponsorProgramIds` | Комиссияны түләүсе спонсорҙар программаларының ID исемлеген ҡайтара. | Бөтә реестр |
| `FindFeeSponsorProgramById` | Комиссияны түләүсе спонсорҙың бер программаһын таба. | Субъект (спонсор) |
| `FindFeeSponsorProgramsBySponsor` | Бер спонсорҙың программалары исемлеген ҡайтара. | Субъект (спонсор) |
| `FindDataspaceNameOwnerById` | Мәғлүмәт киңлеге исеменең хужаһын асыҡлай. | Теләһә ҡайһы аккаунт |
| `FindDaPinIntentByTicket` | Талон буйынса мәғлүмәттәрҙе алыу мөмкинлеген тәьмин итеү өсөн уларҙы беркетеү ниәтен таба. | Бөтә реестр |
| `FindDaPinIntentByManifest` | Манифесҡа һылтанма буйынса беркетеү ниәтен таба. | Бөтә реестр |
| `FindDaPinIntentByAlias` | Псевдоним буйынса беркетеү ниәтен таба. | Бөтә реестр |
| `FindDaPinIntentByLaneEpochSequence` | Һыҙат, эпоха һәм тәртип һаны буйынса беркетеү ниәтен таба. | Бөтә реестр |
| `FindMusubiExactPackageV1` | Аныҡ бер пакеттың яҙмаһын һәм уның ағымдағы редакцияларын уҡый. | Теләһә ҡайһы аккаунт |
| `FindMusubiExactReleaseV1` | Аныҡ бер сығарылыштың торош күсермәһен уҡый. | Теләһә ҡайһы аккаунт |
| `FindMusubiProviderBundleAttestationV1` | Бер провайдерҙың архивтар тупланмаһына биргән таныҡлығын уҡый. | Теләһә ҡайһы аккаунт |
| `FindMusubiResolverIndexV1` | Исемдәрҙе асыҡлау модуленең тулыһынса раҫланған индексын биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindMusubiVersionsV1` | Бер пакеттың тулыһынса раҫланған версияларын биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindMusubiMaintainersV1` | Пакетты алып барыуға ҡабул ителгән кешеләр һәм яуап көткән саҡырыуҙар исемлеген биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindMusubiArchiveLocationsV1` | Бер архивтың SoraFS-тағы тулыһынса раҫланған урындарын биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindMusubiArchiveRetentionV1` | Архивтарҙы һаҡлау тураһындағы яҙмаларҙы биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindMusubiAliasV1` | Глобаль псевдонимдың хәҙер нимәгә һылтаныуын һәм ағымдағы редакцияһын уҡый. | Теләһә ҡайһы аккаунт |
| `FindMusubiAliasHistoryV1` | Глобаль псевдонимды башҡа объектҡа йүнәлтеүҙең үҙгәртеп булмай торған тарихын биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindMusubiOrderedPrefixV1` | Бер тәртипкә һалынған структур префикс аҫтындағы пакеттарҙы биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |

## Оракулдар һәм социаль селтәрҙәр менән бәйләнештәр {#oracles-and-social-bindings}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindOracleFeeds` | Оракулдың мәғлүмәт каналдары исемлеген ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindOracleFeedById` | Оракулдың бер мәғлүмәт каналын таба. | Теләһә ҡайһы аккаунт |
| `FindOracleHistoryByFeedId` | Канал тарихының һаҡланған яҙмалары исемлеген ҡайтара. | Бөтә реестр |
| `FindOracleProviderStatsByFeedId` | Канал буйынса провайдерҙар статистикаһын исемлек итеп ҡайтара. | Бөтә реестр |
| `FindOracleProviderStatsByKey` | Бер канал буйынса бер провайдерҙың статистикаһын таба. | Бөтә реестр |
| `FindOracleDisputes` | Оракулға бәйле бәхәстәр исемлеген ҡайтара. | Бөтә реестр |
| `FindOracleDisputesByFeedId` | Каналға бәйле бәхәстәр исемлеген ҡайтара. | Бөтә реестр |
| `FindOracleDisputeById` | Бер бәхәсте таба. | Бөтә реестр |
| `FindOracleChanges` | Каналға индерергә тәҡдим ителгән үҙгәрештәр исемлеген ҡайтара. | Бөтә реестр |
| `FindOracleChangeById` | Каналға индерергә тәҡдим ителгән бер үҙгәреште таба. | Бөтә реестр |
| `FindDefiOracleAttestationsByKey` | Домен һәм субъект өсөн DeFi оракулы таныҡлыҡтары исемлеген ҡайтара. | Бөтә реестр |
| `FindLatestDefiOracleAttestation` | Домен һәм субъект өсөн DeFi оракулының иң һуңғы таныҡлығын таба. | Бөтә реестр |
| `FindTwitterBindingByHash` | Хеш буйынса Twitter менән бәйләнеште асыҡлай. | Бөтә реестр |
| `FindTwitterBindingsByUaid` | Универсаль аккаунттың Twitter менән бәйләнештәре исемлеген ҡайтара. | Бөтә реестр |

## Триггерҙар, контракттар, транзакциялар һәм блоктар {#triggers-contracts-transactions-and-blocks}

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindActiveTriggerIds` | Әүҙем триггерҙарҙың ID исемлеген ҡайтара. | Бөтә реестр |
| `FindTriggers` | Триггерҙар исемлеген ҡайтара. | Бөтә реестр |
| `FindTriggerById` | ID буйынса бер триггерҙы таба. | Бөтә реестр |
| `FindContractManifestByArtifactId` | Мәғлүмәт киңлеге һәм код хешы буйынса смарт-контракт манифесын таба. | Теләһә ҡайһы аккаунт |
| `FindGameSessionById` | Бер уйын сеансын таба. | Теләһә ҡайһы аккаунт |
| `FindReplayGameSessionById` | Ҡабат башҡарыу өсөн бер уйын сеансын ҡул ҡуйылған инеү мәғлүмәттәре менән бергә таба. | Теләһә ҡайһы аккаунт |
| `FindTransactions` | Реестрҙа раҫланған транзакциялар исемлеген ҡайтара. | Бөтә реестр йәки, фильтр аныҡ бер вәкәләтле аккаунтты һайлаһа, субъект |
| `FindBlocks` | Блоктар исемлеген ҡайтара. | Бөтә реестр |
| `FindBlockHeaders` | Блок башлыҡтары исемлеген ҡайтара. | Бөтә реестр |

## SoraFS {#sorafs}

SoraFS уҡыу һорауҙары реестрҙағы һаҡлау тураһындағы яҙмаларҙы уҡый.

| Уҡыу һорауы | Тәғәйенләнеше | Инеү хоҡуғы |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS провайдерының хужаһын асыҡлай. | Теләһә ҡайһы аккаунт |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Бер беркетеү манифесын уҡый йәки манифестарҙы биттәргә бүлеп ҡайтара. | Теләһә ҡайһы аккаунт |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Һаҡлау заявкалары китабының сәйәсәтен һәм иҫәпләгестәрен уҡый. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Заявкаларҙы уҡый. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Заявканы ғәмәлдән сығарыу тураһындағы яҙманы уҡый. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Алыш-бирештәрҙе уҡый. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Иҫәпләшеү квитанцияларын уҡый. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Иҫәпләшеү каналдарын уҡый. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Заявкалар китабындағы ваҡиғаларҙы биттәргә бүлеп ҡайтара. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Резерв һәм ҡуртым сәйәсәтен уҡый. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Провайдерҙарҙың резерв аккаунттарын уҡый. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Резервтағы аҡса хәрәкәте тураһындағы яҙмаларҙы уҡый. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Резервҡа бәйле ялыуҙарҙы уҡый. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Резервҡа бәйле ваҡиғаларҙы биттәргә бүлеп ҡайтара. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Төҙәтеү биремдәрен уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Төҙәтеү иҫәпләгестәрен һәм ваҡиғаларын уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Һаҡлау иҫбатлауҙарының һөҙөмтәләрен уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | PoP биреүсенең сәйәсәтен һәм реестр иҫәпләгестәрен уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | PoP танытмаларының криптографик бәйләү ҡиммәттәрен уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | PoP танытмаларын кире алыу тураһындағы яҙмаларҙы уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsPopAuditDigestBySequence` | PoP аудитының бер яҙмаһын уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Граждан залогының криптографик бәйләү ҡиммәттәрен уҡый. | Бөтә реестр |
| `FindSorafsReputationJournalAuthorityPolicy` | Абруйҙы теркәүсе модулдең сәйәсәтен уҡый. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` йәки `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Абруй тураһындағы яҙмаларҙы уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Модерация сәйәсәтен һәм иҫәпләгестәрен уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Бер ялыуҙы йәки эште уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Жюри ағзаһының криптографик бәйләү ҡиммәтен йәки уны асыу мәғлүмәттәрен уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Ҡаршылыҡ белдереүҙе йәки һөҙөмтәне уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Ҡатнашмаған өсөн штрафтарҙы һәм шуға бәйле ваҡиғаларҙы уҡый. | Теләһә ҡайһы аккаунт |
| `FindSorafsModerationJurorEligibility` | Жюри ағзаһының ҡатнашыу хоҡуғы тураһындағы мәғлүмәтте уҡый. | Жюри ағзаһы йәки `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Модерация торошоноң тулы күсермәһен уҡый. | `CanManageSorafsModeration` |

## Фильтрлау һәм биттәргә бүлеү {#filtering-and-pagination}

Фильтрлау, сортлау, яландарҙы һайлау һәм исемлек курсорҙары буйынса барыу өсөн коллекцияларға арналған SDK конструкторҙарын йәки CLI `list` командаларын ҡулланығыҙ. Ҡул ҡуйылған ҡабатлана торған һорауҙар тулы элементтарҙы ҡайтара: уларҙың селекторының мәғлүмәтһеҙ бер генә макеты бар һәм ул бер ҡасан да проекцияламай. JSON авторлыҡ конверты билдәһеҙ параметрҙарҙы, шул иҫәптән `ids_projection`, `lane_id` һәм `dsid` параметрҙарын кире ҡаға. Һаҡланған курсор тик беренсе һорауға хеҙмәт күрһәткән Torii процесында ғына йәшәй, шуға күрә курсор ҡалмайынса һәр дауамды шул уҡ экземплярға ебәрегеҙ; яңынан эшләтеп ебәргәндән йәки резервҡа күскәндән һуң һорауҙы яңынан башлағыҙ.

| Параметр | Мәғәнәһе |
| --- | --- |
| `limit`, `offset` | Йәмғеһе нисә юл ҡайтарырға һәм башта нисә юлды үткәреп ебәрергә. |
| `fetch_size` | Бер пакетта нисә юл ҡайтарырға. Ғәҙәттәге ҡиммәт — 100, иң ҙур ҡиммәт — 10 000. |
| `sort_by_metadata_key`, `order` | Юлдарҙы метамәғлүмәттәр асҡысы буйынса үҫә йәки кәмей барыу тәртибендә сортлау. |

Уҡылмаған юлдар ҡалһа, яуапта курсор була. Киләһе пакетты уҡыу өсөн курсорға шул уҡ аккаунт исеменән ҡул ҡуйып, уны Torii-ҙың шул уҡ мөрәжәғәт нөктәһенә ебәрегеҙ.
