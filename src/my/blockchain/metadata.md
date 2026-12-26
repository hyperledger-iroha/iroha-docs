---
translation_locale: my
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# မက်တာဒေတာ {#metadata}

မက်တာဒေတာသည် လယ်ဂျာအော့ဘ်ဂျက်များနှင့် တွဲထားသည့် စစ်ဆေးပြီးသော ကီးနှင့်တန်ဖိုး အတွဲစာရင်းဖြစ်သည်။ ကီးများမှာ `Name` တန်ဖိုးများဖြစ်ပြီး တန်ဖိုးများမှာ JSON (`Json`) ပေးပို့ဒေတာများဖြစ်သည်။

အောက်ပါ အော့ဘ်ဂျက်များတွင် မက်တာဒေတာ ထည့်နိုင်သည်:

- ဒိုမိန်းများ
- အကောင့်များ
- ပိုင်ဆိုင်မှု လက်ကျန်များ
- ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များ
- NFT
- RWA
- ထရစ်ဂါများ
- ထရန်ဇက်ရှင်များ

လယ်ဂျာအခြေအနေတွင် ထားသင့်သည့် အကြောင်းအရာ ဖော်ပြရန် သို့မဟုတ် အညွှန်းပြုရန် အကွက်ငယ်များအတွက် မက်တာဒေတာကို သုံးပါ။ အရွယ်ကြီးသည့် ပေးပို့ဒေတာများကို WSV ပြင်ပတွင် သိမ်းပြီး ဟက်ရှ်အနှစ်ချုပ်၊ URI သို့မဟုတ် SoraFS လမ်းကြောင်းဖြင့် ရည်ညွှန်းသင့်သည်။

မက်တာဒေတာ၊ ပိုင်ဆိုင်မှုများ၊ NFT၊ RWA သို့မဟုတ် ချိန်းပြင်ပ သိုလှောင်မှုတို့အနက် ရွေးချယ်ရန် လမ်းညွှန်ချက်များကို [မက်တာဒေတာနှင့် လယ်ဂျာ သိုလှောင်မှု ရွေးချယ်စရာများ](/my/guide/configure/metadata-and-store-assets.md) တွင် ကြည့်ပါ။

## Taira တွင် စမ်းကြည့်ခြင်း {#try-it-on-taira}

ပုံမှန်အတိုင်း ရင်းမြစ်များကို ဖတ်သည့်အခါ မက်တာဒေတာကို မြင်နိုင်သည်။ ဤကွန်မန်းက Taira တွင် လက်ရှိ မက်တာဒေတာပါသည့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များကို စာရင်းပြသည်:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ဒိုမိန်းများနှင့် အကောင့်များအတွက်လည်း ထိုပုံစံအတိုင်း သုံးပါ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

အထွက်ဒေတာ ဗလာဖြစ်ခြင်းကို မှန်ကန်သော ရလဒ်အဖြစ် ယူဆပါ။ ၎င်းသည် လက်ရှိစာမျက်နှာရှိ Taira အော့ဘ်ဂျက်များတွင် မက်တာဒေတာ မပါကြောင်း ဆိုလိုသည်။ ဆက်သွယ်ရာလိပ်စာ အလုပ်မလုပ်ကြောင်း ဆိုလိုခြင်း မဟုတ်ပါ။

## မက်တာဒေတာ ပြင်ဆင်ခြင်း {#updating-metadata}

မက်တာဒေတာကို Iroha အထူးညွှန်ကြားချက်များဖြင့် ပြောင်းလဲသည်:

- [`SetKeyValue`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) က ကီးတစ်ခုကို ထည့်သည် သို့မဟုတ် အစားထိုးသည်
- [`RemoveKeyValue`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) က ကီးတစ်ခုကို ဖယ်ရှားသည်

နှစ်ခုစလုံးကို ဒိုမိန်းများ၊ အကောင့်များ၊ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များ၊ NFT၊ RWA နှင့် ထရစ်ဂါများတွင် သုံးနိုင်သည်။ ပိုင်ဆိုင်မှု လက်ကျန်အတွက် `SetAssetKeyValue` နှင့် `RemoveAssetKeyValue` ဟူသော သီးခြားအတွဲရှိသည်။ ထရန်ဇက်ရှင် မက်တာဒေတာသည် လက်မှတ်ထိုးထားသော ထရန်ဇက်ရှင်၏ အစိတ်အပိုင်းဖြစ်ပြီး နောက်မှ ပြောင်း၍မရပါ။

မူလသတ်မှတ်ချက်အရ ထရန်ဇက်ရှင်တစ်ခုတွင် မက်တာဒေတာ တန်ဖိုးများကို တစ်ခုအတွင်းတစ်ခု 8 ဆင့်အထိ ထည့်နိုင်သည်။ ချိန်းပေါ်ရှိ `max_metadata_depth` ပါရာမီတာက ဤကန့်သတ်ချက်ကို သတ်မှတ်သည်။ ပိုင်ဆိုင်မှု လွှဲပြောင်းခြင်းဆိုင်ရာ ထိန်းချုပ်ချက်များ သိမ်းထားသည့် ကီးကဲ့သို့ အကောင့်ကီးအချို့ကို လယ်ဂျာကိုယ်တိုင် သုံးရန် သီးသန့်ထားပြီး ထိုကီးများသို့ ရေးသွင်းလျှင် ငြင်းပယ်သည်။

ထရန်ဇက်ရှင်ကို တင်သွင်းသော လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်တွင် လက်ရှိအသက်ဝင်နေသော ရန်းတိုင်မ် အတည်ပြုသူက တောင်းဆိုသည့် ခွင့်ပြုချက် ရှိရမည်။ မူလသတ်မှတ်ထားသည့် ခွင့်ပြုချက်များအတွက် [ခွင့်ပြုချက်တိုကင်များ](/my/reference/permissions.md) ကို ကြည့်ပါ။

## CLI အတွက် JSON အဝင်ဒေတာ {#json-input-for-the-cli}

`meta set` က တန်ဖိုးကို စံအဝင်မှ ဖတ်ပြီး စံအဖြစ် သတ်မှတ်ထားသော JSON ပုံစံဖြစ်မှသာ လက်ခံသည်။

- အော့ဘ်ဂျက်၏ ကီးများကို အက္ခရာစဉ်အတိုင်း စီထားရမည်
- အစိတ်အပိုင်းများကြားတွင် နေရာလွတ် သို့မဟုတ် စာကြောင်းအပြောင်း မရှိရပါ
- တန်ဖိုးနောက်တွင် စာကြောင်းအပြောင်း မရှိရပါ

ထိုသို့မဟုတ်လျှင် ကွန်မန်းသည် `Json payload is valid but not in canonical lexical form` ဟု ပြပြီး ရပ်သွားသည်။ `echo` က စာကြောင်းအပြောင်း ထပ်ထည့်သဖြင့် `echo` အစား `printf` ကို သုံးပါ။ ရှိပြီးသား JSON ဖိုင်အများစုကို `jq -cSj .` ဖြင့် ပြောင်းနိုင်သည်။

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

ခွင့်ပြုချက်တစ်ခု၏ `payload` အတွက်လည်း အလားတူစည်းမျဉ်း သက်ရောက်သည်။ ၎င်းကို ဝန်းရံထားသော JSON တွင် နေရာလွတ်များနှင့် စာကြောင်းအပြောင်းများ ပါနိုင်သည်။

## ဖြစ်ရပ်များ {#events}

မက်တာဒေတာ ပြောင်းလဲလျှင် ဒေတာဖြစ်ရပ်များ ထုတ်ပေးသည်။ ဖြစ်ရပ်အတွက် ပေးပို့သည့်ဒေတာ၏ ယေဘုယျပုံစံမှာ `MetadataChanged<Id>` ဖြစ်သည်။

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

ကီးတစ်ခုကို ထည့်လျှင် သို့မဟုတ် အစားထိုးလျှင် ဖြစ်ရပ်မှာ `MetadataInserted` ဖြစ်ပြီး ဖျက်လျှင် `MetadataRemoved` ဖြစ်သည်။

စနစ်ချိတ်ဆက်အသုံးပြုရာတွင် လိုအပ်သည့် အော့ဘ်ဂျက်အမျိုးအစား သို့မဟုတ် အော့ဘ်ဂျက် ID အတွက် မက်တာဒေတာဖြစ်ရပ်များကိုသာ လက်ခံရယူရန် [ဒေတာဖြစ်ရပ် စစ်ထုတ်ကိန်းများ](/my/blockchain/filters.md#data-event-filters) ဖြင့် စာရင်းသွင်းပါ။

## ဒေတာဖတ်ရန် တောင်းဆိုချက်များ {#queries}

ဒေတာဖတ်ရန် တောင်းဆိုထားသည့် အော့ဘ်ဂျက်၏ အစိတ်အပိုင်းအဖြစ် မက်တာဒေတာကို ပြန်ပေးသည်။ ဥပမာ [`FindAccountById`](/my/reference/queries.md#accounts-and-permissions)၊ [`FindDomainById`](/my/reference/queries.md#domains-and-peers) သို့မဟုတ် [`FindAssetDefinitionById`](/my/reference/queries.md#assets-nfts-and-rwas) ကို သုံးပါ။ NFT များအတွက် [`FindNfts`](/my/reference/queries.md#assets-nfts-and-rwas) သို့မဟုတ် [`FindNftsByAccountId`](/my/reference/queries.md#assets-nfts-and-rwas) ကို သုံးပြီး RWA အစုများအတွက် [`FindRwas`](/my/reference/queries.md#assets-nfts-and-rwas) ကို သုံးပါ။ ထို့နောက် အော့ဘ်ဂျက်၏ မက်တာဒေတာအကွက်ကို ဖတ်ပါ။ NFT ဒေတာဖတ်ရန် တောင်းဆိုချက်၏ တုံ့ပြန်ချက်များတွင် NFT ၏ `content` အတွဲစာရင်းကို မှတ်တမ်း၏ မက်တာဒေတာအဖြစ် ဖော်ပြသည်။

မက်တာဒေတာကီးများသည် လယ်ဂျာအခြေအနေ၏ အစိတ်အပိုင်းဖြစ်သဖြင့် တည်ငြိမ်အောင် ထားပါ။ အက်ပ်၏ ဗားရှင်းကို JSON တန်ဖိုးထဲတွင် အတိအလင်း ဖော်ပြနိုင်လျှင် ဗားရှင်းမကြာခဏ ပြောင်းတိုင်း ကီးအမည်ထဲတွင် ထည့်ရေးခြင်းကို ရှောင်ပါ။
