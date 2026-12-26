---
translation_locale: my
translation_source: /cookbook/triggers.md
translation_source_hash: c368fb0f72a5232da9073a69e3e1214ec4f02cfe20e88cff7854a9cfc2324195
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# ထရစ်ဂါများ {#triggers}

## ရရှိမည့်ရလဒ် {#outcome}

ပရိုဂရမ်ငယ်တစ်ခုကို လယ်ဂျာပေါ်တွင် သိမ်းပြီး နောက်မှ လုပ်ဆောင်ပါ။ သုံးကြိမ်အထိ အလုပ်လုပ်နိုင်သည့် ထရစ်ဂါတစ်ခုကို မှတ်ပုံတင်ပြီး တစ်ကြိမ်လုပ်ဆောင်ကာ Applied အပြီးသတ်အတည်ပြုမှုကို စောင့်ရမည်။ ထို့နောက် အပြီးသတ်အတည်ပြုပြီးသော ဘလောက်မှတ်တမ်းမှ အောင်မြင်စွာ ပြီးစီးကြောင်း အတည်ပြုရမည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်၊ `./localnet/client.toml` နှင့် လက်ရှိ `iroha` CLI။
- ပြီးစီးမှုမှတ်တမ်းအတွက် ကွန်ရက်၏ အော်ပရေတာကီး။ ထုတ်လုပ်ထားသည့် ကွန်ရက်က ထိုကီးကို `./localnet/runtime/operator-signer.key` တွင် သိမ်းသည်။

အကောင့်တစ်ခုက အထူးခွင့်ပြုချက် မလိုဘဲ ကိုယ်ပိုင်ထရစ်ဂါများကို မှတ်ပုံတင်၊ လုပ်ဆောင်၊ ဖယ်ရှားနိုင်သည်။ ဤလက်တွေ့နမူနာကို Taira တွင် လုပ်ဆောင်ရန် `taira.client.toml` ကို သုံးပြီး အဆင့် 3 တွင် ဖော်ပြသည့်အတိုင်း ပြီးစီးမှုကို ဖတ်ပါ။

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## အဆင့်များ {#steps}

### 1. ညွှန်ကြားချက်များကို လုပ်ဆောင်သည့် ထရစ်ဂါ မှတ်ပုံတင်ခြင်း {#_1-register-an-instruction-backed-trigger}

ထရစ်ဂါတွင် လုပ်ဆောင်ချက်၊ မည်သည့်အခါ အလုပ်လုပ်ရမည်ကို သတ်မှတ်သည့် စစ်ထုတ်ကိန်း၊ ထပ်လုပ်နိုင်သည့် အကြိမ်ရေနှင့် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့် ပါဝင်သည်။ `--emit-instructions` က ကွန်မန်း၏ ညွှန်ကြားချက်များကို မတင်သွင်းဘဲ ရေးထုတ်ပေးသဖြင့် မည်သည့် CLI ရေးသွင်းကွန်မန်းကိုမဆို လုပ်ဆောင်ချက်အဖြစ် သုံးနိုင်သည်။ ဤနမူနာကို တိုတောင်းစေရန် လုပ်ဆောင်မှုမှတ်တမ်းတွင် မက်ဆေ့ချ်တစ်ခု ရေးသည်။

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

`--filter execute` က တစ်စုံတစ်ဦး ခေါ်သုံးမှသာ အလုပ်လုပ်သည့် ထရစ်ဂါကို ဖန်တီးပေးသည်။ အခြားစစ်ထုတ်ကိန်းများမှာ စတင်ချိန်နှင့် လိုလျှင် ကြားကာလကိုပါ သတ်မှတ်နိုင်သည့် `time` နှင့် အကောင့် သို့မဟုတ် ပိုင်ဆိုင်မှု ပြောင်းလဲခြင်းကဲ့သို့ လယ်ဂျာဖြစ်ရပ်များအတွက် `data` တို့ ဖြစ်သည်။

ထရစ်ဂါ၏ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်က လုပ်ဆောင်ချက်အတွင်းရှိ ညွှန်ကြားချက်များကို ခွင့်ပြုသည်။ `--authority` မထည့်လျှင် ထိုအကောင့်သည် လက်မှတ်ထိုးသူ၏ အကောင့်ဖြစ်သည်။

### 2. မလုပ်ဆောင်မီ ကြေညာချက်ကို စစ်ဆေးခြင်း {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

နောက်ထပ်ဝန်ဆောင်ခ မပေးမီ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်၊ ခေါ်သုံးမှ လုပ်ဆောင်စေသည့် စစ်ထုတ်ကိန်း၊ ထပ်လုပ်နိုင်သေးသည့် အကြိမ်ရေနှင့် လုပ်ဆောင်မှုမှတ်တမ်း ရေးရန် ညွှန်ကြားချက်တစ်ခုတည်း ပါကြောင်း စစ်ဆေးအတည်ပြုပါ။

### 3. လုပ်ဆောင်ပြီး အဆင့်နှစ်ဆင့်လုံး ပြီးသည်အထိ စောင့်ခြင်း {#_3-execute-and-wait-for-both-layers}

ထရန်ဇက်ရှင်နှင့် ထရစ်ဂါလုပ်ဆောင်ချက်တို့၏ ရလဒ်များသည် သီးခြားဖြစ်သည်။ `--wait` က ထရန်ဇက်ရှင် Applied ဖြစ်သည်အထိ စောင့်သည်။ `--trace` က ထရစ်ဂါပြီးစီးမှုကိုလည်း ဘလောက်မှတ်တမ်းမှ ဖတ်ပြီး ထိုသို့ဖတ်ရန် အော်ပရေတာကီး လိုအပ်သည်။

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

သင်က အော်ပရေတာ မဟုတ်သည့် ကွန်ရက်တွင် ကီးနှင့် `--trace` ကို ချန်ထားပါ။ ထရစ်ဂါကို မလုပ်ဆောင်မီ ဒုတိယတာမီနယ်တစ်ခုတွင် ဤကွန်မန်းကို စတင်လုပ်ဆောင်ပါ။

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust ကလိုင်းယင့်များကလည်း ဒေတာအမျိုးအစား သတ်မှတ်ထားသော အလားတူ ညွှန်ကြားချက်နှစ်ခုကို တည်ဆောက်သည်။ ဤနေရာတွင် `client` သည် `authority` ရှိ `AccountId` အဖြစ် လက်မှတ်ထိုးသည့် `iroha::blocking::Client` ဖြစ်သည်။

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

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

အပြီးသတ်အတည်ပြုပြီးသော ဘလောက်မှတ်တမ်းမှ ပြီးစီးမှုကို ဖတ်ပြီး လျော့သွားသည့် ထပ်လုပ်နိုင်သော အကြိမ်ရေကို စစ်ဆေးပါ။

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

ပြီးစီးမှု အနည်းဆုံးတစ်ကြိမ်အတွက် အောင်မြင်ကြောင်း ဖော်ပြရမည်။ ထရစ်ဂါသည် ဆက်လက်အလုပ်လုပ်နိုင်ပြီး လုပ်ဆောင်ရန် နှစ်ကြိမ် ကျန်နေရမည်။ တင်သွင်းမှု အောင်မြင်သော်လည်း ထရစ်ဂါ အောင်မြင်စွာ လုပ်ဆောင်ပြီးစီးခြင်း မရှိလျှင် စစ်ဆေးအတည်ပြုရန် မလုံလောက်ပါ။

လုပ်ဆောင်ပြီးလျှင် ထရစ်ဂါကို ဖယ်ရှားပါ။

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `Can't register trigger owned by another account` ဆိုလျှင် `--authority` တွင် လက်မှတ်ထိုးသူနှင့် မတူသည့် အကောင့်ကို သတ်မှတ်ထားသည်။ ထိုသို့လုပ်ရန် သတ်မှတ်ထားသော အကောင့်အတွက် `CanRegisterTrigger` လိုအပ်သည်။ အခြားအကောင့်က သင့်ထရစ်ဂါကို လုပ်ဆောင်ရန် `CanExecuteTrigger` နှင့် ဖယ်ရှားရန် `CanUnregisterTrigger` လိုအပ်သည်။
- ထရစ်ဂါ၏ လုပ်ဆောင်ချက် မအောင်မြင်ကြောင်း ဖော်ပြသော်လည်း ထရန်ဇက်ရှင်သည် Applied သို့ ရောက်နိုင်သည်။ လုပ်ဆောင်ပြီးစီးချိန်ရှိ ရလဒ်နှင့် အမှားကို ဖတ်ပါ။ ထို့နောက် ထရစ်ဂါထဲတွင် ထည့်ထားသည့် ညွှန်ကြားချက်တစ်ခုစီကို လုပ်ဆောင်ရန် ထရစ်ဂါအတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်၌ ခွင့်ပြုချက် ရှိမရှိ စစ်ဆေးပါ။
- ထရစ်ဂါကို ရှာမတွေ့လျှင် မှတ်ပုံတင်မှု ငြင်းပယ်ခံရခြင်း သို့မဟုတ် အခြားကွန်ရက်ကို သုံးနေခြင်း ဖြစ်သည်။
- အော်ပရေတာလုပ်ပိုင်ခွင့်ဆိုင်ရာ အမှားပြလျှင် ကီးဖိုင်ပျောက်နေခြင်း၊ ၎င်း၏ ဖိုင်လမ်းကြောင်း အပြည့်အစုံ မပေးထားခြင်း သို့မဟုတ် နုဒ်က ကီးကို လက်မခံခြင်း ဖြစ်သည်။
- ထပ်လုပ်နိုင်သည့် အကြိမ်ရေ သုညရောက်လျှင် ကွန်ရက်က ထရစ်ဂါကို ဖယ်ရှားသည်။ ထိုမတိုင်မီ `trigger mint --id "$TRIGGER_ID" --repetitions 3` ဖြင့် အကြိမ်ရေ ထပ်တိုးပါ သို့မဟုတ် ထရစ်ဂါကို ပြန်မှတ်ပုံတင်ပါ။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ခေါ်သုံးမှ လုပ်ဆောင်သည့် ထရစ်ဂါ ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/triggers/by_call_trigger.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဖြစ်ရပ်နှင့် ထရစ်ဂါ ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/events_and_triggers.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ထရစ်ဂါ ညွှန်ကြားချက်များ လုပ်ဆောင်ပုံ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [ထရစ်ဂါများ](/my/blockchain/triggers.md)
- [ထရစ်ဂါ နမူနာများ](/my/blockchain/trigger-examples.md)
- [ဖြစ်ရပ်များ](./stream-events.md)
