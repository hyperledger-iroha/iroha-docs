---
translation_locale: am
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# ሜዳዳታ {#metadata}

ሜታዳታ ከብሎክቼይን መዝገብ ነገሮች ጋር የተያያዘ የተፈተሸ የቁልፍ እሴት ካርታ ነው። ቁልፎች `Name` እሴቶች እና እሴቶች JSON (`Json`) ጭነቶች ናቸው።

የሚከተሉት እቃዎች ሜታዳታ ሊይዙ ይችላሉ

- ጎራዎች
- መለያዎች
- ንብረቶች
- የንብረት ፍቺዎች
- NFTs
- RWAs
- ቀስቅሴዎች
- ግብይቶች

በብሎክቼይን መዝገብ ሁኔታ ውስጥ ላሉ ትናንሽ ገላጭ ወይም መረጃ ጠቋሚ መስኮች ሜታዳታ ይጠቀሙ። ትላልቅ ጭነቶች ከ WSV ውጭ መቀመጥ እና በምስጠራ ዳይጀስት እሴት፣ URI ወይም SoraFS መንገድ መጠቀስ አለባቸው።

ሜታዳታ፣ ንብረቶች፣ NFTs፣ RWAs ወይም ከሰንሰለት ውጪ ማከማቻን ስለመምረጥ መመሪያ ለማግኘት [ሜታዳታ እና blockchain መዝገብ ማከማቻ ምርጫዎች](/am/guide/configure/metadata-and-store-assets.md) ይመልከቱ።

## ይህንን የስራ ፍሰት በ Taira ላይ ያሂዱ {#try-it-on-taira}

ሜታዳታ በመደበኛ የሃብት ንባብ በኩል ይታያል። ይህ ትዕዛዝ በአሁኑ ጊዜ ሜታዳታ ያላቸውን Taira የንብረት ፍቺዎችን ይዘረዝራል -

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ለጎራዎች እና መለያዎች ተመሳሳይ ስርዓተ-ጥለት ይጠቀሙ -

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ባዶ ውፅዓትን እንደ ትክክለኛ ውጤት ይያዙ። ይህ ማለት የአሁኑ የ Taira ነገሮች ገጽ ሜታዳታ አይይዝም እንጂ የ API የመጨረሻ ነጥብ አልተሳካም ማለት አይደለም።

## ሜታዳታ በማዘመን ላይ {#updating-metadata}

ሜታዳታ በ Iroha ተቀይሯል የመመሪያ ስራዎች -

- [`SetKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ቁልፍ ማስገቢያ ወይንም ይተካል
- [`RemoveKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ቁልፍ ያስወግዳል

ግብይቱን የሚያቀርበው የፈቃድ ባለቤት በነቃ የሶፍትዌር ማስፈጸሚያ አካባቢ አረጋጋጭ የሚፈለገው ፈቃድ ሊኖረው ይገባል። ለነባሪው የፍቃድ ገጽ፣ [የፍቃድ ቶከኖች](/am/reference/permissions.md) ይመልከቱ።

በቂ ገንዘብ ያለውን የሙከራ መለያና አዲስ የሜታዳታ ቁልፍ ይጠቀሙ። ሲጽፉ አዲሱ እሴት ነባሩን ይተካል። የማንበብ መብትን ሜታዳታ ከመቀየር ፈቃድ ለይተው ያረጋግጡ። እያንዳንዱን ምሳሌ ለብቻው ያስኪዱ። የፊርማ ቁልፎችን ፕሮግራሙ በሚሠራበት ጊዜ ብቻ ያስተላልፉ።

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

የተመዘገቡ ፈራሚዎች በ`FindAccountById` የራሳቸውን ሜታዳታ ማንበብ ይችላሉ። `CanReadAccountData` የአንድ የተወሰነ መለያ ሜታዳታ ቁልፎችንና እሴቶችን በሙሉ ለማንበብ ይፈቅዳል። `CanReadAllLedgerData` ሁሉንም መለያዎች ይሸፍናል። ብጁ አስፈጻሚ የማንበብ ፈቃዱን የበለጠ ሊገድብ ይችላል። ነባሪውን አስፈጻሚ ሲጠቀሙ መስኮችን ከራስዎ መለያ ወደ ሌላ ለማዛወር ለተቀባዩ መለያ `CanModifyAccountMetadata` ፈቃድ ያስፈልጋል።

ይህ የRust ምሳሌ ሁለት መስኮችን በአንድ ግብይት ከአንድ መለያ ወደ ሌላ ያስተላልፋል። ቀደም ብሎ የሚደረገው ንባብ የተለየ ተግባር ነው። በመድረሻው ላይ ያሉ እሴቶች ሊተኩ ይችላሉ። ብዙ ተግባራት ውሂቡን በአንድ ጊዜ ሊቀይሩ ከቻሉ ግብይቱ ሲፈጸም እሴቶቹ ከሚጠበቀው ጋር መዛመዳቸውን ያረጋግጡ። ይህ ምሳሌ [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) ይጠቀማል።

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## ክስተቶች {#events}

ሜታዳታ ሲቀየር የውሂብ ክስተቶች ይለቀቃሉ። አጠቃላይ የክስተት ጭነት `MetadataChanged<Id>` ነው -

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

ለውህደት አስፈላጊ ለሆነው የአካል አካል አይነት ወይም የነገር መታወቂያ ለሜታዳታ ክስተቶች ብቻ ለመመዝገብ [የውሂብ ክስተት ማጣሪያዎች](/am/blockchain/filters.md#data-event-filters)ን ይጠቀሙ።

## መጠይቆች {#queries}

ሜታዳታ ይመለሳል እንደ የተጠየቀው እቃ አካል ለምሳሌ ይጠቀሙ [`FindAccountById`](/am/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/am/reference/queries.md#domains-and-peers), ወይም [`FindAssetDefinitionById`](/am/reference/queries.md#assets-nfts-and-rwas). ጥቅም [`FindNfts`](/am/reference/queries.md#assets-nfts-and-rwas) ወይም [`FindNftsByAccountId`](/am/reference/queries.md#assets-nfts-and-rwas) ለ NFTs, እና [`FindRwas`](/am/reference/queries.md#assets-nfts-and-rwas) ለ RWA ብዙ። ከዚያ የእቃውን ሜታዳታ መስክ ያንብቡ። NFT የጥያቄ ምላሾች ያጋልጣሉ NFT `content` ካርታው እንደ መዝገብ ሜታዳታ።

የሜታዳታ ቁልፎች የብሎክቼይን መዝገብ ሁኔታ አካል ናቸው፣ ስለዚህ የተረጋጉ ያቆዩዋቸው እና የ JSON እሴት ያንን ስሪት በግልፅ ሊሸከም በሚችልበት ጊዜ መተግበሪያ-ተኮር የስሪት ለውጦችን ወደ ቁልፍ ስም ከመቀየርን ያስወግዱ።
