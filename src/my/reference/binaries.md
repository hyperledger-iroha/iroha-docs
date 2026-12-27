---
translation_locale: my
translation_source: /reference/binaries.md
translation_source_hash: ecd674127aaf7142b74649daf0ad9d487604512c3fa9e4b14fdbcf30078dd6ab
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Iroha ဘိုင်နရီများနှင့် အလုပ်လုပ်ခြင်း {#working-with-iroha-binaries}

Iroha 3 အော်ပရေတာရဲ့ အလုပ်ခွင်ဟာ အဓိက ဘိုင်နရီ လေးခုကို လှည့်ပတ်ပါတယ်။

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/irohad) Network ဆုံမှတ် နောက်ခံပရိုဂရမ် ကို run လုပ်ဖို့
- `iroha3d_taira` အတွက် Single Protocol Standard Taira အတည်ပြုသူ စတင်ပရိုဂရမ် အတွက်
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_cli) အတွက် CLI operator command တွေနဲ့
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_kagami) Key များ၊ blockchain genesis များ၊ localnets များနှင့် profile များအတွက်

## အရင်းအမြစ်မှ တည်ဆောက်ခြင်း {#build-from-source}

Upstream workspace root ကနေ:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

`target/release/` သို့ ပြန်လည်ဖြန့်ချိမှု ဘိုင်နရီများ ရရှိနိုင်ပါသည်။

အမိန့်မျက်နှာပြင်ကို စစ်ဆေးရန်:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Repository မှ တိုက်ရိုက် Run {#run-directly-from-the-repository}

တစ်ကမ္ဘာလုံးမှာ ဘာကိုမှ မတပ်ချင်ဘူးဆိုရင် `cargo run` ကိုသုံးပါ။

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker ဓာတ်ပုံ {#docker-image}

အထက်ပိုင်း လုပ်ငန်းခွင် အသုံးပြုမှု `kagami localnet` နှင့် `kagami docker` ထုတ်လုပ်ရန် Docker Compose စစ်ဆေးထားတဲ့ ကုဒ်နဲ့ ကိုက်ညီတဲ့ ဖိုင်တွေ။ `hyperledger/iroha:dev` Image တွေကို ထုတ်ပေးထားတဲ့ ဖိုင်တွေနဲ့အတူ သုံးနိုင်ပါတယ်။

CLI ကို container တစ်ခုထဲ ထည့်ပေးပါ။

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami ကို container တစ်ခုထဲထည့်ပါ။

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Network ဆုံမှတ် စတင်မှု အတွက် localnet ကို Generate လုပ်ပြီး First Compose file ကို ရိုက်ထည့်ပါ။

```bash
kagami localnet --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

## ဘယ် Binary ကို သုံးရမလဲ။ {#which-binary-should-i-use}

- အများပြည်သူ Taira အတည်ပြုသူ ထုတ်ဝေမှု အပြင်မှာ network peers တွေကို start လုပ်နေစဉ် (သို့) operating လုပ်နေတဲ့အခါ `iroha3d` ကို အသုံးပြုပါ။
- `iroha3d_taira --sora` ကို ပရိုတိုကော စံတစ်ခုတည်းသော Taira အတည်ပြုသူ ဖြန့်ချိမှု အတွက်သာ အသုံးပြုပါ။ ၎င်းသည် Taira ၏ ချိတ်ဆက်မှု၊ သိုလှောင်ခြင်းနှင့် လုပ်ဆောင်ချိန် လက်မှတ်ထိုးသူပုံစံ များကို အားဖြည့်စေသည်။
- `iroha` ကို အသုံးပြုပြီး blockchain ledger ကို မေးမြန်းရန်၊ ငွေပေးချေမှု တင်ပြရန် သို့မဟုတ် operator API အဆုံးမှတ်များကို စစ်ဆေးရန် လိုအပ်ပါက။
- `kagami` ကို သော့တွေ၊ blockchain genesis နည်းပညာ manifesto တွေ၊ ပုံစံဖိုင်အစုများ တွေ ဒါမှမဟုတ် localnet အရင်းအမြစ်တွေ လိုအပ်တဲ့အခါ သုံးပါ။
