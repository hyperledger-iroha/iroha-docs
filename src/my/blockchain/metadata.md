---
translation_locale: my
translation_source: /blockchain/metadata.md
translation_source_hash: 59f1d5f28f9b1aa95f19589b7707f47541de5db7b3b2982eed47757b69e1b643
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# မီတာဒေတာ {#metadata}

Metadata သည် blockchain ledger အရာဝတ္ထုများနှင့် ချိတ်ဆက်ထားသည့် စစ်ဆေးသော key-value မြေပုံတစ်ခုဖြစ်သည်။ Key များသည် `Name` တန်ဖိုးများဖြစ်ပြီးတန်ဖိုးများသည် JSON (`Json`) အသုံးဝင်ဝန်ဆောင်မှုဖြစ်သည်။

အောက်ပါ အရာဝတ္ထုတွေက metadata ကို သယ်ဆောင်နိုင်ပါတယ်

- နယ်ပယ်များ
- အကောင့်များ
- အရင်းအမြစ်
- အရင်းအမြစ် အဓိပ္ပါယ်ဖွင့်ဆိုချက်
- NFTs
- RWAs
- trigger များ
- ငွေပေးချေမှု

blockchain ledger state ထဲမှာ ပါဝင်တဲ့ သေးငယ်တဲ့ deskriptive (သို့) indexing field တွေအတွက် metadata ကိုသုံးပါ။ ကြီးမားတဲ့ payloads တွေကို WSV အပြင်မှာ သိမ်းဆည်းထားပြီး cryptographic digest value, URI သို့မဟုတ် SoraFS path ဖြင့် ရည်ညွှန်းသင့်ပါတယ်။

မီတာဒေတာ၊ အရင်းအမြစ်များ NFTs၊ RWAs သို့မဟုတ် ချိတ်ဆက်မှုအပြင် သိုလှောင်ခြင်းများကို ရွေးချယ်ရန် လမ်းညွှန်ချက်များအတွက် [Metadata နှင့် blockchain ledger Storage Choices များ](/my/guide/configure/metadata-and-store-assets.md) ကို ကြည့်ပါ။

## Taira တွင် ဤအလုပ်ခွင်ကို run လုပ်ပါ။ {#try-it-on-taira}

metadata ကို ပုံမှန်အရင်းအမြစ်ဖတ်ရှုမှုမှတဆင့်မြင်နိုင်သည်။ ဤအမိန့်မှာ Taira လက်ရှိ metadata ရှိသော asset အဓိပ္ပါယ်ဖွင့်ဆိုချက်များကိုစာရင်းပေးထားသည်

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ဒိုမင်များနှင့် အကောင့်များအတွက် အလားတူ ပုံစံကို အသုံးပြုပါ။

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

empty output ကို valid result အဖြစ်သုံးပါ။ ဆိုလိုတာက Taira အရာဝတ္ထုတွေရဲ့ လက်ရှိ စာမျက်နှာမှာ metadata မရှိဘူး၊ API အဆုံးအသတ်မှတ်က ကျရှုံးတာမဟုတ်ဘူး။

## Metadata ကို update လုပ်ခြင်း {#updating-metadata}

Metadata ကို Iroha ညွှန်ကြားမှု လုပ်ဆောင်ချက်များဖြင့် ပြောင်းလဲပါသည်

- [`SetKeyValue`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) သော့ကိုထည့်သွင်းခြင်း သို့မဟုတ် အစားထိုးခြင်း
- [`RemoveKeyValue`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) သော့ကို ဖယ်ရှားတယ်။

Transaction ကိုတင်သွင်းတဲ့ Authorization Principal မှာ Active Software Execution Environment validator က တောင်းဆိုထားတဲ့ ခွင့်ပြုချက်ရှိဖို့လိုပါတယ်။ Default permission surface အတွက် [ခွင့်ပြုချက် လက်မှတ်များ](/my/reference/permissions.md) ကို ကြည့်ပါ။

ငွေလုံလောက်စွာ ဖြည့်ထားသော စမ်းသပ်အကောင့်နှင့် မက်တာဒေတာသော့အသစ်ကို သုံးပါ။ ရေးသွင်းလိုက်လျှင် ယခင်တန်ဖိုးကို အစားထိုးသည်။ ဖတ်ရှုခွင့်နှင့် မက်တာဒေတာ ပြင်ဆင်ခွင့်ကို ခွဲခြားစစ်ဆေးပါ။ ဥပမာတစ်ခုစီကို သီးခြားလုပ်ဆောင်ပြီး လက်မှတ်ထိုးရန် သော့များကို ပရိုဂရမ်လုပ်ဆောင်ချိန်၌သာ ပေးပို့ပါ။

```bash
printf '%s\n' '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

ဤ Rust ဥပမာတွင် ငွေလွှဲမှုတစ်ခုတည်းဖြင့် မတူညီသော အကောင့်နှစ်ခုအကြား ဒေတာအကွက်နှစ်ခုကို ရွှေ့သည်။ အစောပိုင်းဖတ်ရှုမှုမှာ သီးခြားဖြစ်ပြီး ဦးတည်ရာရှိ တန်ဖိုးများကို အစားထိုးမိနိုင်သည်။ တစ်ချိန်တည်းတွင် ရေးသွင်းမှုများ ရှိနိုင်လျှင် လုပ်ဆောင်နေစဉ် တန်ဖိုးများက မျှော်မှန်းထားသည့်အတိုင်း ရှိမရှိ စစ်ဆေးပါ။

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

let fee = || FeePaymentIntent::authority(Vec::new(), None);
let label: Name = "demoLabel".parse()?;
let active: Name = "demoActive".parse()?;
client.submit_all([
    SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
    SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
], fee())?;

let account = client.client().query_single(FindAccountById::new(source.clone()))?;
let mut changes = Vec::<InstructionBox>::new();
for key in [label, active] {
    let value = account.metadata().get(&key).cloned()
        .ok_or_else(|| eyre::eyre!("missing source key"))?;
    changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
    changes.push(RemoveKeyValue::account(source.clone(), key).into());
}
client.submit_all(changes, fee())?;
```

## ဖြစ်ရပ်များ {#events}

မက်တာဒေတာ ပြောင်းလဲသည့်အခါ ဒေတာဖြစ်ရပ်များ ထုတ်လွှင့်သည်။ ယေဘုယျဖြစ်ရပ်တွင် ပါဝင်သော ဒေတာသည် `MetadataChanged<Id>` ဖြစ်သည်။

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

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

[ဒေတာဖြစ်ရပ် စစ်ဆေးချက်များ](/my/blockchain/filters.md#data-event-filters) ကို အသုံးပြုပြီး ပေါင်းစပ်မှုအတွက် အရေးပါတဲ့ Entity Type သို့မဟုတ် Object ID အတွက် metadata ဖြစ်ရပ်တွေကိုသာ လက်မှတ်ထိုးပါ။

## စာရင်းဒေတာ တောင်းဆိုချက်များ {#queries}

metadata ကို query object ရဲ့အစိတ်အပိုင်းအဖြစ်ပြန်ပေးပါတယ်။ ဥပမာ, use [`FindAccountById`](/my/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/my/reference/queries.md#domains-and-peers), ဒါမှမဟုတ် [`FindAssetDefinitionById`](/my/reference/queries.md#assets-nfts-and-rwas). အသုံးပြုခြင်း [`FindNfts`](/my/reference/queries.md#assets-nfts-and-rwas) ဒါမှမဟုတ် [`FindNftsByAccountId`](/my/reference/queries.md#assets-nfts-and-rwas) အတွက် NFTs, နှင့် [`FindRwas`](/my/reference/queries.md#assets-nfts-and-rwas) အတွက် RWA object ရဲ့ metadata field ကို ဖတ်ပါ။ NFT မေးမြန်းချက် တုံ့ပြန်မှုတွေက NFT `content` မြေပုံက မှတ်တမ်း metadata အဖြစ်ပါ။

Metadata key တွေဟာ blockchain ledger state ရဲ့ အစိတ်အပိုင်းဖြစ်တာကြောင့် ဒါတွေကို တည်ငြိမ်အောင် ထိန်းထားပြီး JSON တန်ဖိုးက ဒီဗားရှင်းကို တိကျစွာ သယ်ဆောင်နိုင်တဲ့အခါ application-specific version ကို encoding လုပ်ခြင်းကနေ key name ထဲသို့ churn ရှောင်ရှားပါ။
