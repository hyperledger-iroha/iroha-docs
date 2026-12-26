---
translation_locale: my
translation_source: /blockchain/data-model.md
translation_source_hash: be003770b5613f83003fafc6e31fa3bb9c33538c1e01cca72c228aa49404ea48
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# ဒေတာမော်ဒယ် {#data-model}

Iroha က လယ်ဂျာအခြေအနေကို `World` တွင် သိမ်းသည်။ လယ်ဂျာတွင် မည်သည့်အော့ဘ်ဂျက်များ ရှိသည်၊ အချင်းချင်း မည်သို့ရည်ညွှန်းသည်၊ ဖတ်လွယ်သည့် အမည်ပွားများနှင့် အမှတ်အသားအတိအကျတို့ မည်သို့ဆက်စပ်သည်ကို ဤစာမျက်နှာတွင် ဖော်ပြထားသည်။ ပထမဆုံးဗားရှင်း၏ ဒေတာမော်ဒယ်တွင် အောက်ပါ စံအထောက်အထားများနှင့် ဒေတာယူနစ်များကို သုံးသည်။

- ဒိုမိန်းများတွင် `payments.universal` ကဲ့သို့ ဒေတာနေရာအမည် ပါသည်
- အကောင့်များသည် စံပုံစံဖြစ်ပြီး ဒိုမိန်းမပါပါ။ အကောင့် ID ကို အကောင့်ထိန်းချုပ်သည့်စနစ်မှ တွက်ယူသည်
- ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များတွင် အမည်ရှိပြီး ပိုင်ရှင်ဒိုမိန်းလည်း ရှိနိုင်သည်။ သို့သော် စာသားဖြင့်ရေးသည့် စံလိပ်စာသည် အတွင်းအချက်အလက် မဖော်ပြသည့် Base58 အမှတ်အသားဖြစ်သည်
- ပိုင်ဆိုင်မှုများသည် သီးခြားပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်တစ်ခုအတွက် အကောင့်များက ကိုင်ထားသည့် လက်ကျန်များဖြစ်ပြီး လယ်ဂျာတစ်ခုလုံးအတွက်ဖြစ်စေ၊ ဒေတာနေရာတစ်ခုစီအတွက် သီးခြားဖြစ်စေ ထားနိုင်သည်
- NFT များသည် ပိုင်ရှင်တစ်ဦးစီသာရှိပြီး ဒိုမိန်းပါသည့် ID များနှင့် မက်တာဒေတာ အကြောင်းအရာပါဝင်သော မှတ်တမ်းများဖြစ်သည်
- RWA များသည် ချိန်းပြင်ပ ပိုင်ဆိုင်မှုများကို ကိုယ်စားပြုသည့် အစုများဖြစ်ပြီး အစုတစ်ခုစီအတွက် ID ထုတ်ပေးသည်။ လက်ရှိပိုင်ရှင်၊ ပမာဏ၊ မူလရင်းမြစ်နှင့် လက်ဆင့်ကမ်းမှတ်တမ်း၊ မက်တာဒေတာ၊ ပမာဏ ဆိုင်းငံ့ထားမှု၊ အစုကို ပိတ်ထားမှုနှင့် သက်တမ်းအဆင့်အလိုက် ထိန်းချုပ်ချက်များ ပါဝင်သည်

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## နမူနာ {#example}

Iroha 3 ကွန်ရက်တွင် `wonderland.universal` သည် `universal` ဒေတာနေရာထဲရှိ ဒိုမိန်းတစ်ခုဖြစ်သည်။ ဤနမူနာရှိ စံပုံစံအကောင့်များကို သက်ဆိုင်ရာကီးများ သို့မဟုတ် မူဝါဒများဖြင့် ထိန်းချုပ်ပြီး ဒိုမိန်းမပါသော I105 အကောင့် ID အဖြစ် ကုဒ်သွင်းထားသည်။ `alice@wonderland.universal` ကဲ့သို့ ဖတ်လွယ်သည့် အညွှန်းများသည် ထို ID နှင့် ချိတ်ထားသည့် သီးခြားအမည်ပွားများဖြစ်သည်။ `rose` အမည်ရှိ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို `wonderland.universal` က ပိုင်သည်။ ၎င်း၏ စံ ID သည် Base58 လိပ်စာဖြစ်ပြီး ထရန်ဇက်ရှင်များတွင် ထိုလိပ်စာကိုပင် ထည့်သွင်းသည်။

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## အမည်ပွားများ {#aliases}

အမည်ပွားများသည် လယ်ဂျာ၏ စံအမှတ်အသားများကို လူအများသုံးရလွယ်အောင် ထပ်ဆင့်ပေးထားသည့် အမည်များဖြစ်သည်။ API၊ CLI၊ ဝေါလက်နှင့် ရှာဖွေကြည့်ရှုစနစ်တို့နှင့် အပြန်အလှန် ဆက်သွယ်ရာတွင် အသုံးဝင်သည်။ သို့သော် ပုံစံတိကျရသည့် လယ်ဂျာအကွက်များတွင် တည်ငြိမ်သည့် အမှတ်အသားများအဖြစ် စံ ID ကိုသာ ဆက်သိမ်းသည်။

| ပစ်မှတ် | စံပုံစံ ပစ်မှတ် | အမည်ပွား ရေးပုံ | အခြေခံဒေတာမော်ဒယ် |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| အသုံးပြုသူအကောင့် | I105 လိပ်စာအဖြစ် ကုဒ်သွင်းထားသည့် ဒိုမိန်းမပါသော `AccountId` | `name@domain.dataspace` သို့မဟုတ် `name@dataspace` | `AccountAlias`။ အဓိကအမည်ပွားမှာ `Account.label` ဖြစ်ပြီး ထပ်ဆောင်းအမည်ပွားများမှာ ချိတ်ဆက်ချက်များဖြစ်သည် |
| ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် | စံပုံစံ `AssetDefinitionId` Base58 လိပ်စာ | `name#domain.dataspace` သို့မဟုတ် `name#dataspace` | ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်နှင့် ချိတ်ထားသည့် `AssetDefinitionAlias` |
| စာချုပ် | စံပုံစံ Bech32m `ContractAddress` | `name::domain.dataspace` သို့မဟုတ် `name::dataspace` | တပ်ဆင်လည်ပတ်ထားသည့် စာချုပ်လိပ်စာနှင့် ချိတ်ထားသည့် `ContractAlias` |
| ဒိုမိန်းအမည် | `domain.dataspace` ပုံစံဖြင့် ရေးထားသည့် `DomainId` | `domain.dataspace` | SNS ၏ `domain` အမည်နယ်ပယ်မှ မှတ်တမ်း |
| ဒေတာနေရာအမည် | လက်ရှိအသက်ဝင်နေသည့် Nexus စာရင်းမှ ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် `DataSpaceId` | `universal`၊ `paynet` သို့မဟုတ် `zk` ကဲ့သို့ ဒေတာနေရာအမည်ပွား | SNS ၏ `dataspace` အမည်နယ်ပယ်မှ မှတ်တမ်းနှင့် လက်ရှိအသက်ဝင်နေသည့် ဒေတာနေရာစာရင်း |

အကောင့်အမည်ပွားများသည် အသုံးပြုသူများ မြင်ရသည့် အကောင့်အမည်များဖြစ်သည်။ အမည်ပွားက လယ်ဂျာ၏ လက်ရှိအခြေအနေ အညွှန်းများနှင့် အကောင့်ကီးပြောင်းလဲမှုမှတ်တမ်းများမှတစ်ဆင့် အသက်ဝင်နေသည့် အကောင့် ID ကို ညွှန်းသဖြင့် ကီးအသစ်ပြောင်းလည်း အမည်ပွားမပျက်ပါ။ အကောင့်အမည်ပွားကို SORA Name Service ဖြစ်သော SNS မှ ကာလအကန့်အသတ်ဖြင့် ငှားရမ်းသုံးသည်။ ၎င်းကို အောက်ပါညွှန်ကြားချက်များဖြင့် စီမံသည်။

| ညွှန်ကြားချက် | အသုံးပြုပုံ |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | သင်သဘောတူထားသည့် ဈေးနှုန်းဖြင့် အမည်ပွားကို ငှားရမ်းပြီး အကောင့်နှင့် တစ်ဆင့်တည်း ချိတ်ဆက်ရန် |
| `RenewAliasLease` | သက်တမ်းမကုန်မီ ငှားရမ်းကာလ တိုးရန် |
| `ConfigureAliasAutoRenew` | လယ်ဂျာက ငှားရမ်းသက်တမ်း အလိုအလျောက် တိုးပေးစေရန် |
| `RebindAccountAlias` | သင်ကိုင်ထားသည့် အမည်ပွားကို အခြားအကောင့်သို့ ညွှန်းရန် |
| `CompareAndSetPrimaryAccountAlias` | အကောင့်၏ အဓိကအမည်ပွားက မျှော်မှန်းထားသည့် တန်ဖိုးဖြစ်နေဆဲဆိုလျှင် အဓိကအမည်ပွားကို ရွေးချယ်ရန် |

အမည်ပွားများကို `FindAccountByAlias` သို့မဟုတ် `FindAliasesByAccountId` ဖြင့် ဖတ်ပါ။

ပိုင်ဆိုင်မှုအမည်ပွားများသည် အကောင့်တစ်ခုချင်း၏ လက်ကျန်ကို မညွှန်းဘဲ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို ညွှန်းသည်။ ပိုင်ဆိုင်မှုနှင့် စာချုပ်အမည်ပွားများက ဖတ်လွယ်သည့် အမည်ကို ရှိပြီးသား စံပုံစံပစ်မှတ်နှင့် တိုက်ရိုက်ချိတ်ဆက်ထားသည်။ ပိုင်ဆိုင်မှုအမည်ပွားကို `SetAssetDefinitionAlias` ဖြင့် သတ်မှတ်ပြီး အမည်ပွား၏ အမည်အပိုင်းသည် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်၏ `name` နှင့် ကိုက်ရမည်။ စာချုပ်အမည်ပွားကို `SetContractAlias` ဖြင့် သတ်မှတ်ပြီး အမည်ပွား၏ ဒေတာနေရာသည် စာချုပ်လိပ်စာတွင် ကုဒ်သွင်းထားသည့် ဒေတာနေရာနှင့် ကိုက်ရမည်။ ချိတ်ဆက်ချက်နှစ်မျိုးစလုံးတွင် `lease_expiry_ms` ပါနိုင်သည်။ သက်တမ်းကုန်ပြီးနောက် အပိုခွင့်ပြုချိန် 369 နာရီ ပြည့်လျှင် အမည်ပွားမှ သက်ဆိုင်ရာအမှတ်အသားကို ရှာမရတော့ဘဲ ချိတ်ဆက်ချက်များကို လယ်ဂျာ၏ လက်ရှိအခြေအနေ အညွှန်းများမှ ရှင်းထုတ်သည်။

ဒိုမိန်းများအတွက် သီးခြား `DomainAlias` အော့ဘ်ဂျက် မရှိပါ။ ဒိုမိန်းအမှတ်အသားကိုယ်တိုင်က `payments.universal` ကဲ့သို့ ဒေတာနေရာအမည် ပါပြီးသားဖြစ်သည်။ SNS က ဒိုမိန်းအမည်များအတွက် ငှားရမ်းခွင့်ပိုင်ဆိုင်မှုကို `domain` အမည်နယ်ပယ်တွင်လည်းကောင်း၊ ဒေတာနေရာအမည်ပွားများအတွက် ငှားရမ်းခွင့်ပိုင်ဆိုင်မှုကို `dataspace` အမည်နယ်ပယ်တွင်လည်းကောင်း မှတ်တမ်းတင်ထားသည်။ သီးသန့်ဖယ်ထားသည့် `universal` ဒေတာနေရာအမည်ပွားကို ဆက်လက်သတ်မှတ်ထားရမည်။

## ဆက်စပ်စာရွက်စာတမ်းများ {#related-docs}

| အကြောင်းအရာ | ကြည့်ရန် |
| -------------------------------------- | ------------------------------------------- |
| ဒိုမိန်းများ | [ဒိုမိန်းများ](/my/blockchain/domains.md) |
| အကောင့်များ | [အကောင့်များ](/my/blockchain/accounts.md) |
| ပိုင်ဆိုင်မှုများ | [ပိုင်ဆိုင်မှုများ](/my/blockchain/assets.md) |
|NFT |[NFT](/my/blockchain/nfts.md) |
| လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ | [လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ](/my/blockchain/rwas.md) |
| မက်တာဒေတာ | [မက်တာဒေတာ](/my/blockchain/metadata.md) |
| မှတ်ပုံတင်ခြင်းနှင့် လွှဲပြောင်းခြင်းဆိုင်ရာ ညွှန်ကြားချက်များ | [ညွှန်ကြားချက်များ](/my/blockchain/instructions.md) |
| ရန်းတိုင်မ် ခွင့်ပြုချက်များ | [ခွင့်ပြုချက်များ](/my/blockchain/permissions.md) |
| အမည်ပေးစည်းမျဉ်းများ | [အမည်ပေးစည်းမျဉ်းများ](/my/reference/naming.md) |
