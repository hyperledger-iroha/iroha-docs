---
translation_locale: ur
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex+claude-opus-5-5
---

# Taira سے جڑیں {#connect-to-taira}

## نتیجہ {#outcome}

تصدیق کریں کہ Taira تک رسائی ممکن ہے، مقامی کلائنٹ کنفیگریشن سے کینونیکل I105 اکاؤنٹ آئی ڈی اخذ کریں، دستخط کنندہ کے اکاؤنٹ میں ٹیسٹ نیٹ XOR ڈالیں، اور فیس کے تخمینے والی ایک آزمائشی ٹرانزیکشن جمع کرائیں۔ یہ عملی مثال Minamoto پر کبھی کچھ نہیں لکھتی۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، اور [Iroha 3 انسٹال کریں](/ur/get-started/install-iroha.md) والی `iroha` اور `kagami` بائنریز۔
- ایک `taira.client.toml`، جو Taira کی چین، نیٹ ورک آئی ڈی، اینڈ پوائنٹ، اکاؤنٹ پروفائل اور صرف ٹیسٹ نیٹ کے لیے مخصوص کلید سے بنائی گئی ہو۔ [Taira کلائنٹ کنفیگریشن بنائیں](/ur/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) پر عمل کریں، اور فائل اور اس کی کلید کو سورس کنٹرول سے باہر رکھیں۔

## مراحل {#steps}

### 1. نوڈ کے چلنے اور اس کے تیار ہونے میں فرق کریں {#_1-separate-liveness-from-readiness}

`/livez` اور `/readyz` سادہ متن والی جانچیں ہیں، اور `/status` JSON واپس کرتا ہے۔ چلتا ہوا نوڈ جب ابھی اتفاقِ رائے میں حصہ نہ لے سکتا ہو تو `/readyz` سے `503` واپس کرنا معمول کی بات ہے۔

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

صرف اس بات کا فیصلہ کرنے کے لئے `/livez` استعمال کریں کہ آیا عمل جواب دیتا ہے۔ ٹریفک کے داخلے کے لیے `/readyz` کا استعمال کریں۔ اس کا `503` ایک `service_unavailable` خرابی لفافہ ہے جس میں رکاوٹ کی کوئی تفصیلات نہیں ہوتیں، اس لیے اسے بندش سمجھنے سے پہلے نیچے دی گئی تشخیص چلائیں۔

### 2. عوامی تشخیص چلائیں {#_2-run-the-public-diagnostics}

یہ جانچ صرف پڑھتی ہے اور دستخط کنندہ کی کنفیگریشن لوڈ نہیں کرتی:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

جب ڈاکٹر DNS، TLS، چین یا اینڈ پوائنٹ کی حتمی ناکامی بتائے تو تحریری کارروائی کی طرف نہ بڑھیں۔ بھری ہوئی عوامی قطار عارضی ہوتی ہے؛ انتظار کریں اور ایک محدود پالیسی کے ساتھ دوبارہ کوشش کریں۔

### 3. خفیہ کلید دکھائے بغیر Taira اکاؤنٹ آئی ڈی اخذ کریں {#_3-derive-the-taira-account-id-without-printing-a-secret}

کنفیگریشن سے صرف عوامی کلید پڑھیں، پھر اسے Taira کے I105 پروفائل سے انکوڈ کریں۔ اکاؤنٹ آئی ڈی میں ڈومین شامل نہیں ہوتا۔

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

آؤٹ پٹ ڈومین کے بغیر ایک کینونیکل I105 ایڈریس ہے۔ `wallet@payments.universal` جیسے نام عرفی نام ہیں اور اکاؤنٹ کے سخت فیلڈز میں استعمال سے پہلے ان سے اکاؤنٹ آئی ڈی معلوم کرنا ضروری ہے۔

### 4. ٹیسٹ نیٹ XOR حاصل کریں {#_4-claim-testnet-xor}

Taira فیس XOR (`xor#universal`) میں وصول کرتا ہے۔ فاسیٹ کی پالیسی پڑھیں، دستخط شدہ کلیم تیار کریں، اور اسے جمع کرائیں۔ اگر آپ کا اکاؤنٹ موجود نہ ہو تو فاسیٹ اسے بناتا ہے اور کلیم کی فیس بھی ادا کرتا ہے۔

فوسیٹ پالیسی موجودہ فیس اثاثہ تعریف کا نام بتاتی ہے۔ کسی دوسرے نیٹ ورک یا پرانے رن سے ID کاپی کرنے کے بجائے اس کا Base58 ID رکھیں۔ پالیسی غیر دستخط شدہ دریافتی ڈیٹا ہے، اس لیے آٹومیشن کو ہر جواب پر بھروسہ کرنے کے بجائے متوقع جاری کنندہ، اثاثہ تعریف اور مقدار کو مقرر کرنا چاہیے۔

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` فاسیٹ کی پروف آف ورک پہیلی حل کرتا ہے اور دستخط شدہ کلیم ایک نئی ڈائریکٹری میں محفوظ کرتا ہے۔ `submit` اسے بھیجتا ہے اور نتیجے کا انتظار کرتا ہے۔ پھر بیلنس پڑھیں:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` اور اس کے بعد `musubi wallet fund` یہی کام دو کمانڈز میں کرتے ہیں، ایسی کلید کے ساتھ جس کا انتظام Musubi کرتا ہے۔

## تصدیق کریں {#verify}

ایک لاگ انسٹرکشن جمع کرائیں، JSON رسید محفوظ رکھیں، اور Applied حتمیت کا انتظار کریں۔ `--fee-payer authority` کا واضح انتخاب اس مواد کا حصہ ہے جس پر آپ دستخط کرتے ہیں، اور CLI دستخط سے پہلے فیس کا عین تخمینہ حاصل کرتا ہے۔ `--no-wait` نہ دینے سے جمع کرانے والی کمانڈ تصدیق کا انتظار کرتی ہے؛ اسٹیٹس کو واضح طور پر پڑھنے سے پائپ لائن کی حتمی حالت ثابت ہوتی ہے۔

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

آخری کمانڈ صرف اس وقت کامیاب ہوتی ہے جب ٹرانزیکشن اختتامی حالت `Applied` تک پہنچ جائے۔ ہیش کو ٹیسٹ کے شواہد میں رکھیں؛ نجی کلید یا مکمل کلائنٹ کنفیگریشن اس کے ساتھ کبھی محفوظ نہ کریں۔

## مسائل کا حل {#troubleshooting}

- `/livez`، `/health` اور `/readyz` صرف JSON مانگنے پر `406` واپس کرتے ہیں کیونکہ وہ `text/plain` میں جواب دیتے ہیں۔ اوپر دکھائے گئے `Accept` ہیڈرز بھیجیں۔
- ممکن ہے کہ `/readyz` جواب میں `503` دے جبکہ `/livez` اور `/status` کام کر رہے ہوں۔ نوڈ کا انتظار کریں؛ کلیدیں دوبارہ بنانے سے اس کی تیاری نہیں بدلے گی۔
- `submit` کے دوران فوسیٹ کا `502` یا ٹائم آؤٹ دعوے کا نتیجہ نامعلوم چھوڑ دیتا ہے: ایک اور دعویٰ تیار کرنے کے بجائے اسی ترتیب اور جرنل کے ساتھ `taira account faucet resume` چلائیں۔ کام کے ثبوت کا پرانا اینکر `prepare` کو ناکام کر دیتا ہے؛ نئی جرنل ڈائریکٹری میں دوبارہ تیار کریں۔
- نیٹ ورک آئی ڈی کی خرابی کا مطلب ہے کہ Taira ری سیٹ ہوا ہے یا کنفیگریشن کسی اور نیٹ ورک کی ہے۔ `network_id` کا موازنہ آپریٹر کی شائع کردہ قدر سے کریں۔
- I105 پریفکس کی خرابی کا مطلب ہے کہ عوامی کلید غلط پروفائل کے ساتھ انکوڈ ہوئی تھی۔ `iroha tools address convert --profile taira` دوبارہ چلائیں۔
- فیس کوٹیشن کے مسترد ہونے کا مطلب عام طور پر یہ ہوتا ہے کہ اتھارٹی کو فنڈ نہیں دیا گیا یا ترتیب شدہ `network_id` Taira کا نہیں ہے۔ غائب `--fee-payer`، یا `--metadata` میں `gas_asset_id` جیسی فیس کلید، کوٹیشن سے پہلے ہی مقامی طور پر ناکام ہو جاتی ہے۔
- اس آزمائش کی کامیابی کے بعد بھی رجسٹریشن، اجرا یا نیم اسپیس کا انتظام رد ہو سکتا ہے۔ ان آپریشنز کے لیے رن ٹائم کی الگ اجازتیں درکار ہیں؛ جب Taira پر رسائی نہ ملی ہو تو انہیں تیار کردہ مقامی نیٹ ورک پر آزمائیں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- مقررہ commit پر [Taira CLI تشخیص اور کینری ماخذ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) اور [فوسیٹ کمانڈز](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
- [پن شدہ کمٹ پر فیس کے واضح انتخاب اور CLI سے جمع کرانے کا سورس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira کے اکاؤنٹ اور فاسیٹ کی رہنما](/ur/get-started/sora-nexus-dataspaces.md)
- [کلائنٹ کنفیگریشن](/ur/guide/configure/client-configuration.md)
- [ٹرانزیکشنز](/ur/blockchain/transactions.md)
