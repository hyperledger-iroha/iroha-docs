---
translation_locale: uz
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# So‘rovlar {#queries}

Iroha so‘rovlari reyestr holatini o‘zgartirmasdan o‘qiydi. Joriy ma’lumotlar modeli so‘rovlarning ikki umumiy shaklini taqdim etadi:

- bitta obyekt yoki bitta qiymat qaytaradigan **yakka so‘rovlar**
- **iteratsiyali so‘rovlar**, ular to‘liq elementlardan iborat paketlarni qaytaradi

So‘rov o‘ramlarini qo‘lda tuzish o‘rniga SDK-ning tiplangan tuzuvchilaridan yoki CLI vositasidan foydalaning. Quyidagi nomlar `iroha_data_model::query` taqdim etadigan joriy so‘rov turlaridir.

Ilova ro‘yxatlari uchun filtrlash, saralash, tanlangan maydonlar, agregatlar va kursor bo‘yicha sahifalashni ta’minlaydigan [Torii to‘plam so‘rovlari](/uz/cookbook/query-ledger-state.md) dan foydalaning. Imzolangan `POST /v1/query` yagona so‘rovlarni va o‘nta iteratsiyali so‘rov boshlanishini qabul qiladi. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` va `FindAssetEscrowsByAssetDefinitionV1` vaqtinchalik kursor rejimini talab qiladi; bu rejim birinchi paketni davomsiz qaytaradi. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` va `FindAssetFiLinkV1` saqlanadigan kursorlarni ham qabul qiladi. O‘ntasining hammasi barchasiga mos keluvchi predikatni, cheklangan sanashni, nol siljishni va metama’lumot bo‘yicha saralash yo‘qligini talab qiladi. Torii boshqa har qanday iteratsiyali shaklni HTTP 400 `query_validation_failed` va `signed_query_shape_not_admitted` bilan boshlanadigan, so‘rov nomini ko‘rsatadigan hamda to‘plam oxirgi nuqtalarini sanab o‘tadigan xabar bilan rad etadi. Quyidagi katalog zanjirdagi bajarilishda ishlatiladigan so‘rovlarni ham qamrab oladi; so‘rovning bu yerda mavjudligi imzolangan `/v1/query` uni qabul qilishini anglatmaydi.

## So‘rovni kim bajara oladi {#who-can-run-a-query}

So‘rovni ro‘yxatdan o‘tgan hisob imzolaydi, ijrochi esa bu hisob nimani o‘qiy olishini tekshiradi. Har bir jadvaldagi **Kirish huquqi** ustunida standart ijrochi uchun quyidagi qiymatlar ishlatiladi:

| Kirish huquqi | So‘rovni kim bajara oladi |
| --- | --- |
| Istalgan hisob | Ro‘yxatdan o‘tgan har bir hisob. |
| Subyekt | So‘rov tegishli bo‘lgan hisob, shu hisob uchun `CanReadAccountData` ga ega hisob yoki `CanReadAllLedgerData` ga ega hisob. |
| Butun reyestr | `CanReadAllLedgerData` ga ega hisob. |

Boshqa qiymatlar kerakli hisobni yoki [ruxsat tokenini](/uz/reference/permissions.md) ko‘rsatadi. `CanReadAllLedgerData` ni faqat genezis blokida berish mumkin, shuning uchun u kimda bo‘lishini tarmoqni ishga tushirishdan oldin tanlang.

## Bajarish muhiti va konfiguratsiya {#runtime-and-configuration}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindAbiVersion` | Ijrochining ABI versiyasini qaytaradi. | Istalgan hisob |
| `FindExecutorDataModel` | Ijrochining ma’lumotlar modeli tavsifini qaytaradi. | Istalgan hisob |
| `FindParameters` | Ijrochining zanjirdagi konfiguratsiya parametrlarini qaytaradi. | Istalgan hisob |

## Hisoblar va ruxsatlar {#accounts-and-permissions}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindAccountById` | Kanonik hisob identifikatori bo‘yicha bitta hisobni topadi. | Subyekt |
| `FindAccountController` | Hisobni boshqaradigan kalitni yoki ko‘p imzoli siyosatni qaytaradi. | Subyekt |
| `FindAccountByAlias` | Hisob taxallusi bo‘yicha hisobni aniqlaydi. | `CanResolveAccountAlias` |
| `FindAccounts` | Ro‘yxatdan o‘tgan hisoblarni sanab beradi. | Butun reyestr |
| `FindAccountIds` | Ro‘yxatdan o‘tgan hisoblarning identifikatorlarini sanab beradi. | Butun reyestr |
| `FindAccountsWithAsset` | Berilgan aktiv ta’rifi birliklariga ega hisoblarni sanab beradi. | Butun reyestr |
| `FindAliasesByAccountId` | Hisobga bog‘langan taxalluslarni sanab beradi. | Subyekt va `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Taxallus uchun tiklash siyosatini topadi. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Taxallus uchun tiklash so‘rovini topadi. | `CanResolveAccountAlias` |
| `FindRoles` | Rollarni sanab beradi. | Butun reyestr |
| `FindRoleIds` | Rol identifikatorlarini sanab beradi. | Butun reyestr |
| `FindRolesByAccountId` | Hisobga berilgan rollarni sanab beradi. | Subyekt |
| `FindPermissionsByAccountId` | Hisobga berilgan ruxsatlarni sanab beradi. | Subyekt |

## Domenlar va tugunlar {#domains-and-peers}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindDomainById` | `DomainId` bo‘yicha bitta domenni topadi. | Istalgan hisob |
| `FindDomains` | Ro‘yxatdan o‘tgan domenlarni sanab beradi. | Istalgan hisob |
| `FindDomainsByAccountId` | Hisobga tegishli domenlarni sanab beradi. | Subyekt |
| `FindDomainEndorsements` | Domen tasdiqlari yozuvlarini sanab beradi. | Butun reyestr |
| `FindDomainEndorsementPolicy` | Domenni tasdiqlash siyosatini qaytaradi. | Istalgan hisob |
| `FindDomainCommittee` | Domen qo‘mitasini qaytaradi. | Istalgan hisob |
| `FindPeers` | Reyestrga ma’lum ishonchli tugunlarni sanab beradi. | Butun reyestr |

## Aktivlar, NFT va RWA {#assets-nfts-and-rwas}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindAssets` | Aktiv balanslarini sanab beradi. | Butun reyestr |
| `FindAssetDefinitions` | Aktiv ta’riflarini sanab beradi. | Butun reyestr |
| `FindAssetsByAccountId` | Hisobdagi aktivlarni sanab beradi. | Subyekt |
| `FindAssetById` | `AssetId` bo‘yicha bitta aktiv balansini topadi. | Subyekt (balans egasi) |
| `FindAssetDefinitionById` | Identifikator bo‘yicha bitta aktiv ta’rifini topadi. | Istalgan hisob |
| `FindAssetDefinitionDirectHome` | Aktiv ta’rifi bevosita tegishli bo‘lgan ma’lumotlar makonini topadi. | Istalgan hisob |
| `FindNfts` | NFT tokenlarini sanab beradi. | Butun reyestr |
| `FindNftById` | Identifikator bo‘yicha bitta NFT tokenini topadi. | Butun reyestr |
| `FindNftsByAccountId` | Hisobga tegishli NFT tokenlarini sanab beradi. | Subyekt |
| `FindNftSaleOfferById` | Bitta NFT sotuv taklifini topadi. | Butun reyestr |
| `FindRwas` | Ro‘yxatdan o‘tgan real dunyo aktivlari lotlarini sanab beradi. | Butun reyestr |

Quyidagi so‘rovlar aktiv egasi ta’rifga biriktirishi mumkin bo‘lgan shaxs va muassasa yozuvlarini o‘qiydi:

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Aktivning har bir shaxsga oid siyosatlarini sanab beradi yoki ulardan birini tanlaydi. | Ta’rif egasi |
| `FindAssetUidEnrollmentV1` | Aktiv har bir egasidan ro‘yxatga olinishni talab qilishini ko‘rsatadi. | Ta’rif egasi |
| `FindAssetFiContextV1` | Aktivning moliya muassasasi kontekstini qaytaradi. | Ta’rif egasi |
| `FindAssetFiLinkV1` | Aktiv bo‘yicha hamyon bog‘langan muassasani qaytaradi. | Ta’rif egasi yoki hamyon |
| `FindAssetFiTransferReceiptV1` | Muassasa o‘tkazmasining bitta kvitansiyasini topadi. | Ta’rif egasi yoki hamyon |

## Moliyaviy instrumentlar {#financial-instruments}

Bu yozuvlarni yaratadigan ko‘rsatmalar uchun [Moliyaviy instrumentlar](/uz/blockchain/financial-instruments.md) sahifasiga qarang.

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindBonds` | Obligatsiyalarni sanab beradi. | Butun reyestr |
| `FindBondById` | Bitta obligatsiyani topadi. | Butun reyestr |
| `FindRepoAgreements` | Qayta sotib olish shartnomalarini sanab beradi. | Butun reyestr |
| `FindSettlementReceiptById` | Bitta tugallangan hisob-kitobning kvitansiyasini topadi. | Subyekt (hisob-kitob identifikatoridagi hisob) |
| `FindFxCorridorPolicyRegistry` | Har bir FX to‘lov yo‘nalishi siyosatini qaytaradi. | Butun reyestr |
| `FindFxCorridorPolicyById` | Bitta FX to‘lov yo‘nalishi siyosatini topadi. | Butun reyestr |

## Eskrou va isbot yozuvlari {#escrow-and-proof-records}

Eskrou so‘rovlari [o‘rnatilgan aktiv eskrousining ISI ko‘rsatmalari](/uz/blockchain/escrow.md) yaratgan yozuvlarni ko‘rib chiqadi; ularga savdo maydonchasi eskroulari, umumiy aktiv qulflari va shartli eskroular kiradi.

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindAssetEscrows` | Aktiv eskrousi yozuvlarini sanab beradi. | Butun reyestr |
| `FindAssetEscrowById` | Identifikator bo‘yicha bitta aktiv eskrousini topadi. | Butun reyestr |
| `FindAssetEscrowsBySeller` | Aktiv eskroularini sotuvchi bo‘yicha sanab beradi. | Subyekt (sotuvchi) |
| `FindAssetEscrowsByBuyer` | Aktiv eskroularini xaridor bo‘yicha sanab beradi. | Subyekt (xaridor) |
| `FindAssetEscrowsByStatus` | Aktiv eskroularini holati bo‘yicha sanab beradi. | Butun reyestr |
| `FindAssetEscrowsByAssetDefinitionV1` | Bitta aktiv ta’rifining barcha eskroularini sanab beradi. | Ta’rif egasi |
| `FindProofRecordById` | Identifikator bo‘yicha bitta isbot yozuvini topadi. | Butun reyestr |
| `FindProofRecords` | Isbot yozuvlarini sanab beradi. | Butun reyestr |
| `FindProofRecordsByBackend` | Isbot backendi bo‘yicha isbot yozuvlarini sanab beradi. | Butun reyestr |
| `FindProofRecordsByStatus` | Isbot yozuvlarini holati bo‘yicha sanab beradi. | Butun reyestr |
| `FindExecutionProofVerificationById` | Tekshirilgan bitta bajarilish isbotining kvitansiyasini topadi. | Istalgan hisob |

## SORA Nexus, Ma'lumotlarning mavjudligi va Paketlar {#nexus-data-availability-and-packages}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Komissiya homiyligi dasturlarini sanab beradi. | Butun reyestr |
| `FindFeeSponsorProgramIds` | Komissiya homiyligi dasturlarining identifikatorlarini sanab beradi. | Butun reyestr |
| `FindFeeSponsorProgramById` | Bitta komissiya homiyligi dasturini topadi. | Subyekt (homiy) |
| `FindFeeSponsorProgramsBySponsor` | Bitta homiyning dasturlarini sanab beradi. | Subyekt (homiy) |
| `FindDataspaceNameOwnerById` | Ma’lumotlar makoni nomining egasini aniqlaydi. | Istalgan hisob |
| `FindDaPinIntentByTicket` | Ma’lumotlar mavjudligi uchun saqlashga biriktirish niyatini chipta bo‘yicha topadi. | Butun reyestr |
| `FindDaPinIntentByManifest` | Saqlashga biriktirish niyatini manifest havolasi bo‘yicha topadi. | Butun reyestr |
| `FindDaPinIntentByAlias` | Saqlashga biriktirish niyatini taxallus bo‘yicha topadi. | Butun reyestr |
| `FindDaPinIntentByLaneEpochSequence` | Saqlashga biriktirish niyatini yo‘lak, epoxa va tartib raqami bo‘yicha topadi. | Butun reyestr |
| `FindMusubiExactPackageV1` | Aniq bitta paket yozuvini va uning joriy tahrirlarini o‘qiydi. | Istalgan hisob |
| `FindMusubiExactReleaseV1` | Aniq bitta relizning holat nusxasini o‘qiydi. | Istalgan hisob |
| `FindMusubiProviderBundleAttestationV1` | Bitta provayderning arxiv to‘plami tasdiqnomasini o‘qiydi. | Istalgan hisob |
| `FindMusubiResolverIndexV1` | Bog‘liqliklarni aniqlash uchun yakunlangan indeksni sahifalab beradi. | Istalgan hisob |
| `FindMusubiVersionsV1` | Bitta paketning yakunlangan versiyalarini sahifalab beradi. | Istalgan hisob |
| `FindMusubiMaintainersV1` | Qabul qilingan yurituvchilar va kutilayotgan taklifnomalarni sahifalab beradi. | Istalgan hisob |
| `FindMusubiArchiveLocationsV1` | Bitta arxivning yakunlangan SoraFS joylashuvlarini sahifalab beradi. | Istalgan hisob |
| `FindMusubiArchiveRetentionV1` | Arxivni saqlash muddati yozuvlarini sahifalab beradi. | Istalgan hisob |
| `FindMusubiAliasV1` | Global taxallusning joriy nishoni va tahririni o‘qiydi. | Istalgan hisob |
| `FindMusubiAliasHistoryV1` | Global taxallusni qayta yo‘naltirishlarning o‘zgarmas tarixini sahifalab beradi. | Istalgan hisob |
| `FindMusubiOrderedPrefixV1` | Bitta tartiblangan strukturaviy prefiks ostidagi paketlarni sahifalab beradi. | Istalgan hisob |

## Orakullar va ijtimoiy tarmoq bog‘lanishlari {#oracles-and-social-bindings}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindOracleFeeds` | Orakul ma’lumot oqimlarini sanab beradi. | Istalgan hisob |
| `FindOracleFeedById` | Bitta orakul ma’lumot oqimini topadi. | Istalgan hisob |
| `FindOracleHistoryByFeedId` | Ma’lumot oqimining saqlab qolingan tarixini sanab beradi. | Butun reyestr |
| `FindOracleProviderStatsByFeedId` | Ma’lumot oqimi bo‘yicha provayderlar statistikasini sanab beradi. | Butun reyestr |
| `FindOracleProviderStatsByKey` | Bitta ma’lumot oqimi bo‘yicha bitta provayder statistikasini topadi. | Butun reyestr |
| `FindOracleDisputes` | Orakul nizolarini sanab beradi. | Butun reyestr |
| `FindOracleDisputesByFeedId` | Ma’lumot oqimi bo‘yicha nizolarni sanab beradi. | Butun reyestr |
| `FindOracleDisputeById` | Bitta nizoni topadi. | Butun reyestr |
| `FindOracleChanges` | Ma’lumot oqimlariga taklif qilingan o‘zgarishlarni sanab beradi. | Butun reyestr |
| `FindOracleChangeById` | Ma’lumot oqimiga taklif qilingan bitta o‘zgarishni topadi. | Butun reyestr |
| `FindDefiOracleAttestationsByKey` | Domen va subyekt bo‘yicha DeFi orakul tasdiqnomalarini sanab beradi. | Butun reyestr |
| `FindLatestDefiOracleAttestation` | Domen va subyekt bo‘yicha eng so‘nggi DeFi orakul tasdiqnomasini topadi. | Butun reyestr |
| `FindTwitterBindingByHash` | Twitter bog‘lanishini xesh bo‘yicha aniqlaydi. | Butun reyestr |
| `FindTwitterBindingsByUaid` | Universal hisobning Twitter bog‘lanishlarini sanab beradi. | Butun reyestr |

## Triggerlar, shartnomalar, tranzaksiyalar va bloklar {#triggers-contracts-transactions-and-blocks}

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindActiveTriggerIds` | Faol triggerlarning identifikatorlarini sanab beradi. | Butun reyestr |
| `FindTriggers` | Triggerlarni sanab beradi. | Butun reyestr |
| `FindTriggerById` | Identifikator bo‘yicha bitta triggerni topadi. | Butun reyestr |
| `FindContractManifestByArtifactId` | Ma’lumotlar makoni va kod xeshi bo‘yicha aqlli shartnoma manifestini topadi. | Istalgan hisob |
| `FindGameSessionById` | Bitta o‘yin seansini topadi. | Istalgan hisob |
| `FindReplayGameSessionById` | Qayta ijro etiladigan bitta o‘yin seansini imzolangan kirish ma’lumotlari bilan topadi. | Istalgan hisob |
| `FindTransactions` | Yakunlangan tranzaksiyalarni sanab beradi. | Butun reyestr yoki filtr aniq bitta vakolatli hisobni tanlasa, Subyekt |
| `FindBlocks` | Bloklarni sanab beradi. | Butun reyestr |
| `FindBlockHeaders` | Blok sarlavhalarini sanab beradi. | Butun reyestr |

## SoraFS {#sorafs}

SoraFS so‘rovlari reyestrda turgan saqlash yozuvlarini o‘qiydi.

| So‘rov | Vazifasi | Kirish huquqi |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS provayderining egasini aniqlaydi. | Istalgan hisob |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Saqlashga biriktirish manifestining bittasini o‘qiydi yoki ularni sahifalab beradi. | Istalgan hisob |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Saqlash buyurtmalari kitobining siyosati va hisoblagichlarini o‘qiydi. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Buyurtmalarni o‘qiydi. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Buyurtmaning bekor qilinishini o‘qiydi. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Bitimlarni o‘qiydi. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Hisob-kitob kvitansiyalarini o‘qiydi. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Hisob-kitob kanallarini o‘qiydi. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Buyurtmalar kitobi hodisalarini sahifalab beradi. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Zaxira va ijara haqi siyosatini o‘qiydi. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Provayderlarning zaxira hisoblarini o‘qiydi. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Zaxira harakatlarini o‘qiydi. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Zaxira bo‘yicha apellyatsiyalarni o‘qiydi. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Zaxira hodisalarini sahifalab beradi. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Tuzatish vazifalarini o‘qiydi. | Istalgan hisob |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Tuzatish hisoblagichlari va hodisalarini o‘qiydi. | Istalgan hisob |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Saqlash isboti natijalarini o‘qiydi. | Istalgan hisob |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | PoP emitenti siyosatini va registr hisoblagichlarini o‘qiydi. | Istalgan hisob |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | PoP guvohnomalari kommitmentlarini o‘qiydi. | Istalgan hisob |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | PoP guvohnomalari bekor qilinganini o‘qiydi. | Istalgan hisob |
| `FindSorafsPopAuditDigestBySequence` | Bitta PoP audit yozuvini o‘qiydi. | Istalgan hisob |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Fuqarolik garovi kommitmentlarini o‘qiydi. | Butun reyestr |
| `FindSorafsReputationJournalAuthorityPolicy` | Obro‘ni qayd etuvchi siyosatini o‘qiydi. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` yoki `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Obro‘ yozuvlarini o‘qiydi. | Istalgan hisob |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Moderatsiya siyosati va hisoblagichlarini o‘qiydi. | Istalgan hisob |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Bitta apellyatsiyani yoki ishni o‘qiydi. | Istalgan hisob |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Hay’at a’zosining kommitmentini yoki uning ochilishini o‘qiydi. | Istalgan hisob |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | E’tirozni yoki natijani o‘qiydi. | Istalgan hisob |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Qatnashmaganlik uchun jarimalarni va hodisalarni o‘qiydi. | Istalgan hisob |
| `FindSorafsModerationJurorEligibility` | Hay’at a’zosining talablarga mosligini o‘qiydi. | Hay’at a’zosi yoki `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Moderatsiyaning to‘liq holat nusxasini o‘qiydi. | `CanManageSorafsModeration` |

## Filtrlash va sahifalash {#filtering-and-pagination}

Filtrlash, saralash, maydonlarni tanlash va ro‘yxat kursorlariga amal qilish uchun to‘plam SDK quruvchilaridan yoki CLI `list` buyruqlaridan foydalaning. Imzolangan iteratsiyali so‘rovlar to‘liq elementlarni qaytaradi: ularning selektori ma’lumotsiz yagona tuzilishga ega va hech qachon proyeksiya qilmaydi. JSON muallif konverti noma’lum parametrlarni, jumladan `ids_projection`, `lane_id` va `dsid` ni rad etadi. Saqlangan kursor faqat birinchi so‘rovga xizmat ko‘rsatgan Torii jarayonida yashaydi, shuning uchun kursor qolmaguncha har bir davom so‘rovini o‘sha nusxaga yuboring; qayta ishga tushirish yoki zaxiraga o‘tishdan keyin so‘rovni qaytadan boshlang.

| Parametr | Ma’nosi |
| --- | --- |
| `limit`, `offset` | Jami nechta satr qaytarish va boshida nechtasini o‘tkazib yuborish. |
| `fetch_size` | Bitta paketda nechta satr qaytarish. Standart qiymat — 100, eng katta qiymat — 10,000. |
| `sort_by_metadata_key`, `order` | Satrlarni metama’lumot kaliti bo‘yicha o‘sish yoki kamayish tartibida saralash. |

Yana satrlar qolgan bo‘lsa, javobda kursor keladi. Keyingi paketni o‘qish uchun kursorni aynan shu Torii so‘nggi nuqtasiga, xuddi shu hisob imzosi bilan yuboring.
