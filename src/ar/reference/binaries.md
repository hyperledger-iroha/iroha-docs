---
translation_locale: ar
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# العمل مع ملفات Iroha التنفيذية {#working-with-iroha-binaries}

تشرح هذه الصفحة ما يفعله كل برنامج من برامج Iroha وكيفية بنائه وتشغيله.

يدور سير عمل المشغّل في Iroha 3 حول أربعة ملفات تنفيذية رئيسية:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) لتشغيل برنامج العقدة للنظير
- `iroha3d_taira`، وهو أداة الإطلاق المعيارية لمدقق Taira
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) لأوامر CLI وأوامر المشغّل
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) للمفاتيح وكتلة التكوين والشبكات المحلية وملفات التعريف

يحتوي المستودع أيضًا على أدوات لمهام محددة:

| الملف التنفيذي | الغرض |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | إدارة [حزم Kotodama](/ar/guide/tutorials/musubi.md) |
| `koto` | تصريف عقود Kotodama واختبارها، وتوفير دعم اللغة للمحررات |
| `iroha_monitor` | مراقبة عدة نظراء من طرفية |
| `izanami` | تشغيل [اختبارات الفوضى](/ar/guide/advanced/chaos-testing.md) على شبكة من نظراء الاختبار |

## البناء من المصدر {#build-from-source}

من جذر مساحة العمل الأصلية:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

تصبح الملفات التنفيذية للإصدار بعد ذلك متاحة في `target/release/`.

ابنِ `kagami` و`iroha3d` من النسخة المحلية نفسها. ويشغّل `kagami localnet up` ملف `iroha3d` التنفيذي المجاور له، ويرفض أي ملف مبني من مصدر مختلف.

لفحص الأوامر المتاحة:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## التشغيل مباشرةً من المستودع {#run-directly-from-the-repository}

إذا كنت لا تريد تثبيت أي شيء على مستوى النظام، فاستخدم `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## صورة Docker {#docker-image}

تستخدم مساحة العمل الأصلية `kagami localnet generate` و`kagami docker` لتوليد ملفات Docker Compose تطابق الشيفرة الموجودة في النسخة المحلية. ويجب بناء الصورة من نسخة Git نفسها التي بُني منها Kagami. ابنِ صورة بوسم محلي:

```bash
docker build -t hyperledger/iroha:dev .
```

شغّل CLI في حاوية:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

شغّل Kagami في حاوية:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

لبدء تشغيل النظراء، ولّد أولًا شبكة محلية وملف Compose:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

تحتوي الملفات في `./localnet` على مفاتيح خاصة. ويجب أن يكون معرّف المستخدم الذي يشغّل العقدة في الحاوية مالكًا لمجلدات العقد. وعلى Linux، يجهّز `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` مشروعًا بالملكية الصحيحة.

اتبع دليل [إطلاق Iroha 3](/ar/get-started/launch-iroha.md#docker-kit) لبناء أربع عقد تحقق وتشغيلها في Docker باستخدام ملفات تنفيذية من المراجعة نفسها.

إذا لم تكن بحاجة إلى حاويات، فإن `kagami localnet up` يبدأ شبكة من أربعة مدققين ويديرها مباشرة.

## أي ملف تنفيذي ينبغي أن أستخدم؟ {#which-binary-should-i-use}

- استخدم `iroha3d` عندما تبدأ نظراء أو تشغّلهم خارج الإصدار العام لمدققي Taira.
- لا تستخدم `iroha3d_taira --sora` إلا لنشر معياري لمدقق على Taira؛ فهو يفرض ملف تعريف Taira للسلسلة والتخزين وموقّع بيئة التشغيل. ولا يعمل إلا على أنظمة Unix.
- استخدم `iroha` عندما تحتاج إلى الاستعلام من دفتر الأستاذ أو إرسال المعاملات أو فحص نقاط نهاية المشغّل.
- استخدم `kagami` عندما تحتاج إلى مفاتيح أو بيانات genesis أو حزم ملفات التعريف أو أصول الشبكة المحلية.
