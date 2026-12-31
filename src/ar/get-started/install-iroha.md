---
translation_locale: ar
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# تثبيت Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

تشرح هذه الصفحة سير عمل التثبيت الحالي لسلسلة أدوات Iroha 3 وملفاته التنفيذية باستخدام مساحة العمل `hyperledger-iroha/iroha` في المستودع الأصلي.

للتثبيت مباشرة على المضيف، اتبع تعليمات Rust أدناه. ولتشغيل أربع عُقَد تحقق باستخدام Docker، ابدأ بدليل [تشغيل Iroha 3](/ar/get-started/launch-iroha.md#docker-kit).

## 1. المتطلبات المسبقة {#_1-prerequisites}

ثبّت ما يلي أولًا:

- أداة [rustup](https://www.rust-lang.org/tools/install)، كي تُثبَّت تلقائيًا سلسلة أدوات `rust-toolchain.toml` المثبّتة الإصدار (`1.99.1`)
- `git`
- اختياريًا، Docker مع Compose v2 على Linux لتشغيل الشبكة المحلية داخل حاويات
- اختياريًا، Python 3.11 أو أحدث و[ripgrep](https://github.com/BurntSushi/ripgrep) لفحوصات المساهمين

## 2. استنساخ مساحة العمل {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

شغّل `make doctor` في النسخة المحلية لعرض كل ما هو ناقص، مع الأمر الذي يثبّته.

### بيئة تطوير اختيارية باستخدام Nix {#optional-nix-development-shell}

إذا كنت تستخدم Nix، فافتح البيئة من جذر المستودع. يوفر Fenix إصدار Rust المستقر، وقد يختلف عن الإصدار المحدد في `rust-toolchain.toml`. يترك هذا الأمر ملف `flake.lock` كما هو، لذا قد تتغير إصدارات التبعيات غير المثبّتة من تشغيل إلى آخر.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

لإضافة أداة، ابحث عن `devShells.default` في [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). ضمن قائمة `nativeBuildInputs`، أضف `jq` في سطر مستقل بعد `pkg-config`. نفّذ `exit` ثم افتح البيئة مجددًا وتحقّق من الإصدار بالأمر `jq --version`.

## 3. بناء مساحة العمل {#_3-build-the-workspace}

ابنِ برنامج العقدة وعميل سطر الأوامر وأداة الشبكة معًا، ثم أضفها إلى `PATH`:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

يشغّل `kagami` ملف `iroha3d` الموجود بجانبه ويفحصه، لذا ابنِ كليهما من النسخة المحلية نفسها.

لحزم العقود، ابنِ أدوات Kotodama أيضًا:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

للحصول على ملفات تنفيذية محسّنة، أضف `--release` واستخدم `target/release` بدلًا من ذلك:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

تُكتب الملفات التنفيذية الناتجة في `target/debug/` أو `target/release/`.

يصرّف `cargo build --workspace` كل حزمة برمجية ويستغرق نحو 20 دقيقة. ولا تحتاج إليه إلا عند العمل على Iroha نفسه.

## 4. التحقق من الأدوات المثبّتة {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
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
