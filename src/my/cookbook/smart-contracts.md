---
translation_locale: my
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# စမတ်စာချုပ် တည်ဆောက်ပြီး တပ်ဆင်လည်ပတ်ခြင်း {#build-and-deploy-a-smart-contract}

## ရရှိမည့်ရလဒ် {#outcome}

Kotodama စာချုပ်ငယ်တစ်ခု ရေးပါ။ သင့်ကွန်ပျူတာတွင် စမ်းသပ်ပြီး စက်တွင်းကွန်ရက်၌ တပ်ဆင်လည်ပတ်ကာ ခေါ်သုံးပါ။ ဤစာချုပ်က နှုတ်ဆက်သည့် အကြိမ်ရေကို လယ်ဂျာအခြေအနေတွင် ရေတွက်မှတ်သားသည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- ကုဒ်ပြင်ဆင်မှုမှတ်တမ်း `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` အတိုင်း ရယူထားသော Iroha မူရင်းကုဒ်မိတ္တူ လိုအပ်သည်။ အတူတည်ဆောက်ထားသည့် `kagami`၊ `iroha3d` နှင့် `iroha` တို့ သင့် `PATH` တွင် ရှိရမည်။ [Iroha ထည့်သွင်းခြင်း](/my/get-started/install-iroha.md) ကို ကြည့်ပါ။
- ထိုစာမျက်နှာမှ `koto` ကွန်ပိုင်လာ။
- `jq`.

ငွေဖြည့်ထားသော အကောင့်ရှိရန် မလိုပါ။ သင်တပ်ဆင်လည်ပတ်ချိန်တွင် `kagami` က ငွေဖြည့်ထားသော ဆော့ဖ်ဝဲရေးသားသူအကောင့် ပါသည့် စက်တွင်းကွန်ရက်ကို ဖန်တီးပေးသည်။

အောက်ပါကိရိယာများက အလုပ်ကို ခွဲဝေလုပ်ဆောင်သည်။

| ကိရိယာ | အသုံးပြုပုံ |
| --- | --- |
| `koto` | Kotodama ဖိုင်တစ်ခုချင်းကို စစ်ဆေး၊ စမ်းသပ်၊ ရေးပုံပြင်ဆင်ပြီး ကွန်ပိုင်လုပ်ရန် |
| `kagami contract` | စက်တွင်းကွန်ရက်တွင် စာချုပ်များကို တပ်ဆင်လည်ပတ်ပြီး ခေါ်သုံးရန် |
| `musubi` | စာချုပ်ကို ပက်ကေ့ချ်အဖြစ် စီမံပြီး Taira သို့မဟုတ် အခြားကွန်ရက်တွင် တပ်ဆင်လည်ပတ်ရန် |
| `iroha contract` | စက်တွင်း၌ ဘိုက်ကုဒ်အမှား ရှာပြင်ရန်နှင့် မည်သည့်ကွန်ရက်ရှိ စာချုပ်ကိုမဆို ဖတ်ရန် |

## အဆင့်များ {#steps}

### 1. စာချုပ်ရေးခြင်း {#_1-write-the-contract}

သင့် Git ကုဒ်သိုလှောင်ရာတွင် ဖိုင်တွဲတစ်ခု ဖန်တီးပြီး ဤဖိုင်ကို `contracts/hello.ko` အဖြစ် သိမ်းပါ။ ယင်းမှာ Iroha ကုဒ်သိုလှောင်ရာမှ [`hello` နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) ဖြစ်သည်။

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| အဓိကစကားလုံး | အဓိပ္ပာယ် |
| --- | --- |
| `seiyaku` | စာချုပ်တစ်ခု |
| `state` | တစ်ကြိမ်ခေါ်သုံးပြီး နောက်တစ်ကြိမ် မခေါ်မီအထိ လယ်ဂျာက သိမ်းထားသည့် တန်ဖိုး |
| `hajimari` | ကနဦးအခြေအနေ သတ်မှတ်သည့် ဖန်ရှင်။ တစ်ကြိမ်သာ အလုပ်လုပ်သည် |
| `kotoage fn` | ထရန်ဇက်ရှင်က ခေါ်သုံးသည့် အများသုံးဖန်ရှင်။ အခြေအနေကို ပြောင်းလဲနိုင်သည် |
| `view fn` | အခြေအနေကို ဖတ်ရုံသာ ဖတ်သည့် အများသုံးဖန်ရှင်။ ထရန်ဇက်ရှင် မလိုပါ |
| `authorize(anyone)` | ဖန်ရှင်ကို ခေါ်သုံးခွင့်ရှိသူ။ အများသုံးဖန်ရှင်တိုင်းတွင် ဖော်ပြရမည် |

Kotodama ကို Iroha Virtual Machine (IVM) အတွက် ဘိုက်ကုဒ်အဖြစ် ကွန်ပိုင်လုပ်သည်။ WASM သို့မဟုတ် EVM အတွက် မူရင်းကုဒ်ရေးသည့် ဘာသာစကား မဟုတ်ပါ။

### 2. စမ်းသပ်ခြင်း {#_2-test-it}

စမ်းသပ်ချက်များကို စာချုပ်အမည် ဖော်ပြထားသည့် သီးခြားမော်ဂျူးတွင် ထားသည်။ ဤဖိုင်ကို `tests/hello.test.ko` အဖြစ် သိမ်းပါ။

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

စာချုပ်ကို စစ်ဆေးပြီး စမ်းသပ်ချက်ကို လုပ်ဆောင်ပါ။ စမ်းသပ်ချက်က ကွန်ပိုင်လုပ်ထားသော စာချုပ်ကို ကွန်ရက်မသုံးဘဲ စက်တွင်း IVM တွင် လုပ်ဆောင်သည်။

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. ကွန်ပိုင်လုပ်ပြီး ဘိုက်ကုဒ်ကို စစ်ဆေးခြင်း {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` က သင့်အစား ကွန်ပိုင်လုပ်ပေးသည်။ အမှန်တကယ် ထုတ်လုပ်ထားသည့်ဖိုင်ကို ပြန်စစ်လိုလျှင် သို့မဟုတ် အမှားရှာကိရိယာတွင် စတင်ခေါ်သုံးရာနေရာတစ်ခုကို လုပ်ဆောင်လိုလျှင် ဖိုင်ကို ကိုယ်တိုင်တည်ဆောက်ပါ။

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` ဖိုင်သည် ဘိုက်ကုဒ်ဖြစ်သည်။ အကြောင်းအရာဖော်ပြချက်ဖိုင်တွင် စတင်ခေါ်သုံးရာနေရာများ၊ ၎င်းတို့၏ အာဂျူမန့်များနှင့် ခေါ်သုံးခွင့်ရှိသူများကို စာရင်းပြထားသည်။ နောက်ပိုင်း၌ ဖိုင်နှစ်ခုလုံး မူရင်းကုဒ်နှင့် ကိုက်ညီနေဆဲဖြစ်ကြောင်း အတည်ပြုရန် ကွန်မန်းကို `--verify` ဖြင့် ထပ်လုပ်ပါ။ မည်သည့်ဒေတာကိုမျှ ရေးသွင်းမည် မဟုတ်ပါ။

### 4. စက်တွင်းကွန်ရက်တွင် တပ်ဆင်လည်ပတ်ခြင်း {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` က မူရင်းကုဒ်ကို ကွန်ပိုင်လုပ်၊ ဘိုက်ကုဒ်ကို တင်၊ အကြောင်းအရာဖော်ပြချက်ဖိုင်ကို မှတ်ပုံတင်ပြီး လက်တွေ့ခေါ်သုံးနိုင်မည့် စာချုပ်တစ်ခု ဖန်တီးသည်။ ထရန်ဇက်ရှင်တစ်ခုစီကို သင့်ကွန်ပျူတာ၌ လက်မှတ်ထိုးပြီး Applied ဖြစ်သည်အထိ စောင့်သည်။ စာချုပ်က `Hello::universal` အမည်ပွားကို ရရှိသည်။ ယင်းသည် `universal` ဒေတာနေရာရှိ ၎င်း၏အမည်ဖြစ်သည်။

တပ်ဆင်လည်ပတ်ခြင်း လမ်းတစ်ဝက်တွင် ရပ်သွားလျှင် `kagami contract saved` က ၎င်း၏မှတ်တမ်းကို စာရင်းပြသည်။ မူလလက်မှတ်ထိုးထားသည့် ထရန်ဇက်ရှင်များဖြင့် ဆက်လုပ်ရန် `kagami contract deploy --resume <JOURNAL>` ကို လုပ်ဆောင်ပါ။

### 5. ကနဦးအခြေအနေ သတ်မှတ်ပြီး ခေါ်သုံးခြင်း {#_5-initialize-and-call-it}

တပ်ဆင်လည်ပတ်ချိန်တွင် `hajimari` ကို မလုပ်ဆောင်ပါ။ သင်ကိုယ်တိုင် ၎င်းကို မလုပ်ဆောင်မချင်း စာချုပ်က အခြားခေါ်သုံးမှုတိုင်းကို ငြင်းပယ်သည်။

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

ခေါ်သုံးမှုတစ်ကြိမ်စီသည် ဝန်ဆောင်ခပေးရသည့် ထရန်ဇက်ရှင်တစ်ခု ဖြစ်သည်။ `--max-fee` က သင်ပေးရန် သဘောတူသည့် အများဆုံးပမာဏကို သတ်မှတ်သည်။ မူလသတ်မှတ်ချက်မှာ ကွန်ရက်ဝန်ဆောင်ခအတွက် သုံးသည့် ပိုင်ဆိုင်မှု ယူနစ် 1000 ဖြစ်သည်။ ခေါ်သုံးမှု Applied ဖြစ်ပြီးနောက် `--readback` က အခြေအနေဖတ်သည့် ဖန်ရှင်ကို လုပ်ဆောင်ပြီး ရလဒ်ကို ရေးထုတ်သည်။

အာဂျူမန့်များကို JSON အော့ဘ်ဂျက်တစ်ခုတည်းအဖြစ် ထည့်ပါ။ `int` တန်ဖိုးများကို `--args '{"step":"2"}'` ကဲ့သို့ ဆယ်လီစနစ် ဂဏန်းစာသားတွဲများအဖြစ် ရေးပါ။

### 6. Taira တွင် တပ်ဆင်လည်ပတ်ခြင်း {#_6-deploy-to-taira}

`kagami` က သင့်ကိုယ်ပိုင်ကွန်ရက်များကို စီမံပေးသည်။ Taira အတွက် စာချုပ်ကို Musubi ပက်ကေ့ချ်တစ်ခုထဲ ထည့်ပါ။ ပက်ကေ့ချ်က စာချုပ်ကို ဝေါလက်တစ်ခုနှင့်လည်းကောင်း၊ သင်ပိုင်သော ဒိုမိန်းရှိ စာချုပ်အမည်ပွားတစ်ခုနှင့်လည်းကောင်း ချိတ်ဆက်ပေးသည်။

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

ငွေဖြည့်ထားသည့် သာမန်အကောင့်က တပ်ဆင်လည်ပတ်နိုင်သည်။ အော်ပရေတာထံမှ ခွင့်ပြုချက်ရရန် မလိုပါ။ ဒိုမိန်းအတွက် နှစ်စဉ်ငှားရမ်းခ ကုန်ကျသဖြင့် ခန့်မှန်းဈေးနှုန်းကို ဖတ်ပါ။ ခေါ်သုံးခြင်း၊ အခြေအနေဖတ်ခြင်းနှင့် အဆင့်မြှင့်ခြင်းတို့အတွက် [Musubi ပက်ကေ့ချ်များ](/my/guide/tutorials/musubi.md) ကို ကြည့်ပါ။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

ထရန်ဇက်ရှင် မသုံးဘဲ အကြိမ်ရေကို ဖတ်ပါ။

```bash
kagami contract view Hello::universal --entrypoint count
```

တစ်ကြိမ်နှုတ်ဆက်ပြီးနောက် ရလဒ်သည် `"1"` ဖြစ်သည်။ ထို့နောက် မည်သည့်ကွန်ရက်၊ မည်သည့်ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်နှင့်မဆို သုံးနိုင်သည့် `iroha` CLI ဖြင့် ထိုစာချုပ်ကိုပင် ဖတ်ပါ။

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

အမည်ပွားဖြင့် ရှာလျှင် `build/deployment.json` ရှိ လိပ်စာကို ရရမည်။ ကွန်ရက်ကို `kagami localnet down` ဖြင့် ရပ်ပါ။ လယ်ဂျာကို ဆက်သိမ်းထားသည်။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `koto` က ကွန်ပိုင်လာအမှားတစ်ခုစီနှင့်အတူ ကုဒ်တစ်ခုကို ဖော်ပြသည်။ `koto explain <CODE>` က ၎င်း၏ အဓိပ္ပာယ်နှင့် ပြင်ဆင်နည်းကို ပြသည်။
- ကနဦးအခြေအနေ မသတ်မှတ်မီ ခေါ်သုံး၍ ငြင်းပယ်ခံရလျှင် `hajimari` ကို မလုပ်ဆောင်ရသေးပါ။ တပ်ဆင်လည်ပတ်ခြင်း ရလဒ်တွင် ကွန်မန်းအတိအကျကို ရေးထုတ်ပေးသည်။
- စတင်ခေါ်သုံးရာနေရာတွင် `authorize(Increment)` ကဲ့သို့ ခွင့်ပြုချက် သတ်မှတ်ထားလျှင် ထိုခွင့်ပြုချက် မရှိသူ၏ ခေါ်သုံးမှုကို ငြင်းပယ်သည်။ စာချုပ်ပိုင်ရှင်က `CanUseContractPermission` ဖြင့် ထိုခွင့်ပြုချက်ကို ပေးအပ်သည်။ [စမတ်စာချုပ်များ](/my/blockchain/smart-contracts.md) ကို ကြည့်ပါ။
- ပိုင်ဆိုင်မှုများ လွှဲပြောင်းသည့် သို့မဟုတ် အခြားလယ်ဂျာအော့ဘ်ဂျက်များကို ပြောင်းလဲသည့် စာချုပ်က ကိုယ်ပိုင်အကောင့်အဖြစ် လုပ်ဆောင်သည်။ လိုအပ်သည့် ခွင့်ပြုချက်များနှင့် လက်ကျန်များကို ခေါ်သုံးသူအား မပေးဘဲ ထိုအကောင့်ကို ပေးအပ်ပါ။
- `kagami` နှင့် `iroha3d` ကို အတူတည်ဆောက်ထားရမည်။ ပြန်လည်တည်ဆောက်ပြီးနောက် `localnet up` က သိမ်းထားသည့် လယ်ဂျာကို လက်မခံလျှင် `kagami localnet reset local` ကို လုပ်ဆောင်ပါ။
- `deployment authority lacks CanManageAccountAlias` သို့မဟုတ် executor ၏ `authority is not permitted to manage contract alias` ဆိုသည်မှာ အကောင့်သည် ထို alias ကို bind လုပ်ခွင့်မရှိကြောင်း ဆိုလိုသည်။ သင်ပိုင်ဆိုင်သော ဒိုမင်ရှိ alias တစ်ခုကို အသုံးပြုပါ၊ သို့မဟုတ် ထို scope ၏ ပိုင်ရှင်ထံမှ တိကျသော alias ခွင့်ပြုချက်ပေးအပ်မှု သို့မဟုတ် ၎င်း၏ ဒိုမင် သို့မဟုတ် ဒေတာနေရာ ခွင့်ပြုချက်ပေးအပ်မှုကို ရယူပါ။ localnet တွင် ၎င်းကို genesis ၌ ခွင့်ပြုချက်ပေးအပ်ပါ။
- manifest သို့မဟုတ် ABI မကိုက်ညီမှုဆိုသည်မှာ bytecode၊ manifest နှင့် node ၏ runtime တို့သည် တူညီသော artifact ကို ဖော်ပြခြင်း မရှိကြောင်း ဆိုလိုသည်။ ပုံသေသတ်မှတ်ထားသော commit တွင် ပြန်လည်တည်ဆောက်ပြီးနောက် `--verify` ဖြင့် တည်ဆောက်မှုကို ပြန်လည်လုပ်ဆောင်ပါ။
- ကွန်ရက်က အမည်နယ်ပယ်တစ်ခုကို ကာကွယ်ထားနိုင်သည်။ ထိုနယ်ပယ်၌ စာချုပ်များကို အတည်ပြုထားသည့် အုပ်ချုပ်မှု အဆိုပြုချက်ဖြင့် တပ်ဆင်လည်ပတ်ပြီး တိုက်ရိုက်တပ်ဆင်လည်ပတ်ခြင်းကို ငြင်းပယ်သည်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စာချုပ်နမူနာများ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Kotodama ကိရိယာအစုံအတွက် ကွန်မန်း](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Kagami လမ်းညွှန်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စာချုပ်တပ်ဆင်လည်ပတ်ခြင်းဆိုင်ရာ သတ်မှတ်ချက်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စာချုပ် ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [စမတ်စာချုပ်များ](/my/blockchain/smart-contracts.md)
- [CLI ကိုးကားချက်](/my/get-started/operate-iroha-via-cli.md)
