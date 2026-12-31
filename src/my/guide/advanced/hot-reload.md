---
translation_locale: my
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Docker ကွန်တိန်နာအတွင်းရှိ Iroha ကို ကွန်တိန်နာ ပြန်မတည်ဆောက်ဘဲ အစားထိုးခြင်း {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

ကွန်တိန်နာ ပြန်မတည်ဆောက်ဘဲ အစားထိုးသည့်နည်းကို စက်တွင်း အမှားရှာရာတွင်သာ သုံးပါ။ ပုံမှန် စက်တွင်းကုဒ်ရေးသားရာတွင် အစ်မေ့ဂျ်ကို ပြန်တည်ဆောက်ခြင်း သို့မဟုတ် အသစ်ထုတ်ထားသည့် Kagami ဖိုင်အစုမှ ဖန်တီးထားသော Docker Compose ဝန်ဆောင်မှုအစုကို ပြန်စတင်ခြင်းကို ဦးစားပေးပါ။

တူညီသော ရင်းမြစ်ဗားရှင်းမှ ဘိုင်နရီဖိုင်များကို တည်ဆောက်ပြီး Docker တွင် အတည်ပြုသူ လေးခုကို စတင်ရန် [လွှတ်တင်ခြင်း Iroha 3](/my/get-started/launch-iroha.md#docker-kit) လမ်းညွှန်ကို လိုက်နာပါ။

## peer ဘိုင်နရီဖိုင် အစားထိုးခြင်း {#replace-the-peer-binary}

ပင်မအလုပ်နေရာမှ Linux နောက်ခံပရိုဂရမ် ဘိုင်နရီဖိုင်ကို တည်ဆောက်ပါ။ ရည်မှန်းထားသည့် စနစ်သည် အခြေခံပုံရိပ်ဖိုင်၏ CPU အမျိုးအစားနှင့် C လိုက်ဘရီတို့နှင့် ကိုက်ညီရမည်။ အောက်ပါအတိုင်း ဥပမာပြထားသည်။

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

လည်ပတ်နေသည့် peer ကွန်တိန်နာထဲသို့ ၎င်းကို ကူးပြီး ထိုကွန်တိန်နာကို ပြန်စတင်ပါ။

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

peer အားလုံး တူညီသည့် Iroha ကုဒ်မူကွဲကို သုံးရမည်။ ပရိုတိုကော သို့မဟုတ် လုပ်ဆောင်မှုမူဝါဒ မတူသည့် peer များက အချင်းချင်း ချိတ်ဆက်ရန် ငြင်းပယ်သည်။

ကွန်တိန်နာအမည် အတည်ပြုရန် `docker ps` ကို သုံးပါ။ ထုတ်ပေးထားသည့် စနစ်အစုတွင် peer ကွန်တိန်နာများကို `./docker-compose.yml` ဖြင့် သတ်မှတ်သည်။

## ယာယီသုံးကွန်ရက်တွင် မူလဘလောက်ကို ပြန်လည်အပြီးသတ်အတည်ပြုခြင်း {#recommit-genesis-in-a-disposable-network}

peer သည် သိုလှောင်မှုနေရာ ဗလာဖြစ်မှသာ မူလဘလောက်ကို အပြီးသတ်အတည်ပြုသည်။ သုံးပြီးဖျက်နိုင်သည့် Docker ကွန်ရက်အတွက် စနစ်အစုကို ရပ်ပါ။ ဖိုင်အစုဟောင်းကို အခြေအနေဒေတာနှင့်အတူ ဖျက်ပြီး ဖိုင်အစုအသစ် ဖန်တီးကာ ပြန်စတင်ပါ။

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

ဤနည်းဖြင့် ကွန်ရက်ဟောင်း၏ လယ်ဂျာကို ဖျက်ပစ်သည်။ ပြထားသည့်အတိုင်း Compose ဖိုင်ကို ဖိုင်အစု၏ ဖိုင်တွဲပြင်ပတွင် ထားပါ။ `kagami docker` က `localnet generate` ၏ မူလသတ်မှတ်ချက်ဖြစ်သော BLS-normal အတည်ပြုသူများကိုသာ ပံ့ပိုးသည်။

အခြေအနေဒေတာကို ထိန်းသိမ်းထားရမည့် ကွန်ရက်တွင် မူလဘလောက်ကို အစားမထိုးပါနှင့်။

## စိတ်ကြိုက် ပြင်ဆင်သတ်မှတ်ချက် သုံးခြင်း {#use-custom-configuration}

peer ပြင်ဆင်သတ်မှတ်ချက်သည် TOML ပုံစံ ဖြစ်သည်။ ထုတ်ပေးထားသည့် ဖိုင်အစုတွင် peer တစ်ခုလျှင် တစ်ဖိုင်စီ၊ `peer0.toml` မှ `peer3.toml` အထိ ပါသည်။ Compose ဖိုင်က ဖိုင်တစ်ခုစီကို ၎င်း၏ ဟက်ရှ်နှင့်အတူ ထည့်သွင်းထားပြီး peer ၏ ကီးများနှင့် အခြေအနေကို `./localnet/nodes/` မှ ချိတ်ဆက်အသုံးပြုသည်။

သတ်မှတ်ချက်တစ်ခု ပြောင်းရန် `./localnet` ရှိ peer ဖိုင်ကို ပြင်ပြီး `kagami docker` ကို `--force` ဖြင့် ထပ်လုပ်ကာ စနစ်အစုကို ပြန်စတင်ပါ။ ကွန်တိန်နာထဲရှိ မိတ္တူကို မပြင်ပါနှင့်။ ထုတ်ပေးထားသည့် ဖိုင်များကို အတူထားပါ။ နုဒ်က ၎င်း၏ လက်မှတ်ပါ မူလဘလောက်နှင့် မကိုက်ညီသည့် ပြင်ဆင်သတ်မှတ်ချက်ကို ငြင်းပယ်သည်။
