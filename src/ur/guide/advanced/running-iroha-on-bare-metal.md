---
translation_locale: ur
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha کو براہِ راست فزیکل سرور پر چلائیں {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

یہ طریقۂ کار اس وقت استعمال کریں جب آپ پیئرز کو Docker Compose کے بجائے براہِ راست ہوسٹس پر چلانا چاہتے ہوں۔ Kagami آپس میں مطابقت رکھنے والے جینیسس، پیئر کنفیگریشنز، کلائنٹ کنفیگریشن، اور شروع اور بند کرنے کے اسکرپٹس لکھتا ہے۔

## 1. بائنریز بلڈ کریں {#_1-build-the-binaries}

اپ اسٹریم Iroha ورک اسپیس سے:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

اس سے یہ بنتے ہیں:

- پیئر ڈیمن کے لیے `target/release/iroha3d`
- CLI کے لیے `target/release/iroha`
- کلیدیں، جینیسس، مقامی نیٹ ورک اور نیٹ ورک بنانے کے لیے `target/release/kagami`

## 2. مقامی نیٹ ورک بنائیں {#_2-generate-a-local-network}

چار پیئرز کا Iroha 3 مقامی نیٹ ورک بنائیں:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

آؤٹ پٹ ڈائریکٹری نئی یا خالی ہونی چاہیے۔ اس کے بعد اس میں تیار کردہ `genesis.json`، `genesis.signed.nrt`، ہر پیئر کی ایک `peerN.toml` فائل، `client.toml`، معاون اسکرپٹس، اور ایک تیار کردہ `README.md` ہوتی ہے جس میں اسی بنڈل کی درست کمانڈز درج ہوتی ہیں۔ ہر پیئر کی کلیدیں اور حالت `nodes/peerN/` میں ہوتی ہیں۔

پیئر `0` پورٹ 8080 پر Torii اور پورٹ 1337 پر P2P فراہم کرتا ہے۔ ہر اگلا پیئر اگلی پورٹ استعمال کرتا ہے۔ انہیں بدلنے کے لیے `--base-api-port` اور `--base-p2p-port` استعمال کریں۔

::: tip

`kagami localnet up` چار ویلیڈیٹرز کا نیٹ ورک بناتا اور شروع کرتا ہے جسے Kagami آپ کے لیے سنبھالتا ہے۔ یہ مختلف بار چلانے کے درمیان لیجر برقرار رکھتا ہے۔ اسے چلانے کے لیے `kagami localnet status`، `logs` اور `down` استعمال کریں، اور اسے ریٹائر کرنے کے لیے `kagami localnet reset <NAME>`۔

:::

## 3. پیئرز شروع کریں {#_3-start-peers}

تیار کردہ عارضی مقامی نیٹ ورک کے لیے تیار کردہ اسکرپٹ استعمال کریں:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

وہ `iroha3d` بائنری منتخب کرنے کے لیے `IROHAD_BIN` سیٹ کریں جسے اسکرپٹ شروع کرتا ہے۔ ہر پیئر اپنا لاگ `peerN.log` میں لکھتا ہے۔

اگر آپ کو ہر پیئر systemd جیسے کسی پروسیس مینیجر سے جوڑنا ہو تو ہر ایک کو `iroha3d --config <file>` سے شروع کریں۔ ہر پیئر کی کنفیگریشن فائل، نجی کلیدیں، اسٹوریج ڈائریکٹری اور پورٹس الگ رکھیں۔

## 4. نیٹ ورک چلائیں {#_4-operate-the-network}

تیار کردہ کلائنٹ کنفیگریشن استعمال کریں:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

تیار کردہ مقامی نیٹ ورک کو اس طرح بند کریں:

```bash
bash ./localnet/stop.sh
```

## 5. پیئرز کو الگ الگ ہوسٹس پر چلائیں {#_5-run-peers-on-separate-hosts}

مقامی نیٹ ورک تمام کلیدیں ایک ہی مشین پر رکھتا ہے، اس لیے اسے صرف ڈیولپمنٹ کے لیے استعمال کریں۔ الگ الگ ہوسٹس کے لیے ہر ہوسٹ پر `kagami node init` اور صرف ایک بار `kagami network create` چلائیں۔ کوئی نجی کلید اپنے ہوسٹ سے باہر نہیں جاتی۔ [پہلے ویلیڈیٹرز بنائیں](/ur/guide/configure/peer-management.md#create-the-first-validators) پر عمل کریں۔

نئے نیٹ ورک کو پہلی بار شروع کرنے کے لیے ایک اضافی فلیگ درکار ہے:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

یہ فلیگ systemd یونٹ میں شامل نہ کریں۔ بعد میں ہر بار شروع کرنے کے لیے صرف یہ استعمال ہوتا ہے:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. پروڈکشن کے لیے نکات {#_6-production-notes}

- پروڈکشن کے لیے نئی نجی کلیدیں بنائیں اور انہیں ریپوزٹری سے باہر محفوظ کریں۔
- ہر پیئر کو ایک ہی `network.toml` اور دستخط شدہ جینیسس فائل دیں، تاکہ ویلیڈیٹرز اور ان کی کلیدوں کی ملکیت کے ثبوتوں پر سب متفق ہوں۔
- جب بھی کوئی فائل بدلی ہو، شروع کرنے سے پہلے ہر بار `iroha3d --config <file> --check-config` چلائیں۔
- اتفاقِ رائے کے حفاظتی ریکارڈز (حالت کی ڈائریکٹری میں `kura-sumeragi-records`) کو بیک اپس سے خارج رکھیں۔ بحال کیا گیا پرانا ریکارڈ ویلیڈیٹر کو دو بار ووٹ دینے کا موقع دے سکتا ہے۔
- لسنر کے ایڈریسز کو ہوسٹ کے مقامی انٹرفیسز سے صرف اس صورت میں باندھیں جب دوسری مشینوں کو پیئر تک رسائی نہیں ہونی چاہیے۔
- Torii تک بیرونی رسائی، بیسک آتھنٹیکیشن، TLS اور درخواستوں کی شرح کی حد کے لیے ریورس پراکسی یا فائر وال استعمال کریں۔
- کسی ایک پیئر پر جینیسس یا ویلیڈیٹرز کی فہرست میں ترمیم نہ کریں۔ یہ نیٹ ورک کی پوری زندگی کے لیے مقرر ہوتے ہیں۔

کنٹینرز میں مقامی ڈیولپمنٹ کے لیے [Iroha 3 شروع کریں](../../get-started/launch-iroha.md) والا Docker Compose ورک فلو استعمال کریں۔
