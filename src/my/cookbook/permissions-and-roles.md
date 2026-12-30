---
translation_locale: my
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-5
---

# ခွင့်ပြုချက်များနှင့် အခန်းကဏ္ဍများ {#permissions-and-roles}

## ရရှိမည့်ရလဒ် {#outcome}

ဒုတိယအကောင့်တစ်ခုကို သင့်အကောင့်၏ မက်တာဒေတာ ပြင်ဆင်ခွင့်သာ ပေးပါ။ နယ်ပယ်ကန့်သတ်ထားသည့် ခွင့်ပြုချက်တစ်ခုကို တိုက်ရိုက်ပေးအပ်ပြီး လွှဲအပ်ထားသော အခွင့်အရေးဖြင့် ရေးသွင်းနိုင်ကြောင်း သက်သေပြကာ ခွင့်ပြုချက်ကို ရုပ်သိမ်းရမည်။ ထို့နောက် ထိုခွင့်ပြုချက်ကိုပင် ပြန်လည်သုံးနိုင်သည့် အခန်းကဏ္ဍတစ်ခုထဲ ထည့်ရမည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်၊ `./localnet/client.toml` နှင့် `iroha`၊ `kagami` ဘိုင်နရီများ။
- `jq`.
- အခန်းကဏ္ဍဆိုင်ရာ အဆင့်များအတွက် `CanManageRoles` ရှိသည့် လက်မှတ်ထိုးသူတစ်ဦး။ ဤခွင့်ပြုချက်ကို မူလဘလောက်တွင် ပေးအပ်သည်။ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်တွင် ထိုခွင့်ပြုချက် ပေးအပ်ထားခြင်း မရှိပါ။ [မူလဘလောက် ပြင်ဆင်သတ်မှတ်ချက်](/my/guide/configure/genesis.md) ကို ကြည့်ပါ။

သင်မျှဝေသုံးမည့် အကောင့်သည် ကွန်ရက်၏ ကလိုင်းယင့်အကောင့် ဖြစ်သည်။ လုပ်ပိုင်ခွင့် လွှဲအပ်ခံရမည့် အကောင့်ကို ဖန်တီးပြီး ဝန်ဆောင်ခအတွက် XOR အနည်းငယ် ပို့ပါ။ ထိုလွှဲပြောင်းမှုက အကောင့်ကိုလည်း မှတ်ပုံတင်ပေးသည်။

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## အဆင့်များ {#steps}

### 1. အကောင့်တစ်ခုတည်းအတွက် ခွင့်ပြုချက် ပေးအပ်ခြင်း {#_1-grant-a-permission-scoped-to-one-account}

ခွင့်ပြုချက်တိုကင်များသည် ဒေတာအမျိုးအစား သတ်မှတ်ထားသော JSON အော့ဘ်ဂျက်များ ဖြစ်သည်။ `payload` အတွင်းရှိ အကောင့်ကို I105 ID အဖြစ် ထားပါ။ ပုံစံအတိအကျ စစ်ဆေးသည့် ဤအကွက်တွင် အမည်ပွား သုံးမရပါ။

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

အကောင့်တစ်ခုသည် ကိုယ်ပိုင်မက်တာဒေတာကို ထိန်းချုပ်နိုင်သဖြင့် စီမံခန့်ခွဲသူ မလိုဘဲ အခြားအကောင့်ကို ဤခွင့်ပြုချက် ပေးနိုင်သည်။

### 2. လွှဲအပ်ထားသည့် ခွင့်ပြုချက်ကို အသုံးပြုခြင်း {#_2-exercise-the-delegated-permission}

ရေးသွင်းရန် လုပ်ပိုင်ခွင့် လွှဲအပ်ခံရသည့် အကောင့်၏ လက်မှတ်ထိုးသူနှင့် ဝန်ဆောင်ခအတွက် လက်ကျန်ကို သုံးပါ။ JSON တန်ဖိုးများကို စံအဝင်မှ ဖတ်သည်။

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. အခန်းကဏ္ဍတစ်ခုတွင် ခွင့်ပြုချက် ထည့်ခြင်း {#_3-put-the-permission-in-a-role}

အခန်းကဏ္ဍဆိုသည်မှာ အမည်ပေးထားသည့် ခွင့်ပြုချက်အစုဖြစ်သည်။ အကောင့်များစွာက တူညီသော အသုံးပြုခွင့် လိုအပ်လျှင် အခန်းကဏ္ဍကို သုံးပါ။ လက်မှတ်ထိုးသူတွင် `CanManageRoles` လိုအပ်သည်။ `ledger role register` က အခန်းကဏ္ဍအလွတ်တစ်ခု ဖန်တီးပြီး လက်မှတ်ထိုးသူကို သတ်မှတ်ပေးသည်။ နောက်ကွန်မန်းများက ခွင့်ပြုချက် ထည့်ပေးပြီး လွှဲအပ်ခံရသူကို ထိုအခန်းကဏ္ဍ သတ်မှတ်ပေးသည်။

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust ကလိုင်းယင့်များလည်း အလားတူပုံစံ သုံးနိုင်သည်။ ဤနေရာတွင် `client` သည် `registrar_account` အဖြစ် လက်မှတ်ထိုးသည့် `iroha::blocking::Client` ဖြစ်သည်။ CLI လုပ်ငန်းစဉ်တွင်ကဲ့သို့ပင် ထိုအကောင့်က အခန်းကဏ္ဍ၏ ပထမဆုံးပိုင်ရှင် ဖြစ်လာသည်။ အကောင့်ကိန်းရှင်သုံးခုစလုံးသည် ဖတ်ခွဲပြီးသော `AccountId` တန်ဖိုးများ ဖြစ်သည်။

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. အသုံးပြုခွင့် ရုပ်သိမ်းခြင်း {#_4-revoke-the-access}

ခွင့်ပြုချက်များနှင့် အခန်းကဏ္ဍများသည် သက်တမ်းမကုန်ပါ။ အသုံးပြုခွင့် မလိုတော့လျှင် ရုပ်သိမ်းပါ။

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

အခန်းကဏ္ဍ မဖန်တီးခဲ့လျှင် ဒုတိယကွန်မန်းကို ကျော်ပါ။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

အဆင့် 2 ပြီးလျှင် ခွင့်ပြုချက်နှင့် လွှဲအပ်ခံရသူ ရေးသွင်းခဲ့သည့် တန်ဖိုးအတိအကျကို ဖတ်ပါ။

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

ခွင့်ပြုချက်စာရင်းတွင် `TARGET_ACCOUNT` အတွက်သာ ကန့်သတ်ထားသော `CanModifyAccountMetadata` ပါရမည်။ မက်တာဒေတာကို ဖတ်လျှင် `"delegated"` ပြန်ရရမည်။

အဆင့် 3 ပြီးလျှင် အခန်းကဏ္ဍ သတ်မှတ်ပေးထားမှုကို နှစ်ဖက်စလုံးမှ ဖတ်ပါ။

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

အဆင့် 4 ပြီးလျှင် အဆင့် 2 မှ ရေးသွင်းမှုကို ထပ်လုပ်ပါ။ ကွန်ရက်က ငြင်းပယ်ရမည်။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `Can't register role` ဆိုလျှင် လက်မှတ်ထိုးသူတွင် `CanManageRoles` မရှိပါ။ နယ်ပယ်ကန့်သတ် ခွင့်ပြုချက်ကို ပိုကျယ်ပြန့်သည့် ခွင့်ပြုချက်ဖြင့် အစားမထိုးပါနှင့်။ ကွန်ရက်အော်ပရေတာထံ ခွင့်ပြုချက် ပေးအပ်ရန် တောင်းဆိုပါ။
- ခွင့်ပြုချက် ပေးအပ်စဉ် ၎င်း၏အမည်ပါသည့် အမှားပေါ်လျှင် လက်မှတ်ထိုးသူက ထိုခွင့်ပြုချက်အတွက် ပေးပို့သည့်ဒေတာထဲရှိ အော့ဘ်ဂျက်ကို မထိန်းချုပ်နိုင်ခြင်း ဖြစ်သည်။ ဦးတည်အကောင့် သို့မဟုတ် ထိုခွင့်ပြုချက် ရှိပြီးသားအကောင့်ကသာ အခြားသူကို ဆင့်ပေးနိုင်သည်။
- ပေးပို့သည့်ဒေတာကို ဖတ်ခွဲရာတွင် အမှားပြလျှင် အများအားဖြင့် `account` ကို `payload` နှင့် တစ်ဆင့်တည်းတွင် ထည့်ထားခြင်း၊ I105 ID အစား အမည်ပွား ထည့်ထားခြင်း သို့မဟုတ် JSON တန်ဖိုးကို မျက်တောင်နှစ်ကြိမ် ခတ်ထားခြင်းကြောင့် ဖြစ်သည်။
- ဝန်ဆောင်ခကြောင့် ငြင်းပယ်ခံရလျှင် ထိုအဆင့်ကို တင်သွင်းသည့် လက်မှတ်ထိုးသူ၏ ပြဿနာဖြစ်သည်။ စီမံသူနှင့် လွှဲအပ်ခံရသူကို သီးခြားစီ ငွေဖြည့်ပါ။
- အခြားအကောင့်၏ အခန်းကဏ္ဍများ သို့မဟုတ် ခွင့်ပြုချက်များကို ဖတ်ရန် ထိုအကောင့်အတွက် `CanReadAccountData` သို့မဟုတ် `CanReadAllLedgerData` လိုအပ်သည်။
- ရှင်းလင်းရန် `account role revoke`၊ ထို့နောက် `ledger role permission revoke` နှင့် နောက်ဆုံးတွင် `ledger role unregister` ကို လုပ်ဆောင်ပါ။ တစ်ခုချင်းစီသည် သီးခြားရေးသွင်းမှု ဖြစ်ပြီး `--fee-payer authority` ပါဝင်ရမည်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ အခန်းကဏ္ဍ ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ခွင့်ပြုချက် ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စနစ်တွင် အသင့်ပါသော ခွင့်ပြုချက်များ၏ ဒေတာမော်ဒယ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [ခွင့်ပြုချက်များနှင့် အခန်းကဏ္ဍများ](/my/blockchain/permissions.md)
- [ခွင့်ပြုချက်တိုကင် ကိုးကားချက်](/my/reference/permissions.md)
- [မက်တာဒေတာ](./metadata.md)
