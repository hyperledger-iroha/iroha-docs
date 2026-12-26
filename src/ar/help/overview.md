---
translation_locale: ar
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# استكشاف الأخطاء وإصلاحها {#troubleshooting}

يهدف هذا القسم إلى مساعدتك إذا واجهت مشكلات أثناء العمل مع Iroha. [تحقق من المفاتيح](#check-the-keys) أولًا إذا حدث خلل. وإذا لم يفد ذلك، فاطّلع على تعليمات استكشاف المشكلات لكل مرحلة:

- [مشكلات التثبيت](./installation-issues.md)
- [مشكلات الإعدادات](./configuration-issues.md)
- [مشكلات النشر](./deployment-issues.md)
- [مشكلات التكامل](./integration-issues.md)

إذا لم تكن المشكلة التي تواجهها موصوفة هنا، فتواصل معنا عبر [Telegram](https://t.me/hyperledgeriroha).

## التحقق من المفاتيح {#check-the-keys}

تنشأ معظم المشكلات عن مفاتيح غير متطابقة. ولهذا نوصي باتباع القاعدة التالية: **إذا حدث خلل، فتحقق من المفاتيح أولًا**.

إليك شرحًا سريعًا: لا يمكن التمييز بين رسائل الخطأ التي تنشأ عندما لا تطابق مفاتيح النظراء المفاتيح الواردة في مصفوفة النظراء الموثوقين، لأن ذلك سيكشف المفتاح العام للنظراء. قبل أن تبحث في إخفاقات أعلى مستوى، قارن هذه القيم على كل نظير:

- [`public_key`](/ar/reference/peer-config/params.md#param-public-key) والمفتاح الموجود في `secrets/validator.key` على العقدة
- [`trusted_peers`](/ar/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ar/reference/peer-config/params.md#param-trusted-peers-pop)، الذي يجب أن يحتوي على إثبات حيازة لكل مدقق

يبلّغ `iroha3d --config <file> --check-config` عن مفتاح خاص لا يطابق `public_key`.

[ولّد زوج مفاتيح جديدًا](/ar/guide/security/generating-cryptographic-keys.md) إذا ساورك الشك.
