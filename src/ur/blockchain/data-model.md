---
translation_locale: ur
translation_source: /blockchain/data-model.md
translation_source_hash: be003770b5613f83003fafc6e31fa3bb9c33538c1e01cca72c228aa49404ea48
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# ڈیٹا ماڈل {#data-model}

Iroha لیجر کی حالت `World` میں محفوظ کرتا ہے۔ اس صفحے پر دکھایا گیا ہے کہ لیجر میں کون سے آبجیکٹس ہوتے ہیں، وہ ایک دوسرے کا حوالہ کیسے دیتے ہیں، اور قابلِ مطالعہ عرفی نام عین آئیڈینٹیفائرز سے کیسے تعلق رکھتے ہیں۔ اس کی پہلی ریلیز کا ڈیٹا ماڈل یہ کینونیکل شناختیں اور انٹیٹیز استعمال کرتا ہے:

- ڈومینز کے نام میں ڈیٹا اسپیس شامل ہوتا ہے، مثلاً `payments.universal`
- اکاؤنٹس کینونیکل ہیں اور ان میں ڈومین شامل نہیں ہوتا؛ اکاؤنٹ آئی ڈی اکاؤنٹ کنٹرولر سے اخذ ہوتی ہے
- اثاثوں کی تعریفوں کا ایک نام ہوتا ہے اور ان کا کوئی مالک ڈومین ہو سکتا ہے، لیکن ان کا کینونیکل متنی ایڈریس ایک غیر شفاف Base58 آئیڈینٹیفائر ہے
- اثاثے وہ بیلنس ہیں جو اکاؤنٹس کسی مخصوص اثاثے کی تعریف کے لیے رکھتے ہیں، یا تو پورے لیجر کے لیے یا ہر ڈیٹا اسپیس کے لیے الگ الگ
- NFT منفرد ملکیت والے ریکارڈز ہیں، جن کی آئی ڈیز میں ڈومین شامل ہوتا ہے اور جن میں میٹا ڈیٹا کا مواد ہوتا ہے
- RWA تیار کردہ آئی ڈی والی لاٹس ہیں جو آف چین اثاثوں کی نمائندگی کرتی ہیں، اور ان میں موجودہ مالک، مقدار، ماخذ کی معلومات، میٹا ڈیٹا، روکی گئی مقداریں، انجماد اور لائف سائیکل کے کنٹرولز شامل ہوتے ہیں

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## مثال {#example}

Iroha 3 نیٹ ورک میں `wonderland.universal` ڈیٹا اسپیس `universal` کے اندر ایک ڈومین ہے۔ اس مثال کے کینونیکل اکاؤنٹس اپنی کلیدوں یا پالیسیوں کے کنٹرول میں ہیں اور ڈومین کے بغیر I105 اکاؤنٹ آئی ڈیز کی صورت میں انکوڈ ہوتے ہیں۔ `alice@wonderland.universal` جیسے قابلِ مطالعہ لیبل ان آئی ڈیز سے منسلک الگ عرفی نام ہیں۔ `rose` نامی اثاثے کی تعریف `wonderland.universal` سے تعلق رکھتی ہے۔ اس کی کینونیکل آئی ڈی ایک Base58 ایڈریس ہے، اور ٹرانزیکشنز میں یہی ایڈریس جاتا ہے۔

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## عرفی نام {#aliases}

عرفی نام انسانوں کے لیے ایسے نام ہیں جو لیجر کے کینونیکل آئیڈینٹیفائرز کے اوپر رکھے جاتے ہیں۔ یہ API، CLI، والیٹ اور ایکسپلورر کی سطح پر مفید ہیں، لیکن لیجر کے سخت فیلڈز میں محفوظ ہونے والے مستحکم آئیڈینٹیفائرز کینونیکل آئی ڈیز ہی رہتی ہیں۔

| ہدف | کینونیکل ہدف | عرفی نام کی تحریری شکل | بنیادی ماڈل |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| صارف اکاؤنٹ | ڈومین کے بغیر `AccountId`، I105 ایڈریس کی صورت میں انکوڈ شدہ | `name@domain.dataspace` یا `name@dataspace` | `AccountAlias`؛ بنیادی عرفی نام `Account.label` ہے، اضافی عرفی نام بائنڈنگز ہیں |
| اثاثے کی تعریف | کینونیکل `AssetDefinitionId` کا Base58 ایڈریس | `name#domain.dataspace` یا `name#dataspace` | اثاثے کی تعریف سے منسلک `AssetDefinitionAlias` |
| کنٹریکٹ | کینونیکل Bech32m `ContractAddress` | `name::domain.dataspace` یا `name::dataspace` | ڈیپلائے شدہ کنٹریکٹ کے ایڈریس سے منسلک `ContractAlias` |
| ڈومین کا نام | `DomainId`، `domain.dataspace` کی شکل میں | `domain.dataspace` | SNS کے نیم اسپیس `domain` کا ریکارڈ |
| ڈیٹا اسپیس کا نام | فعال Nexus کیٹلاگ سے عددی `DataSpaceId` | ڈیٹا اسپیس کا عرفی نام، جیسے `universal`، `paynet` یا `zk` | SNS کے نیم اسپیس `dataspace` کا ریکارڈ، اور ساتھ ڈیٹا اسپیسز کا فعال کیٹلاگ |

اکاؤنٹ کے عرفی نام وہ نام ہیں جو صارفین کو نظر آتے ہیں۔ اکاؤنٹ کی کلید بدلنے کے بعد بھی یہ برقرار رہتے ہیں، کیونکہ عرفی نام ورلڈ اسٹیٹ کے انڈیکسز اور اکاؤنٹ کی کلید بدلنے کے ریکارڈز کے ذریعے فعال اکاؤنٹ آئی ڈی کی طرف اشارہ کرتا ہے۔ اکاؤنٹ کا عرفی نام محدود مدت کے لیے SNS، یعنی SORA Name Service، سے لیز پر لیا جاتا ہے۔ یہ انسٹرکشنز اس کا انتظام کرتی ہیں:

| انسٹرکشن | اس کا استعمال |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | آپ کی منظور کردہ قیمت پر ایک ہی مرحلے میں عرفی نام لیز پر لینا اور اسے اکاؤنٹ سے منسلک کرنا |
| `RenewAliasLease` | لیز ختم ہونے سے پہلے اسے بڑھانا |
| `ConfigureAliasAutoRenew` | لیجر کو خودکار طور پر لیز کی تجدید کرنے دینا |
| `RebindAccountAlias` | اپنے پاس موجود عرفی نام کو کسی دوسرے اکاؤنٹ کی طرف موڑنا |
| `CompareAndSetPrimaryAccountAlias` | اکاؤنٹ کا بنیادی عرفی نام منتخب کرنا، بشرطیکہ اس کی قدر اب بھی وہی ہو جس کی آپ کو توقع ہے |

عرفی ناموں کو `FindAccountByAlias` یا `FindAliasesByAccountId` سے پڑھیں۔

اثاثوں کے عرفی نام اثاثوں کی تعریفوں کے نام ہیں، انفرادی اکاؤنٹ بیلنس کے نہیں۔ اثاثوں اور کنٹریکٹس کے عرفی نام ایک قابلِ مطالعہ نام کو کسی موجودہ کینونیکل ہدف سے براہِ راست جوڑتے ہیں۔ اثاثوں کے عرفی نام `SetAssetDefinitionAlias` سے سیٹ ہوتے ہیں؛ عرفی نام کے نام والے حصے کا اثاثے کی تعریف کے `name` سے مطابقت رکھنا لازم ہے۔ کنٹریکٹس کے عرفی نام `SetContractAlias` سے سیٹ ہوتے ہیں؛ عرفی نام کے ڈیٹا اسپیس کا کنٹریکٹ ایڈریس میں انکوڈ شدہ ڈیٹا اسپیس سے مطابقت رکھنا لازم ہے۔ دونوں بائنڈنگز میں `lease_expiry_ms` ہو سکتا ہے؛ میعاد ختم ہونے کے بعد 369 گھنٹے کی رعایتی مدت گزرنے پر یہ ریزولو ہونا بند ہو جاتی ہیں اور ورلڈ اسٹیٹ کے انڈیکسز سے صاف کر دی جاتی ہیں۔

ڈومینز کے لیے `DomainAlias` نام کا کوئی الگ آبجیکٹ نہیں۔ ڈومین آئیڈینٹیفائر پہلے ہی ڈیٹا اسپیس سمیت مکمل نام ہوتا ہے، جیسے `payments.universal`۔ SNS نیم اسپیس `domain` میں ڈومین ناموں کی لیز کی ملکیت اور نیم اسپیس `dataspace` میں ڈیٹا اسپیس کے عرفی ناموں کی لیز کی ملکیت کا ریکارڈ رکھتا ہے۔ مخصوص کردہ ڈیٹا اسپیس عرفی نام `universal` کا ہمیشہ متعین رہنا لازم ہے۔

## متعلقہ دستاویزات {#related-docs}

| موضوع | کہاں دیکھیں |
| -------------------------------------- | ------------------------------------------- |
| ڈومینز | [ڈومینز](/ur/blockchain/domains.md) |
| اکاؤنٹس | [اکاؤنٹس](/ur/blockchain/accounts.md) |
| اثاثے | [اثاثے](/ur/blockchain/assets.md) |
|NFT | [NFT](/ur/blockchain/nfts.md) |
| حقیقی دنیا کے اثاثے | [حقیقی دنیا کے اثاثے](/ur/blockchain/rwas.md) |
| میٹا ڈیٹا | [میٹا ڈیٹا](/ur/blockchain/metadata.md) |
| رجسٹریشن اور منتقلی کی انسٹرکشنز | [انسٹرکشنز](/ur/blockchain/instructions.md) |
| رن ٹائم کی اجازتیں | [اجازتیں](/ur/blockchain/permissions.md) |
| نام رکھنے کے اصول | [نام رکھنے کے اصول](/ur/reference/naming.md) |
