---
translation_locale: my
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Iroha ဘိုင်နရီများ အသုံးပြုခြင်း {#working-with-iroha-binaries}

ဤစာမျက်နှာတွင် Iroha ပရိုဂရမ်တစ်ခုစီ၏ လုပ်ဆောင်ချက်၊ တည်ဆောက်နည်းနှင့် လည်ပတ်နည်းကို ရှင်းပြထားသည်။

Iroha 3 အော်ပရေတာ၏ လုပ်ငန်းစဉ်တွင် အောက်ပါ ဘိုင်နရီလေးခုကို အဓိကသုံးသည်:

- peer နောက်ခံပရိုဂရမ် လည်ပတ်ရန် [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad)
- စံအဖြစ် သတ်မှတ်ထားသော Taira အတည်ပြုသူ စတင်လည်ပတ်ရေးပရိုဂရမ်အတွက် `iroha3d_taira`
- CLI နှင့် အော်ပရေတာ ကွန်မန်းများအတွက် [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli)
- ကီးများ၊ မူလဘလောက်၊ စက်တွင်းကွန်ရက်များနှင့် ပရိုဖိုင်များအတွက် [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami)

ကုဒ်သိုလှောင်ရာတွင် သီးခြားလုပ်ငန်းများအတွက် ကိရိယာများလည်း ပါရှိသည်။

| ဘိုင်နရီ | ရည်ရွယ်ချက် |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama ပက်ကေ့ချ်များ](/my/guide/tutorials/musubi.md) စီမံရန် |
| `koto` | Kotodama စာချုပ်များကို ကွန်ပိုင်လုပ်ပြီး စမ်းသပ်ရန်နှင့် ကုဒ်တည်းဖြတ်ကိရိယာတွင် ဘာသာစကားဆိုင်ရာ ပံ့ပိုးမှု ပေးရန် |
| `iroha_monitor` | တာမီနယ်မှ peer များစွာကို စောင့်ကြည့်ရန် |
| `izanami` | စမ်းသပ်သုံး peer များ၏ ကွန်ရက်တွင် [ချို့ယွင်းမှုများ တမင်ဖန်တီးသည့် စမ်းသပ်ချက်များ](/my/guide/advanced/chaos-testing.md) လုပ်ဆောင်ရန် |

## မူရင်းကုဒ်မှ တည်ဆောက်ခြင်း {#build-from-source}

မူရင်းပရောဂျက် အလုပ်နေရာ၏ အပေါ်ဆုံးဖိုင်တွဲမှ လုပ်ဆောင်ပါ:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ထို့နောက် ထုတ်ဝေသည့်ဗားရှင်း၏ ဘိုင်နရီများကို `target/release/` တွင် ရနိုင်သည်။

`kagami` နှင့် `iroha3d` ကို ရယူထားသော မူရင်းကုဒ်မိတ္တူတစ်ခုတည်းမှ တည်ဆောက်ပါ။ `kagami localnet up` က ၎င်းနှင့် ဖိုင်တွဲတစ်ခုတည်းရှိ `iroha3d` ဘိုင်နရီကို လုပ်ဆောင်ပြီး အခြားမူရင်းကုဒ်မှ တည်ဆောက်ထားလျှင် ငြင်းပယ်သည်။

သုံးနိုင်သည့် ကွန်မန်းများကို စစ်ဆေးရန်:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## ကုဒ်သိုလှောင်ရာမှ တိုက်ရိုက်လုပ်ဆောင်ခြင်း {#run-directly-from-the-repository}

စနစ်တစ်ခုလုံးအတွက် မည်သည့်အရာကိုမျှ မထည့်သွင်းလိုလျှင် `cargo run` ကို သုံးပါ:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker အင်မေ့ဂျ် {#docker-image}

မူရင်းပရောဂျက်၏ အလုပ်နေရာတွင် `kagami localnet generate` နှင့် `kagami docker` ဖြင့် ရယူထားသော ကုဒ်နှင့် ကိုက်ညီသည့် Docker Compose ဖိုင်များ ထုတ်လုပ်သည်။ ကွန်တိန်နာအတွက် အခြေခံပုံစံဖိုင်ကို Kagami နှင့် တူညီသော Git ကုဒ်ဗားရှင်းမှ တည်ဆောက်ရမည်။ စက်တွင်းအညွှန်းတစ်ခု သတ်မှတ်၍ တည်ဆောက်ပါ။

```bash
docker build -t hyperledger/iroha:dev .
```

ကွန်တိန်နာထဲတွင် CLI ကို လည်ပတ်စေပါ:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

ကွန်တိန်နာထဲတွင် Kagami ကို လည်ပတ်စေပါ:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

peer စတင်ရန် စက်တွင်းကွန်ရက်နှင့် Compose ဖိုင်ကို ဦးစွာ ထုတ်လုပ်ပါ။

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` ရှိ ဖိုင်များတွင် လျှို့ဝှက်ကီးများ ပါသည်။ ကွန်တိန်နာထဲ၌ နောက်ခံပရိုဂရမ်ကို လည်ပတ်သည့် အသုံးပြုသူ ID က နုဒ်၏ ဖိုင်တွဲများကို ပိုင်ဆိုင်ရမည်။ Linux တွင် `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` က ပိုင်ရှင်မှန်ကန်စွာ သတ်မှတ်ထားသော ပရောဂျက်တစ်ခုကို ပြင်ဆင်ပေးသည်။

တူညီသော ရင်းမြစ်ဗားရှင်းမှ ဘိုင်နရီဖိုင်များကို တည်ဆောက်ပြီး Docker တွင် အတည်ပြုသူ လေးခုကို စတင်ရန် [လွှတ်တင်ခြင်း Iroha 3](/my/get-started/launch-iroha.md#docker-kit) လမ်းညွှန်ကို လိုက်နာပါ။

ကွန်တိန်နာများ မလိုအပ်လျှင် `kagami localnet up` ဖြင့် အတည်ပြုသူလေးဦးပါ ကွန်ရက်ကို တိုက်ရိုက်စတင်၍ စီမံနိုင်သည်။

## မည်သည့်ဘိုင်နရီကို သုံးရမည်နည်း {#which-binary-should-i-use}

- အများသုံး Taira အတည်ပြုသူများအတွက် ထုတ်ဝေသည့်ဗားရှင်းမှလွဲ၍ အခြားဗားရှင်းဖြင့် peer များကို စတင်ချိန် သို့မဟုတ် လည်ပတ်ချိန်တွင် `iroha3d` ကို သုံးပါ။
- စံအဖြစ် သတ်မှတ်ထားသော Taira အတည်ပြုသူ တပ်ဆင်လည်ပတ်ခြင်းအတွက်သာ `iroha3d_taira --sora` ကို သုံးပါ။ ၎င်းက Taira ၏ ချိန်း၊ သိုလှောင်မှုနှင့် ရန်းတိုင်မ်လက်မှတ်ထိုးသူ ပရိုဖိုင်အတိုင်း လိုက်နာစေသည်။ Unix စနစ်များတွင်သာ အလုပ်လုပ်သည်။
- လယ်ဂျာမှ ဒေတာဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တင်သွင်းရန် သို့မဟုတ် အော်ပရေတာ ဆက်သွယ်ရာလိပ်စာများကို စစ်ဆေးရန် `iroha` ကို သုံးပါ။
- ကီးများ၊ မူလဘလောက် အကြောင်းအရာဖော်ပြချက်ဖိုင်များ၊ ပရိုဖိုင်ဖိုင်စုများ သို့မဟုတ် စက်တွင်းကွန်ရက်သုံး ဖိုင်များ လိုအပ်လျှင် `kagami` ကို သုံးပါ။
