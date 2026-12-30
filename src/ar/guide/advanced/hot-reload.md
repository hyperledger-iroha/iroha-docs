---
translation_locale: ar
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# إعادة التحميل السريع لـ Iroha في حاوية Docker {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

لا تستخدم إعادة التحميل السريع إلا للتصحيح المحلي. وللتطوير المحلي المعتاد، يُفضَّل إعادة بناء الصورة أو إعادة تشغيل مجموعة خدمات Docker Compose المولَّدة من حزمة Kagami جديدة.

اتبع دليل [إطلاق Iroha 3](/ar/get-started/launch-iroha.md#docker-kit) لبناء أربع عقد تحقق وتشغيلها في Docker باستخدام ملفات تنفيذية من المراجعة نفسها.

## استبدال الملف التنفيذي للنظير {#replace-the-peer-binary}

ابنِ ملفًا تنفيذيًا للعقدة لنظام Linux من مساحة العمل الأصلية. ويجب أن يطابق الهدف نوع CPU ومكتبة C في الصورة، على سبيل المثال:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

انسخه إلى حاوية نظير قيد التشغيل، ثم أعد تشغيل تلك الحاوية:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

يجب أن يشغّل جميع النظراء نسخة Iroha نفسها. ويرفض النظراء الذين يختلف لديهم البروتوكول أو سياسة التنفيذ الاتصال بعضهم ببعض.

استخدم `docker ps` للتأكد من اسم الحاوية. وفي مجموعة الخدمات المولَّدة، تُعرَّف حاويات النظراء في `./docker-compose.yml`.

## إعادة اعتماد كتلة التكوين في شبكة مؤقتة {#recommit-genesis-in-a-disposable-network}

لا يعتمد النظير كتلة التكوين إلا عندما يكون التخزين لديه فارغًا. في شبكة Docker مؤقتة، أوقف مجموعة الخدمات، واحذف الحزمة القديمة مع حالتها، وولّد حزمة جديدة، ثم ابدأ من جديد:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

يحذف هذا دفتر أستاذ الشبكة القديمة. أبقِ ملف Compose خارج مجلد الحزمة كما هو موضّح. ولا يدعم `kagami docker` إلا مدققي BLS-normal، وهو الخيار الافتراضي في `localnet generate`.

لا تستبدل كتلة التكوين على شبكة يجب الحفاظ على حالتها.

## استخدام إعدادات مخصصة {#use-custom-configuration}

إعدادات النظير مكتوبة بصيغة TOML. وتحتوي الحزمة المولّدة على ملف واحد لكل نظير، من `peer0.toml` إلى `peer3.toml`. ويضمّن ملف Compose كل ملف منها مع قيمة تجزئته، ويوصل مفاتيح النظير وحالته من `./localnet/nodes/`.

لتغيير إعداد، عدّل ملف النظير في `./localnet`، وشغّل `kagami docker` مرة أخرى مع `--force`، ثم ابدأ مجموعة الخدمات من جديد. لا تعدّل النسخة الموجودة داخل الحاوية. وأبقِ الملفات المولّدة معًا، لأن العقدة ترفض الإعدادات التي لا تطابق كتلة التكوين الموقّعة لديها.
