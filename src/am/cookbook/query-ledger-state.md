---
translation_locale: am
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+claude-opus-5-5
---

# የመዝገቡን ሁኔታ መጠየቅ {#query-ledger-state}

## ውጤት {#outcome}

ማጣሪያ፣ ቅደም ተከተል፣ የመስክ ምርጫና ውጤቶችን በገጽ የመከፋፈል ዘዴ ተጠቅመው ጎራዎችን፣ መለያዎችን፣ ንብረቶችን፣ NFT እና ግብይቶችን ያንብቡ። በHTTP፣ በCLI እና በRust ተመሳሳይ የንባብ ጥያቄ ቋንቋ ይጠቀማሉ። በተፈረመ የንባብ ጥያቄም ግቤቶችን አንድ በአንድ ያነባሉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ Node.js 24 እና የአሁኑ `iroha` CLI።
- ለንባብ ብቻ የሚያገለግል የTaira መዳረሻ።
- ለCLI እና Rust ምሳሌዎች የTaira ወይም የተፈጠረ [የአካባቢ አውታረ መረብ](/am/get-started/launch-iroha.md) የደንበኛ ውቅር።
- ለRust ምሳሌ፣ የታለመው መረብ የሚጠቀምበትን የIroha ምንጭ ኮድ ክለሳ ብቻ እንዲጠቀም የተዋቀረ ፕሮጀክት።
- ለSDK ምሳሌዎች፣ ከዚያው ክለሳ የተገኘ `@iroha/iroha-js` ወይም `iroha_python`።

## ደረጃዎች {#steps}

### 1. ይፋዊ የTaira ውሂብን በገጽ በገጽ ያንብቡ {#_1-page-through-a-public-taira-resource}

ሁሉም ስብስቦች ተመሳሳይ መቆጣጠሪያዎችን ይቀበላሉ፦

| መቆጣጠሪያ | ምሳሌ | ትርጉም |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | እንደ SQL `WHERE` ሐረግ የሚጻፍ የሚቀሩትን ረድፎች መምረጫ |
| `sort` | `-quantity,id` | የቅደም ተከተል ቁልፎች። `-` ከትልቅ ወደ ትንሽ ማለት ነው |
| `select` | `id,name` | የሚመለሱ መስኮች |
| `limit` | `50` | በገጽ የረድፎች ብዛት። ነባሪው 100 ነው፣ ኖዶች በነባሪ እስከ 500 ይፈቅዳሉ |
| `cursor` | የቀደመው `next_cursor` | ከአንድ ገጽ በኋላ ለመቀጠል |
| `include_total` | `true` | መስፈርቱን የሚያሟሉ ረድፎችን ትክክለኛ ብዛትም ለመመለስ |

እያንዳንዱ ገጽ `items` እና `next_cursor` ይይዛል። `next_cursor` እሴቱ `null` እስኪሆን ድረስ ገጾቹን ያንብቡ። ገጹ አጭር አልፎ ተርፎም ባዶ ሆኖ ሳለ የቦታ ጠቋሚ ሊኖረው ይችላል።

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

ጠቅላላ ብዛቱን ለማወቅ ሁሉንም ረድፎች ማሰስ ስለሚያስፈልግ ለእይታ ሲያቀርቡት ብቻ ይጠይቁት።

ረጃጅም ማጣሪያዎችን በ`POST` ጥያቄ አካል ውስጥ ማስገባት ይሻላል። `POST` ረድፎችን በቡድን ለመከፋፈልና የእያንዳንዱን ቡድን ድምር ለማስላትም ያገለግላል። ይህ ምሳሌ የእያንዳንዱን ባለቤት ጎራዎች ይቆጥራል፦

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

ተግባራቱ `count`፣ `sum`፣ `min`፣ `max`፣ `avg` እና `distinct_count` ናቸው። ድምር ቢበዛ 8 `group_by` መስኮችን እና 16 መለኪያዎችን ይወስዳል። ድምሮች እና `include_total` ሙሉውን የሚዛመድ ስብስብ ይቃኛሉ፤ ስለዚህ የሚያስፈልጉዎት ጊዜ ብቻ ይጠይቋቸው። `total` እና `count` ትክክለኛ ናቸው፤ `avg` በስድስት የአስርዮሽ ቦታዎች ወይም በድምሩ ልኬት፣ ከሁለቱ በሚበልጠው፣ ወደ ዜሮ ያጠጋጋል።

`POST …/query` ተመሳሳዮቹን መቆጣጠሪያዎች እንደ JSON ነገር ይቀበላል። የእሱ `filter` ፕሮግራሞች የሚገነቡትን የJSON ቅርጽም ሊጠቀም ይችላል፦ `op` (`and`፣ `or`፣ `not`፣ `eq`፣ `ne`፣ `lt`፣ `lte`፣ `gt`፣ `gte`፣ `in`፣ `nin`፣ `exists` ወይም `is_null`) እና `args` ያሏቸው ኖዶች። በJSON ቅርጽ ውስጥ ያሉ አስርዮሽ ቁጥሮች እንደ `"10.5"` ያሉ ትክክለኛ ሕብረቁምፊዎች ናቸው።

### 2. በCLI ያጣሩና በጥቅል ያደራጁ {#_2-filter-and-batch-with-the-cli}

የCLI `list` ትእዛዞች እነዚሁን መቆጣጠሪያዎች እንደ አማራጭ ይቀበላሉ፦

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

የንጽጽር ኦፕሬተሮቹ `=`፣ `!=`፣ `<`፣ `<=`፣ `>`፣ `>=`፣ `in [...]` እና `not in [...]` ናቸው፤ `exists(field)`፣ `field is null` እና `field is not null` መኖርን ይፈትሻሉ። በ`and`፣ `or`፣ `not` እና በቅንፎች ያጣምሯቸው። `metadata.<key>` አንድ የሜታዳታ ግቤትን ያመለክታል፤ እንደ `display-name` ያለ መለያ ስም ያልሆነን የዱካ ክፍል በግራቭ አክሰንት ምልክቶች ይክበቡ። አስርዮሽ ቁጥሮች ትክክለኛ ናቸው፤ ስለዚህ `10.5` እና `"10.5"` አንድ ዓይነት ቀጥተኛ እሴት ናቸው። `!=` እና `not in` መስኩ የሌላቸውን ረድፎችም ያዛምዳሉ።

`--all` ሁሉንም የቦታ ጠቋሚዎች ይከተላል። ከ`-o jsonl` ጋር ሲጠቀሙበት ገጾቹ ሲደርሱ በእያንዳንዱ መስመር አንድ ረድፍ ያትማል፦

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. በሜታዳታ ያጣሩና መስኮችን ይምረጡ {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` አንድ የሜታዳታ ግቤት ይጠቁማል። በግቤቱ ያጣሩ፣ በእሱ መሠረት ይደርድሩ ወይም ግቤቱን ይመልሱ። ቀላል መታወቂያ ያልሆነ ቁልፍ በግራ ዘንበል ባሉ ነጠላ ጥቅሶች ያጥሩ፦

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

የስብስብ የመደርደር ቁልፎች የተገለጹ መስኮችን እና `metadata.<key>`ን ይቀበላሉ፤ ለቁልቁል (descending) ቅደም ተከተል ቁልፉን በ`-` ቅድመ ቅጥያ ያድርጉ። ቁልፉ የሌላቸው ረድፎች በሽቅብ (ascending) ቅደም ተከተል መጀመሪያ ይደረደራሉ፣ እኩል የሆኑ ረድፎችም የረድፍ ማንነትን ይከተላሉ፤ ስለዚህ በስብስቡ ውስጥ በቋሚነት የሚሞላ ቁልፍ ይጠቀሙ።

### 4. በRust ገጽ በገጽ ያንብቡ {#_4-page-from-rust}

የRust ደንበኛ የውሂብ ዓይነታቸው ከተወሰነላቸው ክፍሎች ተመሳሳይ የንባብ ጥያቄ ይገነባል። `list_page` አንድ ገጽ ያነባል። `list` ደግሞ ተጨማሪ ገጾች ሲያስፈልጉት የሚያመጣ ተራ በተራ አንባቢ ይመልሳል፦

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

`next_cursor` ከስብስቡ፣ ከዱካው፣ ከማጣሪያው፣ ከመደርደሩ እና ከድምሩ ጋር የታሰረ ግልጽ ያልሆነ የቁልፍ ስብስብ አቀማመጥ ነው። በጭራሽ አይተንትኑት ወይም በራስዎ አይፍጠሩት፤ በተለየ ማጣሪያ ወይም መደርደርም እንደገና አይጠቀሙበት፤ Torii ያንን በ`invalid_cursor` ውድቅ ያደርጋል። `limit`፣ `select` እና `include_total` በገጾች መካከል ሊለወጡ ይችላሉ። በገጾች መካከል የሚጨመሩ ወይም የሚወገዱ ረድፎች ቀጣይ ገጽ ተዛማጅ ያልሆኑ ረድፎችን እንዲደግም ወይም እንዲዘል ፈጽሞ አያደርጉም።

### 5. በተፈረመ የንባብ ጥያቄ አንድ ግቤት ያንብቡ {#_5-read-one-record-with-a-signed-query}

እንደ `account get` እና `ledger asset get` ያሉ ትእዛዞች ለአንድ ግቤት የተፈረመ የንባብ ጥያቄ ይልካሉ። `ledger query stdin` ማንኛውንም የሚደገፍ የንባብ ጥያቄ፣ ለምሳሌ የመረቡን ግቤቶች የሚጠይቅ ጥያቄ፣ በJSON ቅርጽ ይልካል፦

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

ፊርማው መረቡ የእርስዎ መለያ ብቻ ማንበብ የሚችለውን ውሂብ እንዲመልስ ያስችላል። [የንባብ ጥያቄ ማጣቀሻው](/am/reference/queries.md) የንባብ ጥያቄ ዓይነቶችን ይዘረዝራል።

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

የExplorer ምግቦች `GET /v1/explorer/{collection}`ን እና `POST /v1/explorer/{collection}/query`ን ከ`filter`፣ `select`፣ `limit` እና `cursor` ጋር ይጠቀማሉ። ምግቦቹ `accounts`፣ `domains`፣ `asset-definitions`፣ `assets`፣ `nfts`፣ `rwas`፣ `blocks`፣ `transactions`፣ `transactions/latest`፣ `instructions` እና `instructions/latest` ናቸው። ቋሚ የአገልጋይ ቅደም ተከተል ይጠብቃሉ፤ ብጁ መደርደርን፣ `include_total=true`ን እና ድምርን ውድቅ ያደርጋሉ፤ በነባሪ በገጽ 25 ረድፎችን ይሰጣሉ፤ ከፍተኛው 100፣ ለ`blocks` ደግሞ 1,000 ነው። የተጣራ ገጽ ከቀጣይነት ጋር ባዶ ሊሆን ይችላል፤ ጠቋሚውም ሙሉውን ማጣሪያ እና የጠሪውን ታይነት ያስራል።

እንደ መለያዎች ላይ ያለው `domain` ያሉ የአባልነት መራጮች ለማጣሪያ ብቻ ናቸው፤ በውጫዊው ጥምረት ውስጥ አንድ የሕብረቁምፊ እኩልነት ይቀበላሉ፦

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[የመገናኛ ነጥብ ማጣቀሻው](/am/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) የእያንዳንዱን ምግብ የአባልነት መራጮች ይዘረዝራል።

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

## ማረጋገጥ {#verify}

ጎራውን በትክክል የሚያዛምደው ማጣሪያ `universal.universal` ብቻ መመለስ ይገባዋል። CLI ያለ ስህተት መጠናቀቁን ብቻ በቂ አድርገው ሳይወስዱ ውጤቱን ያረጋግጡ፦

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

ውጤቶቻቸው በገጽ ለሚከፋፈሉ የመተግበሪያ የንባብ ጥያቄዎች ID በተለያዩ ገጾች እንደማይደገሙና `next_cursor` እሴቱ `null` ሲሆን ኮድዎ እንደሚቆምም ይሞክሩ።

## ችግሮችን መፍታት {#troubleshooting}

- `400 invalid_query` ተቀባይነት ያላቸውን የግቤት ስሞች ይዘረዝራል። እያንዳንዱ መቆጣጠሪያ አንድ ጊዜ ብቻ ሊገለጽ ይችላል።
- `400 invalid_filter` የአጻጻፍ ስህተቱ ያለበትን ዓምድ ወይም መስኩ የማይታወቅ ከሆነ በጣም የሚቀርበውን የመስክ ስም ይጠቁማል። በሼል ውስጥ ማጣሪያውን በሙሉ በነጠላ ጥቅሶች ያጥሩ።
- `400 invalid_cursor` ከታየ በገጾች መካከል ማጣሪያው፣ ቅደም ተከተሉ ወይም ዱካው ተቀይሯል። ከመጀመሪያው ገጽ እንደገና ይጀምሩ። `limit` እና `select` ሊቀየሩ ይችላሉ።
- `--filter` እና የHTTP `filter` መለኪያ የTorii የጽሑፍ ሰዋሰውን ይቀበላሉ፤ ለምሳሌ `id = "universal.universal"` ወይም `exists(metadata.tier)`። የJSON የሁኔታ መግለጫ ነገር የማጣሪያ ጽሑፍ አይደለም፤ እንደ ልክ ያልሆነ `filter` አይሳካም፤ የJSON ቅርጽን የሚቀበለው የ`POST …/query` አካል ብቻ ነው።
- `signed_query_shape_not_admitted` ማለት በተፈረመ የንባብ ጥያቄ ዝርዝር ተጠይቋል ማለት ነው። በምትኩ የስብስብ ትእዛዝ ይጠቀሙ። የተፈረሙ የንባብ ጥያቄዎች አንድ ግቤት የሚመልሱ ዓይነቶችንና ጥቂት ሙሉ የID ዝርዝሮችን ይቀበላሉ።
- `query_scan_limit_exceeded` የረድፍ፣ የቡድን እና የተለዩ እሴቶች ገደቦችን፣ እንዲሁም ደህንነቱ የተጠበቀ ቀጣይነት ማምረት የማይችሉ የታሪክ ቅኝቶችን ይሸፍናል። ማጣሪያውን ያጥብቡ፤ ለምሳሌ በታሪክ ስብስቦች ላይ በ`block_height` ወሰኖች። `query_capacity_exceeded` ንባቡ የተፈቀደለትን የባይት በጀት አልፏል ማለት ሊሆን ይችላል፤ ትንሽ ገጽ ወይም የበለጠ መራጭ መጠይቅ ይጠቀሙ።
- ረድፎች አዳዲስ መስኮች ሊያገኙ ይችላሉ፤ ደንበኛዎ የማያውቃቸውን መስኮች ችላ ይበሉ።
- ይፋዊ ኖድ ላልተፈረመ ጥያቄ የሚመልሰው ይፋዊ ውሂብን ብቻ ነው። ረድፍ ያልታየው በታይነት ደንብ ምክንያት ሊሆን ይችላል። ይህ የግድ አካሉ የለም ማለት አይደለም።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የስብስብ የንባብ ጥያቄዎች ዝርዝር መግለጫ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የተፈረመ የንባብ ጥያቄ JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ ያለው የጋራ የመጠይቅ ቋንቋ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ ያሉ የCLI ስብስብ አማራጮች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [በተሰካው የምንጭ-ኮድ ክለሳ ላይ የ Rust ስብስብ ንባቦች እና የጠቋሚ ተደጋጋሚ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የRust የስብስብ የንባብ ጥያቄ ምሳሌ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [የንባብ ጥያቄዎች](/am/blockchain/queries.md)
- [የንባብ ጥያቄዎች ማጣቀሻ](/am/reference/queries.md)
- [የTorii ስብስብ መገናኛ ነጥቦች](/am/reference/torii-endpoints.md#collection-queries)
- [የዥረት ክስተቶች](/am/cookbook/stream-events.md)
- [JavaScript እና TypeScript](/am/guide/tutorials/javascript.md)
