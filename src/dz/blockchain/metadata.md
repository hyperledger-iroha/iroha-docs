---
translation_locale: dz
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: gpt-6.3-astra+human-reviewed+claude-opus-5-6
---

# མེ་ཊ་ཌེ་ཊ {#metadata}

མེ་ཊ་ཌེ་ཊ་འདི་ རྩིས་དེབ་ཀྱི་དངོས་པོ་ཚུ་ལུ་སྦྲགས་ཡོད་པའི་ ཞིབ་དཔྱད་འབད་ཡོད་པའི་ལྡེ་མིག་དང་གནས་གོང་གི་སྦྲེལ་ཐོ་ཅིག་ཨིན། ལྡེ་མིག་ཚུ་ `Name` གི་གནས་གོང་ཨིནམ་དང་ དེ་ཚུ་དང་སྦྲེལ་མི་གནས་གོང་ཚུ་ JSON (`Json`) ནང་དོན་གནད་སྡུད་ཨིན།

འོག་གི་དངོས་པོ་ཚུ་ནང་མེ་ཊ་ཌེ་ཊ་བཞག་ཚུགས:

- མངའ་ཁོངས
- རྩིས་ཐོ
- རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས།
- རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན
- NFT
- RWA
- སྐུལ་རྟེན
- ཚོང་འབྲེལ

རྩིས་དེབ་ཀྱི་གནས་སྟངས་ནང་བཞག་དགོ་པའི་འགྲེལ་བཤད་ཡང་ན་ཟུར་ཐོའི་ས་སྒོ་ཆུང་ཀུ་ཚུ་ལུ་མེ་ཊ་ཌེ་ཊ་ལག་ལེན་འཐབ། ནང་དོན་གནད་སྡུད་སྦོམ་ཚུ་ WSV གི་ཕྱི་ཁར་གསོག་འཇོག་འབད་དེ་ བསྡུས་རྟགས་དང་ URI ཡང་ན་ SoraFS གི་ལམ་བརྒྱུད་དེ་གཞི་བསྟུན་འབད་དགོ།

མེ་ཊ་ཌེ་ཊ་དང་ རྒྱུ་དངོས་ NFT, RWA ཡང་ན་སྡེབ་ཐག་ཕྱིའི་གསོག་འཇོག་ལས་ག་འདི་གདམ་ཁ་རྐྱབ་ནི་ཨིན་ནའི་ལམ་སྟོན་ལུ་ [མེ་ཊ་ཌེ་ཊ་དང་རྩིས་དེབ་གསོག་འཇོག་གི་གདམ་ཁ](/dz/guide/configure/metadata-and-store-assets.md) ལུ་བལྟ།

## Taira གུ་ཚོད་བལྟ་ནི {#try-it-on-taira}

ཐོན་ཁུངས་སྤྱིར་བཏང་བཟུམ་སྦེ་ལྷགཔ་ད་མེ་ཊ་ཌེ་ཊ་མཐོང་ཚུགས། བརྡ་བཀོད་འདི་གིས་ད་ལྟོ་མེ་ཊ་ཌེ་ཊ་ཡོད་མི་ Taira གི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཚུ་གི་ཐོ་བཏོནམ་ཨིན:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

མངའ་ཁོངས་དང་རྩིས་ཐོ་ཚུ་ལུ་ཡང་ཐབས་ལམ་འདི་ར་ལག་ལེན་འཐབ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ཕྱིར་འདོན་སྟོངམ་འདི་གྲུབ་འབྲས་ཆ་གནས་ཅན་ཅིག་སྦེ་བརྩི། དེ་གི་གོ་དོན་འདི་ ད་ལྟོའི་ཤོག་ལེབ་ནང་གི་ Taira དངོས་པོ་ཚུ་ལུ་མེ་ཊ་ཌེ་ཊ་མེདཔ་ཨིན། མཐུད་ས་ལཱ་མ་འབདཝ་ཨིནམ་སྟོནམ་མེན།

## མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི {#updating-metadata}

མེ་ཊ་ཌེ་ཊ་འདི་ Iroha གི་དམིགས་བསལ་བཀོད་རྒྱ་ཚུ་གིས་སོརཝ་ཨིན:

- [`SetKeyValue`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) གིས་ལྡེ་མིག་ཅིག་བཙུགསཔ་ཡང་ན་ཚབ་བཙུགསཔ་ཨིན།
- [`RemoveKeyValue`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) གིས་ལྡེ་མིག་ཅིག་བཏོན་བཀོགཔ་ཨིན།

གཉིས་ཆ་ར་མངའ་ཁོངས་དང་རྩིས་ཐོ་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT དང་ RWA དེ་ལས་སྐུལ་རྟེན་ཚུ་གུ་ལག་ལེན་འཐབ་ཚུགས། རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་ལུ་རང་གི་ཆ་གཅིག་ `SetAssetKeyValue` དང་ `RemoveAssetKeyValue` ཡོད། ཚོང་འབྲེལ་གྱི་མེ་ཊ་ཌེ་ཊ་འདི་མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་གྱི་ཆ་ཤས་ཨིནམ་ལས་ཤུལ་ལས་སོར་མི་ཚུགས།

སྔོན་སྒྲིག་ལུ་ ཚོང་འབྲེལ་ཅིག་ནང་མེ་ཊ་ཌེ་ཊ་གི་གནས་གོང་ཚུ་གཅིག་གི་ནང་ན་གཅིག་སྦེ་རིམ་པ་ 8 ཚུན་བཙུགས་ཚུགས། ཚད་མཚམས་འདི་སྡེབ་ཐག་གུའི་ཚད་བཟུང་ `max_metadata_depth` གིས་བཟོཝ་ཨིན། རྒྱུ་དངོས་སྤོ་སོར་འབད་ནིའི་ཚད་འཛིན་ཚུ་གསོག་འཇོག་འབད་མི་བཟུམ་གྱི་རྩིས་ཐོའི་ལྡེ་མིག་ལ་ལུ་ཅིག་ རྩིས་དེབ་རང་གི་དོན་ལུ་ཟུར་བཞག་འབད་ཡོདཔ་ལས་ དེ་ཚུ་ལུ་འབྲི་ནི་ངོས་ལེན་མི་འབད།

ཚོང་འབྲེལ་ཕུལ་མི་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་ ད་ལྟོ་ལཱ་འབད་མི་གཡོག་བཀོལ་མ་ལག་གི་བདེན་དཔྱད་པ་གིས་དགོ་ཟེར་མི་གནང་བ་ཡོད་དགོ། སྔོན་སྒྲིག་གནང་བའི་ཁྱབ་ཁོངས་ཀྱི་དོན་ལུ་ [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md) ལུ་བལྟ།

དངུལ་ལངམ་སྦེ་བཙུགས་ཡོད་པའི་བརྟག་དཔྱད་རྩིས་ཁྲ་དང་གནས་སྡུད་ཀྱི་ཁ་གསལ་ལྡེ་མིག་གསརཔ་ཅིག་ལག་ལེན་འཐབ། བྲིསཔ་ད་གནས་གོང་རྙིངམ་གི་ཚབ་ལུ་གསརཔ་བཙུགཔ་ཨིན། ལྷག་ནིའི་ཐོབ་དབང་དང་གནས་སྡུད་ཀྱི་ཁ་གསལ་བསྒྱུར་ནིའི་གནང་བ་སོ་སོར་བལྟ། དཔེ་རེ་རེ་སོ་སོར་གཡོག་བཀོལ་ཏེ་མཚན་རྟགས་ཀྱི་ལྡེ་མིག་ཚུ་གཡོག་བཀོལ་བའི་སྐབས་རྐྱངམ་ཅིག་སྤྲོད།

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

ཐོ་བཀོད་འབད་ཡོད་པའི་མིང་རྟགས་བཀོད་མི་ཚུ་གིས་ `FindAccountById` ལག་ལེན་འཐབ་སྟེ་ རང་གི་གནས་སྡུད་སྐོར་གྱི་གནས་སྡུད་ལྷག་ཚུགས། `CanReadAccountData` གིས་ རྩིས་ཁྲ་ངེས་བདེན་གཅིག་གི་མེ་ཊ་གནས་སྡུད་ཀྱི་ལྡེ་མིག་དང་གནས་གོང་ཆ་མཉམ་ལྷག་ཆོག། `CanReadAllLedgerData` གིས་རྩིས་ཁྲ་ཆ་མཉམ་ཁྱབ་ཨིན། རང་སྒྲིག་ལག་ལེན་འཐབ་མི་གིས་ལྷག་ནི་ལུ་ཧེང་སྐལ་ཅིག་བཀག་ཆ་འབད་ཚུགས། སྔོན་སྒྲིག་ལག་ལེན་འཐབ་མི་དང་གཅིག་ཁར་ རང་གི་རྩིས་ཁྲ་ལས་གཞན་གྱི་རྩིས་ཁྲ་ལུ་ས་སྒོ་ཚུ་སྤོ་ནི་ལུ་ ལེན་མི་རྩིས་ཁྲ་དོན་ལུ་ `CanModifyAccountMetadata` གནང་བ་དགོ།

Rust གི་དཔེ་འདི་ནང་སྤྲོད་ལེན་གཅིག་གིས་རྩིས་ཁྲ་སོ་སོ་གཉིས་ཀྱི་བར་ན་ས་སྒོ་གཉིས་སྤོཝ་ཨིན། ཧེ་མ་ལྷག་མི་འདི་ལཱ་སོ་སོ་ཅིག་ཨིན། གཏང་སའི་གནས་གོང་ཚུ་གི་ཚབ་ལུ་གསརཔ་འབྲི་སྲིད། དུས་མཉམ་ལུ་འབྲི་སྲིད་པ་ཅིན་ལག་ལེན་འཐབ་ད་གནས་གོང་ཚུ་རེ་བ་བསྐྱེད་དོ་བཟུམ་ཨིན་ག་བལྟ། དཔེ་འདི་ནང་ [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) ལག་ལེན་འཐབ་ཨིན།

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

## ས་སྒོ་ཅིག་དངོས་པོ་ག་འདི་ལུ་གཏོགས་ག {#which-object-owns-a-field}

མེ་ཊ་ཌེ་ཊའི་ས་སྒོ་ཅིག་དངོས་པོ་གཅིག་ལུ་གཏོགསཔ་ཨིན། ས་སྒོ་དེ་ག་གིས་སོར་ཚུགས་ག་དང་ ག་གིས་ལྷག་ཚུགས་ག་ དེ་ལས་ཤུལ་ལས་དེ་ལུ་ག་ཅི་འབྱུང་ནི་ཨིན་ན་ དངོས་པོ་དེ་གིས་གཏན་འཁེལ་བཟོཝ་ཨིན:

| ས་སྒོ་བཞག་ས | ས་སྒོ་གིས་འགྲེལ་བཤད་རྐྱབ་མི | སོར་ཚུགས་མི |
| --- | --- | --- |
| རྩིས་ཐོ | ཚོང་མགྲོན་པ་གཅིག་ཡང་ན་རིམ་ལུགས་གཅིག | རྩིས་ཐོ་རང་ ཡང་ན་རྩིས་ཐོ་དེའི་དོན་ལུ་ `CanModifyAccountMetadata` འཆང་མི |
| རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན | འཆང་མི་ག་ར་གི་དོན་ལུ་ དངུལ་གྱི་རིགས་ཅིག་ཡང་ན་ཊོ་ཀེན་གྱི་རིགས་ཅིག་ཧྲིལ་བུ | ངེས་འཛིན་གྱི་ཇོ་བདག་ ཡང་ན་ `CanModifyAssetDefinitionMetadata` འཆང་མི |
| རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས | རྩིས་ཐོ་གཅིག་ནང་གི་རྒྱུ་དངོས་གཅིག་གི་ལྷག་ལུས | ལྷག་ལུས་འཆང་མི་རྩིས་ཐོ་ ཡང་ན་ ངེས་འཛིན་གྱི་ཇོ་བདག་ ཡང་ན་ `CanModifyAssetMetadata` ཡང་ན་ `CanModifyAssetMetadataWithDefinition` འཆང་མི |
| མངའ་ཁོངས | ལས་ཚོགས་ཅིག་ཡང་ན་མིང་གི་ས་ཁོངས་ཅིག | མངའ་ཁོངས་ཀྱི་ཇོ་བདག་ ཡང་ན་ `CanModifyDomainMetadata` འཆང་མི |
| NFT | གཅིག་རྐྱངམ་ཅིག་ཡོད་པའི་ཅ་ལ་ཅིག། ཅ་ལ་དེ་ཇོ་བདག་གསརཔ་ཅིག་ལུ་འགྱོཝ་ད་ ས་སྒོ་ཚུ་ཡང་དེ་དང་གཅིག་ཁར་འགྱོཝ་ཨིན། | NFT གི་མངའ་ཁོངས་ཀྱི་ཇོ་བདག་ ཡང་ན་ `CanModifyNftMetadata` འཆང་མི། NFT གི་ཇོ་བདག་རྐྱངམ་གཅིག་གིས་སོར་མི་ཚུགས། |
| ཚོང་འབྲེལ | ཞུ་བ་གཅིག། ཤུལ་ལས་ག་གིས་ཡང་སོར་མི་ཚུགས། | མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ མིང་རྟགས་བཀོད་མི |

དཔེར་ན་ ཚོང་མགྲོན་པའི་བློ་གཏད་རིམ་པ་འདི་ཚོང་མགྲོན་པའི་རྩིས་ཐོ་གུ་བཞག་དགོ། ཆུ་ཚོད་ཅིག་གི་འགན་ལེན་འདི་ ཤུལ་མའི་ཇོ་བདག་ལུ་དགོཔ་ལས་ ཆུ་ཚོད་དེའི་ NFT གུ་བཞག་དགོ།

ལྡེ་མིག་དང་གནས་གོང་ཟུང་གི་གནད་སྡུད་གསོག་འཇོག་འབད་མི་རྒྱུ་དངོས་རིགས་མེད། རྩིས་ཐོ་ལེ་ཤ་གིས་མཉམ་སྤྱོད་འབད་མི་ “གསོག་མཛོད” ཅིག་འཚོལ་བ་ཅིན་ མངའ་ཁོངས་ཡང་ན་ NFT གི་མེ་ཊ་ཌེ་ཊ་ ཡང་ན་ [གན་རྒྱ](/dz/blockchain/smart-contracts.md) ཅིག་གི་གནས་སྟངས་ལག་ལེན་འཐབ། [མེ་ཊ་ཌེ་ཊ་དང་རྩིས་དེབ་གསོག་འཇོག་གི་གདམ་ཁ](/dz/guide/configure/metadata-and-store-assets.md) ལུ་བལྟ།

## གན་རྒྱ་ཅིག་ལས་མེ་ཊ་ཌེ་ཊ་སོར་ནི {#change-metadata-from-a-contract}

གན་རྒྱ་ཅིག་གིས་ `ledger::account::set_metadata` དང་ `ledger::nft::set_metadata` ལག་ལེན་འཐབ་སྟེ་མེ་ཊ་ཌེ་ཊ་སོརཝ་ཨིན། གན་རྒྱ་འདི་གིས་ཚོང་མགྲོན་པ་ཚུ་གི་བློ་གཏད་རིམ་པ་གསོག་འཇོག་འབདཝ་ཨིན:

<<< @/public/examples/contracts/labels.ko{kotodama}

གནང་བ་གཉིས་དགོ། གཉིས་ལས་གཅིག་མེད་རུང་ འབོ་བ་འཐུས་ཤོར་འབྱུངམ་ཨིནམ་དང་ ག་ནི་ཡང་མི་འགྱུར:

- **འབོ་མིའི་དོན་ལུ།** གན་རྒྱའི་ཇོ་བདག་གིས་ རིམ་པ་སོར་ཆོག་མི་རྩིས་ཐོ་རེ་རེ་ལུ་ `Editor` སྤྲོདཔ་ཨིན། ཇོ་བདག་རང་གི་རྩིས་ཐོ་ལུ་ཡང་ གནང་བ་འདི་སྤྲོད་དགོ།
- **གན་རྒྱའི་དོན་ལུ།** གན་རྒྱ་ཅིག་གིས་ འབོ་མི་སྦེ་མེན་པར་ རང་གི་རྩིས་ཐོ་སྦེ་ལཱ་འབདཝ་ཨིན། དེ་འབདཝ་ལས་ ཚོང་མགྲོན་པ་རེ་རེ་གིས་ རང་སོའི་རྩིས་ཐོའི་དོན་ལུ་ `CanModifyAccountMetadata` འདི་གན་རྒྱའི་རྩིས་ཐོ་ལུ་སྤྲོདཔ་ཨིན།

བསྒྱུར་བཅོས་གཅིག་དང་ལེ་ཤ་གཉིས་ལས་གདམ་ཁ་རྐྱབ:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| འབོ་བ་ཐེངས་གཅིག་ནང་གི་རྩིས་ཐོ | 1 | 16 ཚུན |
| རྩིས་ཐོ་གཅིག་འཐུས་ཤོར་བྱུང་པ་ཅིན | འབོ་བ་གཞན་ཚུ་ལུ་གནོད་པ་མེད། | རྩིས་ཐོ་ག་ཡང་མི་འགྱུར། |
| ཚོང་འབྲེལ་དང་འཐུས | རྩིས་ཐོ་རེ་ལུ་རེ | ཐོ་ཡིག་ཧྲིལ་བུ་ལུ་གཅིག་ ཨིན་རུང་གེསི་མངམ་དགོ |
| ག་ཅི་གི་དོན་ལུ་ལག་ལེན་འཐབ་ནི | ཕན་ཚུན་འབྲེལ་བ་མེད་པའི་བསྒྱུར་བཅོས་ཚུ | གཅིག་ཁར་འབད་དགོ་པའི་བསྒྱུར་བཅོས་ཚུ |

Kotodama ཐོ་ཡིག་ཅིག་ལུ་གཏན་འཁེལ་གྱི་མཐོ་ཤོས་རིང་ཚད་ཡོད། ཆེ་ཤོས་འདི་ 64 ཨིན། རྩིས་ཐོ་དེ་ལས་མངམ་ཡོད་པ་ཅིན་ འབོ་བ་ལེ་ཤ་གཏང་སྟེ་ ག་འདི་ཚར་ཡོདཔ་ཨིན་ན་ཐོ་བཀོད་འབད།

`json { level: level }` གིས་ཧྲིལ་གྲངས་འདི་ `{"level":"2"}` བཟུམ་གྱི་བཅུ་ཚག་ཡིག་རྒྱུན་སྦེ་གསོག་འཇོག་འབདཝ་ཨིན། `get_int` གིས་རྣམ་པ་འདི་རྐྱངམ་ཅིག་ལྷགཔ་ཨིན། ཞབས་ཏོག་ལེན་མི་ཅིག་གིས་ JSON ཨང་གྲངས་ `2` འབྲི་བ་ཅིན་ གན་རྒྱ་འདི་ཌི་ཀོཌི་འཛོལ་བ་ (decode error) ཅིག་གིས་བཀགཔ་ཨིན། ཞབས་ཏོག་ལེན་མི་ག་ར་ནང་ཧྲིལ་གྲངས་ཚུ་ཡིག་རྒྱུན་སྦེ་འབྲི།

## CLI གི་དོན་ལུ་ JSON ནང་འཇུག {#json-input-for-the-cli}

`meta set` གིས་ཚད་ལྡན་ནང་འཇུག་ལས་གནས་གོང་ལྷགཔ་དང་ ཚད་ལྡན་ JSON སྦེ་ཡོདཔ་ད་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།

- དངོས་པོའི་ལྡེ་མིག་ཚུ་ཡིག་འབྲུའི་གོ་རིམ་བཞིན་དུ་སྒྲིག་དགོ།
- ཆ་ཤས་ཚུ་གི་བར་ན་བར་སྟོང་དང་གྲལ་ཐིག་བཅད་མཚམས་མི་འོང་།
- གནས་གོང་གི་ཤུལ་ལས་གྲལ་ཐིག་བཅད་མཚམས་མི་འོང་།

དེ་མེན་པ་ཅིན་བརྡ་བཀོད་འདི་ `Json payload is valid but not in canonical lexical form` ཟེར་སྟོན་ཏེ་མཚམས་འཇོག་འབདཝ་ཨིན། `echo` གིས་གྲལ་ཐིག་བཅད་མཚམས་ཁ་སྐོང་བཙུགསཔ་ལས་ `echo` གི་ཚབ་ལུ་ `printf` ལག་ལེན་འཐབ། `jq -cSj .` གིས་ད་ལྟོ་ཡོད་མི་ JSON ཡིག་སྣོད་མང་ཤོས་རང་གི་རྩ་སྒྲིག་སོར་བྱིནམ་ཨིན།

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

གནང་བ་ཅིག་གི་ `payload` ལུ་ཡང་ལམ་ལུགས་གཅིག་པ་འཇུགཔ་ཨིན། དེ་གི་མཐའ་འཁོར་ལུ་ཡོད་མི་ JSON ནང་བར་སྟོང་དང་གྲལ་ཐིག་བཅད་མཚམས་ཡོད་ཆོག།

## འབྱུང་རྐྱེན་ཚུ {#events}

མེ་ཊ་ཌེ་ཊ་ལུ་འགྱུར་བ་འགྱོཝ་ད་གནད་སྡུད་ཀྱི་འབྱུང་རྐྱེན་ཚུ་བཏོནམ་ཨིན། འབྱུང་རྐྱེན་སྤྱིར་བཏང་གི་ནང་དོན་གནད་སྡུད་འདི་ `MetadataChanged<Id>` ཨིན:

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

ལྡེ་མིག་ཅིག་ཁ་སྐོང་བཙུགསཔ་ད་ཡང་ན་ཚབ་བཙུགསཔ་ད་ འབྱུང་རྐྱེན་འདི་ `MetadataInserted` ཨིནམ་དང་ བཏོན་བཀོགཔ་ད་ `MetadataRemoved` ཨིན།

མཉམ་སྦྲེལ་འབདཝ་ད་ཁག་ཆེ་མི་དངོས་པོའི་རིགས་ཡང་ན་དངོས་པོའི་ ID དང་འབྲེལ་བའི་མེ་ཊ་ཌེ་ཊའི་འབྱུང་རྐྱེན་ཚུ་རྐྱངམ་ཅིག་ཐོབ་ནིའི་ཐོ་བཀོད་འབད་ནི་ལུ་ [གནད་སྡུད་འབྱུང་རྐྱེན་གྱི་ཚགས་མ](/dz/blockchain/filters.md#data-event-filters) ལག་ལེན་འཐབ།

## འདྲི་དཔྱད་ཚུ {#queries}

མེ་ཊ་ཌེ་ཊ་འདི་འདྲི་དཔྱད་འབད་མི་དངོས་པོའི་ཆ་ཤས་སྦེ་ལོག་ཐོབ་ཨིན། དཔེར་ན་ [`FindAccountById`](/dz/reference/queries.md#accounts-and-permissions) དང་ [`FindDomainById`](/dz/reference/queries.md#domains-and-peers) ཡང་ན་ [`FindAssetDefinitionById`](/dz/reference/queries.md#assets-nfts-and-rwas) ལག་ལེན་འཐབ། NFT ལུ་ [`FindNfts`](/dz/reference/queries.md#assets-nfts-and-rwas) ཡང་ན་ [`FindNftsByAccountId`](/dz/reference/queries.md#assets-nfts-and-rwas) དང་ RWA སྡེབ་ཚུ་ལུ་ [`FindRwas`](/dz/reference/queries.md#assets-nfts-and-rwas) ལག་ལེན་འཐབ། དེ་ལས་དངོས་པོ་དེའི་མེ་ཊ་ཌེ་ཊའི་ས་སྒོ་ལྷག། NFT འདྲི་དཔྱད་ཀྱི་ལན་གསལ་ནང་ NFT གི་ `content` སྦྲེལ་ཐོ་འདི་ཐོ་དེའི་མེ་ཊ་ཌེ་ཊ་སྦེ་སྟོནམ་ཨིན།

མེ་ཊ་ཌེ་ཊའི་ལྡེ་མིག་ཚུ་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ཀྱི་ཆ་ཤས་ཨིནམ་ལས་ དེ་ཚུ་བརྟན་ཏོག་ཏོ་སྦེ་བཞག། JSON གནས་གོང་ཅིག་ནང་ཐོན་རིམ་གསལ་ཏོག་ཏོ་སྦེ་བཀོད་ཚུགས་པ་ཅིན་ གློག་རིམ་སོ་སོའི་ཐོན་རིམ་འཕྲལ་འཕྲལ་ར་སོར་མི་དེ་ལྡེ་མིག་གི་མིང་ནང་ཀོཌི་འབད་མ་བཙུགས།
