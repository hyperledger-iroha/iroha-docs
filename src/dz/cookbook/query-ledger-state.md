---
translation_locale: dz
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+claude-opus-5-6+human-reviewed+claude-opus-5-5
---

# རྩིས་དེབ་ཀྱི་གནས་སྟངས་འདྲི་དཔྱད་འབད་ནི {#query-ledger-state}

## གྲུབ་འབྲས {#outcome}

ཚགས་མ་རྐྱབ་ནི་དང་ གོ་རིམ་སྒྲིག་ནི་ ས་སྒོ་གདམ་ནི་དང་ཤོག་ལེབ་སྦེ་དབྱེ་ནི་ལག་ལེན་འཐབ་སྟེ་ མངའ་ཁོངས་དང་ རྩིས་ཐོ་ རྒྱུ་དངོས་ NFT དང་ཚོང་འབྲེལ་ཚུ་ལྷག། ཁྱོད་ཀྱིས་ HTTP ཐོག་ལས་དང་ CLI དང་ Rust ནང་འདྲི་དཔྱད་སྐད་ཡིག་གཅིག་ར་ལག་ལེན་འཐབ་ནི་དང་ མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཐོག་ལས་ཐོ་རེ་རེ་སྦེ་ལྷག་ནི་ཨིན།

## སྔོན་དགོས {#prerequisites}

- `curl`, `jq`, Node.js 24 དང་ད་ལྟོའི་ `iroha` CLI།
- Taira ལུ་ལྷག་ནི་རྐྱངམ་ཅིག་གི་འཛུལ་སྤྱོད།
- CLI དང་ Rust དཔེ་ཚུ་ལུ་ Taira ཡང་ན་བཟོ་ཡོད་མི་ [ས་གནས་ཡོངས་འབྲེལ](/dz/get-started/launch-iroha.md) གྱི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ཅིག།
- Rust གི་དཔེ་ལུ་ དམིགས་གཏད་ཡོངས་འབྲེལ་དང་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་ཐོན་རིམ་ཅོག་འཐདཔ་གུ་གཏན་འཁེལ་བཟོ་མི་ལས་འགུལ་ཅིག།
- SDK དཔེ་ཚུ་གི་དོན་ལུ་ བསྐྱར་ཞིབ་ཐོན་རིམ་དེ་ལས་ `@iroha/iroha-js` ཡང་ན་ `iroha_python`།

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

ལས་འགན་ཚུ་ `count`, `sum`, `min`, `max`, `avg` དང་ `distinct_count` ཨིན། བསྡོམས་འབྲས་ཅིག་གིས་ `group_by` ས་སྒོ་ མང་མཐའ་ 8 དང་ ཚད་འཇལ་ 16 ལེནམ་ཨིན། བསྡོམས་འབྲས་ཚུ་དང་ `include_total` གིས་ མཐུན་སྒྲིག་ཚན་ཆ་ཚང་ ཞིབ་ལྟ་འབདཝ་ལས་ དགོ་པའི་སྐབས་རྐྱངམ་ཅིག་ ཞུ། `total` དང་ `count` ངེས་བདེན་ཨིན། `avg` གིས་ བཅུ་ཚག་གནས་ས་དྲུག་ ཡང་ན་ བསྡོམས་ཀྱི་ ཚད་གཞི་ གང་ཆེ་བ་ནང་ ཀླད་ཀོར་ཕྱོགས་ལུ་ ཉེ་བསྡོམས་འབདཝ་ཨིན།

`POST …/query` གིས་ ཚད་འཛིན་གཅིག་པ་ཚུ་ JSON དངོས་པོ་སྦེ་ ལེནམ་ཨིན། དེའི་ `filter` གིས་ ལས་རིམ་ཚུ་གིས་ བཟོ་མི་ JSON བཟོ་རྣམ་ཡང་ ལག་ལེན་འཐབ་ཚུགས། `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ཡང་ན་ `is_null`) དང་ `args` ཡོད་པའི་ ཡལ་གའི་ས་ཚིགས་ཚུ། JSON བཟོ་རྣམ་ནང་གི་ བཅུ་ཚག་ཨང་ཚུ་ `"10.5"` བཟུམ་གྱི་ ངེས་བདེན་ཡིག་རྒྱུན་ཚུ་ཨིན།

### 2. CLI གིས་ཚགས་མ་རྐྱབ་ནི་དང་སྡེ་ཚན་བཟོ་ནི {#_2-filter-and-batch-with-the-cli}

CLI གི་ `list` བརྡ་བཀོད་ཚུ་གིས་ཚད་འཛིན་དེ་ཚུ་ར་གདམ་ཁ་སྦེ་ལེནམ་ཨིན།

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

ག་བསྡུར་ཚུ་ `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` དང་ `not in [...]` ཨིན། `exists(field)`, `field is null` དང་ `field is not null` གིས་ཡོད་མེད་བརྟགཔ་ཨིན། དེ་ཚུ་ `and`, `or`, `not` དང་གུག་ཤད་ཀྱིས་མཉམ་སྡེབ་འབད། `metadata.<key>` གིས་མེ་ཊ་ཌེ་ཊའི་ཐོ་བཀོད་གཅིག་སྟོནམ་ཨིན། `display-name` བཟུམ་གྱི་ངོས་འཛིན་མིང་མེན་པའི་འགྲུལ་ལམ་ཆ་ཤས་འདི་རྒྱབ་ཕྱོགས་འཁྱོག་རྟགས་གཉིས་ཀྱི་བར་ན་བཙུགས། བཅུ་ཚག་ཨང་ཚུ་ངེས་ཏིག་ཨིནམ་ལས་ `10.5` དང་ `"10.5"` གཉིས་ཀྱིས་ཨང་གྲངས་ཀྱི་གནས་གོང་གཅིག་པ་སྟོནམ་ཨིན། `!=` དང་ `not in` ལུ་ས་སྒོ་དེ་མེད་པའི་གྲལ་རིམ་ཚུ་ཡང་མཐུནམ་ཨིན།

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

བསྡུ་ཚོགས་ཀྱི་ གོ་རིམ་ལྡེ་མིག་ཚུ་གིས་ གསལ་བསྒྲགས་འབད་ཡོད་པའི་ ས་སྒོ་ཚུ་དང་ `metadata.<key>` ངོས་ལེན་འབདཝ་ཨིན། མར་འབབ་གོ་རིམ་གྱི་དོན་ལུ་ ལྡེ་མིག་གི་ཧེ་མ་ `-` བཙུགས། ལྡེ་མིག་མེད་པའི་ གྲལ་ཐིག་ཚུ་ ཡར་འཕར་གོ་རིམ་ནང་ དང་པ་ལུ་ འོངམ་ཨིན། གནས་གོང་འདྲ་མཉམ་ཡོད་པ་ཚུ་ གྲལ་ཐིག་གི་ངོ་རྟགས་ལུ་ བརྟེན་ཏེ་ གོ་རིམ་སྒྲིགཔ་ཨིན། དེ་འབདཝ་ལས་ བསྡུ་ཚོགས་ཆ་མཉམ་ནང་ རྒྱུན་མཐུད་སྦེ་ ཡོད་པའི་ ལྡེ་མིག་ཅིག་ ལག་ལེན་འཐབ།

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

`next_cursor` ཟེར་མི་འདི་ དེའི་ བསྡུ་ཚོགས་ འགྲུལ་ལམ་ ཚགས་མ་ གོ་རིམ་ དེ་ལས་ བསྡོམས་འབྲས་ཚུ་ལུ་ བཅིངས་ཏེ་ཡོད་པའི་ ནང་དོན་མི་མངོན་པའི་ ལྡེ་མིག་ཚན་གྱི་ གནས་ས་ཅིག་ཨིན། དེ་ ནམ་ཡང་ དབྱེ་དཔྱད་ ཡང་ན་ རང་བཟོ་ མ་འབད། ཚགས་མ་ ཡང་ན་ གོ་རིམ་ སོ་སོ་ཅིག་དང་གཅིག་ཁར་ ལོག་ལག་ལེན་ མ་འཐབ། Torii གིས་ དེ་ `invalid_cursor` གིས་ ངོས་ལེན་མི་འབད། `limit`, `select` དང་ `include_total` ཚུ་ ཤོག་ལེབ་ཚུ་གི་བར་ན་ བསྒྱུར་ཆོག། ཤོག་ལེབ་ཚུ་གི་བར་ན་ བཙུགས་མི་ ཡང་ན་ བཏོན་མི་ གྲལ་རིམ་ཚུ་གིས་ ཤུལ་མའི་ཤོག་ལེབ་ཅིག་ནང་ འབྲེལ་མེད་གྲལ་རིམ་ཚུ་ ལོག་སྟོན་ ཡང་ན་ གོམ་འགྱོ་ ནམ་ཡང་ བཅུག་མི་བཏུབ།

### 5. མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཐོག་ལས་ཐོ་གཅིག་ལྷག་ནི {#_5-read-one-record-with-a-signed-query}

`account get` དང་ `ledger asset get` བཟུམ་གྱི་བརྡ་བཀོད་ཚུ་གིས་ཐོ་གཅིག་ལུ་མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་གཏངམ་ཨིན། `ledger query stdin` གིས་ཡོངས་འབྲེལ་གྱི་ཚད་བཟུང་བཟུམ་གྱི་རྒྱབ་སྐྱོར་ཡོད་པའི་འདྲི་དཔྱད་ག་འདི་ཡང་ JSON སྦེ་གཏངམ་ཨིན།

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

མིང་རྟགས་ཀྱིས་ཡོངས་འབྲེལ་ལུ་ཁྱོད་ཀྱི་རྩིས་ཐོ་གིས་རྐྱངམ་ཅིག་ལྷག་ཆོག་མི་གནད་སྡུད་སླར་ལོག་བྱིན་བཅུགཔ་ཨིན། [འདྲི་དཔྱད་གཞི་བསྟུན](/dz/reference/queries.md) ནང་འདྲི་དཔྱད་རིགས་ཚུ་གི་ཐོ་ཡོད།

### 6. ཚོང་འབྲེལ་ལོ་རྒྱུས་ ཤོག་ལེབ་རེ་རེ་བཞིན་ ལྷག {#_6-page-through-transaction-history}

ཚོང་འབྲེལ་ (`POST /v1/transactions/query`), རྩིས་ཐོའི་ཚོང་འབྲེལ་ (`/v1/accounts/{account_id}/transactions`), རྩིས་ཐོའི་སྤོ་འགྲུལ་ (`/v1/accounts/{account_id}/history`), གན་རྒྱའི་བྱ་བ་ (`/v1/contracts/activity`) དང་ གན་རྒྱའི་བྱུང་ལས་ (`/v1/contracts/events`) ཚུ་ལོ་རྒྱུས་བསྡུ་ཚོགས་ཨིན། གྲལ་རིམ་གསར་ཤོས་དང་པ་འོངམ་ཨིན། འོད་རྟགས་ནང་སྡེབ་ཚན་གྱི་གནས་ས་སྟོན་མི་ཨང་ཚུ་ཡོདཔ་ལས་ ཤོག་ལེབ་ལྷག་པའི་བར་ན་རྩིས་དེབ་ནང་བཀོད་མི་ཚོང་འབྲེལ་གྱིས་ཤུལ་མའི་ཤོག་ལེབ་ཚུ་མི་སྤོ། ལོ་རྒྱུས་བསྡུ་ཚོགས་ཀྱིས་རང་བཟོའི་དབྱེ་སེལ་ `include_total=true` དང་བསྡོམས་འབྲས་ངོས་ལེན་མི་འབད། ཚགས་མའི་ཕྱི་རིམ་ `and` ནང་ `block_height` གི་ཉུང་མཐའ་བཀོད་པ་ཅིན་ཞིབ་ལྟ་ཧེ་མ་ར་མཇུག་བསྡུཝ་ཨིན:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

ཤོག་ལེབ་རེ་རེ་ལུ་ ཞིབ་ལྟ་འབད་ཆོག་པའི་ཚད་ ཡོདཔ་ལས་ གྲལ་རིམ་ཉུང་སུ་དང་རྐྱངམ་ཅིག་མཐུན་མི་ ཚགས་མ་ཅིག་གིས་ `next_cursor` དང་གཅིག་ཁར་ ཤོག་ལེབ་ཐུང་ཀུ་ ཡང་ན་ སྟོངམ་ཅིག་ སླར་ལོག་འབད་ཚུགས། དེ་ `null` མ་འགྱུར་ཚུན་ རྗེས་སུ་འབྲང་། ཞིབ་ལྟ་གིས་ ཉེན་སྲུང་ཅན་གྱི་ འཕྲོ་མཐུད་ཅིག་ མ་བྱིན་པའི་ཧེ་མ་ ཚད་དེ་ལུ་ལྷོད་པ་ཅིན་ ཞུ་བ་འདི་ `query_scan_limit_exceeded` གིས་ འཐུས་ཤོར་འབྱུངམ་ཨིན།

ཚོང་འབྲེལ་གྲལ་རིམ་ཚུ་ནང་ `block_height` དང་ `block_index` ཡོདཔ་ཨིན། ཐོ་ཡིག་ས་སྒོ་ཅིག་ དེའི་ ཆ་ཤས་ག་ཅི་ར་ མཐུན་པ་ཅིན་ མཐུནམ་ཨིན། དེ་འབདཝ་ལས་ `asset_definition_ids = "<DEFINITION_ID>"` གིས་ མིང་རྟགས་སྣ་མང་གྲོས་འཆར་ནང་གི་ བཀོད་རྒྱ་ཚུ་ཚུད་དེ་ གསལ་ཏོག་ཏོ་ཡོད་པའི་ བཀོད་རྒྱ་ཚུ་གིས་ ངེས་ཚིག་དེ་ལུ་ གཞི་བསྟུན་འབད་མི་ ཚོང་འབྲེལ་ཚུ་ བཞགཔ་ཨིན། གན་རྒྱ་འབོད་བརྡ་ཚུ་གི་ རྒྱུ་དངོས་གྲུབ་འབྲས་ཚུ་ ས་སྒོ་འདི་ནང་ མེད། རྩིས་ཐོའི་ སྤོ་འགྲུལ་ཚུ་གིས་ `movement_index` ཁ་སྐོང་རྐྱབ་ཨིན། དེ་འབདཝ་ལས་ ཚོང་འབྲེལ་གཅིག་གི་ སྤོ་འགྲུལ་ལེ་ཤ་ སོ་སོ་སྦེ་ ཤོག་ལེབ་ནང་ ཐོནམ་ཨིནམ་དང་ ཚགས་མའི་དོན་ལུ་ `asset_id` དང་ `asset_definition_id` ཡོདཔ་ཨིན། གན་རྒྱའི་ བྱུང་ལས་ཚུ་ `block_height`, `output_index` དང་ `emission_index` གིས་ གོ་རིམ་སྒྲིགཔ་ཨིན།

### 7. Explorer གསར་འཕྲིན་ཚུ་ ལྷག {#_7-read-explorer-feeds}

Explorer གསར་འཕྲིན་ཚུ་གིས་ `filter`, `select`, `limit` དང་ `cursor` དང་གཅིག་ཁར་ `GET /v1/explorer/{collection}` དང་ `POST /v1/explorer/{collection}/query` ལག་ལེན་འཐབ་ཨིན། གསར་འཕྲིན་ཚུ་ `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` དང་ `instructions/latest` ཨིན། དེ་ཚུ་གིས་ ཞབས་ཏོག་བྱིན་མིའི་ གོ་རིམ་གཏན་འཁེལ་ཅན་ བཞགཔ་ཨིནམ་དང་ རང་བཟོའི་ དབྱེ་སེལ་ `include_total=true` དང་ བསྡོམས་འབྲས་ཚུ་ ངོས་ལེན་མི་འབད། སྔོན་སྒྲིག་ཐོག་ལས་ ཤོག་ལེབ་རེ་ལུ་ གྲལ་རིམ་ 25 དང་ མང་མཐའ་ 100 ཡང་ན་ `blocks` ལུ་ 1,000 ཨིན། ཚགས་མ་བཙུགས་ཡོད་པའི་ ཤོག་ལེབ་ཅིག་ འཕྲོ་མཐུད་དང་གཅིག་ཁར་ སྟོངམ་ ཨིན་ཚུགས། འོད་རྟགས་ཀྱིས་ ཚགས་མ་ཆ་ཚང་དང་ འབོ་མི་གི་ མཐོང་ཚུགས་པ་ འབྲེལ་མཐུད་འབདཝ་ཨིན།

རྩིས་ཐོ་ཚུ་གི་ `domain` བཟུམ་གྱི་གཏོགས་ས་གདམ་བྱེད་ཚུ་ཚགས་མ་ནང་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ་ཆོག། ཕྱི་རིམ་གྱི་མཉམ་སྦྲེལ་ནང་ གདམ་བྱེད་དེ་ཡིག་རྒྱུན་ཅིག་དང་འདྲ་མཉམ་ཨིན་མེན་བལྟ་མི་ཆ་རྐྱེན་གཅིག་བཀོད་དགོ:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[མཐའ་མཚམས་གཞི་བསྟུན་](/dz/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) ནང་གསར་འཕྲིན་རེ་རེའི་གཏོགས་ས་གདམ་བྱེད་ཚུ་ཐོ་བཀོད་འབད་དེ་ཡོད།

### 8. SDK ཅིག་ལས་ གནང་བ་ མཁོ་མངགས་ དེ་ལས་ གསལ་སྟོན་ཡིག་ཆ་ཚུ་ ལྷག {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

ནུས་ཅན་ གནང་བའི་ གྲལ་རིམ་ཚུ་ནང་ འགན་ཁུར་ཚུ་ལས་ བརྒྱུད་དེ་ཐོབ་པའི་ གནང་བ་ཚུ་ཚུད་དེ་ `name` དང་ `payload` ཡོདཔ་ཨིན། མཁོ་མངགས་འཆར་གཞི་ཚུ་ནང་ `id`, `provider`, `billing` དང་ `pricing` ཡོདཔ་ཨིན། མཁོ་མངགས་ཚུ་ `id`, `owned_by`, ཡིག་འབྲུ་ཆུང་ཀུའི་ `status`, གནས་སྟངས་ས་སྒོ་ཚུ་ `invoice` དང་ `plan` ཡོད་པའི་ གྲལ་རིམ་ཐད་སྙོམས་ཚུ་ཨིན། UAID གསལ་སྟོན་ཡིག་ཆའི་ ཐོ་བཀོད་ཚུ་ འགྲུལ་ལམ་ནང་གི་ UAID གིས་ ཁྱབ་ཚད་བཟོ་སྟེ་ `items` ནང་ ཡོདཔ་ཨིན། JavaScript, Python, Swift, Kotlin དང་ C# SDKs ཚུ་གིས་ བསྡུ་ཚོགས་ཚུ་གི་དོན་ལུ་ འདྲི་དཔྱད་ཚད་འཛིན་ ཤོག་ལེབ་ དེ་ལས་ འོད་རྟགས་བསྐྱར་རྒྱུག་པ་ གཅིག་པ་ཚུ་ སྟོནམ་ཨིན།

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
- `--filter` དང་ HTTP `filter` ཚད་གཞི་གིས་ Torii གི་ ཡིག་འབྲུའི་ བརྡ་སྤྲོད་ ལེནམ་ཨིན། དཔེར་ན་ `id = "universal.universal"` ཡང་ན་ `exists(metadata.tier)`། JSON ཆ་རྐྱེན་དངོས་པོ་ཅིག་ ཚགས་མའི་ ཡིག་འབྲུ་མེན་ནི་དང་ ནུས་མེད་ `filter` སྦེ་ འཐུས་ཤོར་འབྱུངམ་ཨིན། JSON བཟོ་རྣམ་འདི་ `POST …/query` གི་ ནང་དོན་རྐྱངམ་ཅིག་གིས་ ངོས་ལེན་འབདཝ་ཨིན།
- `signed_query_shape_not_admitted` ཟེར་མི་འདི་མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཀྱིས་ཐོ་ཡིག་ཅིག་ཞུ་ཡོདཔ་ཨིན། དེ་གི་ཚབ་ལུ་བསྡུ་གསོག་བརྡ་བཀོད་ཅིག་ལག་ལེན་འཐབ། མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ཀྱིས་ཐོ་རྐྱང་པའི་རིགས་དང་ ID ཐོ་ཡིག་ཆ་ཚང་དག་པ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།
- `query_scan_limit_exceeded` ནང་ གྲལ་རིམ་ སྡེ་ཚན་ དེ་ལས་ སོ་སོའི་གནས་གོང་ཚད་བཀག་ཚུ་དང་ ཉེན་སྲུང་ཅན་གྱི་ འཕྲོ་མཐུད་ བཟོ་མ་ཚུགས་པའི་ ལོ་རྒྱུས་ཞིབ་ལྟ་ཚུ་ ཚུདཔ་ཨིན། ཚགས་མ་འདི་ དམ་དྲགས་བཟོ། དཔེར་ན་ ལོ་རྒྱུས་བསྡུ་ཚོགས་ཚུ་གུ་ `block_height` མཚམས་ཚུ་གིས། `query_capacity_exceeded` གིས་ ལྷག་ནི་འདི་གིས་ ངོས་ལེན་འབད་ཡོད་པའི་ བཱའིཊི་གྱངས་ཁའི་ཚད་ལས་ བརྒལ་ཡོདཔ་སྟོན་ཚུགས། ཤོག་ལེབ་ཆུང་བ་ ཡང་ན་ གྲལ་རིམ་ཉུང་སུ་དང་མཐུན་མི་ འདྲི་དཔྱད་ཅིག་ ལག་ལེན་འཐབ།
- གྲལ་རིམ་ཚུ་ལུ་ ས་སྒོ་གསརཔ་ ཁ་སྐོང་འབྱུང་ཚུགས། ཁྱོད་ཀྱི་ མཁོ་མངགས་གློག་རིམ་གྱིས་ ངོ་མ་ཤེས་པའི་ ས་སྒོ་ཚུ་ སྣང་མེད་བཞག།
- མི་མང་མཐུད་མཚམས་ཀྱིས་མིང་རྟགས་མ་བཀོད་པའི་ཞུ་བ་ལུ་མི་མང་གནད་སྡུད་རྐྱངམ་ཅིག་སླར་ལོག་བྱིནམ་ཨིན། གྲལ་ཐིག་ཅིག་མ་མཐོང་མི་དེ་དངོས་པོ་མེདཔ་ལས་མེན་པར་མཐོང་ཆོག་མི་ཆོག་གི་ལམ་ལུགས་ལས་བརྟེན་འོང་སྲིད།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་བསྡུ་གསོག་འདྲི་དཔྱད་ཀྱི་ཁྱད་ཚད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་མིང་རྟགས་ཅན་གྱི་འདྲི་དཔྱད་ JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [གཏན་སྦྱར་ཡོད་པའི་ ཀོ་མིཊ་ནང་གི་ བགོ་བཤའ་ཅན་གྱི་ འདྲི་དཔྱད་སྐད་ཡིག་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [གཏན་སྦྱར་ཡོད་པའི་ ཀོ་མིཊ་ནང་གི་ CLI བསྡུ་ཚོགས་ གདམ་ཁ་ཚུ་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ Rust བསྡུ་ཚོགས་ལྷག་ནི་དང་ འོད་རྟགས་བསྐྱར་རྒྱུག་པ་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Rust བསྡུ་གསོག་འདྲི་དཔྱད་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [འདྲི་དཔྱད་ཚུ](/dz/blockchain/queries.md)
- [འདྲི་དཔྱད་ཀྱི་གཞི་བསྟུན](/dz/reference/queries.md)
- [Torii བསྡུ་ཚོགས་ མཐའ་མཚམས་ཚུ་](/dz/reference/torii-endpoints.md#collection-queries)
- [རྒྱུན་འགྲུལ་གྱི་བྱུང་རྐྱེན་](/dz/cookbook/stream-events.md)
- [JavaScript དང་ TypeScript](/dz/guide/tutorials/javascript.md)
