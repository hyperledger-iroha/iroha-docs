---
translation_locale: my
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# နှိုးစက်များ {#triggers}

trigger တွေက event filter ကို executable action နဲ့ ချိတ်ဆက်ပေးပါတယ်။ event တစ်ခုဟာ trigger ရဲ့ filter နဲ့ ကိုက်ညီတဲ့အခါ Iroha က block execution အစိတ်အပိုင်းအဖြစ် trigger လုပ်ရပ်ကို အကဲဖြတ်တယ်။

## ဖွဲ့စည်းပုံ {#structure}

မှတ်ပုံတင်ထားသော `Trigger` တွင်:

- `id`: a `TriggerId` ကို ဖုံးအုပ်ထားသော `Name`
- `action`: အကောင်အထည်ဖော်နိုင်မှု, ခွင့်ပြုချက် မူလအချက်အလက်များ, စစ်ဆေးခြင်း, ထပ်ကျော့ခြင်းမူဝါဒများ, ပြန်လည်စမ်းသပ်မှုမူဝါဒနှင့် metadata များ

လုပ်ဆောင်ချက်မှာ အောက်ပါအချက်တွေ ပါဝင်ပါတယ်။

- `executable`: `Instructions`၊ `ContractCall`၊ `Ivm` သို့မဟုတ် `IvmProved`
- `repeats`: (သို့) `Indefinitely` သို့မဟုတ် `Exactly(n)`
- `authority`: အကောင်အထည်ဖော်နိုင်သောစာရင်းကိုခေါ်ယူသည်
- `filter`: a `EventFilterBox`
- `retry_policy`: အစီအစဉ်ချထားသော အချိန် trigger များအတွက် ရွေးချယ်စရာ ထပ်မံစမ်းသပ်မှု ပြုမူပုံ။
- `metadata`: အလိုလို trigger metadata များ

## အဖြစ်အပျက် စစ်ဆေးခြင်း {#event-filters}

Trigger Conditions က Subscriptions တွေနဲ့ တူတဲ့ Event Filter ပုံစံကို သုံးပါတယ်။ အထက်တန်းအဆင့် Event filter ကတော့

- ဆော့ဖ်ဝဲ စီမံခန့်ခွဲမှု အလုပ်ဖြစ်စဉ်များ
- ဒေတာဖြစ်ရပ်များ
- အချိန်ကို အခြေခံတဲ့ အဖြစ်အပျက် အကြောင်းကြားချက်များ
- trigger execution ဖြစ်ရပ်များ
- အစပျိုးပြီးစီးမှုဖြစ်ရပ်များ

Workflow ကိုက်ညီတဲ့ သေးငယ်ဆုံး filter ကို ကြိုက်တယ်။ Broad filters တွေဟာ ရောဂါရှာဖွေရေးအတွက် အသုံးဝင်ပေမဲ့ block execution အတွင်းမှာ အလုပ်ကို တိုးမြှင့်ပါတယ်။

[Filters များ](/my/blockchain/filters.md) ကို ကြည့်ပါ။ လက်ရှိ filter မိသားစုတွေ အတွက်။

## အချိန်ကို နှိုးဆွပေးခြင်း {#time-triggers}

Time trigger တွေက time event filter ကို သုံးပါတယ်။ world state view က match time condition ကို ရောက်တဲ့အခါ Iroha ဟာ trigger authorization principle အောက်မှာ trigger လုပ်တာကို လုပ်ဆောင်တယ်။ Time trigger များဟာ အောက်ဖော်ပြထားတဲ့ retry policy ကို အသုံးပြုနိုင်တဲ့ trigger အမျိုးအစားပါ။

## ထပ်ကျော့ခြင်း {#repetition}

`Repeats::Indefinitely` သည် မှတ်ပုံတင်ခြင်းမရှိတဲ့အထိ trigger ကို တက်ကြွစေတယ်။

`Repeats::Exactly(n)` က trigger ကို fixed number of times fire လုပ်ခွင့်ပေးတယ်။ count ပြီးသွားတဲ့အခါ အလားတူအပြုအမူကို ထပ်မံလိုအပ်ရင် trigger အသစ်တစ်ခုကို မှတ်ပုံတင်ပါ။

## ခွင့်ပြုချက် အရင်းအမြစ်နှင့် ခွင့်ပြုချက်တွေ {#authority-and-permissions}

trigger authorization principal က executable ကို invocate လုပ်ဖို့ အသုံးပြုတဲ့ account ပါ။ ရေရှည် သက်တမ်းရှိတဲ့ trigger တွေအတွက် ရည်စူးထားတဲ့ technical account တစ်ခုကို သုံးပြီး လိုအပ်တဲ့ ခွင့်ပြုချက်တွေဟာ operator ရဲ့ ကိုယ်ရေးကိုယ်တာအကောင့်ကနေ ရှင်းလင်းပြီး သီးသန့်ဖြစ်စေပါတယ်။

Authority တွင် executable ညွှန်ကြားချက်များ သို့မဟုတ် စာချုပ်ခေါ်ဆိုမှုအတွက် လိုအပ်သော ခွင့်ပြုချက်များ ရှိရမည်။ Genesis ပြင်ပတွင် အခြား authority တစ်ခုအတွက် တိုက်ရိုက် `Register::trigger` ပြုလုပ်ရန် `CanRegisterTrigger { authority }` လိုအပ်သည်။ စာချုပ်အသက်သွင်းခြင်းသည် စာချုပ်၏ ကိုယ်ပိုင် မှတ်ပုံတင်ထားသော subject အောက်တွင် manifest trigger တစ်ခုကို မှတ်ပုံတင်နိုင်သည်။

### Data trigger နယ်ပယ်နှင့် စွမ်းရည် {#data-trigger-scope-and-capacity}

Data trigger ၏ filter သည် ၎င်း၏ authority ပိုင်ဆိုင်သော subject များအတွင်းတွင်သာ ရှိရမည်:

- `Account` filter သည် authority ၏ ကိုယ်ပိုင်အကောင့်ကို အမည်ဖော်ပြရမည်
- `Domain`၊ `AssetDefinition`၊ `Nft` သို့မဟုတ် `Rwa` filter သည် authority ပိုင်ဆိုင်သော domain၊ ပိုင်ဆိုင်မှု သတ်မှတ်ချက်၊ NFT သို့မဟုတ် RWA တစ်ခုကို အမည်ဖော်ပြရမည်
- `Trigger` filter သည် တူညီသော authority ရှိသည့် trigger တစ်ခုကို အမည်ဖော်ပြရမည်
- `Bond` filter သည် authority ပိုင်ဆိုင်သော ပိုင်ဆိုင်မှု သတ်မှတ်ချက်တစ်ခုကို အမည်ဖော်ပြရမည်
- `Asset` filter သည် ပိုင်ဆိုင်မှု၊ ၎င်း၏ ပိုင်ဆိုင်မှု သတ်မှတ်ချက် သို့မဟုတ် လွှဲပြောင်းမှု၏ မူလ သို့မဟုတ် ဦးတည်ရာ အကောင့်အနက် အနည်းဆုံး တစ်ခုကို ကန့်သတ်ရမည်ဖြစ်ပြီး ကန့်သတ်ချက်တစ်ခုစီသည် authority နှင့် သက်ဆိုင်ရမည်- အကောင့်သည် authority ဖြစ်သော ပိုင်ဆိုင်မှု ID၊ ၎င်းပိုင်ဆိုင်သော ပိုင်ဆိုင်မှု သတ်မှတ်ချက် သို့မဟုတ် ၎င်း၏ ကိုယ်ပိုင်အကောင့်

အခြား data filter အားလုံးသည် trigger ၏ authority အတွက် `CanRegisterGlobalDataTrigger { authority }` လိုအပ်သည်။ ယင်းတွင် `Any`၊ subject matcher မပါသော filter၊ authority မပိုင်ဆိုင်သော subject ကို အမည်ဖော်ပြသည့် filter နှင့် `Peer`၊ `Role`၊ `Configuration`၊ `RuntimeUpgrade` နှင့် `Governance` ကဲ့သို့ အခြား ဖြစ်ရပ်မိသားစုများ ပါဝင်သည်။ Iroha သည် ဤခွင့်ပြုချက်ကို မှတ်ပုံတင်သည့်အကောင့်၏ ကိုယ်ပိုင်ခွင့်ပြုချက်များပေါ်တွင် တိုက်ရိုက်စစ်ဆေးသောကြောင့် role တစ်ခုက ၎င်းကို မပေးနိုင်ပါ။ ပါလီမန်သည် stake ချိတ်ပိတ်ထားသော (bonded) နိုင်ငံသားတစ်ဦး တင်သွင်းသည့် `ProposeGlobalDataTriggerPermissionGovernance` အဆိုပြုချက်မှတစ်ဆင့် အကောင့်တစ်ခုအတွက် ၎င်းကို ပေးအပ်ခြင်း သို့မဟုတ် ရုပ်သိမ်းခြင်း ပြုလုပ်ပြီး genesis သည် ထိုကဲ့သို့သော trigger ကို မှတ်ပုံတင်ခြင်းမပြုမီ ၎င်းကို ပေးအပ်ရမည်။ Genesis ပြင်ပတွင် အခြား authority အတွက် တိုက်ရိုက်မှတ်ပုံတင်ခြင်းသည် `CanRegisterTrigger` ကို ဆက်လက်လိုအပ်သည်။

Trigger အလုပ်လုပ်မည့်အကြိမ်တိုင်း Iroha သည် နယ်ပယ်ကို ပြန်လည်စစ်ဆေးသည်။ ပိုင်ဆိုင်မှုနယ်ပယ်ရှိ trigger ကို ၎င်း၏ authority သည် subject ကို မပိုင်ဆိုင်တော့သရွေ့ ကျော်သွားပြီး global trigger ကို မှတ်ပုံတင်သည့်အကောင့်တွင် ခွင့်ပြုချက် မရှိသရွေ့ ကျော်သွားသည်။

Iroha သည် trigger ၏ authority တစ်ခုလျှင် data trigger အများဆုံး 64 ခုနှင့် စုစုပေါင်း data trigger 4,096 ခုအထိ လက်ခံသည်။ Data ဖြစ်ရပ်တစ်ခုစီအတွက် subject အတိအကျနှင့် ဖြစ်ရပ်မိသားစုကို ကီးအဖြစ် သတ်မှတ်ထားသော index တွင် ကိုယ်စားလှယ်လောင်းများကို ရှာဖွေပြီး trigger ID အစီအစဉ်အတိုင်း အကဲဖြတ်သည်။ အလုပ်လုပ်နေသော trigger က ထုတ်လွှတ်သည့် ဖြစ်ရပ်များကို နောက်ကိုယ်စားလှယ်လောင်းမတိုင်မီ depth-first နည်းဖြင့် လုပ်ဆောင်သည်။ Transaction တစ်ခုသည် cascade များအပါအဝင် data trigger များကို အများဆုံး 256 ကြိမ် အလုပ်လုပ်စေနိုင်ပြီး nesting ကို စမတ်စာချုပ်၏ `execution_depth` parameter ဖြင့် ကန့်သတ်ထားသည်။ Index scan များ၊ filter စစ်ဆေးမှုများ၊ အလုပ်လုပ်မှုများနှင့် trigger ကိုယ်ထည်များ၏ ညွှန်ကြားချက်များနှင့် IVM လုပ်ဆောင်မှုအားလုံးသည် မျှဝေထားသော ဘလော့ခ် gas ဘတ်ဂျက်ကို သုံးစွဲသည်။

Data trigger cascade သည် ဖြစ်ရပ်ကို ထုတ်လွှတ်ခဲ့သော transaction၊ time trigger အလုပ်လုပ်မှု သို့မဟုတ် pipeline trigger အလုပ်လုပ်မှုနှင့်အတူ atomic ဖြစ်သည်။ Trigger တစ်ခု မအောင်မြင်ပါက၊ အလုပ်လုပ်မှု သို့မဟုတ် အနက်ကန့်သတ်ချက်ကို ကျော်လွန်ပါက သို့မဟုတ် gas ဘတ်ဂျက်ကို ကုန်ခမ်းစေပါက Iroha သည် cascade ကို ၎င်း၏ မူလနှင့်အတူ ပြန်လှည့် (rollback) သည်။

## ပြန်လည်စမ်းသပ်မှု မူဝါဒ {#retry-policy}

Time trigger တွေက retry policy ကို ရွေးချယ်နိုင်ပါတယ်။ retry policy က set:

- `max_retries`: အစောပိုင်း မအောင်မြင်တဲ့ ပစ်ခတ်မှုအပြီး ပြန်လည်စမ်းသပ်မှု ဘယ်နှစ်ကြိမ်လုပ်ခွင့်ရှိလဲ။
- `retry_after_ms`: ထပ်မံစမ်းသပ်နိုင်ရန်အတွက် Iroha သည် ဘယ်လောက်ကြာကြာ စောင့်ဆိုင်းနေသနည်း။

ထပ်မံစမ်းသပ်ဖို့ ဘတ်ဂျက်ကုန်သွားတဲ့အခါ trigger က မှတ်ပုံတင်မထားဘူး။

## Query များ {#queries}

trigger status ကို စစ်ဆေးဖို့ လက်ရှိ trigger queries တွေကို သုံးပါ။

- [`FindTriggers`](/my/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/my/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/my/reference/queries.md#triggers-contracts-transactions-and-blocks)

နောက်တစ်ချက်ကြည့်ပါ-

- [Event trigger နမူနာ](/my/blockchain/trigger-examples.md)
- [ဖြစ်ရပ်များ](/my/blockchain/events.md)
- [ညွှန်ကြားချက်](/my/blockchain/instructions.md)
- [ခွင့်ပြုချက်များ](/my/blockchain/permissions.md)
