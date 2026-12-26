---
translation_locale: my
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

Iroha ကို အသုံးပြုစဉ် ပြဿနာများ ကြုံရလျှင် အထောက်အကူဖြစ်စေရန် ဤအပိုင်းကို ရေးထားသည်။ တစ်စုံတစ်ရာ အဆင်မပြေလျှင် ဦးစွာ [ကီးများကို စစ်ဆေးပါ](#check-the-keys)။ ပြဿနာ မပြေလည်သေးလျှင် အဆင့်တစ်ခုစီအတွက် ပြဿနာဖြေရှင်းနည်း ညွှန်ကြားချက်များကို ကြည့်ပါ:

- [ထည့်သွင်းခြင်းဆိုင်ရာ ပြဿနာများ](./installation-issues.md)
- [ပြင်ဆင်သတ်မှတ်ချက်ဆိုင်ရာ ပြဿနာများ](./configuration-issues.md)
- [တပ်ဆင်လည်ပတ်ခြင်းဆိုင်ရာ ပြဿနာများ](./deployment-issues.md)
- [ထည့်သွင်းချိတ်ဆက်မှုဆိုင်ရာ ပြဿနာများ](./integration-issues.md)

သင်ကြုံတွေ့နေသည့် ပြဿနာကို ဤနေရာတွင် ဖော်ပြမထားလျှင် [Telegram](https://t.me/hyperledgeriroha) မှတစ်ဆင့် ကျွန်ုပ်တို့ကို ဆက်သွယ်ပါ။

## ကီးများ စစ်ဆေးခြင်း {#check-the-keys}

ပြဿနာအများစုသည် ကီးများ မကိုက်ညီခြင်းကြောင့် ဖြစ်သည်။ ထို့ကြောင့် အောက်ပါစည်းမျဉ်းကို လိုက်နာရန် အကြံပြုသည်။ **တစ်စုံတစ်ရာ အဆင်မပြေလျှင် ကီးများကို ဦးစွာ စစ်ဆေးပါ**။

အကြောင်းရင်းကို အတိုချုပ် ရှင်းပြပါမည်။ peer များ၏ ကီးများနှင့် ယုံကြည်ရသော peer စာရင်းထဲရှိ ကီးများ မကိုက်ညီသည့်အခါ ထွက်ပေါ်လာသည့် အမှားစာများကို ခွဲခြားဖော်ပြ၍မရပါ။ ထိုသို့ဖော်ပြလျှင် peer များ၏ အများသုံးကီးကို ထုတ်ဖော်ရာရောက်မည် ဖြစ်သည်။ အထက်အဆင့်ရှိ ချို့ယွင်းမှုများကို မစုံစမ်းမီ peer တိုင်းတွင် အောက်ပါတန်ဖိုးများကို နှိုင်းယှဉ်ပါ။

- [`public_key`](/my/reference/peer-config/params.md#param-public-key) နှင့် နုဒ်၏ `secrets/validator.key` ထဲရှိ ကီး
- [`trusted_peers`](/my/reference/peer-config/params.md#param-trusted-peers)
- အတည်ပြုသူတိုင်းအတွက် ကီးလက်ဝယ်ရှိကြောင်း သက်သေ ပါဝင်ရမည့် [`trusted_peers_pop`](/my/reference/peer-config/params.md#param-trusted-peers-pop)

`iroha3d --config <file> --check-config` သည် လျှို့ဝှက်ကီးနှင့် `public_key` မကိုက်ညီလျှင် ထိုပြဿနာကို ဖော်ပြသည်။

မသေချာလျှင် [ကီးအတွဲအသစ်တစ်ခု ထုတ်ပါ](/my/guide/security/generating-cryptographic-keys.md)။
