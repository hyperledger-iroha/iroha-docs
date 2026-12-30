---
translation_locale: uz
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# So'rovlar {#queries}

Iroha so‘rovlari reyestr holatini o‘zgartirmasdan o‘qiydi. Joriy ma’lumot modeli ikki keng so‘rov shaklini taqdim etadi:

- bir obyekt yoki bitta qiymatni qaytaradigan yagona so‘rovlar
- **iteratsiyali so‘rovlar**, ular to‘liq elementlardan iborat paketlarni qaytaradi

SDK tipidagi quruvchilar yoki CLI dan foydalaning, so‘rov ma’lumotlari konteynerlarini qo‘lda qurish o‘rniga. Quyida keltirilgan nomlar `iroha_data_model::query` tomonidan taqdim etilgan joriy so‘rov turlari hisoblanadi.

Ilova ro‘yxatlari uchun filtrlash, saralash, tanlangan maydonlar, agregatlar va kursor bo‘yicha sahifalashni ta’minlaydigan [Torii to‘plam so‘rovlari](/uz/cookbook/query-ledger-state.md) dan foydalaning. Imzolangan `POST /v1/query` yagona so‘rovlarni va o‘nta iteratsiyali so‘rov boshlanishini qabul qiladi. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` va `FindAssetEscrowsByAssetDefinitionV1` vaqtinchalik kursor rejimini talab qiladi; bu rejim birinchi paketni davomsiz qaytaradi. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` va `FindAssetFiLinkV1` saqlanadigan kursorlarni ham qabul qiladi. O‘ntasining hammasi barchasiga mos keluvchi predikatni, cheklangan sanashni, nol siljishni va metama’lumot bo‘yicha saralash yo‘qligini talab qiladi. Torii boshqa har qanday iteratsiyali shaklni HTTP 400 `query_validation_failed` va `signed_query_shape_not_admitted` bilan boshlanadigan, so‘rov nomini ko‘rsatadigan hamda to‘plam oxirgi nuqtalarini sanab o‘tadigan xabar bilan rad etadi. Quyidagi katalog zanjirdagi bajarilishda ishlatiladigan so‘rovlarni ham qamrab oladi; so‘rovning bu yerda mavjudligi imzolangan `/v1/query` uni qabul qilishini anglatmaydi.

## dasturiy ta'minotni bajarish muhiti va sozlamalar {#runtime-and-configuration}

|So'rov| Maqsad |
| --- | --- |
| `FindAbiVersion` |Ijrochi ABI versiyasini qaytaring.|
| `FindExecutorDataModel` |Ijrochi ma'lumot modeli tavsifini qaytaring.|
| `FindParameters` |Zanjir ustidagi ijrochi sozlamalari parametrlarini qaytaring.|

## Hisoblar va Ruxsatlar {#accounts-and-permissions}

|So'rov| Maqsad |
| --- | --- |
| `FindAccountById` |Bitta protokol-standart hisob identifikatori bilan bitta hisobni toping.|
| `FindAccountByAlias` |Hisob aliasini hisobga aniqlash.|
| `FindAccounts` |Ro‘yxatga olingan hisoblarni ko‘rsatish.|
| `FindAccountIds` |Ro‘yxatga olingan hisob raqamlarini ko‘rsating.|
| `FindAccountsWithAsset` |Berilgan aktiv ta'rifiga ega hisoblarni ro'yxatlang.|
| `FindAliasesByAccountId` |Hisobga bog‘langan laqamlarni ro‘yxatlang.|
| `FindAccountRecoveryPolicyByAlias` |Alias uchun tiklash siyosatini toping.|
| `FindAccountRecoveryRequestByAlias` |Alias uchun tiklash so‘rovini toping.|
| `FindRoles` |Rollarni ro'yxatlang.|
| `FindRoleIds` |Rol IDlarini ro'yxatlang.|
| `FindRolesByAccountId` |Hisobga berilgan rollarni ro'yxatlash.|
| `FindPermissionsByAccountId` |Hisobga berilgan ruxsatlarni ro'yxatlang.|

## Domenlar va tarmoq tengdoshlar {#domains-and-peers}

|So'rov| Maqsad |
| --- | --- |
| `FindDomainById` |`DomainId` orqali bitta domenni toping.|
| `FindDomains` |Ro‘yxatga olingan domenlarni ko‘rsatish.|
| `FindDomainsByAccountId` |Hisobga tegishli domenlarni ro'yxatlang.|
| `FindDomainEndorsements` | Domenni qo‘llab-quvvatlash yozuvlarini ro‘yxatlang. |
| `FindDomainEndorsementPolicy` |Domen qo‘llab-quvvatlash siyosatini qaytaring.|
| `FindDomainCommittee` | Domen qo'mitasini qaytaring. |
| `FindPeers` |Blockchain daftariga ma'lum bo'lgan ishonchli tarmoq hamkasblarini ro'yxatini tuzing.|

## Aktivlar, NFTs, va RWAs {#assets-nfts-and-rwas}

|So'rov| Maqsad |
| --- | --- |
| `FindAssets` |Aktiv balanslarini ro'yxatlang.|
| `FindAssetDefinitions` |Aktiv ta'riflarini ro'yxatlang.|
| `FindAssetsByAccountId` |Hisobda saqlanayotgan aktivlarni ro'yxatlang.|
| `FindAssetById` |`AssetId` bo‘yicha bitta aktiv balansini toping.|
| `FindAssetDefinitionById` |ID bo‘yicha bitta aktiv ta’rifini toping.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Bitta aktiv ta’rifiga tegishli UID siyosatlarini ro‘yxatlang. Istasangiz, ro‘yxatni UID bo‘yicha filtrlang. Bu siyosatlarni faqat aktiv ta’rifining egasi o‘qiy oladi. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Barcha aktiv egalari uchun majburiy UID ro‘yxatidan o‘tish talabi amal qilishini yoki qilmasligini aktiv ta’rifining egasiga ko‘rsating. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Moliya muassasasining talablarga muvofiqligi, mazmuni oshkor qilinmaydigan havola bo‘yicha bergan tasdig‘i va hamyonning joriy bog‘lanishi haqidagi ma’lumotlarni o‘qing. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Aktiv ta’rifi, aktivning muayyan nusxasi, jo‘natuvchi hamyon, ijro chaqiruvining xeshi va o‘tkazmaning ijro bayonnomasidagi indeksi bo‘yicha o‘zgarmas o‘tkazma kvitansiyasini toping. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Aktivning kutilgan nusxasi va UID qiymatini ko‘rsatib, muayyan bog‘lanishni tasdiqlash yoki o‘tkazmani amalga oshirish uchun moliya muassasasining joriy kontekstini o‘qing. |
| `FindNfts` | Roʻyxat NFTs. |
| `FindNftsByAccountId` |Hisobga tegishli NFTs roʻyxati.|
| `FindRwas` |Ro‘yxatga olingan real dunyo aktivlari partiyalarini ko‘rsatish.|

## Depozit va Dalillar Qaydnomalari {#escrow-and-proof-records}

Eskrou so‘rovlari [mahalliy aktiv eskrousi ISIs](/uz/blockchain/escrow.md) tomonidan yaratilgan yozuvlarni, jumladan bozor eskroulari, umumiy aktiv qulflari va shartli eskroularni tekshiradi.

|So'rov| Maqsad |
| --- | --- |
| `FindAssetEscrows` |Aktivlarni ishonch hisobvarag‘i yozuvlarini ro‘yxatlang.|
| `FindAssetEscrowById` |ID bo‘yicha bitta aktiv eskrouni toping.|
| `FindAssetEscrowsBySeller` |Aktivlarni sotuvchi bo‘yicha ro‘yxatlang.|
| `FindAssetEscrowsByBuyer` |Mijoz bo‘yicha aktivlarni garovga ro‘yxatlang.|
| `FindAssetEscrowsByStatus` |Aktivlarni garov holatiga ko'ra ro‘yxatlang.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Yozuvlar soni nol bo‘lsa ham, aktivning bitta nusxasi uchun ishga tushirilgan eskrou doirasini va undagi barcha yozuvlarni o‘qing. |
| `FindProofRecordById` |ID bo‘yicha bitta tasdiqlash yozuvini toping.|
| `FindProofRecords` |Isbot yozuvlarini ro‘yxatlang.|
| `FindProofRecordsByBackend` |Isbot orqa tizimi uchun isbot yozuvlarini roʻyxatlash.|
| `FindProofRecordsByStatus` |Dalil yozuvlarini holatga ko‘ra ro‘yxatlang.|

## SORA Nexus, Ma'lumotlarning mavjudligi va Paketlar {#nexus-data-availability-and-packages}

|So'rov| Maqsad |
| --- | --- |
| `FindRepoAgreements` |Zanjirda saqlangan repo va teskari repo kelishuvlarini ro‘yxatlang.|
| `FindTwitterBindingByHash` |Kriptografik xesh orqali Twitter bog‘lanishini hal qiling.|
| `FindDaPinIntentByTicket` |Chipta orqali ma'lumot mavjudligi pin ni toping.|
| `FindDaPinIntentByManifest` |Manifest havolasiga ko‘ra pin niyatini toping.|
| `FindDaPinIntentByAlias` |Alias orqali pin maqsadini toping.|
| `FindDaPinIntentByLaneEpochSequence` |Ishga tushirish yo‘lagi, davr va ketma-ketlik bo‘yicha pin ni toping.|
| `FindSorafsProviderOwner` |SoraFS provayderining egasini aniqlang.|
| `FindDataspaceNameOwnerById` |Ma’lumotlar makoni taxallusining faol SNS egasini aniqlash.|
| `FindMusubiExactPackageV1` |Bir aniq paket yozuvini va uning joriy tahririyatlarini o'qing.|
| `FindMusubiExactReleaseV1` |Bir aniq chiqarilgan snapshotni o'qing.|
| `FindMusubiProviderBundleAttestationV1` |Bir provayderning arxiv-paket tasdig'ini o'qing.|
| `FindMusubiResolverIndexV1` | Yakunlangan rezolyutor indeksini sahifalang.|
| `FindMusubiVersionsV1` |Bir paket uchun sahifa yakunlangan versiyalari.|
| `FindMusubiMaintainersV1` |Sahifa qabul qilingan saqlovchilar va kutayotgan takliflarni ko‘rsatadi.|
| `FindMusubiArchiveLocationsV1` |Bitta arxiv uchun SoraFS joylar sahifasi yakunlandi.|
| `FindMusubiArchiveRetentionV1` |Sahifa arxiv-saqlash yozuvlari.|
| `FindMusubiAliasV1` |Global aliasning joriy maqsadi va tahririni o‘qing.|
| `FindMusubiAliasHistoryV1` | Butun dunyo aliasining o'zgarmas qayta yo'naltirish tarixini sahifalang.|
| `FindMusubiOrderedPrefixV1` |Sahifa paketlari bitta tartiblangan struktural prefiks ostida.|

## Trig‘gerlar, Shartnomalar, Tranzaksiyalar va Bloklar {#triggers-contracts-transactions-and-blocks}

|So'rov| Maqsad |
| --- | --- |
| `FindActiveTriggerIds` |Faol trigger identifikatorlarini ro'yxatlang.|
| `FindTriggers` |Tetiklagichlarni ro'yxatlash.|
| `FindTriggerById` |Bitta triggerni ID bo‘yicha toping.|
| `FindContractManifestByArtifactId` |Aqlli shartnoma manifestini uning ma’lumotlar makoni artefakti identifikatori bo‘yicha toping.|
| `FindTransactions` |Yakunlangan tranzaksiyalar ro'yxatini tuzing.|
| `FindBlocks` |Bloklarni ro'yxatlash.|
| `FindBlockHeaders` |Blok sarlavhalarini ro'yxatlang.|

## Filtrlash va sahifalash {#filtering-and-pagination}

Filtrlash, saralash, maydonlarni tanlash va ro‘yxat kursorlariga amal qilish uchun to‘plam SDK quruvchilaridan yoki CLI `list` buyruqlaridan foydalaning. Imzolangan iteratsiyali so‘rovlar to‘liq elementlarni qaytaradi: ularning selektori ma’lumotsiz yagona tuzilishga ega va hech qachon proyeksiya qilmaydi. JSON muallif konverti noma’lum parametrlarni, jumladan `ids_projection`, `lane_id` va `dsid` ni rad etadi. Saqlangan kursor faqat birinchi so‘rovga xizmat ko‘rsatgan Torii jarayonida yashaydi, shuning uchun kursor qolmaguncha har bir davom so‘rovini o‘sha nusxaga yuboring; qayta ishga tushirish yoki zaxiraga o‘tishdan keyin so‘rovni qaytadan boshlang.
