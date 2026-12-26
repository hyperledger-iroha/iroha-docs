---
translation_locale: ur
translation_source: /help/installation-issues.md
translation_source_hash: d03c946f5724f33e70fd1d856b5c1abc22d2273ca50895729a1a5527b11b0527
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# انسٹالیشن کے مسائل کا حل {#troubleshooting-installation-issues}

## فوری جانچ {#quick-checks}

انسٹالیشن کی زیادہ تر ناکامیوں کی وجہ ان چار میں سے کوئی ایک ہوتی ہے:

- Rust ٹول چین جو اپ اسٹریم ورک اسپیس میں پن شدہ ورژن سے پرانی ہو
- `cargo` یا `rustc` کا `rustup` سے مختلف انسٹالیشن کی طرف جانا
- سسٹم کے بلڈ ٹولز کا موجود نہ ہونا، جیسے C کمپائلر، `pkg-config` یا CMake
- سورس کا ریویژن بدلنے کے بعد پرانے رہ جانے والے تیار کردہ کوڈ کے ٹکڑے یا مقامی بلڈ آرٹیفیکٹس

Iroha سورس چیک آؤٹ سے یوں آغاز کریں:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

تصدیق کریں کہ `cargo metadata` ورک اسپیس کی تفصیل JSON میں دیتا ہے۔

## Rust ٹول چین کے مسائل کا حل {#troubleshooting-rust-toolchain}

کبھی کبھی چیزیں منصوبے کے مطابق نہیں چلتیں، خاص طور پر اگر آپ کے سسٹم پر کچھ عرصہ پہلے `rust` موجود تھا مگر آپ نے اسے اپ گریڈ نہیں کیا۔ ایسا ہی مسئلہ Python میں بھی پیش آ سکتا ہے: XKCD میں اس کی ایک مشہور مثال ہے کہ یہ کیسا دکھائی دے سکتا ہے:

<div class="flex justify-center">

![Python ماحول کے مسائل حل کرنے کے بارے میں کامک](/img/install-troubles.png)

</div>

### Rust کا ورژن جانچیں {#check-rust-version}

ورک اسپیس میں `rust-toolchain.toml` فائل Rust 1.99.1 کا ورژن مقرر کرتی ہے۔ اس ورژن کو انسٹال کرنے اور اس کی تصدیق کے لیے Iroha کے سورس کوڈ کی ڈائریکٹری میں یہ کمانڈز چلائیں۔

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

اگر کوئی اور ورژن فعال ہے تو `RUSTUP_TOOLCHAIN` کی قدر اور `rustup override list` کا آؤٹ پٹ چیک کریں۔

## Python ٹول چین کے مسائل کا حل {#troubleshooting-python-toolchain}

[Python کلائنٹ کے سیٹ اپ](/ur/guide/tutorials/python.md) کے دوران pip سے Python کا ویل پیکج انسٹال کرتے وقت آپ کو اس جیسی خرابی پیش آ سکتی ہے: `iroha_python-*.whl is not a supported wheel on this platform`۔

اس خرابی کا مطلب ہے کہ ویل آپ کے سسٹم کے لیے موزوں نہیں، یا pip اتنا پرانا ہے کہ اسے پہچان نہیں سکتا۔ جانچیں کہ آپ کے پاس Python 3.10 یا اس کے بعد کا ورژن ہے، اور ویل آپ کے آپریٹنگ سسٹم اور CPU کی قسم کے لیے بنایا گیا تھا۔ اگر آپ نے ویل کسی دوسری مشین سے کاپی کیا ہے تو اسے اس مشین پر دوبارہ بنائیں۔

اگر دونوں درست ہوں تو فعال ورچوئل ماحول میں `pip` کو اپ ڈیٹ کریں۔

```bash
python -m pip install --upgrade pip
```

اگر مسئلہ برقرار رہے تو براہِ کرم [ہم سے رابطہ کریں](/ur/help/) اور کمانڈز کا آؤٹ پٹ بھیجیں۔

```bash
python --version
python -m pip --version
```
