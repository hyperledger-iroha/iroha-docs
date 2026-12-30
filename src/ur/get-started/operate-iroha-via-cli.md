---
translation_locale: ur
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# CLI سے Iroha 3 چلائیں {#operate-iroha-3-via-cli}

`iroha` بائنری Iroha 3 کا کمانڈ لائن کلائنٹ ہے۔ اسے لیجر کی حالت کی کوئری کرنے، ٹرانزیکشنز جمع کرانے، اور آپریٹر اینڈ پوائنٹس کا معائنہ کرنے کے لیے استعمال کریں۔

## 1. پیشگی ضروریات {#_1-prerequisites}

پہلے مقامی نیٹ ورک شروع کریں:

- [Iroha 3 شروع کریں](./launch-iroha.md)

نیچے کی مثالیں فرض کرتی ہیں کہ `iroha` آپ کے `PATH` پر ہے، اور وہ [Iroha 3 شروع کریں](./launch-iroha.md) میں بنائے گئے مقامی نیٹ ورک کی تیار کردہ کلائنٹ کنفیگریشن استعمال کرتی ہیں:

```bash
./localnet/client.toml
```

## 2. CLI کا بنیادی سیٹ اپ {#_2-basic-cli-setup}

اعلیٰ سطح کی مدد دیکھیں:

```bash
iroha --help
```

ہر گروپ اور کمانڈ کی اپنی مدد موجود ہے، مثلاً `iroha ledger asset --help`۔ CLI ان اعلیٰ سطحی کمانڈ گروپس میں منظم ہے:

| گروپ | کس کام کے لیے |
| --- | --- |
| `account` | اکاؤنٹس، ان کا میٹا ڈیٹا، کردار، اجازتیں اور تاریخچہ |
| `ledger` | ڈومینز، اثاثے، NFT، کردار، پیرامیٹرز، ملٹی سگ اکاؤنٹس، بلاکس اور ایونٹس |
| `tx` | ٹرانزیکشن کا اسٹیٹس، بیچز، اور ٹرانزیکشن کے معاون ٹولز |
| `explorer` | فلٹرز اور صفحہ بندی کے ساتھ ایکسپلورر فیڈز |
| `trigger` | ٹرگرز رجسٹر کرنا، ان کا معائنہ کرنا اور انہیں چلانا |
| `contract` | کنٹریکٹ کوڈ، عرفی نام، کالز، ویو فنکشنز اور مقامی ڈیبگنگ |
| `app` | ایپ API کے معاون ٹولز، جیسے عرفی نام کا سیٹ اپ اور گورننس |
| `dataspace` | ڈیٹا اسپیس کی تعریف کا منصوبہ بنانا، اسے لاگو کرنا اور جانچنا |
| `ops` | آپریٹر کے لیے تشخیص |
| `taira` | Taira ٹیسٹ نیٹ: تشخیص، فاسیٹ اور آن بورڈنگ |
| `tools` | ایڈریس کی تبدیلی، کلیدوں کے معاون ٹولز، اور ڈیولپرز کے دیگر ٹولز |
| `offline`، `soracloud`، `sccp` | آف لائن انکوڈرز اور رپورٹس، SoraCloud ایپ سروسز، اور SORA کی کراس چین منتقلیاں اور ثبوت |

گلوبل آپشنز گروپ کے نام سے پہلے آتے ہیں:

| آپشن | اثر |
| --- | --- |
| `--config <PATH>` | کلائنٹ کنفیگریشن منتخب کرتا ہے |
| `--fee-payer authority` | دستخط کرنے والا اکاؤنٹ ٹرانزیکشن فیس ادا کرتا ہے؛ ہر جمع کرائی گئی ٹرانزیکشن کے لیے فیس ادا کنندہ واضح طور پر بتانا لازم ہے |
| `--output-format text` یا `json` | آؤٹ پٹ فارمیٹ منتخب کرتا ہے؛ ٹرمینل میں ڈیفالٹ ٹیکسٹ ہے اور پائپ میں JSON |
| `--machine` | سخت آٹومیشن موڈ: JSON آؤٹ پٹ، اور کنفیگریشن کا کوئی متبادل نہیں |

اگر آپ چاہتے ہیں کہ فیس اسپانسر ادا کرے تو `--fee-payer sponsor` کو اسپانسر کے `--fee-program` اور `--fee-program-revision` کے ساتھ استعمال کریں۔

## 3. عوامی Taira ٹیسٹ نیٹ آزمائیں {#_3-try-the-public-taira-testnet}

مقامی پیئر چلانے یا دستخط کنندہ بنانے سے پہلے آپ Taira پر صرف پڑھنے والی جانچ آزما سکتے ہیں۔ یہ کمانڈز Torii کے عوامی JSON روٹس استعمال کرتی ہیں اور ٹیسٹ نیٹ XOR خرچ نہیں کرتیں۔

Taira کا اسٹیٹس جانچیں:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

ان ڈومینز کی فہرست دیکھیں جو غیر مصدقہ قاری کو نظر آتے ہیں:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

اثاثوں کی چند تعریفیں اور ان کی موجودہ کل رسد دیکھیں:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

اگر آپ کے پاس موجودہ `iroha` بائنری ہے تو Taira کا تشخیصی معاون ٹول چلائیں:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` صرف اس وقت بنائیں جب آپ دستخط شدہ کمانڈز آزمانے کے لیے تیار ہوں۔ کنفیگریشن کے لیے [SORA Nexus ڈیٹا اسپیسز سے جڑیں](/ur/get-started/sora-nexus-dataspaces.md) اور فاسیٹ کے لیے [Taira پر ٹیسٹ نیٹ XOR حاصل کریں](/ur/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) دیکھیں۔ جب تک فاسیٹ اکاؤنٹ میں رقم نہ ڈال دے، Taira پر لکھنے والی کمانڈز نہ چلائیں۔

بیلنس نظر آنے کے بعد ایک چھوٹی ٹرانزیکشن بھیجیں:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. لیجر کی بنیادی کمانڈز {#_4-basic-ledger-commands}

تمام ڈومینز کی فہرست دیکھیں:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

فہرست دکھانے والی کمانڈز کے آپشنز مشترک ہیں: `--filter`، `--sort`، `--select`، `--limit` اور `--cursor`۔ مثال کے طور پر، اثاثوں کی تعریفیں صرف دو فیلڈز کے ساتھ دکھائیں:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

کلائنٹ اکاؤنٹ کا XOR بیلنس پڑھیں:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

ایک سادہ ping ٹرانزیکشن بھیجیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ٹرانزیکشن جمع کرانے والی کمانڈ فیس کا تخمینہ لیتی ہے، دستخط کرتی ہے، جمع کراتی ہے، اور ٹرانزیکشن کے لاگو ہونے تک انتظار کرتی ہے۔ رسید میں اس کا `hash` ہوتا ہے۔ ٹرانزیکشن کو دوبارہ دیکھنے کے لیے اسے استعمال کریں:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

کوئی حالیہ بلاک پڑھیں یا بلاک ایونٹس کو سبسکرائب کریں:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` ہر ایونٹ کو Base64 میں انکوڈ شدہ Norito کی صورت میں دکھاتا ہے۔ ایونٹس کو JSON میں پڑھنے کے لیے [ایونٹ اسٹریم روٹ](/ur/cookbook/stream-events.md) استعمال کریں۔

### ڈومین بنائیں {#create-a-domain}

ڈومین ایک لیز پر لیا گیا نام ہے، اس لیے `ledger domain` میں کوئی `register` کمانڈ نہیں۔ Musubi والیٹ ایک سال کے کرائے کا تخمینہ لیتا ہے، اسے ادا کرتا ہے، اور ڈومین کو آپ کے اکاؤنٹ کے نام رجسٹر کرتا ہے:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` دستخط کنندہ کو `local` نام سے Musubi کے نجی والیٹ اسٹور میں کاپی کرتا ہے۔ `--wallet` کے بغیر دونوں کمانڈز `default` نامی والیٹ استعمال کرتی ہیں۔

`iroha` کلائنٹ یہی کام ایک JSON انٹینٹ سے بھی کر سکتا ہے جس کا آپ پہلے جائزہ لیتے ہیں۔ [SNS رجسٹرار API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) انٹینٹ کی وضاحت کرتا ہے۔ منصوبے کو ایک منٹ کے اندر لاگو کریں، ورنہ اسے دوبارہ بنائیں:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

انٹینٹ میں ڈیٹا اسپیس آئی ڈی، کینونیکل مالک اکاؤنٹ، لیز کی مدت، اور موجودہ تخمینے کا گارڈ پن ہوتے ہیں۔ کسی دوسرے نیٹ ورک سے گارڈ کی قدریں ہاتھ سے کاپی نہ کریں۔

## 5. آپریٹر کمانڈز {#_5-operator-commands}

اتفاقِ رائے کی آپریٹر کمانڈز کے لیے ایسی کلید درکار ہے جسے ویلیڈیٹرز قبول کرتے ہوں۔ اسے `client.toml` سے باہر رکھیں اور صرف مالک کے لیے قابلِ رسائی فائل واضح طور پر دیں۔ پاتھ مطلق ہونا چاہیے۔ تیار کردہ مقامی نیٹ ورک میں ایسی کلید شامل ہوتی ہے:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

قطار، پائپ لائن، انتخاب اور لین کی غیر مستند تشخیص:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

اتفاقِ رائے کی لینز اور ہر لین میں اس نوڈ کی حالت:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

ویلیڈیٹر کی بدعملی کے ریکارڈ شدہ شواہد:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

بعض آپریٹر کمانڈز، جیسے `ops sumeragi params`، کے لیے ایسا نوڈ بھی درکار ہے جس کا [ٹیلی میٹری پروفائل](/ur/reference/torii-endpoints.md#telemetry-profiles) `developer` یا `full` ہو۔ تیار کردہ مقامی نیٹ ورک `extended` استعمال کرتا ہے۔ آپریٹر کلید کے بغیر آن چین پیرامیٹرز پڑھنے کے لیے یہ استعمال کریں:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. آگے کہاں جائیں {#_6-where-to-go-next}

- [عملی مثالیں](/ur/cookbook/)
- [SDK ٹیوٹوریلز](/ur/guide/tutorials/)
- [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md)
- [Iroha بائنریز کے ساتھ کام کرنا](/ur/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

کمانڈز کا مکمل حوالہ ایک Markdown فائل میں لکھنے کے لیے یہ چلائیں:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
