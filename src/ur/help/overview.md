---
translation_locale: ur
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# مسائل کا حل {#troubleshooting}

ایک ہی نیٹ ورک کا URL اور کلائنٹ کنفیگریشن استعمال کریں۔ `<…>` میں موجود قدریں بدلیں۔

[کیا میری ادائیگی پہنچ گئی؟](/ur/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3 شروع کریں](/ur/get-started/launch-iroha.md) · [رن بُکس](/ur/guide/best-practices/operations.md#runbooks) · [معاونت حاصل کریں](./index.md#community)

<DiagnosticGuide />

## میری ٹرانزیکشن رک گئی ہے {#transaction-stuck}

اگر ہیش واپس آنے کے بعد جمع کرانے کا ٹائم آؤٹ ہو جائے تو دوسری ٹرانزیکشن بنانے سے پہلے اسی ہیش کی کوئری کریں۔ بغیر جانچے دوبارہ جمع کرانے سے نئے تخمینے اور نئے دستخط والا پے لوڈ بنتا ہے۔

::: details فوری جانچ · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

آخری کمانڈ صرف اس وقت کامیاب ہوتی ہے جب ٹرانزیکشن اختتامی حالت `Applied` تک پہنچ جائے۔ ہیش کو ٹیسٹ کے شواہد میں رکھیں؛ نجی کلید یا مکمل کلائنٹ کنفیگریشن اس کے ساتھ کبھی محفوظ نہ کریں۔

:::

HTTP `202` یا قطار میں ہونے کا اسٹیٹس صرف قبولیت ثابت کرتا ہے۔ ٹائپ شدہ اسٹیٹس اس وقت تک پوچھتے رہیں جب تک وہ Applied، Rejected یا Expired نہ ہو جائے یا مقررہ ٹائم آؤٹ نہ آ جائے۔

[ٹرانزیکشنز جمع کرائیں اور ان کی تصدیق کریں](/ur/cookbook/submit-and-verify-transactions.md#verify)

## ٹرانزیکشنز رد ہو جاتی ہیں {#transaction-rejected}

`Rejected` کا مطلب ہے کہ عمل درآمد ناکام رہا۔ انسٹرکشن، اجازتیں، فیس کی ادائیگی یا وہ حالت جس پر انسٹرکشن کا انحصار ہے، تبدیل کرنے سے پہلے مسترد ہونے کی وجہ پڑھیں۔

::: details فوری جانچ · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

فیس کا تخمینہ دستخط سے پہلے رد ہو سکتا ہے۔ `--fee-payer authority`، مجاز اکاؤنٹ کا XOR بیلنس، اور نیٹ ورک آئی ڈی جانچیں۔

:::

**تصدیق کریں**

بتائی گئی وجہ دور کریں۔ اگر نئی کوشش کی اجازت ہو تو نئے ہیش سے `Applied` کی تصدیق کریں۔

[ٹرانزیکشنز رد ہو جاتی ہیں](./integration-issues.md#transactions-are-rejected)

## میرا بیلنس نہیں بدلا {#balance-unchanged}

نیٹ ورک، وصول کنندہ اور اثاثہ دیکھیں۔ `Applied` کے بعد بیلنس کا متوقع رقم سے موازنہ کریں۔ یہ مثال XOR کا بیلنس پڑھتی ہے۔

::: details فوری جانچ · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied کے فوراً بعد ایکسپلورر کے `404` کا مطلب یہ ہو سکتا ہے کہ آپ جس نوڈ تک پہنچے وہ ایک بلاک پیچھے ہے۔ دوبارہ پڑھنے کی کوشش کریں؛ ٹرانزیکشن دوبارہ جمع نہ کرائیں۔

[کوئریز خالی نتائج دیتی ہیں](./integration-issues.md#queries-return-empty-results)

## SDK رابطہ قائم نہیں کر پا رہا {#sdk-connection}

یہ جانچ ایپ کے میزبان پر کریں۔ URL درست کریں، `Ready` کا انتظار کریں اور SDK سے دوبارہ پڑھیں۔

::: details فوری جانچ · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` صرف یہ طے کرنے کے لیے استعمال کریں کہ پروسیس جواب دے رہا ہے یا نہیں۔ ٹریفک قبول کرنے کا فیصلہ `/readyz` سے کریں۔ یہ `Ready` جواب دیتا ہے، یا `503` ایک `service_unavailable` ایرر کے ساتھ جو وجہ نہیں بتاتا۔ اگر `503` ملے تو `/status` اور پیئر کا لاگ پڑھیں۔

:::

اگر پیئر Docker یا Kubernetes میں چلتا ہے تو ہوسٹ یا سروس کا وہ ایڈریس استعمال کریں جس تک کلائنٹ کا پروسیس پہنچ سکے۔ کنٹینر کے اندر `127.0.0.1` ہوسٹ مشین نہیں ہوتا۔

[کلائنٹ جڑ نہیں پاتا](./integration-issues.md#client-cannot-connect)

## Taira فاسیٹ کی درخواست ناکام ہو گئی {#faucet-failed}

فاسیٹ سے `account_faucet_disabled` کوڈ کے ساتھ `503` ملنے کا مطلب ہے کہ اس ڈیپلائمنٹ میں فاسیٹ موجود نہیں۔ `502` یا ٹائم آؤٹ کی صورت میں سروس کے بحال ہونے کا انتظار کریں۔ اگر `submit` درمیان میں رک گیا ہو تو دوسرا کلیم تیار کرنے سے پہلے `taira account faucet resume --journal ./taira-faucet-journal` سے موجودہ کلیم جاری رکھیں۔

::: details فوری جانچ · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

پالیسی میں جاری کنندہ، اثاثہ اور رقم درج ہیں۔ `prepare` اور `submit` چلانے کے بعد تصدیق کریں کہ مطلوبہ رقم بیلنس میں شامل ہو گئی ہے۔

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[ٹیسٹ نیٹ XOR حاصل کریں](/ur/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## ایونٹ یا بلاک اسٹریمز وقت سے پہلے رک جاتی ہیں {#event-stream}

`stream_error` ایونٹ ظاہر کرتا ہے کہ سرور نے پیچھے رہ جانا یا اسٹریم ختم کرنے والی کوئی اور حالت معلوم کی۔ Torii یہ ایونٹ ایک بار بھیجتا ہے اور اسٹریم بند کر دیتا ہے۔

::: details فوری جانچ · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

ایونٹ اسٹریم مانگیں، اور خرابی کے جوابات کے لیے JSON کو متبادل رکھیں۔ curl کی بفرنگ بند کریں۔ کمانڈ 15 سیکنڈ بعد ختم ہو جاتی ہے؛ خاموش وقفے میں صرف ہارٹ بیٹ تبصرے ملنا درست ہے۔

:::

`Last-Event-ID` نہ بھیجیں۔ Torii کا SSE اینڈ پوائنٹ ایک لائیو اسٹریم ہے جو سب سبسکرائبرز کو ایک ساتھ بھیجی جاتی ہے، ری پلے لاگ نہیں، اور وہ پچھلے ایونٹس دوبارہ بھیجنے کی درخواستیں رد کر دیتا ہے۔

نیا اسٹریم کھولیں اور وقفے کے دوران ہونے والی تبدیلیاں جاننے کے لیے لیجر کی موجودہ حالت پڑھیں۔ اگلے ایونٹ کا موازنہ اس آبجیکٹ کو براہ راست پڑھنے کے نتیجے سے کریں۔

[ایونٹس اسٹریم کریں](/ur/cookbook/stream-events.md#verify)

## میرا نوڈ بلاک نہیں بنا رہا {#no-blocks}

`blocks` لیجر کی اونچائی ہے، `peers` جڑے ہوئے پیئرز کی گنتی ہے، اور `queue_size` انتظار میں موجود ٹرانزیکشنز کی گنتی ہے۔ ویلیڈیٹرز خالی بلاکس نہیں بناتے، اس لیے غیر مصروف نیٹ ورک پر اونچائی کا ایک ہی رہنا معمول کی بات ہے۔

::: details فوری جانچ · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

اگر قطار میں کام ہے لیکن ہر جگہ بلاک کی اونچائی رک گئی ہے تو کورم دیکھیں اور رابطہ بحال کریں۔ بلاک دوبارہ کمٹ نہ ہوں تو ڈیوٹی ٹیم کو اطلاع دیں۔

[رکا ہوا اتفاقِ رائے](/ur/guide/best-practices/operations.md#stalled-consensus) · [قطار کا بھر جانا](/ur/guide/best-practices/operations.md#queue-saturation) · [نیا نیٹ ورک کوئی بلاک نہیں بناتا](./deployment-issues.md#new-network-creates-no-blocks)

## کلیدیں جانچیں {#check-the-keys}

`iroha3d --config <file> --check-config` ایسی نجی کلید کی اطلاع دیتا ہے جو `public_key` سے مطابقت نہ رکھتی ہو۔

::: details فوری جانچ · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

حتمی کنفیگریشن اور دستیاب جینیسس مواد کی توثیق کرتا ہے، پھر نیٹ ورک ساکٹس کھولے بغیر بند ہو جاتا ہے۔ کنفیگریشن اور جینیسس درست ہوں تو ڈیمن `Ready` پرنٹ کرتا ہے، اور اگر کنفیگریشن درست ہو مگر جینیسس بلاک مقامی طور پر دستیاب نہ ہو تو `Pending`۔ حقیقی آغاز کی طرح، اگر SoraNet ٹرانسپورٹ یا اسٹریمنگ کی شناخت موجود نہ ہو تو پہلے وہ بنائی جاتی ہے۔

:::

- [`public_key`](/ur/reference/peer-config/params.md#param-public-key) اور نوڈ کی `secrets/validator.key` میں موجود کلید
- [`trusted_peers`](/ur/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ur/reference/peer-config/params.md#param-trusted-peers-pop)، جس میں ہر ویلیڈیٹر کے لیے کلید کی ملکیت کا ثبوت ہونا لازمی ہے

[کنفیگریشن کے مسائل کا حل](./configuration-issues.md)
