---
translation_locale: hy
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Մատյանի վիճակի հարցում {#query-ledger-state}

## Արդյունք {#outcome}

Կարդացեք դոմենները, հաշիվները, ակտիվները, NFT-ները և գործարքները՝ ֆիլտրերով, տեսակավորմամբ, դաշտերի ընտրությամբ և էջավորմամբ։ Հարցումների նույն լեզուն կօգտագործեք HTTP-ով, CLI-ում և Rust-ում, իսկ առանձին գրառումները կկարդաք ստորագրված հարցումով։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, Node.js 24 և ընթացիկ `iroha` CLI։
- Միայն ընթերցման մուտք Taira։
- CLI-ի և Rust-ի օրինակների համար՝ կլիենտի կազմաձևում Taira-ի կամ գեներացված [տեղային ցանցի](/hy/get-started/launch-iroha.md) համար։
- Rust-ի օրինակի համար՝ նախագիծ, որն ամրակայված է Iroha-ի սկզբնական կոդի նույն վերանայմանը, ինչ թիրախային ցանցը։
- SDK-ի օրինակների համար՝ `@iroha/iroha-js` կամ `iroha_python` նույն ռևիզիայից։

## Քայլեր {#steps}

### 1. Taira-ի հանրային ռեսուրսի էջավորված ընթերցում {#_1-page-through-a-public-taira-resource}

Բոլոր հավաքածուներն ընդունում են նույն կառավարման պարամետրերը՝

| Պարամետր | Օրինակ | Նշանակություն |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | տողերը, որոնք պետք է պահել. գրվում է ինչպես SQL-ի `WHERE` պայմանը |
| `sort` | `-quantity,id` | տեսակավորման բանալիներ. `-` նշանակում է նվազման կարգով |
| `select` | `id,name` | վերադարձվող դաշտերը |
| `limit` | `50` | տողերի քանակը մեկ էջում. լռելյայն արժեքը 100 է, և հանգույցները լռելյայն թույլ են տալիս մինչև 500 |
| `cursor` | նախորդ `next_cursor`-ը | շարունակել տվյալ էջից հետո |
| `include_total` | `true` | վերադարձնել նաև համապատասխանող տողերի ճշգրիտ քանակը |

Էջը պարունակում է `items` և `next_cursor`։ Էջերը կարդացեք, մինչև `next_cursor`-ը դառնա `null`։ Էջը կարող է լինել կարճ կամ նույնիսկ դատարկ և այնուամենայնիվ ունենալ կուրսոր։

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

Ընդհանուր քանակը հաշվելու համար պահանջվում է ամբողջական դիտանցում, ուստի խնդրեք այն միայն այն դեպքում, երբ ցուցադրում եք։

Երկար ֆիլտրերն ավելի հարմար է տեղադրել `POST` մարմնում։ `POST`-ը կարող է նաև խմբավորել տողերը և հաշվել յուրաքանչյուր խմբի ընդհանուր արժեքները։ Այս օրինակը հաշվում է յուրաքանչյուր սեփականատիրոջ դոմենները՝

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

Ֆունկցիաներն են՝ `count`, `sum`, `min`, `max`, `avg` և `distinct_count`։ Ագրեգատն ընդունում է առավելագույնը 8 `group_by` դաշտ և 16 չափանիշ։ Ագրեգատները և `include_total`-ը սկանավորում են համընկնումների ամբողջ բազմությունը, ուստի պահանջեք դրանք միայն անհրաժեշտության դեպքում։ `total`-ը և `count`-ը ճշգրիտ են․ `avg`-ը կլորացվում է դեպի զրո՝ վեց տասնորդական նիշի կամ գումարի մասշտաբի ճշտությամբ, որն ավելի մեծ է։

`POST …/query`-ն ընդունում է կառավարման նույն պարամետրերը JSON օբյեկտի տեսքով։ Դրա `filter`-ը կարող է օգտագործել նաև JSON ձևը, որը կառուցում են ծրագրերը․ `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` կամ `is_null`) և `args` ունեցող հանգույցներ։ JSON ձևում տասնորդական թվերը ճշգրիտ տողային արժեքներ են, օրինակ՝ `"10.5"`։

### 2. Ֆիլտրում և խմբաքանակներ CLI-ով {#_2-filter-and-batch-with-the-cli}

CLI-ի `list` հրամանները նույն պարամետրերն ընդունում են որպես ընտրանքներ՝

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Համեմատման օպերատորներն են՝ `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` և `not in [...]`․ `exists(field)`, `field is null` և `field is not null` օպերատորները ստուգում են դաշտի առկայությունը։ Միավորեք դրանք `and`, `or`, `not` օպերատորներով և փակագծերով։ `metadata.<key>`-ը հասցեավորում է մետատվյալների մեկ գրառում․ ուղու այն հատվածը, որը նույնացուցիչ չէ, օրինակ՝ `display-name`, վերցրեք հետադարձ ապաթարցերի մեջ։ Տասնորդական թվերը ճշգրիտ են, ուստի `10.5`-ը և `"10.5"`-ը նույն լիտերալն են։ `!=`-ը և `not in`-ը համընկնում են նաև այն տողերի հետ, որոնցում դաշտը բացակայում է։

`--all`-ը հետևում է բոլոր կուրսորներին։ `-o jsonl`-ի հետ այն էջերի ստացմանը զուգընթաց յուրաքանչյուր տողում տպում է մեկ գրառում՝

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Ֆիլտրում ըստ մետատվյալների և դաշտերի ընտրություն {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>`-ը հղվում է մետատվյալների մեկ գրառման։ Կարող եք ֆիլտրել կամ տեսակավորել ըստ դրա կամ վերադարձնել այն։ Եթե բանալին պարզ նույնացուցիչ չէ, այն վերցրեք հակառակ ապաթարցերի մեջ՝

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

Հավաքածուի դասավորման բանալիներն ընդունում են հայտարարված դաշտերը և `metadata.<key>`; նվազման կարգի համար բանալուց առաջ դրեք `-`։ Բանալի չունեցող տողերն աճման կարգում դասավորվում են առաջինը, իսկ հավասար արժեքների դեպքում կարգը որոշում է տողի ինքնությունը, ուստի օգտագործեք բանալի, որը հետևողականորեն լրացված է ամբողջ հավաքածուում։

### 4. Էջավորում Rust-ով {#_4-page-from-rust}

Rust կլիենտը նույն հարցումը կառուցում է տիպավորված մասերից։ `list_page`-ը կարդում է մեկ էջ, իսկ `list`-ը վերադարձնում է իտերատոր, որն անհրաժեշտության դեպքում ստանում է հաջորդ էջերը՝

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

`next_cursor`-ը բանալիների հավաքածուի անթափանց դիրք է, որը կապված է իր հավաքածուին, ուղուն, ֆիլտրին, դասավորմանը և ագրեգատին։ Երբեք մի՛ վերլուծեք կամ մի՛ ստեղծեք այն ձեռքով և մի՛ օգտագործեք այն այլ ֆիլտրով կամ դասավորմամբ․ Torii-ն դա մերժում է `invalid_cursor`-ով։ `limit`-ը, `select`-ը և `include_total`-ը կարող են փոխվել էջերի միջև։ Էջերի միջև ավելացված կամ հեռացված տողերը երբեք չեն ստիպում հաջորդ էջին կրկնել կամ բաց թողնել չառնչվող տողեր։

### 5. Մեկ գրառման ընթերցում ստորագրված հարցումով {#_5-read-one-record-with-a-signed-query}

`account get`-ի և `ledger asset get`-ի նման հրամանները մեկ գրառման համար ուղարկում են ստորագրված հարցում։ `ledger query stdin`-ը ցանկացած աջակցվող հարցում ուղարկում է որպես JSON, օրինակ՝ ցանցի պարամետրերի հարցումը՝

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Ստորագրության շնորհիվ ցանցը կարող է վերադարձնել տվյալներ, որոնք կարդալու իրավունք ունի միայն ձեր հաշիվը։ Հարցումների տիպերի ցանկը տե՛ս [հարցումների տեղեկատուում](/hy/reference/queries.md)։

### 6. Էջ առ էջ անցեք գործարքների պատմության միջով {#_6-page-through-transaction-history}

Գործարքները (`POST /v1/transactions/query`), հաշվի գործարքները (`/v1/accounts/{account_id}/transactions`), հաշվի շարժերը (`/v1/accounts/{account_id}/history`), պայմանագրերի ակտիվությունը (`/v1/contracts/activity`) և պայմանագրերի իրադարձությունները (`/v1/contracts/events`) պատմության հավաքածուներ են։ Տողերը գալիս են նորագույնից սկսած, իսկ կուրսորը պահում է բլոկի կոորդինատները, ուստի էջավորման ընթացքում հաստատված գործարքները երբեք չեն տեղաշարժում հաջորդ էջերը։ Պատմության հավաքածուները մերժում են հատուկ դասավորումը, `include_total=true`-ը և ագրեգացումը։ Ֆիլտրի վերին մակարդակի `and`-ում `block_height`-ի ստորին սահմանը վաղաժամ ավարտում է սկանավորումը․

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Յուրաքանչյուր էջ ունի սկանավորման սահմանափակ բյուջե, ուստի ընտրողական ֆիլտրը կարող է վերադարձնել կարճ կամ դատարկ էջ `next_cursor`-ի հետ միասին․ շարունակեք հետևել դրան, մինչև այն դառնա `null`։ Եթե սկանավորումը սպառում է իր բյուջեն՝ նախքան անվտանգ շարունակություն տրամադրելը, հարցումը ձախողվում է `query_scan_limit_exceeded`-ով։

Գործարքների տողերը կրում են `block_height` և `block_index`։ Ցուցակային դաշտը համընկնում է, երբ դրա որևէ տարր է համընկնում, ուստի `asset_definition_ids = "<DEFINITION_ID>"`-ը պահում է այն գործարքները, որոնց բացահայտ հրահանգները, այդ թվում՝ բազմաստորագրային առաջարկի ներսում գտնվող հրահանգները, հղում են անում այդ սահմանմանը։ Պայմանագրային կանչերի ազդեցությունն ակտիվների վրա այս դաշտում բացակայում է։ Հաշվի շարժերն ավելացնում են `movement_index`, որպեսզի մեկ գործարքի մի քանի շարժեր էջավորվեն անկախ, և ֆիլտրման համար կրում են `asset_id` և `asset_definition_id`։ Պայմանագրերի իրադարձությունները դասավորված են ըստ `block_height`-ի, `output_index`-ի և `emission_index`-ի։

### 7. Կարդացեք Explorer-ի հոսքերը {#_7-read-explorer-feeds}

Explorer-ի հոսքերն օգտագործում են `GET /v1/explorer/{collection}` և `POST /v1/explorer/{collection}/query`՝ `filter`, `select`, `limit` և `cursor` պարամետրերով։ Հոսքերն են՝ `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` և `instructions/latest`։ Դրանք պահպանում են սերվերի ֆիքսված կարգը, մերժում են հատուկ դասավորումը, `include_total=true`-ը և ագրեգացումը, և լռելյայն վերադարձնում են 25 տող մեկ էջում՝ առավելագույնը 100, իսկ `blocks`-ի դեպքում՝ 1,000։ Ֆիլտրված էջը կարող է դատարկ լինել շարունակությամբ, և կուրսորը կապում է ամբողջական ֆիլտրը և կանչողի տեսանելիությունը։

Անդամակցության սելեկտորները, օրինակ՝ հաշիվների `domain`-ը, միայն ֆիլտրման համար են և ընդունում են մեկ տողային հավասարություն արտաքին կոնյունկցիայում․

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Վերջնակետերի տեղեկատուն](/hy/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) թվարկում է յուրաքանչյուր հոսքի անդամակցության սելեկտորները։

### 8. Կարդացեք թույլտվությունները, բաժանորդագրությունները և մանիֆեստները SDK-ից {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Գործող թույլտվությունների տողերը պարունակում են `name` և `payload`, այդ թվում՝ դերերից ժառանգված շնորհումները։ Բաժանորդագրության պլանները պարունակում են `id`, `provider`, `billing` և `pricing`․ բաժանորդագրությունները հարթ տողեր են՝ `id`, `owned_by`, փոքրատառ `status`, վիճակի դաշտեր, `invoice` և `plan`։ UAID մանիֆեստի գրառումները գտնվում են `items`-ում՝ սահմանափակված ուղու UAID-ով։ JavaScript, Python, Swift, Kotlin և C# SDKs-ը հավաքածուների համար տրամադրում են հարցման կառավարման նույն պարամետրերը, էջը և կուրսորային իտերատորը։

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

## Ստուգում {#verify}

Դոմենի ճշգրիտ ֆիլտրը պետք է վերադարձնի միայն `universal.universal`։ Ստուգեք արդյունքը և մի բավարարվեք CLI-ի հաջող ավարտով՝

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Հավելվածի էջավորված հարցումների համար ստուգեք նաև, որ ID-ները տարբեր էջերում չեն կրկնվում և որ ձեր կոդը կանգ է առնում, երբ `next_cursor`-ը `null` է։

## Խնդիրների լուծում {#troubleshooting}

- `400 invalid_query`-ն թվարկում է պարամետրերի ընդունելի անունները։ Յուրաքանչյուր պարամետր կարող է հանդիպել միայն մեկ անգամ։
- `400 invalid_filter`-ը նշում է շարահյուսական սխալի սյունակը կամ, անհայտ դաշտի դեպքում, դաշտի ամենամոտ անունը։ Հրամանային թաղանթում ամբողջ ֆիլտրը վերցրեք միակի չակերտների մեջ։
- `400 invalid_cursor`-ը նշանակում է, որ ֆիլտրը, տեսակավորումը կամ ուղին փոխվել է էջերի միջև։ Նորից սկսեք առաջին էջից։ `limit`-ը և `select`-ը կարող են փոխվել։
- `--filter`-ը և HTTP `filter` պարամետրն ընդունում են Torii-ի տեքստային քերականությունը, օրինակ՝ `id = "universal.universal"` կամ `exists(metadata.tier)`։ JSON պրեդիկատի օբյեկտը ֆիլտրի տեքստ չէ և ձախողվում է որպես անվավեր `filter`․ JSON ձևն ընդունում է միայն `POST …/query`-ի մարմինը։
- `signed_query_shape_not_admitted`-ը նշանակում է, որ ստորագրված հարցումը ցանկ է պահանջել։ Դրա փոխարեն օգտագործեք հավաքածուի հրաման։ Ստորագրված հարցումներն ընդունում են մեկ գրառման տիպեր և ID-ների մի քանի ամբողջական ցանկ։
- `query_scan_limit_exceeded`-ը ներառում է տողերի, խմբերի և տարբեր արժեքների սահմանաչափերը, ինչպես նաև պատմության սկանավորումները, որոնք չեն կարող անվտանգ շարունակություն տալ։ Նեղացրեք ֆիլտրը, օրինակ՝ պատմության հավաքածուներում `block_height`-ի սահմաններով։ `query_capacity_exceeded`-ը կարող է նշանակել, որ ընթերցումը գերազանցել է իրեն թույլատրված բայթային բյուջեն․ օգտագործեք ավելի փոքր էջ կամ ավելի ընտրողական հարցում։
- Տողերը կարող են նոր դաշտեր ստանալ․ անտեսեք այն դաշտերը, որոնք ձեր հաճախորդը չգիտի։
- Հանրային հանգույցը չստորագրված հարցմանը վերադարձնում է միայն հանրային տվյալներ։ Տողի բացակայության պատճառը կարող է լինել տեսանելիության կանոնը, ոչ թե օբյեկտի բացակայությունը։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Հավաքածուների հարցումների մասնագիրը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Ստորագրված հարցման JSON-ը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Ընդհանուր հարցումների լեզուն ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [CLI-ի հավաքածուների դրոշակները ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Rust-ի հավաքածուների ընթերցումները և կուրսորի իտերատորը ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Հավաքածուի հարցման Rust օրինակը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Հարցումներ](/hy/blockchain/queries.md)
- [Հարցումների տեղեկատու](/hy/reference/queries.md)
- [Torii-ի հավաքածուների վերջնակետերը](/hy/reference/torii-endpoints.md#collection-queries)
- [Հոսքային իրադարձություններ](/hy/cookbook/stream-events.md)
- [JavaScript և TypeScript](/hy/guide/tutorials/javascript.md)
