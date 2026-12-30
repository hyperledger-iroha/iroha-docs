---
translation_locale: hy
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# Query անել գրանցամատյանի վիճակը {#query-ledger-state}

## Արդյունքը {#outcome}

Կարդացեք և պրոյեկտեք Taira-ի JSON ռեսուրսները, ապա օգտագործեք Torii-ի հավաքածուների հարցումները HTTP-ով, CLI-ից և SDKs-ից՝ ֆիլտրերով, դասավորմամբ, սերվերային պրոյեկցիայով, ագրեգատներով, էջի սահմանաչափերով և անթափանց `next_cursor` շարունակմամբ։ Դուք նաև էջ առ էջ կանցնեք գործարքների պատմության և Explorer-ի հոսքերի միջով, իսկ ցուցակների համար չեք օգտագործի ստորագրված տիպավորված հարցումները, որոնք դրանք չեն ֆիլտրում, չեն դասավորում և չեն պրոյեկտում։

## Նախադրյալներ {#prerequisites}

- `curl`, `jq`, Node.js 24, եւ ընթացիկ `iroha` CLI.
- Կարդալ միայն Taira մուտք:
- CLI-ի օրինակների համար՝ հաճախորդի կազմաձևում Taira-ի կամ ստեղծված տեղական ցանցի համար։
- Rust օրինակում, նախագիծը կապված է նույն Iroha աղբյուրի վերանայման հետ, ինչ նպատակային ցանցը:
- SDK-ի օրինակների համար՝ `@iroha/iroha-js` կամ `iroha_python` նույն ռևիզիայից։

## Քայլեր {#steps}

### 1. Գլխավոր էջ Taira հանրային ռեսուրս {#_1-page-through-a-public-taira-resource}

Resource երթուղիները օգտակար են դաշբորդների եւ ծխի ստուգումների համար: Խնդրեք JSON, կապեք յուրաքանչյուր էջը, եւ նախագծեք միայն այն դաշտերը, որոնք պահանջվում են ծրագրի կողմից պատասխանը ստուգելուց հետո։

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

Այս HTTP մակերեսը էջավորում է `limit`-ով և անթափանց `next_cursor`-ով; այն անփոփոխ հետ ուղարկեք որպես `cursor`, մինչև այն դառնա `null`։ `total`-ը հայտնվում է միայն այն դեպքում, երբ պահանջում եք `include_total=true`, ինչը պահանջում է ամբողջական սկանավորում։

### 2. Ֆիլտրեք հավաքածուն CLI-ով {#_2-filter-a-collection-with-the-cli}

CLI-ն ֆիլտրը, պրոյեկցիան և էջի չափն ուղարկում է հավաքածուի վերջնակետին և տպում մեկ էջ՝ `{items, next_cursor}`։ Ավելացրեք `--all`՝ `next_cursor`-ին հետևելու համար, մինչև այն դառնա `null`։

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Ֆիլտրումը տեղի է ունենում մինչև էջավորումը։ Յուրաքանչյուր հավաքածու ընդունում է միայն իր սեփական դաշտերը; անհայտ դաշտը ոչնչի հետ չհամընկնելու փոխարեն վերադարձնում է `invalid_filter`։

Ֆիլտրերը նման են SQL-ի `WHERE` դրույթին․

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Համեմատման օպերատորներն են՝ `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` և `not in [...]`․ `exists(field)`, `field is null` և `field is not null` օպերատորները ստուգում են դաշտի առկայությունը։ Միավորեք դրանք `and`, `or`, `not` օպերատորներով և փակագծերով։ `metadata.<key>`-ը հասցեավորում է մետատվյալների մեկ գրառում․ ուղու այն հատվածը, որը նույնացուցիչ չէ, օրինակ՝ `display-name`, վերցրեք հետադարձ ապաթարցերի մեջ։ Տասնորդական թվերը ճշգրիտ են, ուստի `10.5`-ը և `"10.5"`-ը նույն լիտերալն են։ `!=`-ը և `not in`-ը համընկնում են նաև այն տողերի հետ, որոնցում դաշտը բացակայում է։

Հավաքածուի յուրաքանչյուր `list` հրաման, այդ թվում՝ `ledger asset list`, `tx list` և `explorer` հրամանները, ընդունում է նույն դրոշակները՝ `--filter` (այլանուն՝ `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` և `--include-total`։ `-o jsonl`-ի դեպքում `--all`-ը էջերը ստանալուն պես տպում է յուրաքանչյուր տողում մեկ գրառում․

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Սորտաժել կայուն մեթադատա բանալինով {#_3-sort-by-a-stable-metadata-key}

Հավաքածուի դասավորման բանալիներն ընդունում են հայտարարված դաշտերը և `metadata.<key>`; նվազման կարգի համար բանալուց առաջ դրեք `-`։ Բանալի չունեցող տողերն աճման կարգում դասավորվում են առաջինը, իսկ հավասար արժեքների դեպքում կարգը որոշում է տողի ինքնությունը, ուստի օգտագործեք բանալի, որը հետևողականորեն լրացված է ամբողջ հավաքածուում։

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select`-ը սերվերային պրոյեկցիա է․ `--select id,metadata`-ն վերադարձնում է միայն այդ դաշտերը, իսկ անհայտ դաշտը վերադարձնում է `invalid_select`։ Յուրաքանչյուր ընտրված դաշտ պահպանում է իր JSON ուղին ամբողջական տողից, ուստի ակտիվների սահմանումների վրա `select=id,alias_binding.status`-ը տալիս է `{"id": …, "alias_binding": {"status": …}}`՝ `null` արժեքով այն դաշտի համար, որը տողում բացակայում է։ Ստորագրված տիպավորված հարցումները միշտ վերադարձնում են ամբողջական տարրեր, ուստի դրանց արդյունքները պրոյեկտեք հաճախորդի կողմում `jq`-ով կամ JavaScript-ով, ինչպես վերևում։

### 4. Թող Rust վերարտադրողը հետեւի անչափանցիկ կուրսորներին: {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit`-ը սահմանում է էջի չափը։ `list`-ի վերադարձրած իտերատորը հաջորդ էջը սերվերի `next_cursor`-ով պահանջում է միայն ընթացիկ էջն սպառելուց հետո, իսկ `take`-ը սահմանափակում է տրամաբանական արդյունքը։ Այստեղ `client`-ը `iroha::blocking::Client` է։

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)`-ը վերադարձնում է մեկ էջ՝ իր `next_cursor`-ով։ `iroha::collections`-ը վերաարտահանում է Torii-ի ընդհանուր հարցումների լեզուն, ուստի `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` ձևով կառուցված ֆիլտրը ներկայացվում և վավերացվում է ճիշտ այնպես, ինչպես Torii-ն է այն վերլուծում։ Ասինխրոն `iroha::client::Client`-ն ունի նույն մեթոդները․ դրա `list`-ը վերադարձնում է հոսք, որը կարդում եք `TryStreamExt::try_next`-ով։

`next_cursor`-ը բանալիների հավաքածուի անթափանց դիրք է, որը կապված է իր հավաքածուին, ուղուն, ֆիլտրին, դասավորմանը և ագրեգատին։ Երբեք մի՛ վերլուծեք կամ մի՛ ստեղծեք այն ձեռքով և մի՛ օգտագործեք այն այլ ֆիլտրով կամ դասավորմամբ․ Torii-ն դա մերժում է `invalid_cursor`-ով։ `limit`-ը, `select`-ը և `include_total`-ը կարող են փոխվել էջերի միջև։ Էջերի միջև ավելացված կամ հեռացված տողերը երբեք չեն ստիպում հաջորդ էջին կրկնել կամ բաց թողնել չառնչվող տողեր։

### 5. Ուղարկեք JSON հարցում և ագրեգացրեք տողերը {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query`-ն ընդունում է կառավարման նույն պարամետրերը JSON օբյեկտի տեսքով։ Դրա `filter`-ը կարող է օգտագործել նաև JSON ձևը, որը կառուցում են ծրագրերը․ `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` կամ `is_null`) և `args` ունեցող հանգույցներ։ JSON ձևում տասնորդական թվերը ճշգրիտ տողային արժեքներ են, օրինակ՝ `"10.5"`։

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

Միայն `POST`-ն է ընդունում `aggregate`-ը, որը խմբավորում է ֆիլտրված տողերը և չի կարող համակցվել `select`-ի հետ։ `having`-ը ֆիլտրում է խմբերը, իսկ `sort`-ը կարող է օգտագործել խմբի դաշտերը և չափանիշների այլանունները․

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

Ֆունկցիաներն են՝ `count`, `sum`, `min`, `max`, `avg` և `distinct_count`։ Ագրեգատն ընդունում է առավելագույնը 8 `group_by` դաշտ և 16 չափանիշ։ Ագրեգատները և `include_total`-ը սկանավորում են համընկնումների ամբողջ բազմությունը, ուստի պահանջեք դրանք միայն անհրաժեշտության դեպքում։ `total`-ը և `count`-ը ճշգրիտ են․ `avg`-ը կլորացվում է դեպի զրո՝ վեց տասնորդական նիշի կամ գումարի մասշտաբի ճշտությամբ, որն ավելի մեծ է։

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

Explorer-ի հոսքերն օգտագործում են `GET /v1/explorer/{collection}` և `POST /v1/explorer/{collection}/query`՝ `filter`, `select`, `limit` և `cursor` պարամետրերով։ Հոսքերն են՝ `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` և `instructions/latest`։ Դրանք պահպանում են սերվերի ֆիքսված կարգը, մերժում են հատուկ դասավորումը, `include_total=true`-ը և ագրեգացումը, և լռելյայն վերադարձնում են 25 տող մեկ էջում՝ առավելագույնը 100։ Ֆիլտրված էջը կարող է դատարկ լինել շարունակությամբ, և կուրսորը կապում է ամբողջական ֆիլտրը և կանչողի տեսանելիությունը։

Անդամակցության սելեկտորները, օրինակ՝ հաշիվների `domain`-ը, միայն ֆիլտրման համար են և ընդունում են մեկ տողային հավասարություն արտաքին կոնյունկցիայում․

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Վերջնակետերի տեղեկատուն](/hy/reference/torii-endpoints.md#collection-queries) թվարկում է յուրաքանչյուր հոսքի անդամակցության սելեկտորները։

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

## Փորձարկել {#verify}

Դոմենի ճշգրիտ ֆիլտրը պետք է վերադարձնի միայն `universal.universal` ։ Փորձեք ստուգել արդյունքը, այլ ոչ թե հաշվարկել հաջողված CLI ելք միայն.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Էջավորված հավելվածային հարցումների համար ստուգեք նաև, որ ID-ները չեն կրկնվում էջերի միջև, պահանջված տրամաբանական սահմանը երբեք չի գերազանցվում, և մերժված կուրսորից հետո հարցումը վերսկսվում է փաստաթղթավորված ստուգման կետից։

## Խնդիրների լուծում {#troubleshooting}

- Միավոր հարցումը չի ընդունում կրկնվող ֆիլտրի, կարգավորման, էջայնացման կամ վերցնելու պարամետրերը: Օգտագործեք համապատասխան ցուցակի հարցումը, երբ այդ վերահսկողությունները անհրաժեշտ են:
- `limit`-ը էջի չափն է, ոչ թե ընդհանուր արդյունքը: առնվազն 1 և առավելագույնը հանգույցի `torii.app_api_max_list_limit` (լռելյայն 500); Torii-ի լռելյայն արժեքը 100 է։ Ավելին կարդալու համար հետևեք `next_cursor`-ին, `--all`-ին կամ SDK-ի իտերատորին։
- `invalid_cursor`-ը նշանակում է, որ կուրսորը սխալ է ձևավորված կամ պատկանում է այլ հավաքածուի, ուղու, ֆիլտրի, դասավորման կամ ագրեգատի։ Վերսկսեք հարցումը․ մի՛ փորձեք ուղղել անթափանց արժեքը։
- Ընտրողական ֆիլտրը կարող է վերադարձնել կարճ կամ դատարկ էջ ոչ դատարկ `next_cursor`-ով։ Շարունակեք հետևել դրան, մինչև այն դառնա `null`։
- `--filter`-ը և HTTP `filter` պարամետրն ընդունում են Torii-ի տեքստային քերականությունը, օրինակ՝ `id = "universal.universal"` կամ `exists(metadata.tier)`։ JSON պրեդիկատի օբյեկտը ֆիլտրի տեքստ չէ և ձախողվում է որպես անվավեր `filter`․ JSON ձևն ընդունում է միայն `POST …/query`-ի մարմինը։
- `invalid_filter`-ը՝ `(column 17)` նման դիրքով, ցույց է տալիս շարահյուսական սխալ։ Օգտագործեք `and`, `or` և `not`՝ `&&`, `||` և `!`-ի փոխարեն, տեքստային արժեքները վերցրեք չակերտների մեջ, իսկ `display-name`-ի նման ուղու հատվածները՝ հետադարձ ապաթարցերի մեջ։
- Հավաքածուի անհայտ դաշտի դեպքում `details.expected`-ը թվարկում է ընդունելի դաշտերը, իսկ `details.hint`-ը, եթե առկա է, առաջարկում է նման անուն կամ `metadata.<key>` ուղի։ Անհայտ պարամետրի կամ մարմնի անդամի դեպքում `invalid_query`-ն թվարկում է ընդունելի անունները։ CLI-ն տպում է այս հուշումները և ավարտվում է `4` կարգավիճակով անվավեր դրոշակների և Torii-ի `invalid_*` մերժումների դեպքում։
- `query_scan_limit_exceeded`-ը ներառում է տողերի, խմբերի և տարբեր արժեքների սահմանաչափերը, ինչպես նաև պատմության սկանավորումները, որոնք չեն կարող անվտանգ շարունակություն տալ։ Նեղացրեք ֆիլտրը, օրինակ՝ պատմության հավաքածուներում `block_height`-ի սահմաններով։ `query_capacity_exceeded`-ը կարող է նշանակել, որ ընթերցումը գերազանցել է իրեն թույլատրված բայթային բյուջեն․ օգտագործեք ավելի փոքր էջ կամ ավելի ընտրողական հարցում։
- Տողերը կարող են նոր դաշտեր ստանալ․ անտեսեք այն դաշտերը, որոնք ձեր հաճախորդը չգիտի։
- Լայն, անսահմանափակ հարցումները մեծացնում են հանգույցների աշխատանքը և հաճախորդի հիշողության օգտագործումը։ Սահմանեք սպառողին համապատասխան տրամաբանական սահման և էջի չափ։
- Ստորագրված `/v1/query`-ն ցուցակագրման API չէ։ Այն ընդունում է եզակի հարցումներ և առանց ֆիլտրի իտերացվող հարցումների մի քանի մեկնարկ, իսկ մյուսները, օրինակ՝ `FindDomains`-ը կամ `FindAssetDefinitions`-ը, մերժում է `signed_query_shape_not_admitted`-ով։ Հավաքածուների վերջնակետերը, CLI-ի `list` հրամանները և SDK-ի հավաքածուների ընթերցիչները օգտագործում են ֆիլտրի, դասավորման և կուրսորի նույն քերականությունը։

## Աղբյուրը եւ դրա հետ կապված փաստաթղթերը {#source-and-related-docs}

- [Torii-ի հավաքածուների հարցումների պայմանագիրը ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Ընդհանուր հարցումների լեզուն ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [CLI-ի հավաքածուների դրոշակները ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Rust-ի հավաքածուների ընթերցումները և կուրսորի իտերատորը ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Ստորագրված հարցումների ընդունումը ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Հարցումներ](/hy/blockchain/queries.md)
- [Հարցման հղում](/hy/reference/queries.md)
- [Torii-ի հավաքածուների վերջնակետերը](/hy/reference/torii-endpoints.md#collection-queries)
- [Հոսքային իրադարձություններ](/hy/cookbook/stream-events.md)
- [JavaScript եւ TypeScript](/hy/guide/tutorials/javascript.md)
