---
translation_locale: am
translation_source: /blockchain/metadata.md
translation_source_hash: b2097e4267384d969b1893f085a368535406e3a27318378cb58dafcfb5a77471
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ሜታዳታ {#metadata}

ሜታዳታ ከመዝገብ አካላት ጋር የሚያያዝ፣ ትክክለኛነቱ የሚፈተሽ የቁልፍና የእሴት ጥንዶች ስብስብ ነው። ቁልፎቹ የ`Name` እሴቶች፣ እሴቶቹ ደግሞ የJSON (`Json`) ይዘቶች ናቸው።

የሚከተሉት የመዝገብ አካላት ሜታዳታ ሊይዙ ይችላሉ፦

- ጎራዎች
- መለያዎች
- የንብረት ቀሪ ሒሳቦች
- የንብረት ዓይነት መግለጫዎች
- NFT
- RWA
- ቀስቅሴዎች
- ግብይቶች

በመዝገቡ ሁኔታ ውስጥ መካተት ለሚገባቸው አነስተኛ ገላጭ ወይም መረጃ ጠቋሚ መስኮች ሜታዳታ ይጠቀሙ። ትልልቅ ይዘቶችን ከWSV ውጭ ያስቀምጡና በሃሽ ውጤት፣ በURI ወይም በSoraFS ዱካ ይጠቅሷቸው።

ከሜታዳታ፣ ከንብረቶች፣ ከNFT፣ ከRWA ወይም ከሰንሰለቱ ውጭ ካለ ማከማቻ መካከል ለመምረጥ [ሜታዳታና በመዝገቡ ላይ የማከማቻ አማራጮች](/am/guide/configure/metadata-and-store-assets.md) ይመልከቱ።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

ሜታዳታ በመደበኛ የሀብት ንባብ ክዋኔዎች ይታያል። ይህ ትእዛዝ በአሁኑ ጊዜ ሜታዳታ ያላቸውን የTaira የንብረት ዓይነት መግለጫዎች ይዘረዝራል፦

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ለጎራዎችና ለመለያዎችም ይህንኑ አሠራር ይጠቀሙ፦

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ባዶ ውጤትም ትክክለኛ እንደሆነ ይቁጠሩት። ይህ ማለት በአሁኑ ገጽ ያሉት የTaira አካላት ሜታዳታ አልያዙም ማለት እንጂ የግንኙነት ነጥቡ አልሠራም ማለት አይደለም።

## ሜታዳታ ማዘመን {#updating-metadata}

ሜታዳታ የሚቀየረው በIroha ልዩ ትእዛዞች ነው፦

- [`SetKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ቁልፍ ያስገባል ወይም ይተካል
- [`RemoveKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ቁልፍ ያስወግዳል

ሁለቱም በጎራዎች፣ በመለያዎች፣ በንብረት ዓይነት መግለጫዎች፣ በNFT፣ በRWA እና በቀስቅሴዎች ላይ ይሠራሉ። የንብረት ቀሪ ሒሳብ የራሱ ጥንድ ትእዛዞች አሉት። እነሱም `SetAssetKeyValue` እና `RemoveAssetKeyValue` ናቸው። የግብይት ሜታዳታ የተፈረመው ግብይት አካል ስለሆነ በኋላ ሊቀየር አይችልም።

በነባሪ በአንድ ግብይት ውስጥ የሜታዳታ እሴቶችን አንዱን በሌላው ውስጥ እስከ 8 ደረጃ ጥልቀት ድረስ ማስገባት ይቻላል። ገደቡን የሚወስነው በሰንሰለቱ ላይ ያለው `max_metadata_depth` ግቤት ነው። እንደ ንብረት የማስተላለፍ ቁጥጥሮችን የሚያከማቸው ቁልፍ ያሉ አንዳንድ የመለያ ቁልፎች ለመዝገቡ ብቻ ስለተመደቡ በእነሱ ላይ የመጻፍ ጥያቄ ውድቅ ይሆናል።

ግብይቱን የሚያስገባው ኃላፊነት ያለበት መለያ በሥራ ላይ ያለው የራንታይም አረጋጋጭ የሚጠይቀው ፈቃድ ሊኖረው የግድ ነው። ነባሪዎቹን ፈቃዶች ለማወቅ [የፈቃድ ቶከኖች](/am/reference/permissions.md) ይመልከቱ።

በቂ ገንዘብ ያለውን የሙከራ መለያና አዲስ የሜታዳታ ቁልፍ ይጠቀሙ። ሲጽፉ አዲሱ እሴት ነባሩን ይተካል። የማንበብ መብትን ሜታዳታ ከመቀየር ፈቃድ ለይተው ያረጋግጡ። እያንዳንዱን ምሳሌ ለብቻው ያስኪዱ። የፊርማ ቁልፎችን ፕሮግራሙ በሚሠራበት ጊዜ ብቻ ያስተላልፉ።

```bash
printf '{"tier":2}' |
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

ይህ የRust ምሳሌ ሁለት መስኮችን በአንድ ግብይት ከአንድ መለያ ወደ ሌላ ያስተላልፋል። ቀደም ብሎ የሚደረገው ንባብ የተለየ ተግባር ነው። በመድረሻው ላይ ያሉ እሴቶች ሊተኩ ይችላሉ። ብዙ ተግባራት ውሂቡን በአንድ ጊዜ ሊቀይሩ ከቻሉ ግብይቱ ሲፈጸም እሴቶቹ ከሚጠበቀው ጋር መዛመዳቸውን ያረጋግጡ። ይህ ምሳሌ [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) ይጠቀማል።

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

## የJSON ግብዓት ለCLI {#json-input-for-the-cli}

`meta set` እሴቱን ከመደበኛው ግብዓት ያነባል። የሚቀበለውም በመደበኛው የJSON ቅርጽ ሲቀርብ ብቻ ነው፦

- የኦብጀክቱ ቁልፎች በፊደል ቅደም ተከተል ይቀመጣሉ
- በክፍሎቹ መካከል ክፍተት ወይም የመስመር መቀየሪያ አይኖርም
- ከእሴቱ በኋላ የመስመር መቀየሪያ አይኖርም

አለበለዚያ ትእዛዙ `Json payload is valid but not in canonical lexical form` ብሎ ይቆማል። `echo` የመስመር መቀየሪያ ስለሚጨምር በ`echo` ምትክ `printf`ን ይጠቀሙ። `jq -cSj .` አብዛኞቹን ነባር የJSON ፋይሎች ወደዚህ ቅርጽ ይቀይራል፦

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

ይኸው ደንብ በፈቃድ `payload` ላይም ይሠራል። በዙሪያው ያለው JSON ክፍተቶችና የመስመር መቀየሪያዎች ሊኖሩት ይችላሉ።

## ክስተቶች {#events}

ሜታዳታ ሲለወጥ የውሂብ ክስተቶች ይመነጫሉ። አጠቃላይ የክስተት ይዘቱ `MetadataChanged<Id>` ነው፦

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

ቁልፍ ሲጨመር ወይም ሲተካ ክስተቱ `MetadataInserted`፣ ሲሰረዝ ደግሞ `MetadataRemoved` ይሆናል።

ለውህደቱ አስፈላጊ የሆነውን የአካል ዓይነት ወይም የአካል ID የሚመለከቱ የሜታዳታ ክስተቶች ብቻ እንዲደርሱዎት [የውሂብ ክስተት ማጣሪያዎች](/am/blockchain/filters.md#data-event-filters) ተጠቅመው ይመዝገቡ።

## የንባብ ጥያቄዎች {#queries}

ሜታዳታ በንባብ ጥያቄው ከተጠየቀው የመዝገብ አካል ጋር ተካትቶ ይመለሳል። ለምሳሌ [`FindAccountById`](/am/reference/queries.md#accounts-and-permissions)፣ [`FindDomainById`](/am/reference/queries.md#domains-and-peers) ወይም [`FindAssetDefinitionById`](/am/reference/queries.md#assets-nfts-and-rwas) ይጠቀሙ። ለNFT [`FindNfts`](/am/reference/queries.md#assets-nfts-and-rwas) ወይም [`FindNftsByAccountId`](/am/reference/queries.md#assets-nfts-and-rwas)፣ ለRWA ጥቅሎች ደግሞ [`FindRwas`](/am/reference/queries.md#assets-nfts-and-rwas) ይጠቀሙ። ከዚያ የዚያን አካል የሜታዳታ መስክ ያንብቡ። የNFT የንባብ ጥያቄ ምላሾች የNFT `content` ካርታን እንደ ግቤቱ ሜታዳታ ያቀርባሉ።

የሜታዳታ ቁልፎች የመዝገቡ ሁኔታ አካል ስለሆኑ ቋሚ አድርገው ያቆዩዋቸው። ስሪቱን በJSON እሴት ውስጥ በግልጽ ማስቀመጥ ከተቻለ የመተግበሪያው ስሪት በተለወጠ ቁጥር የቁልፉን ስም አይቀይሩ።
