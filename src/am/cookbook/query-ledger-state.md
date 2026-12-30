---
translation_locale: am
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# መጠይቅ blockchain መዝገብ ሁኔታ {#query-ledger-state}

## ውጤት {#outcome}

የTaira JSON ግብዓቶችን ያንብቡ እና መስኮችን ይምረጡ፤ ከዚያም የTorii ስብስብ መጠይቆችን በHTTP፣ ከCLI እና ከSDKs በማጣሪያዎች፣ በመደርደር፣ በአገልጋይ በኩል በሚደረግ የመስክ ምርጫ፣ በድምር ውጤቶች፣ በገጽ ገደቦች እና ግልጽ ባልሆነ የ`next_cursor` ቀጣይነት ይጠቀሙ። እንዲሁም የግብይት ታሪክን እና የExplorer ምግቦችን ገጽ በገጽ ያስሳሉ፤ ዝርዝሮችንም ከተፈረሙ ዓይነት ያላቸው መጠይቆች ያርቃሉ፤ እነዚህ አያጣሩም፣ አይደረድሩም፣ መስኮችንም አይመርጡም።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ Node.js 24፣ እና የአሁኑ `iroha` CLI።
- ተነባቢ ብቻ Taira መዳረሻ።
- ለ CLI ምሳሌዎች፣ የደንበኛ ውቅር ለ Taira ወይም ለመነጨ የአካባቢ አውታረ መረብ።
- ለ Rust ምሳሌ፣ ከዒላማው አውታረ መረብ ጋር በተመሳሳዩ Iroha ምንጭ ክለሳ ላይ የተሰካ ፕሮጀክት።
- ለSDK ምሳሌዎች፣ ከዚያው ክለሳ የተገኘ `@iroha/iroha-js` ወይም `iroha_python`።

## እርምጃዎች {#steps}

### 1. ገጽ በይፋዊ Taira ምንጭ በኩል {#_1-page-through-a-public-taira-resource}

የመርጃ መንገዶች ለዳሽቦርዶች እና ለጭስ ፍተሻዎች ጠቃሚ ናቸው። JSON ን ይጠይቁ፣ እያንዳንዱን ገጽ ያስሩ እና ምላሹን ካረጋገጡ በኋላ አፕሊኬሽኑ የሚፈልጓቸውን መስኮች ብቻ ያዘጋጁ።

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

ይህ HTTP ወለል በ`limit` እና ግልጽ ባልሆነ `next_cursor` ገጽ በገጽ ይመልሳል፤ `null` እስኪሆን ድረስ ሳይቀይሩት እንደ `cursor` መልሰው ይላኩት። `total` የሚታየው `include_total=true` ሲጠይቁ ብቻ ነው፣ ይህም ሙሉ ቅኝት ይጠይቃል።

### 2. ስብስብን በ CLI ያጣሩ {#_2-filter-a-collection-with-the-cli}

CLI ማጣሪያውን፣ የመስክ ምርጫውን (projection) እና የገጽ መጠኑን ወደ ስብስቡ የመጨረሻ ነጥብ ይልካል እና አንድ ገጽ፣ `{items, next_cursor}`፣ ያትማል። `next_cursor` `null` እስኪሆን ድረስ ለመከተል `--all` ያክሉ።

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

ማጣራት የሚከናወነው ገጽ በገጽ ከመከፋፈሉ በፊት ነው። እያንዳንዱ ስብስብ የራሱን መስኮች ብቻ ይቀበላል፤ ያልታወቀ መስክ ምንም ከማያዛምድ ውጤት ይልቅ `invalid_filter` ይመልሳል።

እንደ SQL `WHERE` አንቀጽ የሚነበብ ማጣሪያ:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

የንጽጽር ኦፕሬተሮቹ `=`፣ `!=`፣ `<`፣ `<=`፣ `>`፣ `>=`፣ `in [...]` እና `not in [...]` ናቸው፤ `exists(field)`፣ `field is null` እና `field is not null` መኖርን ይፈትሻሉ። በ`and`፣ `or`፣ `not` እና በቅንፎች ያጣምሯቸው። `metadata.<key>` አንድ የሜታዳታ ግቤትን ያመለክታል፤ እንደ `display-name` ያለ መለያ ስም ያልሆነን የዱካ ክፍል በግራቭ አክሰንት ምልክቶች ይክበቡ። አስርዮሽ ቁጥሮች ትክክለኛ ናቸው፤ ስለዚህ `10.5` እና `"10.5"` አንድ ዓይነት ቀጥተኛ እሴት ናቸው። `!=` እና `not in` መስኩ የሌላቸውን ረድፎችም ያዛምዳሉ።

`ledger asset list`፣ `tx list` እና የ`explorer` ትዕዛዞችን ጨምሮ እያንዳንዱ የስብስብ `list` ትዕዛዝ ተመሳሳይ የትዕዛዝ አማራጮችን ይቀበላል፦ `--filter` (ተለዋጭ ስም `--where`)፣ `--sort`፣ `--select`፣ `--limit`፣ `--cursor`፣ `--all` እና `--include-total`። በ`-o jsonl`፣ `--all` ገጾች ሲደርሱ በእያንዳንዱ መስመር አንድ ረድፍ ያትማል፦

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. በተረጋጋ ሜታዳታ ቁልፍ ደርድር {#_3-sort-by-a-stable-metadata-key}

የስብስብ የመደርደር ቁልፎች የተገለጹ መስኮችን እና `metadata.<key>`ን ይቀበላሉ፤ ለቁልቁል (descending) ቅደም ተከተል ቁልፉን በ`-` ቅድመ ቅጥያ ያድርጉ። ቁልፉ የሌላቸው ረድፎች በሽቅብ (ascending) ቅደም ተከተል መጀመሪያ ይደረደራሉ፣ እኩል የሆኑ ረድፎችም የረድፍ ማንነትን ይከተላሉ፤ ስለዚህ በስብስቡ ውስጥ በቋሚነት የሚሞላ ቁልፍ ይጠቀሙ።

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` በአገልጋይ በኩል የሚደረግ የመስክ ምርጫ ነው፦ `--select id,metadata` እነዚያን መስኮች ብቻ ይመልሳል፤ ያልታወቀ መስክ ደግሞ `invalid_select` ይመልሳል። እያንዳንዱ የተመረጠ መስክ ከሙሉው ረድፍ ያለውን የJSON ዱካ ይይዛል፤ ስለዚህ በንብረት ፍቺዎች ላይ `select=id,alias_binding.status` `{"id": …, "alias_binding": {"status": …}}` ያስገኛል፤ ረድፉ ለሌለው መስክ `null` ይሆናል። የተፈረሙ ዓይነት ያላቸው መጠይቆች ሁልጊዜ ሙሉ እቃዎችን ይመልሳሉ፤ ስለዚህ ውጤቶቻቸውን ከላይ እንደተገለጸው በ`jq` ወይም በJavaScript በደንበኛው በኩል ይምረጡ።

### 4. Rust ተደጋጋሚው ግልጽ ያልሆኑ ጠቋሚዎችን ይከተል {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` የገጽ መጠኑን ያዘጋጃል። በ`list` የሚመለሰው ተደጋጋሚ (iterator) የአሁኑ ገጽ ሙሉ በሙሉ ከተነበበ በኋላ ብቻ የሚቀጥለውን ገጽ በአገልጋዩ `next_cursor` ይጠይቃል፣ `take` ደግሞ አመክንዮአዊ ውጤቱን ይገድባል። እዚህ `client` `iroha::blocking::Client` ነው።

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` አንድ ገጽን ከ`next_cursor`ው ጋር ይመልሳል። `iroha::collections` የTorii የጋራ የመጠይቅ ቋንቋን እንደገና ወደ ውጭ ያቀርባል፤ ስለዚህ እንደ `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` የተገነባ ማጣሪያ Torii በሚተነትነው መንገድ በትክክል ይቀርባል እና ይረጋገጣል። አሲንክሮናዊው `iroha::client::Client` ተመሳሳይ ዘዴዎች አሉት፤ የእሱ `list` በ`TryStreamExt::try_next` የሚያነቡትን ዥረት ይመልሳል።

`next_cursor` ከስብስቡ፣ ከዱካው፣ ከማጣሪያው፣ ከመደርደሩ እና ከድምሩ ጋር የታሰረ ግልጽ ያልሆነ የቁልፍ ስብስብ አቀማመጥ ነው። በጭራሽ አይተንትኑት ወይም በራስዎ አይፍጠሩት፤ በተለየ ማጣሪያ ወይም መደርደርም እንደገና አይጠቀሙበት፤ Torii ያንን በ`invalid_cursor` ውድቅ ያደርጋል። `limit`፣ `select` እና `include_total` በገጾች መካከል ሊለወጡ ይችላሉ። በገጾች መካከል የሚጨመሩ ወይም የሚወገዱ ረድፎች ቀጣይ ገጽ ተዛማጅ ያልሆኑ ረድፎችን እንዲደግም ወይም እንዲዘል ፈጽሞ አያደርጉም።

### 5. የJSON መጠይቅ ይላኩ እና ረድፎችን ያሰባስቡ {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` ተመሳሳዮቹን መቆጣጠሪያዎች እንደ JSON ነገር ይቀበላል። የእሱ `filter` ፕሮግራሞች የሚገነቡትን የJSON ቅርጽም ሊጠቀም ይችላል፦ `op` (`and`፣ `or`፣ `not`፣ `eq`፣ `ne`፣ `lt`፣ `lte`፣ `gt`፣ `gte`፣ `in`፣ `nin`፣ `exists` ወይም `is_null`) እና `args` ያሏቸው ኖዶች። በJSON ቅርጽ ውስጥ ያሉ አስርዮሽ ቁጥሮች እንደ `"10.5"` ያሉ ትክክለኛ ሕብረቁምፊዎች ናቸው።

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

`aggregate`ን የሚቀበለው `POST` ብቻ ነው፤ የተጣሩትን ረድፎች በቡድን ያደራጃል፤ ከ`select` ጋርም ሊጣመር አይችልም። `having` ቡድኖቹን ያጣራል፤ `sort` ደግሞ የቡድን መስኮችን እና የመለኪያ ተለዋጭ ስሞችን ሊጠቀም ይችላል፦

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

ተግባራቱ `count`፣ `sum`፣ `min`፣ `max`፣ `avg` እና `distinct_count` ናቸው። ድምር ቢበዛ 8 `group_by` መስኮችን እና 16 መለኪያዎችን ይወስዳል። ድምሮች እና `include_total` ሙሉውን የሚዛመድ ስብስብ ይቃኛሉ፤ ስለዚህ የሚያስፈልጉዎት ጊዜ ብቻ ይጠይቋቸው። `total` እና `count` ትክክለኛ ናቸው፤ `avg` በስድስት የአስርዮሽ ቦታዎች ወይም በድምሩ ልኬት፣ ከሁለቱ በሚበልጠው፣ ወደ ዜሮ ያጠጋጋል።

### 6. የግብይት ታሪክን ገጽ በገጽ ያስሱ {#_6-page-through-transaction-history}

ግብይቶች (`POST /v1/transactions/query`)፣ የመለያ ግብይቶች (`/v1/accounts/{account_id}/transactions`)፣ የመለያ እንቅስቃሴዎች (`/v1/accounts/{account_id}/history`)፣ የኮንትራት እንቅስቃሴ (`/v1/contracts/activity`) እና የኮንትራት ክስተቶች (`/v1/contracts/events`) የታሪክ ስብስቦች ናቸው። ረድፎች አዲሶቹ ቀድመው ይመጣሉ፤ ጠቋሚውም የብሎክ መጋጠሚያዎችን ይይዛል፤ ስለዚህ ገጽ በገጽ በሚያስሱበት ጊዜ ኮሚት የሚደረጉ ግብይቶች ቀጣይ ገጾችን ፈጽሞ አያንሸራትቱም። የታሪክ ስብስቦች ብጁ መደርደርን፣ `include_total=true`ን እና ድምርን ውድቅ ያደርጋሉ። በማጣሪያው ከፍተኛ ደረጃ `and` ውስጥ በ`block_height` ላይ ያለ ዝቅተኛ ወሰን ቅኝቱን ቀድሞ ያበቃል፦

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

እያንዳንዱ ገጽ የተገደበ የቅኝት በጀት አለው፤ ስለዚህ መራጭ ማጣሪያ ከ`next_cursor` ጋር አጭር ወይም ባዶ ገጽ ሊመልስ ይችላል፤ `null` እስኪሆን ድረስ መከተሉን ይቀጥሉ። ቅኝቱ ደህንነቱ የተጠበቀ ቀጣይነት ከመስጠቱ በፊት በጀቱን ከጨረሰ ጥያቄው በ`query_scan_limit_exceeded` አይሳካም።

የግብይት ረድፎች `block_height` እና `block_index` ይይዛሉ። የዝርዝር መስክ የትኛውም አባሉ ሲዛመድ ይዛመዳል፤ ስለዚህ `asset_definition_ids = "<DEFINITION_ID>"` በባለብዙ ፊርማ ሀሳብ ውስጥ ያሉ መመሪያዎችን ጨምሮ ግልጽ መመሪያዎቻቸው ያንን ፍቺ የሚጠቅሱ ግብይቶችን ያስቀራል። የኮንትራት ጥሪዎች የንብረት ውጤቶች በዚህ መስክ ውስጥ የሉም። የመለያ እንቅስቃሴዎች `movement_index` ይጨምራሉ፤ ስለዚህ የአንድ ግብይት በርካታ እንቅስቃሴዎች ለብቻቸው በገጽ ይከፋፈላሉ፤ ለማጣሪያም `asset_id` እና `asset_definition_id` ይይዛሉ። የኮንትራት ክስተቶች በ`block_height`፣ `output_index` እና `emission_index` ይደረደራሉ።

### 7. የExplorer ምግቦችን ያንብቡ {#_7-read-explorer-feeds}

የExplorer ምግቦች `GET /v1/explorer/{collection}`ን እና `POST /v1/explorer/{collection}/query`ን ከ`filter`፣ `select`፣ `limit` እና `cursor` ጋር ይጠቀማሉ። ምግቦቹ `accounts`፣ `domains`፣ `asset-definitions`፣ `assets`፣ `nfts`፣ `rwas`፣ `blocks`፣ `transactions`፣ `transactions/latest`፣ `instructions` እና `instructions/latest` ናቸው። ቋሚ የአገልጋይ ቅደም ተከተል ይጠብቃሉ፤ ብጁ መደርደርን፣ `include_total=true`ን እና ድምርን ውድቅ ያደርጋሉ፤ በነባሪ በገጽ 25 ረድፎችን ይሰጣሉ፤ ከፍተኛው 100 ነው። የተጣራ ገጽ ከቀጣይነት ጋር ባዶ ሊሆን ይችላል፤ ጠቋሚውም ሙሉውን ማጣሪያ እና የጠሪውን ታይነት ያስራል።

እንደ መለያዎች ላይ ያለው `domain` ያሉ የአባልነት መራጮች ለማጣሪያ ብቻ ናቸው፤ በውጫዊው ጥምረት ውስጥ አንድ የሕብረቁምፊ እኩልነት ይቀበላሉ፦

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[የመገናኛ ነጥብ ማጣቀሻው](/am/reference/torii-endpoints.md#collection-queries) የእያንዳንዱን ምግብ የአባልነት መራጮች ይዘረዝራል።

### 8. ፈቃዶችን፣ የደንበኝነት ምዝገባዎችን እና ማኒፌስቶችን ከSDK ያንብቡ {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

ውጤታማ የፈቃድ ረድፎች ከሚናዎች የተወረሱ ስጦታዎችን ጨምሮ `name` እና `payload` ይይዛሉ። የደንበኝነት ዕቅዶች `id`፣ `provider`፣ `billing` እና `pricing` ይይዛሉ፤ የደንበኝነት ምዝገባዎች `id`፣ `owned_by`፣ በትንሽ ፊደል የተጻፈ `status`፣ የሁኔታ መስኮች፣ `invoice` እና `plan` ያሏቸው ጠፍጣፋ ረድፎች ናቸው። የUAID ማኒፌስት መዝገቦች በዱካው ውስጥ ባለው UAID ወሰን ተገድበው በ`items` ውስጥ ይገኛሉ። የJavaScript፣ Python፣ Swift፣ Kotlin እና C# SDKs ለስብስቦች ተመሳሳይ የመጠይቅ መቆጣጠሪያዎችን፣ ገጽን እና የጠቋሚ ተደጋጋሚን ያቀርባሉ።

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

## አረጋግጥ {#verify}

ትክክለኛው የጎራ ማጣሪያ `universal.universal` ብቻ መመለስ አለበት። የተሳካ CLI መውጫን ብቻውን ከመቁጠር ይልቅ ውጤቱን ያረጋግጡ

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

ለገጽ አፕሊኬሽን መጠይቆች፣ እንዲሁም መታወቂያዎች በገጾች ላይ እንደማይደገሙ፣ የተጠየቀው አመክንዮአዊ ገደብ በጭራሽ እንደማያልፍ እና ውድቅ የተደረገ ጠቋሚ በሰነድ ከተመዘገበ የፍተሻ ነጥብ እንደገና እንደሚጀምር ይሞክሩ።

## መላ ፍለጋ {#troubleshooting}

- ነጠላ መጠይቅ ሊደጋገም የሚችል ማጣሪያ፣ መደርደር፣ ገጽ አወጣጥ ወይም መለኪያዎችን አምጡ አይቀበልም። እነዚያ መቆጣጠሪያዎች በሚያስፈልጉበት ጊዜ ተጓዳኝ የዝርዝር መጠይቁን ይጠቀሙ።
- `limit` የገጽ መጠኑ ነው እንጂ አጠቃላይ ውጤቱ አይደለም፦ ቢያንስ 1 እና ቢበዛ የኖዱ `torii.app_api_max_list_limit` (ነባሪው 500)፤ የ Torii ነባሪ 100 ነው። ተጨማሪ ለማንበብ `next_cursor`ን፣ `--all`ን ወይም የ SDK ተደጋጋሚውን (iterator) ይከተሉ።
- `invalid_cursor` ማለት ጠቋሚው የተበላሸ ነው ወይም ከተለየ ስብስብ፣ ዱካ፣ ማጣሪያ፣ መደርደር ወይም ድምር የመጣ ነው ማለት ነው። መጠይቁን እንደገና ያስጀምሩ፤ ግልጽ ያልሆነውን እሴት ለመጠገን አይሞክሩ።
- ጥቂት ረድፎችን ብቻ የሚያዛምድ ማጣሪያ null ያልሆነ `next_cursor` ያለው አጭር ወይም ባዶ ገጽ ሊመልስ ይችላል። `null` እስኪሆን ድረስ መከተሉን ይቀጥሉ።
- `--filter` እና የHTTP `filter` መለኪያ የTorii የጽሑፍ ሰዋሰውን ይቀበላሉ፤ ለምሳሌ `id = "universal.universal"` ወይም `exists(metadata.tier)`። የJSON የሁኔታ መግለጫ ነገር የማጣሪያ ጽሑፍ አይደለም፤ እንደ ልክ ያልሆነ `filter` አይሳካም፤ የJSON ቅርጽን የሚቀበለው የ`POST …/query` አካል ብቻ ነው።
- እንደ `(column 17)` ያለ አቀማመጥ ያለው `invalid_filter` የአገባብ ስህተትን ያመለክታል። ከ`&&`፣ `||` እና `!` ይልቅ `and`፣ `or` እና `not` ይጠቀሙ፤ የጽሑፍ እሴቶችን በድርብ ምልክቶች ውስጥ ያስቀምጡ፤ እንደ `display-name` ያሉ የዱካ ክፍሎችን በግራቭ አክሰንት ምልክቶች ይክበቡ።
- ላልታወቀ የስብስብ መስክ `details.expected` ተቀባይነት ያላቸውን መስኮች ይዘረዝራል፤ `details.hint` ሲኖር ደግሞ ተመሳሳይ ስም ወይም የ`metadata.<key>` ዱካ ይጠቁማል። ላልታወቀ መለኪያ ወይም የአካል አባል `invalid_query` ተቀባይነት ያላቸውን ስሞች ይዘረዝራል። CLI እነዚህን ፍንጮች ያትማል፤ ለልክ ያልሆኑ የትዕዛዝ አማራጮች እና ለTorii `invalid_*` ውድቅ ምላሾች በሁኔታ `4` ይወጣል።
- `query_scan_limit_exceeded` የረድፍ፣ የቡድን እና የተለዩ እሴቶች ገደቦችን፣ እንዲሁም ደህንነቱ የተጠበቀ ቀጣይነት ማምረት የማይችሉ የታሪክ ቅኝቶችን ይሸፍናል። ማጣሪያውን ያጥብቡ፤ ለምሳሌ በታሪክ ስብስቦች ላይ በ`block_height` ወሰኖች። `query_capacity_exceeded` ንባቡ የተፈቀደለትን የባይት በጀት አልፏል ማለት ሊሆን ይችላል፤ ትንሽ ገጽ ወይም የበለጠ መራጭ መጠይቅ ይጠቀሙ።
- ረድፎች አዳዲስ መስኮች ሊያገኙ ይችላሉ፤ ደንበኛዎ የማያውቃቸውን መስኮች ችላ ይበሉ።
- ሰፊ ያልተገደቡ መጠይቆች የአውታረ መረብ አቻ ስራን እና የደንበኛ ማህደረ ትውስታን ይጨምራሉ። ለተጠቃሚው ተስማሚ የሆነ አመክንዮአዊ ገደብ እና የገጽ መጠን ያዘጋጁ።
- የተፈረመው `/v1/query` የዝርዝር API አይደለም። ነጠላ መጠይቆችን እና ጥቂት ያልተጣሩ ሊደጋገሙ የሚችሉ የመጠይቅ መነሻዎችን ይቀበላል፣ ሌሎችን ደግሞ፣ ለምሳሌ `FindDomains` ወይም `FindAssetDefinitions`ን፣ በ`signed_query_shape_not_admitted` ውድቅ ያደርጋል። የስብስብ የመጨረሻ ነጥቦች፣ የ CLI `list` ትዕዛዞች እና የ SDK ስብስብ አንባቢዎች አንድ አይነት የማጣሪያ፣ የመደርደር እና የጠቋሚ ሰዋሰው ይጋራሉ።

## ምንጭ እና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ የ Torii ስብስብ መጠይቅ ውል](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ ያለው የጋራ የመጠይቅ ቋንቋ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ ያሉ የCLI ስብስብ አማራጮች](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ የ Rust ስብስብ ንባቦች እና የጠቋሚ ተደጋጋሚ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ የተፈረሙ መጠይቆች ተቀባይነት](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [መጠይቆች](/am/blockchain/queries.md)
- [የመጠይቅ ማጣቀሻ](/am/reference/queries.md)
- [የTorii ስብስብ መገናኛ ነጥቦች](/am/reference/torii-endpoints.md#collection-queries)
- [የዥረት ክስተቶች](/am/cookbook/stream-events.md)
- [JavaScript እና TypeScript](/am/guide/tutorials/javascript.md)
