---
translation_locale: ar
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# مقتطفات الشيفرة {#code-snippets}

تُبقي المقتطفات المولّدة الأمثلة مرتبطة بالشيفرة والإعدادات والمخططات من نسخة Iroha التي أنتجتها.

## تحديث نواتج Iroha {#refreshing-iroha-artifacts}

المقتطفات المستمدة من Iroha محفوظة في المستودع كي لا تتطلب عمليات بناء الموقع العادية اتصالًا بالشبكة أو مستودعًا مجاورًا. حدّثها صراحةً:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

يتحقق سير العمل `etc/refresh-iroha.ts` المحفوظ في المستودع من نسخة المصدر المحلية النظيفة وفق `provenance/iroha.json`، ويعيد توليد `/src/snippets` ولقطة OpenAPI الخاصة بـ Torii، ويحدّث قيم تجزئة SHA-256. راجع تغييرات المحتوى وتغييرات بيانات المنشأ معًا. ويستخدم التثبيت العادي للتبعيات وبناء VitePress الملفات المحفوظة في المستودع من دون جلب فرع قابل للتغيير.

## تضمين المقتطفات {#including-snippets}

استخدم [صيغة VitePress لمقتطفات الشيفرة](https://vitepress.dev/guide/markdown#import-code-snippets) لتضمين مصدر مولّد أو محلي:

```md
<<< @/snippets/client.template.toml
```

يمكن تضمين منطقة مسمّاة من الشيفرة بإلحاق اسم المنطقة:

```md
<<< @/example_code/lorem.rs#ipsum
```

أبقِ الأمثلة المكتوبة يدويًا صغيرة. وفضّل نواتج المصدر المحدّثة للواجهات العامة وقوالب الإعدادات والمخططات المولّدة ومخرجات الأوامر.
