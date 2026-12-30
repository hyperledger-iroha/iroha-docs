---
translation_locale: ur
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Docker کنٹینر میں Iroha کو ہاٹ ری لوڈ کریں {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

ہاٹ ری لوڈ صرف مقامی ڈیبگنگ کے لیے استعمال کریں۔ عام مقامی ڈیولپمنٹ کے لیے امیج دوبارہ بلڈ کرنے یا تیار کردہ Docker Compose اسٹیک کو Kagami کے نئے بنڈل سے دوبارہ شروع کرنے کو ترجیح دیں۔

ایک ہی نظرثانی سے بنی بائنری فائلوں کے ساتھ Docker میں چار توثیقی نوڈ بنانے اور چلانے کے لیے [لانچ Iroha 3](/ur/get-started/launch-iroha.md#docker-kit) کی ہدایات پر عمل کریں۔

## پیئر کی بائنری بدلیں {#replace-the-peer-binary}

اپ اسٹریم ورک اسپیس سے Linux ڈیمن بائنری بلڈ کریں۔ ٹارگٹ کو امیج کے CPU کی قسم اور C لائبریری سے مطابقت رکھنی چاہیے، مثلاً:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

اسے پیئر کے چلتے ہوئے کنٹینر میں کاپی کریں، پھر اس کنٹینر کو ری اسٹارٹ کریں:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

تمام پیئرز کو Iroha کا ایک ہی ریویژن چلانا چاہیے۔ مختلف پروٹوکول یا عمل درآمد کی مختلف پالیسی والے پیئرز ایک دوسرے سے جڑنے سے انکار کر دیتے ہیں۔

کنٹینر کے نام کی تصدیق کے لیے `docker ps` استعمال کریں۔ تیار کردہ اسٹیک میں پیئرز کے کنٹینر `./docker-compose.yml` میں متعین ہوتے ہیں۔

## عارضی نیٹ ورک میں جینیسس دوبارہ کمٹ کریں {#recommit-genesis-in-a-disposable-network}

پیئر جینیسس کو صرف اس وقت کمٹ کرتا ہے جب اس کی اسٹوریج خالی ہو۔ عارضی Docker نیٹ ورک کے لیے اسٹیک بند کریں، پرانا بنڈل اس کی حالت سمیت حذف کریں، نیا بنڈل بنائیں اور دوبارہ شروع کریں:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

اس سے پرانے نیٹ ورک کا لیجر حذف ہو جاتا ہے۔ Compose فائل کو بنڈل کی ڈائریکٹری سے باہر رکھیں، جیسا کہ دکھایا گیا ہے۔ `kagami docker` صرف BLS-normal ویلیڈیٹرز کو سپورٹ کرتا ہے، اور `localnet generate` کا ڈیفالٹ بھی یہی ہے۔

جس نیٹ ورک کی حالت محفوظ رکھنا لازم ہو، اس پر جینیسس کو نہ بدلیں۔

## اپنی کنفیگریشن استعمال کریں {#use-custom-configuration}

پیئر کنفیگریشن TOML میں ہوتی ہے۔ تیار کردہ بنڈل میں ہر پیئر کی ایک فائل ہوتی ہے، `peer0.toml` سے `peer3.toml` تک۔ Compose فائل ان میں سے ہر ایک کو اس کے ہیش سمیت اپنے اندر شامل کرتی ہے، اور پیئر کی کلیدیں اور حالت `./localnet/nodes/` سے ماؤنٹ کرتی ہے۔

کوئی سیٹنگ بدلنے کے لیے `./localnet` میں پیئر کی فائل میں ترمیم کریں، `kagami docker` کو `--force` کے ساتھ دوبارہ چلائیں، اور اسٹیک دوبارہ شروع کریں۔ کنٹینر کے اندر موجود نقل میں ترمیم نہ کریں۔ تیار کردہ فائلیں ایک ساتھ رکھیں: نوڈ ایسی کنفیگریشن رد کر دیتا ہے جو اس کے دستخط شدہ جینیسس سے مطابقت نہ رکھتی ہو۔
