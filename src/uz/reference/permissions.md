---
translation_locale: uz
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ruxsat tokenlari {#permission-tokens}

Ruxsat tokeni hisob bajarishi mumkin bo‘lgan bitta amalni, ko‘pincha esa u tegishli bo‘lgan aniq obyektni ham ko‘rsatadi. Bu sahifada ijrochi ma’lumotlar modelidagi barcha token turlari, har biriga kerakli foydali yuk va uni kim bera olishi keltirilgan. Rollar va ruxsatlar bo‘yicha tushuncha beruvchi qo‘llanma uchun [Ruxsatlar](/uz/blockchain/permissions.md) sahifasiga qarang.

Ruxsat tekshiruvlarini ijrochi amalga oshiradi. Bu sahifadagi qoidalar standart ijrochini tavsiflaydi. O‘z ijrochisini o‘rnatgan tarmoq boshqa qoidalarni qo‘llashi mumkin.

## Token formati {#token-format}

Token — `name` va `payload` maydonlari bor JSON obyekti. Foydali yuk token tegishli bo‘lgan obyektni ko‘rsatadi:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Maydonsiz tokenning foydali yuki `null` bo‘ladi:

```json
{ "name": "CanSetParameters", "payload": null }
```

Quyidagi jadvallarda foydali yuk ustunidagi chiziq `null` ni bildiradi. Token nomlari va foydali yuklar aniq moslik bo‘yicha solishtiriladi. Tarmoq nomi noma’lum bo‘lgan ruxsatni berishni rad etadi.

## Standart tokenlar {#default-tokens}

### Tugunlar, parametrlar, rollar va ijrochi {#peers-parameters-roles-and-executor}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanManagePeers` | — | Tugunlarni ro‘yxatdan o‘tkazish yoki ro‘yxatdan chiqarish. |
| `CanSetParameters` | — | Zanjirdagi konfiguratsiya parametrlarini belgilash. |
| `CanSetHijiriParameters` | — | Hijiri komissiya siyosatini va hisob xavfi yozuvlarini yangilash. Hech bir komissiya hisobida bu yozuvlardan foydalanilmaydi. |
| `CanManageRoles` | — | Rollarni ro‘yxatdan o‘tkazish, ro‘yxatdan chiqarish, berish yoki bekor qilish. |
| `CanUpgradeExecutor` | — | Bajarish muhiti ijrochisini yangilash. |

### Domenlar {#domains}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanRegisterDomain` | — | Domenni ro‘yxatdan o‘tkazish. |
| `CanUnregisterDomain` | `domain` | Domenni ro‘yxatdan chiqarish. |
| `CanModifyDomainMetadata` | `domain` | Domen metama’lumotlarini o‘zgartirish. |

### Hisoblar va taxalluslar {#accounts-and-aliases}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Domen ichida hisobni ro‘yxatdan o‘tkazish. |
| `CanUnregisterAccount` | `account` | Hisobni ro‘yxatdan chiqarish. |
| `CanModifyAccountMetadata` | `account` | Hisob metama’lumotlarini o‘zgartirish. |
| `CanReplaceAccountController` | `account` | Hisob kontrollerini almashtirish. |
| `CanManageAccountAlias` | `scope` | Amal doirasida hisob taxalluslarini ro‘yxatdan o‘tkazish, bog‘lash yoki yangilash. |
| `CanResolveAccountAlias` | `scope` | Amal doirasida hisob taxalluslarini aniqlash. |
| `CanDelegateAccountAliasResolution` | `scope` | Amal doirasida taxalluslarni aniqlash huquqini berish yoki bekor qilish. |

`scope` bitta taxallusni, bitta domenni yoki bitta ma’lumotlar makonining ildizidagi taxalluslarni tanlaydi. Bu uch tur bir-biridan mustaqil: domenga kirish huquqi uning ma’lumotlar makoniga kirish huquqini o‘z ichiga olmaydi.

### Aktivlar {#assets}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Aktiv ta’rifini ro‘yxatdan chiqarish. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Aktiv ta’rifi metama’lumotlarini o‘zgartirish. |
| `CanManageAssetDefinitionAlias` | `scope` | Amal doirasida aktiv ta’rifi taxalluslarini ro‘yxatdan o‘tkazish, bog‘lash, olib tashlash yoki almashtirish. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Aktiv ta’rifining maxfiylik siyosatini va tekshiruvchi rollarini boshqarish. |
| `CanManageKagemushaWallet` | `asset_definition` | Imzolovchining hisobini KAGEMUSHA sxemasi zaxirasi sifatida ro‘yxatdan o‘tkazish. |
| `CanMintAssetWithDefinition` | `asset_definition` | Muayyan ta’rif bo‘yicha aktivlarni zarb qilish. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Bitta ta’rif birliklarini aniq bitta hisobga zarb qilish. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Muayyan ta’rif bo‘yicha aktivlarni yo‘q qilish. |
| `CanBurnAsset` | `asset` | Muayyan aktiv balansini yo‘q qilish. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Muayyan ta’rif bo‘yicha aktivlarni o‘tkazish. |
| `CanTransferAsset` | `asset` | Muayyan aktiv balansini o‘tkazish. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Muayyan ta’rif balanslarining metama’lumotlarini o‘zgartirish. |
| `CanModifyAssetMetadata` | `asset` | Muayyan aktiv balansining metama’lumotlarini o‘zgartirish. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Bitta hisob va aktiv uchun kiruvchi va chiquvchi o‘tkazmalarni yoqish yoki o‘chirish. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Shu domen va ma’lumotlar makonida taxallusi bor hisoblarga kunlik o‘tkazma cheklovini belgilash. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Bitta hisob saqlashi mumkin bo‘lgan eng katta balansni belgilash. |

Oxirgi uchta token uchun [Aktiv o‘tkazmalarini nazorat qilish](/uz/blockchain/financial-instruments.md#asset-transfer-controls) bo‘limiga qarang.

### NFT {#nfts}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | NFT-ni domenda ro‘yxatdan o‘tkazish. |
| `CanUnregisterNft` | `nft` | NFT-ni ro‘yxatdan chiqarish. |
| `CanTransferNft` | `nft` | NFT-ni o‘tkazish. |
| `CanModifyNftMetadata` | `nft` | NFT metama’lumotlarini o‘zgartirish. |

### Eskrou va hisob-kitob {#escrow-and-settlement}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Nizoli aktiv eskrousini hal qilish. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Aniq bitta hisob-kitob uchun bitta balansdan mablag‘ yechish. |
| `CanPrepareAmx` | `approval` | Ma’lumotlar makonlari orasidagi o‘tkazma uchun aniq bitta yechib olishni tayyorlash. |
| `CanManageFxCorridors` | — | FX to‘lov yo‘nalishlarini boshqarish huquqini topshirish. |
| `CanSetFxCorridorPolicy` | `policy_id` | Bitta FX to‘lov yo‘nalishi siyosatining keyingi tahririni e’lon qilish. |

### Triggerlar {#triggers}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Boshqa hisob nomidan ishlaydigan triggerni ro‘yxatdan o‘tkazish. |
| `CanRegisterGlobalDataTrigger` | `authority` | Vakolatli hisobiga tegishli bo‘lmagan obyektlarni kuzatadigan ma’lumotlar triggerini ro‘yxatdan o‘tkazish. |
| `CanExecuteTrigger` | `trigger` | Triggerni bajarish. |
| `CanUnregisterTrigger` | `trigger` | Triggerni ro‘yxatdan chiqarish. |
| `CanModifyTrigger` | `trigger` | Triggerning qolgan takrorlanishlari sonini o‘zgartirish. |
| `CanModifyTriggerMetadata` | `trigger` | Trigger metama’lumotlarini o‘zgartirish. |

### Aqlli shartnomalar {#smart-contracts}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Foydalanilmayotgan shartnoma baytkodini o‘chirish va hayot sikli ilgak funksiyalarini topshirish. |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` ruxsatini berish yoki bekor qilish. |
| `CanUseContractPermission` | `contract`, `permission` | Bitta joylashtirilgan shartnoma e’lon qilgan ruxsatdan foydalanish. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Bitta joylashtirilgan shartnomaning bitta hayot sikli ilgak funksiyasini bajarish. |

Shartnoma kodini ro‘yxatdan o‘tkazish uchun token kerak emas. Ro‘yxatdan o‘tgan har qanday hisob tekshirilgan artefaktni ro‘yxatdan o‘tkazishi va buning uchun to‘lashi mumkin.

### Reyestr ma’lumotlarini o‘qish {#reading-ledger-data}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Reyestrning butun holatini, jumladan, hisoblar ro‘yxati, balanslar, tranzaksiyalar va bloklarni o‘qish. |
| `CanReadAccountData` | `account` | Bitta hisobning maxfiy ma’lumotlarini o‘qish. |
| `CanReadRestrictedDataspace` | `dataspace` | Bitta ma’lumotlar makonidagi ochiq bo‘lmagan ma’lumotlarni o‘qish. |
| `CanReadCertifiedOriginals` | — | Resurs nomlari va vakolatlarning to‘liq sertifikatlangan asl nusxalarini o‘qish. |
| `CanReadStateRow` | `table`, `key_hex` | Global holatning aniq bitta satrini o‘qish. |
| `CanReadStateScope` | `scope` | Boshqaruv tomonidan belgilangan bitta amal doirasidagi holat satrlarini o‘qish. |

Qaysi so‘rovlarga bu tokenlar kerakligi [So‘rovlar](/uz/reference/queries.md#who-can-run-a-query) sahifasida keltirilgan.

### Boshqaruv {#governance}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Shartnomani joylashtirishni taklif qilish. |
| `CanProposeRuntimeChangeSet` | — | Parlamentga bajarish muhiti o‘zgarishlari to‘plamini rejalashtirish yoki bekor qilishni taklif etish. |
| `CanProposeSccpRouteGovernance` | — | SCCP boshqaruv takliflarini Parlamentga yuborish. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Referendumga ovoz byulletenini yuborish. |
| `CanEnactGovernance` | — | Ma’qullangan referendumni kuchga kiritish. |
| `CanManageParliament` | — | Parlament parametrlari va a’zoligini boshqarish. |
| `CanSlashGovernanceLock` | `referendum_id` | Referendum uchun qulflangan boshqaruv garovlaridan jarima undirish. |
| `CanRestituteGovernanceLock` | `referendum_id` | Jarima undirilgan boshqaruv garovlarini apellyatsiyadan keyin qaytarish. |
| `CanManageVerifyingKeys` | — | Tekshirish kalitlarini ro‘yxatdan o‘tkazish va almashtirish. |
| `CanManageConsensusKeys` | — | Konsensus kalitlari va tasdiqlash qo‘mitalarini boshqarish. |
| `CanManageConfidentialParams` | — | Maxfiylik parametrlarini e’lon qilish va ularning hayot sikli holatini o‘zgartirish. |
| `CanPublishContentBundle` | — | Genezisdan keyin kontent to‘plamlarini e’lon qilish. |

### Ma’lumotlar makonlari va komissiya homiylari {#dataspaces-and-fee-sponsors}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Ma’lumotlar makoni uchun imkoniyatlar manifestlarini e’lon qilish. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Bitta universal hisob manifestini e’lon qilish, almashtirish, bekor qilish yoki muddatini tugatish. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Bitta domenda taxallusi bor hisoblarning manifestlarini boshqarish. |
| `CanManageFeeSponsorProgram` | `sponsor` | Bitta homiyning komissiya homiyligi dasturlarini boshqarish. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Bitta homiylik dasturiga foydalanuvchilarni qo‘shish yoki undan chiqarish. |

### Soracloud {#soracloud}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud xizmatlarini boshqarish. |
| `CanGovernSoracloudFhe` | — | Soracloud-da shifrlangan hisoblash siyosatini boshqarish. |

### SoraFS {#sorafs}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Manifest taxallusini bog‘lash yoki yangilash. |
| `CanDeclareSorafsCapacity` | — | Provayder uchun saqlash sig‘imini e’lon qilish. |
| `CanSubmitSorafsTelemetry` | — | Provayder uchun sig‘im telemetriyasini yuborish. |
| `CanFileSorafsCapacityDispute` | — | Sig‘im bo‘yicha e’tiroz bildirish. |
| `CanResolveSorafsCapacityDispute` | — | Sig‘im bo‘yicha nizoning yakuniy natijasini qayd etish. |
| `CanIssueSorafsReplicationOrder` | — | Replikatsiya buyurtmalarini berish. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Bitta provayderning replikatsiya ishini yakunlash. |
| `CanSetSorafsPricing` | — | Narxlar jadvallarini belgilash. |
| `CanSetSorafsReservePolicy` | — | Zaxira va ijara haqi reyestrini boshqarish. |
| `CanUpsertSorafsProviderCredit` | — | Provayder krediti yozuvlarini yaratish yoki yangilash. |
| `CanOperateSorafsRepair` | `provider_id` | Bitta provayder uchun tuzatish talabnomalari bilan ishlash. |
| `CanManageSorafsModeration` | — | Moderatsiya ovoz berishlarini sozlash, ochish, hal qilish va yakunlash. |
| `CanManageSorafsPopRegistry` | — | PoP emitenti siyosatini faollashtirish yoki almashtirish. |
| `CanOperateSorafsPopIssuer` | — | PoP guvohnomalari va ularni bekor qilish holatini e’lon qilish. |
| `CanManageSorafsProofOutcomePolicy` | — | Saqlash isbotlarini tekshirish kalitlarini faollashtirish yoki almashtirish. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Bitta provayder uchun isbot natijalarini qayd etish. |
| `CanManageSorafsReputationJournalPolicy` | — | Obro‘ni qayd etuvchi siyosatini faollashtirish yoki almashtirish. |
| `CanRecordSorafsReputationJournal` | — | Obro‘ yozuvlarini yuborish. |
| `CanManageSorafsStreamTokenGateway` | — | Oqim tokeni shlyuzlarining siyosatlari va operatorlarini boshqarish. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Bitta oqim tokeni shlyuzini ishlatish. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Bitta oqim tokeni shlyuzini kuzatuvchi sifatida tekshirish. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Oqim tokenini mas’ul saqlashni sozlash, ro‘yxatga olish yoki bekor qilish. |
| `CanOperateSorafsStreamToken` | `provider_id` | Oqim tokeni amallarini band qilish, yakunlash yoki muddatini tugatish. |
| `CanCheckSorafsStreamToken` | `provider_id` | Oqim tokeni amallarini kuzatuvchi sifatida tekshirish. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Yakuniy relizga o‘tkazish kalitlarini saqlashni sozlash, ro‘yxatga olish yoki bekor qilish. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Yakuniy relizga o‘tkazish amallarini band qilish, yakunlash yoki muddatini tugatish. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Yakuniy relizga o‘tkazish imzolanishini kuzatuvchi sifatida tekshirish. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Tranzaksiya hisobini mas’ul saqlashni sozlash, ro‘yxatga olish yoki bekor qilish. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Tranzaksiya hisobining mas’ul saqlanishini kuzatuvchi sifatida tekshirish. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Topologiya imzolovchisini mas’ul saqlashni sozlash, ro‘yxatga olish yoki bekor qilish. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Topologiya tasdig‘ini band qilish, yakunlash yoki muddatini tugatish. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Topologiya tasdig‘ini kuzatuvchi sifatida tekshirish. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Reliz manifestini mas’ul saqlashni sozlash, ro‘yxatga olish yoki bekor qilish. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Reliz manifesti amallarini band qilish, yakunlash yoki muddatini tugatish. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Reliz manifesti vakolatini kuzatuvchi sifatida tekshirish. |

### SoraNet va orakullar {#soranet-and-oracles}

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN narx smetalarini kim berishi mumkinligini tanlash. |
| `CanIssueSoranetVpnQuote` | — | VPN ijarasi uchun imzolangan narx smetalarini berish. |
| `CanIngestSoranetPrivacy` | — | SoraNet maxfiylik hodisalari yoki ulushlarini yuborish. |
| `CanRegisterOracleFeed` | — | Orakul ma’lumot oqimlarini ro‘yxatdan o‘tkazish. |
| `CanProposeOracleChange` | — | Orakul ma’lumot oqimiga o‘zgarishlar taklif qilish. |
| `CanVoteOracleChangeStage` | `stage` | Orakul o‘zgarishining bitta bosqichida ovoz berish. |
| `CanRollbackOracleChange` | — | Orakul o‘zgarishini ortga qaytarish. |
| `CanResolveOracleDispute` | — | Orakul nizolarini hal qilish. |
| `CanManageTwitterBindings` | — | Twitter bog‘lanishlarini qayd etish yoki bekor qilish. |

### NEVO DPN {#nevo-dpn}

Bu tokenlar hisoblarga NEVO DPN shartnomalaridagi rollarini beradi.

| Ruxsat tokeni | Foydali yuk | Amal |
| --- | --- | --- |
| `DpnAdmin` | — | Shartnomalarni ma’muriy boshqarish va boshqa DPN tokenlarini boshqarish. |
| `DpnUser` | — | Ilova foydalanuvchisi sifatida ishtirok etish. |
| `DpnInori` | — | Inori ish jarayonini bajarish. |
| `DpnSettlement` | — | Hisob-kitoblarni imzolash. |
| `DpnEprGuard` | — | EPR manbasi qo‘riqchisi vazifasini bajarish. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Bitta domenda taxallusi bor hisoblarga `DpnUser` berish. |

## Tokenni kim bera oladi {#who-can-grant-a-token}

Genezisdan keyin tokenni ikki turdagi hisob berishi yoki bekor qilishi mumkin:

- **Token ko‘rsatgan obyektning egasi.** Masalan, aktiv ta’rifi egasi `CanMintAssetWithDefinition` ni, aktiv egasi `CanTransferAsset` ni, domen egasi esa `CanRegisterNft` ni bera oladi.
- **Aynan shu tokenga allaqachon ega bo‘lgan hisob.** U tokenni boshqalarga ham berishi mumkin.

Quyidagi tokenlarni ularga ega hisob boshqalarga bera olmaydi. Ularni faqat ko‘rsatilgan hisob berishi yoki bekor qilishi mumkin:

| Ruxsat tokeni | Uni kim beradi |
| --- | --- |
| `CanReadAccountData` | Token ko‘rsatgan hisob. |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` ga ega hisob. |
| `CanResolveAccountAlias` | Taxallus amal doirasining egasi yoki shu doira uchun `CanDelegateAccountAliasResolution` ga ega hisob. |
| Aniq bitta taxallus uchun `CanManageAssetDefinitionAlias` | Taxallus amal doirasining egasi. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Mablag‘ yechiladigan balans egasi. |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` ga ega hisob. |
| `CanManageFeeSponsorProgram` | Homiy hisobi. |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` ga ega hisob. |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` ga ega hisob. |
| `CanGrantDpnUserForAccountDomain` va `Dpn` tokenlari | `DpnAdmin` ga bevosita ega hisob. |

Ayrim keng vakolatli tokenlarni faqat genezis blokida berish yoki bekor qilish mumkin. Tarmoqni ishga tushirishdan oldin ular kimda bo‘lishini rejalashtiring:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Faollashtirishni talab qiladigan tokenlar {#tokens-that-need-activation}

Boshqaruv ulardan foydalanadigan funksiyani faollashtirmaguncha standart ijrochi bu tokenlarni qabul qilmaydi:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` tokenini Parlament aniq bitta hisobga beradi. Uni rol orqali berib bo‘lmaydi.

## Egalik {#ownership}

Obyekt egasiga bog‘liq ruxsat tokenlari joriy ma’lumotlar modeli ishlatadigan kanonik obyekt identifikatorlariga ishora qilishi shart. Masalan, hisob ruxsatlari kanonik domensiz hisob identifikatorlariga, domen ruxsatlari `domain.dataspace` domen identifikatorlariga, aktiv ruxsatlari esa kanonik aktiv ta’rifi yoki aktiv identifikatorlariga ishora qiladi.

Tranzaksiya avtorizatsiya xatosi bilan tugasa, ikkala tomonni ham tekshiring:

- tranzaksiyani imzolayotgan hisob kutilgan kanonik hisob ekanini
- ruxsat tokeni yoki rol aynan ko‘rsatmada ishlatilgan obyekt identifikatori uchun berilganini
