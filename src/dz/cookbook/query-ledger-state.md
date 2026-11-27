---
translation_locale: dz
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: human-reviewed+claude-opus-5-5+reviewed-delta
---
# གནད་དོན་ཁག་གི་ཐོ་ཡིག་ {#query-ledger-state}

## གྲུབ་འབྲས་ {#outcome}

Taira JSON ཐོན་ཁུངས་ཚུ་ ལྷག་ཞིནམ་ལས་ ས་སྒོ་གདམ་ཁ་རྐྱབ། དེ་ལས་ Torii བསྡུ་ཚོགས་འདྲི་དཔྱད་ཚུ་ HTTP བརྒྱུད་དེ་ CLI དང་ SDKs ལས་ ཚགས་མ་ དབྱེ་སེལ་ ཞབས་ཏོག་བྱིན་མིའི་ཕྱོགས་ཀྱི་ ས་སྒོ་གདམ་ཁ་ བསྡོམས་འབྲས་ ཤོག་ལེབ་ཚད་བཀག་ དེ་ལས་ ནང་དོན་མི་མངོན་པའི་ `next_cursor` འཕྲོ་མཐུད་ཚུ་དང་གཅིག་ཁར་ ལག་ལེན་འཐབ། ཁྱོད་ཀྱིས་ ཚོང་འབྲེལ་ལོ་རྒྱུས་དང་ Explorer གསར་འཕྲིན་ཚུ་ཡང་ ཤོག་ལེབ་རེ་རེ་བཞིན་ ལྷག་ཞིནམ་ལས་ ཐོ་ཡིག་ཚུ་ ཚགས་མ་ དབྱེ་སེལ་ ཡང་ན་ ས་སྒོ་གདམ་ཁ་ མི་འབད་མི་ མིང་རྟགས་བཀོད་ཡོད་པའི་ དབྱེ་བ་ཅན་གྱི་ འདྲི་དཔྱད་ཚུ་ལས་ སོ་སོ་སྦེ་ བཞག།

## དགོས་མཁོ་ཚུ་ {#prerequisites}

- `curl`, `jq`, Node.js 24,དང་ ད་ལྟོ་ `iroha` CLI འདི་ཚུ་ཨིན།
- ཀློག་ཐངས་རྐྱངམ་ཅིག་ Taira ཐོབ་ཚུགསཔ་ཨིན།
- CLI དཔེ་ཚུ་གི་དོན་ལུ་ Taira ཡང་ན་ བཟོ་བཏོན་འབད་ཡོད་པའི་ ས་གནས་དྲ་རྒྱ་ཅིག་གི་ ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ཅིག།
- Rust གི་དཔེ་མཚོན་ནང་ལུ་ ལས་འགུལ་ཅིག་གིས་ དམིགས་གཏད་ཐོ་བཀོད་འབད་ཡོད་པའི་དྲ་ལམ་དང་འདྲཝ་སྦེ་ Iroha གི་འབྱུང་ཁུངས་བསྐྱར་བཅོས་འབད་ཡོདཔ་ཨིན།
- SDK དཔེ་ཚུ་གི་དོན་ལུ་ བསྐྱར་ཞིབ་ཐོན་རིམ་དེ་ལས་ `@iroha/iroha-js` ཡང་ན་ `iroha_python`།

## རིམ་པ་ཚུ་ {#steps}

### Taira ཐོན་ཁུངས་ནང་ལས་ ཤོག་ལེབ་ཅིག་བཏོན་གནང་། {#_1-page-through-a-public-taira-resource}

ཐོན་ཁུངས་ལམ་ཚུ་ ཌེཤ་བོརཌ་དང་ ཐ་མག་བརྟག་དཔྱད་ཀྱི་དོན་ལུ་ ཕན་ཐོགས་ཅན་ཨིན། JSON འདྲི་ཞིནམ་ལས་ ཤོག་ལེབ་རེ་རེ་ལུ་བསྡམ་བཞག་ཞིནམ་ལས་ ལན་ཞིབ་དཔྱད་འབད་བའི་ཤུལ་ལས་ གློག་རིམ་ལུ་དགོ་པའི་ས་སྒོ་ཚུ་རྐྱངམ་ཅིག་ལས་འགུལ་འབད།

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

HTTP ཁ་ཐོག་འདི་གིས་ `limit` དང་ ནང་དོན་མི་མངོན་པའི་ `next_cursor` གིས་ ཤོག་ལེབ་སོ་སོར་ ཕྱེཝ་ཨིན། དེ་ `null` མ་འགྱུར་ཚུན་ མ་བསྒྱུར་བར་ `cursor` སྦེ་ ལོག་གཏང་། `total` འདི་ ཁྱོད་ཀྱིས་ `include_total=true` ཞུ་བའི་སྐབས་རྐྱངམ་ཅིག་ འབྱུངམ་ཨིན། དེ་ལུ་ ཐོ་ཡིག་ཆ་ཚང་ བཤེར་ནི་ དགོཔ་ཨིན།

### 2. CLI གིས་ བསྡུ་ཚོགས་ཅིག་ ཚགས་མ་བཙུགས {#_2-filter-a-collection-with-the-cli}

CLI གིས་ ཚགས་མ་དང་ ས་སྒོ་གདམ་འཐུ་ དེ་ལས་ ཤོག་ལེབ་ཀྱི་ཚད་ཚུ་ བསྡུ་ཚོགས་ཀྱི་ མཐའ་མཇུག་ས་ཚིགས་ལུ་ གཏང་ཞིནམ་ལས་ ཤོག་ལེབ་གཅིག་ `{items, next_cursor}` གསལ་སྟོནམ་ཨིན། `next_cursor` འདི་ `null` མ་འགྱུར་ཚུན་ ཤུལ་བཟུང་ནི་ལུ་ `--all` ཁ་སྐོང་བརྐྱབ།

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

ཚགས་མ་བཙུགས་ནི་འདི་ ཤོག་ལེབ་སོ་སོར་ཕྱེ་བའི་ཧེ་མ་ འབྱུངམ་ཨིན། བསྡུ་ཚོགས་རེ་རེ་གིས་ རང་གི་ས་སྒོ་ཚུ་རྐྱངམ་ཅིག་ ངོས་ལེན་འབདཝ་ཨིན། མ་ཤེས་པའི་ས་སྒོ་ཅིག་གིས་ ག་ནི་ཡང་ མཐུན་སྒྲིག་མ་འབད་ནིའི་ཚབ་ལུ་ `invalid_filter` ལོག་བྱིནམ་ཨིན།

ཚགས་མ་ཚུ་ SQL `WHERE` ཚིག་ཚན་བཟུམ་སྦེ་ ལྷག་ཚུགས:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

ག་བསྡུར་ཚུ་ `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` དང་ `not in [...]` ཨིན། `exists(field)`, `field is null` དང་ `field is not null` གིས་ ཡོད་མེད་ བརྟག་ཞིབ་འབདཝ་ཨིན། དེ་ཚུ་ `and`, `or`, `not` དང་ གུག་ཤད་ཚུ་གིས་ མཉམ་སྡེབ་འབད། `metadata.<key>` གིས་ མེ་ཊ་ཌེ་ཊ་ཐོ་བཀོད་གཅིག་ལུ་ སྟོནམ་ཨིན། `display-name` བཟུམ་གྱི་ ངོས་འཛིན་མིང་མེན་པའི་ འགྲུལ་ལམ་ཆ་ཤས་ཅིག་ རྒྱབ་ཕྱོགས་འཁྱོག་རྟགས་ཚུ་གིས་ བསྐོར། བཅུ་ཚག་ཨང་ཚུ་ ངེས་བདེན་ཨིནམ་ལས་ `10.5` དང་ `"10.5"` འདི་ ཡིག་འབྲུ་གནས་གོང་གཅིག་པ་ཨིན། `!=` དང་ `not in` གིས་ ས་སྒོ་མེད་པའི་ གྲལ་རིམ་ཚུ་ཡང་ མཐུན་སྒྲིག་འབདཝ་ཨིན།

`ledger asset list`, `tx list` དང་ `explorer` བཀའ་རྒྱ་ཚུ་ཚུད་དེ་ བསྡུ་ཚོགས་ `list` བཀའ་རྒྱ་རེ་རེ་གིས་ བཀའ་རྒྱའི་གདམ་ཁ་ གཅིག་པ་ཚུ་ ལེནམ་ཨིན་: `--filter` (མིང་གཞན་ `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` དང་ `--include-total`། `-o jsonl` དང་གཅིག་ཁར་ `--all` གིས་ ཤོག་ལེབ་ཚུ་ འོང་བའི་སྐབས་ གྲལ་ཐིག་རེ་ལུ་ གྲལ་རིམ་གཅིག་ དཔར་བསྐྲུན་འབདཝ་ཨིན་:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. གནས་བརྟན་གནས་བརྡའི་ལྡེ་མིག་ཐོག་ལས་དབྱེ་ཞིབ་འབད་ནི་ {#_3-sort-by-a-stable-metadata-key}

བསྡུ་ཚོགས་ཀྱི་ གོ་རིམ་ལྡེ་མིག་ཚུ་གིས་ གསལ་བསྒྲགས་འབད་ཡོད་པའི་ ས་སྒོ་ཚུ་དང་ `metadata.<key>` ངོས་ལེན་འབདཝ་ཨིན། མར་འབབ་གོ་རིམ་གྱི་དོན་ལུ་ ལྡེ་མིག་གི་ཧེ་མ་ `-` བཙུགས། ལྡེ་མིག་མེད་པའི་ གྲལ་ཐིག་ཚུ་ ཡར་འཕར་གོ་རིམ་ནང་ དང་པ་ལུ་ འོངམ་ཨིན། གནས་གོང་འདྲ་མཉམ་ཡོད་པ་ཚུ་ གྲལ་ཐིག་གི་ངོ་རྟགས་ལུ་ བརྟེན་ཏེ་ གོ་རིམ་སྒྲིགཔ་ཨིན། དེ་འབདཝ་ལས་ བསྡུ་ཚོགས་ཆ་མཉམ་ནང་ རྒྱུན་མཐུད་སྦེ་ ཡོད་པའི་ ལྡེ་མིག་ཅིག་ ལག་ལེན་འཐབ།

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` འདི་ ཞབས་ཏོག་བྱིན་མིའི་ཕྱོགས་ཀྱི་ ས་སྒོ་གདམ་ཁ་ཅིག་ཨིན། `--select id,metadata` གིས་ ས་སྒོ་དེ་ཚུ་རྐྱངམ་ཅིག་ སླར་ལོག་འབདཝ་ཨིནམ་དང་ ངོ་མ་ཤེས་པའི་ ས་སྒོ་ཅིག་གིས་ `invalid_select` སླར་ལོག་འབདཝ་ཨིན། གདམ་ཁ་རྐྱབ་ཡོད་པའི་ ས་སྒོ་རེ་རེ་གིས་ གྲལ་རིམ་ཆ་ཚང་ལས་ དེའི་ JSON འགྲུལ་ལམ་ བཞགཔ་ཨིན། དེ་འབདཝ་ལས་ རྒྱུ་དངོས་ངེས་ཚིག་ཚུ་གུ་ `select=id,alias_binding.status` གིས་ `{"id": …, "alias_binding": {"status": …}}` བཏོནམ་ཨིནམ་དང་ གྲལ་རིམ་ལུ་ མེད་པའི་ ས་སྒོ་གི་དོན་ལུ་ `null` ཨིན། མིང་རྟགས་བཀོད་ཡོད་པའི་ དབྱེ་བ་ཅན་གྱི་ འདྲི་དཔྱད་ཚུ་གིས་ ཨ་རྟག་ར་ དངོས་པོ་ཧྲིལ་བུ་ཚུ་ སླར་ལོག་འབདཝ་ལས་ དེ་ཚུའི་ གྲུབ་འབྲས་ཚུ་ གོང་ལུ་བཟུམ་ `jq` ཡང་ན་ JavaScript གིས་ མཁོ་མངགས་གློག་རིམ་གྱི་ཕྱོགས་ལུ་ ས་སྒོ་གདམ་ཁ་རྐྱབ།

### 4. Rust བསྐྱར་རྒྱུག་གིས་གསང་བའི་འདྲེན་རྟགས་ཚུ་རྟིང་བདའ་ནི་ {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` གིས་ ཤོག་ལེབ་ཀྱི་ཚད་ གཞི་སྒྲིག་འབདཝ་ཨིན། `list` གིས་ ལོག་བྱིན་མི་ བསྐྱར་རྒྱུག་པ་འདི་གིས་ ད་ལྟོའི་ཤོག་ལེབ་ ལག་ལེན་འཐབ་ཚར་བའི་ཤུལ་ལས་རྐྱངམ་ཅིག་ ཞབས་ཏོག་སྤྲོད་མིའི་ `next_cursor` གིས་ ཤོག་ལེབ་ཤུལ་མ་ ཞུཝ་ཨིན། `take` གིས་ གཏན་ཚིག་ཅན་གྱི་གྲུབ་འབྲས་ ཚད་བཀག་འབདཝ་ཨིན། ནཱ་ལུ་ `client` འདི་ `iroha::blocking::Client` ཅིག་ཨིན།

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` གིས་ ཤོག་ལེབ་གཅིག་ དེའི་ `next_cursor` དང་གཅིག་ཁར་ སླར་ལོག་འབདཝ་ཨིན། `iroha::collections` གིས་ Torii གི་ བགོ་བཤའ་ཅན་གྱི་ འདྲི་དཔྱད་སྐད་ཡིག་ ལོག་ཕྱིར་འདྲེན་འབདཝ་ཨིན། དེ་འབདཝ་ལས་ `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` སྦེ་ བཟོ་ཡོད་པའི་ ཚགས་མ་ཅིག་ Torii གིས་ དབྱེ་དཔྱད་འབད་དོ་བཟུམ་ ངེས་བདེན་སྦེ་ བཀོད་སྒྲིག་དང་ བདེན་དཔྱད་འབདཝ་ཨིན། མཉམ་འབྱུང་མེད་པའི་ `iroha::client::Client` ལུ་ ཐབས་ལམ་གཅིག་པ་ཚུ་ཡོདཔ་ཨིན། དེའི་ `list` གིས་ `TryStreamExt::try_next` གིས་ ལྷག་མི་ རྒྱུན་ཐིག་ཅིག་ སླར་ལོག་འབདཝ་ཨིན།

`next_cursor` ཟེར་མི་འདི་ དེའི་ བསྡུ་ཚོགས་ འགྲུལ་ལམ་ ཚགས་མ་ གོ་རིམ་ དེ་ལས་ བསྡོམས་འབྲས་ཚུ་ལུ་ བཅིངས་ཏེ་ཡོད་པའི་ ནང་དོན་མི་མངོན་པའི་ ལྡེ་མིག་ཚན་གྱི་ གནས་ས་ཅིག་ཨིན། དེ་ ནམ་ཡང་ དབྱེ་དཔྱད་ ཡང་ན་ རང་བཟོ་ མ་འབད། ཚགས་མ་ ཡང་ན་ གོ་རིམ་ སོ་སོ་ཅིག་དང་གཅིག་ཁར་ ལོག་ལག་ལེན་ མ་འཐབ། Torii གིས་ དེ་ `invalid_cursor` གིས་ ངོས་ལེན་མི་འབད། `limit`, `select` དང་ `include_total` ཚུ་ ཤོག་ལེབ་ཚུ་གི་བར་ན་ བསྒྱུར་ཆོག། ཤོག་ལེབ་ཚུ་གི་བར་ན་ བཙུགས་མི་ ཡང་ན་ བཏོན་མི་ གྲལ་རིམ་ཚུ་གིས་ ཤུལ་མའི་ཤོག་ལེབ་ཅིག་ནང་ འབྲེལ་མེད་གྲལ་རིམ་ཚུ་ ལོག་སྟོན་ ཡང་ན་ གོམ་འགྱོ་ ནམ་ཡང་ བཅུག་མི་བཏུབ།

### 5. JSON འདྲི་དཔྱད་ཅིག་ གཏང་སྟེ་ གྲལ་རིམ་ཚུ་ བསྡོམས {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` གིས་ ཚད་འཛིན་གཅིག་པ་ཚུ་ JSON དངོས་པོ་སྦེ་ ལེནམ་ཨིན། དེའི་ `filter` གིས་ ལས་རིམ་ཚུ་གིས་ བཟོ་མི་ JSON བཟོ་རྣམ་ཡང་ ལག་ལེན་འཐབ་ཚུགས། `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ཡང་ན་ `is_null`) དང་ `args` ཡོད་པའི་ ཡལ་གའི་ས་ཚིགས་ཚུ། JSON བཟོ་རྣམ་ནང་གི་ བཅུ་ཚག་ཨང་ཚུ་ `"10.5"` བཟུམ་གྱི་ ངེས་བདེན་ཡིག་རྒྱུན་ཚུ་ཨིན།

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

`aggregate` འདི་ `POST` རྐྱངམ་ཅིག་གིས་ ངོས་ལེན་འབདཝ་ཨིན། དེ་གིས་ ཚགས་མ་བཙུགས་ཡོད་པའི་ གྲལ་རིམ་ཚུ་ སྡེ་ཚན་བཟོཝ་ཨིནམ་དང་ `select` དང་ མཉམ་སྡེབ་འབད་མི་ཚུགས། `having` གིས་ སྡེ་ཚན་ཚུ་ ཚགས་མ་བཟོཝ་ཨིནམ་དང་ `sort` གིས་ སྡེ་ཚན་ས་སྒོ་དང་ ཚད་འཇལ་མིང་གཞན་ཚུ་ ལག་ལེན་འཐབ་ཚུགས:

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

ལས་འགན་ཚུ་ `count`, `sum`, `min`, `max`, `avg` དང་ `distinct_count` ཨིན། བསྡོམས་འབྲས་ཅིག་གིས་ `group_by` ས་སྒོ་ མང་མཐའ་ 8 དང་ ཚད་འཇལ་ 16 ལེནམ་ཨིན། བསྡོམས་འབྲས་ཚུ་དང་ `include_total` གིས་ མཐུན་སྒྲིག་ཚན་ཆ་ཚང་ ཞིབ་ལྟ་འབདཝ་ལས་ དགོ་པའི་སྐབས་རྐྱངམ་ཅིག་ ཞུ། `total` དང་ `count` ངེས་བདེན་ཨིན། `avg` གིས་ བཅུ་ཚག་གནས་ས་དྲུག་ ཡང་ན་ བསྡོམས་ཀྱི་ ཚད་གཞི་ གང་ཆེ་བ་ནང་ ཀླད་ཀོར་ཕྱོགས་ལུ་ ཉེ་བསྡོམས་འབདཝ་ཨིན།

### 6. ཚོང་འབྲེལ་ལོ་རྒྱུས་ ཤོག་ལེབ་རེ་རེ་བཞིན་ ལྷག {#_6-page-through-transaction-history}

ཚོང་འབྲེལ་ཚུ་ (`POST /v1/transactions/query`), རྩིས་ཐོའི་ ཚོང་འབྲེལ་ཚུ་ (`/v1/accounts/{account_id}/transactions`), རྩིས་ཐོའི་ སྤོ་འགྲུལ་ཚུ་ (`/v1/accounts/{account_id}/history`), གན་རྒྱའི་ བྱ་བ་ (`/v1/contracts/activity`) དང་ གན་རྒྱའི་ བྱུང་ལས་ཚུ་ (`/v1/contracts/events`) ཚུ་ ལོ་རྒྱུས་བསྡུ་ཚོགས་ཚུ་ཨིན། གྲལ་རིམ་ཚུ་ གསར་ཤོས་ དང་པ་ འོངམ་ཨིནམ་དང་ འོད་རྟགས་ནང་ སྡེབ་ཚན་གྱི་ ས་ཁྲ་གནས་ཚད་ཚུ་ ཡོདཔ་ལས་ ཁྱོད་ཀྱིས་ ཤོག་ལེབ་ལྷག་བའི་སྐབས་ ཁས་ལེན་འབད་མི་ ཚོང་འབྲེལ་ཚུ་གིས་ ཤུལ་མའི་ ཤོག་ལེབ་ཚུ་ ནམ་ཡང་ མི་སྤོ། ལོ་རྒྱུས་བསྡུ་ཚོགས་ཚུ་གིས་ རང་བཟོའི་ དབྱེ་སེལ་ `include_total=true` དང་ བསྡོམས་འབྲས་ཚུ་ ངོས་ལེན་མི་འབད། ཚགས་མའི་ མཐོ་རིམ་ `and` ནང་ `block_height` གུ་ ཉུང་མཐའི་མཚམས་ཅིག་གིས་ ཞིབ་ལྟ་འདི་ ཧེ་མ་ར་ མཇུག་བསྡུཝ་ཨིན་:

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

Explorer གསར་འཕྲིན་ཚུ་གིས་ `filter`, `select`, `limit` དང་ `cursor` དང་གཅིག་ཁར་ `GET /v1/explorer/{collection}` དང་ `POST /v1/explorer/{collection}/query` ལག་ལེན་འཐབ་ཨིན། གསར་འཕྲིན་ཚུ་ `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` དང་ `instructions/latest` ཨིན། དེ་ཚུ་གིས་ ཞབས་ཏོག་བྱིན་མིའི་ གོ་རིམ་གཏན་འཁེལ་ཅན་ བཞགཔ་ཨིནམ་དང་ རང་བཟོའི་ དབྱེ་སེལ་ `include_total=true` དང་ བསྡོམས་འབྲས་ཚུ་ ངོས་ལེན་མི་འབད། སྔོན་སྒྲིག་ཐོག་ལས་ ཤོག་ལེབ་རེ་ལུ་ གྲལ་རིམ་ 25 དང་ མང་མཐའ་ 100 ཨིན། ཚགས་མ་བཙུགས་ཡོད་པའི་ ཤོག་ལེབ་ཅིག་ འཕྲོ་མཐུད་དང་གཅིག་ཁར་ སྟོངམ་ ཨིན་ཚུགས། འོད་རྟགས་ཀྱིས་ ཚགས་མ་ཆ་ཚང་དང་ འབོ་མི་གི་ མཐོང་ཚུགས་པ་ འབྲེལ་མཐུད་འབདཝ་ཨིན།

རྩིས་ཐོ་ཚུ་གུ་ `domain` བཟུམ་གྱི་ འཐུས་མི་སེལ་འཐུ་པ་ཚུ་ ཚགས་མ་རྐྱངམ་ཅིག་གི་དོན་ལུ་ཨིནམ་དང་ ཕྱི་ཁའི་ མཉམ་སྦྲེལ་ནང་ ཡིག་རྒྱུན་ མཉམ་མཉམ་གཅིག་ ལེནམ་ཨིན་:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[མཐའ་མཚམས་གཞི་བསྟུན་](/dz/reference/torii-endpoints.md#collection-queries) གིས་ གསར་འཕྲིན་རེ་རེའི་ འཐུས་མི་སེལ་འཐུ་པ་ཚུ་ ཐོ་བཀོད་འབདཝ་ཨིན།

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

## བརྟག་དཔྱད་འབད་ {#verify}

མངའ་ཁོངས་ཚགས་མ་ངོ་མ་འདི་ `universal.universal` རྐྱངམ་ཅིག་སླར་ལོག་འབད་དགོ། མཐར་འཁྱོལ་ཅན་གྱི་ CLI ཕྱིར་ཐོན་རྐྱངམ་ཅིག་རྩིས་རྐྱབ་ནི་ལས་ གྲུབ་འབྲས་བདེན་དཔྱད་འབད།

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

ཤོག་ལེབ་སོ་སོར་ཕྱེ་མི་ གློག་རིམ་དྲི་དཔྱད་ཚུ་གི་དོན་ལུ་ ཤོག་ལེབ་ཚུ་ནང་ ID ཚུ་ ལོག་སྟེ་ མ་འབྱུངམ་དང་ ཞུ་ཡོད་པའི་ གཏན་ཚིག་ཅན་གྱི་ཚད་བཀག་ ནམ་ཡང་ མ་བརྒལཝ་ དེ་ལས་ བཀག་ཆ་འབད་ཡོད་པའི་ འོད་རྟགས་ཅིག་ ཡིག་ཐོག་བཀོད་ཡོད་པའི་ ཞིབ་དཔྱད་ས་ཚིགས་ལས་ ལོག་འགོ་བཙུགསཔ་ཚུ་ཡང་ བརྟག་དཔྱད་འབད།

## དཀའ་ངལ་སེལ་ཐབས། {#troubleshooting}

- ཨང་གཅིག་གི་དྲི་བཀོད་འདི་ བསྐྱར་ཞིབ་འབད་ཚུགས་མི་ ཕུལ་ཊར་, དབྱེ་རིམ་སྒྲིག་འབད་ནི་, ཤོག་ལེབ་བཟོ་ནི་ ཡང་ན་ ཕབ་ལེན་འབད་བཏུབ་པའི་ གནས་ཚད་ཚུ་ཆ་མ་བཞགཔ་ཨིན། འདི་ཚུ་གི་དོན་ལུ་ དགོས་མཁོ་ཡོད་པའི་སྐབས་ལུ་ འོས་འབབ་ཅན་གྱི་ཐོ་ཡིག་གི་དྲི་བཀོད་ལག་ལེན་འཐབ་དགོ།
- `limit` འདི་ ཤོག་ལེབ་ཀྱི་ཚད་ཨིན་ གྲུབ་འབྲས་ཡོངས་བསྡོམས་མེན། དེ་ ཉུང་ཤོས་ 1 དང་ མཐོ་ཤོས་ མཐུད་མཚམས་ཀྱི་ `torii.app_api_max_list_limit` (སྔོན་སྒྲིག་ 500) ཨིན། Torii གི་སྔོན་སྒྲིག་འདི་ 100 ཨིན། ཧེང་བཀལ་ལྷག་ནི་ལུ་ `next_cursor`, `--all`, ཡང་ན་ SDK བསྐྱར་རྒྱུག་པ་ ཤུལ་བཟུང་།
- `invalid_cursor` ཟེར་མི་འདི་གིས་ འོད་རྟགས་འདི་ བཟོ་རྣམ་མ་ཚང་བ་ ཡང་ན་ བསྡུ་ཚོགས་ འགྲུལ་ལམ་ ཚགས་མ་ གོ་རིམ་ ཡང་ན་ བསྡོམས་འབྲས་ སོ་སོ་ཅིག་ལུ་ གཏོགསཔ་སྦེ་ སྟོནམ་ཨིན། འདྲི་དཔྱད་འདི་ ལོག་འགོ་བཙུགས། ནང་དོན་མི་མངོན་པའི་ གནས་གོང་འདི་ ནོར་བཅོས་འབད་ནི་ལུ་ དཔའ་མ་བཅམ།
- གདམ་ཁ་དམ་དྲག་ཅན་གྱི་ ཚགས་མ་ཅིག་གིས་ `next_cursor` null མེན་པའི་ ཤོག་ལེབ་ཐུང་ཀུ་ ཡང་ན་ སྟོངམ་ཅིག་ ལོག་བྱིན་ཚུགས། དེ་ `null` མ་འགྱུར་ཚུན་ ཤུལ་བཟུང་སྟེ་ འཕྲོ་མཐུད་འབད།
- `--filter` དང་ HTTP `filter` ཚད་གཞི་གིས་ Torii གི་ ཡིག་འབྲུའི་ བརྡ་སྤྲོད་ ལེནམ་ཨིན། དཔེར་ན་ `id = "universal.universal"` ཡང་ན་ `exists(metadata.tier)`། JSON ཆ་རྐྱེན་དངོས་པོ་ཅིག་ ཚགས་མའི་ ཡིག་འབྲུ་མེན་ནི་དང་ ནུས་མེད་ `filter` སྦེ་ འཐུས་ཤོར་འབྱུངམ་ཨིན། JSON བཟོ་རྣམ་འདི་ `POST …/query` གི་ ནང་དོན་རྐྱངམ་ཅིག་གིས་ ངོས་ལེན་འབདཝ་ཨིན།
- `(column 17)` བཟུམ་གྱི་ གནས་ས་ཡོད་པའི་ `invalid_filter` གིས་ བརྗོད་སྒྲིག་འཛོལ་བ་ཅིག་ སྟོནམ་ཨིན། `&&`, `||` དང་ `!` གི་ཚབ་ལུ་ `and`, `or` དང་ `not` ལག་ལེན་འཐབ། ཡིག་འབྲུའི་ གནས་གོང་ཚུ་ ཟུར་ཐིག་ནང་ བཙུགས། `display-name` བཟུམ་གྱི་ འགྲུལ་ལམ་ཆ་ཤས་ཚུ་ རྒྱབ་ཕྱོགས་འཁྱོག་རྟགས་ཚུ་གིས་ བསྐོར།
- ངོ་མ་ཤེས་པའི་ བསྡུ་ཚོགས་ས་སྒོ་ཅིག་གི་དོན་ལུ་ `details.expected` གིས་ ངོས་ལེན་འབད་བཏུབ་པའི་ ས་སྒོ་ཚུ་ ཐོ་བཀོད་འབདཝ་ཨིན། `details.hint` ཡོད་པའི་སྐབས་ མིང་འདྲ་མཉམ་ ཡང་ན་ `metadata.<key>` འགྲུལ་ལམ་ཅིག་ གྲོས་འདེབས་འབདཝ་ཨིན། ངོ་མ་ཤེས་པའི་ ཚད་གཞི་ ཡང་ན་ ནང་དོན་འཐུས་མི་ཅིག་གི་དོན་ལུ་ `invalid_query` གིས་ ངོས་ལེན་འབད་བཏུབ་པའི་ མིང་ཚུ་ ཐོ་བཀོད་འབདཝ་ཨིན། CLI གིས་ བརྡ་མཚོན་འདི་ཚུ་ དཔར་བསྐྲུན་འབད་དེ་ ནུས་མེད་ གདམ་ཁ་ཚུ་དང་ Torii གི་ `invalid_*` ངོས་ལེན་མེད་པ་ཚུ་གི་དོན་ལུ་ གནས་ཚད་ `4` གིས་ ཕྱིར་ཐོནམ་ཨིན།
- `query_scan_limit_exceeded` ནང་ གྲལ་རིམ་ སྡེ་ཚན་ དེ་ལས་ སོ་སོའི་གནས་གོང་ཚད་བཀག་ཚུ་དང་ ཉེན་སྲུང་ཅན་གྱི་ འཕྲོ་མཐུད་ བཟོ་མ་ཚུགས་པའི་ ལོ་རྒྱུས་ཞིབ་ལྟ་ཚུ་ ཚུདཔ་ཨིན། ཚགས་མ་འདི་ དམ་དྲགས་བཟོ། དཔེར་ན་ ལོ་རྒྱུས་བསྡུ་ཚོགས་ཚུ་གུ་ `block_height` མཚམས་ཚུ་གིས། `query_capacity_exceeded` གིས་ ལྷག་ནི་འདི་གིས་ ངོས་ལེན་འབད་ཡོད་པའི་ བཱའིཊི་གྱངས་ཁའི་ཚད་ལས་ བརྒལ་ཡོདཔ་སྟོན་ཚུགས། ཤོག་ལེབ་ཆུང་བ་ ཡང་ན་ གྲལ་རིམ་ཉུང་སུ་དང་མཐུན་མི་ འདྲི་དཔྱད་ཅིག་ ལག་ལེན་འཐབ།
- གྲལ་རིམ་ཚུ་ལུ་ ས་སྒོ་གསརཔ་ ཁ་སྐོང་འབྱུང་ཚུགས། ཁྱོད་ཀྱི་ མཁོ་མངགས་གློག་རིམ་གྱིས་ ངོ་མ་ཤེས་པའི་ ས་སྒོ་ཚུ་ སྣང་མེད་བཞག།
- ཚད་བཀག་མེད་པའི་ ཁྱབ་ཚད་རྒྱ་ཆེ་བའི་ དྲི་དཔྱད་ཚུ་གིས་ མཉམ་རོགས་ཀྱི་ལཱ་དང་ ཞབས་ཏོག་ལེན་མིའི་ དྲན་ཚད་ ཡར་སེང་འབདཝ་ཨིན། ལག་ལེན་འཐབ་མི་ལུ་ འོས་འབབ་ཅན་གྱི་ གཏན་ཚིག་ཅན་གྱི་ཚད་བཀག་དང་ ཤོག་ལེབ་ཀྱི་ཚད་ཅིག་ གཞི་སྒྲིག་འབད།
- མིང་རྟགས་བཀོད་ཡོད་པའི་ `/v1/query` འདི་ ཐོ་ཡིག་བཏོན་ནིའི་ API མེན། དེ་གིས་ རྐྱང་པའི་དྲི་དཔྱད་ཚུ་དང་ ཚགས་མ་མེད་པའི་ བསྐྱར་རྒྱུག་འགོ་བཙུགས་ ཉུང་ཤས་ཅིག་ ངོས་ལེན་འབདཝ་ཨིན། `FindDomains` ཡང་ན་ `FindAssetDefinitions` བཟུམ་གྱི་ གཞན་ཚུ་ `signed_query_shape_not_admitted` གིས་ བཀག་ཆ་འབདཝ་ཨིན། བསྡུ་ཚོགས་ཀྱི་ མཐའ་མཇུག་ས་ཚིགས་ཚུ་དང་ CLI `list` བཀའ་རྒྱ་ཚུ་ དེ་ལས་ SDK བསྡུ་ཚོགས་ལྷག་མི་ཚུ་གིས་ ཚགས་མ་ གོ་རིམ་ དེ་ལས་ འོད་རྟགས་ཀྱི་ བརྡ་སྤྲོད་ གཅིག་པ་ མཉམ་སྤྱོད་འབདཝ་ཨིན།

## གཞི་རྟེན་དང་འབྲེལ་བའི་ཡིག་ཆ་ཚུ་ {#source-and-related-docs}

- [གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ Torii བསྡུ་ཚོགས་དྲི་དཔྱད་ཀྱི་ གན་རྒྱ་](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [གཏན་སྦྱར་ཡོད་པའི་ ཀོ་མིཊ་ནང་གི་ བགོ་བཤའ་ཅན་གྱི་ འདྲི་དཔྱད་སྐད་ཡིག་](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [གཏན་སྦྱར་ཡོད་པའི་ ཀོ་མིཊ་ནང་གི་ CLI བསྡུ་ཚོགས་ གདམ་ཁ་ཚུ་](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ Rust བསྡུ་ཚོགས་ལྷག་ནི་དང་ འོད་རྟགས་བསྐྱར་རྒྱུག་པ་](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ མིང་རྟགས་བཀོད་ཡོད་པའི་ དྲི་དཔྱད་ཀྱི་ ངོས་ལེན་](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [དྲི་བཀོད་ཚུ་](/dz/blockchain/queries.md)
- [དྲི་བཀོད་གི་ཁ་བྱང་](/dz/reference/queries.md)
- [Torii བསྡུ་ཚོགས་ མཐའ་མཚམས་ཚུ་](/dz/reference/torii-endpoints.md#collection-queries)
- [རྒྱུན་འགྲུལ་གྱི་བྱུང་རྐྱེན་](/dz/cookbook/stream-events.md)
- [JavaScript དང་ TypeScript](/dz/guide/tutorials/javascript.md)
