---
translation_locale: ba
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Метамәғлүмәттәр {#metadata}

Метамәғлүмәттәр - буклет объекттарына беркетелгән тикшерелгән асҡыс-ҡиммәт картаһы. асҡыстар `Name` ҡиммәттәр, ә ҡиммәттәр JSON (`Json`) файҙалы йөкләмәләр.

Артабанғы объекттар метамәғлүмәттәрҙе йөрөтә ала:

- домендар
- иҫәптәр
- активтар
- активтар билдәләмәләре
- NFTs
- RWAs
- триггерҙар
- операциялар

Реестр хәленә ҡараған бәләкәй тасуирлау йәки индексация ҡырҙары өсөн metadata ҡулланығыҙ. Ҙур payload-тарҙы WSV-нан ситтә һаҡлағыҙ һәм уларға digest, URI йәки SoraFS path аша һылтанығыҙ.

Метамәғлүмәттәрҙе, активтарҙы NFTs, RWAs йәки сылбырҙан тыш һаҡлауҙы һайлау буйынса күрһәтмәләр өсөн [Метамәғлилдәр һәм иҫәп яҙмаларын һаҡлау һайлауҙар](/ba/guide/configure/metadata-and-store-assets.md) ҡарағыҙ.

## Taira менән һынап ҡарағыҙ. {#try-it-on-taira}

Метамәғлүмәттәр нормаль ресурс уҡыу аша күренә. Был команда Taira актив билдәләмәләрен исемлек итә, уларҙа әлеге ваҡытта метамәғлүмәт бар:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Домендар һәм иҫәп яҙмалары өсөн шул уҡ схеманы ҡулланығыҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Буш output-ты ғәмәлдәге result тип ҡабул итегеҙ. Был Taira objects-тың ағымдағы битендә metadata юҡлығын аңлата, endpoint уңышһыҙ булды тигәнде түгел.

## Метамәғлүмәттәрҙе яңыртыу {#updating-metadata}

Iroha махсус инструкциялар менән алмаштырыла:

- [`SetKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) клавишаны ҡуйып йәки алмаштыра.
- [`RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) асҡыс алып ташлай.

Транзакцияны тапшырыусы орган актив үтәү ваҡытын раҫлаусы рөхсәткә эйә булырға тейеш. По умолчанию permission surface өсөн ҡара: [Рөхсәт биреү билдәләре](/ba/reference/permissions.md).

Аҡсаһы етерлек булған һынау иҫәп яҙмаһын һәм метамәғлүмәттәр өсөн яңы асҡыс ҡулланығыҙ. Яҙғанда элекке ҡиммәт яңыһына алмаштырыла. Уҡыу хоҡуғын метамәғлүмәттәрҙе үҙгәртеү рөхсәтенән айырым тикшерегеҙ. Һәр миҫалды айырым эшләтеп ебәрегеҙ һәм ҡул ҡуйыу асҡыстарын программа эшләгәндә генә тапшырығыҙ.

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

Теркәлгән ҡул ҡуйыусылар `FindAccountById` ярҙамында үҙ метамағлүмәттәрен уҡый ала. `CanReadAccountData` билдәле бер иҫәп яҙмаһының метамағлүмәттәрендәге бөтә асҡыстарҙы һәм ҡиммәттәрҙе уҡырға рөхсәт итә. `CanReadAllLedgerData` бөтә иҫәп яҙмаларын үҙ эсенә ала. Махсус башҡарыусы уҡыуҙы өҫтәмә рәүештә сикләй ала. Ғәҙәти башҡарыусы менән үҙ иҫәп яҙмағыҙҙан икенсеһенә яландарҙы күсереү өсөн ҡабул итеүсе иҫәп яҙмаһына `CanModifyAccountMetadata` рөхсәте кәрәк.

Rust телендәге был миҫалда ике ялан бер транзакцияла бер иҫәп яҙмаһынан икенсеһенә күсерелә. Алдан уҡыу айырым башҡарыла. Ҡабул итеүсе иҫәп яҙмаһындағы ҡиммәттәр үҙгәртелергә мөмкин. Бер үк ваҡытта бер нисә яҙыу башҡарылыуы мөмкин булһа, транзакция үтәлгәндә ҡиммәттәрҙе көтөлгән ҡиммәттәр менән сағыштырығыҙ. Был миҫалда [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) ҡулланыла.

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

## Ваҡиғалар {#events}

Мәғлүмәт ваҡиғалары метамәғлүмәттәр үҙгәргәндә ебәрелә. Дөйөм ваҡиға файҙалы йөкләмәһе `MetadataChanged<Id>`:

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

[мәғлүмәт ваҡиғалары фильтрҙарын](/ba/blockchain/filters.md#data-event-filters) ҡулланып, интеграция өсөн мөһим булған субъект тибы йәки объекты ID өсөн метамәғлүмәттәр ваҡиғаларына ғына яҙылыу.

## Һорауҙар {#queries}

Метамәғлүмәттәр һоралған объекттың бер өлөшө булараҡ кире ҡайтарыла. Мәҫәлән, [`FindAccountById`](/ba/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ba/reference/queries.md#domains-and-peers) йәки [`FindAssetDefinitionById`](/ba/reference/queries.md#assets-nfts-and-rwas) ҡулланығыҙ. [`FindNfts`](/ba/reference/queries.md#assets-nfts-and-rwas) йәки [`FindNftsByAccountId`](/ba/reference/queries.md#assets-nfts-and-rwas) NFTs, һәм [`FindRwas`](/ba/reference/queries.md#assets-nfts-and-rwas) RWA партиялары өсөн ҡулланығыҙ. Һуңынан объекттың метамәғлүмәт яланына уҡығыҙ. NFT һорауҙарға яуаптар NFT `content` картаһын яҙма метамәғлүмдәр булараҡ аса.

Метамәғлүмәт асҡыстары иҫәп-хисап хәленең бер өлөшө булып тора, шуға күрә уларҙы тотороҡло һаҡлағыҙ һәм JSON ҡиммәте был версияны асыҡтан-асыҡ алып бара алһа, ҡушымтаға ярашлы версияны кодлауҙан ситтә тороғоҙ.
