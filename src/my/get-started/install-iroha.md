---
translation_locale: my
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Iroha 3 ထည့်သွင်းခြင်း {#install-iroha-3}

ဤစာမျက်နှာတွင် မူရင်း `hyperledger-iroha/iroha` အလုပ်နေရာကို သုံး၍ Iroha 3 ကိရိယာအစုနှင့် ဘိုင်နရီများ ထည့်သွင်းသည့် လက်ရှိလုပ်ငန်းစဉ်ကို ဖော်ပြထားသည်။

## 1. ကြိုတင်လိုအပ်ချက်များ {#_1-prerequisites}

အောက်ပါတို့ကို ဦးစွာ ထည့်သွင်းပါ:

- `rust-toolchain.toml` တွင် ဗားရှင်းသတ်မှတ်ထားသည့် ကိရိယာအစု (`1.99.1`) ကို အလိုအလျောက် ထည့်သွင်းနိုင်ရန် [rustup](https://www.rust-lang.org/tools/install)
- `git`
- ကွန်တိန်နာဖြင့် စက်တွင်းကွန်ရက်ကို လည်ပတ်လိုပါက Linux ပေါ်ရှိ Compose v2 ပါသော Docker
- ကုဒ်ပံ့ပိုးသူများအတွက် စစ်ဆေးမှုများ လုပ်လိုပါက Python 3.11 သို့မဟုတ် ပိုသစ်သည့်ဗားရှင်းနှင့် [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. အလုပ်နေရာကို ကူးယူခြင်း {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

လိုနေသည့်အရာများနှင့် ၎င်းတို့ကို ထည့်သွင်းပေးမည့် ကွန်မန်းများကို စာရင်းပြရန် ရယူထားသော မူရင်းကုဒ်မိတ္တူထဲတွင် `make doctor` ကို လုပ်ဆောင်ပါ။

## 3. အလုပ်နေရာကို တည်ဆောက်ခြင်း {#_3-build-the-workspace}

နောက်ကွယ်မှ လည်ပတ်သည့် ပရိုဂရမ်၊ ကွန်မန်းလိုင်းကလိုင်းယင့်နှင့် ကွန်ရက်ကိရိယာတို့ကို အတူတည်ဆောက်ပြီး `PATH` တွင် ထည့်ပါ။

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` သည် ၎င်းနှင့် ဖိုင်တွဲတစ်ခုတည်းရှိ `iroha3d` ကို စတင်လည်ပတ်ပြီး စစ်ဆေးပေးသဖြင့် နှစ်ခုစလုံးကို မူရင်းကုဒ်မိတ္တူ တစ်ခုတည်းမှ တည်ဆောက်ပါ။

စာချုပ်ပက်ကေ့ချ်များအတွက် Kotodama ကိရိယာများကိုလည်း တည်ဆောက်ပါ။

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

စွမ်းဆောင်ရည်မြှင့်ထားသော ဘိုင်နရီများအတွက် `--release` ထည့်ပြီး `target/release` ကို အစားထိုးသုံးပါ။

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

ရရှိလာသည့် ဘိုင်နရီများကို `target/debug/` သို့မဟုတ် `target/release/` တွင် ရေးသိမ်းသည်။

`cargo build --workspace` သည် ကရိတ်တိုင်းကို ကွန်ပိုင်လုပ်ပြီး မိနစ် 20 ခန့် ကြာသည်။ Iroha ကိုယ်တိုင်ကို ပြင်ဆင်ရေးသားမှသာ လိုအပ်သည်။

## 4. ထည့်သွင်းထားသည့် ကိရိယာများ စစ်ဆေးခြင်း {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

ပုံမှန်အသုံးပြုရမည့် ဘိုင်နရီများမှာ အောက်ပါအတိုင်းဖြစ်သည်။

| ဘိုင်နရီ | အသုံးပြုပုံ |
| --- | --- |
| `iroha3d` | peer တစ်ခု လည်ပတ်ရန် |
| `iroha3d_taira` | ပုံသေကွန်ရက်ဖွဲ့စည်းပုံအတိုင်း Taira အတည်ပြုသူနုဒ်ကို လည်ပတ်ရန် |
| `iroha` | လယ်ဂျာဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တင်သွင်းရန်နှင့် အော်ပရေတာ ဆက်သွယ်ရာလိပ်စာများမှ ဒေတာတောင်းဖတ်ရန် |
| `kagami` | စက်တွင်းကွန်ရက်များ စတင်ရန်၊ စာချုပ်များ တပ်ဆင်ရန်၊ ကီးများနှင့် မူလဘလောက် ဖန်တီးရန် |
| `musubi` | Kotodama စာချုပ်ပက်ကေ့ချ်များ တည်ဆောက်၊ စမ်းသပ်၊ တပ်ဆင်ပြီး ခေါ်သုံးရန် |
| `koto` | သီးခြား Kotodama မူရင်းကုဒ်ဖိုင်များကို စစ်ဆေး၊ ကွန်ပိုင်လုပ်၊ စမ်းသပ်ပြီး ပုံစံချရန် |

## 5. စိတ်ကြိုက်ရွေးချယ်နိုင်သော စက်တွင်းကွန်ရက်နှင့် Docker နည်းလမ်း {#_5-optional-localnet-and-docker-path}

Kagami က ရယူထားသည့် ကုဒ်နှင့် ကိုက်ညီသော စက်တွင်းကွန်ရက်များကို ဖန်တီးပေးသည်။

- `kagami localnet up` က အတည်ပြုသူ လေးဦးပါ ကွန်ရက်တစ်ခုကို စတင်၍ စီမံပေးသည်
- `kagami localnet generate` က သင်ရွေးသည့် ဖိုင်တွဲထဲတွင် peer ပြင်ဆင်သတ်မှတ်ချက်များ၊ လက်မှတ်ထိုးပြီး မူလဘလောက်၊ ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်နှင့် စတင်ရန်၊ ရပ်ရန် စခရစ်များကို ရေးပေးသည်
- `kagami docker` က ဖန်တီးထားသည့် ဖိုင်တွဲအတွက် Docker Compose ဖိုင်ကို ရေးပေးသည်

[Iroha 3 စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) သို့ ဆက်သွားပါ။
