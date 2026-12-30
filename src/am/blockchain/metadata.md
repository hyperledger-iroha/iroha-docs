---
translation_locale: am
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6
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

## መስኩ የየትኛው አካል ነው {#which-object-owns-a-field}

አንድ የሜታዳታ መስክ የአንድ የመዝገብ አካል ነው። መስኩን ማን መቀየር እንደሚችል፣ ማን ማንበብ እንደሚችልና በኋላ ምን እንደሚሆን የሚወስነው ያ አካል ነው፦

| መስኩን የሚያስቀምጡበት | መስኩ የሚገልጸው | መቀየር የሚችለው |
| --- | --- | --- |
| መለያ | አንድ ደንበኛ ወይም አንድ ሥርዓት | መለያው ራሱ፣ ወይም ለዚያ መለያ የ`CanModifyAccountMetadata` ፈቃድ ያለው |
| የንብረት ዓይነት መግለጫ | ለሁሉም ያዦች፣ አንድ ገንዘብ ወይም ቶከን በጠቅላላው | የመግለጫው ባለቤት፣ ወይም የ`CanModifyAssetDefinitionMetadata` ፈቃድ ያለው |
| የንብረት ቀሪ ሒሳብ | በአንድ መለያ ውስጥ ያለ የአንድ ንብረት ቀሪ ሒሳብ | ቀሪ ሒሳቡን የያዘው መለያ፣ የመግለጫው ባለቤት፣ ወይም የ`CanModifyAssetMetadata` ወይም የ`CanModifyAssetMetadataWithDefinition` ፈቃድ ያለው |
| ጎራ | አንድ ድርጅት ወይም የስም ክልል | የጎራው ባለቤት፣ ወይም የ`CanModifyDomainMetadata` ፈቃድ ያለው |
| NFT | አንድ ልዩ ዕቃ። ዕቃው አዲስ ባለቤት ሲያገኝ መስኮቹም አብረውት ይሄዳሉ | የNFT ጎራ ባለቤት፣ ወይም የ`CanModifyNftMetadata` ፈቃድ ያለው። የNFT ባለቤት መሆን ብቻውን ለመቀየር አያስችልም |
| ግብይት | አንድ ጥያቄ። በኋላ ማንም ሊቀይረው አይችልም | ፈራሚው፣ ከመፈረሙ በፊት |

ለምሳሌ የደንበኛ የታማኝነት ደረጃ የሚቀመጠው በደንበኛው መለያ ላይ ነው። የእጅ ሰዓት ዋስትና ደግሞ ቀጣዩ ባለቤት ስለሚያስፈልገው የሚቀመጠው በሰዓቱ NFT ላይ ነው።

የቁልፍና የእሴት ጥንዶችን የሚያከማች የንብረት ዓይነት የለም። በርካታ መለያዎች የሚጋሩት «ማከማቻ» ከፈለጉ የጎራን ወይም የNFT ሜታዳታን፣ ወይም የ[ውል](/am/blockchain/smart-contracts.md) ሁኔታን ይጠቀሙ። [ሜታዳታና በመዝገቡ ላይ የማከማቻ አማራጮች](/am/guide/configure/metadata-and-store-assets.md) ይመልከቱ።

## ሜታዳታን ከውል መቀየር {#change-metadata-from-a-contract}

ውል ሜታዳታን የሚቀይረው በ`ledger::account::set_metadata` እና በ`ledger::nft::set_metadata` ነው። ይህ ውል የደንበኞችን የታማኝነት ደረጃ ያከማቻል፦

<<< @/public/examples/contracts/labels.ko{kotodama}

ሁለት ፈቃዶች ያስፈልጋሉ። ከሁለቱ አንዱ ከሌለ ጥሪው አይሳካም፣ ምንም ነገርም አይቀየርም፦

- **ለጠሪው።** የውሉ ባለቤት ደረጃን መቀየር ለሚችል ለእያንዳንዱ መለያ `Editor`ን ይሰጣል። ለባለቤቱ ለራሱ መለያም ይህ ፈቃድ መሰጠት አለበት።
- **ለውሉ።** ውል የሚሠራው እንደ ጠሪው ሳይሆን እንደ ራሱ መለያ ነው። ስለዚህ እያንዳንዱ ደንበኛ ለራሱ መለያ የሚያገለግለውን `CanModifyAccountMetadata` ለውሉ መለያ ይሰጣል።

በአንድ ለውጥና በብዙ ለውጦች መካከል ይምረጡ፦

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| በአንድ ጥሪ ውስጥ ያሉ መለያዎች | 1 | እስከ 16 |
| አንድ መለያ ካልተሳካ | ሌሎቹ ጥሪዎች አይነኩም | ምንም መለያ አይቀየርም |
| ግብይቶችና ክፍያዎች | ለእያንዳንዱ መለያ አንድ | ለመላው ዝርዝር አንድ፣ ከተጨማሪ ጋዝ ጋር |
| የሚጠቀሙበት | እርስ በርስ ለማይዛመዱ ለውጦች | አብረው መፈጸም ላለባቸው ለውጦች |

የKotodama ዝርዝር የማይቀየር ከፍተኛ ርዝመት አለው። ትልቁ የሚፈቀደው 64 ነው። ከዚያ በላይ መለያዎች ካሉ በርካታ ጥሪዎችን ይላኩና የትኞቹ እንደተጠናቀቁ ይመዝግቡ።

`json { level: level }` ኢንቲጀርን እንደ `{"level":"2"}` ባለ የአስርዮሽ ሕብረቁምፊ ያከማቻል። `get_int` የሚያነበው ይህን ቅርጽ ብቻ ነው። ደንበኛ ፕሮግራም የJSON ቁጥር `2` ከጻፈ ውሉ በዲኮድ ስህተት (decode error) ይቆማል። በሁሉም ደንበኛ ፕሮግራሞች ውስጥ ኢንቲጀሮችን እንደ ሕብረቁምፊ ይጻፉ።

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
