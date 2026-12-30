---
translation_locale: ur
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 3 انسٹال کریں {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

اس صفحے میں اصل `hyperledger-iroha/iroha` ورک اسپیس سے Iroha 3 کی ٹول چین اور بائنریز انسٹال کرنے کا موجودہ طریقہ بتایا گیا ہے۔

میزبان پر براہ راست تنصیب کے لیے نیچے دی گئی Rust کی ہدایات پر عمل کریں۔ Docker کے ذریعے چار توثیقی نوڈ چلانے کے لیے [Iroha 3 چلانے کی ہدایات](/ur/get-started/launch-iroha.md#docker-kit) سے شروع کریں۔

## 1. پیشگی ضروریات {#_1-prerequisites}

پہلے یہ چیزیں انسٹال کریں:

- [rustup](https://www.rust-lang.org/tools/install)، تاکہ `rust-toolchain.toml` میں پن شدہ ٹول چین (`1.99.1`) خودکار طور پر انسٹال ہو جائے
- `git`
- اختیاری: کنٹینرز پر چلنے والے مقامی نیٹ ورک کے لیے Linux پر Compose v2 کے ساتھ Docker
- اختیاری: کنٹریبیوٹر چیکس کے لیے Python 3.11 یا اس سے نیا ورژن اور [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. ورک اسپیس کلون کریں {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

چیک آؤٹ میں `make doctor` چلائیں۔ یہ ہر غیر موجود چیز کی فہرست دیتا ہے، اور ساتھ وہ کمانڈ بھی جو اسے انسٹال کرتی ہے۔

### Nix کے ساتھ اختیاری ترقیاتی ماحول {#optional-nix-development-shell}

اگر آپ Nix استعمال کرتے ہیں تو مخزن کی بنیادی ڈائریکٹری سے ماحول کھولیں۔ Fenix، Rust کا مستحکم نسخہ فراہم کرتا ہے جو `rust-toolchain.toml` میں درج نسخے سے مختلف ہو سکتا ہے۔ یہ کمانڈ `flake.lock` کو جوں کا توں رکھتی ہے، اس لیے جن انحصارات کے نسخے متعین نہیں وہ ہر بار بدل سکتے ہیں۔

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

کوئی سہولت شامل کرنے کے لیے [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) میں `devShells.default` تلاش کریں۔ `nativeBuildInputs` کی فہرست میں `pkg-config` کے بعد الگ سطر پر `jq` لکھیں۔ `exit` چلائیں، ماحول دوبارہ کھولیں اور `jq --version` سے نسخہ جانچیں۔

## 3. ورک اسپیس بلڈ کریں {#_3-build-the-workspace}

ڈیمن، کمانڈ لائن کلائنٹ اور نیٹ ورک ٹول ایک ساتھ بلڈ کریں، پھر انہیں اپنے `PATH` میں شامل کریں:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` اپنے ساتھ موجود `iroha3d` کو شروع کرتا اور جانچتا ہے، اس لیے دونوں کو ایک ہی چیک آؤٹ سے بلڈ کریں۔

کنٹریکٹ پیکجز کے لیے Kotodama ٹولز بھی بلڈ کریں:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

آپٹمائزڈ بائنریز کے لیے `--release` شامل کریں اور اس کے بجائے `target/release` استعمال کریں:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

تیار ہونے والی بائنریز `target/debug/` یا `target/release/` میں لکھی جاتی ہیں۔

`cargo build --workspace` ہر کریٹ کو کمپائل کرتا ہے اور تقریباً 20 منٹ لیتا ہے۔ اس کی ضرورت صرف اس وقت ہوتی ہے جب آپ خود Iroha پر کام کر رہے ہوں۔

## 4. انسٹال شدہ ٹولز کی تصدیق کریں {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

عام طور پر آپ یہ بائنریز استعمال کریں گے:

| بائنری | اس کا استعمال |
| --- | --- |
| `iroha3d` | پیئر چلانا |
| `iroha3d_taira` | مقررہ نیٹ ورک ترتیب کے ساتھ Taira ویلیڈیٹر چلانا |
| `iroha` | لیجر پڑھنا، ٹرانزیکشنز جمع کرانا، اور آپریٹر اینڈ پوائنٹس کوئری کرنا |
| `kagami` | مقامی نیٹ ورک شروع کرنا، کنٹریکٹس ڈیپلائے کرنا، اور کلیدیں اور جینیسس بنانا |
| `musubi` | Kotodama کنٹریکٹ پیکجز بلڈ، ٹیسٹ، ڈیپلائے اور کال کرنا |
| `koto` | الگ تھلگ Kotodama سورس فائلیں جانچنا، کمپائل، ٹیسٹ اور فارمیٹ کرنا |

## 5. مقامی نیٹ ورک اور Docker کا اختیاری طریقہ {#_5-optional-localnet-and-docker-path}

Kagami ایسے مقامی نیٹ ورک بناتا ہے جو چیک آؤٹ کیے گئے کوڈ سے مطابقت رکھتے ہیں:

- `kagami localnet up` آپ کے لیے چار ویلیڈیٹرز کا نیٹ ورک شروع کرتا اور سنبھالتا ہے
- `kagami localnet generate` پیئر کنفیگریشنز، دستخط شدہ جینیسس، کلائنٹ کنفیگریشن، اور شروع اور بند کرنے کے اسکرپٹس آپ کی منتخب کردہ ڈائریکٹری میں لکھتا ہے
- `kagami docker` پہلے سے بنائی گئی ڈائریکٹری کے لیے Docker Compose فائل لکھتا ہے

اب [Iroha 3 شروع کریں](/ur/get-started/launch-iroha.md) پر جائیں۔
