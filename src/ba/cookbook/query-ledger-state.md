---
translation_locale: ba
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# Һорау Леджер торошо {#query-ledger-state}

## Һөҙөмтә {#outcome}

Taira JSON ресурстарын уҡығыҙ һәм проекциялағыҙ, һуңынан фильтрҙар, сортлау, сервер яғындағы проекция, агрегаттар, бит сиктәре һәм үтә күренмәҫ `next_cursor` дауамы менән Torii коллекция һорауҙарын HTTP аша, CLI-ҙан һәм SDKs аша ҡулланығыҙ. Шулай уҡ транзакциялар тарихын һәм блокчейн күҙәткесе ағымдарын биттәр буйынса ҡарап сығаһығыҙ һәм исемлектәрҙе ҡул ҡуйылған типлы һорауҙар аша алмайһығыҙ, сөнки улар исемлектәрҙе фильтрламай, сортламай һәм проекцияламай.

## Шарттар {#prerequisites}

- `curl`, `jq`, Node.js 24, һәм хәҙерге `iroha` CLI.
- Taira уҡырға ғына инеү мөмкинлеге.
- CLI миҫалдары өсөн Taira йәки генерацияланған локаль селтәр өсөн клиент конфигурацияһы.
- Rust миҫалында, проект маҡсатлы селтәр менән бер үк Iroha сығанаҡ ревизияһына ҡуйылған.
- SDK миҫалдары өсөн шул ревизиянан `@iroha/iroha-js` йәки `iroha_python`.

## Аҙымдар {#steps}

### 1. Taira асыҡ ресурсы аша битегеҙ. {#_1-page-through-a-public-taira-resource}

Ресурс юлдары приборҙар һәм тәмәке тикшереү өсөн файҙалы. JSON һорағыҙ, һәр битте бәйләгеҙ һәм яуапты тикшергәндән һуң ҡушымтаға кәрәк булған майҙансыҡтарҙы ғына проекциялағыҙ.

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

Был HTTP интерфейсы `limit` һәм үтә күренмәҫ `next_cursor` менән биттәргә бүлә; уны `null` булғансы үҙгәртмәйенсә `cursor` итеп кире ебәрегеҙ. `total` тик `include_total=true` һораһағыҙ ғына күренә, ә был бөтә яҙмаларҙы тулыһынса ҡарап сығыуҙы талап итә.

### 2. CLI менән коллекцияны фильтрлағыҙ {#_2-filter-a-collection-with-the-cli}

CLI фильтрҙы, проекцияны һәм бит үлсәмен коллекцияның ос нөктәһенә ебәрә һәм бер битте, `{items, next_cursor}`, баҫтыра. `next_cursor`-ҙы `null` булғансы эҙләп барыу өсөн `--all` өҫтәгеҙ.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Фильтрлау биттәргә бүлеүгә тиклем башҡарыла. Һәр коллекция үҙ яландарын ғына ҡабул итә; билдәһеҙ ялан бер нәмәгә лә тап килмәү урынына `invalid_filter` ҡайтара.

Фильтрҙар SQL `WHERE` шарты кеүек уҡыла:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Сағыштырыу операторҙары: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` һәм `not in [...]`; `exists(field)`, `field is null` һәм `field is not null` яландың барлығын тикшерә. Уларҙы `and`, `or`, `not` һәм йәйәләр менән берләштерегеҙ. `metadata.<key>` бер метамәғлүмәт яҙмаһына мөрәжәғәт итә; `display-name` кеүек идентификатор булмаған юл өлөшөн кире апострофтарға алығыҙ. Унарлы һандар теүәл, шуға күрә `10.5` һәм `"10.5"` — бер үк литерал. `!=` һәм `not in` был яланы булмаған рәттәргә лә тап килә.

Һәр коллекция `list` командаһы, шул иҫәптән `ledger asset list`, `tx list` һәм `explorer` командалары, бер үк флагтарҙы ҡабул итә: `--filter` (псевдонимы `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` һәм `--include-total`. `-o jsonl` менән `--all` биттәр килгән һайын һәр юлға бер рәт сығара:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Тотороҡло метамәғлүмәттәр асҡысы буйынса тәртипкә килтереү. {#_3-sort-by-a-stable-metadata-key}

Коллекцияны сортлау асҡыстары иғлан ителгән яландарҙы һәм `metadata.<key>`-ты ҡабул итә; кәмеү тәртибе өсөн асҡыс алдына `-` ҡуйығыҙ. Был асҡысы булмаған рәттәр үҫеү тәртибендә беренсе килә, ә тигеҙ ҡиммәттәр рәттең идентификаторы буйынса урынлаша, шуға күрә коллекция буйынса эҙмә-эҙлекле тултырылған асҡысты ҡулланығыҙ.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` — сервер яғындағы проекция: `--select id,metadata` тик шул яландарҙы ҡайтара, ә билдәһеҙ ялан `invalid_select` ҡайтара. Һайланған һәр ялан тулы рәттәге JSON юлын һаҡлай, шуға күрә актив билдәләмәләрендә `select=id,alias_binding.status` `{"id": …, "alias_binding": {"status": …}}` бирә, ә рәттә булмаған ялан өсөн `null` ҡайтарыла. Ҡул ҡуйылған типлы һорауҙар һәр саҡ тулы элементтарҙы ҡайтара, шуға күрә уларҙың һөҙөмтәләрен юғарылағы кеүек `jq` йәки JavaScript менән клиент яғында проекциялағыҙ.

### 4. Rust итераторға үтә күренмәле курсорҙарҙы үтәргә рөхсәт итегеҙ. {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` бит үлсәмен билдәләй. `list` ҡайтарған итератор киләһе битте серверҙың `next_cursor`-ы менән ағымдағы бит тулыһынса уҡылғандан һуң ғына һорай, ә `take` логик һөҙөмтәне сикләй. Бында `client` — `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` бер битте уның `next_cursor` ҡиммәте менән ҡайтара. `iroha::collections` Torii-ҙың уртаҡ һорау телен ҡабаттан экспортлай, шуға күрә `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` рәүешендә төҙөлгән фильтр Torii уны нисек анализлаһа, тап шулай күрһәтелә һәм тикшерелә. Асинхрон `iroha::client::Client` шул уҡ ысулдарға эйә; уның `list` ысулы `TryStreamExt::try_next` менән уҡыла торған ағымды ҡайтара.

`next_cursor` — үҙенең коллекцияһына, маршрутына, фильтрына, сортлауына һәм агрегатына бәйләнгән үтә күренмәҫ асҡыстар йыйылмаһы позицияһы. Уны бер ҡасан да анализламағыҙ һәм яһамағыҙ, башҡа фильтр йәки сортлау менән ҡабат ҡулланмағыҙ; Torii быны `invalid_cursor` менән кире ҡаға. `limit`, `select` һәм `include_total` биттәр араһында үҙгәрә ала. Биттәр араһында өҫтәлгән йәки бөтөрөлгән рәттәр бер ҡасан да һуңыраҡ биттә бәйләнешһеҙ рәттәрҙең ҡабатланыуына йәки төшөп ҡалыуына килтермәй.

### 5. JSON һорауын ебәреп, рәттәрҙе агрегатлағыҙ {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` шул уҡ идара итеү параметрҙарын JSON объекты рәүешендә ҡабул итә. Уның `filter` параметры программалар төҙөгән JSON формаһын да ҡуллана ала: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` йәки `is_null`) һәм `args` булған төйөндәр. JSON формаһында унарлы һандар `"10.5"` кеүек теүәл юл ҡиммәттәре булып бирелә.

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

`aggregate` параметрын тик `POST` ҡабул итә; ул фильтрланған рәттәрҙе төркөмләй һәм уны `select` менән берләштереп булмай. `having` төркөмдәрҙе фильтрлай, ә `sort` төркөм яландарын һәм метрика псевдонимдарын ҡуллана ала:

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

Функциялар: `count`, `sum`, `min`, `max`, `avg` һәм `distinct_count`. Агрегат иң күбе 8 `group_by` яланын һәм 16 метриканы ҡабул итә. Агрегаттар һәм `include_total` тап килгән бөтә йыйылманы ҡарап сыға, шуға күрә уларҙы кәрәк булғанда ғына һорағыҙ. `total` һәм `count` теүәл; `avg` нулгә ҡарай алты унарлы билдәгә тиклем йәки сумманың масштабына тиклем (ҡайһыһы ҙурыраҡ) түңәрәкләнә.

### 6. Транзакциялар тарихын биттәр буйынса ҡарау {#_6-page-through-transaction-history}

Транзакциялар (`POST /v1/transactions/query`), иҫәп транзакциялары (`/v1/accounts/{account_id}/transactions`), иҫәп хәрәкәттәре (`/v1/accounts/{account_id}/history`), контракт әүҙемлеге (`/v1/contracts/activity`) һәм контракт ваҡиғалары (`/v1/contracts/events`) — тарих коллекциялары. Рәттәр иң яңыһынан башлап килә, ә курсор блок координаталарын һаҡлай, шуға күрә биттәрҙе ҡарағанда раҫланған транзакциялар һуңғы биттәрҙе бер ҡасан да күсермәй. Тарих коллекциялары үҙ сортлауҙы, `include_total=true` һәм агрегатлауҙы кире ҡаға. Фильтрҙың юғары кимәлдәге `and` өлөшөндә `block_height` өсөн түбәнге сик ҡарап сығыуҙы иртәрәк тамамлай:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Һәр биттең ҡарап сығыу бюджеты сикләнгән, шуға күрә һайлаусан фильтр `next_cursor` менән бергә ҡыҫҡа йәки буш бит ҡайтарырға мөмкин; ул `null` булғансы уның буйынса барыуҙы дауам итегеҙ. Әгәр ҡарап сығыу хәүефһеҙ дауамды бирә алғансы бюджетын бөтөрһә, һорау `query_scan_limit_exceeded` хатаһы менән уңышһыҙ тамамлана.

Транзакция рәттәрендә `block_height` һәм `block_index` бар. Исемлек яланы уның теләһә ҡайһы элементы тап килгәндә тап килә, шуға күрә `asset_definition_ids = "<DEFINITION_ID>"` асыҡ инструкциялары, шул иҫәптән мультиҡултамға тәҡдиме эсендәге инструкциялары, был билдәләмәгә һылтанған транзакцияларҙы ҡалдыра. Контракт саҡырыуҙарының активтарға йоғонтоһо был яланға инмәй. Иҫәп хәрәкәттәре `movement_index` өҫтәй, шуға күрә бер транзакцияның бер нисә хәрәкәте биттәргә бәйһеҙ бүленә, һәм фильтрлау өсөн `asset_id` һәм `asset_definition_id` йөрөтә. Контракт ваҡиғалары `block_height`, `output_index` һәм `emission_index` буйынса тәртипкә һалына.

### 7. Блокчейн күҙәткесе ағымдарын уҡыу {#_7-read-explorer-feeds}

Күҙәткес ағымдары `filter`, `select`, `limit` һәм `cursor` менән `GET /v1/explorer/{collection}` һәм `POST /v1/explorer/{collection}/query` маршруттарын ҡуллана. Ағымдар: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` һәм `instructions/latest`. Улар серверҙың билдәләнгән тәртибен һаҡлай, үҙ сортлауҙы, `include_total=true` һәм агрегатлауҙы кире ҡаға, ә ғәҙәттә биткә 25 рәт бирә, иң күбе — 100. Фильтрланған бит дауам менән бергә буш булырға мөмкин, ә курсор тулы фильтрҙы һәм саҡырыусының күренеүсәнлеген бәйләй.

Иҫәптәрҙәге `domain` кеүек ағзалыҡ селекторҙары фильтрҙа ғына ҡулланыла һәм тышҡы конъюнкцияла бер юл тигеҙлеген ҡабул итә:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Ос нөктәләр белешмәһендә](/ba/reference/torii-endpoints.md#collection-queries) һәр ағымдың ағзалыҡ селекторҙары күрһәтелгән.

### 8. SDK аша рөхсәттәрҙе, яҙылыуҙарҙы һәм манифесттарҙы уҡыу {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Ғәмәлдәге рөхсәт рәттәрендә `name` һәм `payload` бар, шул иҫәптән ролдәрҙән мираҫ булып күскән рөхсәттәр ҙә. Яҙылыу пландарында `id`, `provider`, `billing` һәм `pricing` бар; яҙылыуҙар — `id`, `owned_by`, бәләкәй хәрефтәр менән яҙылған `status`, торош яландары, `invoice` һәм `plan` булған яҫы рәттәр. UAID манифест яҙмалары `items` эсендә урынлашҡан һәм маршруттағы UAID буйынса сикләнә. JavaScript, Python, Swift, Kotlin һәм C# SDKs коллекциялар өсөн бер үк һорау параметрҙарын, битте һәм курсор итераторын тәҡдим итә.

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

## Тикшереү {#verify}

Тоғро домен фильтры бары тик `universal.universal` кире ҡайтарырға тейеш. Һөҙөмтәне тикшерегеҙ, ә уңышҡа ирешкән CLI сығыуын ғына иҫәпләмәгеҙ:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Биттәргә бүленгән ҡушымта һорауҙары өсөн шулай уҡ ID-ларҙың биттәр араһында ҡабатланмауын, һоралған логик сиктең бер ҡасан да артмауын һәм кире ҡағылған курсорҙан һуң һорау документлаштырылған контроль нөктәһенән яңынан башланыуын тикшерегеҙ.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Берҙән-бер һорау ҡабатлана торған фильтр, сортлау, биттәрҙе бүлеү йәки алыу параметрҙарын ҡабул итмәй. Был контроллерҙар кәрәк булғанда тейешле исемлек һорауынан файҙаланығыҙ.
- `limit` — дөйөм һөҙөмтә түгел, ә бит үлсәме: кәмендә 1 һәм иң күбе узелдың `torii.app_api_max_list_limit` ҡиммәте (ғәҙәттә 500); Torii-ҙың ғәҙәттәге ҡиммәте — 100. Күберәк уҡыу өсөн `next_cursor`, `--all` йәки SDK итераторы буйынса барығыҙ.
- `invalid_cursor` курсорҙың дөрөҫ формалаштырылмағанын йәки башҡа коллекцияға, маршрутҡа, фильтрға, сортлауға йәки агрегатҡа ҡарағанын аңлата. Һорауҙы яңынан башлағыҙ; үтә күренмәҫ ҡиммәтте төҙәтергә тырышмағыҙ.
- Һайлаусан фильтр null булмаған `next_cursor` менән ҡыҫҡа йәки буш бит ҡайтарырға мөмкин. Ул `null` булғансы уның буйынса барыуҙы дауам итегеҙ.
- `--filter` һәм HTTP `filter` параметры Torii-ҙың текст грамматикаһын ҡабул итә, мәҫәлән, `id = "universal.universal"` йәки `exists(metadata.tier)`. JSON предикат объекты фильтр тексты түгел һәм дөрөҫ булмаған `filter` булараҡ уңышһыҙлыҡҡа осрай; JSON формаһын тик `POST …/query` һорау есеме генә ҡабул итә.
- `(column 17)` кеүек позициялы `invalid_filter` синтаксик хатаны күрһәтә. `&&`, `||` һәм `!` урынына `and`, `or` һәм `not` ҡулланығыҙ, текст ҡиммәттәрен ҡуштырнаҡҡа алығыҙ һәм `display-name` кеүек юл өлөштәрен кире апострофтарға алығыҙ.
- Билдәһеҙ коллекция яланы өсөн `details.expected` ҡабул ителгән яландарҙы һанап сыға, ә `details.hint` булһа, оҡшаш исемде йәки `metadata.<key>` юлын тәҡдим итә. Билдәһеҙ параметр йәки һорау есеме ағзаһы өсөн `invalid_query` ҡабул ителгән исемдәрҙе һанай. CLI был кәңәштәрҙе сығара һәм дөрөҫ булмаған флагтар һәм Torii-ҙың `invalid_*` кире ҡағыуҙары өсөн `4` статусы менән тамамлана.
- `query_scan_limit_exceeded` рәт, төркөм һәм ҡабатланмаҫ ҡиммәт сиктәрен, шулай уҡ хәүефһеҙ дауам бирә алмаған тарих ҡарап сығыуҙарын үҙ эсенә ала. Фильтрҙы тарайтығыҙ, мәҫәлән, тарих коллекцияларында `block_height` сиктәрен ҡулланығыҙ. `query_capacity_exceeded` уҡыуҙың рөхсәт ителгән байт бюджетынан артып киткәнен аңлатырға мөмкин; бәләкәйерәк бит йәки һайлаусаныраҡ һорау ҡулланығыҙ.
- Рәттәргә яңы яландар өҫтәлергә мөмкин; клиентығыҙ белмәгән яландарҙы иғтибарға алмағыҙ.
- Киң, сикләнмәгән һорауҙар узелдарҙың эшен һәм клиент хәтерен арттыра. Ҡулланыусыға яраҡлы логик сик һәм бит үлсәмен ҡуйығыҙ.
- Ҡул ҡуйылған `/v1/query` — исемлектәр API-һы түгел. Ул берлек һорауҙарҙы һәм итерацион һорауҙарҙың фильтрһыҙ бер нисә башланғысын ҡабул итә, ә башҡаларын, мәҫәлән, `FindDomains` йәки `FindAssetDefinitions`-ты, `signed_query_shape_not_admitted` менән кире ҡаға. Коллекция ос нөктәләре, CLI `list` командалары һәм SDK коллекция уҡыусылары бер үк фильтр, сортлау һәм курсор грамматикаһын ҡуллана.

## Сығанаҡ һәм уның менән бәйле документтар {#source-and-related-docs}

- [Ҡуйылған commit-тағы Torii коллекция һорауҙары контракты](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Беркетелгән коммиттағы уртаҡ һорау теле](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Беркетелгән коммиттағы CLI коллекция флагтары](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Ҡуйылған commit-тағы Rust коллекция уҡыуҙары һәм курсор итераторы](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Ҡуйылған commit-тағы ҡултамғалы һорауҙарҙы ҡабул итеү ҡағиҙәләре](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Һорауҙар](/ba/blockchain/queries.md)
- [Һорау буйынса һылтанма](/ba/reference/queries.md)
- [Torii коллекция ос нөктәләре](/ba/reference/torii-endpoints.md#collection-queries)
- [Ваҡиғалар ағымы](/ba/cookbook/stream-events.md)
- [JavaScript һәм TypeScript](/ba/guide/tutorials/javascript.md)
