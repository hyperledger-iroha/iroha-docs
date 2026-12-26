---
translation_locale: ur
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# اجازت کے ٹوکن {#permission-tokens}

اجازت کا ٹوکن ایک ایسے آپریشن کا نام دیتا ہے جو اکاؤنٹ انجام دے سکتا ہے، اور اکثر اس مخصوص آبجیکٹ کا بھی جس پر وہ لاگو ہوتا ہے۔ یہ صفحہ ایگزیکیوٹر کے ڈیٹا ماڈل میں ٹوکن کی ہر قسم، ہر ایک کے لیے درکار پے لوڈ، اور اسے دینے کا اختیار رکھنے والوں کی فہرست دیتا ہے۔ کرداروں اور اجازتوں کے تصوری رہنما کے لیے [اجازتیں](/ur/blockchain/permissions.md) دیکھیں۔

اجازتوں کی جانچ ایگزیکیوٹر نافذ کرتا ہے۔ اس صفحے کے قواعد ڈیفالٹ ایگزیکیوٹر بیان کرتے ہیں۔ جو نیٹ ورک اپنا ایگزیکیوٹر انسٹال کرے، وہ مختلف قواعد لاگو کر سکتا ہے۔

## ٹوکن کا فارمیٹ {#token-format}

ٹوکن ایک JSON آبجیکٹ ہے جس میں `name` اور `payload` ہوتے ہیں۔ پے لوڈ اس آبجیکٹ کا نام دیتا ہے جس پر ٹوکن لاگو ہوتا ہے:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

جس ٹوکن میں کوئی فیلڈ نہ ہو، اس کا پے لوڈ `null` ہوتا ہے:

```json
{ "name": "CanSetParameters", "payload": null }
```

نیچے کی جدولوں میں پے لوڈ کے کالم کا ڈیش `null` ظاہر کرتا ہے۔ ٹوکن کے نام اور پے لوڈز کا بعینہٖ ایک جیسا ہونا ضروری ہے۔ نیٹ ورک نامعلوم نام والی اجازت دینے کی درخواست رد کر دیتا ہے۔

## ڈیفالٹ ٹوکن {#default-tokens}

### پیئرز، پیرامیٹرز، کردار اور ایگزیکیوٹر {#peers-parameters-roles-and-executor}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanManagePeers` | — | پیئرز رجسٹر کرنا یا ان کی رجسٹریشن ختم کرنا۔ |
| `CanSetParameters` | — | آن چین کنفیگریشن کے پیرامیٹرز سیٹ کرنا۔ |
| `CanSetHijiriParameters` | — | Hijiri کی فیس پالیسی اور اکاؤنٹس کے خطرے کے ریکارڈز اپ ڈیٹ کرنا۔ فیس کے کسی حساب میں یہ ریکارڈز استعمال نہیں ہوتے۔ |
| `CanManageRoles` | — | کردار رجسٹر کرنا، ان کی رجسٹریشن ختم کرنا، انہیں دینا یا واپس لینا۔ |
| `CanUpgradeExecutor` | — | رن ٹائم ایگزیکیوٹر اپ گریڈ کرنا۔ |

### ڈومینز {#domains}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanRegisterDomain` | — | ڈومین رجسٹر کرنا۔ |
| `CanUnregisterDomain` | `domain` | ڈومین کی رجسٹریشن ختم کرنا۔ |
| `CanModifyDomainMetadata` | `domain` | ڈومین کا میٹا ڈیٹا بدلنا۔ |

### اکاؤنٹس اور عرفی نام {#accounts-and-aliases}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | ڈومین کے اندر اکاؤنٹ رجسٹر کرنا۔ |
| `CanUnregisterAccount` | `account` | اکاؤنٹ کی رجسٹریشن ختم کرنا۔ |
| `CanModifyAccountMetadata` | `account` | اکاؤنٹ کا میٹا ڈیٹا بدلنا۔ |
| `CanReplaceAccountController` | `account` | اکاؤنٹ کا کنٹرولر بدلنا۔ |
| `CanManageAccountAlias` | `scope` | ایک دائرے میں اکاؤنٹس کے عرفی نام رجسٹر، منسلک یا اپ ڈیٹ کرنا۔ |
| `CanResolveAccountAlias` | `scope` | ایک دائرے میں اکاؤنٹس کے عرفی نام ریزولو کرنا۔ |
| `CanDelegateAccountAliasResolution` | `scope` | ایک دائرے میں عرفی نام ریزولو کرنے کی رسائی دینا یا واپس لینا۔ |

`scope` ایک عرفی نام، ایک ڈومین، یا ایک ڈیٹا اسپیس کی بنیادی سطح کے عرفی نام منتخب کرتا ہے۔ یہ تینوں قسمیں ایک دوسرے سے آزاد ہیں: ڈومین تک رسائی میں اس کے ڈیٹا اسپیس تک رسائی شامل نہیں۔

### اثاثے {#assets}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | اثاثے کی تعریف کی رجسٹریشن ختم کرنا۔ |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | اثاثے کی تعریف کا میٹا ڈیٹا بدلنا۔ |
| `CanManageAssetDefinitionAlias` | `scope` | ایک دائرے میں اثاثوں کی تعریفوں کے عرفی نام رجسٹر، منسلک، صاف یا تبدیل کرنا۔ |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | اثاثے کی تعریف کی رازدارانہ پالیسی اور تصدیق کنندگان کے کرداروں کا انتظام کرنا۔ |
| `CanManageKagemushaWallet` | `asset_definition` | دستخط کنندہ کا اکاؤنٹ KAGEMUSHA اسکیم کے ریزرو کے طور پر رجسٹر کرنا۔ |
| `CanMintAssetWithDefinition` | `asset_definition` | ایک مخصوص تعریف کے اثاثے جاری کرنا۔ |
| `CanMintAssetToAccount` | `asset_definition`، `account` | ایک تعریف کے اثاثے صرف ایک مخصوص اکاؤنٹ میں جاری کرنا۔ |
| `CanBurnAssetWithDefinition` | `asset_definition` | ایک مخصوص تعریف کے اثاثے تلف کرنا۔ |
| `CanBurnAsset` | `asset` | ایک مخصوص اثاثہ بیلنس تلف کرنا۔ |
| `CanTransferAssetWithDefinition` | `asset_definition` | ایک مخصوص تعریف کے اثاثے منتقل کرنا۔ |
| `CanTransferAsset` | `asset` | ایک مخصوص اثاثہ بیلنس منتقل کرنا۔ |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | ایک مخصوص تعریف کے بیلنسز کا میٹا ڈیٹا بدلنا۔ |
| `CanModifyAssetMetadata` | `asset` | ایک مخصوص اثاثہ بیلنس کا میٹا ڈیٹا بدلنا۔ |
| `CanSetAssetTransferAvailability` | `account`، `asset_definition` | ایک اکاؤنٹ اور اثاثے کے لیے آنے اور جانے والی منتقلیاں فعال یا غیر فعال کرنا۔ |
| `CanSetAssetTransferDailyLimit` | `asset_definition`، `account_domain`، `account_dataspace` | ان اکاؤنٹس پر منتقلی کی یومیہ حد مقرر کرنا جن کا عرفی نام اس ڈومین اور ڈیٹا اسپیس میں ہو۔ |
| `CanSetAssetHoldingLimit` | `account`، `asset_definition` | وہ سب سے بڑا بیلنس مقرر کرنا جو ایک اکاؤنٹ رکھ سکتا ہے۔ |

آخری تین ٹوکنز کے لیے [اثاثوں کی منتقلی کے کنٹرولز](/ur/blockchain/financial-instruments.md#asset-transfer-controls) دیکھیں۔

### NFT {#nfts}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | ڈومین میں NFT رجسٹر کرنا۔ |
| `CanUnregisterNft` | `nft` | NFT کی رجسٹریشن ختم کرنا۔ |
| `CanTransferNft` | `nft` | NFT منتقل کرنا۔ |
| `CanModifyNftMetadata` | `nft` | NFT کا میٹا ڈیٹا بدلنا۔ |

### ایسکرو اور تصفیہ {#escrow-and-settlement}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | متنازع اثاثہ ایسکرو کا فیصلہ کرنا۔ |
| `CanExecuteSettlement` | `debited_asset`، `settlement_id`، `intent_hash` | صرف ایک مخصوص تصفیے کے لیے ایک بیلنس سے کٹوتی کرنا۔ |
| `CanPrepareAmx` | `approval` | ڈیٹا اسپیسز کے درمیان منتقلی کے لیے صرف ایک مخصوص کٹوتی تیار کرنا۔ |
| `CanManageFxCorridors` | — | FX کوریڈورز کی گورننس تفویض کرنا۔ |
| `CanSetFxCorridorPolicy` | `policy_id` | ایک FX کوریڈور پالیسی کی اگلی ریویژن شائع کرنا۔ |

### ٹرگرز {#triggers}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | ایسا ٹرگر رجسٹر کرنا جو کسی دوسرے اکاؤنٹ کے طور پر چلتا ہے۔ |
| `CanRegisterGlobalDataTrigger` | `authority` | ایسا ڈیٹا ٹرگر رجسٹر کرنا جو ان آبجیکٹس پر نظر رکھے جو اس کے مجاز اکاؤنٹ کی ملکیت نہیں۔ |
| `CanExecuteTrigger` | `trigger` | ٹرگر چلانا۔ |
| `CanUnregisterTrigger` | `trigger` | ٹرگر کی رجسٹریشن ختم کرنا۔ |
| `CanModifyTrigger` | `trigger` | ٹرگر کی باقی ماندہ تکرار کی تعداد بدلنا۔ |
| `CanModifyTriggerMetadata` | `trigger` | ٹرگر کا میٹا ڈیٹا بدلنا۔ |

### اسمارٹ کنٹریکٹس {#smart-contracts}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | کنٹریکٹ کا غیر استعمال شدہ بائٹ کوڈ ہٹانا اور لائف سائیکل ہکس کا اختیار تفویض کرنا۔ |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` دینا یا واپس لینا۔ |
| `CanUseContractPermission` | `contract`، `permission` | ایسی اجازت استعمال کرنا جس کا اعلان ایک ڈیپلائے شدہ کنٹریکٹ کرتا ہے۔ |
| `CanInvokeContractEntrypoint` | `contract`، `entrypoint` | ایک ڈیپلائے شدہ کنٹریکٹ کا ایک لائف سائیکل ہک چلانا۔ |

کنٹریکٹ کا کوڈ رجسٹر کرنے کے لیے کسی ٹوکن کی ضرورت نہیں۔ کوئی بھی رجسٹرڈ اکاؤنٹ تصدیق شدہ آرٹیفیکٹ رجسٹر کر سکتا ہے اور اس کی فیس ادا کرتا ہے۔

### لیجر کا ڈیٹا پڑھنا {#reading-ledger-data}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | لیجر کی پوری حالت پڑھنا، جس میں اکاؤنٹس کی فہرستیں، بیلنس، ٹرانزیکشنز اور بلاکس شامل ہیں۔ |
| `CanReadAccountData` | `account` | ایک اکاؤنٹ کا نجی ڈیٹا پڑھنا۔ |
| `CanReadRestrictedDataspace` | `dataspace` | ایک ڈیٹا اسپیس کا غیر عوامی ڈیٹا پڑھنا۔ |
| `CanReadCertifiedOriginals` | — | وسائل کے ناموں اور مجاز اکاؤنٹس کے مکمل تصدیق شدہ اصل ریکارڈز پڑھنا۔ |
| `CanReadStateRow` | `table`، `key_hex` | عالمی حالت کی صرف ایک مخصوص سطر پڑھنا۔ |
| `CanReadStateScope` | `scope` | گورننس کے مقرر کردہ ایک دائرے میں حالت کی سطریں پڑھنا۔ |

[کوئریز](/ur/reference/queries.md#who-can-run-a-query) میں درج ہے کہ کن کوئریز کو یہ ٹوکن درکار ہیں۔

### گورننس {#governance}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | کنٹریکٹ کی ڈیپلائمنٹ تجویز کرنا۔ |
| `CanProposeRuntimeChangeSet` | — | پارلیمنٹ کو رن ٹائم کی تبدیلیوں کا سیٹ شیڈول یا منسوخ کرنے کی تجویز دینا۔ |
| `CanProposeSccpRouteGovernance` | — | SCCP گورننس کی تجاویز پارلیمنٹ کو جمع کرانا۔ |
| `CanSubmitGovernanceBallot` | `referendum_id` | ریفرنڈم میں بیلٹ جمع کرانا۔ |
| `CanEnactGovernance` | — | منظور شدہ ریفرنڈم نافذ کرنا۔ |
| `CanManageParliament` | — | پارلیمنٹ کے پیرامیٹرز اور رکنیت کا انتظام کرنا۔ |
| `CanSlashGovernanceLock` | `referendum_id` | ریفرنڈم کے گورننس بانڈ لاکس ضبط کرنا۔ |
| `CanRestituteGovernanceLock` | `referendum_id` | اپیل کے بعد ضبط شدہ گورننس بانڈ لاکس واپس کرنا۔ |
| `CanManageVerifyingKeys` | — | تصدیقی کلیدیں رجسٹر اور تبدیل کرنا۔ |
| `CanManageConsensusKeys` | — | اتفاقِ رائے کی کلیدوں اور تائیدی کمیٹیوں کا انتظام کرنا۔ |
| `CanManageConfidentialParams` | — | رازدارانہ پیرامیٹرز شائع کرنا اور ان کی لائف سائیکل حالت بدلنا۔ |
| `CanPublishContentBundle` | — | جینیسس کے بعد مواد کے بنڈل شائع کرنا۔ |

### ڈیٹا اسپیسز اور فیس اسپانسرز {#dataspaces-and-fee-sponsors}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | ڈیٹا اسپیس کے لیے صلاحیت کے مینی فیسٹس شائع کرنا۔ |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`، `uaid` | ایک یونیورسل اکاؤنٹ کا مینی فیسٹ شائع کرنا، بدلنا، واپس لینا یا اس کی میعاد ختم کرنا۔ |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`، `domain` | ایک ڈومین میں عرفی نام رکھنے والے اکاؤنٹس کے مینی فیسٹس کا انتظام کرنا۔ |
| `CanManageFeeSponsorProgram` | `sponsor` | ایک اسپانسر کے فیس اسپانسر پروگراموں کا انتظام کرنا۔ |
| `CanEnrollFeeSponsorProgram` | `program_id` | ایک اسپانسر پروگرام میں فائدہ اٹھانے والے شامل کرنا یا ہٹانا۔ |

### Soracloud {#soracloud}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud سروسز کا انتظام کرنا۔ |
| `CanGovernSoracloudFhe` | — | انکرپٹ شدہ ڈیٹا پر حساب کی Soracloud پالیسی کی گورننس کرنا۔ |

### SoraFS {#sorafs}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | مینی فیسٹ کا عرفی نام منسلک یا اپ ڈیٹ کرنا۔ |
| `CanDeclareSorafsCapacity` | — | فراہم کنندہ کے لیے اسٹوریج کی گنجائش ظاہر کرنا۔ |
| `CanSubmitSorafsTelemetry` | — | فراہم کنندہ کے لیے گنجائش کی ٹیلی میٹری جمع کرانا۔ |
| `CanFileSorafsCapacityDispute` | — | گنجائش پر تنازعہ درج کرانا۔ |
| `CanResolveSorafsCapacityDispute` | — | گنجائش کے تنازعے کا حتمی نتیجہ درج کرنا۔ |
| `CanIssueSorafsReplicationOrder` | — | ریپلیکیشن آرڈرز جاری کرنا۔ |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | ایک فراہم کنندہ کا ریپلیکیشن کا کام مکمل کرنا۔ |
| `CanSetSorafsPricing` | — | قیمتوں کے شیڈول مقرر کرنا۔ |
| `CanSetSorafsReservePolicy` | — | ریزرو اور کرائے کے لیجر کی گورننس کرنا۔ |
| `CanUpsertSorafsProviderCredit` | — | فراہم کنندہ کے کریڈٹ ریکارڈز بنانا یا اپ ڈیٹ کرنا۔ |
| `CanOperateSorafsRepair` | `provider_id` | ایک فراہم کنندہ کے مرمتی ٹکٹس پر کام کرنا۔ |
| `CanManageSorafsModeration` | — | ماڈریشن کے بیلٹس کنفیگر کرنا، کھولنا، نمٹانا اور حتمی کرنا۔ |
| `CanManageSorafsPopRegistry` | — | PoP جاری کنندہ کی پالیسی فعال یا تبدیل کرنا۔ |
| `CanOperateSorafsPopIssuer` | — | PoP اسناد اور ان کی منسوخی کی حالت شائع کرنا۔ |
| `CanManageSorafsProofOutcomePolicy` | — | اسٹوریج کے ثبوتوں کی توثیقی کلیدیں فعال یا تبدیل کرنا۔ |
| `CanRecordSorafsProofOutcome` | `provider_id` | ایک فراہم کنندہ کے ثبوتوں کے نتائج درج کرنا۔ |
| `CanManageSorafsReputationJournalPolicy` | — | ساکھ درج کرنے والے کی پالیسی فعال یا تبدیل کرنا۔ |
| `CanRecordSorafsReputationJournal` | — | ساکھ کے اندراجات جمع کرانا۔ |
| `CanManageSorafsStreamTokenGateway` | — | اسٹریم ٹوکن گیٹ وے کی پالیسیوں اور آپریٹرز کی گورننس کرنا۔ |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | ایک اسٹریم ٹوکن گیٹ وے چلانا۔ |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | آبزرور کے طور پر ایک اسٹریم ٹوکن گیٹ وے جانچنا۔ |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | اسٹریم ٹوکن کی تحویل کنفیگر کرنا، اس کا اندراج کرنا یا اسے واپس لینا۔ |
| `CanOperateSorafsStreamToken` | `provider_id` | اسٹریم ٹوکن کے آپریشنز ریزرو کرنا، مکمل کرنا یا ان کی میعاد ختم کرنا۔ |
| `CanCheckSorafsStreamToken` | `provider_id` | آبزرور کے طور پر اسٹریم ٹوکن کے آپریشنز جانچنا۔ |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | حتمی پروموشن کی تحویل کنفیگر کرنا، اس کا اندراج کرنا یا اسے واپس لینا۔ |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | حتمی پروموشن کے آپریشنز ریزرو کرنا، مکمل کرنا یا ان کی میعاد ختم کرنا۔ |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | آبزرور کے طور پر حتمی پروموشن کے دستخط جانچنا۔ |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | ٹرانزیکشن اکاؤنٹ کی تحویل کنفیگر کرنا، اس کا اندراج کرنا یا اسے واپس لینا۔ |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | آبزرور کے طور پر ٹرانزیکشن اکاؤنٹ کی تحویل جانچنا۔ |
| `CanManageSorafsTopologyCustody` | `deployment_id` | ٹوپولوجی کے دستخط کنندہ کی تحویل کنفیگر کرنا، اس کا اندراج کرنا یا اسے واپس لینا۔ |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | ٹوپولوجی کی منظوری ریزرو کرنا، مکمل کرنا یا اس کی میعاد ختم کرنا۔ |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | آبزرور کے طور پر ٹوپولوجی کی منظوری جانچنا۔ |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | ریلیز مینی فیسٹ کی تحویل کنفیگر کرنا، اس کا اندراج کرنا یا اسے واپس لینا۔ |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | ریلیز مینی فیسٹ کے آپریشنز ریزرو کرنا، مکمل کرنا یا ان کی میعاد ختم کرنا۔ |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | آبزرور کے طور پر ریلیز مینی فیسٹ کا مجاز اکاؤنٹ جانچنا۔ |

### SoraNet اور اوریکلز {#soranet-and-oracles}

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | چننا کہ VPN کے تخمینے کون جاری کر سکتا ہے۔ |
| `CanIssueSoranetVpnQuote` | — | VPN لیز کے دستخط شدہ تخمینے جاری کرنا۔ |
| `CanIngestSoranetPrivacy` | — | SoraNet کے رازداری ایونٹس یا حصص جمع کرانا۔ |
| `CanRegisterOracleFeed` | — | اوریکل فیڈز رجسٹر کرنا۔ |
| `CanProposeOracleChange` | — | اوریکل فیڈ کی تبدیلیاں تجویز کرنا۔ |
| `CanVoteOracleChangeStage` | `stage` | اوریکل کی تبدیلی کے ایک مرحلے میں ووٹ دینا۔ |
| `CanRollbackOracleChange` | — | اوریکل کی تبدیلی واپس پلٹانا۔ |
| `CanResolveOracleDispute` | — | اوریکل کے تنازعات کا فیصلہ کرنا۔ |
| `CanManageTwitterBindings` | — | Twitter کی وابستگیاں درج کرنا یا واپس لینا۔ |

### NEVO DPN {#nevo-dpn}

یہ ٹوکن اکاؤنٹس کو NEVO DPN کنٹریکٹس میں ان کے کردار دیتے ہیں۔

| اجازت کا ٹوکن | پے لوڈ | آپریشن |
| --- | --- | --- |
| `DpnAdmin` | — | کنٹریکٹس کا انتظام چلانا اور دوسرے DPN ٹوکنز کا انتظام کرنا۔ |
| `DpnUser` | — | ایپلیکیشن کے صارف کے طور پر حصہ لینا۔ |
| `DpnInori` | — | Inori ورک فلو چلانا۔ |
| `DpnSettlement` | — | تصفیوں پر دستخط کرنا۔ |
| `DpnEprGuard` | — | EPR سورس کے محافظ کے طور پر کام کرنا۔ |
| `CanGrantDpnUserForAccountDomain` | `domain` | ایک ڈومین میں عرفی نام رکھنے والے اکاؤنٹس کو `DpnUser` دینا۔ |

## ٹوکن کون دے سکتا ہے {#who-can-grant-a-token}

جینیسس کے بعد دو قسم کے اکاؤنٹ ٹوکن دے یا واپس لے سکتے ہیں:

- **اس آبجیکٹ کا مالک جس کا نام ٹوکن میں ہے۔** مثلاً اثاثے کی تعریف کا مالک `CanMintAssetWithDefinition` دے سکتا ہے، اثاثہ رکھنے والا `CanTransferAsset` دے سکتا ہے، اور ڈومین کا مالک `CanRegisterNft` دے سکتا ہے۔
- **ایسا اکاؤنٹ جس کے پاس پہلے سے بالکل وہی ٹوکن موجود ہو۔** وہ یہ ٹوکن آگے دے سکتا ہے۔

یہ ٹوکن رکھنے والا انہیں آگے نہیں دے سکتا۔ صرف دکھایا گیا اکاؤنٹ انہیں دے یا واپس لے سکتا ہے:

| اجازت کا ٹوکن | کون دیتا ہے |
| --- | --- |
| `CanReadAccountData` | وہ اکاؤنٹ جس کا نام ٹوکن میں ہے۔ |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` رکھنے والا۔ |
| `CanResolveAccountAlias` | عرفی نام کے دائرے کا مالک، یا اس کے لیے `CanDelegateAccountAliasResolution` رکھنے والا۔ |
| صرف ایک مخصوص عرفی نام کے لیے `CanManageAssetDefinitionAlias` | عرفی نام کے دائرے کا مالک۔ |
| `CanExecuteSettlement`، `CanPrepareAmx` | اس بیلنس کا مالک جس سے کٹوتی ہوتی ہے۔ |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` رکھنے والا۔ |
| `CanManageFeeSponsorProgram` | اسپانسر اکاؤنٹ۔ |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` رکھنے والا۔ |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` رکھنے والا۔ |
| `CanGrantDpnUserForAccountDomain` اور `Dpn` ٹوکنز | ایسا اکاؤنٹ جس کے پاس براہِ راست `DpnAdmin` ہو۔ |

کچھ طاقتور ٹوکن صرف جینیسس بلاک میں دیے یا واپس لیے جا سکتے ہیں۔ نیٹ ورک شروع کرنے سے پہلے طے کر لیں کہ یہ کن کے پاس ہوں گے:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## وہ ٹوکن جنہیں فعال کرنا ضروری ہے {#tokens-that-need-activation}

ڈیفالٹ ایگزیکیوٹر ان ٹوکنز کو اس وقت تک قبول نہیں کرتا جب تک گورننس وہ فیچر فعال نہ کرے جو انہیں استعمال کرتا ہے:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` پارلیمنٹ صرف ایک مخصوص اکاؤنٹ کو دیتی ہے۔ کوئی کردار اسے شامل نہیں کر سکتا۔

## ملکیت {#ownership}

مالک کے لحاظ سے حساس اجازت کے ٹوکنز میں آبجیکٹ کی وہ کینونیکل آئی ڈیز ہونی چاہییں جو موجودہ ڈیٹا ماڈل استعمال کرتا ہے۔ مثال کے طور پر، اکاؤنٹ کی اجازتیں ڈومین کے بغیر کینونیکل اکاؤنٹ آئی ڈیز کی طرف، ڈومین کی اجازتیں `domain.dataspace` ڈومین آئی ڈیز کی طرف، اور اثاثے کی اجازتیں اثاثے کی تعریف یا اثاثے کی کینونیکل آئی ڈیز کی طرف اشارہ کرتی ہیں۔

جب کوئی ٹرانزیکشن اجازت کی خرابی کے ساتھ ناکام ہو تو دونوں طرف کی تصدیق کریں:

- ٹرانزیکشن پر دستخط کرنے والا اکاؤنٹ وہی متوقع کینونیکل اکاؤنٹ ہے
- اجازت کا ٹوکن یا کردار عین اسی آبجیکٹ آئی ڈی کے لیے دیا گیا جو انسٹرکشن میں استعمال ہوئی
