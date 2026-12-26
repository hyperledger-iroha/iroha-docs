---
translation_locale: ar
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# وحدة تحكم Torii API {#torii-api-console}

استخدم مستند OpenAPI الحي من نقطة نهاية Torii عاملة لفحص المسارات، وإرسال طلبات الاختبار، ونسخ أوامر curl، وتوليد شيفرة العميل.

<ToriiApiConsole />

## المتطلبات {#requirements}

- يجب أن تعرض نقطة نهاية Torii المسار `/openapi.json`.
- يتطلب الاختبار في المتصفح أن تسمح إعدادات CORS بمنشأ موقع التوثيق هذا (origin).
- يجب أن يستطيع المتصفح الوصول إلى نقطة النهاية مباشرةً.
- يتطلب توليد الشيفرة Node.js وpnpm وبيئة تشغيل Java لأداة OpenAPI Generator.

تستخدم وحدة التحكم `https://taira.sora.org` افتراضيًا. ويعمل التطوير المحلي عادةً مع `http://127.0.0.1:8080` عندما تشغّل Torii على جهازك.

## تجربة Taira أولًا {#try-taira-first}

قبل توليد عميل، تحقق من إمكان الوصول إلى مستند OpenAPI العام من جهازك:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

ثم الصق `https://taira.sora.org/openapi.json` في وحدة التحكم، وجرّب مسارًا للقراءة فقط مثل `GET /status` أو `GET /v1/domains` أو `GET /v1/assets/definitions`. واترك مسارات العمل التي تتطلب معاملات موقّعة ومفاتيح خاصة لعميل SDK أو CLI يحمّل الأسرار من بيئة التشغيل لديك.

## العملاء المولّدون {#generated-clients}

يستخدم أمر التوليد مستند OpenAPI الحي نفسه الذي تحمّله وحدة التحكم. وهذا مفيد لمسارات JSON الخاصة بالمشغّل والمستكشف والتطبيقات والقياس عن بُعد.

للمعاملات الموقّعة على دفتر الأستاذ والاستعلامات الموقّعة والحمولات المبنية أصلًا بصيغة Norito، فضّل حزم Iroha SDK الرسمية. فعملاء OpenAPI لا يجمّعون التوقيعات ولا يديرون مفاتيح الحسابات ولا يرمّزون أجسام معاملات Norito نيابةً عنك.

لفحص كل المولّدات التي تدعمها أداة OpenAPI Generator، شغّل:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
