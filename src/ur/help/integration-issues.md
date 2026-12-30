---
translation_locale: ur
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# انٹیگریشن کے مسائل کا حل {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

[میری ٹرانزیکشن رک گئی ہے](./overview.md#transaction-stuck) · [میرا بیلنس نہیں بدلا](./overview.md#balance-unchanged) · [Taira فاسیٹ کی درخواست ناکام ہو گئی](./overview.md#faucet-failed)

## کلائنٹ جڑ نہیں پاتا {#client-cannot-connect}

جانچیں کہ کلائنٹ کنفیگریشن پیئر کے Torii ایڈریس کی طرف اشارہ کرتی ہے:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI سے جانچ کے لیے وہی فائل واضح طور پر دیں:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

اگر پیئر Docker یا Kubernetes میں چلتا ہے تو ہوسٹ یا سروس کا وہ ایڈریس استعمال کریں جس تک کلائنٹ کا پروسیس پہنچ سکے۔ کنٹینر کے اندر `127.0.0.1` ہوسٹ مشین نہیں ہوتا۔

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

عوامی Taira ٹیسٹوں کا آغاز دستخط کے بغیر اینڈ پوائنٹ کی جانچ سے کریں:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

اگر یہ کمانڈز `502`، TLS، DNS یا ٹائم آؤٹ کی خرابیوں کے ساتھ ناکام ہوں تو اکاؤنٹ کی کلیدوں یا ٹرانزیکشن پے لوڈز کی ڈیبگنگ سے پہلے نیٹ ورک کی رسائی ٹھیک کریں یا عوامی ٹیسٹ نیٹ کے اینڈ پوائنٹ کے دستیاب ہونے کا انتظار کریں۔

**تصدیق کریں**

یہ جانچ ایپ کے میزبان پر کریں۔ URL درست کریں، `Ready` کا انتظار کریں اور SDK سے دوبارہ پڑھیں۔

## ٹرانزیکشنز رد ہو جاتی ہیں {#transactions-are-rejected}

ٹرانزیکشن کی زیادہ تر ناکامیوں کی وجہ شناخت یا اختیار میں عدم مطابقت ہوتی ہے:

- کلائنٹ کسی دوسرے نیٹ ورک کا `chain` یا `network_id` استعمال کر رہا ہے، مثلاً نیا مقامی نیٹ ورک بنانے کے بعد
- اکاؤنٹ نہ جینیسس میں رجسٹر ہے اور نہ کسی پچھلی ٹرانزیکشن سے
- اکاؤنٹ کے پاس اجازت کا وہ ٹوکن یا کردار نہیں جو ایگزیکیوٹر لازم کرتا ہے
- اکاؤنٹ ٹرانزیکشن کی فیس ادا نہیں کر سکتا
- ڈومین ID میں اس کی ڈیٹا اسپیس کی تعیین، جیسے `domain.dataspace`، موجود نہیں

[ٹرانزیکشنز رد ہو جاتی ہیں](./overview.md#transaction-rejected)

## کوئریز خالی نتائج دیتی ہیں {#queries-return-empty-results}

کوئری کے خالی نتائج کا مطلب ہمیشہ یہ نہیں ہوتا کہ کوئری ناکام ہوئی۔ یہ جانچیں:

- جس ٹرانزیکشن کو آبجیکٹ بنانا تھا، وہ کمٹ ہو چکی ہے
- جس ڈومین، اثاثے کی تعریف یا اکاؤنٹ کی آئی ڈی کی کوئری کی گئی، وہ کینونیکل ہے
- صفحہ بندی یا فلٹرز متوقع سطر کو خارج نہیں کر رہے
- کلائنٹ مطلوبہ نیٹ ورک سے جڑا ہے، کسی دوسرے مقامی نیٹ ورک سے نہیں

ڈومینز کی جانچ سب سے وسیع کوئری سے شروع کریں:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[میرا بیلنس نہیں بدلا](./overview.md#balance-unchanged)

## ایونٹ یا بلاک اسٹریمز وقت سے پہلے رک جاتی ہیں {#event-or-block-streams-stop-early}

بلاک اور ایونٹ اسٹریم کی مثالیں Torii کے اسٹریمنگ اینڈ پوائنٹس پر انحصار کرتی ہیں۔ تصدیق کریں کہ پیئر اب بھی چل رہا ہے، پھر ٹائم آؤٹ کے ساتھ آزمائیں:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` اس وقت کے بعد پوری سبسکرپشن ختم کر دیتا ہے، چاہے ایونٹس اب بھی آ رہے ہوں۔ `ledger blocks` کو ایسا اکاؤنٹ درکار ہے جس کے پاس `CanReadAllLedgerData` اجازت ہو۔ تیار کردہ مقامی نیٹ ورک کے کلائنٹ کے پاس یہ موجود ہوتی ہے۔

[ایونٹ یا بلاک اسٹریمز وقت سے پہلے رک جاتی ہیں](./overview.md#event-stream)

HTTP انٹیگریشنز کے لیے اپنے اینڈ پوائنٹ پاتھس کا موازنہ [Torii اینڈ پوائنٹس کے موجودہ حوالے](/ur/reference/torii-endpoints.md) سے کریں۔
