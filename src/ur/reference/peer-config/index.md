---
translation_locale: ur
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha کو کنفیگر کریں {#configuring-iroha}

مقامی پیئر کی کنفیگریشن TOML فائلوں میں مقرر کی جاتی ہے۔ یہ آن چین کنفیگریشن سے مختلف ہے، جو [`SetParameter`](/ur/blockchain/instructions.md#setparameter) انسٹرکشنز سے بدلتی ہے۔ پروڈکشن کا رویہ کنفیگریشن فائل یا آن چین پیرامیٹر میں درج ہونا چاہیے؛ ماحولیاتی متغیرات فیچر آن یا آف کرنے کے لیے نہیں ہیں۔

یہ صفحہ دکھاتا ہے کہ نوڈ فائل کیسے لکھیں، اسے کئی فائلوں میں کیسے تقسیم کریں اور نتیجہ کیسے جانچیں۔ تعارف کے لیے [نوڈ کنفیگر کریں](/ur/guide/configure/overview.md) دیکھیں۔

کنفیگریشن فائل کا پاتھ بتانے کے لیے CLI آرگیومنٹ [`--config`](../iroha3d-cli#arg-config) استعمال کریں۔

چلتے ہوئے نوڈ کی وہ ترتیبات پڑھنے کے لیے جو کلائنٹس کو دستیاب ہیں، آپریٹر کی مجاز کلید سے [`GET /v1/configuration`](/ur/reference/torii-endpoints.md#operator-request-protocol) پر دستخط کریں۔ نوڈ کی TOML فائل میں ترمیم کے بعد نوڈ کو دوبارہ شروع کریں۔

`kagami node init` ایک کام کرنے والی نوڈ فائل لکھتا ہے۔ سب سے چھوٹی مفید فائل وہ ہے جو تمام نوڈز کی مشترکہ فائل میں توسیع کرے اور ایک نوڈ کی قدریں شامل کرے:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## سانچہ {#template}

[کنفیگریشن پیرامیٹرز](./params.md) عام سیٹنگز کی وضاحت کرتا ہے۔ [نوڈ کی تمام سیٹنگز](./all-parameters.md) میں ہر سیٹنگ درج ہے، اور یہ بھی کہ نامعلوم، نام بدلی ہوئی اور ہٹائی گئی سیٹنگز کا کیا ہوتا ہے۔

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## کنفیگریشن فائلیں مرتب کریں {#composing-configuration-files}

TOML کنفیگریشن فائلوں میں ایک اضافی `extends` فیلڈ ہوتا ہے جو دوسری TOML فائل یا فائلوں کی طرف اشارہ کرتا ہے۔ یہ ایک یا کئی پاتھس ہو سکتا ہے:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha، `extends` میں دی گئی تمام فائلیں ریکرسیو طور پر پڑھتا ہے اور انہیں تہوں میں جوڑتا ہے، جہاں بعد والی فائلیں پیرامیٹر کی سطح پر پہلے والی کو اووررائیڈ کرتی ہیں۔ مثال کے طور پر، اگر `config.toml` پڑھی جائے:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

حاصل ہونے والی کنفیگریشن میں `chain` فائل `a.toml` سے، `max_content_len` فائل `b.toml` سے، اور `torii.address` فائل `config.toml` سے آئے گا (جو `b.toml` کو اووررائیڈ کرتا ہے)۔

یہ قواعد بھی لاگو ہوتے ہیں:

- `extends` میں دیا گیا پاتھ اس فائل کی ڈائریکٹری سے شروع ہوتا ہے جس میں وہ لکھا ہو۔
- جب آپ نوڈ کو `--config` کے ساتھ شروع کرتے ہیں تو وہ کنفیگریشن کی قدریں ماحولیاتی متغیرات سے نہیں پڑھتا۔
- فہرست ایک ہی قدر شمار ہوتی ہے۔ بعد والی فائل پوری فہرست کو بدل دیتی ہے۔
- ایک نوڈ فائل زیادہ سے زیادہ 64 فائلیں، 32 سطحوں کی گہرائی تک، لوڈ کر سکتی ہے۔ فائلیں دائرے کی صورت میں ایک دوسرے کا حوالہ نہیں دے سکتیں اور علامتی لنکس نہیں ہو سکتیں۔

## مسائل کا حل {#troubleshooting}

نوڈ شروع کیے بغیر فائل جانچیں۔ یہ کمانڈ غیر موجود، غلط اور نامعلوم سیٹنگز بتاتی ہے:

```bash
iroha3d --config config.toml --check-config
```

کنفیگریشن کیسے پڑھی اور پارس کی جاتی ہے، اس کا ٹریس دیکھنے کے لیے CLI فلیگ [`--trace-config`](../iroha3d-cli#arg-trace-config) دیں۔
