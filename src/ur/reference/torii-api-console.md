---
translation_locale: ur
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API کنسول {#torii-api-console}

روٹس کا معائنہ کرنے، آزمائشی درخواستیں بھیجنے، curl کمانڈز کاپی کرنے اور کلائنٹ کوڈ بنانے کے لیے چلتے ہوئے Torii اینڈ پوائنٹ کی لائیو OpenAPI دستاویز استعمال کریں۔

<ToriiApiConsole />

## ضروریات {#requirements}

- Torii اینڈ پوائنٹ کو `/openapi.json` فراہم کرنا چاہیے۔
- براؤزر سے جانچ کے لیے CORS کو دستاویزات کے اس اوریجن کی اجازت دینی چاہیے۔
- براؤزر کو اینڈ پوائنٹ تک براہِ راست پہنچنے کے قابل ہونا چاہیے۔
- کوڈ بنانے کے لیے Node.js، pnpm، اور OpenAPI Generator کے لیے Java رن ٹائم درکار ہے۔

کنسول کا ڈیفالٹ `https://taira.sora.org` ہے۔ جب آپ Torii اپنی مشین پر چلائیں تو مقامی ڈیولپمنٹ عموماً `http://127.0.0.1:8080` کے ساتھ کام کرتی ہے۔

## پہلے Taira آزمائیں {#try-taira-first}

کلائنٹ بنانے سے پہلے جانچیں کہ آپ کی مشین سے عوامی OpenAPI دستاویز تک رسائی ممکن ہے:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

پھر `https://taira.sora.org/openapi.json` کنسول میں پیسٹ کریں اور صرف پڑھنے والا کوئی روٹ آزمائیں، جیسے `GET /status`، `GET /v1/domains` یا `GET /v1/assets/definitions`۔ دستخط شدہ ٹرانزیکشن اور نجی کلید کے کام ایسے SDK یا CLI کلائنٹ کے لیے چھوڑ دیں جو خفیہ معلومات آپ کے چلنے کے ماحول سے لوڈ کرتا ہو۔

## خودکار طور پر بنائے گئے کلائنٹس {#generated-clients}

جنریٹر کی کمانڈ وہی لائیو OpenAPI دستاویز استعمال کرتی ہے جو کنسول لوڈ کرتا ہے۔ یہ آپریٹر، ایکسپلورر، ایپ اور ٹیلی میٹری کے JSON روٹس کے لیے مفید ہے۔

لیجر کی دستخط شدہ ٹرانزیکشنز، دستخط شدہ کوئریز اور Norito کے نیٹو پے لوڈز کے لیے Iroha کے آفیشل SDK کو ترجیح دیں۔ OpenAPI کلائنٹس آپ کے لیے دستخط تیار نہیں کرتے، اکاؤنٹ کی کلیدوں کا انتظام نہیں کرتے، اور Norito ٹرانزیکشن باڈیز انکوڈ نہیں کرتے۔

OpenAPI Generator کے سپورٹ کردہ ہر جنریٹر کو دیکھنے کے لیے یہ چلائیں:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
