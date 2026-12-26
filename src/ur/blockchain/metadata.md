---
translation_locale: ur
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# میٹا ڈیٹا {#metadata}

میٹا ڈیٹا کلید اور قدر کے جوڑوں کا ایک جانچا ہوا میپ ہے جو لیجر کے آبجیکٹس سے منسلک ہوتا ہے۔ کلیدیں `Name` قدریں ہوتی ہیں، اور قدریں JSON (`Json`) پے لوڈز ہوتی ہیں۔

ان آبجیکٹس میں میٹا ڈیٹا ہو سکتا ہے:

- ڈومینز
- اکاؤنٹس
- اثاثوں کے بیلنس
- اثاثوں کی تعریفیں
- NFT
- RWA
- ٹرگرز
- ٹرانزیکشنز

میٹا ڈیٹا کو ایسے چھوٹے وضاحتی یا انڈیکسنگ فیلڈز کے لیے استعمال کریں جنہیں لیجر کی حالت میں ہونا چاہیے۔ بڑے پے لوڈز کو WSV سے باہر محفوظ کریں اور ڈائجسٹ، URI یا SoraFS پاتھ سے ان کا حوالہ دیں۔

میٹا ڈیٹا، اثاثوں، NFT، RWA یا آف چین اسٹوریج میں سے انتخاب کی رہنمائی کے لیے [میٹا ڈیٹا اور لیجر اسٹوریج کے اختیارات](/ur/guide/configure/metadata-and-store-assets.md) دیکھیں۔

## Taira پر آزمائیں {#try-it-on-taira}

میٹا ڈیٹا وسائل کے عام ریڈز میں نظر آتا ہے۔ یہ کمانڈ Taira پر اثاثوں کی ان تعریفوں کی فہرست دیتی ہے جن میں اس وقت میٹا ڈیٹا موجود ہے:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ڈومینز اور اکاؤنٹس کے لیے بھی یہی طریقہ استعمال کریں:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

خالی آؤٹ پٹ کو درست نتیجہ سمجھیں۔ اس کا مطلب ہے کہ Taira آبجیکٹس کے موجودہ صفحے میں میٹا ڈیٹا نہیں، یہ نہیں کہ اینڈ پوائنٹ ناکام ہوا۔

## میٹا ڈیٹا اپ ڈیٹ کریں {#updating-metadata}

میٹا ڈیٹا Iroha کی خصوصی انسٹرکشنز سے بدلا جاتا ہے:

- [`SetKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) کلید شامل کرتی ہے یا اس کی قدر بدلتی ہے
- [`RemoveKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) کلید ہٹاتی ہے

دونوں ڈومینز، اکاؤنٹس، اثاثوں کی تعریفوں، NFT، RWA اور ٹرگرز پر کام کرتی ہیں۔ اثاثے کے بیلنس کا اپنا جوڑا ہے: `SetAssetKeyValue` اور `RemoveAssetKeyValue`۔ ٹرانزیکشن کا میٹا ڈیٹا دستخط شدہ ٹرانزیکشن کا حصہ ہے اور بعد میں بدلا نہیں جا سکتا۔

ٹرانزیکشن میں میٹا ڈیٹا کی قدریں ڈیفالٹ کے طور پر 8 سطحوں تک نیسٹ کی جا سکتی ہیں۔ یہ حد آن چین پیرامیٹر `max_metadata_depth` مقرر کرتا ہے۔ اکاؤنٹ کی بعض کلیدیں خود لیجر کے لیے مخصوص ہیں، جیسے وہ کلید جو اثاثوں کی منتقلی کے کنٹرولز محفوظ رکھتی ہے، اور ان میں لکھنے کی کوشش رد کر دی جاتی ہے۔

ٹرانزیکشن جمع کرانے والے مجاز اکاؤنٹ کے پاس وہ اجازت ہونی چاہیے جو رن ٹائم کی فعال توثیق کے لیے درکار ہے۔ ڈیفالٹ اجازتوں کے لیے [اجازت کے ٹوکن](/ur/reference/permissions.md) دیکھیں۔

## CLI کے لیے JSON ان پٹ {#json-input-for-the-cli}

`meta set` قدر کو اسٹینڈرڈ ان پٹ سے پڑھتی ہے اور اسے صرف کینونیکل JSON کی صورت میں قبول کرتی ہے:

- آبجیکٹ کی کلیدیں حروفِ تہجی کی ترتیب میں ہوں
- حصوں کے درمیان کوئی اسپیس یا نئی سطر نہ ہو
- قدر کے بعد کوئی نئی سطر نہ ہو

ورنہ کمانڈ `Json payload is valid but not in canonical lexical form` کے پیغام کے ساتھ رک جاتی ہے۔ `echo` کے بجائے `printf` استعمال کریں، کیونکہ `echo` آخر میں نئی سطر شامل کرتا ہے۔ `jq -cSj .` زیادہ تر موجودہ JSON فائلوں کو تبدیل کر دیتا ہے:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

یہی اصول اجازت کے `payload` پر بھی لاگو ہوتا ہے۔ اس کے گرد موجود JSON میں اسپیس اور نئی سطریں ہو سکتی ہیں۔

## ایونٹس {#events}

میٹا ڈیٹا بدلنے پر ڈیٹا ایونٹس جاری ہوتے ہیں۔ ایونٹ کا عمومی پے لوڈ `MetadataChanged<Id>` ہے:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

جب کوئی کلید شامل یا تبدیل کی جائے تو ایونٹ `MetadataInserted` ہوتا ہے، اور جب حذف کی جائے تو `MetadataRemoved`۔

[ڈیٹا ایونٹ فلٹرز](/ur/blockchain/filters.md#data-event-filters) استعمال کر کے میٹا ڈیٹا کے صرف ان ایونٹس کو سبسکرائب کریں جو آپ کی انٹیگریشن کے لیے اہم انٹیٹی کی قسم یا آبجیکٹ آئی ڈی سے متعلق ہوں۔

## کوئریز {#queries}

میٹا ڈیٹا اسی آبجیکٹ کے ساتھ واپس آتا ہے جس کی کوئری کی جائے۔ مثال کے طور پر [`FindAccountById`](/ur/reference/queries.md#accounts-and-permissions)، [`FindDomainById`](/ur/reference/queries.md#domains-and-peers) یا [`FindAssetDefinitionById`](/ur/reference/queries.md#assets-nfts-and-rwas) استعمال کریں۔ NFT کے لیے [`FindNfts`](/ur/reference/queries.md#assets-nfts-and-rwas) یا [`FindNftsByAccountId`](/ur/reference/queries.md#assets-nfts-and-rwas)، اور RWA لاٹس کے لیے [`FindRwas`](/ur/reference/queries.md#assets-nfts-and-rwas) استعمال کریں۔ پھر آبجیکٹ کا میٹا ڈیٹا فیلڈ پڑھیں۔ NFT کوئریز کے جواب میں NFT کا `content` میپ ریکارڈ کے میٹا ڈیٹا کے طور پر ملتا ہے۔

میٹا ڈیٹا کی کلیدیں لیجر کی حالت کا حصہ ہیں، اس لیے انہیں مستحکم رکھیں۔ اگر JSON قدر میں ورژن صراحتاً رکھا جا سکتا ہو تو ایپلیکیشن کے بدلتے ورژن کلید کے نام میں شامل نہ کریں۔
