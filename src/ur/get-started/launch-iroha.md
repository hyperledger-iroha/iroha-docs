---
translation_locale: ur
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# Iroha 3 شروع کریں {#launch-iroha-3}

یہ صفحہ آپ کی مشین پر چار ویلیڈیٹرز کا ایک عارضی Iroha 3 نیٹ ورک شروع کرتا ہے۔ آخر میں آپ کے پاس ایک چلتا ہوا لیجر، رقم رکھنے والا کلائنٹ اکاؤنٹ، اور ایسی کلائنٹ کنفیگریشن ہوگی جسے اس سائٹ کا ہر دوسرا ٹیوٹوریل استعمال کر سکتا ہے۔

آپ کے `PATH` پر [Iroha 3 انسٹال کریں](/ur/get-started/install-iroha.md) والے صفحے کی بائنریز موجود ہونی چاہییں۔ کمانڈز Iroha چیک آؤٹ کی روٹ ڈائریکٹری سے چلائیں۔

نیٹ ورک چلانے کے دو طریقے ہیں:

| طریقہ | کب منتخب کریں |
| --- | --- |
| [تیار کردہ بنڈل](#_1-generate-a-local-multi-peer-network) | جب آپ مقررہ پورٹس، قابلِ مطالعہ کنفیگریشنز اور اپنے اختیار والے اسکرپٹس چاہتے ہوں |
| [منظم نیٹ ورک](#managed-network) | جب آپ ایک کمانڈ سے نیٹ ورک چاہتے ہوں اور اس سے فرق نہ پڑتا ہو کہ اس کی فائلیں کہاں ہیں |

باقی صفحات تیار کردہ بنڈل استعمال کرتے ہیں، کیونکہ اس کے پاتھ اور پورٹس پہلے سے معلوم ہوتے ہیں۔

## 1. کئی پیئرز والا مقامی نیٹ ورک بنائیں {#_1-generate-a-local-multi-peer-network}

چار ویلیڈیٹرز کے لیے کنفیگریشنز اور جینیسس بنائیں:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

پیئرز کی تعداد 4، 7، 10 یا 31 تک کوئی اور `3f + 1` قدر ہونی چاہیے۔ آؤٹ پٹ ڈائریکٹری نئی یا خالی ہونی چاہیے۔ اس میں یہ چیزیں ہوتی ہیں:

| پاتھ | مواد |
| --- | --- |
| `client.toml` | رقم رکھنے والا کلائنٹ اکاؤنٹ؛ یہ XOR میں فیس ادا کرتا ہے (`xor#universal`)، اکاؤنٹس رجسٹر کر سکتا ہے، اور کنٹریکٹس ڈیپلائے کر سکتا ہے |
| `peer0.toml` تا `peer3.toml` | ویلیڈیٹرز کی کنفیگریشنز |
| `nodes/peerN/secrets/`، `nodes/peerN/state/` | ہر ویلیڈیٹر کی نجی کلیدیں اور محفوظ شدہ لیجر |
| `genesis.json`، `genesis.signed.nrt` | جینیسس مینی فیسٹ اور دستخط شدہ جینیسس بلاک |
| `genesis.expected_hash` | نیٹ ورک آئی ڈی، جس سے کلائنٹس اور پیئرز کا مطابقت رکھنا لازم ہے |
| `runtime/operator-signer.key` | صرف آپریٹر کے لیے مخصوص تشخیص کی کلید |
| `start.sh`، `stop.sh` | ویلیڈیٹرز کو شروع اور بند کرنے والے اسکرپٹس |

::: warning
اس ڈائریکٹری میں نجی کلیدیں ہیں۔ اسے ورژن کنٹرول سے باہر رکھیں اور یہ کلیدیں کسی دوسرے نیٹ ورک پر دوبارہ استعمال نہ کریں۔
:::

مقامی نیٹو نیٹ ورک کے فوری ٹیسٹ کے لیے تیار کردہ پیئرز کو براہِ راست شروع کریں:

```bash
bash ./localnet/start.sh
```

اسکرپٹ وہی `iroha3d` استعمال کرتا ہے جو Kagami کے ساتھ بلڈ ہوا تھا۔ کوئی دوسری بائنری استعمال کرنے کے لیے `IROHAD_BIN` سیٹ کریں۔ ہر ویلیڈیٹر اپنا لاگ `./localnet/peerN.log` میں لکھتا ہے۔

ڈیفالٹ تیار کردہ اسٹیک یہ چیزیں فراہم کرتا ہے:

- پیئرز کی P2P پورٹس `1337` تا `1340`
- Torii کی HTTP پورٹس `8080` تا `8083`
- `./localnet/client.toml` پر استعمال کے لیے تیار کلائنٹ کنفیگریشن

## 2. تصدیق کریں کہ نیٹ ورک چل رہا ہے {#_2-verify-that-the-network-is-up}

پہلے پیئر پر اسٹیٹس اینڈ پوائنٹ جانچیں:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` لیجر کی اونچائی ہے، `peers` جڑے ہوئے پیئرز کی گنتی ہے، اور `queue_size` انتظار میں موجود ٹرانزیکشنز کی گنتی ہے۔ ویلیڈیٹرز خالی بلاکس نہیں بناتے، اس لیے غیر مصروف نیٹ ورک پر اونچائی کا ایک ہی رہنا معمول کی بات ہے۔

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

ٹرانزیکشن بھیجنے سے پہلے `Ready` کے جواب کا انتظار کریں۔ [مسائل کا حل →](/ur/help/overview.md)

صرف لیجر کی اونچائی پڑھنے کے لیے یہ استعمال کریں:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

آپ CLI کو فوراً بنڈل میں شامل کلائنٹ کنفیگریشن کے ساتھ استعمال کر سکتے ہیں:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

نئے نیٹ ورک میں `universal.universal` ڈومین پہلے سے موجود ہوتا ہے۔ یہ جاننے کے لیے کہ ویلیڈیٹرز نئے بلاک پر متفق ہوتے ہیں، ایک ٹرانزیکشن بھیجیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

کمانڈ ٹرانزیکشن کے لاگو ہونے تک انتظار کرتی ہے، پھر اس کی رسید دکھاتی ہے۔

::: tip
CLI کا سبق مکمل ہونے تک نیٹ ورک چلنے دیں۔ پھر اسے بند کریں۔

[CLI سے Iroha 3 چلائیں](/ur/get-started/operate-iroha-via-cli.md)
:::

## Iroha چلانے کے دوسرے طریقے {#other-options}

### منظم نیٹ ورک {#managed-network}

`kagami localnet up` کلیدیں اور جینیسس بناتا ہے، چار ویلیڈیٹرز شروع کرتا ہے، اور اس وقت واپس آتا ہے جب چاروں ایک ٹیسٹ ٹرانزیکشن کمٹ کر چکے ہوں:

```bash
kagami localnet up
kagami localnet status
```

آؤٹ پٹ میں نیٹ ورک کا `account` اور `client config` شامل ہوتے ہیں۔ وہ پاتھ `iroha` کلائنٹ کو دیں:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` بعد میں یہی پاتھ دوبارہ دکھاتا ہے۔ فائلیں آپ کے پروجیکٹ سے باہر ایک نجی ڈائریکٹری میں رہتی ہیں، اور ہر Git ریپوزٹری یا Musubi ورک اسپیس کا اپنا الگ اسٹور ہوتا ہے۔ `down` ویلیڈیٹرز کو بند کرتا ہے اور لیجر کو برقرار رکھتا ہے، اس لیے اگلا `up` وہیں سے جاری رہتا ہے جہاں آپ رکے تھے۔ `kagami localnet reset local` اس لیجر کو ریٹائر کر دیتا ہے، اور `kagami localnet logs --peer 0 --follow` کسی ویلیڈیٹر کا لاگ دکھاتا ہے۔

اگر نیٹ ورک کو مقامی اسٹوریج اور پیکج رجسٹری بھی درکار ہو تو اسے بناتے وقت `--with-storage` شامل کریں، مثلاً `kagami localnet up registry --with-storage`۔

### Docker Compose {#docker-compose}

Compose v2 والے Linux پر ایک معاون اسکرپٹ شائع شدہ امیج استعمال کر کے چار ویلیڈیٹرز کا الگ پروجیکٹ تیار کرتا ہے:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

کلائنٹ کنفیگریشن `$HOME/iroha-compose/localnet/client.toml` ہے، اور پورٹس وہی ہیں جو اوپر دیے گئے ہیں۔ اگر نیٹو نیٹ ورک چل رہا ہو تو پہلے اسے بند کریں۔

پہلے سے تیار کردہ بنڈل کے لیے Compose فائل لکھنے کی خاطر `kagami docker` کو اسی Iroha ریویژن کی امیج کے ساتھ استعمال کریں:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

کنٹینرز `localnet/nodes/` کو ماؤنٹ کرتے ہیں، اس لیے ان فائلوں کا مالک کنٹینر کا صارف ہونا چاہیے۔ معاون اسکرپٹ یہ کام آپ کے لیے کر دیتا ہے؛ دستی کمانڈ کے ساتھ آپ کو یہ خود کرنا ہوگا۔

### Nexus پروفائل {#_3-nexus-profile}

`kagami localnet` سے بنایا گیا مقامی نیٹ ورک ایک سادہ ڈیولپر نیٹ ورک ہے۔ SORA Nexus کا طرزِ عمل، مثلاً اس کی لینز اور پروف آف اسٹیک ویلیڈیٹرز، آزمانے کے لیے اس کے بجائے Nexus بنڈل بنائیں:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

اس کی فائلوں کے نام اوپر والے بنڈل جیسے ہی ہیں، اس لیے `./nexus/client.toml` اس کی کلائنٹ کنفیگریشن ہے۔ یہ وہی ڈیفالٹ پورٹس بھی استعمال کرتا ہے۔ پہلے دوسرا نیٹ ورک بند کریں، یا `--base-api-port` اور `--base-p2p-port` سے دوسری پورٹس منتخب کریں۔

سورس ٹری میں `defaults/nexus/config.toml` آپریٹرز کے لیے ایک مثال ہے۔ اس میں کلیدی فائلوں اور جینیسس ہیش کے حوالے ہیں جو آپ کو فراہم کرنے ہوتے ہیں، اس لیے یہ اپنے آپ شروع نہیں ہوتی۔ موجودہ Nexus نیٹ ورک کے لیے پیئر تیار کرنے کی خاطر `kagami wizard` استعمال کریں؛ [SORA Nexus ڈیٹا اسپیسز سے جڑیں](/ur/get-started/sora-nexus-dataspaces.md) دیکھیں۔

## مقامی نیٹ ورک بند کریں {#_4-stop-the-local-network}

تیار کردہ نیٹو مقامی نیٹ ورک کے لیے:

```bash
bash ./localnet/stop.sh
```

Compose پروجیکٹ کے لیے:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

دونوں لیجر کو برقرار رکھتے ہیں۔ نیٹ ورک کو پہلے والی کمانڈ ہی سے دوبارہ شروع کریں۔ خالی لیجر سے آغاز کرنے کے لیے ڈائریکٹری حذف کریں اور نئی بنائیں۔

**منظم نیٹ ورک**

```bash
kagami localnet down
```
