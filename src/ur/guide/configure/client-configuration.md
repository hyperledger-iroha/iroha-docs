---
translation_locale: ur
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# کلائنٹ کنفیگریشن {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

Iroha کے CLI اور SDK کلائنٹس TOML کنفیگریشن استعمال کرتے ہیں۔ ریپوزٹری میں موجودہ ڈیفالٹ کنفیگریشن `defaults/client.toml` پر ہے؛ تیار کردہ مقامی نیٹ ورکس بھی اپنی آؤٹ پٹ ڈائریکٹری میں مطابقت رکھنے والی `client.toml` لکھتے ہیں۔

::: details کلائنٹ کنفیگریشن کا ٹیمپلیٹ

<<< @/snippets/client.template.toml

:::

## کلائنٹ کنفیگریشن بنائیں {#build-a-client-configuration}

ایک نیٹ ورک کا انتخاب کریں اور ایک ابتدائی ٹیمپلیٹ ڈاؤن لوڈ کریں۔ پلیس ہولڈرز کو اپنی مشین پر تبدیل کریں۔ آپریٹر کے ساتھ چین اور نیٹ ورک کے شناخت کنندگان کی تصدیق کریں۔ نجی کلید کو الگ فائل میں رکھیں۔

<ClientTemplate />

## بنیادی فیلڈز {#core-fields}

کلائنٹ کنفیگریشن کم از کم چین، نیٹ ورک، Torii اینڈ پوائنٹ اور دستخط کرنے والے اکاؤنٹ کی شناخت کرتی ہے:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` وہ چین منتخب کرتا ہے جس سے جمع کرائی گئی ٹرانزیکشنز کا تعلق ہوتا ہے۔
- `network_id_file` میں اس `genesis.expected_hash` فائل کا نام ہوتا ہے جسے Kagami دستخط شدہ جینیسس کے ساتھ لکھتا ہے۔ قدر کو خود فائل میں لکھنے کے لیے `network_id = "hash:..."` استعمال کریں۔ دونوں میں سے ٹھیک ایک سیٹ کریں۔ نیٹ ورک کی آئی ڈی جینیسس بلاک سے آتی ہے، اس لیے یہ ایسے دو نیٹ ورکس میں فرق کرتی ہے جن کی چین آئی ڈی ایک ہو۔
- `network_id` جینیسس سے اخذ کردہ نیٹ ورک شناخت ہے، جس سے ہر دستخط شدہ درخواست بندھی ہوتی ہے۔ `network_id` یا `network_id_file` میں سے عین ایک ترتیب دیں؛ نوڈ یہ قدر `GET /v1/accounts/capabilities` پر فراہم کرتا ہے۔
- `torii_url` پیئر کے Torii HTTP API کی طرف اشارہ کرتا ہے۔
- `[account].chain_discriminant`، [I105 اکاؤنٹ ایڈریسز](/ur/reference/i105.md) کا نیٹ ورک پریفکس منتخب کرتا ہے۔ عوامی SORA نیٹ ورک کے لیے اس کے بجائے `profile = "taira"` یا `profile = "minamoto"` لکھ سکتے ہیں۔
- `[account].public_key` اور اس کی نجی کلید ٹرانزیکشنز پر دستخط کرتی ہیں۔ `private_key_file` اور `private_key` میں سے ٹھیک ایک سیٹ کریں۔ کلیدی فائل ایک عام فائل ہونی چاہیے جسے صرف اس کا مالک پڑھ سکے۔

نامعلوم کلیدیں رد کر دی جاتی ہیں۔ اکاؤنٹ آئی ڈی میں ڈومین نہیں ہوتا، اس لیے `[account]` میں `domain` فیلڈ نہیں ہے۔

اکاؤنٹ کا پہلے سے آن چین موجود ہونا لازم ہے۔ ڈیفالٹ مقامی نیٹ ورک میں یہ کام ساتھ شامل جینیسس مینی فیسٹ کرتا ہے۔

## بنیادی توثیقِ شناخت {#basic-authentication}

اختیاری `[basic_auth]` سیکشن کلائنٹ کی درخواستوں میں HTTP کا `Authorization` ہیڈر شامل کرتا ہے۔ Iroha پیئرز ان اسناد کو براہِ راست نہیں سمجھتے؛ انہیں اس وقت استعمال کریں جب Torii کسی ریورس پراکسی، جیسے Nginx، کے پیچھے ہو۔

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## ٹرانزیکشن کی سیٹنگز {#transaction-settings}

ٹرانزیکشن کا طرزِ عمل `[transaction]` سیکشن سے کنفیگر ہوتا ہے:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` ٹرانزیکشن کی میعاد ہے، ملی سیکنڈز میں۔
- `status_timeout_ms` طے کرتا ہے کہ کلائنٹ ٹرانزیکشن کے اسٹیٹس کا کتنی دیر انتظار کرتا ہے۔
- `nonce = true` کلائنٹ کو نانس شامل کرنے کا کہتا ہے، تاکہ دہرائی گئی ٹرانزیکشنز کے ہیش مختلف ہوں۔

دکھائی گئی قدریں ڈیفالٹ ہیں۔ `time_to_live_ms` کم از کم 1000 ہونا چاہیے، اور `status_timeout_ms`، `time_to_live_ms` سے زیادہ نہیں ہو سکتا۔

کنفیگریشن یہ نہیں بتاتی کہ ٹرانزیکشن فیس کون ادا کرتا ہے۔ CLI کے ساتھ ٹرانزیکشن جمع کرانے والی ہر کمانڈ پر ادا کنندہ چنیں، مثلاً `--fee-payer authority`۔

## ماحولیاتی متغیرات سے قدریں بدلیں {#environment-overrides}

SDK اور CLI یہ متغیرات پڑھتے ہیں۔ جو متغیر سیٹ ہو، وہ فائل کی قدر پر غالب رہتا ہے:

| متغیر | فیلڈ |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect کی قطار کی سیٹنگز {#connect-queue-settings}

`iroha` CLI قطار کی مقامی حالت کے لیے ایک اختیاری `[connect]` سیکشن بھی پڑھتا ہے:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI اس ڈائریکٹری کو [Iroha Connect](/ur/cookbook/wallet-connect.md) کی قطار کی تشخیصی معلومات دیکھنے اور ایکسپورٹ کرنے کے لیے استعمال کرتا ہے۔ ڈیفالٹ `~/.iroha/connect` ہے۔ یہ سیکشن CLI کا ہے: جو پروگرام یہی فائل Rust SDK سے لوڈ کرے، اسے پہلے یہ سیکشن ہٹانا ہوگا۔

## کنفیگریشنز بنائیں {#generating-configurations}

عارضی مقامی نیٹ ورکس کے لیے Kagami کو ترجیح دیں، کیونکہ یہ آپس میں مطابقت رکھنے والی Iroha 3 کنفیگریشنز، جینیسس، اسکرپٹس اور README لکھتا ہے:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

پیئرز کو `bash ./localnet/start.sh` سے شروع کریں، پھر CLI کے ساتھ تیار کردہ `./localnet/client.toml` استعمال کریں:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

الگ الگ مشینوں کے نیٹ ورک کے لیے `kagami network create` آپریٹر اکاؤنٹ کی `client.toml` لکھتی ہے۔ [نیٹ ورک ڈیپلائمنٹ کی کلیدیں](/ur/guide/configure/keys-for-network-deployment.md) دیکھیں۔
