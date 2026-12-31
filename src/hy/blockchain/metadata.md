---
translation_locale: hy
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Մետատվյալներ {#metadata}

Մետատվյալները մատյանի օբյեկտներին կցված, ստուգվող բանալի-արժեք քարտեզ են։ Բանալիները `Name` արժեքներ են, իսկ արժեքները՝ JSON (`Json`) բովանդակություն։

Մետատվյալներ կարող են ունենալ հետևյալ օբյեկտները՝

- դոմենները
- հաշիվները
- ակտիվների մնացորդներ
- ակտիվների սահմանումները
- NFT
- RWA
- տրիգերները
- գործարքները

Մետատվյալներն օգտագործեք նկարագրական կամ ինդեքսավորման փոքր դաշտերի համար, որոնց տեղը մատյանի վիճակն է։ Մեծ բովանդակությունը պետք է պահել WSV-ից դուրս և հղվել դրան դայջեստով, URI-ով կամ SoraFS ուղիով։

Մետատվյալների, ակտիվների, NFT-ների, RWA-ների և արտաշղթայական պահոցի միջև ընտրություն կատարելու ցուցումները տե՛ս [Մետատվյալների և մատյանում պահպանման տարբերակներ](/hy/guide/configure/metadata-and-store-assets.md) էջում։

## Փորձարկում Taira-ում {#try-it-on-taira}

Մետատվյալները տեսանելի են ռեսուրսների սովորական ընթերցումներում։ Այս հրամանը ցուցադրում է Taira-ի ակտիվների այն սահմանումները, որոնք ներկայումս մետատվյալներ ունեն՝

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Նույն սխեման օգտագործեք դոմենների և հաշիվների համար՝

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Դատարկ արդյունքը համարեք վավեր։ Այն նշանակում է, որ Taira-ի օբյեկտների ընթացիկ էջը մետատվյալներ չի պարունակում, ոչ թե որ վերջնակետը ձախողվել է։

## Մետատվյալների թարմացում {#updating-metadata}

Մետատվյալները փոխվում են Iroha-ի հատուկ հրահանգներով՝

- [`SetKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue)-ն ավելացնում կամ փոխարինում է բանալին
- [`RemoveKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue)-ն հեռացնում է բանալին

Երկուսն էլ գործում են դոմենների, հաշիվների, ակտիվների սահմանումների, NFT-ների, RWA-ների և տրիգերների համար։ Ակտիվի մնացորդն ունի իր սեփական զույգը՝ `SetAssetKeyValue` և `RemoveAssetKeyValue`։ Գործարքի մետատվյալները ստորագրված գործարքի մաս են և հետագայում չեն կարող փոխվել։

Մետատվյալների արժեքները գործարքում լռելյայն կարող են ունենալ մինչև 8 ներդրված մակարդակ։ Սահմանաչափը սահմանում է շղթայում պահվող `max_metadata_depth` պարամետրը։ Հաշվի որոշ բանալիներ պահուստավորված են հենց մատյանի համար, օրինակ՝ այն բանալին, որը պահում է ակտիվների փոխանցման վերահսկման կարգավորումները, և դրանցում գրելու փորձը մերժվում է։

Գործարքն ուղարկող լիազորող հաշիվը պետք է ունենա այն թույլտվությունը, որը պահանջում է կատարման միջավայրի ակտիվ վավերացնողը։ Լռելյայն թույլտվությունների համար տե՛ս [Թույլտվության թոքեններ](/hy/reference/permissions.md)։

Օգտագործեք բավարար միջոցներով փորձնական հաշիվ և մետատվյալների նոր բանալի։ Գրելիս նոր արժեքը փոխարինում է հնին։ Ընթերցման իրավունքները ստուգեք մետատվյալների փոփոխման թույլտվությունից առանձին։ Յուրաքանչյուր օրինակ գործարկեք ինքնուրույն, իսկ ստորագրման բանալիները փոխանցեք միայն կատարման ժամանակ։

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

Գրանցված ստորագրողները կարող են կարդալ իրենց մետատվյալները `FindAccountById` հարցմամբ։ `CanReadAccountData` թույլտվությամբ կարելի է կարդալ մեկ կոնկրետ հաշվի մետատվյալների բոլոր բանալիներն ու արժեքները։ `CanReadAllLedgerData` թույլտվությունը տարածվում է բոլոր հաշիվների վրա։ Հատուկ կազմաձևված կատարողը կարող է լրացուցիչ սահմանափակել ընթերցումը։ Լռելյայն կատարողի դեպքում սեփական հաշվից այլ հաշիվ դաշտեր տեղափոխելու համար անհրաժեշտ է ստացող հաշվի `CanModifyAccountMetadata` թույլտվությունը։

Rust-ի այս օրինակում մեկ գործարքով երկու դաշտ է տեղափոխվում մի հաշվից մեկ այլ հաշիվ։ Նախորդ ընթերցումն առանձին գործողություն է։ Ստացող հաշվում եղած արժեքները կարող են փոխարինվել։ Եթե միաժամանակ գրելու հնարավորություն կա, կատարման ընթացքում ստուգեք, որ արժեքները համապատասխանեն սպասվածներին։ Այս օրինակում օգտագործվում է [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415)։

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

## Որ օբյեկտին է պատկանում դաշտը {#which-object-owns-a-field}

Մետատվյալների դաշտը պատկանում է մեկ օբյեկտի։ Օբյեկտն է որոշում, թե ով կարող է փոխել դաշտը, ով կարող է կարդալ այն և ինչ կլինի դրա հետ հետագայում՝

| Որտեղ դնել դաշտը | Ինչ է այն նկարագրում | Ով կարող է փոխել այն |
| --- | --- | --- |
| Հաշիվ | Մեկ հաճախորդ կամ մեկ համակարգ | Հաշիվն ինքը կամ դրա համար `CanModifyAccountMetadata` ունեցող հաշիվը |
| Ակտիվի սահմանում | Արժույթը կամ թոքենն ամբողջությամբ՝ այն ունեցող բոլոր հաշիվների համար | Սահմանման սեփականատերը կամ `CanModifyAssetDefinitionMetadata` ունեցող հաշիվը |
| Ակտիվի մնացորդ | Մեկ ակտիվի մնացորդը մեկ հաշվում | Մնացորդն ունեցող հաշիվը, սահմանման սեփականատերը կամ հաշիվ, որն ունի `CanModifyAssetMetadata` կամ `CanModifyAssetMetadataWithDefinition` |
| Դոմեն | Կազմակերպություն կամ անվանատարածք | Դոմենի սեփականատերը կամ `CanModifyDomainMetadata` ունեցող հաշիվը |
| NFT | Մեկ եզակի առարկա։ Երբ առարկան նոր սեփականատեր է ստանում, դաշտերը տեղափոխվում են դրա հետ | NFT-ի դոմենի սեփականատերը կամ `CanModifyNftMetadata` ունեցող հաշիվը։ Միայն NFT-ի սեփականատեր լինելը բավարար չէ այն փոխելու համար |
| Գործարք | Մեկ հարցում։ Հետագայում ոչ ոք չի կարող փոխել այն | Ստորագրողը՝ ստորագրելուց առաջ |

Օրինակ՝ հաճախորդի հավատարմության մակարդակի տեղը հաճախորդի հաշիվն է։ Ժամացույցի երաշխիքի տեղը ժամացույցի NFT-ն է, քանի որ այն պետք է գալու հաջորդ սեփականատիրոջը։

Բանալի-արժեք տվյալներ պահող ակտիվի տեսակ գոյություն չունի։ Եթե փնտրում եք մի քանի հաշվի համար ընդհանուր «պահոց», օգտագործեք դոմենի կամ NFT-ի մետատվյալները կամ [պայմանագրի](/hy/blockchain/smart-contracts.md) վիճակը։ Տե՛ս [Մետատվյալների և մատյանում պահպանման տարբերակներ](/hy/guide/configure/metadata-and-store-assets.md)։

## Մետատվյալների փոփոխում պայմանագրից {#change-metadata-from-a-contract}

Պայմանագիրը մետատվյալները փոխում է `ledger::account::set_metadata`-ով և `ledger::nft::set_metadata`-ով։ Այս պայմանագիրը պահում է հաճախորդների հավատարմության մակարդակը՝

<<< @/public/examples/contracts/labels.ko{kotodama}

Անհրաժեշտ է երկու թույլտվություն։ Եթե դրանցից որևէ մեկը բացակայում է, կանչը ձախողվում է, և ոչինչ չի փոխվում՝

- **Կանչողի համար։** Պայմանագրի սեփականատերը `Editor` թույլտվությունը տրամադրում է յուրաքանչյուր հաշվի, որը պետք է կարողանա փոխել մակարդակը։ Այս թույլտվությունն անհրաժեշտ է նաև սեփականատիրոջ սեփական հաշվին։
- **Պայմանագրի համար։** Պայմանագիրը գործում է իր սեփական հաշվով, ոչ թե կանչողի անունից։ Ուստի յուրաքանչյուր հաճախորդ պայմանագրի հաշվին տրամադրում է `CanModifyAccountMetadata` իր սեփական հաշվի համար։

Ընտրեք մեկ փոփոխության և բազմաթիվ փոփոխությունների միջև՝

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Հաշիվներ մեկ կանչում | 1 | Առավելագույնը 16 |
| Եթե մեկ հաշվի փոփոխությունը ձախողվի | Մյուս կանչերի վրա դա չի ազդում | Ոչ մի հաշիվ չի փոխվում |
| Գործարքներ և միջնորդավճարներ | Մեկական՝ յուրաքանչյուր հաշվի համար | Մեկը՝ ամբողջ ցուցակի համար, ավելի շատ գազով |
| Ինչի համար օգտագործել | Անկախ փոփոխություններ | Միմյանց հետ կապված փոփոխություններ |

Kotodama-ի ցուցակն ունի ֆիքսված առավելագույն երկարություն, որը չի կարող գերազանցել 64-ը։ Ավելի շատ հաշիվների համար ուղարկեք մի քանի կանչ և գրանցեք, թե որոնք են կատարված։

`json { level: level }`-ը ամբողջ թիվը պահում է որպես տասնորդական տող, օրինակ՝ `{"level":"2"}`։ `get_int`-ը կարդում է միայն այս ձևը։ Եթե կլիենտը գրի `2` JSON թիվը, պայմանագիրը կանգ կառնի ապակոդավորման սխալով։ Բոլոր կլիենտներում ամբողջ թվերը գրեք որպես տողեր։

## JSON մուտք CLI-ի համար {#json-input-for-the-cli}

`meta set`-ը արժեքը կարդում է ստանդարտ մուտքից և ընդունում այն միայն որպես կանոնիկ JSON՝

- օբյեկտի բանալիները դասավորված են այբբենական կարգով
- մասերի միջև բացատներ կամ տողադարձեր չկան
- արժեքից հետո տողադարձ չկա

Հակառակ դեպքում հրամանը կանգ է առնում `Json payload is valid but not in canonical lexical form` սխալով։ `echo`-ի փոխարեն օգտագործեք `printf`, քանի որ `echo`-ն ավելացնում է տողադարձ։ `jq -cSj .`-ը փոխակերպում է գոյություն ունեցող JSON ֆայլերի մեծ մասը՝

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Նույն կանոնը կիրառվում է թույլտվության `payload`-ի նկատմամբ։ Դրան շրջապատող JSON-ը կարող է ունենալ բացատներ և տողադարձեր։

## Իրադարձություններ {#events}

Մետատվյալների փոփոխության ժամանակ հրապարակվում են տվյալների իրադարձություններ։ Իրադարձության ընդհանուր բովանդակությունը `MetadataChanged<Id>`-ն է՝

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

Իրադարձությունը `MetadataInserted` է, երբ բանալի է ավելացվում կամ փոխարինվում, և `MetadataRemoved`, երբ այն ջնջվում է։

Օգտագործեք [տվյալների իրադարձությունների ֆիլտրերը](/hy/blockchain/filters.md#data-event-filters)՝ բաժանորդագրվելու միայն օբյեկտի այն տեսակի կամ այն ID-ի մետատվյալների իրադարձություններին, որոնք կարևոր են ինտեգրման համար։

## Հարցումներ {#queries}

Մետատվյալները վերադարձվում են որպես հարցված օբյեկտի մաս։ Օրինակ՝ օգտագործեք [`FindAccountById`](/hy/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/hy/reference/queries.md#domains-and-peers) կամ [`FindAssetDefinitionById`](/hy/reference/queries.md#assets-nfts-and-rwas)։ NFT-ների համար օգտագործեք [`FindNfts`](/hy/reference/queries.md#assets-nfts-and-rwas) կամ [`FindNftsByAccountId`](/hy/reference/queries.md#assets-nfts-and-rwas), իսկ RWA լոտերի համար՝ [`FindRwas`](/hy/reference/queries.md#assets-nfts-and-rwas)։ Ապա կարդացեք օբյեկտի մետատվյալների դաշտը։ NFT հարցումների պատասխաններում NFT-ի `content` քարտեզը ներկայացվում է որպես գրառման մետատվյալներ։

Մետատվյալների բանալիները մատյանի վիճակի մաս են, ուստի պահեք դրանք կայուն և հավելվածի տարբերակների հաճախակի փոփոխությունները մի կոդավորեք բանալու անվան մեջ, երբ JSON արժեքը կարող է այդ տարբերակը բացահայտ պարունակել։
