---
translation_locale: ba
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+claude-opus-5-5
---

# Реестр торошон уҡыу {#query-ledger-state}

## Һөҙөмтә {#outcome}

Фильтрлау, сортлау, ҡырҙарҙы һайлау һәм биттәргә бүлеү мөмкинлектәрен ҡулланып, домендарҙы, аккаунттарҙы, активтарҙы, NFT һәм транзакцияларҙы уҡығыҙ. Һеҙ HTTP аша, CLI-ҙа һәм Rust телендә бер үк уҡыу һорауҙары телен ҡулланырһығыҙ һәм ҡул ҡуйылған уҡыу һорауы менән айырым яҙмаларҙы уҡырһығыҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq`, Node.js 24 һәм `iroha` CLI-ының ағымдағы версияһы.
- Taira-ла уҡыу хоҡуғы ғына.
- CLI һәм Rust миҫалдары өсөн Taira йәки үҙегеҙ булдырған [локаль селтәр](/ba/get-started/launch-iroha.md) менән эшләүгә көйләнгән клиент конфигурацияһы.
- Rust миҫалы өсөн — маҡсатлы селтәрҙә ҡулланылған Iroha сығанаҡ коды редакцияһына беркетелгән проект.
- SDK миҫалдары өсөн шул ревизиянан `@iroha/iroha-js` йәки `iroha_python`.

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

Функциялар: `count`, `sum`, `min`, `max`, `avg` һәм `distinct_count`. Агрегат иң күбе 8 `group_by` яланын һәм 16 метриканы ҡабул итә. Агрегаттар һәм `include_total` тап килгән бөтә йыйылманы ҡарап сыға, шуға күрә уларҙы кәрәк булғанда ғына һорағыҙ. `total` һәм `count` теүәл; `avg` нулгә ҡарай алты унарлы билдәгә тиклем йәки сумманың масштабына тиклем (ҡайһыһы ҙурыраҡ) түңәрәкләнә.

`POST …/query` шул уҡ идара итеү параметрҙарын JSON объекты рәүешендә ҡабул итә. Уның `filter` параметры программалар төҙөгән JSON формаһын да ҡуллана ала: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` йәки `is_null`) һәм `args` булған төйөндәр. JSON формаһында унарлы һандар `"10.5"` кеүек теүәл юл ҡиммәттәре булып бирелә.

### 2. CLI аша фильтрлау һәм пакетлап эшкәртеү {#_2-filter-and-batch-with-the-cli}

CLI-ҙың `list` командалары шул уҡ идара итеү параметрҙарын команда параметрҙары итеп ҡабул итә:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Сағыштырыу операторҙары: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` һәм `not in [...]`; `exists(field)`, `field is null` һәм `field is not null` яландың барлығын тикшерә. Уларҙы `and`, `or`, `not` һәм йәйәләр менән берләштерегеҙ. `metadata.<key>` бер метамәғлүмәт яҙмаһына мөрәжәғәт итә; `display-name` кеүек идентификатор булмаған юл өлөшөн кире апострофтарға алығыҙ. Унарлы һандар теүәл, шуға күрә `10.5` һәм `"10.5"` — бер үк литерал. `!=` һәм `not in` был яланы булмаған рәттәргә лә тап килә.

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

Коллекцияны сортлау асҡыстары иғлан ителгән яландарҙы һәм `metadata.<key>`-ты ҡабул итә; кәмеү тәртибе өсөн асҡыс алдына `-` ҡуйығыҙ. Был асҡысы булмаған рәттәр үҫеү тәртибендә беренсе килә, ә тигеҙ ҡиммәттәр рәттең идентификаторы буйынса урынлаша, шуға күрә коллекция буйынса эҙмә-эҙлекле тултырылған асҡысты ҡулланығыҙ.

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

`next_cursor` — үҙенең коллекцияһына, маршрутына, фильтрына, сортлауына һәм агрегатына бәйләнгән үтә күренмәҫ асҡыстар йыйылмаһы позицияһы. Уны бер ҡасан да анализламағыҙ һәм яһамағыҙ, башҡа фильтр йәки сортлау менән ҡабат ҡулланмағыҙ; Torii быны `invalid_cursor` менән кире ҡаға. `limit`, `select` һәм `include_total` биттәр араһында үҙгәрә ала. Биттәр араһында өҫтәлгән йәки бөтөрөлгән рәттәр бер ҡасан да һуңыраҡ биттә бәйләнешһеҙ рәттәрҙең ҡабатланыуына йәки төшөп ҡалыуына килтермәй.

### 5. Ҡул ҡуйылған уҡыу һорауы менән бер яҙманы уҡыу {#_5-read-one-record-with-a-signed-query}

`account get` һәм `ledger asset get` кеүек командалар бер яҙма өсөн ҡул ҡуйылған уҡыу һорауын ебәрә. `ledger query stdin` теләһә ниндәй хупланған уҡыу һорауын, мәҫәлән, селтәр параметрҙарын алыу һорауын, JSON форматында ебәрә:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Ҡултамға селтәргә һеҙҙең аккаунт ҡына уҡырға хоҡуҡлы мәғлүмәттәрҙе ҡайтарырға мөмкинлек бирә. Уҡыу һорауҙарының төрҙәре [уҡыу һорауҙары буйынса белешмәлә](/ba/reference/queries.md) килтерелгән.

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

Күҙәткес ағымдары `filter`, `select`, `limit` һәм `cursor` менән `GET /v1/explorer/{collection}` һәм `POST /v1/explorer/{collection}/query` маршруттарын ҡуллана. Ағымдар: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` һәм `instructions/latest`. Улар серверҙың билдәләнгән тәртибен һаҡлай, үҙ сортлауҙы, `include_total=true` һәм агрегатлауҙы кире ҡаға, ә ғәҙәттә биткә 25 рәт бирә, иң күбе — 100, ә `blocks` өсөн — 1 000. Фильтрланған бит дауам менән бергә буш булырға мөмкин, ә курсор тулы фильтрҙы һәм саҡырыусының күренеүсәнлеген бәйләй.

Иҫәптәрҙәге `domain` кеүек ағзалыҡ селекторҙары фильтрҙа ғына ҡулланыла һәм тышҡы конъюнкцияла бер юл тигеҙлеген ҡабул итә:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Ос нөктәләр белешмәһендә](/ba/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) һәр ағымдың ағзалыҡ селекторҙары күрһәтелгән.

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
- `--filter` һәм HTTP `filter` параметры Torii-ҙың текст грамматикаһын ҡабул итә, мәҫәлән, `id = "universal.universal"` йәки `exists(metadata.tier)`. JSON предикат объекты фильтр тексты түгел һәм дөрөҫ булмаған `filter` булараҡ уңышһыҙлыҡҡа осрай; JSON формаһын тик `POST …/query` һорау есеме генә ҡабул итә.
- `signed_query_shape_not_admitted` ҡул ҡуйылған уҡыу һорауында исемлек һоралғанын аңлата. Уның урынына коллекция командаһын ҡулланығыҙ. Ҡул ҡуйылған уҡыу һорауҙары бер яҙмаға ҡағылышлы төрҙәрҙе һәм бер нисә тулы ID исемлеген ҡабул итә.
- `query_scan_limit_exceeded` рәт, төркөм һәм ҡабатланмаҫ ҡиммәт сиктәрен, шулай уҡ хәүефһеҙ дауам бирә алмаған тарих ҡарап сығыуҙарын үҙ эсенә ала. Фильтрҙы тарайтығыҙ, мәҫәлән, тарих коллекцияларында `block_height` сиктәрен ҡулланығыҙ. `query_capacity_exceeded` уҡыуҙың рөхсәт ителгән байт бюджетынан артып киткәнен аңлатырға мөмкин; бәләкәйерәк бит йәки һайлаусаныраҡ һорау ҡулланығыҙ.
- Рәттәргә яңы яландар өҫтәлергә мөмкин; клиентығыҙ белмәгән яландарҙы иғтибарға алмағыҙ.
- Асыҡ төйөн ҡул ҡуйылмаған һорауға асыҡ мәғлүмәттәрҙе генә ҡайтара. Юлдың күренмәүенә объекттың булмауы түгел, ә мәғлүмәттәрҙе күрһәтеү ҡағиҙәһе сәбәпсе булыуы мөмкин.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммиттағы коллекцияны уҡыу һорауҙары спецификацияһы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Беркетелгән коммитта ҡул ҡуйылған уҡыу һорауының JSON форматы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Беркетелгән коммиттағы уртаҡ һорау теле](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Беркетелгән коммиттағы CLI коллекция флагтары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Ҡуйылған commit-тағы Rust коллекция уҡыуҙары һәм курсор итераторы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Беркетелгән коммитта Rust телендә коллекцияны уҡыу һорауы миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Уҡыу һорауҙары](/ba/blockchain/queries.md)
- [Уҡыу һорауҙары буйынса белешмә](/ba/reference/queries.md)
- [Torii коллекция ос нөктәләре](/ba/reference/torii-endpoints.md#collection-queries)
- [Ваҡиғалар ағымы](/ba/cookbook/stream-events.md)
- [JavaScript һәм TypeScript](/ba/guide/tutorials/javascript.md)
