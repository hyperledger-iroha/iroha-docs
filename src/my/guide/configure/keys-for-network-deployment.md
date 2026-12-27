---
translation_locale: my
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 31591ce0f8c8b0d98150220cbc399cd7be1db2dffe33021052e1a1c90b894ad5
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# ကွန်ရက် ဖြန့်ချိခြင်းအတွက် သော့ချက်များ {#keys-for-network-deployment}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

ကွန်ရက်တိုင်းမှာ ဖောက်သည်များ၊ ကွန်ယက်တူညီသူများအတွက် သီးခြားသော အဓိကပစ္စည်းတွေ လိုအပ်တယ်၊ blockchain genesis လက်မှတ်ထိုးခြင်း၊ NPoS သို့မဟုတ် Nexus ပရိုဖိုင်တွေအတွက်တော့ BLS အတည်ပြုသူ လက္ခဏာတွေပါ။

## သော့များ အသုံးပြုရာ {#where-keys-are-used}

- ဖောက်သည် လက်မှတ်ရေးထိုးသော သော့များကို `client.toml` တွင် `[account]` အောက်တွင် သိမ်းထားပါသည်။
- Network peer identity keys များကို network peer `config.toml` တစ်ခုစီတွင် `public_key` နှင့် `private_key` အဖြစ် သိမ်းထားပါသည်။
- Network peer discovery မှာ `trusted_peers` ထဲမှာ network peer တစ်ခုစီရဲ့ public key ကို အသုံးပြုပါတယ်။
- BLS validator NPoS profile များအတွက် ပိုင်ဆိုင်မှုသက်သေများကို `trusted_peers_pop` တွင် သိမ်းဆည်းထားပါသည်။
- blockchain genesis လက်မှတ်ရေးထိုးခြင်းသည် `[genesis].public_key` ကိုကွန်ရက် peer config တွင်အသုံးပြုပြီး Technical Manifesto ကိုလက်မှတ်ရေးထိုးရာတွင်အဆင်ပြေသော Private Key ကိုသုံးသည်။

ဒေသတွင်း (သို့) စမ်းသပ်မှု ဖြန့်ချိချက်များအတွက် Kagami သည် ဤဖိုင်အားလုံးကို စုပေါင်းထုတ်လုပ်ပါ:

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

ရှိနေတဲ့ ကွန်ရက် (သို့) ပရိုဖိုင်အတွက် guide flow ကိုသုံးပါ။

```bash
kagami wizard
```

## ပုဂ္ဂိုလ်ရေး သော့စုံများ ဖန်တီးခြင်း {#generate-individual-key-pairs}

`kagami keys` ကို standalone key material အတွက် အသုံးပြုပါ။

```bash
kagami keys --algorithm ed25519 \
  --out-dir ./client-key
```

BLS အတည်ပြုပစ္စည်းအတွက် ပိုင်ဆိုင်မှု သက်သေခံစာကို ထည့်သွင်းပါ။

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

ဖွံ့ဖြိုးရေးအတွက် တူညီစွာ ပြန်လည်ဖန်တီးနိုင်သော စမ်းသပ်ဒေတာ လိုအပ်သည့်အခါတွင်သာ `--seed-hex` နှင့်အတူ ဆယ့်ခြောက်အခြေပြုကိန်းဖြင့် ဖော်ပြထားသော ၃၂ ဘိုက်တိတိရှိ လျှို့ဝှက်တန်ဖိုးကို သုံးပါ။ လက်တွေ့အသုံးပြုရာတွင် Kagami က စက်လည်ပတ်စနစ်၏ ကျပန်းတန်ဖိုးများကို သုံးနိုင်ရန် ယင်းရွေးချယ်မှုကို ချန်ထားပါ။ ထို့နောက် စာဝှက်မထားသော ကိုယ်ပိုင်သော့ဖိုင်ကို အတည်ပြုထားသော ထိန်းသိမ်းရာနေရာသို့ ရွှေ့ပါ။ ဤအမိန့်သည် ကိုယ်ပိုင်သော့များကို လုံးဝမဖော်ပြပါ။

## Network peer ကိုညီညွတ်မှု {#peer-consistency}

အတည်ပြုသူအားလုံးသည် blockchain ပင်မကုန်သွယ်မှု, topology, trusted network peer public keys နှင့် validator PoPs တို့အပေါ် သဘောတူညီရမည်ဖြစ်သည်။ ပျောက်နေသော (သို့မဟုတ်) မလိုက်ဖက်သည့် ကွန်ရက် peer key တစ်ခုတည်းကွန်ရက်ကိုစတင်ခြင်း သို့မဟုတ်သဘောတူညီချက်ရရှိခြင်းကို တားဆီးနိုင်သည်။

အနည်းဆုံး Byzantine fault-tolerant deployment အတွက် network peer လေးခုလောက် သုံးပါ။ network peer တစ်ခုစီမှာ ကိုယ်ပိုင် private key ရှိဖို့လိုပါတယ်။ ဒါပေမဲ့ network peer configuration တစ်ခုချင်းအတွက်တော့ အလားတူ trusted network peer set လိုပါတယ်။

## ဖောက်သည်စာရင်းများ {#client-accounts}

`client.toml` ထဲက ဖောက်သည်စာရင်းဟာ ချိတ်ဆက်မှုမှာ ရှိပြီးသား ဖြစ်ရပါမယ်။ ဒါကို blockchain Genesis Technical Manifesto သို့မဟုတ် နောက်ပိုင်း ငွေပေးချေမှုဖြင့် မှတ်ပုံတင်နိုင်သည်။ blockchain genesis လက်မှတ်ရေးထိုးတဲ့ ကိုယ်ပိုင်လက္ခဏာကို သက်တမ်းရှည် အက်ပ်အကောင့်အဖြစ် အသုံးပြုခြင်းကနေ ရှောင်ရှားပါ။ blockchain genesis အခွင့်အရေးတွေဟာ blockchain genesis round အတွင်းမှာသာ သက်ရောက်ပြီး ထုတ်လုပ်မှု ဖောက်သည်တွေက သူတို့ကိုယ်ပိုင် အကောင့်တွေနဲ့ အခန်းကဏ္ဍတွေကို သုံးသင့်ပါတယ်။
