---
translation_locale: ur
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

`iroha3d` معیاری Iroha 3 پیئر ڈیمن ہے۔ Cargo پیکج کا نام `irohad` ہے، اس لیے سورس چیک آؤٹ سے بائنری اس طرح چلائیں:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

یہ صفحہ ان آپشنز کی فہرست دیتا ہے جنہیں آپریٹرز نوڈ شروع کرنے، جانچنے اور بحال کرنے کے لیے استعمال کرتے ہیں۔

عوامی Taira ٹیسٹ نیٹ کے لیے ریلیز امیج `iroha3d_taira` استعمال کرتی ہے۔ یہ وہی CLI قبول کرتا ہے مگر اس کے ساتھ Taira کی کینونیکل چین، ویلیڈیٹر، اسٹوریج اور رن ٹائم دستخط کنندہ کا پروفائل بھی لازم کرتا ہے۔ رن ٹائم کی اسناد کھولے بغیر Taira کنفیگریشن کی توثیق اس طرح کریں:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

کینونیکل Taira پروفائل کی وہ صورت استعمال کریں جس میں آپریٹر نے اصل قدریں بھر دی ہوں؛ ریپوزٹری کے ٹیمپلیٹ میں اب بھی تنصیب کی عارضی قدریں ہیں۔ Taira کی جانچ کرتے وقت عمومی SORA Nexus یا صنعتی SoraFS ترتیبات اس کی جگہ نہ رکھیں۔

## `--config` {#arg-config}

- **قسم:** فائل کا پاتھ
- **متبادل نام:** `-c`

[پیئر کنفیگریشن](/ur/reference/peer-config/index.md) کا پاتھ۔

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **قسم:** فائل کا پاتھ

جینیسس مینی فیسٹ کا اختیاری JSON، جو اتفاقِ رائے کی توثیق میں استعمال ہوتا ہے۔

## `--check-config` {#arg-check-config}

حتمی کنفیگریشن اور دستیاب جینیسس مواد کی توثیق کرتا ہے، پھر نیٹ ورک ساکٹس کھولے بغیر بند ہو جاتا ہے۔ کنفیگریشن اور جینیسس درست ہوں تو ڈیمن `Ready` پرنٹ کرتا ہے، اور اگر کنفیگریشن درست ہو مگر جینیسس بلاک مقامی طور پر دستیاب نہ ہو تو `Pending`۔ حقیقی آغاز کی طرح، اگر SoraNet ٹرانسپورٹ یا اسٹریمنگ کی شناخت موجود نہ ہو تو پہلے وہ بنائی جاتی ہے۔

بلڈ اور کنفیگریشن کی مطابقت کی قدریں ایک JSON آبجیکٹ کی صورت میں پرنٹ کرنے کے لیے `--json` شامل کریں۔

## `--check-storage` {#arg-check-storage}

- **قسم:** فلیگ
- **ان کے ساتھ استعمال نہیں ہو سکتا:** `--check-config`

رکے ہوئے نوڈ کا بلاک اسٹور اسے بدلے بغیر پڑھتا ہے، سب سے نیا محفوظ بلاک ایک JSON آبجیکٹ کی صورت میں پرنٹ کرتا ہے، اور کوئی بلاک پڑھا نہ جا سکے تو خرابی کے ساتھ بند ہوتا ہے۔ یہ جانچ ایسے اسٹور کو رد کر دیتی ہے جو کسی چلتے ہوئے نوڈ کے زیرِ استعمال ہو۔

## `--check-replay` {#arg-check-replay}

- **قسم:** فلیگ
- **ان کے ساتھ استعمال نہیں ہو سکتا:** `--check-config`، `--check-storage`

رکے ہوئے نوڈ کے اسٹور کو ایک عارضی ڈائریکٹری میں کاپی کرتا ہے، وہاں سب سے نیا اسنیپ شاٹ بحال کرتا ہے، اور اس کے بعد کے ہر بلاک پر دوبارہ عمل درآمد کرتا ہے۔ یہ کمانڈ نتیجہ ایک JSON آبجیکٹ کی صورت میں پرنٹ کرتی ہے، اور جب کوئی بلاک اپنا تصدیق شدہ نتیجہ دوبارہ پیدا نہ کرے تو خرابی کے ساتھ بند ہوتی ہے۔ نوڈ اپ گریڈ کرنے سے پہلے اسے نئے `iroha3d` بلڈ کے ساتھ چلائیں۔

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **قسم:** فلیگ

اعلان کرتا ہے کہ اس نوڈ کی اتفاقِ رائے کی کلیدوں نے اس چین کے لیے کبھی دستخط نہیں کیے۔ Sumeragi ہر کلید کے لیے ایک حفاظتی ریکارڈ رکھتا ہے، اور جب تک اسے معلوم نہ ہو کہ یہ ریکارڈ ضائع نہیں ہوا، کسی چیز پر دستخط نہیں کرتا۔ یہ فلیگ صرف ایک بار، نئی کلید کے پہلے آغاز پر دیں۔ ڈیٹا ضائع ہونے کے بعد اسے کبھی نہ دیں۔

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **قسم:** فلیگ
- **ان کے ساتھ استعمال نہیں ہو سکتا:** `--sumeragi-assert-fresh-key` اور جانچ کے آپشنز

بحال کیے گئے حفاظتی ریکارڈز کو الگ رکھ دیتا ہے، تاکہ نوڈ دستخط کرنے سے پہلے اپنی تاریخ دوسرے ویلیڈیٹرز سے جانچ لے۔ یہ فلیگ ایک بار اس وقت دیں جب آپ ان ریکارڈز والی ڈسک امیج بحال یا کلون کریں، یا جب آپ کو یقین نہ ہو۔ `3f + 1` کی کمیٹی میں ایک وقت میں زیادہ سے زیادہ `f` ویلیڈیٹرز بحال کریں۔

## رن ٹائم چیک پوائنٹس {#runtime-checkpoints}

چیک پوائنٹ پیکج نئے نوڈ کو پوری چین پر عمل درآمد کرنے کے بجائے ایک حالیہ حالت سے شروع ہونے دیتا ہے۔

- `--receive-runtime-checkpoint-from <URL>` کسی دوسرے نوڈ کے Torii ایڈریس سے پیکج ڈاؤن لوڈ کرتا ہے، اس کی تصدیق کرتا ہے، اور ایک کاپی پر اگلے بلاک کا ری پلے کرتا ہے۔
- `--runtime-checkpoint-output <NEW_DIRECTORY>` پیکج کے لیے ایک نئی نجی ڈائریکٹری منتخب کرتا ہے۔
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` اس وقت API ٹوکن فراہم کرتا ہے جب دوسرا نوڈ اسے لازم رکھتا ہو۔
- `--check-replay --export-runtime-checkpoint <HEIGHT>` اس نوڈ کے محفوظ رکھے ہوئے چیک پوائنٹ سے پیکج بناتا ہے۔

یہ کمانڈز نوڈ شروع نہیں کرتیں۔

## `--trace-config` {#arg-trace-config}

- **قسم:** فلیگ
- **ماحولیاتی متغیر:** `TRACE_CONFIG`

کنفیگریشن کی تہیں پڑھتے اور پارس کرتے وقت ٹریس لاگز فعال کرتا ہے۔

## `--config-blake3` {#arg-config-blake3}

- **قسم:** 64 ہندسوں کا ہیکسا ڈیسیمل BLAKE3 ڈائجسٹ
- **درکار ہے:** `--config`

لازم کرتا ہے کہ کنفیگریشن فائل کے بائٹس دیے گئے ڈائجسٹ سے مطابقت رکھیں۔ سالمیت سے منسلک فائل میں تمام تہیں یکجا ہونی چاہییں؛ اس میں `extends` نہیں ہو سکتا۔

## `--terminal-colors` {#arg-terminal-colors}

- **قسم:** بولین، جو `--terminal-colors=true` یا `--terminal-colors=false` کی شکل میں دیا جاتا ہے
- **ڈیفالٹ:** ٹرمینل کی صلاحیت کی خودکار شناخت
- **ماحولیاتی متغیر:** `TERMINAL_COLORS`

ANSI رنگوں والا آؤٹ پٹ کنٹرول کرتا ہے۔

## `--language` {#arg-language}

- **قسم:** اسٹرنگ

ڈیمن کے پیغامات میں سسٹم کی زبان کی جگہ دوسری زبان مقرر کرتا ہے۔

## `--sora` {#arg-sora}

- **قسم:** فلیگ
- **ماحولیاتی متغیر:** `IROHA_SORA_PROFILE`

SoraFS، SoraNet ہینڈ شیک اور کئی لینز والے اتفاقِ رائے میں استعمال ہونے والا SORA Nexus پروفائل فعال کرتا ہے۔ آپ کی صریح طور پر کنفیگر کی ہوئی SORA Nexus ٹوپولوجی برقرار رہتی ہے۔ Taira لانچر ہمیشہ اسی فلیگ کے ساتھ چلایا جاتا ہے۔

## FastPQ کی حسبِ ضرورت قدریں {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` اور `--fastpq-poseidon-mode <MODE>` صرف `cpu` یا `gpu` قبول کرتے ہیں۔ باقی آپشنز ٹیلی میٹری کے لیبلز بدلتے ہیں:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

مثال کے طور پر:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## آف لائن ایکسپورٹس اور مشقیں {#offline-exports-and-rehearsals}

یہ آپشنز نیٹ ورک آپریٹرز اور آڈیٹرز کے لیے ہیں۔ ان میں سے کوئی بھی نوڈ شروع نہیں کرتا۔ جہاں جدول میں کچھ اور نہ لکھا ہو، یہ `--check-replay` کے ساتھ چلتے ہیں، جو رکے ہوئے نوڈ کے اسٹور کی کاپی پر کام کرتا ہے۔

| آپشن | نتیجہ |
| --- | --- |
| `--export-taira-history` | Taira کا ری پلے انڈیکس اور اصل بلاکس، ایک نئی نجی ڈائریکٹری میں |
| `--attest-runtime-floor <HEIGHT>` | محفوظ رکھے گئے چیک پوائنٹ کے بارے میں ایک دستخط شدہ بیان؛ یہ الگ عمل ہے اور `--check-replay` کے ساتھ نہیں چل سکتا |
| `--rehearse-sorafs-repair`، `--repair-execution-time-ms` | عارضی حالت پر SoraFS کی مرمت کی دستخط شدہ ٹرانزیکشن چلاتا ہے |
| `--rehearse-taira-activation`، `--rehearse-taira-sponsor-stage`، `--rehearse-taira-keyed-state` | Taira کی شیڈول شدہ تبدیلیاں عارضی حالت پر ایک بار استعمال ہونے والی کلیدوں کے ساتھ چلاتا ہے |
| `--recover-stock-row`، `--stock-row-output` | ایک Stock سیشن کا عوامی ثبوت |
| `--runtime-addition-review-request`، `--runtime-addition-review-output` | SoraFS کے مجاز اکاؤنٹس کے اپ گریڈ کے لیے معائنے کا پیکج |
| `--world-payout-export-request`، `--world-payout-export-output` | فیس کا ایک موجودہ ریکارڈ، ان حالت اور حتمیت کے ثبوتوں کے ساتھ جو اس کی تائید کرتے ہیں |
| `--ironwood-context-export-request`، `--ironwood-context-export-output` | Ironwood کی حالت کے اصل ریکارڈز، صرف آپریٹر کے لیے |
| `--fee-evidence-anchor-range`، `--fee-evidence-anchor`، `--fee-evidence-anchor-sha256`، `--fee-evidence-output` | فیس کے تصدیق شدہ ریکارڈز سے بنایا گیا ٹرسٹ اینکر یا ثبوت |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | `--check-config` کے ساتھ جانچتا ہے کہ اکاؤنٹ جینیسس کے بعد SoraCloud سروسز ڈیپلائے کر سکتا ہے |

مشق اپنی تبدیلیاں ضائع کر دیتی ہے۔ یہ کسی بلاک پر دستخط نہیں کرتی اور کچھ شائع نہیں کرتی۔

## خودکار طور پر تیار کردہ مدد {#generated-help}

پن شدہ `iroha3d` بلڈ کی مکمل ہیلپ یہ ہے:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

اپنے چیک آؤٹ کی ہیلپ دیکھنے کے لیے یہ چلائیں:

```shell
iroha3d --help
```
