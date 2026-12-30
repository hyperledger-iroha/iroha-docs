---
translation_locale: my
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Kotodama ဘာသာစကား လမ်းညွှန်ခရီး {#kotodama-language-tour}

Kotodama သည် `.ko` source ကို Iroha Virtual Machine (IVM) အတွက် `.to` bytecode အဖြစ် compile လုပ်သည်။ `seiyaku` ဆိုသည်မှာ အမည်ပေးထားသော အများသုံး entrypoint များ၊ ရေရှည်တည်တံ့သော state နှင့် အတိအလင်း ဝင်ရောက်ခွင့် စည်းမျဉ်းများ ပါရှိသည့် ဖြန့်ချိထားသော စာချုပ်ဖြစ်သည်။ `module` တွင် package တစ်ခုက export လုပ်နိုင်သော ပြန်လည်အသုံးပြုနိုင်သည့် source ကြေညာချက်များ ပါဝင်သည်။

Source unit တစ်ခုချင်းစီအတွက် `koto` compiler ကို သုံးပြီး `Musubi.toml`၊ dependency များနှင့် target အများအပြား ပါသော project များအတွက် [Musubi](./musubi.md) ကို သုံးပါ။ Compiler၊ SDK နှင့် နိုဒ်တို့၏ ABI V1 နှင့် gas စည်းမျဉ်းများ ကိုက်ညီစေရန် ၎င်းတို့ကို တူညီသော source revision မှ တည်ဆောက်ပါ။ Iroha checkout တစ်ခုတွင် compiler ကို `cargo run -p kotodama_toolchain --bin koto --` အဖြစ် လုပ်ဆောင်ပါ သို့မဟုတ် အောက်ပါ command များက ယူဆထားသည့်အတိုင်း တည်ဆောက်ထားသော `koto` binary ကို သင့် `PATH` ပေါ်တွင် ထားပါ။

## အပြည့်အစုံသော စာချုပ် {#a-complete-contract}

`counter.ko` အဖြစ် သိမ်းထားပါ-

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

စစ်ဆေးပါ၊ ပုံစံချပါ၊ compile လုပ်ပြီး ၎င်း၏ အများသုံး interface ကို စိစစ်ပါ:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

ပုံသေ build ၏ profile မှာ `dev` ဖြစ်ပြီး output များသည် `target/kotodama/dev` အောက်သို့ ရောက်သည်- `counter.to`၊ `counter.manifest.json` နှင့် source map ပါဝင်သော ဟက်ရှ်ကီးဖြင့် အမည်ပေးထားသည့် sidecar ဖိုင်များ။ `.to` artifact သည် နိုဒ်က လက်ခံသော interface ကို ချိတ်ဆက်သည်။ ၎င်း၏ manifest နှင့် source map တို့သည် ကိရိယာများအား ထို artifact အတိအကျအပေါ် ခေါ်ဆိုမှုများကို ကုဒ်သွင်းရန်နှင့် မအောင်မြင်မှုများကို ရှင်းပြရန် ခွင့်ပြုသည်။

ဖြန့်ချိထားသော စာချုပ်မိတ္တူ သည် ၎င်း၏ `hajimari` အစပြုလုပ်ဆောင်ချက် ပြီးဆုံးသည်အထိ စောင့်ဆိုင်းဆဲ အခြေအနေတွင် ရှိနေသည်။ ထိုလုပ်ဆောင်ချက် ကို လုပ်ဆောင်သော အကောင့်သည် ဖြန့်ချိထားသော စာချုပ်လိပ်စာနှင့် ထိုလုပ်ဆောင်ချက်၏ အတိအကျ သတ်မှတ်ထားသော ရွေးချယ်အမည်အတွက် [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) ခွင့်ပြုချက် လိုအပ်သည်။ စာချုပ်မိတ္တူ ၏ လက်ရှိ အကောင့်ပိုင်ရှင်သည် `increment` ကို ခေါ်နိုင်သော အကောင့်များထံ ဖြန့်ချိထားသော လိပ်စာအတွက် `Increment` ကို `CanUseContractPermission` အဖြစ် ပေးအပ်နိုင်သည်။ ထိုသို့ ပေးအပ်ထားသည့် ခွင့်ပြုချက်ကို ကိုင်ဆောင်သူကလည်း ၎င်းကို အခြားအကောင့်သို့ လွှဲအပ်နိုင်သည်။ `current` ၏ ကြေညာချက်တွင် `authorize(anyone)` ဟု အတိအလင်း ဖော်ပြထားသောကြောင့် မည်သူမဆို ၎င်းကို ခေါ်နိုင်သည်။ ဖြန့်ချိထားသော လိပ်စာတစ်ခုအတွက် ပေးအပ်ချက်သည် ဘိုက်ကုဒ် တူညီစွာ လည်ပတ်နေသော်လည်း အခြားလိပ်စာကို မဖွင့်ပေးပါ။

## တံဆိပ်တပ်ထားတဲ့ စကားလုံးများ {#the-branded-keywords}

Romaji နှင့် kanji အတွဲတစ်ခုစီသည် keyword တစ်ခုတည်း ဖြစ်သည်။ စာလုံးပေါင်းများကို လွတ်လပ်စွာ ရောနှောသုံးပါ။ ပုံစံချခြင်းသည် သင်ရေးသားထားသော စာလုံးပေါင်းကို ထိန်းသိမ်းသည်။

| Romaji | Kanji | စာချုပ်တွင် အဓိပ္ပာယ် |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |စာချုပ်ကြေညာချက် |
| `kotoage` | `言挙げ` | အများသုံး ပြောင်းလဲမှု entrypoint |
| `hajimari` | `始まり` | ကနဦး အသက်သွင်း hook |
|`kaizen` |`改善` |အစားထိုးကုဒ် ရွှေ့ပြောင်းမှု hook |

အများသုံး ဖတ်ရှုမှုအတွက် `view fn` ကို၊ သီးသန့် helper အတွက် `fn` ကို သုံးပါ။ View ၏ သန့်စင်မှုကို helper ခေါ်ဆိုမှုများမှတစ်ဆင့်လည်း စစ်ဆေးသည်။ သက်တမ်းစက်ဝန်း hook များသည် runtime က ထိန်းချုပ်သော ခွင့်ပြုချက်ကို သုံးပြီး source `authorize` clause မရှိပါ။

Editor သည် စာလုံးပေါင်း နှစ်မျိုးလုံးကို ရှင်းပြသည်။ Terminal က တူညီသော ဝေါဟာရစာရင်းကို ပေးသည်:

```sh
koto explain kotoage
koto explain 言挙げ
```

## ကြေညာချက်များနှင့် ခေါ်ဆိုမှုများ {#declarations-and-calls}

ကြေညာချက်များတွင် type ကို ရှေ့ဆုံးတွင် ထားသည်- `int amount`။ ခေါ်ဆိုမှုများသည် argument ကို ၎င်း၏ ကြေညာထားသော parameter label ဖြင့် အမည်ပေးသည်- `amount: 30`။ သီးသန့် function ခေါ်ဆိုမှုများသည် နေရာအလိုက် argument များကိုလည်း လက်ခံသည်။ အခြားစာချုပ်သို့ ခေါ်ဆိုမှုများတွင် label တိုင်း လိုအပ်သည်။ ခွင့်ပြုချက် clause သည် `authorize(anyone) -> int` တွင်ကဲ့သို့ return type မတိုင်မီ လာသည်။

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` သည် ပြောင်းလဲ၍မရသော binding ကို ဖန်တီးသည်။ `var` သည် တန်ဖိုးပြန်သတ်မှတ်ခြင်းကို ခွင့်ပြုသည်။ State မှ ဖတ်ယူထားသော ဒေသတွင်း record ကို ပြင်ဆင်ခြင်းသည် ၎င်းကို အလိုအလျောက် မသိမ်းဆည်းပါ။ ပြင်ဆင်ထားသော record ကို ၎င်း၏ scalar state slot သို့မဟုတ် `StateMap` entry သို့ ပြန်ရေးပါ။

စစ်ဆေးထားသော integer များအတွက် `int`၊ အပေါင်းအနုတ်ပါသော ဒဿမတန်ဖိုးများအတွက် `decimal` နှင့် အနုတ်မဟုတ်သော ပမာဏများအတွက် `quantity` ကို သုံးပါ။ ဂဏန်းသင်္ချာသည် တိတ်တဆိတ် wrap မဖြစ်သလို floating point သို့လည်း မပြောင်းပါ။ `int` စားခြင်းသည် ရလဒ်ကို သုညဘက်သို့ ဖြတ်တောက်သည်။ အတိအကျရလဒ်ကို ကိုယ်စားမပြုနိုင်သော `decimal` သို့မဟုတ် `quantity` စားခြင်းသည် typed ကိန်းဂဏန်း fault ဖြင့် ရပ်တန့်သည်။ ပတ်လည်ဖြတ်ခြင်းသည် အက်ပ်စည်းမျဉ်း၏ အစိတ်အပိုင်းဖြစ်သည့်အခါ အတိအလင်း rounding လုပ်ဆောင်ချက်ကို သုံးပါ။ JSON API နယ်နိမိတ်များတွင် ဤကိန်းဂဏန်းတန်ဖိုးများသည် ဒဿမ string များ ဖြစ်သည်။

## Nominal enum များ {#nominal-enums}

အကန့်အသတ်ရှိသော အက်ပ်တန်ဖိုးအတွက် သာမန် `enum` ကို သုံးပါ။ Variant တစ်ခုစီတွင် အတိအလင်း သုညမဟုတ်သော ကုဒ်ရှိသည်။ ကြေညာသည့် အစီအစဉ်သည် ၎င်း၏ အထောက်အထား (identity) ကို မဆုံးဖြတ်ပါ။ Match တစ်ခုသည် variant တိုင်းကို တစ်ကြိမ်တိတိ ဖုံးလွှမ်းရမည်။

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

မတူသော ကြေညာချက်များမှ type များသည် ၎င်းတို့၏ variant အမည်များနှင့် ကုဒ်များ တူညီနေသော်လည်း ကွဲပြားစွာ ရှိနေသည်။ Enum တန်ဖိုးများသည် record များ၊ option များ၊ result များ၊ ကန့်သတ်ထားသော list များနှင့် သိမ်းဆည်းထားသော state တွင် ပေါ်နိုင်သည်။ JSON ခေါ်ဆိုမှုများသည် ဥပမာ `{"status":"Paused"}` ကဲ့သို့ variant အမည်အတိအကျကို သုံးပြီး ကိန်းဂဏန်းကုဒ် သို့မဟုတ် qualified source expression ကို ပယ်ချသည်။ လက်မှတ်ထိုးထားသော manifest သည် သာမန် enum များကို `enum_types` တွင် မှတ်တမ်းတင်သည်။ အက်ပ် error များတွင် ၎င်းတို့၏ ကိုယ်ပိုင် ကတ်တလောက် ရှိသည်။

## မတွေ့ရှိသော တန်ဖိုးများနှင့် အသုံးချမှုအမှားများ {#missing-values-and-application-errors}

`Option<T>` သည် မရှိခြင်းကို အတိအလင်း ဖော်ပြသည်။ `StateMap.get(key)` သည် option တစ်ခုကို ပြန်ပေးသည်။ အက်ပ်၏ စည်းမျဉ်းအတိုင်း match၊ အတိအလင်း ပုံသေတန်ဖိုး သို့မဟုတ် `.expect(Error::Variant)` ကို သုံးပါ။ `Option::none` သည် ရှိနေသော unit တန်ဖိုးနှင့် ကွဲပြားသည်။ `.unwrap_or(value)` ၏ ပုံသေ argument ကို ချက်ချင်း အကဲဖြတ်သည်။ `.expect(error)` သည် ၎င်း၏ error expression ကို မအောင်မြင်သည့်အခါမှသာ အကဲဖြတ်သည်။

`error enum` သည် အတိအလင်း သုညမဟုတ်သော ကုဒ်များဖြင့် nominal အက်ပ်မအောင်မြင်မှုများကို ကြေညာသည်။ `require(condition, Error::Variant)` သည် အခြေအနေ false ဖြစ်ပါက ရပ်စဲသည်။ ပယ်ချမှုသည် error type နှင့် variant အတိအကျကို ခွဲခြားဖော်ပြသည်။ `Result<T, E>` သည် entrypoint တစ်ခုအား ပြန်လည်ကုစားနိုင်သော အက်ပ် error ကို ပြန်ပေးခွင့်ပြုသည်။ ၎င်း၏ error payload သည် သာမန် enum အပါအဝင် ပံ့ပိုးထားသော တန်ဖိုး type မည်သည့်အမျိုးအစားမဆို ဖြစ်နိုင်သည်။ `require` သို့မဟုတ် `.expect` ဖြင့် ပယ်ချမှု ပြုလုပ်ရန် `error enum` variant တစ်ခု လိုအပ်သည်။

အများသုံး ပြောင်းလဲမှုတစ်ခုမှ အပြင်ဘက် `Result::err` ကို ပြန်ပေးခြင်းသည် အောင်မြင်ခဲ့သော nested ခေါ်ဆိုမှုများ အပါအဝင် ထိုခေါ်ဆိုမှု၏ state နှင့် တန်းစီထားသော အကျိုးသက်ရောက်မှုများကို ပြန်လှည့်သည်။ Error တန်ဖိုး၊ သုံးစွဲပြီးသော gas နှင့် ဖတ်ရှုမှု dependency များ ကျန်ရှိနေသည်။ ပြန်ပေးသော အခြားတန်ဖိုးတစ်ခုအတွင်းရှိ `Result` သည် သာမန်ဒေတာ ဖြစ်သည်။ သီးသန့် helper များသည် သာမန် တန်ဖိုး semantics ကို ထိန်းထားသည်။

## Authority နှင့် ထိန်းသိမ်းမှု {#authority-and-custody}

Entrypoint ခွင့်ပြုချက်သည် entrypoint ကို မည်သူ ခေါ်ဆိုနိုင်သည်ကို ထိန်းချုပ်သည်။ လယ်ဂျာ လုပ်ဆောင်ချက်များသည် လုပ်ဆောင်နေသော စာချုပ် subject ပေါ်တွင် ၎င်းတို့၏ ကိုယ်ပိုင်ခွင့်ပြုချက်များကိုလည်း စစ်ဆေးသည်။ `Increment` ကို ပေးအပ်ခြင်းသည် ငွေလွှဲရန် သို့မဟုတ် အခြားသူ၏ metadata ကို ပြောင်းရန် ခွင့်ပြုချက် မပေးပါ။

`context::authority()` သည် တိုက်ရိုက် ခေါ်ဆိုသူကို ခွဲခြားဖော်ပြသည်။ Nested စာချုပ်ခေါ်ဆိုမှုတွင် ၎င်းသည် ခေါ်ဆိုသော စာချုပ်၏ subject ဖြစ်သည်။ လက်ရှိ စာချုပ်၏ ကိုယ်ပိုင် subject အတွက် `context::seiyaku_subject()` ကို သုံးပါ။ Runtime သည် view များ အပါအဝင် အသက်ဝင်နေပြီးသား စာချုပ်လိပ်စာသို့ ခေါ်ဆိုမှုများကို ပယ်ချပြီး nesting ကို ခေါ်ဆိုမှု 32 ခုအထိ ကန့်သတ်သည်။

အက်ပ် role များအတွက် ကြေညာထားသော instance ခွင့်ပြုချက်များကို သုံးပါ။ အက်ပ်က လိုအပ်သည့်အခါ အတိအလင်း `import permission` သည် မျှဝေသုံး chain ခွင့်ပြုချက်တစ်ခုကို ချိတ်ဆက်သည်။ မည်သည့် string မဆိုသည် ခွင့်ပြုချက် မူဝါဒ မဟုတ်ပါ။

## Typed စာချုပ်ခေါ်ဆိုမှုများနှင့် ဖြစ်ရပ်များ {#typed-contract-calls-and-events}

သင်ခေါ်ဆိုလိုသော စာချုပ်၏ `.to` artifact အပြည့်အစုံကို import လုပ်ပါ။ Import path သည် source ဖိုင်နှင့် နှိုင်းယှဉ်ထားသော လမ်းကြောင်းဖြစ်ပြီး ၎င်း၏ package ပိုင် source စာရင်းတွင် ရှိနေသည်။ ဥပမာ `pool.to` ကို source ဘေးတွင် ထားရှိပါက ခေါ်ဆိုသော `seiyaku` အတွင်း `import seiyaku "pool.to" as Pool;` ဟု ကြေညာပါ။ ပြောင်းလဲမှုပြုသော function အတွင်း လိပ်စာကို ချိတ်ဆက်ပြီး import လုပ်ထားသော method ကို ခေါ်ပါ:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

Compiler သည် method အမည်များ၊ label များ၊ argument type များနှင့် return type များကို လက်ခံထားသော ထို artifact နှင့် တိုက်ဆိုင်စစ်ဆေးသည်။ Runtime တွင် လိပ်စာသည် တူညီသော ကုဒ်ဟက်ရှ်နှင့် entrypoint သို့ ဖြေရှင်းရမည်။ ထို့ကြောင့် ခေါ်ခံရသူ၏ ကုဒ်ကို အစားထိုးလျှင် ခေါ်ဆိုသူများကို ၎င်း၏ artifact အသစ်ဖြင့် ပြန်လည်တည်ဆောက်ရန် လိုအပ်သည်။ ရည်ညွှန်းချက်သည် opaque ဖြစ်သည်။ Type မပါသော selector သို့မဟုတ် JSON payload အစား ၎င်း၏ လက်ခံထားသော method များကို သုံးပါ။

View တစ်ခုသည် အခြား view ကို ခေါ်နိုင်သည်။ ပြောင်းလဲမှုပြုသော entrypoint သည် view သို့မဟုတ် ပြောင်းလဲမှုတစ်ခုကို ခေါ်နိုင်သည်။ Nested ခေါ်ဆိုမှုတိုင်းသည် ခေါ်ခံရသူ၏ သက်တမ်းစက်ဝန်းနှင့် ခွင့်ပြုချက် စည်းမျဉ်းများကို ပြဋ္ဌာန်းသည်။ အသုံးပြုသူ type များသည် နယ်နိမိတ်ကို ဖြတ်ကျော်ရာတွင် ၎င်းတို့၏ nominal အထောက်အထား အပြည့်အစုံကို ထိန်းထားသည်။ `Pool` ကိုယ်တိုင် ကြေညာသော အများသုံး type အတွက် `Pool::Receipt` ကို၊ ၎င်း၏ `Data` module က ကြေညာသော ရှင်းလင်းသည့် အများသုံး type အတွက် `Pool::Data::Receipt` ကို သုံးပါ။ ပဋိပက္ခဖြစ်သော dependency ဗားရှင်းများအတွက် အထောက်အထား အတိအကျကို အတိအလင်း ချိတ်ဆက်ပါ:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

အထက်ပါ counter သည် `Incremented` ကို ကြေညာပြီး အောင်မြင်သော update ပြီးနောက် ၎င်းကို ထုတ်လွှတ်သည်။ လက်မှတ်ထိုးထားသော interface သည် ဖြစ်ရပ် schema ကို ပုံသေသတ်မှတ်သည်။ Commit ဖြစ်သော ထုတ်လွှတ်မှုတစ်ခုစီသည် စာချုပ်လိပ်စာ၊ ကုဒ်ဟက်ရှ်၊ entrypoint၊ ခေါ်ဆိုသူနှင့် schema နှင့် ချိတ်ထားသော payload ကို ထုတ်လွှတ်သည့် အစီအစဉ်အတိုင်း မှတ်တမ်းတင်သည်။ မအောင်မြင်သော သို့မဟုတ် ပြန်လှည့်ခံရသော ခေါ်ဆိုမှုသည် ၎င်း၏ ထုတ်လွှတ်မှုများကို တစ်ခုမျှ မထုတ်ပြန်ပါ။

## စာချုပ်ကို စစ်ဆေးပါ {#test-the-contract}

ဤဖိုင်ကို `counter.ko` ဘေးတွင် `counter.test.ko` အဖြစ် သိမ်းဆည်းပါ:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

စမ်းသပ်မှု argument များသည် သာမန် typed တန်ဖိုးများ ဖြစ်သည်- `step: 3` သည် integer ဖြစ်ပြီး cursor သို့မဟုတ် nominal record သည် ခေါ်ဆိုမှုတစ်လျှောက် ၎င်း၏ type ကို ထိန်းထားသည်။ Compiler သည် စမ်းသပ်မှုများ မလုပ်ဆောင်မီ ပျောက်နေသော၊ ပိုနေသော၊ type မှားနေသော သို့မဟုတ် စာလုံးပေါင်းမှားနေသော argument များကို ပယ်ချသည်။ စမ်းသပ်မော်ဂျူးရှိ သီးသန့် helper function များသည် `test::` builtin များကိုလည်း ခေါ်နိုင်သောကြောင့် ပြင်ဆင်မှုကို မျှဝေသုံးနိုင်သည်။ စာချုပ်၏ ကိုယ်ပိုင် helper များ မခေါ်နိုင်ပါ။

စမ်းသပ်မှုတစ်ခုစီသည် ၎င်း၏ ကိုယ်ပိုင် စမ်းသပ်ဒေတာမှ စတင်သည်။ `actor("owner")` သည် ၎င်း၏ alias နှင့် ရွေးချယ်ထားသော chain discriminant မှ စမ်းသပ်အကောင့်တစ်ခုကို deterministic နည်းဖြင့် ဆင်းသက်ရယူသည်။ ဤအကောင့်များသည် ဒေသတွင်း စမ်းသပ်ဒေတာ ဖြစ်သည်။ အသက်သွင်းခြင်းသည် အတိအလင်း ဖြစ်သည်- `hajimari` မပြီးဆုံးမီ သာမန်ခေါ်ဆိုမှုများသည် သက်တမ်းစက်ဝန်း ပယ်ချမှုကို အစီရင်ခံသည်။ စမ်းသပ်မှု အစီရင်ခံစာများတွင် gas နှင့် cycle အရေအတွက်များနှင့် source တည်နေရာများ ပါဝင်သည်။ မအောင်မြင်သော `test::assert_eq` သည် ပြသနိုင်ပါက အမှန်တကယ်နှင့် မျှော်မှန်းထားသော တန်ဖိုးများကိုလည်း အစီရင်ခံသည်။ Trace များသည် ပြောင်းလဲသွားသော register များနှင့် statement တည်နေရာများကို inline လုပ်ပြီးနောက် helper မူလများ အပါအဝင် ပြသည်။

စမ်းသပ်ဒေတာ ထိန်းချုပ်မှုများမှာ:

|လုပ်ဆောင်ချက် |ရည်ရွယ်ချက်|
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | Deterministic သို့မဟုတ် အတိအလင်း ခွဲခြားသတ်မှတ်ထားသော စမ်းသပ် actor ကို မှတ်ပုံတင်သည်။ |
| `caller(account)` | ကနဦး ခေါ်ဆိုသူကို ရွေးချယ်သည်။ actor alias ကိုလည်း လက်ခံသည်။ |
| `register_account(account)` | Canonical အကောင့် အထောက်အထားကို ကြိုတင်ထည့်သွင်းသည်။ |
| `register_account_alias(alias, account[, dataspace])` | Alias ကို အကောင့်နှင့် ချိတ်ဆက်ပြီး လိုအပ်ပါက ၎င်း၏ စမ်းသပ်ဒေတာ အကောင့်ကို ဖန်တီးသည်။ |
| `register_domain(domain)` | Domain တစ်ခုကို ကြိုတင်ထည့်သွင်းသည်။ |
| `register_asset_definition(asset_definition[, mintability])` | ပိုင်ဆိုင်မှု သတ်မှတ်ချက်တစ်ခုကို ကြိုတင်ထည့်သွင်းသည်။ |
| `set_balance(account, asset_definition, amount)` | စမ်းသပ်ဒေတာအတွင်း အကောင့်တစ်ခုကို ငွေဖြည့်သည်။ |
| `set_account_metadata(account, key, value)` | အကောင့် metadata ကို ကြိုတင်ထည့်သွင်းသည်။ |
| `grant_permission([account,] permission)` | အကောင့် သို့မဟုတ် ကနဦး ခေါ်ဆိုသူထံ လယ်ဂျာ ခွင့်ပြုချက်တစ်ခု ပေးအပ်သည်။ |
| `grant_seiyaku_permission(account, permission)` | Target instance ၏ ကြေညာထားသော ခွင့်ပြုချက်တစ်ခုကို ပေးအပ်သည်။ |
| `grant_seiyaku_lifecycle_permission(account, hook)` | ကြေညာထားသော သက်တမ်းစက်ဝန်း hook တစ်ခုသို့ ဝင်ရောက်ခွင့် ပေးအပ်သည်။ |
| `grant_seiyaku_effect_permission(permission)` | Target စာချုပ် subject အား လယ်ဂျာ ခွင့်ပြုချက်တစ်ခု ပေးသည်။ |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Target subject အား ထိုပိုင်ဆိုင်မှု လက်ကျန်ကို လွှဲပြောင်းခွင့်ပြုသည်။ ကွန်ရက်တစ်ခုလုံးသုံး လက်ကျန်အတွက် `dataspace` ကို ချန်ထားပါ။ |
| `state_set(path, value)` | Target instance အောက်တွင် ကုဒ်သွင်းထားသော ရေရှည်တည်တံ့သည့် တန်ဖိုးတစ်ခုကို ကြိုတင်ထည့်သွင်းသည်။ |
| `upgrade_from("previous.to")` | ကြိုတင်ထည့်သွင်းထားသော ယခင် state ကို စစ်ဆေးပြီး လက်ရှိ target ကို အစားထိုးကုဒ်အဖြစ် အဆင့်သင့်ပြင်ဆင်သည်။ |
| `vrf_epoch_seed(epoch, seed)` | Epoch အတိအကျ တစ်ခု၏ 32-byte VRF seed ကို ထည့်သွင်းသည်။ Seed မထည့်ထားသော epoch များ မရှိဘဲ ကျန်ရစ်သည်။ |
| `public_input(name, value)` | ကုဒ်သွင်းထားသော အများသုံး input envelope တစ်ခုကို ပေးသည်။ |

ရွှေ့ပြောင်းမှု စမ်းသပ်မှုအတွက် `upgrade_from` မတိုင်မီ ယခင် scalar တန်ဖိုးများကို ကြိုတင်ထည့်သွင်းပြီး ယခင် artifact အပြည့်အစုံကို စမ်းသပ်မှု၏ source စာရင်းထဲ ထည့်ထားပါ။ ထို့နောက် အစားထိုးကုဒ်ပေါ်တွင် `kaizen` ကို ခေါ်ပါ။ မကိုက်ညီသော သိမ်းဆည်းထားသည့် schema များကို ပယ်ချသည်။ မအောင်မြင်သော ရွှေ့ပြောင်းမှုများသည် စောင့်ဆိုင်းဆဲ အကူးအပြောင်းကို ထိန်းထားပြီး ၎င်းတို့၏ အကျိုးသက်ရောက်မှုများကို ပြန်လှည့်သောကြောင့် စမ်းသပ်မှုသည် ပြင်ဆင်ထားသော ပြန်ကြိုးစားမှုကို စစ်ဆေးနိုင်သည်။

## ရေရှည်တည်တံ့သော ပြောင်းလဲမှုများနှင့် စစ်ဆေးတွေ့ရှိချက်များ {#durable-changes-and-diagnostics}

ကုဒ်ကို အစားထိုးခြင်းသည် သိမ်းဆည်းထားသော state ကို ထိန်းသိမ်းသည်။ Upgrade စစ်ဆေးမှုသည် ဖယ်ရှားထားသော သို့မဟုတ် type ပြောင်းထားသော သိမ်းဆည်းထားသည့် field များကို ပယ်ချသည်။ အသစ်ထည့်ထားသော map များသည် ဗလာအဖြစ် စတင်သည်။ အသစ်ထည့်ထားသော scalar state သည် ရွှေ့ပြောင်းမှု မပြီးဆုံးမီ `kaizen` နှင့် မှန်ကန်သော ကနဦးတန်ဖိုး လိုအပ်သည်။ မအောင်မြင်သော ရွှေ့ပြောင်းမှုသည် ပြန်ကြိုးစားရန် အကူးအပြောင်းကို စောင့်ဆိုင်းအဖြစ် ထိန်းထားသည်။ ဖြန့်ချိခြင်းမပြုမီ အစားထိုးကုဒ်ကို ယခင် artifact အပြည့်အစုံနှင့် တိုက်ဆိုင်စစ်ဆေးပါ:

```sh
koto build --upgrade-from previous.to counter.ko
```

Compiler သည် စစ်ဆေးတွေ့ရှိချက် ကုဒ်ကို ၎င်း၏ source အပိုင်းအခြားနှင့် ပြင်ဆင်ချက် ရရှိနိုင်ပါက ယင်းနှင့်အတူ အစီရင်ခံသည်။ ရှင်းလင်းချက်အတွက် `koto explain CODE` ကို သုံးပါ။ LSP စစ်ဆေးတွေ့ရှိချက်များ၊ command-line စစ်ဆေးမှုများနှင့် စမ်းသပ်မှု compile လုပ်ခြင်းတို့သည် compiler တစ်ခုတည်းကို မျှဝေသုံးသည်။

Runtime ၏ fault များတွင် ပိတ်ထားသော fault အမျိုးအစား၊ ကုဒ်ဟက်ရှ်၊ entrypoint အထောက်အထားနှင့် လုပ်ဆောင်မှု နေရာ ပါဝင်သည်။ ကိုက်ညီသော source map သည် ညွှန်ကြားချက် offset ကို source သို့ ဖြေရှင်းပေးသည်။ Nested မအောင်မြင်မှုများသည် မူလစတင်သော စာချုပ်၏ တည်နေရာကို ထိန်းထားသည်။ Nominal အက်ပ် ပယ်ချမှုများသည် VM fault များနှင့် သီးခြား ရှိနေသည်။

စံသတ်မှတ်ချက် ရည်ညွှန်းချက်မှာ သတ်မှတ်ထားသော [Kotodama V1 ဘာသာစကား သတ်မှတ်ချက်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md) ဖြစ်သည်။ `koto --help` နှင့် `koto <command> --help` တို့သည် option တိုင်းကို ဖော်ပြသည်။ [Musubi ပက်ကေ့ချ်များ](./musubi.md)၊ [Determinism နှင့် ကျပန်းဖြစ်မှု သင်ခန်းစာ](./randomness.md) နှင့် [စမတ်စာချုပ် သက်တမ်းစက်ဝန်း](../../blockchain/smart-contracts.md) ဖြင့် ဆက်လက်လေ့လာပါ။
