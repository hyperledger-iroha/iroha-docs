---
translation_locale: my
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု {#native-asset-escrow}

စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှုသည် ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုများကို လယ်ဂျာက စီမံ၍ ကိုယ်စား ထိန်းသိမ်းပေးသည့် နည်းလမ်းဖြစ်သည်။ ပိုင်ဆိုင်မှုများကို အက်ပ်ပိုင် အကောင့်တစ်ခုသို့ ပို့ပြီး ထိုအကောင့်ကို ကာကွယ်ရန် အက်ပ်ကုဒ်ကို အားကိုးစရာ မလိုပါ။ ကြားခံအပ်နှံမှု ISI များက အဝင်တူလျှင် ရလဒ်အမြဲတူအောင် တွက်ယူသည့် ပရိုတိုကော၏ ကိုယ်စား ထိန်းသိမ်းပေးသည့် အကောင့်သို့ တန်ဖိုးကို ရွှေ့ပြီး ကြားခံအပ်နှံမှု၏ လုပ်ငန်းအဆင့်များကို လယ်ဂျာ၏ လက်ရှိအခြေအနေတွင် မှတ်တမ်းတင်သည်။

ဈေးကွက်တွင် စာရင်းရှင်းရန်၊ Aitai ပုံစံ ချိန်းပြင်ပ ငွေပေးချေမှု ညှိနှိုင်းရန်၊ လုပ်ငန်းအဆင့်အလိုက် ငွေကို သော့ခတ်ထားရန်နှင့် သတ်မှတ်ထားသည့် အကောင့်များက စည်းကမ်းချက်ပြည့်မီကြောင်း ထောက်ခံမှ ငွေထုတ်ပေးရန် စနစ်တွင်း ကြားခံအပ်နှံမှုကို သုံးပါ။ မှတ်တမ်းတိုင်းသည် အများမြင် လယ်ဂျာအခြေအနေ၏ အစိတ်အပိုင်းဖြစ်သည်။

## အခြေခံသဘောတရားများ {#concepts}

| သဘောတရား | ရှင်းလင်းချက် |
| --- | --- |
| `EscrowId` | ခေါ်သုံးသူ ရွေးချယ်သည့် ဟက်ရှ်တစ်ခုပါ အမှတ်အသား။ ကွန်ရက်ရှိ ကြားခံအပ်နှံမှုနှင့် သော့ခတ်မှုအားလုံးကြားတွင် တစ်ခုနှင့်တစ်ခု မထပ်ရပါ။ |
| `AssetEscrowRecord` | ကြားခံအပ်နှံမှု သို့မဟုတ် သော့ခတ်မှုတစ်ခု၏ မှတ်တမ်း။ အမျိုးအစားမှာ `Marketplace`၊ `Lock` သို့မဟုတ် `Conditional` ဖြစ်သည်။ |
| ကိုယ်စား ထိန်းသိမ်းပေးသည့် အကောင့် | ကွန်ရက် ID၊ ကြားခံအပ်နှံမှု ID နှင့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်တို့မှ အဝင်တူလျှင် ရလဒ်အမြဲတူအောင် တွက်ယူသည့် ပရိုတိုကောအကောင့်။ ၎င်း၏ကီးကို မည်သူမျှ မကိုင်ထားပါ။ |
| အထောက်အထားဟက်ရှ်များ | ငွေတောင်းခံလွှာ၊ စီရင်ချက်၊ မက်ဆေ့ချ်၊ သိုလှောင်မှု အကြောင်းအရာဖော်ပြချက်ဖိုင် သို့မဟုတ် ချိန်းပြင်ပရှိ အခြားအထောက်အထားများကို ဟက်ရှ်ဖြင့် ခွဲခြားသတ်မှတ်နိုင်သည်။ အထောက်အထား၏ ပေးပို့ဒေတာကိုယ်တိုင်ကို ကြားခံအပ်နှံမှုမှတ်တမ်းတွင် မသိမ်းပါ။ |

မှတ်တမ်းများတွင် ရောင်းသူ၊ ရှိလျှင် ဝယ်သူ၊ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်၊ စုစုပေါင်းပမာဏ၊ ကိုယ်စား ထိန်းသိမ်းပေးသည့် အကောင့်၊ လုပ်ငန်းအဆင့်အခြေအနေ၊ လုပ်ဆောင်ပုံအမျိုးအစား၊ ကျန်ပမာဏ၊ ရှိလျှင် ငွေထုတ်ပေးခွင့်ရှိသည့် အကောင့်၊ သတ်မှတ်ထားလျှင် သက်တမ်းကုန်ချိန်အမှတ်အသား၊ အထောက်အထားဟက်ရှ်များ၊ စည်းကမ်းချက်များ၊ အချိန်အမှတ်အသားများနှင့် ရှိလျှင် ဖြေရှင်းမှုအသေးစိတ်တို့ ပါဝင်သည်။

ကြားခံအပ်နှံသည့် ပိုင်ဆိုင်မှုပမာဏသည် သုညထက်ကြီးသည့် ကိန်းဂဏန်းဖြစ်ပြီး ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ပါ ကိန်းဂဏန်းဆိုင်ရာ သတ်မှတ်ချက်နှင့် ကိုက်ရမည်။ ကြားခံအပ်နှံမှု သို့မဟုတ် သော့ခတ်မှု အသက်ဝင်နေစဉ် ကိုယ်စား ထိန်းသိမ်းပေးသည့် အကောင့်မှ သာမန်ပိုင်ဆိုင်မှု လွှဲပြောင်းနည်းဖြင့် ထုတ်ယူ၍မရပါ။ အောက်တွင်ဖော်ပြသည့် ကြားခံအပ်နှံမှု ISI ဖြင့်သာ ထုတ်ယူနိုင်သည်။ အသက်ဝင်နေသည့် ကြားခံအပ်နှံမှုက သုံးနေသရွေ့ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်၏ မှတ်ပုံတင်ကို ပယ်ဖျက်၍မရပါ။

## ဈေးကွက်သုံး ကြားခံအပ်နှံမှု {#marketplace-escrow}

ဈေးကွက်တွင် အသုံးပြုသည့် ကြားခံအပ်နှံမှုက ချိန်းပေါ်ရှိ ပိုင်ဆိုင်မှုကို ထုတ်ပေးခြင်းနှင့် ချိန်းပြင်ပ ငွေပေးချေမှု သို့မဟုတ် ပစ္စည်းပို့ဆောင်မှု လုပ်ငန်းစဉ်တို့ကို ညှိနှိုင်းပေးသည်။

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | တင်သွင်းသူ | အကျိုးသက်ရောက်မှု |
| --- | --- | --- |
| `OpenAssetEscrow` | ရောင်းသူ | ရောင်းသူ၏ ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုကို ပရိုတိုကောက ကိုယ်စား ထိန်းသိမ်းရန် သော့ခတ်ပြီး `Open` အခြေအနေရှိ ဈေးကွက်မှတ်တမ်းတစ်ခု ဖန်တီးသည်။ |
| `AcceptAssetEscrow` | ဝယ်သူ | ဝယ်သူကို မှတ်တမ်းတင်ပြီး `Open` မှ `Accepted` သို့ ပြောင်းသည်။ ရောင်းသူက မိမိ၏ ကြားခံအပ်နှံမှုကို ကိုယ်တိုင် လက်ခံ၍မရပါ။ |
| `MarkEscrowPaymentSent` | လက်ခံထားသည့် ဝယ်သူ | ဝယ်သူက ချိန်းပြင်ပတွင် ငွေပို့ပြီးနောက် `Accepted` မှ `PaymentSent` သို့ ပြောင်းသည်။ |
| `ReleaseAssetEscrow` | ရောင်းသူ | `PaymentSent` မှ `Released` သို့ ပြောင်းပြီး ကြားခံအပ်နှံထားသည့် ပမာဏအားလုံးကို ဝယ်သူထံ လွှဲပြောင်းသည်။ |
| `CancelAssetEscrow` | ရောင်းသူ | ငွေပို့ပြီးကြောင်း မမှတ်သားမီ `Open` သို့မဟုတ် `Accepted` မှ `Cancelled` သို့ ပြောင်းပြီး ရောင်းသူကို ငွေပြန်အမ်းသည်။ |
| `OpenEscrowDispute` | ရောင်းသူ သို့မဟုတ် လက်ခံထားသည့် ဝယ်သူ | `Accepted` သို့မဟုတ် `PaymentSent` မှ `Disputed` သို့ ပြောင်းပြီး အထောက်အထားဟက်ရှ်များကို ထပ်ဖြည့်သည်။ |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` ရှိသည့် အကောင့် | `Disputed` မှ `Resolved` သို့ ပြောင်းပြီး အပ်နှံထားသည့် ပမာဏကို ဝယ်သူနှင့် ရောင်းသူတို့အား ခွဲဝေပေးသည်။ |

အငြင်းပွားမှု ဖြေရှင်းရာတွင် ခွဲဝေပေးသည့် ပမာဏများသည် အနုတ်ကိန်း မဖြစ်ရပါ။ `buyer_amount + seller_amount` သည် ကြားခံအပ်နှံထားသည့် ပမာဏနှင့် ညီရမည်။ တစ်ဖက်အတွက် ခွဲဝေသည့်ပမာဏ သုညဖြစ်နိုင်သော်လည်း ခွဲဝေသည့် စုစုပေါင်းပမာဏတွင် သော့ခတ်ထားသည့် လက်ကျန်အားလုံး ပါရမည်။

### Rust နမူနာ {#rust-example}

ဤနမူနာတွင် ရောင်းသူနှင့် ဝယ်သူအကောင့်များ ရှိပြီးသားဖြစ်ကြောင်း၊ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို ကိန်းဂဏန်းသုံးအဖြစ် မှတ်ပုံတင်ထားကြောင်းနှင့် ရောင်းသူတွင် လက်ကျန်လုံလောက်ကြောင်း ယူဆထားသည်။ အကောင့်တစ်ခုစီက မိမိထရန်ဇက်ရှင်၏ ဝန်ဆောင်ခကို ကိုယ်တိုင်ပေးသည်။ ထရန်ဇက်ရှင် အပြီးသတ်ပြီးမှ `submit` က ပြန်ထွက်သည်။

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

ရလဒ်ဖတ်ရန် [ဒေတာဖတ်ရန် တောင်းဆိုချက်များနှင့် ဖြစ်ရပ်များ](#queries-and-events) ကို ကြည့်ပါ။

## ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း {#generic-asset-locks}

ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းအတွက် ကိုယ်စား ထိန်းသိမ်းပေးမှု မှတ်တမ်းအမျိုးအစား တစ်မျိုးတည်းကိုပင် သုံးသော်လည်း ဝယ်သူနှင့် ရောင်းသူကြား အရောင်းအဝယ် ကမ်းလှမ်းချက် မဟုတ်ပါ။ လက်ခံမည့် အကောင့်အတွက် ငွေကို သော့ခတ်ထားပြီး ငွေထုတ်ယူရန် သီးခြား ငွေထုတ်ပေးခွင့်ရှိသည့် အကောင့် လိုအပ်ကြောင်း သတ်မှတ်နိုင်သည်။

| ISI | တင်သွင်းသူ | အကျိုးသက်ရောက်မှု |
| --- | --- | --- |
| `OpenAssetLock` | မူလအကောင့် | သုညထက်ကြီးသည့် ပမာဏကို သော့ခတ်၍ လက်ခံမည့် အကောင့်ကို မှတ်တမ်းတွင် ဝယ်သူအဖြစ် ထည့်ပြီး အခြေအနေကို `Locked` ဟု သတ်မှတ်သည်။ |
| `DrawdownAssetLock` | ထုတ်ပေးခွင့်ရှိသည့် အကောင့် သို့မဟုတ် ထိုအကောင့် မသတ်မှတ်ထားလျှင် လက်ခံမည့် အကောင့် | ကိုယ်စား ထိန်းသိမ်းထားဆဲ ပမာဏ၏ တစ်စိတ်တစ်ပိုင်း သို့မဟုတ် အားလုံးကို လက်ခံမည့် အကောင့်သို့ လွှဲပြောင်းသည်။ |
| `CancelAssetLock` | စတင်သော့ခတ်ခဲ့သည့် အကောင့် | အသက်ဝင်နေသည့် သော့ခတ်မှုကို ပယ်ဖျက်ပြီး ကျန်ပမာဏကို ထိုအကောင့်ထံ ပြန်အမ်းသည်။ |
| `ExpireAssetLock` | နောက်ဆုံးသတ်မှတ်ချိန် ကျော်ပြီးနောက် ထရန်ဇက်ရှင် လက်မှတ်ထိုးခွင့်ရှိသည့် မည်သည့်အကောင့်မဆို | ဘလောက်အချိန် `expires_at_ms` သို့ ရောက်သည်နှင့် သော့ခတ်မှုကို သက်တမ်းကုန်စေပြီး ကျန်ပမာဏကို စတင်သော့ခတ်သူထံ ပြန်အမ်းသည်။ `expires_at_ms` မပါသည့် သော့ခတ်မှု သက်တမ်းမကုန်နိုင်ပါ။ |

`DrawdownAssetLock` နှင့် `CancelAssetLock` နှစ်ခုစလုံးတွင် လက်မှတ်ထိုးသူ မျှော်မှန်းထားသည့် ကျန်ပမာဏ ပါသည်။ အခြားထရန်ဇက်ရှင်က သော့ခတ်မှုကို အရင်ပြောင်းလိုက်လျှင် ပမာဏချင်း မတူတော့သဖြင့် ညွှန်ကြားချက် မအောင်မြင်ပါ။ ထို့ကြောင့် ထပ်မံကြိုးစားလည်း နှစ်ခါပေးမိခြင်း မဖြစ်နိုင်ပါ။

ပမာဏတစ်စိတ်တစ်ပိုင်း ကျန်နေသရွေ့ `DrawdownAssetLock` က မှတ်တမ်းကို `Locked` အခြေအနေတွင် ဆက်ထားသည်။ ကျန်ပမာဏ သုညဖြစ်သွားလျှင် အခြေအနေသည် `DrawnDown` သို့ ပြောင်းပြီး မှတ်တမ်းကို ပိတ်သည်။

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

နောက်ဆုံးသတ်မှတ်ချိန်ရှိသည့် သော့ခတ်မှုကို စတင်ချိန်တွင် `Some(expires_at_ms)` ထည့်ပေးပါ။ ထိုအချိန်ကျော်လျှင် မည်သည့်အကောင့်မဆို `ExpireAssetLock::new(lock_id)` ကို တင်သွင်းနိုင်သည်။

## စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှု {#conditional-escrow}

စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှုတွင် ထောက်ခံသူဟု ခေါ်သည့် သတ်မှတ်အကောင့်များက စာရင်းပါ စည်းကမ်းချက်များ ပြည့်မီကြောင်း အတည်ပြုသည်အထိ ငွေကို သော့ခတ်ထားသည်။ မည်သည့်ဘက်ကမျှ ငွေကို ကိုယ်တိုင်ထုတ်ပေးရန် မလိုပါ။ ကိုက်ညီသည့် နောက်ဆုံးထောက်ခံချက် ရသည်နှင့် အကျိုးခံစားခွင့်ရှိသူထံ ငွေပမာဏအားလုံး ပေးချေသည်။

| ISI | တင်သွင်းသူ | အကျိုးသက်ရောက်မှု |
| --- | --- | --- |
| `OpenConditionalEscrow` | မူလငွေထွက်သည့် အကောင့် | သုညထက်ကြီးသည့် ပမာဏကို သော့ခတ်ပြီး အကျိုးခံစားခွင့်ရှိသူ၊ စည်းကမ်းချက်များနှင့် သက်တမ်းကုန်ချိန်ကို မှတ်တမ်းတင်သည်။ အခြေအနေမှာ `Locked` ဖြစ်သည်။ |
| `AttestEscrowCondition` | စည်းကမ်းချက်တွင် အမည်ဖော်ပြထားသည့် ထောက်ခံသူ | နောက်စည်းကမ်းချက်အတွက် တန်ဖိုးတစ်ခု မှတ်တမ်းတင်သည်။ နောက်ဆုံးစည်းကမ်းချက် ပြည့်မီလျှင် အကျိုးခံစားခွင့်ရှိသူထံ ငွေအပြည့် ထုတ်ပေးပြီး `Released` ဟု သတ်မှတ်သည်။ |
| `ExpireConditionalEscrow` | နောက်ဆုံးသတ်မှတ်ချိန် ကျော်ပြီးနောက် ထရန်ဇက်ရှင် လက်မှတ်ထိုးခွင့်ရှိသည့် မည်သည့်အကောင့်မဆို | စတင်အပ်နှံသူထံ ငွေအပြည့် ပြန်အမ်းပြီး `Expired` ဟု သတ်မှတ်သည်။ |

<FlowScene name="conditionalEscrow">

1. စတင်အပ်နှံသူက မည်သူမျှ ကိုယ်စားလက်မှတ်ထိုး၍ မရသော ထိန်းသိမ်းရေးအကောင့်တွင် ငွေကို သော့ခတ်သည်။
2. ထောက်ခံသူတစ်ဦးစီက မိမိနှင့်ဆိုင်သည့် စည်းကမ်းချက် ပြည့်မီကြောင်း အစဉ်လိုက် အတည်ပြုသည်။
3. နောက်ဆုံးအတည်ပြုချက် ရသည်နှင့် အကျိုးခံစားခွင့်ရှိသူထံ ငွေအပြည့် ပေးချေသည်။
4. နောက်ဆုံးသတ်မှတ်ချိန် အရင်ကျော်သွားလျှင် မည်သူမဆို စတင်အပ်နှံသူထံ ငွေပြန်အမ်းမှုကို စတင်စေနိုင်သည်။

</FlowScene>

စည်းကမ်းချက် နှစ်မျိုးရှိသည်။

- `Oracle` က ထောက်ခံသူတစ်ဦး၊ အစဉ်အမှတ်နှင့် စစ်ဆေးနည်းတစ်ခုကို ဖော်ပြသည်။ စစ်ဆေးနည်းမှာ မှန်မှားတန်ဖိုး၊ စာသား သို့မဟုတ် ပမာဏကို နှိုင်းယှဉ်သည့် `Equals` သို့မဟုတ် ကန့်သတ်ပမာဏအထိ လက်ခံသည့် `QuantityAtMost` ဖြစ်သည်။
- `Within` က ကြားခံအပ်နှံမှု စတင်သည့် ဘလောက်မှ ရေတွက်သည့် အချိန်ကာလကို သတ်မှတ်သည်။ ကြားခံအပ်နှံမှုတစ်ခုတွင် ဤသတ်မှတ်ချက် အများဆုံးတစ်ခုသာ ပါနိုင်သည်။

အောက်ပါစည်းမျဉ်းများ အကျုံးဝင်သည်။

- ကြားခံအပ်နှံမှုတစ်ခုတွင် မထပ်သည့် ID ပါသော စည်းကမ်းချက် 1 ခုမှ 64 ခုအထိ ရှိပြီး အနည်းဆုံးတစ်ခုမှာ `Oracle` ဖြစ်ရမည်။ အထောက်အထားဟက်ရှ် 64 ခုအထိ ပါနိုင်သည်။
- အစဉ်အမှတ်များသည် 1 မှ စပြီး ကြားတွင် မကျော်ရပါ။ ထောက်ခံသူများက ထိုအစဉ်အတိုင်း ဆောင်ရွက်ရမည်။
- စစ်ဆေးမှု မအောင်မြင်သည့် တန်ဖိုးပါ ထောက်ခံချက်ကို ငြင်းပယ်ပြီး ဘာမျှ မပြောင်းလဲပါ။
- နောက်ဆုံးသတ်မှတ်ချိန်သည် `expires_at_ms` နှင့် `Within` ကာလကုန်ချိန်တို့အနက် ပိုစောသည့်အချိန်ဖြစ်သည်။ ထိုအချိန်ကျော်လျှင် ထောက်ခံချက်များကို ငြင်းပယ်သည်။
- စတင်အပ်နှံသူသည် ကြားခံအပ်နှံမှုကို ပယ်ဖျက်ခြင်း သို့မဟုတ် ပြောင်းလဲခြင်း မပြုနိုင်ပါ။

ဤနမူနာတွင် ကုန်လှောင်ရုံက ပစ္စည်းပို့ပြီးကြောင်း အတည်ပြုပြီးနောက် စစ်ဆေးသူက အပူချိန် 8 ဒီဂရီထက် မပိုကြောင်း အစီရင်ခံသည်။

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှုသည် အားလုံးအောင်မြင်မှသာ အကျိုးသက်ရောက်သည့် စာရင်းရှင်းလင်းမှု၏ အစိတ်အပိုင်းတစ်ခုလည်း ဖြစ်နိုင်သည်။ [ဘဏ္ဍာရေးဆိုင်ရာ စာချုပ်စာတမ်းများ](/my/blockchain/financial-instruments.md#settlement) ကို ကြည့်ပါ။

## စာချုပ်က ထိန်းချုပ်သည့် သော့ခတ်မှုများ {#contract-controlled-locks}

စမတ်စာချုပ်သည် ထိုစာချုပ်တစ်ခုတည်းကသာ ရွှေ့ပြောင်းနိုင်သည့် သော့ခတ်ငွေကို ကိုင်ထားနိုင်သည်။ ငွေပေးချေသူက စာချုပ်ကို ခေါ်သုံးမှုအတွက် လက်မှတ်ထိုးပြီး စာချုပ်က ထိုထရန်ဇက်ရှင်ထဲတွင်ပင် သော့ခတ်မှုကို စတင်သည်။ ထို့နောက် ငွေပေးချေသူရော လက်ခံသူပါ သော့ခတ်ငွေကို တိုက်ရိုက်ထုတ်ယူခြင်း၊ သော့ခတ်မှုကို ပယ်ဖျက်ခြင်း သို့မဟုတ် သက်တမ်းကုန်စေခြင်း မပြုနိုင်ပါ။ ပြောင်းလဲမှုတိုင်းကို တပ်ဆင်ထားသည့် ထိုစာချုပ်မှပင် လုပ်ရမည်။

Kotodama စာချုပ်များက အောက်ပါဖန်ရှင်များကို သုံးသည်။

| ဖန်ရှင် | အကျိုးသက်ရောက်မှု |
| --- | --- |
| `ledger::asset_lock::open` | စာချုပ်ရွေးချယ်သည့် ကီးအောက်တွင် ပမာဏတစ်ခုကို သော့ခတ်သည်။ |
| `ledger::asset_lock::drawdown` | ကျန်ပမာဏ တစ်စိတ်တစ်ပိုင်း သို့မဟုတ် အားလုံးကို လက်ခံသူထံ ပေးချေသည်။ |
| `ledger::asset_lock::cancel` | ကျန်ပမာဏကို ငွေပေးချေသူထံ ပြန်အမ်းသည်။ |
| `ledger::asset_lock::expire` | `expires_at_ms` ကျော်ပြီးနောက် ကျန်ပမာဏကို ပြန်အမ်းသည်။ |

`release_until_ms` က စာချုပ်မှ ငွေထုတ်ပေးနိုင်သည့် နောက်ဆုံးအချိန်ကို သတ်မှတ်သည်။ `cancel_not_before_ms` က ပယ်ဖျက်နိုင်သည့် အစောဆုံးအချိန်ကို သတ်မှတ်သည်။ နှစ်ခုစလုံးကို သော့ခတ်မှု စတင်ချိန်တွင် ပုံသေထားသည်။ `OpenControlledAssetLockV1` ကဲ့သို့ သက်ဆိုင်ရာ ISI ကို အကောင့်တစ်ခုက စာချုပ်ခေါ်သုံးမှု ပြင်ပမှ တင်သွင်းလျှင် ငြင်းပယ်သည်။

## အငြင်းပွားမှုများ {#disputes}

ဈေးကွက်ရှိ ကြားခံအပ်နှံမှုတစ်ခုသည် `Accepted` သို့မဟုတ် `PaymentSent` အခြေအနေမှ အငြင်းပွားမှုအဆင့်သို့ ရောက်နိုင်သည်။ မှတ်တမ်းပါ ရောင်းသူ သို့မဟုတ် ဝယ်သူကသာ အငြင်းပွားမှုကို စတင်တင်ပြနိုင်သည်။ ဖြေရှင်းရန် `CanResolveEscrowDispute` လိုအပ်ပြီး ဖြေရှင်းသူ၏ အကောင့်ကို တိုက်ရိုက်ပေးအပ်ထားသည့် ခွင့်ပြုချက်ဖြစ်စေ၊ အခန်းကဏ္ဍမှတစ်ဆင့် ဆက်ခံရရှိသည့် ခွင့်ပြုချက်ဖြစ်စေ သုံးနိုင်သည်။

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## SDK အသုံးပြုပုံ {#sdk-usage}

SDK တစ်ခုစီက စနစ်တွင်း ကြားခံအပ်နှံမှု၏ မတူညီသည့် အပိုင်းများကို ပံ့ပိုးသည်။ Rust တွင် အမျိုးအစားသတ်မှတ်ထားသည့် ဒေတာမော်ဒယ် အပြည့်အစုံ ရှိသည်။

| SDK | အသုံးပြုရန် ကြားခံစနစ် | အကျုံးဝင်မှု |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | ကြားခံအပ်နှံမှုနှင့် သော့ခတ်မှုဆိုင်ရာ ညွှန်ကြားချက်များ၊ ဒေတာဖတ်ရန် တောင်းဆိုချက်များနှင့် ဖြစ်ရပ်များ အားလုံး။ |
| [Python](#python-asset-locks) | `TransactionDraft` မက်သဒ်များနှင့် ကလိုင်းယင့်၏ `*_and_wait` အထောက်အကူပြု လုပ်ဆောင်ချက်များ | ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း၊ စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှုနှင့် မှတ်တမ်းတောင်းဖတ်ခြင်း။ |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` ဖန်ရှင်များနှင့် `@iroha/iroha-js/kotodama-compiler` မှ `compileKotodamaProgram` | စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှု၊ ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း ပယ်ဖျက်မှုနှင့် Kotodama စာချုပ်များအတွင်း ကြားခံအပ်နှံမှုကို ခေါ်သုံးခြင်း။ |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` ရှိ `InstructionTemplate` ကလပ်စ်များ | ဈေးကွက် ကြားခံအပ်နှံမှု။ |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` နှင့် `IrohaSDK.build*Escrow*` အထောက်အကူပြု လုပ်ဆောင်ချက်များ | ဈေးကွက် ကြားခံအပ်နှံမှုနှင့် ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း ပယ်ဖျက်မှု။ |

အောက်ပါနမူနာများတွင် ညွှန်ကြားချက် တည်ဆောက်ပုံကို အဓိကထား ဖော်ပြသည်။ အကောင့်သို့ ငွေဖြည့်ခြင်း၊ လက်မှတ်စီမံခြင်းနှင့် ထရန်ဇက်ရှင် တင်သွင်းခြင်းတို့အတွက် SDK တစ်ခုစီ၏ ပုံမှန်လုပ်ငန်းစဉ်ကို လိုက်နာသည်။

### Rust SDK {#rust-sdk}

စနစ်တွင်းလုပ်ဆောင်ချက်အားလုံး သို့မဟုတ် ဒေတာဖတ်ရန် တောင်းဆိုချက်နှင့် ဖြစ်ရပ်များအတွက် ပံ့ပိုးမှု လိုအပ်လျှင် Rust SDK ကို သုံးပါ။ အထက်ပါနမူနာများက `iroha::data_model::isi::escrow` ဖြင့် ဈေးကွက်တွင် ငွေထုတ်ပေးခြင်း၊ ယေဘုယျသုံး သော့ခတ်ငွေမှ ထုတ်ယူခြင်း၊ စည်းကမ်းချက်အရ ငွေထုတ်ပေးခြင်းနှင့် အငြင်းပွားမှု ဖြေရှင်းခြင်းတို့ကို ပြထားသည်။

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` အတွက် `CanReadAllLedgerData` ခွင့်ပြုချက် လိုသည်။ ထိုခွင့်ပြုချက်မရှိသည့် ရောင်းသူ သို့မဟုတ် ဝယ်သူက မိမိမှတ်တမ်းများအတွက် `FindAssetEscrowsBySeller` သို့မဟုတ် `FindAssetEscrowsByBuyer` ကို သုံးနိုင်သည်။

### Python ဖြင့် ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း {#python-asset-locks}

Python SDK တွင် ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းအတွက် တိုက်ရိုက်သုံးနိုင်သည့် အထောက်အကူပြု လုပ်ဆောင်ချက်များ ပါသည်။ လုပ်ငန်းအဆင့်အလိုက် ငွေပေးချေခြင်း၊ ငွေထုတ်ပေးခွင့်ရှိသည့် အကောင့်က ငွေထုတ်ပေးခြင်း၊ စတင်သော့ခတ်သူက ပယ်ဖျက်ခြင်းနှင့် သက်တမ်းကုန်လျှင် ငွေပြန်အမ်းခြင်းတို့အတွက် ၎င်းတို့ကို သုံးပါ။ ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်က ကွန်ရက်ကို ရွေးပြီး `fee_payment` က ဝန်ဆောင်ခပေးသူကို သတ်မှတ်သည်။

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

နှစ်ဦးနှစ်ဖက် သော့ခတ်မှုအတွက် `release_authority` ကို ချန်ထားပါ။ ထိုအခါ လက်ခံမည့် အကောင့်က `drawdown_asset_lock` ကို တင်သွင်းနိုင်သည်။ ငွေထုတ်ရာတွင် `expected_remaining_amount` ကို ချန်ထားလျှင် ကလိုင်းယင့်က မှတ်တမ်းကို အရင်ဖတ်ပြီး လက်ရှိတန်ဖိုးကို သုံးသည်။ `cancel_asset_lock_and_wait` တွင် ထိုအာဂျူမန့် အမြဲလိုသည်။

စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှုအတွက် `open_conditional_escrow_and_wait`၊ `attest_escrow_condition_and_wait` နှင့် `expire_conditional_escrow_and_wait` ကို သုံးပါ။ စည်းကမ်းချက်များကို `iroha_python.settlement` မှ `OracleCondition` နှင့် `DeadlineCondition` ဖြင့် တည်ဆောက်ပါ။

### JavaScript နှင့် TypeScript Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK က စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှု ညွှန်ကြားချက်များကို တိုက်ရိုက်တည်ဆောက်သည်။

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` က နောက်ဆုံးသတ်မှတ်ချိန်ကျော်လျှင် ငွေပြန်အမ်းရန် ညွှန်ကြားချက်ကို တည်ဆောက်ပြီး `buildCancelAssetLockInstruction` က ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းကို ပယ်ဖျက်သည်။

ဈေးကွက် ကြားခံအပ်နှံမှုအတွက် `ledger::escrow` ကို ခေါ်သုံးသည့် Kotodama စာချုပ်ကို ကွန်ပိုင်လုပ်ပါ။

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

အခြားဖန်ရှင်များမှာ `ledger::escrow::accept`၊ `mark_payment_sent`၊ `cancel`၊ `open_dispute` နှင့် `resolve_dispute` တို့ဖြစ်သည်။ [စနစ်တွင်း ကြားခံအပ်နှံမှု နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) တွင် ဈေးကွက်လုပ်ငန်းစဉ် အစမှအဆုံး ပါဝင်သည်။

Compiler သည် entrypoint တစ်ခုစီ၏ ဝင်ရောက်ခွင့် metadata ကို ၎င်း၏ လုပ်ဆောင်ချက်များမှ ထုတ်ပေးသောကြောင့် source တွင် ဝင်ရောက်ခွင့်ဆိုင်ရာ အရိပ်အမြွက်များ မပါဝင်ပါ။ `kotoage` entrypoint တိုင်းသည် `authorize(...)` မူဝါဒတစ်ခုကို အမည်ဖော်ပြသည်။ Entrypoint ကို ခေါ်ဆိုခြင်းသည် escrow လုပ်ဆောင်ချက်တစ်ခုစီအတွက် လိုအပ်သော လယ်ဂျာခွင့်ပြုချက်များကို မပေးအပ်ပါ။ ထိုခွင့်ပြုချက်များကို သီးခြားစစ်ဆေးသည်။

### Kotlin နှင့် JVM {#kotlin-and-jvm}

Kotlin/JVM SDK တွင် စနစ်၌ အသင့်ပါသော ကြားခံအပ်နှံမှုကို စိတ်ကြိုက်ညွှန်ကြားချက် ပုံစံခွက်များဖြင့် ကိုယ်စားပြုသည်။ ပုံစံခွက်တစ်ခုစီက မဖြစ်မနေ ဖြည့်ရမည့် အကွက်များကို စစ်ဆေးပြီး ထရန်ဇက်ရှင် တည်ဆောက်ပေးသည့် ကိရိယာသုံး စံပုံစံ အာဂျူမန့်အတွဲစာရင်းကို ရယူနိုင်စေသည်။

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Android Java မှ ခေါ်သုံးသူများသည် Android အတွက် ထုတ်ပေးထားသည့် ပက်ကေ့ချ်မှ သက်ဆိုင်ရာ `NativeEscrowInstructions.*` တည်ဆောက်ရေးလုပ်ဆောင်ချက်များကို သုံးနိုင်သည်။

### Swift နှင့် iOS {#swift-and-ios}

Swift SDK က ကြားခံအပ်နှံမှု ညွှန်ကြားချက်များကို Norito JSON ပေးပို့ဒေတာအဖြစ် တည်ဆောက်သည်။ `NativeEscrowInstructionBuilders` ကို တိုက်ရိုက် သုံးပါ သို့မဟုတ် မိမိအက်ပ်တွင် `IrohaSDK` အော့ဘ်ဂျက်တစ်ခု ရှိပြီးသားဆိုလျှင် အလားတူလုပ်ဆောင်ပေးသည့် `IrohaSDK.build*Escrow*` အကူလုပ်ဆောင်ချက်ကို ခေါ်သုံးပါ။

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` က ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းကို ပယ်ဖျက်သည်။ အငြင်းပွားမှု ဖြေရှင်းသူ၏ ခွင့်ပြုချက်တိုကင်ကို `NativeEscrowPermissions.canResolveEscrowDispute` အဖြစ် ရယူနိုင်သည်။

## ဒေတာဖတ်ရန် တောင်းဆိုချက်များနှင့် ဖြစ်ရပ်များ {#queries-and-events}

အခြေအနေပြ စာမျက်နှာများ၊ တိုက်ဆိုင်ညှိယူသည့် လုပ်ငန်းများနှင့် အကူအညီပေးရေး ကိရိယာများအတွက် ကြားခံအပ်နှံမှု ဒေတာဖတ်ရန် တောင်းဆိုချက်များကို သုံးပါ:

| ဒေတာဖတ်ရန် တောင်းဆိုချက် | ရည်ရွယ်ချက် | လုပ်ဆောင်နိုင်သူ |
| --- | --- | --- |
| `FindAssetEscrowById` | `EscrowId` ဖြင့် ကြားခံအပ်နှံမှု သို့မဟုတ် သော့ခတ်မှုတစ်ခု ဖတ်ရန်။ | `CanReadAllLedgerData` ရှိသူ |
| `FindAssetEscrows` | ကြားခံအပ်နှံမှုနှင့် သော့ခတ်မှုမှတ်တမ်းများ စာရင်းပြရန်။ | `CanReadAllLedgerData` ရှိသူ |
| `FindAssetEscrowsByStatus` | `AssetEscrowStatus` အလိုက် မှတ်တမ်းများ စာရင်းပြရန်။ | `CanReadAllLedgerData` ရှိသူ |
| `FindAssetEscrowsBySeller` | ရောင်းသူ သို့မဟုတ် စတင်သော့ခတ်ခဲ့သည့် အကောင့်က ဖွင့်ထားသည့် မှတ်တမ်းများကို စာရင်းပြရန်။ | ထိုရောင်းသူ |
| `FindAssetEscrowsByBuyer` | ဝယ်သူ လက်ခံထားသည့် ဈေးကွက် ကြားခံအပ်နှံမှုများ သို့မဟုတ် လက်ခံသူထံ ငွေပေးချေမည့် သော့ခတ်မှုများနှင့် စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှုများကို စာရင်းပြရန်။ | ထိုဝယ်သူ |
| `FindAssetEscrowsByAssetDefinitionV1` | ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်တစ်ခုအရ ပိုင်ဆိုင်မှုကို ထိန်းထားသည့် ကြားခံအပ်နှံမှုအားလုံး စာရင်းပြရန်။ | ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ပိုင်ရှင် |

`FindAssetEscrowsByAssetDefinitionV1` ဖြင့် ပထမဆုံး မတောင်းဖတ်မီ ပိုင်ရှင်က ထိုပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်အတွက် `InitializeAssetEscrowReadScopeV1` ကို တစ်ကြိမ် တင်သွင်းရသည်။

`EscrowEventFilter` ဖြင့် ကြားခံအပ်နှံမှု ID၊ ရောင်းသူ၊ ဝယ်သူ၊ အခြေအနေနှင့် ဖြစ်ရပ်အစု ရွေးချယ်သည့် ဘစ်ပုံစံအလိုက် ကြားခံအပ်နှံမှုနှင့် သော့ခတ်မှုဖြစ်ရပ်များကို လက်ခံရယူရန် စာရင်းသွင်းနိုင်သည်။ ဤဖြစ်ရပ်အုပ်စုတွင် `Opened`၊ `Accepted`၊ `PaymentSent`၊ `Released`၊ `Cancelled`၊ `Expired`၊ `Disputed`၊ `Attested` နှင့် `Resolved` ပါသည်။ သော့ခတ်ငွေ ထုတ်ယူလျှင် `Released` ကို ထုတ်ပေးသည်။

## လည်ပတ်မှုဆိုင်ရာ မှတ်ချက်များ {#operational-notes}

- အရွယ်ကြီးသည့် ငွေတောင်းခံလွှာ၊ စကားပြောမှတ်တမ်း၊ စီရင်ချက် သို့မဟုတ် စာရင်းစစ်ဆေးမှု ဒေတာအစုများကို ကြားခံအပ်နှံမှု မှတ်တမ်းပြင်ပတွင် သိမ်းပြီး ၎င်းတို့၏ ဟက်ရှ်များကို အထောက်အထားအဖြစ် ပူးတွဲပါ။
- ထပ်မံကြိုးစားသည့်အခါ ကမ်းလှမ်းချက်တစ်ခုတည်းအတွက် ကြားခံအပ်နှံမှုများ ထပ်မဖန်တီးနိုင်စေရန် အက်ပ်များတွင် `EscrowId` ကို မပြောင်းလဲဘဲ တူညီစွာ တွက်ထုတ်နိုင်သည့် နည်းကို သုံးပါ။
- `CanResolveEscrowDispute` ကို အငြင်းပွားမှုဆိုင်ရာ လုပ်ငန်းစဉ်ကို ဆောင်ရွက်သည့် အကောင့်များ သို့မဟုတ် အခန်းကဏ္ဍများအားသာ ပေးအပ်ပါ။
- ချိန်းပြင်ပ ငွေပေးချေမှု စစ်ဆေးအတည်ပြုခြင်းကို အက်ပ်၏ မူဝါဒအဖြစ် သတ်မှတ်ပါ။ Iroha က ကိုယ်စား ထိန်းသိမ်းပေးမှုနှင့် လုပ်ငန်းအဆင့် ကူးပြောင်းမှုများကို မှတ်တမ်းတင်သည်။ နိုင်ငံသုံးငွေကြေးဖြင့် ပေးချေမှု သို့မဟုတ် ပြင်ပငွေပေးချေမှုစနစ်များကို ကိုယ်တိုင် စစ်ဆေးအတည်မပြုပါ။
