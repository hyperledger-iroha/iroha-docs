---
translation_locale: my
translation_source: /blockchain/filters.md
translation_source_hash: c1976c280050a610146ee981c07a582015d4d8643ec3f6f635ee5a7f3918d4b3
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Filters များ {#filters}

event streams တွေကို ကျဉ်းမြောင်းစေပြီး trigger အခြေအနေတွေကို filter လုပ်ပေးပါတယ်။ လက်ရှိထိပ်ဆုံးအဆင့်ဖြစ်စဉ် filter က `EventFilterBox` ဖြစ်ပြီး ဒီဖြစ်ရပ်မိသားစုတွေနဲ့ ကိုက်ညီနိုင်ပါတယ်။

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

လုပ်ငန်းစဉ်နှင့် ကိုက်ညီသော အကျဉ်းမြောင်းဆုံး filter ကို သုံးပါ။ `DataEventFilter::Any` ကဲ့သို့ ကျယ်ပြန့်သော filter များသည် ပြဿနာရှာဖွေစစ်ဆေးရန် အသုံးဝင်သော်လည်း ဖြစ်ရပ်တိုင်းအတွက် trigger သို့မဟုတ် subscriber နှင့် ကိုက်ညီမှု စစ်ဆေးရသော ကုန်ကျစရိတ် ဖြစ်စေသည်။

## ဒေတာဖြစ်ရပ် စစ်ဆေးခြင်း {#data-event-filters}

`DataEventFilter` သည် blockchain ledger ဒေတာဖြစ်စဉ်များနှင့် ကိုက်ညီသည်။ ၎င်း၏လက်ရှိဗားရှင်းများမှာ:

|အပြောင်းအလဲ|အဖြစ်အပျက် မိသားစု|
| --- | --- |
|`Any` |ဘယ်ဒေတာဖြစ်ရပ်မဆို |
| `Peer` | Peer ၏ ဘဝစက်ဝန်း ဖြစ်ရပ်များ |
|`Domain` |Domain lifecycle နှင့် metadata ဖြစ်ရပ်များ |
| `Account` | အကောင့် ဘဝစက်ဝန်း၊ metadata၊ alias နှင့် အထောက်အထား ဖြစ်ရပ်များ |
|`Asset` |အရင်းအမြစ် balance နှင့် metadata ဖြစ်ရပ်များ |
|`AssetDefinition` |Asset Definition Lifecycle၊ မူဝါဒနဲ့ metadata ဖြစ်ရပ်များ |
|`Nft` |NFT ဘဝပတ်ဝန်းကျင်နှင့် metadata ဖြစ်ရပ်များ |
|`Rwa` |Real world asset lifecycle ဖြစ်ရပ်များ |
|`Trigger` |trigger lifecycle နှင့် metadata ဖြစ်စဉ်များ |
|`Role` |Role lifecycle ဖြစ်ရပ်များ |
|`Configuration` |ကွင်းဆက်ပေါ်က ဖွဲ့စည်းမှုဖြစ်ရပ်များ |
|`Executor` |ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်ရေး ပတ်ဝန်းကျင် အကောင်အ ထည်ဖော်မှု ဖြစ်ရပ်များ |
|`Proof` |အထောက်အထား စစ်ဆေးမှု သက်တမ်းပတ်ဝန်းကျင် ဖြစ်ရပ်များ |
|`VerifyingKey` |Verifying-key မှတ်ပုံတင်ဖြစ်ရပ်များ |
|`RuntimeUpgrade` |ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်ရေး ပတ်ဝန်းကျင် အဆင့်မြှင့်တင်မှု ဖြစ်ရပ်များ |
| `Soradns` | Resolver လမ်းညွှန်စာရင်း အုပ်ချုပ်မှု ဖြစ်ရပ်များ |
|`Sorafs` |SoraFS gateway လိုက်နာမှုဖြစ်ရပ်များ |
| `Musubi` | Musubi ပက်ကေ့ချ် မှတ်ပုံတင်စာရင်းနှင့် archive သက်တမ်းစက်ဝန်း ဖြစ်ရပ်များ |
| `SpaceDirectory` | Data space လမ်းညွှန်၏ manifest သက်တမ်းစက်ဝန်း ဖြစ်ရပ်များ |
|`Escrow` |ပွင့်လင်းမြင်သာသော Native Assets Escrow Lifecycle ဖြစ်ရပ်များ |
|`Oracle` |Oracle feed ဖြစ်ရပ်များ |
|`Social` |ဗိုင်းရပ်စ် လှုံ့ဆော်မှု ဖြစ်စဉ်များ |
|`Bridge` |တံတားပွဲများ |
| `Governance` | အုပ်ချုပ်မှု သက်တမ်းစက်ဝန်း ဖြစ်ရပ်များ |
| `GameSession` | မူလ (native) ပြိုင်ပွဲ ဖြစ်ရပ်များ၊ လိုအပ်ပါက ပြိုင်ပွဲတစ်ခုအတွက်သာ |
| `Sccp` | SCCP ကွင်းဆက်ဖြတ်ကျော် ဖြစ်ရပ်များ |
| `KagemushaLoadCommitted` | KAGEMUSHA Load လုပ်ဆောင်မှု ဖြစ်ရပ်များ၊ လိုအပ်ပါက ပြေစာ digest တစ်ခုအတွက်သာ |
| `Bond` | မူလ ငွေချေးစာချုပ် (bond) ဝန်ဆောင်မှု ဖြစ်ရပ်များ၊ လိုအပ်ပါက ငွေချေးစာချုပ်တစ်ခုအတွက်သာ |

ကွန်ကရစ်စစ်ဆေးမှု အများစုသည် ရွေးချယ်စရာ ID ကိုက်ညီခြင်းနှင့် ဖြစ်ရပ်အစီအစဉ် နှာခေါင်းစည်းကိုလည်းခွင့်ပြုသည်။ ဥပမာ၊ အရင်းအမြစ်စစ်ဆေးမှုတစ်ခုသည်အရင်းအမြစ်တစ်ခုသို့မဟုတ်အရင်းအမြတ်ဖြစ်ရပ်တန်းတစ်ခုနှင့် ကိုက်ညီနိုင်ပြီး trigger filter သည် trigger ID နှင့် trigger event set တို့ကို ကိုက်ညီစေသည်။

## ဆော့ဖ်ဝဲ စီမံခန့်ခွဲမှု လုပ်ငန်းခွင် Filters {#pipeline-filters}

Pipeline filter များသည် ဘလော့ခ်၊ transaction၊ ပေါင်းစည်းမှုနှင့် witness ဖြစ်ရပ်များကဲ့သို့ လုပ်ဆောင်မှုဖြစ်ရပ်များကို ရွေးချယ်သည်။ လယ်ဂျာဒေတာ အရာဝတ္ထုများထက် pipeline အခြေအနေကို တုံ့ပြန်သည့် လည်ပတ်ရေးဆိုင်ရာ စာရင်းသွင်းစောင့်ကြည့်မှု၊ ဘလော့ခ်လုပ်ဆောင်မှု ကြည့်ရှုမျက်နှာပြင်နှင့် trigger များအတွက် ၎င်းတို့ကို သုံးပါ။

## Trigger Filters များ {#trigger-filters}

trigger တွေက သူတို့အခြေအနေကို `EventFilterBox` အဖြစ် သိမ်းဆည်းတယ်။ trigger လုပ်ဆောင်ချက်တစ်ခုမှာလည်း

- အပြီးသတ်လို့ရတဲ့
- ထပ်ကျော့ခြင်း မူဝါဒ
- ခွင့်ပြုချက် အရင်းအမြစ်စာရင်း
- ရွေးချယ်စရာ Time-Trigger ပြန်လည်စမ်းသပ်မှု မူဝါဒ
- metadata များ

trigger authorization principal မှာ executable ကလိုအပ်တဲ့ ခွင့်ပြုချက်တွေရှိဖို့လိုပါတယ်။ သက်တမ်းရှည်ရှိတဲ့ trigger တွေအတွက် ရည်စူးထားတဲ့ နည်းပညာ အကောင့်တွေကို ဦးစားပေးပါ။

## မေးမြန်းမှု စစ်ဆေးခြင်း {#query-filters}

Query Filters သည် Event Filter များနှင့် သီးခြားဖြစ်သည်။ Iterable queries များသည် predicate နှင့် selector support ကို ဖော်ပြနိုင်သည်။ query-specific typeed filter များကို SDK မှအသုံးပြု၍ filter input သည် query output အမျိုးအစားနှင့် ကိုက်ညီစေရန်။

နောက်တစ်ချက်ကြည့်ပါ-

- [ဖြစ်ရပ်များ](/my/blockchain/events.md)
- [ပိုင်ဆိုင်မှုများကို စံညွှန်ကြားချက်ဖြင့် ကြားခံထိန်းသိမ်းခြင်း](/my/blockchain/escrow.md#queries-and-events)
- [နှိုးစက်များ](/my/blockchain/triggers.md)
- [Query များ](/my/blockchain/queries.md)
- [မေးမြန်းချက် အကိုးအကား](/my/reference/queries.md)
