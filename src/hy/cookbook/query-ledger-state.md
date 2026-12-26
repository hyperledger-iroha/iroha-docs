---
translation_locale: hy
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Մատյանի վիճակի հարցում {#query-ledger-state}

## Արդյունք {#outcome}

Կարդացեք դոմենները, հաշիվները, ակտիվները, NFT-ները և գործարքները՝ ֆիլտրերով, տեսակավորմամբ, դաշտերի ընտրությամբ և էջավորմամբ։ Հարցումների նույն լեզուն կօգտագործեք HTTP-ով, CLI-ում և Rust-ում, իսկ առանձին գրառումները կկարդաք ստորագրված հարցումով։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, Node.js 24 և ընթացիկ `iroha` CLI։
- Միայն ընթերցման մուտք Taira։
- CLI-ի և Rust-ի օրինակների համար՝ կլիենտի կազմաձևում Taira-ի կամ գեներացված [տեղային ցանցի](/hy/get-started/launch-iroha.md) համար։
- Rust-ի օրինակի համար՝ նախագիծ, որն ամրակայված է Iroha-ի սկզբնական կոդի նույն վերանայմանը, ինչ թիրախային ցանցը։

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

### 2. Ֆիլտրում և խմբաքանակներ CLI-ով {#_2-filter-and-batch-with-the-cli}

CLI-ի `list` հրամանները նույն պարամետրերն ընդունում են որպես ընտրանքներ՝

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Ֆիլտրերն աջակցում են `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` և `is null` գործողություններին, որոնք համակցվում են `and`-ով, `or`-ով և `not`-ով։ Տողային արժեքները գրվում են կրկնակի չակերտներում։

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

### 5. Մեկ գրառման ընթերցում ստորագրված հարցումով {#_5-read-one-record-with-a-signed-query}

`account get`-ի և `ledger asset get`-ի նման հրամանները մեկ գրառման համար ուղարկում են ստորագրված հարցում։ `ledger query stdin`-ը ցանկացած աջակցվող հարցում ուղարկում է որպես JSON, օրինակ՝ ցանցի պարամետրերի հարցումը՝

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Ստորագրության շնորհիվ ցանցը կարող է վերադարձնել տվյալներ, որոնք կարդալու իրավունք ունի միայն ձեր հաշիվը։ Հարցումների տիպերի ցանկը տե՛ս [հարցումների տեղեկատուում](/hy/reference/queries.md)։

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
- `signed_query_shape_not_admitted`-ը նշանակում է, որ ստորագրված հարցումը ցանկ է պահանջել։ Դրա փոխարեն օգտագործեք հավաքածուի հրաման։ Ստորագրված հարցումներն ընդունում են մեկ գրառման տիպեր և ID-ների մի քանի ամբողջական ցանկ։
- `query_scan_limit_exceeded`-ը նշանակում է, որ հարցումը չափազանց շատ տողեր է կարդում։ Ավելացրեք `id` ֆիլտր կամ հեռացրեք `include_total`-ը։
- Հանրային հանգույցը չստորագրված հարցմանը վերադարձնում է միայն հանրային տվյալներ։ Տողի բացակայության պատճառը կարող է լինել տեսանելիության կանոնը, ոչ թե օբյեկտի բացակայությունը։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Հավաքածուների հարցումների մասնագիրը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Ստորագրված հարցման JSON-ը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Հավաքածուի հարցման Rust օրինակը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Հարցումներ](/hy/blockchain/queries.md)
- [Հարցումների տեղեկատու](/hy/reference/queries.md)
- [JavaScript և TypeScript](/hy/guide/tutorials/javascript.md)
