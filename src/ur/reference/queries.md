---
translation_locale: ur
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# استفسارات {#queries}

Iroha استفسارات لیجر کی حالت کو تبدیل کیے بغیر پڑھتے ہیں۔ موجودہ ڈیٹا ماڈل دو وسیع استفسار شکلوں کا پتہ چلتا ہے:

- singular queries، جو ایک اعتراض یا ایک قدر واپس کرتے ہیں
- **قابل تکرار استفسارات**، جو مکمل آئٹمز کے بیچ واپس کرتے ہیں

دستی طور پر استفسار لفافے بنانے کے بجائے SDK ٹائپڈ بلڈرز یا CLI استعمال کریں۔ ذیل میں دیئے گئے نام `iroha_data_model::query` کی طرف سے سامنے آنے والے موجودہ استفسار کی اقسام ہیں۔

ایپلیکیشن کی فہرستوں کے لیے [Torii مجموعہ استفسارات](/ur/cookbook/query-ledger-state.md) استعمال کریں، جو فلٹرنگ، ترتیب، منتخب فیلڈز، مجموعی حسابات اور کرسر کے ذریعے صفحہ بندی فراہم کرتے ہیں۔ دستخط شدہ `POST /v1/query` واحد استفسارات اور دس قابل تکرار آغاز قبول کرتا ہے۔ `FindPeers`، `FindAssetFiTransferReceiptV1`، `FindAssetFiContextV1` اور `FindAssetEscrowsByAssetDefinitionV1` کو عارضی کرسر موڈ درکار ہے، جو پہلا بیچ تسلسل کے بغیر واپس کرتا ہے۔ `FindAccountIds`، `FindTriggers`، `FindActiveTriggerIds`، `FindAssetUidPoliciesV1`، `FindAssetUidEnrollmentV1` اور `FindAssetFiLinkV1` محفوظ کرسرز بھی قبول کرتے ہیں۔ ان دسوں کے لیے سب سے میل کھانے والی شرط، محدود گنتی اور صفر آفسیٹ لازمی ہیں، اور میٹا ڈیٹا کے مطابق ترتیب کی اجازت نہیں۔ Torii ہر دوسری قابل تکرار شکل کو HTTP 400 `query_validation_failed` اور ایسے پیغام کے ساتھ مسترد کرتا ہے جو `signed_query_shape_not_admitted` سے شروع ہوتا ہے، استفسار کا نام بتاتا ہے اور مجموعہ اینڈ پوائنٹس درج کرتا ہے۔ نیچے دی گئی فہرست میں آن چین نفاذ میں استعمال ہونے والے استفسارات بھی شامل ہیں؛ یہاں کسی استفسار کی موجودگی کا مطلب یہ نہیں کہ دستخط شدہ `/v1/query` اسے قبول کرتا ہے۔

## چلانے کا وقت اور ترتیب {#runtime-and-configuration}

|استفسار |مقصد |
| --- | --- |
|`FindAbiVersion` |عمل درآمد کا ABI ورژن واپس کریں۔ |
|`FindExecutorDataModel` |عملدرآمد کرنے والے ڈیٹا ماڈل کی تفصیل واپس کریں۔ |
|`FindParameters` |چین پر عملدرآمد کنفیگریشن پیرامیٹرز واپس کریں. |

## اکاؤنٹس اور اجازت نامے {#accounts-and-permissions}

|استفسار |مقصد |
| --- | --- |
|`FindAccountById` |ID کے مطابق ایک اکاؤنٹ تلاش کریں۔ |
|`FindAccountByAlias` |ایک اکاؤنٹ کے نام سے ایک اکاؤنٹ کو حل کریں۔ |
|`FindAccounts` |رجسٹرڈ اکاؤنٹس کی فہرست بنائیں۔ |
|`FindAccountIds` |فہرست رجسٹرڈ اکاؤنٹ IDs. |
|`FindAccountsWithAsset` |ایسے اکاؤنٹس کی فہرست بنائیں جن میں ایک مخصوص اثاثہ تعریف موجود ہو۔ |
|`FindAliasesByAccountId` |کسی اکاؤنٹ سے منسلک ناموں کی فہرست بنائیں۔ |
|`FindAccountRecoveryPolicyByAlias` |ایک عرفی کے لئے وصولی کی پالیسی تلاش کریں. |
|`FindAccountRecoveryRequestByAlias` |ایک عرفی کے لئے وصولی کی درخواست تلاش کریں. |
|`FindRoles` |فہرست کے کردار. |
|`FindRoleIds` |فہرست کا کردار IDs. |
|`FindRolesByAccountId` |ایک اکاؤنٹ کو دیئے گئے کردار کی فہرست دیں۔ |
|`FindPermissionsByAccountId` |کسی اکاؤنٹ کو دی جانے والی اجازتوں کی فہرست بنائیں۔ |

## ڈومینز اور نیٹ ورک نوڈ {#domains-and-peers}

|استفسار |مقصد |
| --- | --- |
|`FindDomainById` |`DomainId` سے ایک ڈومین تلاش کریں. |
|`FindDomains` |رجسٹرڈ ڈومینز کی فہرست بنائیں۔ |
|`FindDomainsByAccountId` |کسی اکاؤنٹ کی ملکیت والے ڈومینز کو درج کریں۔ |
|`FindDomainEndorsements` |ڈومین کی منظوری کے ریکارڈ درج کریں۔ |
|`FindDomainEndorsementPolicy` |ڈومین کی منظوری کی پالیسی واپس کریں۔ |
|`FindDomainCommittee` |ڈومین کمیٹی واپس. |
| `FindPeers` | لیجر کو معلوم قابلِ اعتماد ہم مرتبہ نوڈز کی فہرست دیں۔ |

## اثاثہ جات، NFTs، اور RWAs {#assets-nfts-and-rwas}

|استفسار |مقصد |
| --- | --- |
|`FindAssets` |اثاثوں کے بیلنس درج کریں۔ |
|`FindAssetDefinitions` |اثاثہ جات کی تعریفیں درج کریں۔ |
|`FindAssetsByAccountId` |ایک اکاؤنٹ کے ذریعہ رکھے گئے اثاثوں کی فہرست بنائیں۔ |
|`FindAssetById` |`AssetId` سے ایک اثاثہ بیلنس تلاش کریں۔ |
|`FindAssetDefinitionById` |ID سے اثاثہ کی ایک تعریف تلاش کریں۔ |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | اثاثے کی ایک تعریف کے لیے UID کی پالیسیوں کی فہرست دکھائیں۔ فہرست کو کسی مخصوص UID تک محدود کیا جا سکتا ہے۔ یہ پالیسیاں صرف اثاثے کی تعریف کا مالک پڑھ سکتا ہے۔ |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | اثاثے کی تعریف کے مالک کو دکھائیں کہ آیا تمام اثاثہ رکھنے والوں کے لیے UID کی لازمی رجسٹریشن فعال ہے۔ |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | مالیاتی ادارے کی اہلیت، ایک مبہم حوالے کے لیے اس ادارے کی تصدیق، اور بٹوے کا موجودہ ربط دیکھیں۔ |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | اثاثے کی تعریف، اس کے مخصوص نسخے، بھیجنے والے بٹوے، عمل درآمد کی کال کے ہیش اور کال کے ریکارڈ میں ترتیب نمبر کی مدد سے منتقلی کی ناقابل تغیر رسید تلاش کریں۔ |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | اثاثے کا متوقع نسخہ اور متوقع UID دے کر کسی مخصوص ربط کی منظوری یا منتقلی کے لیے مالیاتی ادارے کا موجودہ سیاق دیکھیں۔ |
|`FindNfts` |فہرست NFTs. |
|`FindNftsByAccountId` |ایک اکاؤنٹ کے مالک کی فہرست NFTs۔ |
|`FindRwas` |رجسٹرڈ حقیقی دنیا کے اثاثوں کی فہرست. |

## ایایسکرو اور ثبوت ریکارڈ {#escrow-and-proof-records}

ایسکرو استفسارات [مقامی اثاثہ ایسکرو ISIs](/ur/blockchain/escrow.md) کے بنائے گئے ریکارڈز کا معائنہ کرتے ہیں، جن میں مارکیٹ پلیس ایسکرو، عام اثاثہ تالے اور مشروط ایسکرو شامل ہیں۔

|استفسار |مقصد |
| --- | --- |
|`FindAssetEscrows` |اثاثہ جات کے کریڈٹ ریکارڈز درج کریں۔ |
|`FindAssetEscrowById` |ID کے ذریعہ ایک اثاثہ محفوظ کریں. |
|`FindAssetEscrowsBySeller` |بیچنے والے کے مطابق اثاثوں کی فہرست بنائیں۔ |
|`FindAssetEscrowsByBuyer` |خریدار کے ذریعہ اثاثوں کی فہرست بنائیں۔ |
|`FindAssetEscrowsByStatus` |اسٹیٹس کے لحاظ سے اثاثہ جات کی فہرست بنائیں۔ |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | اثاثے کے ایک مخصوص نسخے کے لیے امانت کا وہ دائرہ دیکھیں جس کی ابتدا ہو چکی ہے، اور اس کے تمام ریکارڈ پڑھیں، چاہے ریکارڈ کی تعداد صفر ہو۔ |
|`FindProofRecordById` |ID سے ایک ثبوت ریکارڈ تلاش کریں. |
|`FindProofRecords` |ثبوت ریکارڈ درج کریں. |
|`FindProofRecordsByBackend` |ایک ثبوت بیک اینڈ کے لئے ثبوت ریکارڈز درج کریں. |
|`FindProofRecordsByStatus` |حیثیت کے لحاظ سے ثبوت ریکارڈ درج کریں۔ |

## SORA Nexus، ڈیٹا کی دستیابی اور پیکیج {#nexus-data-availability-and-packages}

|استفسار |مقصد |
| --- | --- |
| `FindRepoAgreements` | آن چین محفوظ ری پو اور ریورس ری پو معاہدوں کی فہرست بنائیں۔ |
|`FindTwitterBindingByHash` |ہیش کے ذریعہ ٹویٹر بائنڈنگ کو حل کریں۔ |
|`FindDaPinIntentByTicket` |ٹکٹ کے ذریعے ڈیٹا کی دستیابی پن کا ارادہ تلاش کریں. |
|`FindDaPinIntentByManifest` |مینیفیس ریفرنس کے ذریعہ پن کی نیت تلاش کریں۔ |
|`FindDaPinIntentByAlias` |عرف کی طرف سے ایک پن ارادہ تلاش کریں. |
|`FindDaPinIntentByLaneEpochSequence` |لین، دورانیہ، اور ترتیب کے مطابق پن کا ارادہ تلاش کریں. |
|`FindSorafsProviderOwner` |SoraFS فراہم کنندہ کے مالک کو حل کریں. |
| `FindDataspaceNameOwnerById` | کسی ڈیٹا اسپیس عرف کے فعال SNS مالک کا تعین کریں۔ |
|`FindMusubiExactPackageV1` |ایک عین مطابق پیکج ریکارڈ اور اس کے موجودہ نظر ثانیوں کو پڑھیں. |
|`FindMusubiExactReleaseV1` |ایک عین مطابق ریلیز اسنیپ شاٹ پڑھیں۔ |
|`FindMusubiProviderBundleAttestationV1` |ایک فراہم کنندہ کے آرکائیو کٹ کی تصدیق پڑھیں۔ |
|`FindMusubiResolverIndexV1` |حتمی حل کرنے والے انڈیکس کا صفحہ. |
|`FindMusubiVersionsV1` |صفحہ ایک پیکج کے لئے حتمی ورژن. |
|`FindMusubiMaintainersV1` |صفحہ نے منتظمین کو قبول کیا اور زیر التواء دعوت نامے. |
|`FindMusubiArchiveLocationsV1` |صفحہ ایک آرکائیو کے لئے SoraFS مقامات کو حتمی. |
|`FindMusubiArchiveRetentionV1` |صفحہ محفوظ شدہ دستاویزات کے ریکارڈ. |
|`FindMusubiAliasV1` |ایک عالمی عرف کا موجودہ ہدف اور نظر ثانی پڑھیں۔ |
|`FindMusubiAliasHistoryV1` |ایک عالمی عرف کی ناقابل تبدیل ری ٹارگٹ تاریخ کا صفحہ. |
|`FindMusubiOrderedPrefixV1` |صفحے کے پیکجوں کو ایک ترتیب شدہ ڈھانچے کی پیش گوئی کے تحت ترتیب دیا گیا ہے۔ |

## ٹرگرز، معاہدوں، لین دین اور بلاک {#triggers-contracts-transactions-and-blocks}

|استفسار |مقصد |
| --- | --- |
|`FindActiveTriggerIds` |فعال ٹرگر درج کریں IDs. |
|`FindTriggers` |فہرست ٹرگرز. |
|`FindTriggerById` |ID سے ایک ٹرگر تلاش کریں. |
| `FindContractManifestByArtifactId` | اسمارٹ کنٹریکٹ کا مینی فیسٹ اس کی ڈیٹا اسپیس آرٹیفیکٹ ID کے ذریعے تلاش کریں۔ |
|`FindTransactions` |مقررہ ٹرانزیکشنز کی فہرست |
|`FindBlocks` |فہرست بلاکس. |
|`FindBlockHeaders` |بلاک ہیڈرز کی فہرست. |

## فلٹرنگ اور صفحہ بندی {#filtering-and-pagination}

فلٹر، ترتیب، فیلڈز کے انتخاب اور فہرست کے کرسرز کی پیروی کے لیے مجموعہ SDK بلڈرز یا CLI کی `list` کمانڈز استعمال کریں۔ دستخط شدہ قابل تکرار استفسارات مکمل آئٹمز واپس کرتے ہیں: ان کے سلیکٹر کی ایک ہی، ڈیٹا سے خالی ترتیب ہوتی ہے اور وہ کبھی پروجیکشن نہیں کرتا۔ JSON تحریری لفافہ نامعلوم پیرامیٹرز کو مسترد کرتا ہے، جن میں `ids_projection`، `lane_id` اور `dsid` شامل ہیں۔ محفوظ کرسر صرف اس Torii پروسیس میں موجود رہتا ہے جس نے پہلی درخواست پوری کی، اس لیے ہر تسلسل اسی انسٹینس کو بھیجیں جب تک کوئی کرسر باقی نہ رہے؛ ری اسٹارٹ یا فیل اوور کے بعد استفسار دوبارہ شروع کریں۔
