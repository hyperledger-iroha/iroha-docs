---
translation_locale: ar
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# المحفزات {#triggers}

## النتيجة {#outcome}

خزّن برنامجًا صغيرًا في دفتر الأستاذ وشغّله لاحقًا. ستسجّل محفزًا يجوز أن يعمل ثلاث مرات، وتنفّذه مرة واحدة، وتنتظر نهائية Applied، وتتأكد من اكتماله بنجاح من سجل الكتل المعتمدة.

## المتطلبات المسبقة {#prerequisites}

- شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، مع `./localnet/client.toml` والإصدار الحالي من `iroha` CLI.
- مفتاح مشغّل الشبكة، لقراءة سجل الاكتمال. وتخزّنه الشبكة المولّدة في `./localnet/runtime/operator-signer.key`.

يجوز للحساب تسجيل محفزاته وتشغيلها وإزالتها من دون إذن خاص. ولتشغيل الوصفة على Taira، استخدم `taira.client.toml` واقرأ الاكتمال كما هو موضّح في الخطوة 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## الخطوات {#steps}

### 1. تسجيل محفز ينفّذ تعليمات {#_1-register-an-instruction-backed-trigger}

للمحفز إجراء، وعامل تصفية يحدد متى يعمل، وعدد مرات تكرار، وحساب تفويض. ويطبع `--emit-instructions` تعليمات الأمر بدلًا من إرسالها، لذا يمكنك استخدام أي عملية كتابة في CLI إجراءً للمحفز. وتُبقي رسالة السجل هذا المثال صغيرًا:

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

ينشئ `--filter execute` محفزًا لا يعمل إلا عندما يستدعيه أحد. وعاملا التصفية الآخران هما `time`، لوقت بدء وفترة تكرار اختيارية، و`data`، لأحداث دفتر الأستاذ مثل تغيّر حساب أو أصل.

يفوّض حساب تفويض المحفز التعليمات الموجودة داخل الإجراء. وهو الموقّع ما لم تمرّر `--authority`.

### 2. فحص التعريف قبل التنفيذ {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

تأكد من الجهة المخوّلة بمعرّف I105، وفلتر التنفيذ، والتكرارات المتبقية، والتعليمة المُرمَّزة الوحيدة في `executable` قبل دفع أي رسوم أخرى.

### 3. التنفيذ وانتظار الطبقتين {#_3-execute-and-wait-for-both-layers}

للمعاملة ولإجراء المحفز نتيجتان منفصلتان. ينتظر `--wait` إلى أن تصبح المعاملة Applied. ويقرأ `--trace` أيضًا اكتمال المحفز من سجل الكتل، وهو ما يحتاج إلى مفتاح المشغّل:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

على شبكة لست مشغّلًا فيها، لا تضع المفتاح ولا `--trace`. وابدأ هذا الأمر في طرفية ثانية قبل تنفيذ المحفز:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

يبني عملاء Rust التعليمتين نفسيهما محددتي النوع. وهنا `client` كائن `iroha::blocking::Client` يوقّع بصفة `AccountId` الموجود في `authority`:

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

## التحقق {#verify}

اقرأ الاكتمال من سجل الكتل المعتمدة وافحص عدد مرات التكرار بعد إنقاصه:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

يجب أن يبلّغ حدث اكتمال واحد على الأقل عن النجاح. ويجب أن يبقى المحفز نشطًا مع عمليتي تنفيذ متبقيتين. ولا يكفي للتحقق إرسال ناجح من دون اكتمال ناجح للمحفز.

أزل المحفز عند الانتهاء:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعني `Can't register trigger owned by another account` أن `--authority` يسمّي حسابًا غير حساب الموقّع. ويتطلب ذلك `CanRegisterTrigger` للحساب المسمّى. ويحتاج حساب آخر إلى `CanExecuteTrigger` لتشغيل محفزك وإلى `CanUnregisterTrigger` لإزالته.
- قد تصل المعاملة إلى Applied بينما يبلّغ إجراء المحفز عن إخفاق. اقرأ نتيجة الاكتمال والخطأ؛ ثم تحقق من أذونات حساب تفويض المحفز لكل تعليمة مضمّنة.
- يعني تعذّر العثور على محفز أن التسجيل رُفض أو أنك تستخدم شبكة مختلفة.
- يعني خطأ بشأن صلاحية المشغّل أن ملف المفتاح مفقود، أو أن مساره ليس مطلقًا، أو أن العقدة لا تقبل المفتاح.
- عندما يصل عدد مرات التكرار إلى الصفر، تزيل الشبكة المحفز. أضف مزيدًا منها قبل ذلك باستخدام `trigger mint --id "$TRIGGER_ID" --repetitions 3`، أو سجّل المحفز من جديد.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل المحفز الذي يعمل بالاستدعاء عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [اختبارات تكامل الأحداث والمحفزات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [تنفيذ تعليمات المحفزات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [المحفزات](/ar/blockchain/triggers.md)
- [أمثلة المحفزات](/ar/blockchain/trigger-examples.md)
- [الأحداث](./stream-events.md)
