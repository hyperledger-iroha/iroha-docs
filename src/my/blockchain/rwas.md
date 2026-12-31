---
translation_locale: my
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ {#real-world-assets}

လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ (RWA) သည် ပိုင်ဆိုင်ခွင့် သို့မဟုတ် ထိန်းချုပ်ခွင့်ကို ချိန်းပေါ်တွင် ခြေရာခံမှတ်တမ်းတင်ထားသည့် ချိန်းပြင်ပ ပိုင်ဆိုင်မှုများကို ကိုယ်စားပြုသည်။ Iroha တွင် RWA တစ်ခုသည် လယ်ဂျာတွင် မှတ်ပုံတင်ထားသော အစုတစ်ခုဖြစ်ပြီး စနစ်က ထုတ်ပေးသည့် အမှတ်အသား၊ ပိုင်ရှင်အကောင့်၊ ပမာဏ၊ လုပ်ငန်းဆိုင်ရာ မက်တာဒေတာ၊ မူလရင်းမြစ်နှင့် လက်ဆင့်ကမ်းမှတ်တမ်း၊ လိုလျှင် ထည့်နိုင်သည့် သက်တမ်းအဆင့်အလိုက် ထိန်းချုပ်ချက်များ ပါဝင်သည်။

::: warning

မူလသတ်မှတ်ထားသော ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်က မူလဘလောက်တွင်ပင် RWA ညွှန်ကြားချက်တိုင်းကို ငြင်းပယ်သည်။ ထိုပရိုဂရမ်သုံးသည့် ကွန်ရက်တွင် RWA ဒေတာကို ဖတ်နိုင်သော်လည်း မည်သူမျှ အစုတစ်ခုကို မှတ်ပုံမတင်နိုင်သဖြင့် ဒေတာဖတ်ရန် တောင်းဆိုချက်များက ဘာမျှ ပြန်မပေးပါ။ RWA သုံးရန် ကွန်ရက်တွင် `RwaInstructionBox` ကို လက်ခံသည့် [ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်](/my/blockchain/permissions.md#runtime-validators) ကို ထည့်သွင်းရမည်။ ဤစာမျက်နှာ၏ ကျန်အပိုင်းတွင် ထိုကွန်ရက်မျိုး၌ ညွှန်ကြားချက်များ၏ လုပ်ဆောင်ပုံကို ဖော်ပြထားသည်။

:::

မူလသတ်မှတ်ထားသော ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်သုံးသည့် ကွန်ရက်တွင် ချိန်းပြင်ပ ပိုင်ဆိုင်မှုကို ကိုယ်စားပြုရန် အပိုင်းခွဲနိုင်သည့် ပမာဏအတွက် [ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှု](/my/blockchain/assets.md)၊ တစ်ခုတည်းသော ပစ္စည်းအတွက် [NFT](/my/blockchain/nfts.md) သို့မဟုတ် ကြွေးမြီအတွက် [ငွေချေးစာချုပ်](/my/blockchain/financial-instruments.md#bonds) ကို သုံးပါ။

RWA များသည် ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုလက်ကျန်များနှင့် ကွာခြားသည်:

- ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုဆိုသည်မှာ အကောင့်တစ်ခုက ကိုင်ဆောင်ထားပြီး အချင်းချင်း အစားထိုးလဲလှယ်နိုင်သော လက်ကျန်ဖြစ်သည်
- NFT ဆိုသည်မှာ ပိုင်ရှင်တစ်ဦးတည်းရှိသည့် ချိန်းပေါ်မှ ထပ်တူမရှိသော မှတ်တမ်းတစ်ခုဖြစ်သည်
- RWA ဆိုသည်မှာ လုပ်ငန်းဆိုင်ရာ မက်တာဒေတာ၊ ပမာဏ၊ ပမာဏကို ဆိုင်းငံ့ထားမှု၊ အစုကို ပိတ်ထားမှု၊ ပြန်လည်ရွေးယူမှု အခြေအနေ၊ မူလရင်းမြစ်နှင့် လက်ဆင့်ကမ်းမှတ်တမ်း၊ ထိန်းချုပ်သူဆိုင်ရာ မူဝါဒတို့ ပါဝင်နိုင်သည့် အစုတစ်ခုဖြစ်သည်

လယ်ဂျာတွင် အချင်းချင်း အစားထိုးလဲလှယ်နိုင်သော လက်ကျန်တစ်ခုသာ ဖော်ပြရုံဖြင့် မလုံလောက်ဘဲ ချိန်းပြင်ပရှိ သီးခြားအစုတစ်ခုကို ကိုယ်စားပြုရန် လိုအပ်လျှင် RWA များကို သုံးပါ။

## RWA အစု {#rwa-lot}

RWA အစုတစ်ခုတွင် အောက်ပါတို့ ပါဝင်သည်:

- `id`: စနစ်က ထုတ်ပေးသည့် စံပုံစံ RWA အမှတ်အသား။ `<hash>$<domain>` ဟု ပြသသည်
- `owned_by`: အစုကို လက်ရှိပိုင်ဆိုင်သည့် အကောင့်
- `quantity`: အစုက ကိုယ်စားပြုသည့် လက်ကျန်ပမာဏ
- `spec`: ဒဿမနေရာ အရေအတွက်ကဲ့သို့ ပမာဏဆိုင်ရာ သတ်မှတ်ချက်
- `primary_reference`: ချိန်းပြင်ပရှိ အဓိက အတည်ပြုမှတ်တမ်း၊ အသိအမှတ်ပြုလက်မှတ်၊ ငွေတောင်းခံလွှာ သို့မဟုတ် မှတ်ပုံတင်စာရင်း ရည်ညွှန်းချက်
- `status`: လိုလျှင် ထည့်နိုင်သည့် လုပ်ငန်းအခြေအနေ ဖော်ပြချက်စာသား
- `metadata`: လုပ်ငန်းနောက်ခံ အချက်အလက်များ ဖော်ပြရန်နှင့် အညွှန်းပြုရန် သုံးသည့် အရွယ်ငယ်သော JSON အကွက်များ
- `parents`: ဤအစုကို ဆင့်ပွားဖန်တီးရာတွင် သုံးခဲ့သည့် မူလအစုများ
- `controls`: ထိန်းချုပ်သူ အကောင့်များ၊ ထိန်းချုပ်သူ အခန်းကဏ္ဍများနှင့် ဖွင့်ထားသည့် ထိန်းချုပ်သူ လုပ်ဆောင်ချက်များ
- `is_frozen` နှင့် `held_quantity`: ရန်းတိုင်မ်က မဖြစ်မနေ လိုက်နာစေသည့် သက်တမ်းအဆင့် အခြေအနေ

ချိန်းပေါ်ရှိ ပေးပို့ဒေတာကို အရွယ်သေးအောင် ထားပါ။ အရွယ်ကြီးသည့် ဥပဒေဆိုင်ရာ စာရွက်စာတမ်းများ၊ စစ်ဆေးရေးအစီရင်ခံစာများနှင့် စာရင်းစစ်ဆေးမှု ဒေတာအစုများကို WSV ပြင်ပတွင် သိမ်းပါ။ ထို့နောက် ဟက်ရှ်အနှစ်ချုပ်၊ URI၊ SoraFS လမ်းကြောင်း သို့မဟုတ် အကြောင်းအရာဖော်ပြချက်ဖိုင် ရည်ညွှန်းချက်ကို RWA မက်တာဒေတာတွင် ထည့်ပါ။

## အမှတ်အသားများ {#identifiers}

`RegisterRwa` က ခေါ်သုံးသူ ရွေးထားသည့် `id` ကို လက်မခံသကဲ့သို့ `owner` အကွက်ကိုလည်း လက်မခံပါ။ ထရန်ဇက်ရှင်အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်သည် ကနဦး `owned_by` အကောင့်ဖြစ်လာပြီး ရန်းတိုင်မ်က ပစ်မှတ်ဒိုမိန်းတွင် `RwaId` ကို ထုတ်ပေးသည်။

RWA ID ၏ စာသားပုံစံမှာ အောက်ပါအတိုင်းဖြစ်သည်:

```text
<generated-hash>$<domain>
```

ဥပမာ:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

အက်ပ်များသည် မိမိတို့၏ လုပ်ငန်းသုံး အမှတ်အသားကို `primary_reference` သို့မဟုတ် `metadata` တွင် သိမ်းသင့်သည်။ ထရန်ဇက်ရှင် အပြီးသတ်အတည်ပြုပြီးနောက် စနစ်က ထုတ်ပေးသည့် `RwaId` ကို `RwaEvent::Created`၊ `FindRwas`၊ `/v1/rwas` သို့မဟုတ် ဘလောက်ချိန်း ကြည့်ရှုရေးကိရိယာ၏ လမ်းကြောင်းအစုမှ ရှာယူသင့်သည်။

## စတင်ချိန်မှ အဆုံးသတ်ချိန်အထိ အဆင့်များ {#lifecycle}

အသုံးများသည့် RWA လုပ်ငန်းစဉ်များတွင် အောက်ပါတို့ ပါဝင်သည်:

| လုပ်ဆောင်ချက် | လုပ်ဆောင်ပုံ |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | ဒိုမိန်းတစ်ခုတွင် စနစ်က ID ထုတ်ပေးသည့် အစုတစ်ခု ဖန်တီးသည်။ ထရန်ဇက်ရှင်အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်သည် `owned_by` ဖြစ်လာသည်။ |
| `TransferRwa` | ပမာဏကို အခြားအကောင့်တစ်ခုသို့ လွှဲပြောင်းသည်။ အားလုံးလွှဲလျှင် `owned_by` ပြောင်းနိုင်သည်။ တစ်စိတ်တစ်ပိုင်းသာ လွှဲလျှင် စနစ်က ID ထုတ်ပေးသည့် သီးခြားဆင့်ပွားအစုတစ်ခု ဖန်တီးသည်။ |
| `HoldRwa` | ပမာဏကို သီးသန့်ဖယ်၍ ဆိုင်းငံ့ထားသည်။ ပြင်ဆင်သတ်မှတ်ထားသည့် ထိန်းချုပ်သူနှင့် `hold_enabled` လိုအပ်သည်။ |
| `ReleaseRwa` | ပမာဏကို ဆိုင်းငံ့ထားခြင်းမှ လွှတ်ပေးသည်။ ပြင်ဆင်သတ်မှတ်ထားသည့် ထိန်းချုပ်သူနှင့် `hold_enabled` လိုအပ်သည်။ |
| `FreezeRwa` | ပိုင်ရှင်၏ ပုံမှန်လုပ်ဆောင်ချက်များကို ပိတ်ထားသည်။ ပြင်ဆင်သတ်မှတ်ထားသည့် ထိန်းချုပ်သူနှင့် `freeze_enabled` လိုအပ်သည်။ |
| `UnfreezeRwa` | ပိုင်ရှင်၏ ပုံမှန်လုပ်ဆောင်ချက်များကို ပြန်ဖွင့်သည်။ ပြင်ဆင်သတ်မှတ်ထားသည့် ထိန်းချုပ်သူနှင့် `freeze_enabled` လိုအပ်သည်။ |
| `RedeemRwa` | လည်ပတ်သုံးစွဲနေသည့် ပမာဏမှ အပြီးတိုင် နုတ်ယူသည်။ `redeem_enabled` မှန်လျှင် ပိုင်ရှင် သို့မဟုတ် ထိန်းချုပ်သူတစ်ဦးက တင်သွင်းနိုင်သည်။ |
| `MergeRwas` | ဒိုမိန်းနှင့် သတ်မှတ်ချက်တူသော မူလအစုများမှ ပမာဏများကို အသစ်ဖန်တီးသည့် ဆင့်ပွားအစုတစ်ခုတွင် ပေါင်းစည်းသည်။ ဆင့်ပွားအစုတွင် ထိန်းချုပ်ချက်များ မပါပါ။ |
| `ForceTransferRwa` | ထိန်းချုပ်သူ၏ လုပ်ငန်းစဉ်မှတစ်ဆင့် ပမာဏကို လွှဲပြောင်းသည်။ ပြင်ဆင်သတ်မှတ်ထားသည့် ထိန်းချုပ်သူနှင့် `force_transfer_enabled` လိုအပ်သည်။ |
| `SetRwaControls` | အစု၏ ထိန်းချုပ်မှုမူဝါဒကို အစားထိုးသည်။ ပိုင်ရှင် သို့မဟုတ် ထိန်းချုပ်သူတစ်ဦး ဖြစ်ရမည်။ |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | အစု၏ မက်တာဒေတာကို ပြင်ဆင်သည်။ ပိုင်ရှင် သို့မဟုတ် ထိန်းချုပ်သူတစ်ဦး ဖြစ်ရမည်။ ပိတ်ထားသည့် အစုများအတွက် ထိန်းချုပ်သူ ဖြစ်ရမည်။ |

ဆိုင်းငံ့ထားသည့် ပမာဏကို လွှဲပြောင်းခြင်း၊ ပေါင်းစည်းခြင်း၊ ပြန်လည်ရွေးယူခြင်း သို့မဟုတ် အတင်းအကျပ် လွှဲပြောင်းခြင်း မပြုနိုင်ပါ။ အစုတစ်ခုကို ပိတ်ထားစဉ် ထိန်းချုပ်သူကသာ ၎င်းကို လွှဲပြောင်းခြင်း၊ ပေါင်းစည်းခြင်း သို့မဟုတ် ပြန်လည်ရွေးယူခြင်း ပြုနိုင်သည်။

`UnregisterRwa` ညွှန်ကြားချက် မရှိပါ။ ကိုယ်စားပြုထားသည့် ပမာဏကို လွှဲအပ်ပြီး၊ သုံးစွဲပြီး၊ စာရင်းရှင်းလင်းပြီး သို့မဟုတ် အခြားနည်းဖြင့် လည်ပတ်သုံးစွဲမှုမှ ဖယ်ရှားပြီးသည့်အခါ ချိန်းပြင်ပ အစုကို `RedeemRwa` ဖြင့် စာရင်းမှ ပယ်ဖျက်ပါ။

## မက်တာဒေတာနှင့် ထိန်းချုပ်ချက်များ {#metadata-and-controls}

အက်ပ်များက အစုကို ခွဲခြားသတ်မှတ်ပြီး စစ်ဆေးအတည်ပြုနိုင်ရန် အထောက်အကူပြုသည့် အချက်အလက်အကျဉ်းများအတွက် မက်တာဒေတာကို သုံးပါ:

- ပိုင်ဆိုင်မှုအမျိုးအစားအုပ်စု၊ ထုတ်ဝေသူ၊ ကိုယ်စား ထိန်းသိမ်းပေးသူ သို့မဟုတ် မှတ်ပုံတင်စာရင်း ရည်ညွှန်းချက်
- ကုန်လှောင်ရုံ၊ လုံခြုံသိုလှောင်ရာ၊ ISIN၊ ငွေတောင်းခံလွှာ သို့မဟုတ် အသိအမှတ်ပြုလက်မှတ်တို့၏ အမှတ်အသားများ
- မှန်ကန်ကြောင်း ထောက်ခံချက်များနှင့် ဥပဒေဆိုင်ရာ စာရွက်စာတမ်းများ၏ အကြောင်းအရာဟက်ရှ်များ
- ပိုကြီးသည့် အထောက်အထားအစုများအတွက် SoraFS လမ်းကြောင်းများ သို့မဟုတ် အကြောင်းအရာဖော်ပြချက်ဖိုင် ရည်ညွှန်းချက်များ
- ချိန်းပြင်ပ ဝန်ဆောင်မှုများက သုံးသည့် သက်တမ်းစေ့ချိန်၊ တရားစီရင်ပိုင်ခွင့်နယ်မြေ သို့မဟုတ် စည်းမျဉ်းလိုက်နာမှုဆိုင်ရာ အမှတ်အသားများ

`RwaControlPolicy` တွင် အောက်ပါအကွက်များ ပါသည်။

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

ထိန်းချုပ်သူ အကောင့်များနှင့် အခန်းကဏ္ဍများသည် သက်ဆိုင်ရာ အမှန်အမှားပြ ကိန်းရှင်များဖြင့် ဖွင့်ထားသည့် လုပ်ဆောင်ချက်များကိုသာ လုပ်နိုင်သည်။ ဤမူဝါဒတွင် လွှဲပြောင်းခွင့်ပြုထားသူ စာရင်း မပါပါ။

## ဒေတာဖတ်ရန် တောင်းဆိုချက်များ၊ ဖြစ်ရပ်များနှင့် API {#queries-events-and-apis}

မှတ်ပုံတင်ထားသည့် RWA အစုများကို စာရင်းပြရန် [`FindRwas`](/my/reference/queries.md#assets-nfts-and-rwas) ကို သုံးပါ။ အပြောင်းအလဲများ ဖြစ်ပေါ်ချိန်တွင်ပင် သိရှိရန် လိုအပ်သည့် အက်ပ်များသည် ဖန်တီးခြင်း၊ ပိုင်ရှင်ပြောင်းခြင်း၊ အစုခွဲခြင်း၊ ပေါင်းစည်းခြင်း၊ ပြန်လည်ရွေးယူခြင်း၊ ပိတ်ခြင်း၊ ပြန်ဖွင့်ခြင်း၊ ပမာဏကို ဆိုင်းငံ့ခြင်း၊ ဆိုင်းငံ့မှု ရုပ်သိမ်းခြင်း၊ အတင်းအကျပ် လွှဲပြောင်းခြင်း၊ ထိန်းချုပ်ချက် ပြောင်းလဲခြင်းနှင့် မက်တာဒေတာဆိုင်ရာ [`Rwa` ဒေတာဖြစ်ရပ်များ](/my/blockchain/filters.md#data-event-filters) ကို လက်ခံရယူရန် စာရင်းသွင်းနိုင်သည်။

Torii က `/v1/rwas` နှင့် `/v1/rwas/query` ကဲ့သို့ ချိန်းအခြေအနေဆိုင်ရာ လမ်းကြောင်းများကို ဖွင့်ပေးထားသည်။ ဘလောက်ချိန်း ကြည့်ရှုရေး လမ်းကြောင်းအုပ်စုကို ဖွင့်ထားလျှင် `/v1/explorer/rwas` နှင့် `/v1/explorer/rwas/{rwa_id}` ကဲ့သို့ လမ်းကြောင်းများကိုလည်း ပံ့ပိုးပေးသည်။ နုဒ်က ပေးသည့် တုံ့ပြန်ချက်ပုံစံ အတိအကျကို သိရန် အလိုအလျောက်ထုတ်လုပ်ထားသော ကလိုင်းယင့်များသည် လက်ရှိလည်ပတ်နေသည့် စနစ်၏ [`/openapi.json`](/my/reference/torii-endpoints.md#common-endpoints) စာတမ်းကို ဦးစားပေးသုံးသင့်သည်။

### Taira တွင် စမ်းကြည့်ခြင်း {#try-it-on-taira}

အများသုံး Taira တွင် လက်ရှိ မှတ်ပုံတင်ထားသည့် RWA အစုများ ရှိမရှိ စစ်ဆေးပါ:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

လက်ရှိလည်ပတ်နေသည့် Taira ၏ OpenAPI စာတမ်းတွင် ဖော်ပြထားသော RWA လမ်းကြောင်းများကို စာရင်းပြပါ:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

ကွန်ရက်တွင် အစုမရှိလျှင် `items` အထွက်ဒေတာ ဗလာဖြစ်ခြင်းမှာ ပုံမှန်ဖြစ်သည်။ မှတ်ပုံတင်ခြင်း၊ လွှဲပြောင်းခြင်း၊ ပမာဏကို ဆိုင်းငံ့ခြင်း၊ အစုကို ပိတ်ထားခြင်းနှင့် ပြန်လည်ရွေးယူခြင်းတို့သည် လက်မှတ်ပါ ထရန်ဇက်ရှင်များဖြစ်သည်။

## စမ်းကြည့်ခြင်း {#try-it}

အောက်ပါနမူနာများတွင် [ဘုံပြင်ဆင်သတ်မှတ်နည်း](/my/guide/tutorials/python.md#shared-setup) မှ Python SDK လုပ်ဆောင်ချက်များကို သုံးသည်။ ထရန်ဇက်ရှင် မတင်သွင်းမီ အကောင့် ID၊ လျှို့ဝှက်ကီးများနှင့် ထုတ်ပေးထားသည့် အစု ID တို့ကို သင့်ကွန်ရက်မှ တန်ဖိုးများဖြင့် အစားထိုးပါ။ လယ်ဂျာကို ပြောင်းလဲသည့် နမူနာများသည် ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်က RWA ညွှန်ကြားချက်များကို လက်ခံသည့် ကွန်ရက်တွင်သာ အလုပ်လုပ်သည်။

နမူနာများတွင် အကူကိရိယာနှစ်ခုကို မျှသုံးသည်။ `NETWORK_ID` နှင့် `CHAIN_DISCRIMINANT` က သင့်ကွန်ရက်ကို ခွဲခြားသတ်မှတ်ပြီး `authority_fee_payment` က လက်မှတ်ထိုးသည့် အကောင့်ကို ဝန်ဆောင်ခ ပေးစေသည်။

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### RWA API လမ်းကြောင်းများ ရှာဖွေခြင်း {#discover-rwa-api-routes}

ဤဖတ်ရန်သီးသန့် နမူနာတွင် အက်ပ်သုံး RWA လမ်းကြောင်းများအနက် မည်သည့်လမ်းကြောင်းများ ဖွင့်ထားကြောင်း လည်ပတ်နေသည့် Torii နုဒ်ထံ မေးမြန်းသည်:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

စာရင်းဗလာဖြစ်လျှင် နုဒ်က အခြား Torii API များမှတစ်ဆင့် RWA ညွှန်ကြားချက်များနှင့် ဒေတာဖတ်ရန် တောင်းဆိုချက်များကို ပံ့ပိုးပေးနေဆဲ ဖြစ်နိုင်သော်လည်း စိတ်ကြိုက်ရွေးဖွင့်နိုင်သည့် JSON လမ်းကြောင်းအုပ်စုကို ဖွင့်ပေးမထားပါ။

### ကုန်လှောင်ရုံ လက်ခံဖြတ်ပိုင်း မှတ်ပုံတင်ခြင်း {#register-a-warehouse-receipt}

လုပ်ငန်းဆိုင်ရာ လုပ်ဆောင်ချက်တစ်ခုကို လက်မှတ်ပါ ထရန်ဇက်ရှင်တစ်ခုအဖြစ် ပြုလုပ်လိုလျှင် မူကြမ်းကို သုံးပါ။ လုပ်ငန်း၏ အတည်ပြုမှတ်တမ်းနံပါတ်ကို `primary_reference` တွင် ထည့်ပြီး ထရန်ဇက်ရှင်ကို အပြီးသတ်အတည်ပြုပြီးနောက် လယ်ဂျာ ID ကို ထုတ်ပေးသည်။

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

ထရန်ဇက်ရှင်ကို အပြီးသတ်အတည်ပြုပြီးနောက် ထုတ်ပေးထားသည့် RWA ID ကို ရှာရန် အကောင့်ပိုင် အစုများကို စာရင်းပြပါ။

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

အချက်အလက် ရှာဖွေကြည့်ရှုသည့် လမ်းကြောင်းများကို ဖွင့်ထားသော နုဒ်များက လုပ်ငန်းဆိုင်ရာ ကိုးကားချက်ကိုလည်း ပြန်ပေးနိုင်သည်။

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### စစ်ဆေးချက်ကို အတည်ပြုပြီး အခကြေးငွေ ခွဲဝေခြင်း {#verify-an-inspection-and-split-fees}

ပြေစာအသစ်နှင့် လယ်ဂျာရှာဖွေစနစ်ဖွင့်ထားသော နုတ်ကို သုံးပါ။ ငွေလွှဲမှုတစ်ခုတည်းတွင် Aliceသည် ဖန်တီးသူအား `ROSE_ASSET` နှစ်ယူနစ်နှင့် ပွဲစားအား တစ်ယူနစ်ပေးပြီး ကုန်အသုတ်မှ ယူနစ် ၁၀၀ လုံးကို Bobထံ လွှဲပေးသည်။ ကွန်ရက်ခကို သီးခြားထားပါ။

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

ဤဥပမာတွင် စစ်ဆေးသူ၏ အခန်းကဏ္ဍကို သရုပ်ပြထားသည်။ အမှန်တကယ် ပို့ဆောင်ရာတွင် အစီရင်ခံစာနှင့် လက်မှတ်ထိုးထားသော ထုတ်ပြန်ချက်ကို ကွင်းဆက်ပြင်ပတွင် သိမ်းကာ စစ်ဆေးသူ၏ အများသုံးသော့ကို သီးခြားလမ်းကြောင်းမှ ရယူပါ။ သုံးစွဲသူဆော့ဖ်ဝဲက လက်မှတ်ကို စစ်ဆေးသည်။ စာရင်းတွင် ဟက်ရှ်တန်ဖိုးကို မှတ်တမ်းတင်သည်။

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

`Applied` ပြီးနောက် ဤငွေလွှဲမှု၏ ပိုင်ရှင်၊ ဟက်ရှ်နှင့် ဝင်ငွေနှစ်ခုကို စစ်ပါ။ အချိန်ကုန်လျှင် ထပ်မကြိုးစားမီ ပြထားသော ဟက်ရှ်ဖြင့် ရှာပါ။

### ယာယီထိန်းထားမှုဖြင့် လွှဲပြောင်းခြင်း {#transfer-with-a-temporary-hold}

ချိန်းက ထုတ်ပေးပြီး ပြန်ပို့လာသည့် RWA ID ကို သုံးပါ။ ဤနမူနာတွင် `alice` သည် ပိုင်ရှင်ဖြစ်သည့်အပြင် `hold_enabled` ဖွင့်ထားသည့် ထိန်းချုပ်သူအဖြစ်လည်း သတ်မှတ်ထားသည်ဟု ယူဆသည်။

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

ချိန်းပြင်ပ လုပ်ငန်းစဉ် အောင်မြင်ပြီးနောက် `ReleaseRwa` ကို တင်သွင်းပါ:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### ထိန်းချုပ်ချက်များနှင့် စာရင်းစစ်မက်တာဒေတာ ထည့်ခြင်း {#add-controls-and-audit-metadata}

ထိန်းချုပ်ချက်များနှင့် မက်တာဒေတာသည် သီးခြားစီဖြစ်သည်။ ထိန်းချုပ်သူဆိုင်ရာ မူဝါဒအတွက် ထိန်းချုပ်ချက်များကို သုံးပြီး အက်ပ်များ သို့မဟုတ် စာရင်းစစ်များက ဖော်ပြရန်လိုသည့် အချက်အလက်များအတွက် မက်တာဒေတာကို သုံးပါ:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### ပမာဏကို ပြန်လည်ရွေးယူခြင်း သို့မဟုတ် အသုံးပြုမှုမှ ပယ်ဖျက်ခြင်း {#redeem-or-retire-quantity}

အစုက ကိုယ်စားပြုသည့် ချိန်းပြင်ပ ပိုင်ဆိုင်မှုကို လွှဲအပ်ပြီး၊ သုံးစွဲပြီး၊ အသုံးပြုမှု ရပ်ဆိုင်းပြီး သို့မဟုတ် အခြားနည်းဖြင့် လည်ပတ်သုံးစွဲမှုမှ ဖယ်ရှားပြီးသည့်အခါ `RedeemRwa` ကို တင်သွင်းပါ။ ဤညွှန်ကြားချက်က တင်သွင်းသည့် ပမာဏကို အစုမှ အပြီးတိုင် နုတ်ယူသည်။ အစုတွင် `redeem_enabled` ကို ဖွင့်ထားရမည်။ လက်မှတ်ထိုးသူသည် ပိုင်ရှင် သို့မဟုတ် ထိန်းချုပ်သူတစ်ဦး ဖြစ်ရမည်။

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### စည်းမျဉ်းလိုက်နာမှု စစ်ဆေးနေစဉ် ခေတ္တပိတ်ထားခြင်း {#freeze-during-compliance-review}

ချိန်းပြင်ပ စိစစ်မှုအတွက် ပိုင်ရှင်၏ ပုံမှန်လုပ်ဆောင်ချက်များကို ပိတ်ထားရန် လိုအပ်လျှင် `FreezeRwa` ကို တင်သွင်းပါ။ လက်မှတ်ထိုးသူသည် ထိန်းချုပ်သူ ဖြစ်ရမည်။ အစုတွင် `freeze_enabled` ကို ဖွင့်ထားရမည်။

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

စိစစ်မှု အောင်မြင်ပြီးနောက် `UnfreezeRwa` ကို တင်သွင်းပါ:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### ငွေတောင်းခံလွှာအရ ရရန်ရှိငွေ {#invoice-receivable}

ငွေတောင်းခံလွှာအမှတ်ကို `primary_reference` နှင့် မက်တာဒေတာတွင် သိမ်း၍ ငွေတောင်းခံလွှာကို RWA အစုတစ်ခုအဖြစ် ကိုယ်စားပြုပါ။ မှတ်ပုံတင်ပြီးနောက် လွှဲပြောင်းရန်နှင့် ပြန်လည်ရွေးယူရန် စနစ်က ထုတ်ပေးသည့် ID ကို သုံးပါ။

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

ရရန်ရှိငွေအပေါ် အခြေခံ၍ ငွေကြေးထောက်ပံ့မှု ရရှိသည့်အခါ သို့မဟုတ် ထိုငွေကို ပေးချေပြီးသည့်အခါ စနစ်က ထုတ်ပေးသည့် ငွေတောင်းခံလွှာအစု ID ကို သုံးပါ:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

ချိန်းပြင်ပတွင် စာရင်းရှင်းလင်းပြီးနောက် အစုက ကိုယ်စားပြုသည့် ပမာဏကို ပြန်လည်ရွေးယူပါ:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### ကာဗွန်ခရက်ဒစ် အသုံးပြုပြီးအဖြစ် ပယ်ဖျက်ခြင်း {#carbon-credit-retirement}

တောင်းခံရယူပြီးသည့် ကာဗွန်ခရက်ဒစ်များကို လည်ပတ်သုံးစွဲမှုမှ ဖယ်ရှားရန် `RedeemRwa` ကို တင်သွင်းပါ။ ချိန်းပြင်ပရှိ အသိအမှတ်ပြုလက်မှတ် သို့မဟုတ် မှတ်ပုံတင်စာရင်းမှ သက်သေကို မက်တာဒေတာတွင် သိမ်းပါ:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### အစုနှစ်ခု ပေါင်းခြင်း {#merge-two-lots}

ချိန်းပြင်ပရှိ ကိုင်ဆောင်မှုနှစ်ခုကို တစ်ခုတည်းအဖြစ် စုပေါင်းသည့်အခါ အစုများကို ပေါင်းစည်းပါ။ မူလအစုများသည် ဒိုမိန်းတစ်ခုတည်းတွင် ရှိရပြီး တူညီသည့် ပမာဏသတ်မှတ်ချက်ကို သုံးရမည်။ ရန်းတိုင်မ်က ဆင့်ပွားအစု ID ကို ထုတ်ပေးသည်။

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

Python ထရန်ဇက်ရှင် နမူနာအပြည့်အစုံအတွက် [လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ](/my/guide/tutorials/python.md#real-world-assets) ကို ကြည့်ပါ။

## ဆက်စပ်စာရွက်စာတမ်းများ {#related-docs}

- [ပိုင်ဆိုင်မှုများ](/my/blockchain/assets.md)
- [မက်တာဒေတာ](/my/blockchain/metadata.md)
- [Iroha အထူးညွှန်ကြားချက်များ](/my/blockchain/instructions.md)
- [ဒေတာဖတ်ရန် တောင်းဆိုချက်များ](/my/reference/queries.md#assets-nfts-and-rwas)
- [Torii ဆက်သွယ်ရာလိပ်စာများ](/my/reference/torii-endpoints.md#app-and-sora-route-families)
