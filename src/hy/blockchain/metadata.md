---
translation_locale: hy
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Մետադատա {#metadata}

Մետադատները հիմնաբառի օբյեկտներին միացված ստուգված առանցքային արժեքի քարտեզն են: Քայլերը `Name` արժեքներն են, իսկ արժեքները JSON (`Json`) օգտակար բեռներ:

Ստորեւ բերված օբյեկտները կարող են պարունակել մեթադատա:

- տիրույթներ
- հաշիվներ
- ակտիվներ
- ակտիվների սահմանումները
- NFTs
- RWAs
- գործարկիչներ
- գործարքներ

Օգտագործեք մետադատա փոքր նկարագրական կամ ինդեքսավորման դաշտերի համար, որոնք պատկանում են գլխավոր գրքի վիճակին: Մեծ օգտակար բեռները պետք է պահվեն WSV-ի սահմաններից դուրս եւ հղում կատարեն URI կամ SoraFS ուղով:

Մետատվյալների, ակտիվների, NFTs-ի, RWAs-ի կամ շղթայից դուրս պահեստավորման միջև ընտրություն կատարելու համար տե՛ս [Մետատվյալների և գրանցամատյանի պահեստավորման տարբերակներ](/hy/guide/configure/metadata-and-store-assets.md) բաժինը։

## Փորձեք այն Taira {#try-it-on-taira}

Metadata- ն տեսանելի է սովորական ռեսուրսային ընթերցումների միջոցով: Այս հրամանը ցուցակում է Taira ակտիվների սահմանումները, որոնք ներկայումս ունեն մետադատա:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Օգտագործեք նույն ձեւաչափը տիրույթների եւ հաշիվների համար.

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Բարոյական արդյունքի համար դատարկ արտադրանքը: Դա նշանակում է, որ Taira օբյեկտների ընթացիկ էջը չի պարունակում մեթադատա, ոչ թե այն, որ վերջային կետը ձախողվել է:

## Մետատվյալների թարմացում {#updating-metadata}

Metadata- ն փոխվում է Iroha հատուկ հրահանգներով.

- [`SetKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue) միացվում է կամ փոխարինում է բանալին
- [`RemoveKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue) հեռացնում է բանալին

Գործարքը ներկայացնող մարմինը պետք է ունենա ակտիվ վարկային ժամանակով հաստատողի պահանջած թույլտվությունը: Նախնական թույլտվության մակերեսի համար դիտեք [Թույլտվության տոքեր](/hy/reference/permissions.md).

Օգտագործեք բավարար միջոցներով փորձնական հաշիվ և մետատվյալների նոր բանալի։ Գրելիս նոր արժեքը փոխարինում է հնին։ Ընթերցման իրավունքները ստուգեք մետատվյալների փոփոխման թույլտվությունից առանձին։ Յուրաքանչյուր օրինակ գործարկեք ինքնուրույն, իսկ ստորագրման բանալիները փոխանցեք միայն կատարման ժամանակ։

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

Գրանցված ստորագրողները կարող են կարդալ իրենց մետատվյալները `FindAccountById` հարցմամբ։ `CanReadAccountData` թույլտվությամբ կարելի է կարդալ մեկ կոնկրետ հաշվի մետատվյալների բոլոր բանալիներն ու արժեքները։ `CanReadAllLedgerData` թույլտվությունը տարածվում է բոլոր հաշիվների վրա։ Հատուկ կազմաձևված կատարողը կարող է լրացուցիչ սահմանափակել ընթերցումը։ Լռելյայն կատարողի դեպքում սեփական հաշվից այլ հաշիվ դաշտեր տեղափոխելու համար անհրաժեշտ է ստացող հաշվի `CanModifyAccountMetadata` թույլտվությունը։

Rust-ի այս օրինակում մեկ գործարքով երկու դաշտ է տեղափոխվում մի հաշվից մեկ այլ հաշիվ։ Նախորդ ընթերցումն առանձին գործողություն է։ Ստացող հաշվում եղած արժեքները կարող են փոխարինվել։ Եթե միաժամանակ գրելու հնարավորություն կա, կատարման ընթացքում ստուգեք, որ արժեքները համապատասխանեն սպասվածներին։ Այս օրինակում օգտագործվում է [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453)։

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

## Միջոցառումներ {#events}

Տվյալների իրադարձությունները արտանետվում են, երբ մետադատները փոխվում են: Գնացական իրադարձության օգտակար բեռը `MetadataChanged<Id>`:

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

Օգտագործեք [ տվյալների իրադարձությունների ֆիլտրերը ](/hy/blockchain/filters.md#data-event-filters) միայն միավորման համար կարեւորող կազմակերպության տիպի կամ օբյեկտի ID մետադատային իրադարձությունների բաժանորդագրվելու համար:

## Հարցումներ {#queries}

Metadata- ն վերադարձվում է որպես հարցված օբյեկտի մաս: Օրինակ, օգտագործեք [`FindAccountById`](/hy/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/hy/reference/queries.md#domains-and-peers) կամ [`FindAssetDefinitionById`](/hy/reference/queries.md#assets-nfts-and-rwas): Օգտագործեք [`FindNfts`](/hy/reference/queries.md#assets-nfts-and-rwas) կամ [`FindNftsByAccountId`](/hy/reference/queries.md#assets-nfts-and-rwas) NFTs, եւ [`FindRwas`](/hy/reference/queries.md#assets-nfts-and-rwas) RWA խմբերի համար: Այնուհետեւ կարդացեք օբյեկտի մետադատա դաշտը: NFT հարցման պատասխանները բացահայտում են NFT `content` քարտեզը որպես ձայնագրական մետադատա:

Metadata բանալիները մաս են կազմում ledger- ի վիճակի, այնպես որ պահեք դրանք կայուն եւ խուսափեք կոդավորելուց հավելվածի հատուկ տարբերակը churn բանալին անվանումը, երբ JSON արժեքը կարող է ունենալ այդ տարբերակը բացարձակ:
