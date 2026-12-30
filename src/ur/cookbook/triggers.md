---
translation_locale: ur
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# ٹرگرز {#triggers}

## نتیجہ {#outcome}

لیجر پر ایک چھوٹا پروگرام محفوظ کریں اور اسے بعد میں چلائیں۔ آپ ایک ٹرگر رجسٹر کریں گے جو تین بار چل سکتا ہے، اسے ایک بار چلائیں گے، Applied حتمیت کا انتظار کریں گے، اور کمٹ شدہ بلاک تاریخچے سے اس کی کامیاب تکمیل کی تصدیق کریں گے۔

## پیشگی ضروریات {#prerequisites}

- [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، `./localnet/client.toml` سمیت، اور موجودہ `iroha` CLI۔
- تکمیل کے تاریخچے کے لیے نیٹ ورک کی آپریٹر کلید۔ تیار کردہ نیٹ ورک اسے `./localnet/runtime/operator-signer.key` میں رکھتا ہے۔

اکاؤنٹ کسی خاص اجازت کے بغیر اپنے ٹرگرز رجسٹر کر سکتا ہے، چلا سکتا ہے اور ہٹا سکتا ہے۔ یہ عملی مثال Taira پر چلانے کے لیے `taira.client.toml` استعمال کریں اور تکمیل اس طرح پڑھیں جیسے مرحلہ 3 میں بیان ہے۔

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## مراحل {#steps}

### 1. انسٹرکشنز پر مبنی ٹرگر رجسٹر کریں {#_1-register-an-instruction-backed-trigger}

ٹرگر میں ایک کارروائی، ایک فلٹر جو بتاتا ہے کہ وہ کب چلتا ہے، تکرار کی تعداد، اور ایک مجاز اکاؤنٹ ہوتا ہے۔ `--emit-instructions` کمانڈ کی انسٹرکشنز جمع کرانے کے بجائے دکھاتا ہے، اس لیے آپ CLI کی کسی بھی تحریری کمانڈ کو کارروائی کے طور پر استعمال کر سکتے ہیں۔ لاگ پیغام اس مثال کو مختصر رکھتا ہے:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` ایسا ٹرگر بناتا ہے جو صرف کسی کے کال کرنے پر چلتا ہے۔ دوسرے فلٹرز یہ ہیں: `time`، آغاز کے وقت اور اختیاری وقفے کے لیے، اور `data`، لیجر کے ایونٹس کے لیے، جیسے کسی اکاؤنٹ یا اثاثے میں تبدیلی۔

کارروائی کے اندر کی انسٹرکشنز ٹرگر کے مجاز اکاؤنٹ کے اختیار سے چلتی ہیں۔ جب تک آپ `--authority` نہ دیں، یہ دستخط کنندہ ہی ہوتا ہے۔

### 2. عمل درآمد سے پہلے ڈیکلریشن کا جائزہ لیں {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

ایک اور فیس خرچ کرنے سے پہلے I105 اتھارٹی، عملدرآمد فلٹر، باقی تکرار، اور `executable` میں موجود واحد انکوڈ شدہ ہدایت کی تصدیق کریں۔

### 3. چلائیں اور دونوں سطحوں کا انتظار کریں {#_3-execute-and-wait-for-both-layers}

ٹرانزیکشن اور ٹرگر کی کارروائی کے نتائج الگ الگ ہوتے ہیں۔ `--wait` ٹرانزیکشن کے Applied ہونے تک انتظار کرتا ہے۔ `--trace` بلاک تاریخچے سے ٹرگر کی تکمیل بھی پڑھتا ہے، جس کے لیے آپریٹر کلید درکار ہے:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

جس نیٹ ورک کے آپ آپریٹر نہ ہوں، وہاں کلید اور `--trace` شامل نہ کریں۔ ٹرگر چلانے سے پہلے یہ کمانڈ دوسرے ٹرمینل میں شروع کریں:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust کلائنٹس یہی دو ٹائپ شدہ انسٹرکشنز بناتے ہیں۔ یہاں `client` ایک `iroha::blocking::Client` ہے جو `authority` میں موجود `AccountId` کے طور پر دستخط کرتا ہے:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## تصدیق کریں {#verify}

کمٹ شدہ بلاک تاریخچے سے تکمیل پڑھیں اور تکرار کی کم ہو چکی تعداد دیکھیں:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

کم از کم ایک تکمیل کو کامیابی کی اطلاع دینی چاہیے۔ ٹرگر کو فعال رہنا چاہیے اور اس کے دو عمل درآمد باقی ہونے چاہییں۔ ٹرگر کی کامیاب تکمیل کے بغیر صرف جمع کرانے کی کامیابی کافی تصدیق نہیں۔

کام مکمل ہونے پر ٹرگر ہٹا دیں:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## مسائل کا حل {#troubleshooting}

- `Can't register trigger owned by another account` کا مطلب ہے کہ `--authority` میں دستخط کنندہ کے علاوہ کسی اور اکاؤنٹ کا نام ہے۔ اس کے لیے نامزد اکاؤنٹ کی `CanRegisterTrigger` درکار ہے۔ کسی دوسرے اکاؤنٹ کو آپ کا ٹرگر چلانے کے لیے `CanExecuteTrigger` اور اسے ہٹانے کے لیے `CanUnregisterTrigger` درکار ہے۔
- ممکن ہے کہ ٹرانزیکشن Applied تک پہنچ جائے جبکہ ٹرگر کی کارروائی ناکامی کی اطلاع دے۔ تکمیل کا نتیجہ اور خرابی پڑھیں؛ پھر جانچیں کہ ٹرگر کے مجاز اکاؤنٹ کے پاس اس میں شامل ہر انسٹرکشن کی اجازتیں ہیں یا نہیں۔
- ٹرگر نہ ملنے کا مطلب ہے کہ رجسٹریشن رد ہو گئی تھی یا آپ کوئی دوسرا نیٹ ورک استعمال کر رہے ہیں۔
- آپریٹر کے اختیار سے متعلق خرابی کا مطلب ہے کہ کلیدی فائل موجود نہیں، اس کا پاتھ مطلق نہیں، یا نوڈ یہ کلید قبول نہیں کرتا۔
- تکرار کی تعداد صفر ہونے پر نیٹ ورک ٹرگر ہٹا دیتا ہے۔ اس سے پہلے `trigger mint --id "$TRIGGER_ID" --repetitions 3` سے مزید تکرار شامل کریں، یا ٹرگر دوبارہ رجسٹر کریں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر کال سے چلنے والے ٹرگر کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [پن شدہ کمٹ پر ایونٹس اور ٹرگرز کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [پن شدہ کمٹ پر ٹرگر کی انسٹرکشنز پر عمل درآمد](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [ٹرگرز](/ur/blockchain/triggers.md)
- [ٹرگرز کی مثالیں](/ur/blockchain/trigger-examples.md)
- [ایونٹس](./stream-events.md)
