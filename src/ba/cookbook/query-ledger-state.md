---
translation_locale: ba
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Реестр торошон уҡыу {#query-ledger-state}

## Һөҙөмтә {#outcome}

Фильтрлау, сортлау, ҡырҙарҙы һайлау һәм биттәргә бүлеү мөмкинлектәрен ҡулланып, домендарҙы, аккаунттарҙы, активтарҙы, NFT һәм транзакцияларҙы уҡығыҙ. Һеҙ HTTP аша, CLI-ҙа һәм Rust телендә бер үк уҡыу һорауҙары телен ҡулланырһығыҙ һәм ҡул ҡуйылған уҡыу һорауы менән айырым яҙмаларҙы уҡырһығыҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq`, Node.js 24 һәм `iroha` CLI-ының ағымдағы версияһы.
- Taira-ла уҡыу хоҡуғы ғына.
- CLI һәм Rust миҫалдары өсөн Taira йәки үҙегеҙ булдырған [локаль селтәр](/ba/get-started/launch-iroha.md) менән эшләүгә көйләнгән клиент конфигурацияһы.
- Rust миҫалы өсөн — маҡсатлы селтәрҙә ҡулланылған Iroha сығанаҡ коды редакцияһына беркетелгән проект.

## Аҙымдар {#steps}

### 1. Taira-лағы асыҡ ресурсты битләп уҡыу {#_1-page-through-a-public-taira-resource}

Бөтә коллекциялар ҙа бер үк идара итеү параметрҙарын ҡабул итә:

| Параметр | Миҫал | Мәғәнәһе |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | һөҙөмтәлә ҡаласаҡ юлдарҙы һайлау шарты, SQL телендәге `WHERE` кеүек яҙыла |
| `sort` | `-quantity,id` | сортлау асҡыстары, `-` кәмеү тәртибен аңлата |
| `select` | `id,name` | ҡайтарыласаҡ ҡырҙар |
| `limit` | `50` | биттәге юлдар һаны. Айырым күрһәтелмәһә, бер биттә 100 юл, төйөндәр ғәҙәттә 500 юлға тиклем рөхсәт итә |
| `cursor` | алдағы биттән `next_cursor` | алдағы биттән һуң дауам итеү |
| `include_total` | `true` | шартҡа тап килгән юлдарҙың теүәл һанын да ҡайтарыу |

Биттә `items` һәм `next_cursor` бар. `next_cursor` ҡиммәте `null` булғансы биттәрҙе уҡығыҙ. Бит тулы булмаһа йәки хатта буш булһа ла, унда курсор булыуы мөмкин.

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

Дөйөм һанды иҫәпләү өсөн бөтә яҙмаларҙы ҡарап сығырға кәрәк, шуға күрә уны күрһәтәсәк булһағыҙ ғына һорағыҙ.

Оҙон фильтрҙарҙы `POST` һорауының төп өлөшөндә биреү уңайлыраҡ. `POST` шулай уҡ юлдарҙы төркөмләргә һәм һәр төркөм өсөн йомғаҡлау ҡиммәттәрен иҫәпләргә мөмкинлек бирә. Был миҫалда һәр хужаның домендары һаны иҫәпләнә:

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

### 2. CLI аша фильтрлау һәм пакетлап эшкәртеү {#_2-filter-and-batch-with-the-cli}

CLI-ҙың `list` командалары шул уҡ идара итеү параметрҙарын команда параметрҙары итеп ҡабул итә:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Фильтрҙарҙа `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` һәм `is null` аңлатмаларын `and`, `or` һәм `not` ярҙамында берләштерергә мөмкин. Текст юлдары ике ҡатлы тырнаҡтар эсенә алына.

`--all` һәр курсор буйынса артабан күсә. `-o jsonl` менән ул биттәр килгән һайын һәр яҙманы айырым юлға сығара:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Метамәғлүмәттәр буйынса фильтрлау һәм ҡырҙарҙы һайлау {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` метамәғлүмәттәрҙең бер яҙмаһын күрһәтә. Уның буйынса фильтрлағыҙ, сортлағыҙ йәки уны һөҙөмтәлә ҡайтарығыҙ. Асҡыс ябай идентификатор булмаһа, уны кире апострофтар эсенә алығыҙ:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Rust телендә битләп уҡыу {#_4-page-from-rust}

Rust клиенты шул уҡ уҡыу һорауын типтары билдәләнгән өлөштәрҙән төҙөй. `list_page` бер битте уҡый, ә `list` кәрәк булған һайын киләһе биттәрҙе алған итератор ҡайтара:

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

### 5. Ҡул ҡуйылған уҡыу һорауы менән бер яҙманы уҡыу {#_5-read-one-record-with-a-signed-query}

`account get` һәм `ledger asset get` кеүек командалар бер яҙма өсөн ҡул ҡуйылған уҡыу һорауын ебәрә. `ledger query stdin` теләһә ниндәй хупланған уҡыу һорауын, мәҫәлән, селтәр параметрҙарын алыу һорауын, JSON форматында ебәрә:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Ҡултамға селтәргә һеҙҙең аккаунт ҡына уҡырға хоҡуҡлы мәғлүмәттәрҙе ҡайтарырға мөмкинлек бирә. Уҡыу һорауҙарының төрҙәре [уҡыу һорауҙары буйынса белешмәлә](/ba/reference/queries.md) килтерелгән.

## Тикшереү {#verify}

Домендың теүәл атамаһы буйынса фильтр `universal.universal` ҡиммәтен генә ҡайтарырға тейеш. CLI эшенең уңышлы тамамланыуы менән генә сикләнмәйенсә, һөҙөмтәне тикшерегеҙ:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Ҡушымтаның һөҙөмтәләрҙе биттәргә бүлгән уҡыу һорауҙары өсөн шулай уҡ төрлө биттәрҙә ID ҡабатланмауын һәм `next_cursor` ҡиммәте `null` булғас, кодығыҙҙың туҡтауын һынағыҙ.

## Проблемаларҙы хәл итеү {#troubleshooting}

- `400 invalid_query` ҡабул ителгән параметрҙарҙың исемлеген күрһәтә. Һәр идара итеү параметрын бер тапҡыр ғына күрһәтергә мөмкин.
- `400 invalid_filter` синтаксис хатаһы булған бағананы йәки ҡыр билдәһеҙ булһа, исеме буйынса иң яҡын ҡырҙы күрһәтә. Команда интерпретаторында фильтрҙы тулыһынса бер ҡатлы тырнаҡтар эсенә алығыҙ.
- `400 invalid_cursor` биттән биткә күскәндә фильтр, сортлау тәртибе йәки юл үҙгәргәнен аңлата. Тәүге биттән яңынан башлағыҙ. `limit` һәм `select` ҡиммәттәрен үҙгәртергә мөмкин.
- `signed_query_shape_not_admitted` ҡул ҡуйылған уҡыу һорауында исемлек һоралғанын аңлата. Уның урынына коллекция командаһын ҡулланығыҙ. Ҡул ҡуйылған уҡыу һорауҙары бер яҙмаға ҡағылышлы төрҙәрҙе һәм бер нисә тулы ID исемлеген ҡабул итә.
- `query_scan_limit_exceeded` уҡыу һорауының артыҡ күп юл уҡыуын аңлата. `id` фильтрын өҫтәгеҙ йәки `include_total` параметрын алып ташлағыҙ.
- Асыҡ төйөн ҡул ҡуйылмаған һорауға асыҡ мәғлүмәттәрҙе генә ҡайтара. Юлдың күренмәүенә объекттың булмауы түгел, ә мәғлүмәттәрҙе күрһәтеү ҡағиҙәһе сәбәпсе булыуы мөмкин.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммиттағы коллекцияны уҡыу һорауҙары спецификацияһы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Беркетелгән коммитта ҡул ҡуйылған уҡыу һорауының JSON форматы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Беркетелгән коммитта Rust телендә коллекцияны уҡыу һорауы миҫалы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Уҡыу һорауҙары](/ba/blockchain/queries.md)
- [Уҡыу һорауҙары буйынса белешмә](/ba/reference/queries.md)
- [JavaScript һәм TypeScript](/ba/guide/tutorials/javascript.md)
