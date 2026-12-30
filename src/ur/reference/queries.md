---
translation_locale: ur
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# کوئریز {#queries}

Iroha کی کوئریز لیجر کی حالت بدلے بغیر اسے پڑھتی ہیں۔ موجودہ ڈیٹا ماڈل کوئریز کی دو وسیع شکلیں فراہم کرتا ہے:

- **واحد کوئریز**، جو ایک آبجیکٹ یا ایک قدر واپس کرتی ہیں
- **قابل تکرار استفسارات**، جو مکمل آئٹمز کے بیچ واپس کرتے ہیں

کوئری کے اینویلپس ہاتھ سے بنانے کے بجائے SDK کے ٹائپ شدہ بلڈرز یا CLI استعمال کریں۔ نیچے دیے گئے نام کوئری کی وہ موجودہ اقسام ہیں جو `iroha_data_model::query` فراہم کرتا ہے۔

ایپلیکیشن کی فہرستوں کے لیے [Torii مجموعہ استفسارات](/ur/cookbook/query-ledger-state.md) استعمال کریں، جو فلٹرنگ، ترتیب، منتخب فیلڈز، مجموعی حسابات اور کرسر کے ذریعے صفحہ بندی فراہم کرتے ہیں۔ دستخط شدہ `POST /v1/query` واحد استفسارات اور دس قابل تکرار آغاز قبول کرتا ہے۔ `FindPeers`، `FindAssetFiTransferReceiptV1`، `FindAssetFiContextV1` اور `FindAssetEscrowsByAssetDefinitionV1` کو عارضی کرسر موڈ درکار ہے، جو پہلا بیچ تسلسل کے بغیر واپس کرتا ہے۔ `FindAccountIds`، `FindTriggers`، `FindActiveTriggerIds`، `FindAssetUidPoliciesV1`، `FindAssetUidEnrollmentV1` اور `FindAssetFiLinkV1` محفوظ کرسرز بھی قبول کرتے ہیں۔ ان دسوں کے لیے سب سے میل کھانے والی شرط، محدود گنتی اور صفر آفسیٹ لازمی ہیں، اور میٹا ڈیٹا کے مطابق ترتیب کی اجازت نہیں۔ Torii ہر دوسری قابل تکرار شکل کو HTTP 400 `query_validation_failed` اور ایسے پیغام کے ساتھ مسترد کرتا ہے جو `signed_query_shape_not_admitted` سے شروع ہوتا ہے، استفسار کا نام بتاتا ہے اور مجموعہ اینڈ پوائنٹس درج کرتا ہے۔ نیچے دی گئی فہرست میں آن چین نفاذ میں استعمال ہونے والے استفسارات بھی شامل ہیں؛ یہاں کسی استفسار کی موجودگی کا مطلب یہ نہیں کہ دستخط شدہ `/v1/query` اسے قبول کرتا ہے۔

## کوئری کون چلا سکتا ہے {#who-can-run-a-query}

کوئری پر ایک رجسٹرڈ اکاؤنٹ دستخط کرتا ہے، اور ایگزیکیوٹر جانچتا ہے کہ وہ اکاؤنٹ کیا پڑھ سکتا ہے۔ ہر جدول کا **رسائی** کالم ڈیفالٹ ایگزیکیوٹر کے تحت یہ قدریں استعمال کرتا ہے:

| رسائی | کوئری کون چلا سکتا ہے |
| --- | --- |
| کوئی بھی اکاؤنٹ | ہر رجسٹرڈ اکاؤنٹ۔ |
| متعلقہ اکاؤنٹ | وہ اکاؤنٹ جس کے بارے میں کوئری ہے، اس اکاؤنٹ کے لیے `CanReadAccountData` رکھنے والا، یا `CanReadAllLedgerData` رکھنے والا۔ |
| پورا لیجر | `CanReadAllLedgerData` رکھنے والا۔ |

دوسری قدریں درکار اکاؤنٹ یا [اجازت کے ٹوکن](/ur/reference/permissions.md) کا نام دیتی ہیں۔ `CanReadAllLedgerData` صرف جینیسس بلاک میں دیا جا سکتا ہے، اس لیے نیٹ ورک شروع کرنے سے پہلے طے کر لیں کہ یہ کن کے پاس ہوگا۔

## رن ٹائم اور کنفیگریشن {#runtime-and-configuration}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindAbiVersion` | ایگزیکیوٹر کا ABI ورژن لوٹانا۔ | کوئی بھی اکاؤنٹ |
| `FindExecutorDataModel` | ایگزیکیوٹر کے ڈیٹا ماڈل کی تفصیل لوٹانا۔ | کوئی بھی اکاؤنٹ |
| `FindParameters` | ایگزیکیوٹر کے آن چین کنفیگریشن پیرامیٹرز لوٹانا۔ | کوئی بھی اکاؤنٹ |

## اکاؤنٹس اور اجازتیں {#accounts-and-permissions}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindAccountById` | کینونیکل اکاؤنٹ آئی ڈی سے ایک اکاؤنٹ تلاش کرنا۔ | متعلقہ اکاؤنٹ |
| `FindAccountController` | اکاؤنٹ کو کنٹرول کرنے والی کلید یا ملٹی سگ پالیسی لوٹانا۔ | متعلقہ اکاؤنٹ |
| `FindAccountByAlias` | اکاؤنٹ کے عرفی نام سے اکاؤنٹ معلوم کرنا۔ | `CanResolveAccountAlias` |
| `FindAccounts` | رجسٹرڈ اکاؤنٹس کی فہرست دینا۔ | پورا لیجر |
| `FindAccountIds` | رجسٹرڈ اکاؤنٹس کی آئی ڈیز کی فہرست دینا۔ | پورا لیجر |
| `FindAccountsWithAsset` | ان اکاؤنٹس کی فہرست دینا جن کے پاس دی گئی اثاثے کی تعریف کا بیلنس ہو۔ | پورا لیجر |
| `FindAliasesByAccountId` | اکاؤنٹ سے منسلک عرفی ناموں کی فہرست دینا۔ | متعلقہ اکاؤنٹ، اور `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | عرفی نام کی بحالی کی پالیسی تلاش کرنا۔ | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | عرفی نام کی بحالی کی درخواست تلاش کرنا۔ | `CanResolveAccountAlias` |
| `FindRoles` | کرداروں کی فہرست دینا۔ | پورا لیجر |
| `FindRoleIds` | کرداروں کی آئی ڈیز کی فہرست دینا۔ | پورا لیجر |
| `FindRolesByAccountId` | اکاؤنٹ کو دیے گئے کرداروں کی فہرست دینا۔ | متعلقہ اکاؤنٹ |
| `FindPermissionsByAccountId` | اکاؤنٹ کو دی گئی اجازتوں کی فہرست دینا۔ | متعلقہ اکاؤنٹ |

## ڈومینز اور پیئرز {#domains-and-peers}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindDomainById` | `DomainId` سے ایک ڈومین تلاش کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindDomains` | رجسٹرڈ ڈومینز کی فہرست دینا۔ | کوئی بھی اکاؤنٹ |
| `FindDomainsByAccountId` | اکاؤنٹ کی ملکیت والے ڈومینز کی فہرست دینا۔ | متعلقہ اکاؤنٹ |
| `FindDomainEndorsements` | ڈومین کی تائیدات کے ریکارڈز کی فہرست دینا۔ | پورا لیجر |
| `FindDomainEndorsementPolicy` | ڈومین کی تائید کی پالیسی لوٹانا۔ | کوئی بھی اکاؤنٹ |
| `FindDomainCommittee` | ڈومین کی کمیٹی لوٹانا۔ | کوئی بھی اکاؤنٹ |
| `FindPeers` | لیجر کو معلوم قابلِ اعتماد پیئرز کی فہرست دینا۔ | پورا لیجر |

## اثاثے، NFT اور RWA {#assets-nfts-and-rwas}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindAssets` | اثاثوں کے بیلنسز کی فہرست دینا۔ | پورا لیجر |
| `FindAssetDefinitions` | اثاثوں کی تعریفوں کی فہرست دینا۔ | پورا لیجر |
| `FindAssetsByAccountId` | اکاؤنٹ کے پاس موجود اثاثوں کی فہرست دینا۔ | متعلقہ اکاؤنٹ |
| `FindAssetById` | `AssetId` سے ایک اثاثہ بیلنس تلاش کرنا۔ | متعلقہ اکاؤنٹ (اثاثہ رکھنے والا) |
| `FindAssetDefinitionById` | آئی ڈی سے ایک اثاثے کی تعریف تلاش کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindAssetDefinitionDirectHome` | وہ ڈیٹا اسپیس تلاش کرنا جو براہِ راست اثاثے کی تعریف کا مالک ہے۔ | کوئی بھی اکاؤنٹ |
| `FindNfts` | NFT کی فہرست دینا۔ | پورا لیجر |
| `FindNftById` | آئی ڈی سے ایک NFT تلاش کرنا۔ | پورا لیجر |
| `FindNftsByAccountId` | اکاؤنٹ کی ملکیت والے NFT کی فہرست دینا۔ | متعلقہ اکاؤنٹ |
| `FindNftSaleOfferById` | NFT کی فروخت کی ایک پیشکش تلاش کرنا۔ | پورا لیجر |
| `FindRwas` | حقیقی دنیا کے اثاثوں کی رجسٹرڈ لاٹس کی فہرست دینا۔ | پورا لیجر |

یہ کوئریز شناخت اور اداروں کے وہ ریکارڈز پڑھتی ہیں جو اثاثے کا مالک کسی تعریف کے ساتھ منسلک کر سکتا ہے:

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | کسی اثاثے کی فی کس پالیسیوں کی فہرست دینا، یا ان میں سے ایک منتخب کرنا۔ | تعریف کا مالک |
| `FindAssetUidEnrollmentV1` | دکھانا کہ آیا اثاثہ ہر رکھنے والے کا اندراج لازم کرتا ہے۔ | تعریف کا مالک |
| `FindAssetFiContextV1` | اثاثے کا مالیاتی ادارے سے متعلق سیاق لوٹانا۔ | تعریف کا مالک |
| `FindAssetFiLinkV1` | وہ ادارہ لوٹانا جس سے کوئی والیٹ ایک اثاثے کے لیے منسلک ہے۔ | تعریف کا مالک یا والیٹ |
| `FindAssetFiTransferReceiptV1` | ادارے کی منتقلی کی ایک رسید تلاش کرنا۔ | تعریف کا مالک یا والیٹ |

## مالیاتی انسٹرومنٹس {#financial-instruments}

ان ریکارڈز کو بنانے والی انسٹرکشنز کے لیے [مالیاتی انسٹرومنٹس](/ur/blockchain/financial-instruments.md) دیکھیں۔

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindBonds` | بانڈز کی فہرست دینا۔ | پورا لیجر |
| `FindBondById` | ایک بانڈ تلاش کرنا۔ | پورا لیجر |
| `FindRepoAgreements` | ری پرچیز معاہدوں کی فہرست دینا۔ | پورا لیجر |
| `FindSettlementReceiptById` | ایک مکمل شدہ تصفیے کی رسید تلاش کرنا۔ | متعلقہ اکاؤنٹ (تصفیے کی آئی ڈی میں درج اکاؤنٹ) |
| `FindFxCorridorPolicyRegistry` | FX کوریڈور کی ہر پالیسی لوٹانا۔ | پورا لیجر |
| `FindFxCorridorPolicyById` | FX کوریڈور کی ایک پالیسی تلاش کرنا۔ | پورا لیجر |

## ایسکرو اور ثبوت کے ریکارڈز {#escrow-and-proof-records}

ایسکرو کی کوئریز ان ریکارڈز کا معائنہ کرتی ہیں جو [اثاثوں کے بلٹ اِن ایسکرو کی ISI](/ur/blockchain/escrow.md) بناتی ہیں، جن میں مارکیٹ پلیس ایسکرو، اثاثوں کے عام لاکس اور مشروط ایسکرو شامل ہیں۔

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindAssetEscrows` | اثاثہ ایسکرو کے ریکارڈز کی فہرست دینا۔ | پورا لیجر |
| `FindAssetEscrowById` | آئی ڈی سے ایک اثاثہ ایسکرو تلاش کرنا۔ | پورا لیجر |
| `FindAssetEscrowsBySeller` | بیچنے والے کے لحاظ سے اثاثہ ایسکرو کی فہرست دینا۔ | متعلقہ اکاؤنٹ (بیچنے والا) |
| `FindAssetEscrowsByBuyer` | خریدار کے لحاظ سے اثاثہ ایسکرو کی فہرست دینا۔ | متعلقہ اکاؤنٹ (خریدار) |
| `FindAssetEscrowsByStatus` | اسٹیٹس کے لحاظ سے اثاثہ ایسکرو کی فہرست دینا۔ | پورا لیجر |
| `FindAssetEscrowsByAssetDefinitionV1` | ایک اثاثے کی تعریف کے ہر ایسکرو کی فہرست دینا۔ | تعریف کا مالک |
| `FindProofRecordById` | آئی ڈی سے ثبوت کا ایک ریکارڈ تلاش کرنا۔ | پورا لیجر |
| `FindProofRecords` | ثبوتوں کے ریکارڈز کی فہرست دینا۔ | پورا لیجر |
| `FindProofRecordsByBackend` | ثبوت کے ایک بیک اینڈ کے ریکارڈز کی فہرست دینا۔ | پورا لیجر |
| `FindProofRecordsByStatus` | اسٹیٹس کے لحاظ سے ثبوتوں کے ریکارڈز کی فہرست دینا۔ | پورا لیجر |
| `FindExecutionProofVerificationById` | عمل درآمد کے ایک تصدیق شدہ ثبوت کی رسید تلاش کرنا۔ | کوئی بھی اکاؤنٹ |

## SORA Nexus، ڈیٹا کی دستیابی اور پیکیج {#nexus-data-availability-and-packages}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | فیس اسپانسر پروگراموں کی فہرست دینا۔ | پورا لیجر |
| `FindFeeSponsorProgramIds` | فیس اسپانسر پروگراموں کی آئی ڈیز کی فہرست دینا۔ | پورا لیجر |
| `FindFeeSponsorProgramById` | ایک فیس اسپانسر پروگرام تلاش کرنا۔ | متعلقہ اکاؤنٹ (اسپانسر) |
| `FindFeeSponsorProgramsBySponsor` | ایک اسپانسر کے پروگراموں کی فہرست دینا۔ | متعلقہ اکاؤنٹ (اسپانسر) |
| `FindDataspaceNameOwnerById` | ڈیٹا اسپیس کے نام کا مالک معلوم کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindDaPinIntentByTicket` | ٹکٹ سے ڈیٹا کی دستیابی کا پن انٹینٹ تلاش کرنا۔ | پورا لیجر |
| `FindDaPinIntentByManifest` | مینی فیسٹ کے حوالے سے پن انٹینٹ تلاش کرنا۔ | پورا لیجر |
| `FindDaPinIntentByAlias` | عرفی نام سے پن انٹینٹ تلاش کرنا۔ | پورا لیجر |
| `FindDaPinIntentByLaneEpochSequence` | لین، ایپوک اور ترتیبی نمبر سے پن انٹینٹ تلاش کرنا۔ | پورا لیجر |
| `FindMusubiExactPackageV1` | ایک مخصوص پیکج کا ریکارڈ اور اس کی موجودہ ریویژنز پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiExactReleaseV1` | ایک مخصوص ریلیز کا اسنیپ شاٹ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiProviderBundleAttestationV1` | آرکائیو بنڈل کے لیے ایک فراہم کنندہ کا تصدیق نامہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiResolverIndexV1` | حتمی شدہ ریزولور انڈیکس صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiVersionsV1` | ایک پیکج کے حتمی شدہ ورژنز صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiMaintainersV1` | قبول شدہ منتظمین اور زیرِ التوا دعوت نامے صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiArchiveLocationsV1` | ایک آرکائیو کے حتمی شدہ SoraFS مقامات صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiArchiveRetentionV1` | آرکائیو برقرار رکھنے کی مدت کے ریکارڈز صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiAliasV1` | عالمی عرفی نام کا موجودہ ہدف اور ریویژن پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiAliasHistoryV1` | عالمی عرفی نام کے ہدف کی تبدیلیوں کی ناقابلِ تغیر تاریخ صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindMusubiOrderedPrefixV1` | ایک مرتب ساختی پریفکس کے تحت پیکجز صفحہ بہ صفحہ پڑھنا۔ | کوئی بھی اکاؤنٹ |

## اوریکلز اور سوشل وابستگیاں {#oracles-and-social-bindings}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindOracleFeeds` | اوریکل فیڈز کی فہرست دینا۔ | کوئی بھی اکاؤنٹ |
| `FindOracleFeedById` | ایک اوریکل فیڈ تلاش کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindOracleHistoryByFeedId` | فیڈ کی محفوظ رکھی گئی تاریخ کی فہرست دینا۔ | پورا لیجر |
| `FindOracleProviderStatsByFeedId` | فیڈ کے فراہم کنندگان کے اعداد و شمار کی فہرست دینا۔ | پورا لیجر |
| `FindOracleProviderStatsByKey` | ایک فیڈ کے لیے ایک فراہم کنندہ کے اعداد و شمار تلاش کرنا۔ | پورا لیجر |
| `FindOracleDisputes` | اوریکل کے تنازعات کی فہرست دینا۔ | پورا لیجر |
| `FindOracleDisputesByFeedId` | ایک فیڈ کے تنازعات کی فہرست دینا۔ | پورا لیجر |
| `FindOracleDisputeById` | ایک تنازعہ تلاش کرنا۔ | پورا لیجر |
| `FindOracleChanges` | فیڈز کی تجویز کردہ تبدیلیوں کی فہرست دینا۔ | پورا لیجر |
| `FindOracleChangeById` | فیڈ کی ایک تجویز کردہ تبدیلی تلاش کرنا۔ | پورا لیجر |
| `FindDefiOracleAttestationsByKey` | ایک ڈومین اور موضوع کے لیے DeFi اوریکل کے تصدیق ناموں کی فہرست دینا۔ | پورا لیجر |
| `FindLatestDefiOracleAttestation` | ایک ڈومین اور موضوع کے لیے DeFi اوریکل کا تازہ ترین تصدیق نامہ تلاش کرنا۔ | پورا لیجر |
| `FindTwitterBindingByHash` | ہیش سے Twitter کی وابستگی معلوم کرنا۔ | پورا لیجر |
| `FindTwitterBindingsByUaid` | یونیورسل اکاؤنٹ کی Twitter وابستگیوں کی فہرست دینا۔ | پورا لیجر |

## ٹرگرز، کنٹریکٹس، ٹرانزیکشنز اور بلاکس {#triggers-contracts-transactions-and-blocks}

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindActiveTriggerIds` | فعال ٹرگرز کی آئی ڈیز کی فہرست دینا۔ | پورا لیجر |
| `FindTriggers` | ٹرگرز کی فہرست دینا۔ | پورا لیجر |
| `FindTriggerById` | آئی ڈی سے ایک ٹرگر تلاش کرنا۔ | پورا لیجر |
| `FindContractManifestByArtifactId` | ڈیٹا اسپیس اور کوڈ ہیش سے اسمارٹ کنٹریکٹ کا مینی فیسٹ تلاش کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindGameSessionById` | ایک گیم سیشن تلاش کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindReplayGameSessionById` | ایک ری پلے گیم سیشن اس کے دستخط شدہ ان پٹس کے ساتھ تلاش کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindTransactions` | کمٹ شدہ ٹرانزیکشنز کی فہرست دینا۔ | پورا لیجر، یا متعلقہ اکاؤنٹ جب فلٹر ایک ہی مخصوص مجاز اکاؤنٹ منتخب کرے |
| `FindBlocks` | بلاکس کی فہرست دینا۔ | پورا لیجر |
| `FindBlockHeaders` | بلاک ہیڈرز کی فہرست دینا۔ | پورا لیجر |

## SoraFS {#sorafs}

SoraFS کی کوئریز اسٹوریج کے وہ ریکارڈز پڑھتی ہیں جو لیجر پر موجود ہیں۔

| کوئری | مقصد | رسائی |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS فراہم کنندہ کا مالک معلوم کرنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsPinManifest`، `FindSorafsPinManifests` | ایک پن مینی فیسٹ پڑھنا یا سب کو صفحہ بہ صفحہ دیکھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsOrderbookPolicy`، `FindSorafsOrderbookStatus` | اسٹوریج آرڈر بک کی پالیسی اور کاؤنٹرز پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`، `FindSorafsOrderbookOrders` | آرڈرز پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | آرڈر کی منسوخی پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`، `FindSorafsOrderbookTrades` | سودے پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`، `FindSorafsOrderbookReceipts` | تصفیے کی رسیدیں پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`، `FindSorafsOrderbookChannels` | تصفیے کے چینلز پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | آرڈر بک کے ایونٹس صفحہ بہ صفحہ پڑھنا۔ | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | ریزرو اور کرائے کی پالیسی پڑھنا۔ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`، `FindSorafsReserveProviders` | فراہم کنندگان کے ریزرو اکاؤنٹس پڑھنا۔ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`، `FindSorafsReserveMovements` | ریزرو کی نقل و حرکت پڑھنا۔ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`، `FindSorafsReserveAppeals` | ریزرو سے متعلق اپیلیں پڑھنا۔ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | ریزرو کے ایونٹس صفحہ بہ صفحہ پڑھنا۔ | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`، `FindSorafsRepairTasks` | مرمت کے کام پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsRepairStatus`، `FindSorafsRepairEvents` | مرمت کے کاؤنٹرز اور ایونٹس پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsProofOutcome`، `FindSorafsProofOutcomeEvents` | اسٹوریج کے ثبوتوں کے نتائج پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsPopIssuerPolicy`، `FindSorafsPopRegistryStatus` | PoP جاری کنندہ کی پالیسی اور رجسٹری کے کاؤنٹرز پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsPopCredentialCommitmentByDigest`، `FindSorafsPopCommitmentRootByVersion` | PoP اسناد کی کمٹمنٹس پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsPopRevocationPublicationByVersion`، `FindSorafsPopRevocationByNonceCommitment` | PoP منسوخیاں پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsPopAuditDigestBySequence` | PoP آڈٹ کا ایک اندراج پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsCitizenBondBySerialCommitment`، `FindSorafsCitizenBondSnapshot` | شہریوں کے بانڈز کی کمٹمنٹس پڑھنا۔ | پورا لیجر |
| `FindSorafsReputationJournalAuthorityPolicy` | ساکھ درج کرنے والے کی پالیسی پڑھنا۔ | `CanManageSorafsReputationJournalPolicy`، `CanRecordSorafsReputationJournal` یا `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`، `FindSorafsReputationJournalEvents` | ساکھ کے اندراجات پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsModerationPolicy`، `FindSorafsModerationStatus` | ماڈریشن کی پالیسی اور کاؤنٹرز پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsModerationAppeal`، `FindSorafsModerationCase` | ایک اپیل یا کیس پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsModerationCommit`، `FindSorafsModerationReveal` | جیوری کے رکن کی کمٹمنٹ یا اس کا انکشاف پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsModerationChallenge`، `FindSorafsModerationOutcome` | ایک چیلنج یا نتیجہ پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsModerationNoShow`، `FindSorafsModerationEvents` | غیر حاضری کے جرمانے اور ایونٹس پڑھنا۔ | کوئی بھی اکاؤنٹ |
| `FindSorafsModerationJurorEligibility` | جیوری کے رکن کی اہلیت پڑھنا۔ | جیوری کا وہ رکن، یا `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | ماڈریشن کا مکمل اسنیپ شاٹ پڑھنا۔ | `CanManageSorafsModeration` |

## فلٹرنگ اور صفحہ بندی {#filtering-and-pagination}

فلٹر، ترتیب، فیلڈز کے انتخاب اور فہرست کے کرسرز کی پیروی کے لیے مجموعہ SDK بلڈرز یا CLI کی `list` کمانڈز استعمال کریں۔ دستخط شدہ قابل تکرار استفسارات مکمل آئٹمز واپس کرتے ہیں: ان کے سلیکٹر کی ایک ہی، ڈیٹا سے خالی ترتیب ہوتی ہے اور وہ کبھی پروجیکشن نہیں کرتا۔ JSON تحریری لفافہ نامعلوم پیرامیٹرز کو مسترد کرتا ہے، جن میں `ids_projection`، `lane_id` اور `dsid` شامل ہیں۔ محفوظ کرسر صرف اس Torii پروسیس میں موجود رہتا ہے جس نے پہلی درخواست پوری کی، اس لیے ہر تسلسل اسی انسٹینس کو بھیجیں جب تک کوئی کرسر باقی نہ رہے؛ ری اسٹارٹ یا فیل اوور کے بعد استفسار دوبارہ شروع کریں۔

| پیرامیٹر | مطلب |
| --- | --- |
| `limit`، `offset` | کل کتنی سطریں لوٹانی ہیں، اور پہلے کتنی چھوڑنی ہیں۔ |
| `fetch_size` | ایک بیچ میں کتنی سطریں لوٹانی ہیں۔ ڈیفالٹ 100 اور زیادہ سے زیادہ 10,000 ہے۔ |
| `sort_by_metadata_key`، `order` | سطروں کو میٹا ڈیٹا کی کسی کلید کے لحاظ سے صعودی یا نزولی ترتیب دینا۔ |

جب مزید سطریں باقی ہوں تو جواب میں ایک کرسر ہوتا ہے۔ اگلا بیچ پڑھنے کے لیے کرسر اسی Torii اینڈ پوائنٹ پر، اسی اکاؤنٹ کے دستخط کے ساتھ بھیجیں۔
