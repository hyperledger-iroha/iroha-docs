---
translation_locale: kk
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Сұраулар {#queries}

Iroha сұраулары тізілім күйін өзгертпей оқиды. Ағымдағы деректер моделі сұраулардың екі негізгі түрін ұсынады:

- **жекелік сұраулар** бір нысанды немесе бір мәнді қайтарады
- **итерацияланатын сұраулар**, олар тұтас элементтердің топтамаларын қайтарады

Сұрау конверттерін қолмен құрастырудың орнына SDK ұсынатын типтелген құрастырғыштарды немесе CLI құралын пайдаланыңыз. Төмендегі атаулар — `iroha_data_model::query` ұсынатын ағымдағы сұрау түрлері.

Қолданбалардағы тізімдер үшін сүзуді, сұрыптауды, таңдалған өрістерді, агрегаттарды және курсор арқылы беттеуді қамтамасыз ететін [Torii жинақ сұрауларын](/kk/cookbook/query-ledger-state.md) пайдаланыңыз. Қол қойылған `POST /v1/query` дара сұрауларды және итерацияланатын сұраулардың он бастамасын қабылдайды. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` және `FindAssetEscrowsByAssetDefinitionV1` уақытша курсор режимін талап етеді, ол бірінші топтаманы жалғасусыз қайтарады. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` және `FindAssetFiLinkV1` сақталған курсорларды да қабылдайды. Осы онның барлығы бәріне сәйкес келетін предикатты, шектелген санауды, нөлдік ығысуды және метадеректер бойынша сұрыптаудың болмауын талап етеді. Torii басқа кез келген итерацияланатын пішінді HTTP 400 `query_validation_failed` қатесімен және `signed_query_shape_not_admitted` деп басталатын, сұрауды атайтын және жинақ соңғы нүктелерін тізіп беретін хабарламамен қабылдамайды. Төмендегі каталог тізбектегі орындау пайдаланатын сұрауларды да қамтиды; сұраудың мұнда болуы қол қойылған `/v1/query` оны қабылдайды дегенді білдірмейді.

## Сұрауды кім орындай алады {#who-can-run-a-query}

Сұрауға тіркелген аккаунт қол қояды, ал орындаушы модуль сол аккаунттың нені оқи алатынын тексереді. Әр кестедегі **Қол жеткізу** бағаны әдепкі орындаушы модульге қатысты мына мәндерді пайдаланады:

| Қол жеткізу | Сұрауды кім орындай алады |
| --- | --- |
| Кез келген аккаунт | Әрбір тіркелген аккаунт. |
| Субъект | Сұрау қатысты аккаунт, сол аккаунтқа `CanReadAccountData` ұстаушысы немесе `CanReadAllLedgerData` ұстаушысы. |
| Бүкіл тізілім | `CanReadAllLedgerData` ұстаушысы. |

Басқа мәндер қажетті аккаунтты немесе [рұқсат токенін](/kk/reference/permissions.md) атайды. `CanReadAllLedgerData` рұқсатын тек генезис блогында беруге болады, сондықтан желіні іске қоспас бұрын оның ұстаушыларын таңдаңыз.

## Орындау ортасы және конфигурация {#runtime-and-configuration}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindAbiVersion` | Орындаушы модульдің ABI нұсқасын қайтару. | Кез келген аккаунт |
| `FindExecutorDataModel` | Орындаушы модуль деректер моделінің сипаттамасын қайтару. | Кез келген аккаунт |
| `FindParameters` | Орындаушы модульдің блокчейндегі конфигурация параметрлерін қайтару. | Кез келген аккаунт |

## Аккаунттар және рұқсаттар {#accounts-and-permissions}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindAccountById` | Бір аккаунтты канондық аккаунт ID-і бойынша табу. | Субъект |
| `FindAccountController` | Аккаунтты басқаратын кілтті немесе көп қолтаңба саясатын қайтару. | Субъект |
| `FindAccountByAlias` | Аккаунтты бүркеншік аты бойынша анықтау. | `CanResolveAccountAlias` |
| `FindAccounts` | Тіркелген аккаунттарды тізіп шығару. | Бүкіл тізілім |
| `FindAccountIds` | Тіркелген аккаунт ID тізімін шығару. | Бүкіл тізілім |
| `FindAccountsWithAsset` | Белгілі бір актив анықтамасын ұстайтын аккаунттарды тізіп шығару. | Бүкіл тізілім |
| `FindAliasesByAccountId` | Аккаунтқа байланған бүркеншік аттарды тізіп шығару. | Субъект және `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Бүркеншік ат бойынша қалпына келтіру саясатын табу. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Бүркеншік ат бойынша қалпына келтіру сұранысын табу. | `CanResolveAccountAlias` |
| `FindRoles` | Рөлдерді тізіп шығару. | Бүкіл тізілім |
| `FindRoleIds` | Рөл ID тізімін шығару. | Бүкіл тізілім |
| `FindRolesByAccountId` | Аккаунтқа берілген рөлдерді тізіп шығару. | Субъект |
| `FindPermissionsByAccountId` | Аккаунтқа берілген рұқсаттарды тізіп шығару. | Субъект |

## Домендер және түйіндер {#domains-and-peers}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindDomainById` | Бір доменді `DomainId` бойынша табу. | Кез келген аккаунт |
| `FindDomains` | Тіркелген домендерді тізіп шығару. | Кез келген аккаунт |
| `FindDomainsByAccountId` | Аккаунтқа тиесілі домендерді тізіп шығару. | Субъект |
| `FindDomainEndorsements` | Домен растамаларының жазбаларын тізіп шығару. | Бүкіл тізілім |
| `FindDomainEndorsementPolicy` | Домен растамасы саясатын қайтару. | Кез келген аккаунт |
| `FindDomainCommittee` | Домен комитетін қайтару. | Кез келген аккаунт |
| `FindPeers` | Тізілімге белгілі сенімді түйіндерді тізіп шығару. | Бүкіл тізілім |

## Активтер, NFT және RWA {#assets-nfts-and-rwas}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindAssets` | Актив баланстарын тізіп шығару. | Бүкіл тізілім |
| `FindAssetDefinitions` | Актив анықтамаларын тізіп шығару. | Бүкіл тізілім |
| `FindAssetsByAccountId` | Аккаунт ұстайтын активтерді тізіп шығару. | Субъект |
| `FindAssetById` | Бір актив балансын `AssetId` бойынша табу. | Субъект (ұстаушы) |
| `FindAssetDefinitionById` | Бір актив анықтамасын ID бойынша табу. | Кез келген аккаунт |
| `FindAssetDefinitionDirectHome` | Актив анықтамасына тікелей иелік ететін деректер кеңістігін табу. | Кез келген аккаунт |
| `FindNfts` | NFT тізімін шығару. | Бүкіл тізілім |
| `FindNftById` | Бір NFT нысанын ID бойынша табу. | Бүкіл тізілім |
| `FindNftsByAccountId` | Аккаунтқа тиесілі NFT тізімін шығару. | Субъект |
| `FindNftSaleOfferById` | NFT сатудың бір ұсынысын табу. | Бүкіл тізілім |
| `FindRwas` | Нақты әлем активтерінің тіркелген лоттарын тізіп шығару. | Бүкіл тізілім |

Бұл сұраулар актив иесі анықтамаға қоса алатын сәйкестік және институт жазбаларын оқиды:

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Активтің әр адамға арналған саясаттарын тізіп шығару немесе біреуін таңдау. | Анықтама иесі |
| `FindAssetUidEnrollmentV1` | Актив әрбір ұстаушының тізімге қосылуын талап ететінін көрсету. | Анықтама иесі |
| `FindAssetFiContextV1` | Активтің қаржы институтына қатысты контекстін қайтару. | Анықтама иесі |
| `FindAssetFiLinkV1` | Актив бойынша әмиян байланыстырылған институтты қайтару. | Анықтама иесі немесе әмиян |
| `FindAssetFiTransferReceiptV1` | Институт аударымының бір түбіртегін табу. | Анықтама иесі немесе әмиян |

## Қаржы құралдары {#financial-instruments}

Бұл жазбаларды жасайтын нұсқауларды [Қаржы құралдары](/kk/blockchain/financial-instruments.md) бөлімінен қараңыз.

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindBonds` | Облигацияларды тізіп шығару. | Бүкіл тізілім |
| `FindBondById` | Бір облигацияны табу. | Бүкіл тізілім |
| `FindRepoAgreements` | Кері сатып алу (репо) келісімдерін тізіп шығару. | Бүкіл тізілім |
| `FindSettlementReceiptById` | Аяқталған бір есеп айырысудың түбіртегін табу. | Субъект (есеп айырысу ID-індегі аккаунт) |
| `FindFxCorridorPolicyRegistry` | FX дәліздерінің барлық саясатын қайтару. | Бүкіл тізілім |
| `FindFxCorridorPolicyById` | FX дәлізінің бір саясатын табу. | Бүкіл тізілім |

## Эскроу және дәлелдеме жазбалары {#escrow-and-proof-records}

Эскроу сұраулары [актив эскроуының кіріктірілген ISI нұсқаулары](/kk/blockchain/escrow.md) жасаған жазбаларды, соның ішінде сауда алаңының эскроуларын, активтердің жалпылама құлыптарын және шартты эскроуларды қарап шығады.

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindAssetEscrows` | Актив эскроуы жазбаларын тізіп шығару. | Бүкіл тізілім |
| `FindAssetEscrowById` | Бір актив эскроуын ID бойынша табу. | Бүкіл тізілім |
| `FindAssetEscrowsBySeller` | Актив эскроуларын сатушы бойынша тізіп шығару. | Субъект (сатушы) |
| `FindAssetEscrowsByBuyer` | Актив эскроуларын сатып алушы бойынша тізіп шығару. | Субъект (сатып алушы) |
| `FindAssetEscrowsByStatus` | Актив эскроуларын мәртебесі бойынша тізіп шығару. | Бүкіл тізілім |
| `FindAssetEscrowsByAssetDefinitionV1` | Бір актив анықтамасының барлық эскроуын тізіп шығару. | Анықтама иесі |
| `FindProofRecordById` | Бір дәлелдеме жазбасын ID бойынша табу. | Бүкіл тізілім |
| `FindProofRecords` | Дәлелдеме жазбаларын тізіп шығару. | Бүкіл тізілім |
| `FindProofRecordsByBackend` | Дәлелдеме бэкенді бойынша дәлелдеме жазбаларын тізіп шығару. | Бүкіл тізілім |
| `FindProofRecordsByStatus` | Дәлелдеме жазбаларын мәртебесі бойынша тізіп шығару. | Бүкіл тізілім |
| `FindExecutionProofVerificationById` | Тексерілген бір орындау дәлелдемесінің түбіртегін табу. | Кез келген аккаунт |

## SORA Nexus, Деректердің қолжетімділігі және Пакеттер {#nexus-data-availability-and-packages}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Комиссия демеушілігі бағдарламаларын тізіп шығару. | Бүкіл тізілім |
| `FindFeeSponsorProgramIds` | Комиссия демеушілігі бағдарламаларының ID тізімін шығару. | Бүкіл тізілім |
| `FindFeeSponsorProgramById` | Комиссия демеушілігінің бір бағдарламасын табу. | Субъект (демеуші) |
| `FindFeeSponsorProgramsBySponsor` | Бір демеушінің бағдарламаларын тізіп шығару. | Субъект (демеуші) |
| `FindDataspaceNameOwnerById` | Деректер кеңістігі атауының иесін анықтау. | Кез келген аккаунт |
| `FindDaPinIntentByTicket` | Деректер қолжетімділігіне қатысты бекіту (pin) ниетін билет бойынша табу. | Бүкіл тізілім |
| `FindDaPinIntentByManifest` | Бекіту (pin) ниетін манифест сілтемесі бойынша табу. | Бүкіл тізілім |
| `FindDaPinIntentByAlias` | Бекіту (pin) ниетін бүркеншік ат бойынша табу. | Бүкіл тізілім |
| `FindDaPinIntentByLaneEpochSequence` | Бекіту (pin) ниетін жолақ, эпоха және реттік нөмір бойынша табу. | Бүкіл тізілім |
| `FindMusubiExactPackageV1` | Нақты бір пакет жазбасын және оның ағымдағы редакцияларын оқу. | Кез келген аккаунт |
| `FindMusubiExactReleaseV1` | Нақты бір шығарылым снапшотын оқу. | Кез келген аккаунт |
| `FindMusubiProviderBundleAttestationV1` | Бір провайдердің архив бумасы туралы аттестациясын оқу. | Кез келген аккаунт |
| `FindMusubiResolverIndexV1` | Түпкілікті резолвер индексін беттеп оқу. | Кез келген аккаунт |
| `FindMusubiVersionsV1` | Бір пакеттің түпкілікті нұсқаларын беттеп оқу. | Кез келген аккаунт |
| `FindMusubiMaintainersV1` | Қабылданған қолдаушылар мен күтіп тұрған шақыртпаларды беттеп оқу. | Кез келген аккаунт |
| `FindMusubiArchiveLocationsV1` | Бір архивтің SoraFS жүйесіндегі түпкілікті орындарын беттеп оқу. | Кез келген аккаунт |
| `FindMusubiArchiveRetentionV1` | Архивті сақтау мерзімі туралы жазбаларды беттеп оқу. | Кез келген аккаунт |
| `FindMusubiAliasV1` | Жаһандық бүркеншік аттың ағымдағы нысанасы мен редакциясын оқу. | Кез келген аккаунт |
| `FindMusubiAliasHistoryV1` | Жаһандық бүркеншік ат нысанасының өзгермейтін ауыстырылу тарихын беттеп оқу. | Кез келген аккаунт |
| `FindMusubiOrderedPrefixV1` | Бір реттелген құрылымдық префикстегі пакеттерді беттеп оқу. | Кез келген аккаунт |

## Оракулдар және әлеуметтік желі байланыстары {#oracles-and-social-bindings}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindOracleFeeds` | Оракул деректері ағындарын тізіп шығару. | Кез келген аккаунт |
| `FindOracleFeedById` | Оракул деректерінің бір ағынын табу. | Кез келген аккаунт |
| `FindOracleHistoryByFeedId` | Ағынның сақталған тарихын тізіп шығару. | Бүкіл тізілім |
| `FindOracleProviderStatsByFeedId` | Ағын провайдерлерінің статистикасын тізіп шығару. | Бүкіл тізілім |
| `FindOracleProviderStatsByKey` | Бір провайдердің бір ағын бойынша статистикасын табу. | Бүкіл тізілім |
| `FindOracleDisputes` | Оракул дауларын тізіп шығару. | Бүкіл тізілім |
| `FindOracleDisputesByFeedId` | Ағын бойынша дауларды тізіп шығару. | Бүкіл тізілім |
| `FindOracleDisputeById` | Бір дауды табу. | Бүкіл тізілім |
| `FindOracleChanges` | Ағынға ұсынылған өзгерістерді тізіп шығару. | Бүкіл тізілім |
| `FindOracleChangeById` | Ағынға ұсынылған бір өзгерісті табу. | Бүкіл тізілім |
| `FindDefiOracleAttestationsByKey` | Домен мен субъект бойынша DeFi оракулының аттестацияларын тізіп шығару. | Бүкіл тізілім |
| `FindLatestDefiOracleAttestation` | Домен мен субъект бойынша DeFi оракулының соңғы аттестациясын табу. | Бүкіл тізілім |
| `FindTwitterBindingByHash` | Twitter байланысын хэш бойынша анықтау. | Бүкіл тізілім |
| `FindTwitterBindingsByUaid` | Әмбебап аккаунттың Twitter байланыстарын тізіп шығару. | Бүкіл тізілім |

## Триггерлер, келісімшарттар, транзакциялар және блоктар {#triggers-contracts-transactions-and-blocks}

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindActiveTriggerIds` | Белсенді триггерлердің ID тізімін шығару. | Бүкіл тізілім |
| `FindTriggers` | Триггерлерді тізіп шығару. | Бүкіл тізілім |
| `FindTriggerById` | Бір триггерді ID бойынша табу. | Бүкіл тізілім |
| `FindContractManifestByArtifactId` | Смарт-келісімшарт манифестін деректер кеңістігі мен код хэші бойынша табу. | Кез келген аккаунт |
| `FindGameSessionById` | Бір ойын сеансын табу. | Кез келген аккаунт |
| `FindReplayGameSessionById` | Қайта орындалатын бір ойын сеансын қол қойылған кіріс деректерімен бірге табу. | Кез келген аккаунт |
| `FindTransactions` | Бекітілген транзакцияларды тізіп шығару. | Бүкіл тізілім немесе сүзгі нақты бір уәкілетті аккаунтты таңдаса, Субъект |
| `FindBlocks` | Блоктарды тізіп шығару. | Бүкіл тізілім |
| `FindBlockHeaders` | Блок тақырыптарын тізіп шығару. | Бүкіл тізілім |

## SoraFS {#sorafs}

SoraFS сұраулары тізілімде сақталған қойма жазбаларын оқиды.

| Сұрау | Мақсаты | Қол жеткізу |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS провайдерінің иесін анықтау. | Кез келген аккаунт |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Бір бекіту (pin) манифестін оқу немесе ондай манифестерді беттеп қарау. | Кез келген аккаунт |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Сақтау көлемі тапсырыстары кітабының саясаты мен есептегіштерін оқу. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Тапсырыстарды оқу. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Тапсырыстан бас тарту жазбасын оқу. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Мәмілелерді оқу. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Есеп айырысу түбіртектерін оқу. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Есеп айырысу арналарын оқу. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Тапсырыстар кітабының оқиғаларын беттеп оқу. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Резерв пен жалдау ақысының саясатын оқу. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Провайдерлердің резерв аккаунттарын оқу. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Резерв қозғалыстарын оқу. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Резерв бойынша апелляцияларды оқу. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Резерв оқиғаларын беттеп оқу. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Жөндеу тапсырмаларын оқу. | Кез келген аккаунт |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Жөндеу есептегіштері мен оқиғаларын оқу. | Кез келген аккаунт |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Сақтау дәлелдемелерінің нәтижелерін оқу. | Кез келген аккаунт |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | PoP эмитентінің саясатын және тізбе есептегіштерін оқу. | Кез келген аккаунт |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | PoP тіркелгі деректерінің коммитменттерін оқу. | Кез келген аккаунт |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | PoP бойынша қайтарып алуларды оқу. | Кез келген аккаунт |
| `FindSorafsPopAuditDigestBySequence` | PoP аудитінің бір жазбасын оқу. | Кез келген аккаунт |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Азамат кепілдерінің коммитменттерін оқу. | Бүкіл тізілім |
| `FindSorafsReputationJournalAuthorityPolicy` | Бедел жазбаларын жүргізуші саясатын оқу. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` немесе `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Бедел жазбаларын оқу. | Кез келген аккаунт |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Модерация саясаты мен есептегіштерін оқу. | Кез келген аккаунт |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Бір апелляцияны немесе істі оқу. | Кез келген аккаунт |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Алқа мүшесінің коммитментін немесе оның ашылуын оқу. | Кез келген аккаунт |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Қарсылықты немесе нәтижені оқу. | Кез келген аккаунт |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Қатыспағаны үшін айыппұлдар мен оқиғаларды оқу. | Кез келген аккаунт |
| `FindSorafsModerationJurorEligibility` | Алқа мүшесінің қатысуға құқылы екенін оқу. | Алқа мүшесі немесе `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Модерацияның толық снапшотын оқу. | `CanManageSorafsModeration` |

## Сүзу және беттеу {#filtering-and-pagination}

Сүзу, сұрыптау, өрістерді таңдау және тізім курсорларын бақылау үшін жинақтарға арналған SDK құрастырғыштарын немесе CLI `list` командаларын пайдаланыңыз. Қол қойылған итерацияланатын сұраулар тұтас элементтерді қайтарады: олардың селекторының деректерсіз бір ғана пішімі бар және ол ешқашан проекция жасамайды. JSON авторлық конверті белгісіз параметрлерді, соның ішінде `ids_projection`, `lane_id` және `dsid` параметрлерін қабылдамайды. Сақталған курсор тек бірінші сұрауға қызмет көрсеткен Torii процесінде ғана өмір сүреді, сондықтан курсор қалмағанша әр жалғасуды сол данаға жіберіңіз; қайта іске қосудан немесе резервке ауысудан кейін сұрауды қайтадан бастаңыз.

| Параметр | Мағынасы |
| --- | --- |
| `limit`, `offset` | Барлығы қанша жол қайтару және алдымен қаншасын өткізіп жіберу керегі. |
| `fetch_size` | Бір топтамада қанша жол қайтару керегі. Әдепкі мән — 100, ең көбі — 10,000. |
| `sort_by_metadata_key`, `order` | Жолдарды метадерек кілті бойынша өсу немесе кему ретімен сұрыптау. |

Жолдар әлі қалса, жауапта курсор болады. Келесі топтаманы оқу үшін курсорды сол Torii соңғы нүктесіне сол аккаунттың қолтаңбасымен жіберіңіз.
