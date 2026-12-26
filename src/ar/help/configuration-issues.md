---
translation_locale: ar
translation_source: /help/configuration-issues.md
translation_source_hash: f351249e7285c7dda7568a2ac4c0baf00e04eba62b246634e6974040d2d84ed5
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# استكشاف مشكلات الإعدادات وإصلاحها {#troubleshooting-configuration-issues}

دع برنامج العقدة يفحص الإعدادات أولًا. فهو يبلّغ عن أول مشكلة ولا يشغّل العقدة:

```bash
iroha3d --config node/config.toml --check-config
```

يتحقق من الإعدادات النهائية ومواد التكوين المتاحة، ثم ينهي العمل من دون فتح منافذ الشبكة. يطبع البرنامج `Ready` عندما تكون الإعدادات وكتلة التكوين صالحتين، أو `Pending` عندما تكون الإعدادات صالحة لكن كتلة التكوين غير متاحة محليًا. وكما في التشغيل الفعلي، تُنشأ أولًا هوية نقل SoraNet أو هوية البث إن كانت مفقودة.

[التحقق من المفاتيح](./overview.md#check-the-keys)

## كتلة تكوين قديمة في إعداد Docker Compose {#outdated-genesis-on-a-docker-compose-setup}

عند استخدام نسخة Docker Compose من Iroha، قد تواجه فشل إحدى حاويات النظراء بالخطأ `Error occurred while reading genesis block` أو `Signed genesis policy mismatch`. ويعني هذا عادةً أن النظير وملف التكوين الموقّع والإعدادات المولَّدة نتجت عن نسخ مختلفة من Iroha أو عن عمليات تشغيل مختلفة لـ Kagami.

افحص الخلل بالخطوات التالية:

1. استخدم `docker ps` لفحص الحاويات الحالية. وحسب ملف التعريف المولّد، سترى عادةً حاويات `hyperledger/iroha:dev`. ويحتوي ملف تعريف Docker Compose الافتراضي على أربع حاويات للنظراء، مع أن ملف `docker-compose.yml` المولّد لديك قد يختلف.

2. افحص سجلات التشغيل وابحث عن أحد هذه الأخطاء. إذا شغّلت Iroha في الخلفية باستخدام `docker compose up -d`، فاستخدم الأمر `docker compose logs`.

تتوقف طريقة حل هذه المشكلة على كيفية استخدام Iroha. إذا كان هذا عرضًا تجريبيًا بسيطًا ولا تحتاج إلى الحفاظ على بيانات النظراء، فأوقف مجموعة الحاويات، واحذف الحزمة القديمة مع حالتها، وولّد حزمة مطابقة باستخدام Kagami. ابنِ الصورة وKagami من النسخة نفسها من Iroha:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

ثم أعد التشغيل، واستخدم `./localnet/client.toml` المولَّد من جديد.

إذا كنت بحاجة إلى الاحتفاظ بدفتر الأستاذ، فلا تلمس ملفات التكوين. أعد وضع `genesis.signed.nrt` و`genesis.expected_hash` وإعدادات النظير نفسها التي أُنشئت بها الشبكة، ثم شغّل النظير مجددًا. ولا تحذف مجلد `state` الخاص به.

::: info

لا يمكنك استبدال كتلة التكوين في شبكة عاملة. فكتلة تكوين موقّعة مختلفة تنشئ شبكة مختلفة.

:::

## عدم تطابق سياسة التكوين الموقّعة {#signed-genesis-policy-mismatch}

يعني هذا الخطأ أن إعداد إجماع في ملف العقدة يختلف عن القيمة الواردة في كتلة التكوين الموقّعة. اسأل العقدة أي إعداد هو:

```bash
iroha3d --config node/config.toml --check-config
```

إذا كان `nexus-amx-context.v1.bin` بجوار ملف التكوين الموقّع، فسيذكر التقرير كل حقل مختلف من `nexus`. استعد ملف `network.toml` المشترك الذي جاء مع الشبكة. وإذا لم يذكر التقرير أي حقل من `nexus`، فافحص `chain` و`gov` و`oracle`.

## المعلمات غير المعروفة {#unknown-parameters}

يرفض `iroha3d` المفاتيح التي لا يعرفها. صحّح الكتابة أو أزل المفتاح. ولمعرفة الملف الذي جاءت منه كل قيمة، أضف `--trace-config`.

## تنسيق Multihash للمفاتيح الخاصة والعامة {#multihash-format-of-private-and-public-keys}

إذا اطلعت على [إعدادات العميل](/ar/guide/configure/client-configuration.md)، فستلاحظ أن المفاتيح فيها مكتوبة [بصيغة multi-hash](https://github.com/multiformats/multihash).

انسخ المفتاح تمامًا كما طبعه Kagami أو CLI. تسمّي المحارف الأولى خوارزمية المفتاح وطوله، فلا تحذفها:

| البادئة | خوارزمية المفتاح العام |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

هذه أكثر الأخطاء شيوعًا:

- **فك ترميز السلسلة بنفسك.** مرّر النص إلى محلل المفاتيح في SDK. الأرقام الست عشرية بعد البادئة هي المفتاح الخام، لكن المحلل يحتاج إلى البادئة.
- **الخلط بين المفتاحين.** للمفتاح الخاص بادئة تختلف عن بادئة المفتاح العام للخوارزمية نفسها.
- **استخدام مفتاحين لا ينتمي أحدهما إلى الآخر.** يقارن العملاء والعقد المفتاحين عند تحميل الإعدادات، ويرفضون بدء التشغيل إذا لم يتطابقا.

يقبل المحلل أي مفتاح سليم الصيغة، ولا يستطيع أن يخبرك بأن المفتاح يخص حسابًا آخر. إذا حُمّلت المفاتيح لكن المعاملات رُفضت، فتحقق من أن الحساب مسجّل على هذه الشبكة.
