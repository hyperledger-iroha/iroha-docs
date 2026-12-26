---
translation_locale: ar
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# استكشاف مشكلات التثبيت وإصلاحها {#troubleshooting-installation-issues}

يقدّم هذا القسم نصائح لاستكشاف مشكلات تثبيت Iroha 3 وإصلاحها. إذا لم تكن المشكلة التي تواجهها موصوفة هنا، فتواصل معنا عبر [Telegram](https://t.me/hyperledgeriroha).

## فحوص سريعة {#quick-checks}

تأتي معظم إخفاقات التثبيت من أحد أربعة أسباب:

- سلسلة أدوات Rust أقدم من الإصدار الذي تثبّته مساحة العمل الأصلية
- إشارة `cargo` أو `rustc` إلى تثبيت مختلف عن تثبيت `rustup`
- غياب أدوات بناء من النظام، مثل مصرِّف C أو `pkg-config` أو CMake
- مقتطفات مولّدة أو نواتج بناء محلية قديمة بعد تغيير نسخ المصدر

من نسخة مستودع Iroha المحلية، ابدأ بما يلي:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

إذا فشل `cargo metadata`، فأصلح سلسلة الأدوات المحلية قبل تشغيل `pnpm refresh:iroha --source /path/to/iroha`، لأن التحديث قد يستدعي Kagami لتوليد المخطط الحالي لنموذج البيانات.

## استكشاف أخطاء سلسلة أدوات Rust وإصلاحها {#troubleshooting-rust-toolchain}

أحيانًا لا تسير الأمور كما هو مخطط لها. ولا سيما إذا كان `rust` مثبّتًا على نظامك منذ مدة ولم تحدّثه. وقد تحدث مشكلة مشابهة في Python: ولدى XKCD مثال شهير على ما قد يبدو عليه ذلك:

<div class="flex justify-center">

![رسم هزلي عن استكشاف مشكلات بيئة Python](/img/install-troubles.png)

</div>

### التحقق من إصدار Rust {#check-rust-version}

تحدّد مساحة العمل إصدار Rust المطلوب في ملف `rust-toolchain.toml` وهو 1.99.1. نفّذ هذه الأوامر من مجلد الشيفرة المصدرية لـ Iroha لتثبيت هذا الإصدار والتحقق منه.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

إذا كان هناك إصدار آخر نشط، فتحقّق من قيمة `RUSTUP_TOOLCHAIN` ومخرجات الأمر `rustup override list`.

## استكشاف أخطاء سلسلة أدوات Python وإصلاحها {#troubleshooting-python-toolchain}

عند تثبيت حزمة Python Wheel باستخدام pip أثناء [إعداد عميل Python](/ar/guide/tutorials/python.md)، قد تواجه خطأ مثل: `iroha_python-*.whl is not a supported wheel on this platform`.

يعني هذا الخطأ أن حزمة wheel لا تناسب نظامك، أو أن pip أقدم من أن يتعرّف عليها. تحقق من أن لديك Python 3.10 أو إصدارًا أحدث، ومن أن حزمة wheel بُنيت لنظام التشغيل ونوع CPU لديك. وإذا نسختها من جهاز آخر، فأعد بناءها على هذا الجهاز.

إذا كان كلاهما مطابقًا، فحدّث `pip` في البيئة الافتراضية النشطة.

```bash
python -m pip install --upgrade pip
```

[تواصل معنا](/ar/help/) وأرسل إلينا المخرجات إذا استمرت المشكلة.

```bash
python --version
python -m pip --version
```
