---
translation_locale: ar
translation_source: /get-started/install-iroha.md
translation_source_hash: 68ac4b20f6422b0ba86ceb26f3277e0641640c6414c5e0ef4b9ec5713e41a0d1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# تثبيت Iroha 3 {#install-iroha-3}

تشرح هذه الصفحة سير عمل التثبيت الحالي لسلسلة أدوات Iroha 3 وملفاته التنفيذية باستخدام مساحة العمل `hyperledger-iroha/iroha` في المستودع الأصلي.

## 1. المتطلبات المسبقة {#_1-prerequisites}

ثبّت ما يلي أولًا:

- أداة [rustup](https://www.rust-lang.org/tools/install)، كي تُثبَّت تلقائيًا سلسلة أدوات `rust-toolchain.toml` المثبّتة الإصدار (`1.99.1`)
- `git`
- اختياريًا، Docker مع Compose v2 على Linux لتشغيل الشبكة المحلية داخل حاويات
- اختياريًا، Python 3.11 أو أحدث و[ripgrep](https://github.com/BurntSushi/ripgrep) لفحوصات المساهمين

شغّل `make doctor` في النسخة المحلية لعرض كل ما هو ناقص، مع الأمر الذي يثبّته.

## 2. استنساخ مساحة العمل {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

## 3. بناء مساحة العمل {#_3-build-the-workspace}

ابنِ برنامج العقدة وعميل سطر الأوامر وأداة الشبكة معًا، ثم أضفها إلى `PATH`:

```bash
cargo build -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

يشغّل `kagami` ملف `iroha3d` الموجود بجانبه ويفحصه، لذا ابنِ كليهما من النسخة المحلية نفسها.

لحزم العقود، ابنِ أدوات Kotodama أيضًا:

```bash
cargo build -p musubi -p kotodama_toolchain
```

للحصول على ملفات تنفيذية محسّنة، أضف `--release` واستخدم `target/release` بدلًا من ذلك:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

تُكتب الملفات التنفيذية الناتجة في `target/debug/` أو `target/release/`.

يصرّف `cargo build --workspace` كل حزمة برمجية ويستغرق نحو 20 دقيقة. ولا تحتاج إليه إلا عند العمل على Iroha نفسه.

## 4. التحقق من الأدوات المثبّتة {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

الملفات التنفيذية التي ستستخدمها عادةً هي:

| الملف التنفيذي | استخدمه من أجل |
| --- | --- |
| `iroha3d` | تشغيل نظير |
| `iroha3d_taira` | تشغيل مدقق Taira ببنية شبكته الثابتة |
| `iroha` | قراءة دفتر الأستاذ وإرسال المعاملات والاستعلام من نقاط نهاية المشغّل |
| `kagami` | بدء الشبكات المحلية ونشر العقود وإنشاء المفاتيح وكتلة التكوين |
| `musubi` | بناء حزم عقود Kotodama واختبارها ونشرها واستدعاؤها |
| `koto` | فحص ملفات Kotodama المصدرية المستقلة وتصريفها واختبارها وتنسيقها |

## 5. الشبكة المحلية وDocker (اختياري) {#_5-optional-localnet-and-docker-path}

ينشئ Kagami شبكات محلية تطابق الشيفرة الموجودة في نسختك المحلية:

- `kagami localnet up` يبدأ شبكة من أربعة مدققين ويديرها نيابةً عنك
- `kagami localnet generate` يكتب إعدادات النظراء وكتلة التكوين الموقّعة وإعدادات العميل ونصوص البدء والإيقاف في مجلد تختاره
- `kagami docker` يكتب ملف Docker Compose لمجلد مُولَّد

تابع مع [تشغيل Iroha 3](/ar/get-started/launch-iroha.md).
