---
translation_locale: my
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# ခွင့်ပြုချက်များ {#permissions}

အကောင့်တွေဟာ blockchain ပေါ်မှာ လုပ်ဆောင်ချက် အမျိုးမျိုးအတွက် ခွင့်ပြုချက် လက်မှတ်တွေ လိုအပ်ပါတယ်၊ ဥပမာ အရင်းအမြစ်တွေကို ထုတ်ပေးရန် (သို့) ဖျက်ဆီးဖို့ပါ။

အများပိုင် blockchain နှင့် ပုဂ္ဂလိက blockchain အကြားမှာ အသုံးပြုသူများအား ပေးအပ်သော ခွင့်ပြုချက်များအရ ခြားနားမှုရှိသည်။ အများပိုင် blockchain တွင် အကောင့်အများစုသည် ခွင့်ပြုချက်တွေ တူညီသည်။ ပုဂ္ဂလိက blockchain မှာ အများစုအကောင့်တွေဟာ သက်ဆိုင်ရာ ခွင့်ပြုချက်မပေးဘဲနဲ့ သူတို့ကို ပေးထားတဲ့ ခွင့်ပြုမှု အရင်းအမြစ် အပြင်မှာ ဘာတစ်ခုမှ မလုပ်နိုင်ဘူးလို့ ယူဆကြတယ်။

တစ်စုံတစ်ရာ လုပ်ဆောင်ခွင့်ရှိခြင်းသည် အကောင့်တွင် သက်ဆိုင်ရာ `Permission` ရှိခြင်းဖြစ်သည်။ ခွင့်ပြုချက်များကို တိုက်ရိုက် သို့မဟုတ် ခွင့်ပြုချက်အစုကို စုဖွဲ့ထားသော [`Role`](#permission-groups-roles) မှတစ်ဆင့် ပေးနိုင်သည်။ ခွင့်ပြုချက်များကို `Grant` ညွှန်ကြားချက်ဖြင့် ပေးသည်။ ခွင့်ပြုချက်နှင့် role များသည် သက်တမ်းမကုန်ပါ။ ၎င်းတို့ကို `Revoke` ညွှန်ကြားချက်ဖြင့် ဖယ်ရှားပါ။

## ခွင့်ပြုချက် လက်မှတ်များ {#permission-tokens}

ခွင့်ပြုချက်လက်မှတ်များသည် တက်ကြွသော အကောင်အထည်ဖော်သူက သတ်မှတ်ထားသည့် အမျိုးအစားပစ္စည်းများဖြစ်သည်။ တစ်ချို့လက်မှတ်များသည် ကမ္ဘာလုံးဆိုင်ရာဖြစ်သည်၊ ဥပမာ `CanManagePeers` နှင့် အခြားသူများမှာ အကောင့်တစ်ခု၊ အရင်းအမြစ်တစ်ရပ်၊ ပိုင်ဆိုင်မှု အဓိပ္ပါယ်ဖွင့်ဆိုခြင်း၊ ဒိုမင်တစ်ခု၊ NFT ၊ အခန်းကဏ္ဍ သို့မဟုတ် trigger ကဲ့သို့သော သီးခြား blockchain လက်မှတ်စာရင်းအရာရှိတစ်ခုသို့ ရည်ရွယ်သည်။

permission tokens များအတွက် အသုံးပြုသော parameters နမူနာအချို့ကို ဖော်ပြပါသည်-

- Account တစ်ခုအတွက် metadata ကို ပြင်ဆင်ဖို့ ခွင့်ပြုချက် ပေးတဲ့ Token မှာ `account` ကွင်းတစ်ခုရှိပါတယ်။

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- အရင်းအမြစ်ဆိုင်ရာ သတ်မှတ်ချက်တစ်ခုအတွက် အရင်းအမြစ်ကို လွှဲပြောင်းခွင့်ပြုတဲ့ Token တစ်ခုမှာ `asset_definition` ကွင်းရှိတယ်။

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` ကဲ့သို့သော ကမ္ဘာလုံးဆိုင်ရာ အမှတ်တံဆိပ်မှာ fields မရှိပါ။

  ```json
  {}
  ```

### Pre-configured Permission Tokens များ {#pre-configured-permission-tokens}

[ရည်ညွှန်းချက်](/my/reference/permissions) အခန်းမှာ ကြိုတင်ပြင်ဆင်ထားတဲ့ ခွင့်ပြုချက် လက်မှတ်စာရင်းကို တွေ့နိုင်ပါတယ်။

## ခွင့်ပြုချက် အုပ်စုများ (ခန်းကဏ္ဍ) {#permission-groups-roles}

ခွင့်ပြုချက်စုကို Role လို့ခေါ်ပါတယ်။ permission tokens တွေလိုပဲ `Grant` ညွှန်ကြားချက်ကို အသုံးပြုပြီး Roles ကို ပေးအပ်နိုင်ပြီး `Revoke` ညွှန်ပြချက်ကို သုံးပြီး ရုပ်သိမ်းနိုင်တာပါ။

အကောင့်တစ်ခုအတွက် အခန်းကဏ္ဍကို မပေးမီမှာ ဒီအခန်းကဏ္ဍဟာ ပထမဆုံး မှတ်ပုံတင်သင့်ပါတယ်။

Roles တွေဟာ Account များအတွက် ခွင့်ပြုချက် တစ်ခုတည်းကို ရယူဖို့ လိုအပ်တဲ့အခါမှာ အသုံးဝင်ပါတယ်။ Role ကို တစ်ကြိမ် မှတ်ပုံတင်ပြီး Role အတွက် ခွင့်ပြုချက်တွေပေးပြီး နောက် Account တစ်ဦးချင်းအတွက် Role ကို ပေးအပ် (သို့) ပယ်ဖျက်ပါ။

### အခန်းကဏ္ဍသစ်ကို မှတ်ပုံတင်ပါ။ {#register-a-new-role}

Mouse ရဲ့စာရင်းမှာရှိတဲ့ [metadata များ](/my/blockchain/metadata.md) အကောင့်ကို အခြားတစ်ခုက ဝင်ခွင့်ပြုမယ့် ကဏ္ဍသစ်တစ်ခုကို မှတ်ပုံတင်ပါရစေ။

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### အခန်းကဏ္ဍကို ပေးပါ။ {#grant-a-role}

စာရင်းသွင်းပြီးနောက် Mouse က Alice ကို ပေးအပ်နိုင်သည်-

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```

## ခွင့်ပြုချက် အတည်ပြုသူများ {#permission-validators}

လိုအပ်သော ခွင့်ပြုချက် token ရှိသည့် အကောင့်များသာ ကာကွယ်ထားသော လုပ်ဆောင်ချက်ကို ဆောင်ရွက်နိုင်စေရန် ခွင့်ပြုချက်များ ရှိသည်။ ပုံသေ executor သည် transaction နှင့် ညွှန်ကြားချက် လုပ်ဆောင်ချိန်နှင့် မေးမြန်းချက် စစ်ဆေးချိန်တွင် ခွင့်ပြုချက်များကို စစ်ဆေးသည်။

ပုံမှန် validator ၏ လုပ်ဆောင်ချက်များကို လယ်ဂျာကဏ္ဍအလိုက် အုပ်စုခွဲထားသည်။

- peer စီမံခန့်ခွဲမှု
- ဒိုမင်များနှင့် အကောင့်များ
- အရင်းအမြစ်များ၊ NFTs နှင့် အာမခံချက်များ
- trigger များ
- အခန်းကဏ္ဍများနှင့် ခွင့်ပြုချက်များ
- အကောင်အထည်ဖော်သူ/အလုပ်လုပ်ချိန်၊ အထောက်အထားများ၊ တံတားများနှင့် SORA Nexus မော်ဂျူးများ

တိကျတဲ့ token စာရင်းကို [ခွင့်ပြုချက် Token ကို ရည်ညွှန်းခြင်း](/my/reference/permissions.md) မှာ source-backed လုပ်ထားတယ်။

### လည်ပတ်ချိန် စစ်ဆေးသူများ {#runtime-validators}

ခွင့်ပြုချက် စစ်ဆေးမှုများကို တက်ကြွတဲ့ အကောင်အထည်ဖော်သူက လုပ်ဆောင်ပေးသည်။ အလိုလျောက် အကောင်အ ထည်လုပ်သူသည် ထည့်သွင်းထားသော ခွင့်ပြုမှု အတည်ပြုသူများနှင့် အမှတ်တံဆိပ် အဓိပ္ပါယ်ဖွင့်ဆိုချက်များကို ပေးပြီး ကွန်ရက်တစ်ခုသည် ၎င်းအသုံးပြုသည့် အကောင်အတန့်ကို အဆင့်မြှင့်တင်ခြင်းဖြင့် မူဝါဒကိုပြောင်းလဲနိုင်ပါသည်။

Executor သည် လုပ်ဆောင်ချက်တစ်ခုကို ခွင့်ပြုသည် သို့မဟုတ် `ValidationFail` အကြောင်းရင်းဖြင့် ငြင်းပယ်သည်။ ငြင်းပယ်ခံရသော ညွှန်ကြားချက်သည် ၎င်း၏ transaction ကို ငြင်းပယ်စေပြီး ငြင်းပယ်ခံရသော မေးမြန်းချက်သည် ခေါ်ဆိုသူထံ အမှားကို ပြန်ပေးသည်။

သတ်မှတ်ချက်ပိုင်ရှင်က လစာဌာနအား လက်ခံသူတစ်ဦးအတွက်သာ အသစ်ဖန်တီးထုတ်ဝေခွင့် ပေးနိုင်သည်။ ဒုတိယလက်ခံသူအတွက် တောင်းဆိုမှုကို ပယ်ချကြောင်း စမ်းသပ်ပြီး အခန်းကဏ္ဍများမှတစ်ဆင့် ပိုကျယ်ပြန့်သော ခွင့်ပြုချက်များ ရထားခြင်း ရှိမရှိ စစ်ဆေးပါ။ ပိုင်ရှင်ကိုယ်တိုင်ပင် ခွင့်ပြုချက်ယူရန် သတ်မှတ်ထားလျှင် အကောင်အထည်ဖော်စနစ်၏ မူဝါဒသည် ထုတ်ဝေနိုင်သည့် နည်းလမ်းအားလုံးကို အကျုံးဝင်ရမည်။

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## ပံ့ပိုးထားသော Query များ {#supported-queries}

ခွင့်ပြုချက် လက်မှတ်များနှင့် အခန်းကဏ္ဍများကို မေးမြန်းနိုင်ပါသည်။

ကဏ္ဍအတွက် မေးမြန်းချက်များ:

- [`FindRoles`](/my/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/my/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/my/reference/queries.md#accounts-and-permissions)

ခွင့်ပြုချက် လက်မှတ်များအတွက် မေးမြန်းမှု:

- [`FindPermissionsByAccountId`](/my/reference/queries.md#accounts-and-permissions)
