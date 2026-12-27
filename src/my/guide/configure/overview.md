---
translation_locale: my
translation_source: /guide/configure/overview.md
translation_source_hash: 24eae3295459781d774369521241f1c2da5b24fe51eb8a2b086911b923395846
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# ဖွဲ့စည်းခြင်းနှင့် စီမံခန့်ခွဲမှု {#configuration-and-management}

Iroha ဖွဲ့စည်းပုံမှာ ခိုင်မာတဲ့ အလွှာနှစ်ခုရှိပါတယ်။

- Local network peer နဲ့ အသုံးပြုသူဘက် ဖွဲ့စည်းပုံ ကို TOML file တွေမှာ သိမ်းထားပြီး process startup မှာ ဖတ်ရှုတယ်။
- ကွင်းဆက်ပေါ်ရှိ ဖွဲ့စည်းပုံ ကို Transaction တွေကနေ ပြောင်းလဲလိုက်တဲ့ [`SetParameter`](/my/blockchain/instructions.md#setparameter)

ဆုံမှတ်အမှတ်အသား၊ လိပ်စာများ၊ မှတ်တမ်းရေးခြင်း၊ သိုလှောင်မှုနှင့် အသုံးပြုသူဘက်မှ လက်မှတ်ထိုးသော့များအတွက် ဒေသတွင်း ဖွဲ့စည်းပုံကို သုံးပါ။ ကွန်ရက်တစ်ခုလုံး သဘောတူရန်လိုပြီး ပြန်လည်လုပ်ဆောင်တိုင်း တူညီရမည့် တန်ဖိုးများအတွက် ကွင်းဆက်ပေါ်ရှိ ဖွဲ့စည်းပုံကို သုံးပါ။

ထုတ်လုပ်မှုအပြုအမူဟာ ဒီဖွဲ့စည်းမှု အလွှာတွေကနေ လာဖို့လိုပါတယ်။ ပတ်ဝန်းကျင်ဆိုင်ရာ ကိန်းရှင်တွေဟာ ဒေသတွင်း tooling ကို စမ်းသပ်မှု input တွေကို ထောက်ပံ့ဖို့ အဆင်ပြေနိုင်ပေမဲ့ ဒါတွေဟာ ထုတ်လုပ်ရေး feature gate တွေမဟုတ်ဘူး၊ ပြီးဆုံးတဲ့ဖွဲ့စည်းမှုကို အစားထိုးတာမဟုတ်ဘူး။

အဓိက ဖွဲ့စည်းပုံ စတင်သတ်မှတ်ရာနေရာများ တွေက-

- [blockchain ပေါ်ထွန်းမှု](/my/guide/configure/genesis.md)
- [Client ဖွဲ့စည်းမှု](/my/guide/configure/client-configuration.md)
- [ကွန်ရက်ဖြန့်ချိမှု အတွက် သော့များ](/my/guide/configure/keys-for-network-deployment.md)
- [ပိုးမွှားနဲ့ ပြေးနေတာပါ။](/my/guide/advanced/running-iroha-on-bare-metal.md)
- [Network ဆုံမှတ်ဖွဲ့စည်းပုံ ကို ရည်ညွှန်းချက်](/my/reference/peer-config/index.md)
