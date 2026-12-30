---
translation_locale: ur
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# اثاثے {#assets}

Iroha کا اثاثہ ایک عددی بیلنس ہے جو کسی اکاؤنٹ کے پاس ہوتا ہے۔ ہر مخصوص بیلنس کسی `AssetDefinition` کی طرف اشارہ کرتا ہے، اور تعریف بتاتی ہے کہ اس اثاثے کا نام کیسے رکھا جا سکتا ہے، اسے کیسے جاری کیا جا سکتا ہے، کیسے دکھایا جا سکتا ہے اور کیسے تقسیم کیا جا سکتا ہے۔

## اثاثے کی تعریف {#asset-definition}

`AssetDefinition` میں یہ چیزیں ہوتی ہیں:

- `id`: اثاثے کی تعریف کا کینونیکل ایڈریس
- `name`: دکھانے کے لیے پڑھنے میں آسان نام
- `description`: پڑھنے میں آسان اختیاری تفصیل
- `alias`: اختیاری عرفی نام، `<name>#<domain>.<dataspace>` یا `<name>#<dataspace>` کی شکل میں
- `spec`: بیلنس کی عددی درستی اور پابندیاں
- `mintable`: اجرا کی اہلیت کی پالیسی
- `logo`: اختیاری `SoraFS` URI
- `metadata`: کلید اور قدر کے جوڑوں کی صورت میں کوئی بھی میٹا ڈیٹا
- `balance_scope_policy`: آیا بیلنس عالمی ہیں یا کسی ڈیٹا اسپیس تک محدود
- `owning_domain`: وہ ڈومین جس سے تعریف کا تعلق ہے، اگر کوئی ہو
- `owned_by`: وہ اکاؤنٹ جس نے تعریف رجسٹر کی یا جو اس کا مالک ہے
- `total_quantity`: جاری کی گئی کل مقدار
- `confidential_policy`: اثاثے کے شیلڈڈ آپریشنز کی پالیسی

اثاثوں کی تعریفوں کی آئی ڈیز کینونیکل غیر شفاف ایڈریسز ہیں۔ جب کوئی تعریف ڈومین اور نام سے بنائی جائے تو Iroha UX اور کوئریز کے لیے ڈومین/نام کی وہ پروجیکشن محفوظ رکھ سکتا ہے، لیکن کینونیکل متنی شکل تیار کردہ ایڈریس ہی ہے۔

## اثاثے کا بیلنس {#asset-balance}

`Asset` میں یہ چیزیں ہوتی ہیں:

- `id`: ایک `AssetId`، جو اثاثے کی تعریف، بیلنس رکھنے والے اکاؤنٹ، اور بیلنس کے اختیاری دائرے کو یکجا کرتی ہے
- `value`: `Quantity` بیلنس، جو منفی نہیں ہو سکتا

اثاثہ رکھنے والے کا اکاؤنٹ کینونیکل اور ڈومین سے آزاد ہے۔ اثاثے کی تعریف کو ڈیٹا اسپیس سے مکمل طور پر متعین ڈومین، مثلاً `payments.universal`، کے تحت پیش کیا جا سکتا ہے۔

اثاثے کی تعریف کا ابتدائی مالک وہ اکاؤنٹ ہوتا ہے جو اسے رجسٹر کرتا ہے۔ جینیسس بلاک بناتے وقت تعریف کی ملکیت خزانے کو اور ڈومین کی ملکیت ایک امین کو دیں۔ جینیسس کے بعد بھی اجرا کا اختیار خزانے کے پاس رہتا ہے۔ ڈومین کی ملکیت منتقل کرنے سے نہ تو نئے یونٹ بنانے کا حق ملتا ہے اور نہ ہی صارفین کے اکاؤنٹس میں موجود رقوم منتقل ہوتی ہیں۔

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## اجرا کی اہلیت {#mintability}

اثاثوں کی تعریفیں اجرا کی اہلیت کے یہ موڈز سپورٹ کرتی ہیں:

| موڈ | مطلب |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | لچکدار کل رسد۔ اثاثہ بار بار جاری اور تلف کیا جا سکتا ہے۔ |
| `Once` | مقررہ کل رسد والا ٹوکن۔ اسے ایک بار جاری اور پھر تلف کیا جا سکتا ہے۔ |
| `Not` | مقررہ کل رسد والا ٹوکن، جسے تلف کیا جا سکتا ہے مگر دوبارہ جاری نہیں کیا جا سکتا۔ |
| `Limited(n)` | پالیسی مزید محدود تعداد کے آپریشنز میں اثاثے کی نئی اکائیاں جاری کرنے کی اجازت دیتی ہے۔ |

عام لچکدار اثاثوں کے لیے `Infinitely` استعمال کریں، اور مقررہ یا محدود کل رسد والے اثاثوں کے لیے `Once` یا `Limited(n)`۔ `Not` کو ابتدائی پالیسی کے طور پر استعمال نہ کریں، سوائے اس کے کہ اثاثے کی کل رسد پہلے سے قائم ہو۔

## بیلنس کا دائرہ کار {#balance-scope}

`balance_scope_policy` طے کرتی ہے کہ بیلنس کن الگ خانوں میں رکھے جاتے ہیں:

- `Global`: ہر اکاؤنٹ اور اثاثے کی تعریف کے لیے بیلنس کا ایک خانہ
- `DataspaceRestricted`: بیلنس ڈیٹا اسپیس کے سیاق کے مطابق الگ حصوں میں تقسیم ہوتے ہیں

ڈیٹا اسپیس تک محدود بیلنس اس وقت مفید ہیں جب اثاثے کی ایک ہی تعریف متعدد SORA Nexus ڈیٹا اسپیسز میں استعمال ہو لیکن بیلنس الگ رہنے چاہییں۔

## Taira پر آزمائیں {#try-it-on-taira}

صرف پڑھنے والی یہ کالز عوامی Taira ٹیسٹ نیٹ پر اثاثوں کی حقیقی تعریفیں دکھاتی ہیں:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Taira پر XOR فیس کے اثاثے کی موجودہ تعریف تلاش کریں:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

ایسی تعریفیں تلاش کریں جن میں میٹا ڈیٹا موجود ہو:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

تینوں مثالیں صرف پڑھنے کی کارروائیاں ہیں۔ Taira پر اثاثے بنانے، جلانے یا منتقل کرنے کے لیے فوسیٹ سے فنڈ شدہ اکاؤنٹ اور [Taira اور Minamoto کے ساتھ SORA Nexus پر ایپلیکیشن تیار کرنا](/ur/get-started/sora-nexus-dataspaces.md) میں بیان کردہ حفاظتی جانچ والا عمل استعمال کریں۔

Taira پر فیس ادا کرنے والی اثاثے کی مثال کے لیے پہلے [Taira پر ٹیسٹ نیٹ XOR حاصل کریں](/ur/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) میں پیشگی تیاری والے فوسیٹ عمل سے دستخط کنندہ کا اکاؤنٹ فنڈ کریں۔ پھر `ledger asset mint`، `ledger asset burn` اور `ledger asset transfer` کمانڈز میں `--fee-payer authority` دیں؛ CLI دستخط سے پہلے Taira کے فیس والے اثاثے میں درست فیس معلوم کرتا ہے:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## انسٹرکشنز {#instructions}

Iroha کی خصوصی انسٹرکشنز سے اثاثے رجسٹر، جاری، تلف اور منتقل کیے جا سکتے ہیں:

- [`Register` اور `Unregister`](/ur/blockchain/instructions.md#un-register)
- [`Mint` اور `Burn`](/ur/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ur/blockchain/instructions.md#transfer)
- [`SetKeyValue` اور `RemoveKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue)

ڈیفالٹ کے طور پر یہ قواعد لاگو ہوتے ہیں:

| کارروائی | کون کر سکتا ہے | دوسرے اکاؤنٹس کے لیے اجازت کے ٹوکن |
| --- | --- | --- |
| ڈومین میں تعریف رجسٹر کرنا | ڈومین کا مالک | کوئی نہیں |
| جاری کرنا | تعریف کا مالک | `CanMintAssetWithDefinition`، `CanMintAssetToAccount` |
| تلف کرنا | بیلنس رکھنے والا یا تعریف کا مالک | `CanBurnAsset`، `CanBurnAssetWithDefinition` |
| بیلنس منتقل کرنا | بیلنس رکھنے والا | `CanTransferAsset`، `CanTransferAssetWithDefinition` |

تعریف کا مالک اکاؤنٹس پر پابندیاں بھی لگا سکتا ہے: منتقلیاں روک سکتا ہے، کسی مدت میں باہر جانے والی رقم کی حد مقرر کر سکتا ہے، یا بیلنس کی حد مقرر کر سکتا ہے۔ [اثاثوں کی منتقلی کے کنٹرولز](/ur/blockchain/financial-instruments.md#asset-transfer-controls) دیکھیں۔

یہ بھی دیکھیں:

- [CLI رہنما](/ur/get-started/operate-iroha-via-cli.md)
- [Rust ٹیوٹوریل](/ur/guide/tutorials/rust.md)
- [Python ٹیوٹوریل](/ur/guide/tutorials/python.md)
- [JavaScript/TypeScript ٹیوٹوریل](/ur/guide/tutorials/javascript.md)
- [ڈیٹا ماڈل](/ur/blockchain/data-model.md)
- [NFT](/ur/blockchain/nfts.md)
- [اثاثوں کا بلٹ اِن ایسکرو](/ur/blockchain/escrow.md)
- [مالیاتی انسٹرومنٹس](/ur/blockchain/financial-instruments.md)
