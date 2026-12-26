---
translation_locale: dz
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# རྩིས་དེབ་ཀྱི་གནས་སྟངས་འདྲི་དཔྱད་འབད་ནི {#query-ledger-state}

## གྲུབ་འབྲས {#outcome}

ཚགས་མ་རྐྱབ་ནི་དང་ གོ་རིམ་སྒྲིག་ནི་ ས་སྒོ་གདམ་ནི་དང་ཤོག་ལེབ་སྦེ་དབྱེ་ནི་ལག་ལེན་འཐབ་སྟེ་ མངའ་ཁོངས་དང་ རྩིས་ཐོ་ རྒྱུ་དངོས་ NFT དང་ཚོང་འབྲེལ་ཚུ་ལྷག། ཁྱོད་ཀྱིས་ HTTP ཐོག་ལས་དང་ CLI དང་ Rust ནང་འདྲི་དཔྱད་སྐད་ཡིག་གཅིག་ར་ལག་ལེན་འཐབ་ནི་དང་ མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཐོག་ལས་ཐོ་རེ་རེ་སྦེ་ལྷག་ནི་ཨིན།

## སྔོན་དགོས {#prerequisites}

- `curl`, `jq`, Node.js 24 དང་ད་ལྟོའི་ `iroha` CLI།
- Taira ལུ་ལྷག་ནི་རྐྱངམ་ཅིག་གི་འཛུལ་སྤྱོད།
- CLI དང་ Rust དཔེ་ཚུ་ལུ་ Taira ཡང་ན་བཟོ་ཡོད་མི་ [ས་གནས་ཡོངས་འབྲེལ](/dz/get-started/launch-iroha.md) གྱི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ཅིག།
- Rust གི་དཔེ་ལུ་ དམིགས་གཏད་ཡོངས་འབྲེལ་དང་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་ཐོན་རིམ་ཅོག་འཐདཔ་གུ་གཏན་འཁེལ་བཟོ་མི་ལས་འགུལ་ཅིག།

## རིམ་པ་ཚུ {#steps}

### 1. Taira གི་མི་མང་ཐོན་ཁུངས་ཅིག་ཤོག་ལེབ་རེ་སྦེ་ལྷག། {#_1-page-through-a-public-taira-resource}

བསྡུ་གསོག་ག་ར་གིས་ཚད་འཛིན་གཅིག་པ་ངོས་ལེན་འབདཝ་ཨིན།

| ཚད་འཛིན | དཔེ | གོ་དོན |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | བཞག་ནིའི་གྲལ་ཐིག་ཚུ་ SQL གི་ `WHERE` ཚིག་ཚན་བཟུམ་སྦེ་བྲིས་ཡོདཔ |
| `sort` | `-quantity,id` | གོ་རིམ་སྒྲིག་ནིའི་ལྡེ་མིག་ཚུ་ `-` གིས་མཐོ་ས་ལས་དམའ་ས་ལུ་མཚོནམ་ཨིན |
| `select` | `id,name` | སླར་ལོག་བྱིན་ནིའི་ས་སྒོ་ཚུ |
| `limit` | `50` | ཤོག་ལེབ་རེའི་གྲལ་ཐིག་གྲངས་ སྔོན་སྒྲིག་ 100 ཨིནམ་དང་མཐུད་མཚམས་ཚུ་གིས་སྔོན་སྒྲིག་ལུ་ 500 ཚུན་བཅུགཔ་ཨིན |
| `cursor` | ཧེ་མའི་ `next_cursor` | ཤོག་ལེབ་ཅིག་གི་ཤུལ་ལས་འཕྲོ་མཐུད་ནི |
| `include_total` | `true` | མཐུན་མི་གྲལ་ཐིག་གི་གྱངས་ཁ་ཏག་ཏག་ཡང་སླར་ལོག་བྱིན་ནི |

ཤོག་ལེབ་ཅིག་ནང་ `items` དང་ `next_cursor` ཡོད། `next_cursor` དེ་ `null` མ་འགྱོ་ཚུན་ཤོག་ལེབ་ཚུ་ལྷག། ཤོག་ལེབ་ཐུང་ཀུ་ཡང་ན་སྟོངམ་ཨིན་རུང་འོད་རྟགས་འོང་སྲིད།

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

བསྡོམས་བཏོན་ནི་ལུ་ག་ར་ཞིབ་ལྟ་འབད་དགོཔ་ལས་ སྟོན་ནི་ཨིནམ་ད་རྐྱངམ་ཅིག་ཞུ།

ཚགས་མ་རིངམ་ཚུ་ `POST` ནང་དོན་ནང་བཙུགསཔ་ད་འཐུསཔ་ཨིན། `POST` གིས་གྲལ་ཐིག་ཚུ་སྡེ་ཚན་སྦེ་དབྱེ་སྟེ་སྡེ་ཚན་རེའི་བསྡོམས་ཡང་བཏོན་ཚུགས། འདི་གིས་ཇོ་བདག་རེ་རེའི་མངའ་ཁོངས་ཚུ་གྱངས་ཁ་རྐྱབ་ཨིན།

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

### 2. CLI གིས་ཚགས་མ་རྐྱབ་ནི་དང་སྡེ་ཚན་བཟོ་ནི {#_2-filter-and-batch-with-the-cli}

CLI གི་ `list` བརྡ་བཀོད་ཚུ་གིས་ཚད་འཛིན་དེ་ཚུ་ར་གདམ་ཁ་སྦེ་ལེནམ་ཨིན།

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

ཚགས་མ་ནང་ `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` དང་ `is null` ཚུ་ `and`, `or` དང་ `not` གིས་སྦྲེལ་ཏེ་ལག་ལེན་འཐབ་ཚུགས། ཡིག་རྒྱུན་ལུ་འདྲེན་རྟགས་གཉིས་ལྡན་ལག་ལེན་འཐབ་ཨིན།

`--all` གིས་འོད་རྟགས་རེ་རེ་དང་བསྟུན་ཏེ་འཕྲོ་མཐུདཔ་ཨིན། `-o jsonl` དང་གཅིག་ཁར་ཤོག་ལེབ་ཚུ་ལྷོདཔ་ཅིག་ཕྱིར་འདོན་གྱི་གྲལ་རེ་ལུ་གྲལ་ཐིག་རེ་བཏོནམ་ཨིན།

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. མེ་ཊ་ཌེ་ཊ་ལྟར་ཚགས་མ་རྐྱབ་སྟེ་ས་སྒོ་གདམ་ནི {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` གིས་མེ་ཊ་ཌེ་ཊ་ཐོ་བཀོད་གཅིག་ལུ་གཏདཔ་ཨིན། དེ་ལྟར་ཚགས་མ་རྐྱབ་ གོ་རིམ་སྒྲིག་ ཡང་ན་དེ་སླར་ལོག་བྱིན། ངོ་རྟགས་སྤྱིར་བཏང་མེན་མི་ལྡེ་མིག་དེ་རྒྱབ་འདྲེན་རྟགས་ནང་བཙུགས།

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Rust ནང་ལས་ཤོག་ལེབ་སྦེ་དབྱེ་ནི {#_4-page-from-rust}

Rust ཞབས་ཏོག་ལེན་མི་གིས་རིགས་ངེས་ཅན་གྱི་ཆ་ཤས་ཚུ་ལས་འདྲི་དཔྱད་དེ་ར་བཟོཝ་ཨིན། `list_page` གིས་ཤོག་ལེབ་གཅིག་ལྷགཔ་དང་ `list` གིས་དགོཔ་ད་ཤོག་ལེབ་ཤུལ་མམ་ཚུ་ལེན་མི་བསྐྱར་ཟློས་ཆས་ཅིག་སླར་ལོག་བྱིནམ་ཨིན།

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

### 5. མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཐོག་ལས་ཐོ་གཅིག་ལྷག་ནི {#_5-read-one-record-with-a-signed-query}

`account get` དང་ `ledger asset get` བཟུམ་གྱི་བརྡ་བཀོད་ཚུ་གིས་ཐོ་གཅིག་ལུ་མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་གཏངམ་ཨིན། `ledger query stdin` གིས་ཡོངས་འབྲེལ་གྱི་ཚད་བཟུང་བཟུམ་གྱི་རྒྱབ་སྐྱོར་ཡོད་པའི་འདྲི་དཔྱད་ག་འདི་ཡང་ JSON སྦེ་གཏངམ་ཨིན།

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

མིང་རྟགས་ཀྱིས་ཡོངས་འབྲེལ་ལུ་ཁྱོད་ཀྱི་རྩིས་ཐོ་གིས་རྐྱངམ་ཅིག་ལྷག་ཆོག་མི་གནད་སྡུད་སླར་ལོག་བྱིན་བཅུགཔ་ཨིན། [འདྲི་དཔྱད་གཞི་བསྟུན](/dz/reference/queries.md) ནང་འདྲི་དཔྱད་རིགས་ཚུ་གི་ཐོ་ཡོད།

## བདེན་དཔྱད་འབད་ནི {#verify}

མངའ་ཁོངས་ཏག་ཏག་ཚགས་མ་རྐྱབ་ད་ `universal.universal` རྐྱངམ་ཅིག་ལོག་ཐོབ་དགོ། CLI མཐར་འཁྱོལ་ཏེ་ཕྱིར་འཐོན་མི་རྐྱངམ་ཅིག་ལུ་མ་བརྟེན་པར་གྲུབ་འབྲས་ཞིབ་དཔྱད་འབད།

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

ཤོག་ལེབ་སྦེ་དབྱེ་མི་གློག་རིམ་གྱི་འདྲི་དཔྱད་ཚུ་ལུ་ ཤོག་ལེབ་སོ་སོ་ནང་ ID ལོག་ཅི་ལོག་ཅི་མི་འོངམ་དང་ `next_cursor` དེ་ `null` འགྱོཝ་ད་ཁྱོད་ཀྱི་ཀོཌི་བཀགཔ་ཨིནམ་ཡང་བརྟག་དཔྱད་འབད།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `400 invalid_query` གིས་ངོས་ལེན་འབད་མི་ཚད་བཟུང་གི་མིང་ཚུ་སྟོནམ་ཨིན། ཚད་འཛིན་རེ་ཐེངས་གཅིག་རྐྱངམ་ཅིག་བཙུགས་ཆོག།
- `400 invalid_filter` གིས་ཚིག་སྦྱོར་འཛོལ་བ་འཐོན་སའི་ཀེར་ཐིག་ཡང་ན་ ས་སྒོ་ངོ་མ་ཤེས་པ་ཅིན་ཆ་འདྲ་ཤོས་ཀྱི་ས་སྒོའི་མིང་སྟོནམ་ཨིན། ཤེལ་ནང་ཚགས་མ་ཧྲིལ་བུམ་འདྲེན་རྟགས་རྐྱང་པའི་ནང་བཙུགས།
- `400 invalid_cursor` ཟེར་མི་འདི་ཤོག་ལེབ་ཀྱི་བར་ན་ཚགས་མ་དང་གོ་རིམ་ཡང་ན་འགྲུལ་ལམ་བསྒྱུར་ཡོདཔ་ཨིན། ཤོག་ལེབ་དང་པ་ལས་ལོག་འགོ་བཙུགས། `limit` དང་ `select` བསྒྱུར་ཆོག།
- `signed_query_shape_not_admitted` ཟེར་མི་འདི་མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཀྱིས་ཐོ་ཡིག་ཅིག་ཞུ་ཡོདཔ་ཨིན། དེ་གི་ཚབ་ལུ་བསྡུ་གསོག་བརྡ་བཀོད་ཅིག་ལག་ལེན་འཐབ། མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཀྱིས་ཐོ་རྐྱང་པའི་རིགས་དང་ ID ཐོ་ཡིག་ཆ་ཚང་དག་པ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།
- `query_scan_limit_exceeded` ཟེར་མི་འདི་འདྲི་དཔྱད་ཀྱིས་གྲལ་ཐིག་མང་དྲགས་སྦེ་ལྷགཔ་ཨིན། `id` ཚགས་མ་ཁ་སྐོང་རྐྱབ་ཡང་ན་ `include_total` བཏོན།
- མི་མང་མཐུད་མཚམས་ཀྱིས་མིང་རྟགས་མ་བཀོད་པའི་ཞུ་བ་ལུ་མི་མང་གནད་སྡུད་རྐྱངམ་ཅིག་སླར་ལོག་བྱིནམ་ཨིན། གྲལ་ཐིག་ཅིག་མ་མཐོང་མི་དེ་དངོས་པོ་མེདཔ་ལས་མེན་པར་མཐོང་ཆོག་མི་ཆོག་གི་ལམ་ལུགས་ལས་བརྟེན་འོང་སྲིད།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་བསྡུ་གསོག་འདྲི་དཔྱད་ཀྱི་ཁྱད་ཚད](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Rust བསྡུ་གསོག་འདྲི་དཔྱད་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [འདྲི་དཔྱད་ཚུ](/dz/blockchain/queries.md)
- [འདྲི་དཔྱད་ཀྱི་གཞི་བསྟུན](/dz/reference/queries.md)
- [JavaScript དང་ TypeScript](/dz/guide/tutorials/javascript.md)
