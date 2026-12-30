---
translation_locale: ur
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# کوڈ کے نمونے {#code-snippets}

تیار کردہ کوڈ کے ٹکڑے مثالوں کو Iroha کے اسی ریویژن کے کوڈ، کنفیگریشن اور اسکیماز سے منسلک رکھتے ہیں جس سے وہ بنائے گئے۔

## Iroha آرٹیفیکٹس تازہ کریں {#refreshing-iroha-artifacts}

Iroha سے حاصل کردہ کوڈ کے ٹکڑے ریپوزٹری میں موجود ہوتے ہیں، اس لیے سائٹ کے عام بلڈز کو نیٹ ورک تک رسائی یا ساتھ رکھی ہوئی کسی دوسری ریپوزٹری کی ضرورت نہیں ہوتی۔ انہیں واضح طور پر خود ریفریش کریں:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

ریپوزٹری میں موجود `etc/refresh-iroha.ts` ورک فلو صاف سورس چیک آؤٹ کو `provenance/iroha.json` کے مقابل جانچتا ہے، `/src/snippets` اور Torii کے OpenAPI اسنیپ شاٹ کو دوبارہ بناتا ہے، اور SHA-256 ہیشز اپ ڈیٹ کرتا ہے۔ مواد اور ماخذ کی معلومات کی تبدیلیوں کا ایک ساتھ جائزہ لیں۔ ڈیپینڈنسیز کی عام انسٹالیشن اور VitePress کے بلڈز کسی بدلتی رہنے والی برانچ سے کچھ حاصل کیے بغیر ریپوزٹری میں موجود فائلیں استعمال کرتے ہیں۔

## کوڈ کے نمونے شامل کریں {#including-snippets}

تیار کردہ یا مقامی سورس شامل کرنے کے لیے [VitePress میں کوڈ کے ٹکڑے شامل کرنے کا نحو](https://vitepress.dev/guide/markdown#import-code-snippets) استعمال کریں:

```md
<<< @/snippets/client.template.toml
```

کوڈ کا نام والا حصہ شامل کرنے کے لیے اس کا نام آخر میں جوڑیں:

```md
<<< @/example_code/lorem.rs#ipsum
```

ہاتھ سے لکھی ہوئی مثالیں مختصر رکھیں۔ عوامی انٹرفیسز، کنفیگریشن کے سانچوں، تیار کردہ اسکیماز اور کمانڈ کے آؤٹ پٹ کے لیے سورس سے ریفریش کیے گئے آرٹیفیکٹس کو ترجیح دیں۔
