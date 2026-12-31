---
translation_locale: ur
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# میٹا ڈیٹا {#metadata}

## نتیجہ {#outcome}

Taira پر میٹا ڈیٹا پڑھیں، فیس کی واضح ادائیگی والی ٹرانزیکشن سے اکاؤنٹ کے میٹا ڈیٹا کی ایک قدر سیٹ کر کے اس کی تصدیق کریں، اور پھر وہ قدر ہٹا دیں۔ میٹا ڈیٹا JSON قدروں کا ایک چھوٹا میپ ہے جو اکاؤنٹ، ڈومین، اثاثے کی تعریف، NFT یا ٹرگر پر محفوظ ہوتا ہے۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، Python 3.11 یا بعد کا ورژن، اور موجودہ `iroha` CLI۔
- [Taira سے جڑیں](./connect-to-taira.md) سے حاصل کردہ `taira.client.toml`، جس کے اکاؤنٹ میں رقم ہو۔
- ہدف اکاؤنٹ کے میٹا ڈیٹا پر اختیار۔ یہ مثال خود کنفیگر کیے گئے مجاز اکاؤنٹ کو ہدف بناتی ہے؛ کسی دوسرے اکاؤنٹ کے لیے عین اجازت درکار ہے۔

## مراحل {#steps}

### 1. دستخط کنندہ کے بغیر میٹا ڈیٹا پڑھیں {#_1-read-metadata-without-a-signer}

میٹا ڈیٹا `Name` سے JSON کا جانچا ہوا میپ ہے۔ خالی میپس اور فلٹر کے بعد خالی آؤٹ پٹ درست نتائج ہیں۔

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

میٹا ڈیٹا چھوٹے وضاحتی یا انڈیکسنگ فیلڈز کے لیے استعمال کریں۔ بڑے پے لوڈز لیجر سے باہر رکھیں اور ان کے بجائے ڈائجسٹ، URI یا SoraFS کا حوالہ محفوظ کریں۔

### 2. ہدف اکاؤنٹ اخذ کریں {#_2-derive-the-target-account}

Taira کنفیگریشن سے صرف عوامی کلید پڑھیں اور اسے ڈومین کے بغیر کینونیکل I105 شکل میں بدلیں۔

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. ایک JSON قدر سیٹ کریں {#_3-set-one-json-value}

معیاری ان پٹ سے پڑھا گیا JSON اکاؤنٹ کی `cookbook_profile` قدر بن جاتا ہے۔ اسے [کینونیکل JSON](/ur/blockchain/metadata.md#json-input-for-the-cli) ہونا چاہیے: ترتیب شدہ کلیدیں، کوئی خالی جگہ نہیں، اور آخر میں نئی سطر نہیں۔ گلوبل آپشن `--metadata <PATH>` مختلف ہے: یہ میپ کو خود ٹرانزیکشن کے ساتھ منسلک کرتا ہے، اکاؤنٹ کے ساتھ نہیں۔

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI دستخط سے پہلے Taira کے فیس اثاثے میں عین فیس کی کوٹیشن دیتا ہے، پھر جمع کراتا ہے اور واپس آنے سے پہلے Applied حتمیت کا انتظار کرتا ہے۔

::: warning اجازت کی حد

نیٹ ورک کا ایگزیکیوٹر طے کرتا ہے کہ ہر آبجیکٹ کو کون بدل سکتا ہے۔ کسی دوسرے اکاؤنٹ کو اپ ڈیٹ کرنے کے لیے عموماً `CanModifyAccountMetadata` درکار ہوتی ہے؛ ڈومینز، اثاثوں کی تعریفوں، NFT اور ٹرگرز کے لیے میٹا ڈیٹا کی اپنی اپنی اجازتیں ہیں۔ مقامی طور پر مشق کرنے کے لیے یہی کمانڈز `./localnet/client.toml` اور اس اکاؤنٹ کی کینونیکل I105 آئی ڈی کے ساتھ چلائیں۔

:::

### 4. کلید ہٹائیں {#_4-remove-the-key}

پہلے کمٹ شدہ قدر پڑھیں، پھر اسے ہٹانے کی الگ ٹرانزیکشن جمع کرائیں۔

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python ایپلیکیشنز کے لیے متعلقہ ٹائپ شدہ بلڈرز `Instruction.set_account_key_value` اور `Instruction.remove_account_key_value` ہیں؛ انہیں [Python ٹیوٹوریل](/ur/guide/tutorials/python.md#shared-setup) والے انتظار کرنے والے معاون فنکشن سے جمع کرائیں۔

## تصدیق کریں {#verify}

قدر سیٹ کرنے والی ٹرانزیکشن کے بعد `meta get` کو `version: 1` والا آبجیکٹ واپس کرنا چاہیے۔ ہٹانے کے بعد براہِ راست تلاش کو کوئی قدر واپس نہیں کرنی چاہیے:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

اکاؤنٹ کی الگ ریڈ سے پتا چلتا ہے کہ میٹا ڈیٹا کی کلید موجود نہیں یا نیٹ ورک یا اکاؤنٹ کی ناکامی ہوئی ہے۔ پروڈکشن کوڈ کو قدر سیٹ کرنے کے بعد پوری JSON قدر کی بھی تصدیق کرنی چاہیے۔

## مسائل کا حل {#troubleshooting}

- معیاری ان پٹ میں ایک درست JSON قدر ہونی چاہیے۔ اسٹرنگز کے لیے JSON کے اقتباسی نشان ضروری ہیں؛ آبجیکٹس اور ارے کی ساخت درست ہونی چاہیے۔
- میٹا ڈیٹا کی کلیدیں `Name` قدریں ہیں، اور پارسنگ کے بعد ان میں بڑے اور چھوٹے حروف کا فرق اہم ہوتا ہے۔ اسکیما کی ہر تبدیلی کے لیے ورژن والی کلیدیں بنانے کے بجائے کلیدوں کے مستقل نام رکھیں۔
- `--metadata` ٹرانزیکشن کا میٹا ڈیٹا ہے؛ یہ لیجر آبجیکٹ کا میٹا ڈیٹا سیٹ نہیں کرتا۔ اس کے لیے متعلقہ آبجیکٹ کی `meta set` ذیلی کمانڈ استعمال کریں۔
- لکھنے کے فوراً بعد پرانی قدر ملنے کا مطلب یہ ہو سکتا ہے کہ پڑھنے کی درخواست ایسے نوڈ تک پہنچی جو ایک بلاک پیچھے ہے۔ دوبارہ جمع کرانے سے پہلے کوئری دوبارہ آزمائیں۔
- اجازت نہ ہونے کی وجہ سے رد ہونے پر ہدف آبجیکٹ اور اختیار کی حد کا پتا چلتا ہے۔ مقامی طور پر مشق کریں یا عین مطلوبہ ٹوکن کی درخواست کریں؛ رسائی کے کنٹرول سے بچنے کے لیے ایپلیکیشن کا نجی ڈیٹا میٹا ڈیٹا کے عوامی فیلڈ میں نہ رکھیں۔
- نجی کلیدیں، خام ذاتی آئیڈینٹیفائرز، رسائی کے ٹوکنز یا بڑی دستاویزات میٹا ڈیٹا میں کبھی محفوظ نہ کریں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر میٹا ڈیٹا کی کوئری کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [پن شدہ کمٹ پر Python SDK کے ٹرانزیکشن بلڈرز](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [میٹا ڈیٹا](/ur/blockchain/metadata.md)
- [میٹا ڈیٹا اور لیجر اسٹوریج کے اختیارات](/ur/guide/configure/metadata-and-store-assets.md)
- [انسٹرکشنز کا حوالہ](/ur/reference/instructions.md)
- [اجازت کے ٹوکن](/ur/reference/permissions.md)
