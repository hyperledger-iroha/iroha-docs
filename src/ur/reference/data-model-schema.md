---
translation_locale: ur
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# ڈیٹا ماڈل اسکیما {#data-model-schema}

ڈیٹا ماڈل اسکیما ہر اس ٹائپ کی فہرست دیتی ہے جو Iroha ٹرانزیکشنز، کوئریز، ایونٹس اور محفوظ شدہ حالت میں استعمال کرتا ہے۔ کلائنٹ کے لیے ٹائپس بنانے یا دو بلڈز کا موازنہ کرنے کے لیے اسے استعمال کریں۔

## مکمل اسکیما حاصل کریں {#get-the-full-schema}

Kagami اپنے بلڈ کی اسکیما JSON میں لکھتا ہے:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` کو اسی سورس ریویژن سے بلڈ کریں جو اس نوڈ کا ہے جس کے لیے آپ کی انٹیگریشن بنی ہے، اور فائل کو اس بلڈ کے ساتھ رکھیں جسے وہ بیان کرتی ہے۔ ریپوزٹری میں اس ریویژن کی فائل [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json) بھی موجود ہے۔

یہ فائل ایک JSON آبجیکٹ ہے۔ ہر کلید ایک ٹائپ کا نام ہے، اور ہر قدر بتاتی ہے کہ وہ ٹائپ دوسری ٹائپس سے کیسے بنی ہے۔ مثلاً ایسے نام تلاش کریں جن میں `Transfer` ہو، پھر ایک تعریف دکھائیں:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

جینیسس مینی فیسٹ کی اسکیما بھی لکھنے کے لیے `--genesis-out <FILE>` شامل کریں۔

## چلتے ہوئے نوڈ کی جانچ کریں {#check-a-running-node}

Torii `GET /v1/schema` پر خلاصہ فراہم کرتا ہے۔ اس میں ہر قسم کی ٹائپس کی تعداد اور حروفِ تہجی کی ترتیب سے پہلی 64 ٹائپس کے نام ہوتے ہیں۔ اس میں ٹائپس کی تعریفیں شامل نہیں ہوتیں۔

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

مختلف تعداد ظاہر کرتی ہے کہ دو نوڈ مختلف ڈیٹا ماڈل چلا رہے ہیں۔ یکساں تعداد یہ ثابت نہیں کرتی کہ ماڈل ایک ہی ہیں، اس لیے اس مقصد کے لیے ایک جیسے سورس ریویژن استعمال کریں۔

یہ روٹ `iroha3d` کے ڈیفالٹ بلڈ کا حصہ ہے۔ جس بلڈ میں Cargo فیچر `schema-endpoint` نہ ہو، وہ `404` واپس کرتا ہے۔

## متعلقہ حوالہ جات {#related-references}

اسکیما ٹائپس کو بیان کرتی ہے، HTTP روٹس کو نہیں۔ درخواستوں اور جوابات کے لیے [Torii API کنسول](./torii-api-console.md) استعمال کریں۔ ان ٹائپس کی بائنری شکل کے لیے [Norito](./norito.md) دیکھیں۔
