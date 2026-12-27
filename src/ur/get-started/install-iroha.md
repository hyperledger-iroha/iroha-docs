---
translation_locale: ur
translation_source: /get-started/install-iroha.md
translation_source_hash: ad39f2ce5f237e4844588fb51a51b92c80dffac4ef981f6484fb85cf4e1733c5
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Iroha 3 انسٹال کریں {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

اس صفحے میں Iroha 3 ٹول چین اور بائنری کے لئے موجودہ تنصیب ورک فلو کا احاطہ کیا گیا ہے جو `hyperledger-iroha/iroha` اپ اسٹریم ورک اسپیس کا استعمال کرتے ہوئے ہے۔

## 1۔ ضروریات {#_1-prerequisites}

پہلے ان کو انسٹال کریں:

- [rustup](https://www.rust-lang.org/tools/install)، تاکہ بند `rust-toolchain.toml` ٹولچین (`1.93.1`) خود بخود نصب کیا جائے۔
- `git`
- اختیاری طور پر، Docker اور Docker Compose کے لئے مقامی کثیر نیٹ ورک نوڈ تیز رفتار شروع

## 2۔ ورک اسپیس کو کلون کریں {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

### Nix کے ساتھ اختیاری ترقیاتی ماحول {#optional-nix-development-shell}

اگر آپ Nix استعمال کرتے ہیں تو مخزن کی بنیادی ڈائریکٹری سے ماحول کھولیں۔ Fenix، Rust کا مستحکم نسخہ فراہم کرتا ہے جو `rust-toolchain.toml` میں درج نسخے سے مختلف ہو سکتا ہے۔ یہ کمانڈ `flake.lock` کو جوں کا توں رکھتی ہے، اس لیے جن انحصارات کے نسخے متعین نہیں وہ ہر بار بدل سکتے ہیں۔

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

کوئی سہولت شامل کرنے کے لیے [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) میں `devShells.default` تلاش کریں۔ `nativeBuildInputs` کی فہرست میں `pkg-config` کے بعد الگ سطر پر `jq` لکھیں۔ `exit` چلائیں، ماحول دوبارہ کھولیں اور `jq --version` سے نسخہ جانچیں۔

## 3۔ کام کی جگہ بنانا {#_3-build-the-workspace}

سب کچھ تعمیر کریں:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

ایک چھوٹے سے آپریٹر پر توجہ مرکوز بلڈ کے لئے، صرف اہم بائنری مرتب کریں:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

نتیجے میں بائنریوں کو `target/debug/` یا `target/release/` پر لکھا جاتا ہے.

## تنصیب شدہ ٹولز کی تصدیق کریں {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

چار بائنری آپ عام طور پر استعمال کریں گے ہیں:

- `iroha3d` ایک معیاری نیٹ ورک نوڈ ڈیمون کے لئے
- `iroha3d_taira` کے لئے canonical Taira تصدیق کنندہ لانچر
- `iroha` CLI تک رسائی کے لئے Torii اور آپریٹر کے اختتامی پوائنٹس
- `kagami` چابیاں، پیدائش کے دستاویزات اور مقامی نیٹ پروفائلز کے لئے

## 5۔ اختیاری لوکل نیٹ اور Docker راستہ {#_5-optional-localnet-and-docker-path}

موجودہ ماخذ کی حمایت یافتہ لوکل نیٹ فلو Kagami کے ذریعہ تیار کیا جاتا ہے۔ اس میں نیٹ ورک نوڈ ترتیب ، جینیس آرٹیفیکٹس ، کلائنٹ ترتیب ، مددگار اسکرپٹ اور ایک اختیاری کمپوز فائل لکھی جاتی ہے جو چیک آؤٹ کوڈ سے ملتی ہے:

- `kagami localnet` مقامی نیٹ ورک نوڈ اسکرپٹ کے لئے
- `kagami docker` کے لئے Docker Compose مقامی نیٹ ورک کی ڈائرکٹری سے پیدا

[لانچنگ Iroha 3](/ur/get-started/launch-iroha.md) کے ساتھ جاری رکھیں.
