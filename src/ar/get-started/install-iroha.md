---
translation_locale: ar
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# تثبيت Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

تغطي هذه الصفحة سير عمل التثبيت الحالي لأدوات وسلاسل البرمجيات Iroha 3 والملفات الثنائية باستخدام مساحة العمل العليا `hyperledger-iroha/iroha`.

للتثبيت مباشرة على المضيف، اتبع تعليمات Rust أدناه. ولتشغيل أربع عُقَد تحقق باستخدام Docker، ابدأ بدليل [تشغيل Iroha 3](/ar/get-started/launch-iroha.md).

## 1. المتطلبات الأساسية {#_1-prerequisites}

قم بتثبيت هذه أولاً:

- [rustup](https://www.rust-lang.org/tools/install)، لذلك يتم تثبيت سلسلة أدوات `rust-toolchain.toml` المثبتة (`1.99.1`) تلقائيًا
- `git`
- اختياريًا، Docker و Docker Compose لبدء التشغيل السريع متعدد الأقران المحلي

## 2. استنساخ مساحة العمل {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### بيئة تطوير اختيارية باستخدام Nix {#optional-nix-development-shell}

إذا كنت تستخدم Nix، فافتح البيئة من جذر المستودع. يوفر Fenix إصدار Rust المستقر، وقد يختلف عن الإصدار المحدد في `rust-toolchain.toml`. يترك هذا الأمر ملف `flake.lock` كما هو، لذا قد تتغير إصدارات التبعيات غير المثبّتة من تشغيل إلى آخر.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

لإضافة أداة، ابحث عن `devShells.default` في [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269). ضمن قائمة `nativeBuildInputs`، أضف `jq` في سطر مستقل بعد `pkg-config`. نفّذ `exit` ثم افتح البيئة مجددًا وتحقّق من الإصدار بالأمر `jq --version`.

## 3. بناء مساحة العمل {#_3-build-the-workspace}

ابنِ كل شيء:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

لبناء مخصص لمشغل أصغر، قم بترجمة الملفات التنفيذية الرئيسية فقط:

[البناء من المصدر](/ar/reference/binaries.md#build-from-source)

يتم كتابة الملفات الثنائية الناتجة إلى `target/debug/` أو `target/release/`.

## 4. التحقق من الأدوات المثبتة {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

الثنائيات الأربعة التي ستستخدمها عادة هي:

- `iroha3d` لخادم ند للشبكة القياسية
- `iroha3d_taira` لمشغّل مصدّق Taira للبروتوكول الموحّد الفردي
- `iroha` للوصول إلى Torii وواجهات تشغيل API لـ CLI
- `kagami` للمفاتيح، وبيانات نشأة البلوكتشين التقنية، وملفات تعريف الشبكة المحلية

## 5. الشبكة المحلية الاختيارية والمسار Docker {#_5-optional-localnet-and-docker-path}

يتم إنشاء تدفق localnet المدعوم بالمصدر الحالي بواسطة Kagami. يقوم بكتابة إعدادات نظراء الشبكة وقطع بداية البلوكشين وإعدادات العميل والبرمجيات المساعدة وملف Compose اختياري يتطابق مع الكود الذي تم التحقق منه:

- `kagami localnet up` لشبكة محلية مُدارة يبدأها Kagami ويشرف عليها
- `kagami localnet generate` لتوليد نصوص تشغيل محلية أصلية للأقران
- `kagami docker` لـ Docker Compose تم إنشاؤه من دليل localnet

واصل مع [إطلاق Iroha 3](/ar/get-started/launch-iroha.md).
