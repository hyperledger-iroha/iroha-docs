---
translation_locale: ur
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# فنجیبل اثاثے {#fungible-assets}

## نتیجہ {#outcome}

اپنا ٹوکن بنائیں۔ Taira پر موجود اثاثوں کی تعریفیں دیکھیں، پھر تیار کردہ مقامی نیٹ ورک پر ایک اثاثہ رجسٹر، جاری، منتقل اور تلف کریں، اور بیلنس جانچیں۔ یہ عملی مثال اثاثوں کی تعریفوں کی بغیر پریفکس کینونیکل Base58 آئی ڈیز، ڈومین سمیت عرفی نام، ڈومین کے بغیر I105 اکاؤنٹ آئی ڈیز، اور فیس کی واضح ادائیگی استعمال کرتی ہے۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، Node.js 24، اور موجودہ `iroha`، `kagami` اور `musubi` بائنریز۔
- Taira تک صرف پڑھنے کی رسائی۔
- تحریری مراحل کے لیے [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، `./localnet/client.toml` سمیت، اور `http://127.0.0.1:8080` پر Torii۔

## مراحل {#steps}

### 1. دستخط کنندہ کے بغیر Taira کی تعریفوں کا جائزہ لیں {#_1-inspect-taira-definitions-without-a-signer}

اثاثہ تعریفوں میں ایک غیر شفاف Base58 ID، ڈسپلے نام، منٹ کی اہلیت کی پالیسی، عددی پیمانہ، اختیاری عرفی نام، مالک، اختیاری مالک ڈومین یا ڈیٹا اسپیس، بیلنس پالیسی اور مجموعی مقدار شامل ہوتی ہے۔ کنکریٹ بیلنس میں اس کا ہولڈر اکاؤنٹ اور اختیاری ڈیٹا اسپیس کا دائرہ کار بھی شامل ہوتا ہے۔

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript والی شکل `node taira-assets.mjs` سے چلائیں۔ عوامی اثاثہ آئی ڈیز سادہ Base58 قدریں ہوتی ہیں؛ `cookbook_credit#docs.universal` جیسی پڑھنے میں آسان قدر ایک عرفی نام ہے جو ان میں سے کسی ایک آئی ڈی کی طرف اشارہ کرتا ہے۔

### 2. مقامی مجاز اکاؤنٹ اور منزل تیار کریں {#_2-prepare-the-local-authority-and-destination}

ہر اثاثے کی تعریف ایک ایسے ڈومین سے تعلق رکھتی ہے جس کا مالک اس کا بنانے والا ہو۔ مقامی کلائنٹ اکاؤنٹ کے لیے ایک ڈومین حاصل کریں:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

کلائنٹ کی اکاؤنٹ آئی ڈی اس کی عوامی کلید سے اخذ کریں، پھر ایک دوسرا اکاؤنٹ بنائیں جو اثاثہ وصول کرے گا۔ کوئی نجی کلید اسکرین پر نہیں دکھائی جاتی۔

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

اگر آپ اس نیٹ ورک پر پہلے ہی کوئی اور عملی مثال چلا چکے ہیں تو `musubi`، `kagami` اور `account register` کی کمانڈز چھوڑ دیں اور صرف متغیرات سیٹ کریں۔

### 3. عددی تعریف رجسٹر کریں {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` جیسا عرفی نام لوگوں کو Base58 آئی ڈی کے بجائے پڑھنے میں آسان نام استعمال کرنے دیتا ہے۔ ڈومین کا مالک خود کو اس ڈومین میں اثاثوں کے عرفی ناموں کا انتظام کرنے کی اجازت دے سکتا ہے:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload` کو صرف خالی جگہوں کے بغیر [کینونیکل JSON](/ur/blockchain/metadata.md#json-input-for-the-cli) کی شکل میں قبول کرتا ہے۔

تعریف رجسٹر کریں۔ اسکیل `2` اعشاریے کے بعد دو ہندسوں کی اجازت دیتا ہے؛ `--mint-once` نہ دینے سے ڈیفالٹ `Infinitely` پالیسی برقرار رہتی ہے۔

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

یہ آئی ڈی نجی نیٹ ورک کے لیے ایک مثال ہے۔ Taira پر تعریف کو اپنی الگ آئی ڈی اور ایسا ڈومین درکار ہے جو آپ کے اکاؤنٹ نے وہاں لیز پر لیا ہو۔ Rust میں `AssetDefinitionId::derive_from_components(domain, name)` آپ کے ڈومین اور اثاثے کے نام سے درست آئی ڈی اخذ کرتا ہے۔

### 4. جاری کریں، منتقل کریں اور تلف کریں {#_4-mint-transfer-and-burn}

تمام تحریری کمانڈز مجاز اکاؤنٹ کو واضح طور پر فیس ادا کنندہ منتخب کرتی ہیں۔ CLI دستخط سے پہلے عین ٹرانزیکشن کی فیس کا تخمینہ لیتا ہے اور ڈیفالٹ طور پر انتظار کرتا ہے۔

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

تلفی کے بعد ماخذ بیلنس `64.50`، منزل کا بیلنس `25.50` اور کل مقدار `90.00` ہونی چاہیے۔

::: warning اجازت کی حد

Taira پر ہر تحریر کے لئے `--fee-payer authority` کا استعمال کریں؛ CLI دستخط سے پہلے Taira کے فیس اثاثے میں عین فیس کی کوٹیشن دیتا ہے۔ رجسٹریشن کے لیے تعریف کے `--domain` کی ملکیت درکار ہے، اور عرفی نام کے لیے `CanManageAssetDefinitionAlias` بھی چاہیے۔ منٹ کرنے کے لیے تعریف کی ملکیت، یا `CanMintAssetWithDefinition` یا `CanMintAssetToAccount` رکھنا ضروری ہے؛ منتقلی اور جلنے میں ماخذ بیلنس پر اختیار کی ضرورت ہوتی ہے۔ فوسیٹ سے مالی اعانت حاصل کرنے والا اکاؤنٹ خود بخود جاری کرنے والا نہیں ہوتا ہے۔

:::

## تصدیق کریں {#verify}

دونوں مخصوص بیلنس پڑھیں اور پھر تعریف۔ کامیابی کا معیار بعد کی حالت کی یہی کوئریز ہیں؛ جمع کرانے کی رسید اکیلی کافی نہیں۔ آخری کمانڈ ہر حامل کی فہرست دیتی ہے:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

ایپلیکیشن کی جانچوں کو عددی قدروں کا موازنہ فکسڈ پوائنٹ اعشاری اعداد کے طور پر کرنا چاہیے، بائنری فلوٹنگ پوائنٹ قدروں کے طور پر نہیں، اور اکاؤنٹ کے ساتھ ساتھ تعریف کی آئی ڈی کی بھی تصدیق کرنی چاہیے۔

## مسائل کا حل {#troubleshooting}

- جس آئی ڈی میں `#` ہو، وہ عرفی نام یا کسی مخصوص بیلنس کی متنی شکل ہے، اثاثے کی تعریف کی کینونیکل آئی ڈی نہیں۔ `--definition` کے ساتھ سادہ Base58 قدر استعمال کریں، یا `--definition-alias` کے ساتھ منسلک عرفی نام دیں۔
- `Scale` کی خرابیوں کا مطلب ہے کہ کسی مقدار میں اعشاریے کے بعد اس سے زیادہ ہندسے ہیں جتنے تعریف اجازت دیتی ہے۔
- `Mintability` کی وجہ سے رد ہونے کا مطلب ہے کہ `Once`، `Not` یا `Limited(n)` پالیسی کے تحت اجرا کی گنجائش ختم ہو چکی ہے یا اس کی اجازت نہیں۔ تاریخ کو دوبارہ نہ لکھیں؛ وہی پالیسی استعمال کریں جو تعریف کی کوئری واپس کرتی ہے۔
- ڈیفالٹ طور پر، غیر رجسٹر شدہ اکاؤنٹ آئی ڈی کو منتقلی وہ اکاؤنٹ بنا دیتی ہے۔ نیٹ ورک اسے بند کر سکتا ہے، اس لیے مرحلہ 2 پہلے منزل کا اکاؤنٹ رجسٹر کرتا ہے۔
- `Can't register asset definition` کا مطلب ہے کہ دستخط کنندہ `--domain` میں دیے گئے ڈومین کا مالک نہیں۔ `CanManageAssetDefinitionAlias` سے متعلق خرابی کا مطلب ہے کہ عرفی نام کی اجازت نہیں دی گئی۔
- فیس کی وجہ سے رد ہونا انسٹرکشن چلنے سے پہلے ہوتا ہے۔ ادائیگی کنندہ منتخب کریں اور اس کا XOR بیلنس جانچیں۔
- اگر مقررہ مقامی تعریف پچھلے رن سے پہلے ہی موجود ہو تو نیا مقامی نیٹ ورک تیار کر کے شروع کریں یا اس کی موجودہ حالت کے ساتھ آگے بڑھیں۔ Base58 آئی ڈی کی جگہ کبھی غلط ساخت والی بے ترتیب اسٹرنگ استعمال نہ کریں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر اثاثوں کے لائف سائیکل کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [پن شدہ کمٹ پر Rust میں اثاثہ بنانے کی مثالیں](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [اثاثے](/ur/blockchain/assets.md)
- [انسٹرکشنز](/ur/blockchain/instructions.md)
- [اجازت کے ٹوکن](/ur/reference/permissions.md)
- [JavaScript اور TypeScript](/ur/guide/tutorials/javascript.md)
