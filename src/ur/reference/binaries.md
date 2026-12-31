---
translation_locale: ur
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha بائنریز کے ساتھ کام کرنا {#working-with-iroha-binaries}

یہ صفحہ بتاتا ہے کہ Iroha کا ہر پروگرام کیا کرتا ہے اور اسے کیسے بلڈ کیا اور چلایا جاتا ہے۔

Iroha 3 میں آپریٹر کا ورک فلو چار بنیادی بائنریز کے گرد گھومتا ہے:

- پیئر ڈیمن چلانے کے لیے [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad)
- Taira ویلیڈیٹر کے کینونیکل لانچر کے لیے `iroha3d_taira`
- CLI اور آپریٹر کمانڈز کے لیے [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli)
- کلیدوں، جینیسس، مقامی نیٹ ورکس اور پروفائلز کے لیے [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami)

ریپوزٹری میں مخصوص کاموں کے ٹولز بھی شامل ہیں:

| بائنری | مقصد |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama پیکجز](/ur/guide/tutorials/musubi.md) کا انتظام |
| `koto` | Kotodama کنٹریکٹس کمپائل اور ٹیسٹ کرنا، اور ایڈیٹرز کو زبان کی سپورٹ فراہم کرنا |
| `iroha_monitor` | ٹرمینل سے کئی پیئرز پر نظر رکھنا |
| `izanami` | آزمائشی پیئرز کے نیٹ ورک پر [کیاس ٹیسٹس](/ur/guide/advanced/chaos-testing.md) چلانا |

## سورس سے بلڈ کریں {#build-from-source}

اپ اسٹریم ورک اسپیس کی روٹ ڈائریکٹری سے:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

اس کے بعد ریلیز بائنریز `target/release/` میں دستیاب ہوتی ہیں۔

`kagami` اور `iroha3d` کو ایک ہی چیک آؤٹ سے بلڈ کریں۔ `kagami localnet up` اپنے ساتھ موجود `iroha3d` بائنری چلاتا ہے اور کسی مختلف سورس والی بائنری کو رد کر دیتا ہے۔

دستیاب کمانڈز دیکھنے کے لیے:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## ریپوزٹری سے براہِ راست چلائیں {#run-directly-from-the-repository}

اگر آپ کچھ بھی گلوبل طور پر انسٹال نہیں کرنا چاہتے تو `cargo run` استعمال کریں:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker امیج {#docker-image}

اپ اسٹریم ورک اسپیس چیک آؤٹ کیے گئے کوڈ سے مطابقت رکھنے والی Docker Compose فائلیں بنانے کے لیے `kagami localnet generate` اور `kagami docker` استعمال کرتا ہے۔ امیج کو اسی Git ریویژن سے بلڈ ہونا چاہیے جس سے Kagami ہوا ہے۔ مقامی ٹیگ کے ساتھ ایک امیج بلڈ کریں:

```bash
docker build -t hyperledger/iroha:dev .
```

CLI کو کنٹینر میں چلائیں:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami کو کنٹینر میں چلائیں:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

پیئرز شروع کرنے کے لیے پہلے مقامی نیٹ ورک اور Compose فائل تیار کریں:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` کی فائلوں میں نجی کلیدیں ہوتی ہیں۔ کنٹینر میں ڈیمن چلانے والی یوزر آئی ڈی کو نوڈ ڈائریکٹریوں کا مالک ہونا چاہیے۔ Linux پر `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` پروجیکٹ کو درست ملکیت کے ساتھ تیار کرتا ہے۔

ایک ہی نظرثانی سے بنی بائنری فائلوں کے ساتھ Docker میں چار توثیقی نوڈ بنانے اور چلانے کے لیے [لانچ Iroha 3](/ur/get-started/launch-iroha.md#docker-kit) کی ہدایات پر عمل کریں۔

اگر آپ کو کنٹینرز کی ضرورت نہیں تو `kagami localnet up` چار ویلیڈیٹرز کا نیٹ ورک براہِ راست شروع کرتا اور سنبھالتا ہے۔

## مجھے کون سی بائنری استعمال کرنی چاہیے؟ {#which-binary-should-i-use}

- جب آپ عوامی Taira ویلیڈیٹر ریلیز سے باہر پیئرز شروع کر رہے ہوں یا چلا رہے ہوں تو `iroha3d` استعمال کریں۔
- `iroha3d_taira --sora` صرف Taira ویلیڈیٹر کی کینونیکل ڈیپلائمنٹ کے لیے استعمال کریں؛ یہ Taira کی چین، اسٹوریج اور رن ٹائم دستخط کنندہ کا پروفائل نافذ کرتا ہے۔ یہ صرف Unix سسٹمز پر چلتا ہے۔
- جب آپ کو لیجر کی کوئری کرنی ہو، ٹرانزیکشنز جمع کرانی ہوں یا آپریٹر اینڈ پوائنٹس کا معائنہ کرنا ہو تو `iroha` استعمال کریں۔
- جب آپ کو کلیدیں، جینیسس مینی فیسٹس، پروفائل بنڈلز یا مقامی نیٹ ورک کی فائلیں درکار ہوں تو `kagami` استعمال کریں۔
