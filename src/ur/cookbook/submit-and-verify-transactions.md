---
translation_locale: ur
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# ٹرانزیکشنز جمع کرائیں اور ان کی تصدیق کریں {#submit-and-verify-transactions}

## نتیجہ {#outcome}

Taira ٹرانزیکشن کی پیشگی جانچ کریں، فیس کا عین تخمینہ قبول کریں، اس پر دستخط کر کے اسے جمع کرائیں، Applied حتمیت کا انتظار کریں، اور کمٹ شدہ ٹرانزیکشن کی ہیش سے تصدیق کریں۔

<FlowScene name="feeQuote">

1. کلائنٹ بغیر دستخط کی ٹرانزیکشن Torii کو بھیجتا ہے اور فیس کا تخمینہ مانگتا ہے۔
2. Torii عین فیس واپس کرتا ہے۔
3. کلائنٹ تخمینہ ٹرانزیکشن میں شامل کر کے اس پر دستخط کرتا ہے۔
4. کلائنٹ دستخط شدہ ٹرانزیکشن ایک بار جمع کراتا ہے۔
5. ویلیڈیٹرز اسے ایک بلاک میں کمٹ کرتے ہیں۔
6. کلائنٹ اس وقت تک اسٹیٹس پوچھتا رہتا ہے جب تک وہ `Applied` نہ ہو جائے۔

</FlowScene>

## پیشگی ضروریات {#prerequisites}

- رقم والے اکاؤنٹ کی `taira.client.toml` اور `TAIRA_ACCOUNT_ID`، جو [Taira سے جڑیں](./connect-to-taira.md) سے حاصل ہوتے ہیں۔
- موجودہ `iroha` CLI اور `jq`۔
- Taira کا ایک عارضی دستخط کنندہ۔ اس کی کلید یا یہ تحریری کمانڈز Minamoto پر دوبارہ استعمال نہ کریں۔

## مراحل {#steps}

### 1. اینڈ پوائنٹ، مجاز اکاؤنٹ اور فیس کا بیلنس پہلے سے جانچیں {#_1-preflight-the-endpoint-authority-and-fee-balance}

پہلے قطار کا اسنیپ شاٹ پڑھیں، پھر ثابت کریں کہ مجاز اکاؤنٹ کا فیس بیلنس نظر آتا ہے۔

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

اگر اکاؤنٹ یا فیس کا بیلنس موجود نہ ہو تو رک جائیں۔ جب مجاز اکاؤنٹ فیس ادا نہ کر سکے تو درست انسٹرکشن بھی فیس کی قبولیت سے نہیں گزر سکتی۔

### 2. تخمینہ لیں، دستخط کریں اور ایک بار جمع کرائیں {#_2-quote-sign-and-submit-once}

CLI فیس کے تخمینے کے لیے عین غیر دستخط شدہ پے لوڈ بھیجتا ہے، ادائیگی کا قبول شدہ انٹینٹ ٹرانزیکشن میں منسلک کرتا ہے، دستخط کرتا ہے اور جمع کراتا ہے۔ JSON موڈ ٹرانزیکشن کا ہیش، دستخط شدہ ٹرانزیکشن اور قبول شدہ تخمینہ ایک ساتھ واپس کرتا ہے۔

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

اس عملی مثال میں `--no-wait` استعمال نہ کریں۔ کمانڈ کامیابی کی رسید لکھنے سے پہلے تصدیق کا انتظار کرتی ہے۔

### 3. پائپ لائن کی آخری حالت کا انتظار کریں {#_3-wait-for-terminal-pipeline-state}

HTTP سے قبولیت یا قطار میں داخلے کو کامیابی سمجھنے کے بجائے اسٹیٹس کا ٹائپ شدہ معاون فنکشن استعمال کریں۔ `--wait` کے ساتھ کمانڈ پورے نیٹ ورک سے پوچھتی ہے اور صرف اس وقت کامیاب ہوتی ہے جب ٹرانزیکشن Applied ہو۔

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` اور `Expired` اختتامی ناکامیاں ہیں، ایسی کامیاب حالتیں نہیں جن پر دوبارہ کوشش کی جا سکے۔ ٹرانزیکشن کو بدلنے یا دوبارہ بنانے سے پہلے ان کی وجہ درج کریں۔

### 4. محفوظ شدہ ٹرانزیکشن پڑھیں {#_4-read-the-stored-transaction}

پائپ لائن کا اسٹیٹس بتاتا ہے کہ پروسیسنگ مکمل ہوئی یا نہیں۔ ٹرانزیکشن کی کوئری تصدیق کرتی ہے کہ قبول شدہ ٹرانزیکشن اسی ہیش کے تحت محفوظ ہے۔

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

ایکسپلورر اسی ٹرانزیکشن کا دوسرا، صرف پڑھنے والا منظر ہے۔ یہ ہیش کو بڑے حروف میں چیک سم کے ساتھ لکھتا ہے، یعنی `hash:<HEX>#<CHECKSUM>` کی شکل میں۔

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

اپنی انسٹرکشنز بھیجنے کے لیے ان کی JSON ارے کو پائپ کے ذریعے `tx stdin` میں دیں۔ `--emit-instructions` شامل کرنے پر CLI کی کوئی بھی تحریری کمانڈ اپنی انسٹرکشنز جمع کرانے کے بجائے دکھاتی ہے، اور `--stdin-instructions` پائپ سے آنے والی انسٹرکشنز کو کمانڈ کی اپنی انسٹرکشنز سے پہلے رکھتا ہے۔ یہ دو انسٹرکشنز ایک ہی اٹامک ٹرانزیکشن میں بھیجتا ہے:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

حالت بدلنے والی انسٹرکشن کے بعد آخر میں اس آبجیکٹ کی کوئری کریں جسے بدلا گیا تھا۔ [میٹا ڈیٹا](./metadata.md)، [فنجیبل اثاثے](./fungible-assets.md) اور [NFT](./nfts.md) کی عملی مثالوں میں بعد کی حالت کی یہ ریڈز شامل ہیں۔

## تصدیق کریں {#verify}

چیک کریں کہ تینوں ریکارڈ ایک ہی ہیش پر متفق ہیں اور ایکسپلورر `Rejected` کے بجائے `Committed` رپورٹ کرتا ہے:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

جمع کرانے کی رسید اور حتمی اسٹیٹس کو ٹیسٹ کے شواہد کے طور پر رکھیں۔ ان میں ٹرانزیکشن کا عوامی مواد ہوتا ہے، دستخطی کلید نہیں۔

## مسائل کا حل {#troubleshooting}

- HTTP `202` یا قطار میں ہونے کا اسٹیٹس صرف قبولیت ثابت کرتا ہے۔ ٹائپ شدہ اسٹیٹس اس وقت تک پوچھتے رہیں جب تک وہ Applied، Rejected یا Expired نہ ہو جائے یا مقررہ ٹائم آؤٹ نہ آ جائے۔
- اگر ہیش واپس آنے کے بعد جمع کرانے کا ٹائم آؤٹ ہو جائے تو دوسری ٹرانزیکشن بنانے سے پہلے اسی ہیش کی کوئری کریں۔ بغیر جانچے دوبارہ جمع کرانے سے نئے تخمینے اور نئے دستخط والا پے لوڈ بنتا ہے۔
- جو ادائیگی دو بار نہیں بھیجی جانی چاہیے، اس پر `tx prepare --journal <DIR> < instructions.json` سے دستخط کریں، پھر اسے `tx submit --journal <DIR>` سے بھیجیں۔ رکاوٹ کے بعد `tx resume` اسی دستخط شدہ ٹرانزیکشن کو آگے بڑھاتا ہے اور نئی ٹرانزیکشن کبھی نہیں بھیجتا۔
- فیس کا تخمینہ دستخط سے پہلے رد ہو سکتا ہے۔ `--fee-payer authority`، مجاز اکاؤنٹ کا XOR بیلنس، اور نیٹ ورک آئی ڈی جانچیں۔
- `Rejected` عموماً انسٹرکشن کی توثیق، اجازتوں، فیس یا پرانی حالت کا مسئلہ ظاہر کرتا ہے۔ یہ ناکام عمل درآمد کا کمٹ شدہ ثبوت ہے اور اسے ترسیل کی دوبارہ کوشش کے طور پر دوبارہ درجہ بند نہیں کرنا چاہیے۔
- Applied کے فوراً بعد ایکسپلورر کے `404` کا مطلب یہ ہو سکتا ہے کہ آپ جس نوڈ تک پہنچے وہ ایک بلاک پیچھے ہے۔ دوبارہ پڑھنے کی کوشش کریں؛ ٹرانزیکشن دوبارہ جمع نہ کرائیں۔
- اگر خصوصی اختیار والی انسٹرکشن تیار کردہ مقامی نیٹ ورک پر کام کرے مگر Taira اسے رد کر دے تو Taira کی عین اجازت یا گورننس کے تحت نیم اسپیس کی تفویض حاصل کریں۔ مقامی نتیجے سے عوامی نیٹ ورک پر اختیار نہیں ملتا۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر ٹرانزیکشن جمع کرانے اور فیس کے تخمینے کی امپلیمنٹیشن](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [پن شدہ کمٹ پر ٹرانزیکشن کی توثیق کی امپلیمنٹیشن اور ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [ٹرانزیکشنز](/ur/blockchain/transactions.md)
- [CLI رہنما](/ur/get-started/operate-iroha-via-cli.md)
- [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md)
