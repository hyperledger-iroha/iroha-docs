---
translation_locale: my
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# လယ်ဂျာအခြေအနေကို Query လုပ်ခြင်း {#query-ledger-state}

## ရလဒ် {#outcome}

Taira JSON အရင်းအမြစ်များကို ဖတ်ပြီး project လုပ်ပါ။ ထို့နောက် HTTP မှတစ်ဆင့်၊ CLI မှနှင့် SDKs မှ Torii collection query များကို filter များ၊ sorting၊ server ဘက်ခြမ်း projection၊ aggregate များ၊ စာမျက်နှာ ကန့်သတ်ချက်များနှင့် opaque `next_cursor` ဆက်လက်ဖတ်ရှုမှုတို့ဖြင့် အသုံးပြုပါ။ Transaction မှတ်တမ်းနှင့် Explorer feed များကိုလည်း စာမျက်နှာအလိုက် ဖတ်ရှုမည်ဖြစ်ပြီး filter၊ sort သို့မဟုတ် project မလုပ်ပေးသော လက်မှတ်ထိုးထားသည့် typed query များကို စာရင်းပြုစုရန် မသုံးပါ။

## လိုအပ်ချက်များ {#prerequisites}

- `curl`, `jq`, Node.js 24 နှင့် လျှပ်စစ် current `iroha` CLI တို့ကို တင်ပြထားသည်။
- ဖတ်လို့သာရတဲ့ Taira ဝင်ခွင့်။
- CLI ဥပမာများအတွက် Taira သို့မဟုတ် ဖန်တီးထားသော ဒေသတွင်းကွန်ရက်တစ်ခုအတွက် client ၏ config တစ်ခု။
- Rust နမူနာမှာ ပရိုဂျက်တစ်ခုဟာ ရည်မှန်းချက်ကွန်ရက်နဲ့အတူတူ Iroha အရင်းအမြစ် ပြင်ဆင်မှုကို ချိတ်ဆက်ထားတာပါ။
- SDK ဥပမာများအတွက် ထို revision မှ `@iroha/iroha-js` သို့မဟုတ် `iroha_python`။

## ခြေလှမ်း {#steps}

### (၁) အများပြည်သူ Taira အရင်းအမြစ်တစ်ခုမှ စာမျက်နှာတစ်မျက်နှာ {#_1-page-through-a-public-taira-resource}

Resource routes တွေဟာ dashboard နဲ့ smoke checks အတွက် အသုံးဝင်ပါတယ်။ JSON ကို မေးကြည့်ပါ၊ စာမျက်နှာတိုင်းကို ချိတ်ဆက်ပြီး တုံ့ပြန်မှုကို စစ်ဆေးပြီးတဲ့နောက်မှာ application က လိုအပ်တဲ့ field တွေပဲ project လုပ်ပါ။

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

ဤ HTTP မျက်နှာပြင်သည် `limit` နှင့် opaque `next_cursor` ဖြင့် စာမျက်နှာခွဲသည်။ ၎င်းကို `null` ဖြစ်သည်အထိ မပြောင်းလဲဘဲ `cursor` အဖြစ် ပြန်ပို့ပါ။ `total` သည် သင် `include_total=true` ကို တောင်းဆိုမှသာ ပေါ်လာပြီး ၎င်းအတွက် full scan တစ်ခု ကုန်ကျသည်။

### (၂) CLI ဖြင့် collection တစ်ခုကို filter လုပ်ပါ {#_2-filter-a-collection-with-the-cli}

CLI သည် filter၊ projection နှင့် စာမျက်နှာအရွယ်အစားကို collection endpoint သို့ ပေးပို့ပြီး စာမျက်နှာတစ်ခု `{items, next_cursor}` ကို ထုတ်ပြသည်။ `next_cursor` ကို `null` ဖြစ်သည်အထိ ဆက်လိုက်ရန် `--all` ကို ထည့်ပါ။

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Filtering သည် စာမျက်နှာခွဲခြင်းမတိုင်မီ ဖြစ်ပေါ်သည်။ collection တစ်ခုစီသည် ၎င်း၏ ကိုယ်ပိုင် field များကိုသာ လက်ခံသည်။ မသိသော field တစ်ခုသည် ဘာနှင့်မျှ မကိုက်ညီခြင်းအစား `invalid_filter` ကို ပြန်ပေးသည်။

Filter များကို SQL `WHERE` clause ကဲ့သို့ ဖတ်ရှုနိုင်သည်:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

နှိုင်းယှဉ်မှုများမှာ `=`၊ `!=`၊ `<`၊ `<=`၊ `>`၊ `>=`၊ `in [...]` နှင့် `not in [...]` တို့ ဖြစ်သည်။ `exists(field)`၊ `field is null` နှင့် `field is not null` တို့သည် field ရှိ၊ မရှိကို စစ်ဆေးသည်။ ၎င်းတို့ကို `and`၊ `or`၊ `not` နှင့် ကွင်းများဖြင့် ပေါင်းစပ်ပါ။ `metadata.<key>` သည် metadata entry တစ်ခုကို ညွှန်းသည်။ `display-name` ကဲ့သို့ identifier မဟုတ်သော path အပိုင်းကို backtick များဖြင့် ဝန်းရံပါ။ ဒဿမကိန်းများသည် အတိအကျဖြစ်သောကြောင့် `10.5` နှင့် `"10.5"` သည် တူညီသော literal ဖြစ်သည်။ `!=` နှင့် `not in` တို့သည် ထို field မပါသော row များနှင့်လည်း ကိုက်ညီသည်။

`ledger asset list`၊ `tx list` နှင့် `explorer` command များအပါအဝင် collection `list` command တိုင်းသည် တူညီသော flag များကို လက်ခံသည်- `--filter` (alias `--where`)၊ `--sort`၊ `--select`၊ `--limit`၊ `--cursor`၊ `--all` နှင့် `--include-total`။ `-o jsonl` ဖြင့် `--all` သည် စာမျက်နှာများ ရောက်ရှိလာသည်နှင့်အမျှ တစ်ကြောင်းလျှင် row တစ်ခုစီ ထုတ်ပြသည်:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. တည်ငြိမ်သော Metadata ကီးဖြင့် စီပါ {#_3-sort-by-a-stable-metadata-key}

collection ၏ စီရန် key များသည် ကြေညာထားသော field များနှင့် `metadata.<key>` ကို လက်ခံသည်။ ကြီးစဉ်ငယ်လိုက်စီရန် key ၏ ရှေ့တွင် `-` ကို ထည့်ပါ။ key မပါသော row များသည် ငယ်စဉ်ကြီးလိုက် အစီအစဉ်တွင် အရင်ဆုံးနေရာယူပြီး တူညီနေသည့် row များသည် row ၏ အထောက်အထားအတိုင်း စီသောကြောင့် collection တစ်ခုလုံးတွင် တသမတ်တည်း ဖြည့်သွင်းထားသော key ကို အသုံးပြုပါ။

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` သည် server ဘက်ခြမ်း projection ဖြစ်သည်- `--select id,metadata` သည် ထို field များကိုသာ ပြန်ပေးပြီး မသိသော field တစ်ခုသည် `invalid_select` ကို ပြန်ပေးသည်။ ရွေးချယ်ထားသော field တစ်ခုစီသည် row အပြည့်အစုံမှ ၎င်း၏ JSON path ကို ထိန်းထားသောကြောင့် ပိုင်ဆိုင်မှု သတ်မှတ်ချက်များပေါ်ရှိ `select=id,alias_binding.status` သည် `{"id": …, "alias_binding": {"status": …}}` ကို ထုတ်ပေးပြီး row တွင် မပါသော field အတွက် `null` ကို ပေးသည်။ လက်မှတ်ထိုးထားသော typed query များသည် item အပြည့်အစုံကို အမြဲပြန်ပေးသောကြောင့် ၎င်းတို့၏ ရလဒ်များကို အထက်ပါအတိုင်း `jq` သို့မဟုတ် JavaScript ဖြင့် client ဘက်တွင် project လုပ်ပါ။

### (၄) Rust iterator ကို opaque cursors တွေကို လိုက်ပါအောင်လုပ်ပါ။ {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` သည် စာမျက်နှာအရွယ်အစားကို သတ်မှတ်သည်။ `list` က ပြန်ပေးသော iterator သည် လက်ရှိစာမျက်နှာကို အသုံးပြုပြီးမှသာ server ၏ `next_cursor` ဖြင့် နောက်စာမျက်နှာကို တောင်းဆိုပြီး `take` သည် logical ရလဒ်ကို ကန့်သတ်သည်။ ဤနေရာတွင် `client` သည် `iroha::blocking::Client` ဖြစ်သည်။

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` သည် ၎င်း၏ `next_cursor` ပါသော စာမျက်နှာတစ်ခုကို ပြန်ပေးသည်။ `iroha::collections` သည် Torii ၏ မျှဝေသုံး query ဘာသာစကားကို ပြန်လည်ထုတ်ပေးထားသောကြောင့် `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` ဟု တည်ဆောက်ထားသော filter သည် Torii က parse လုပ်သည့်အတိုင်း အတိအကျ ပြသပြီး စစ်ဆေးအတည်ပြုသည်။ Async `iroha::client::Client` တွင် တူညီသော method များ ရှိပြီး ၎င်း၏ `list` သည် `TryStreamExt::try_next` ဖြင့် ဖတ်ရသော stream တစ်ခုကို ပြန်ပေးသည်။

`next_cursor` သည် ၎င်း၏ collection၊ path၊ filter၊ sort နှင့် aggregate တို့နှင့် ချိတ်ဆက်ထားသော opaque keyset နေရာတစ်ခု ဖြစ်သည်။ ၎င်းကို ဘယ်သောအခါမျှ parse မလုပ်ပါနှင့်၊ ကိုယ်တိုင် မဖန်တီးပါနှင့်။ မတူသော filter သို့မဟုတ် sort ဖြင့် ပြန်မသုံးပါနှင့်။ Torii သည် ထိုသို့ပြုလုပ်မှုကို `invalid_cursor` ဖြင့် ပယ်ချသည်။ `limit`၊ `select` နှင့် `include_total` တို့သည် စာမျက်နှာများကြား ပြောင်းလဲနိုင်သည်။ စာမျက်နှာများကြား ထည့်သွင်းခြင်း သို့မဟုတ် ဖယ်ရှားခြင်းခံရသော row များကြောင့် နောက်စာမျက်နှာတွင် မသက်ဆိုင်သော row များ ထပ်ပေါ်ခြင်း သို့မဟုတ် ကျော်သွားခြင်း ဘယ်သောအခါမျှ မဖြစ်ပါ။

### 5. JSON query ပို့ပြီး row များကို aggregate လုပ်ခြင်း {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` သည် တူညီသော ထိန်းချုပ်မှုများကို JSON object တစ်ခုအဖြစ် လက်ခံသည်။ ၎င်း၏ `filter` သည် ပရိုဂရမ်များ တည်ဆောက်သည့် JSON ပုံစံကိုလည်း သုံးနိုင်သည်- `op` (`and`၊ `or`၊ `not`၊ `eq`၊ `ne`၊ `lt`၊ `lte`၊ `gt`၊ `gte`၊ `in`၊ `nin`၊ `exists` သို့မဟုတ် `is_null`) နှင့် `args` ပါသော node များ။ JSON ပုံစံရှိ ဒဿမကိန်းများသည် `"10.5"` ကဲ့သို့ အတိအကျ string များ ဖြစ်သည်။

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

`POST` သာ `aggregate` ကို လက်ခံသည်။ ၎င်းသည် filter လုပ်ထားသော row များကို အုပ်စုဖွဲ့ပြီး `select` နှင့် တွဲသုံး၍ မရပါ။ `having` သည် အုပ်စုများကို filter လုပ်ပြီး `sort` သည် group field များနှင့် metric alias များကို သုံးနိုင်သည်:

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

Function များမှာ `count`၊ `sum`၊ `min`၊ `max`၊ `avg` နှင့် `distinct_count` တို့ ဖြစ်သည်။ Aggregate တစ်ခုသည် `group_by` field အများဆုံး 8 ခုနှင့် metric 16 ခုကို လက်ခံသည်။ Aggregate များနှင့် `include_total` သည် ကိုက်ညီသော set အပြည့်အစုံကို scan လုပ်သောကြောင့် လိုအပ်မှသာ တောင်းဆိုပါ။ `total` နှင့် `count` တို့သည် အတိအကျ ဖြစ်သည်။ `avg` သည် ဒဿမ ခြောက်နေရာ သို့မဟုတ် ပေါင်းလဒ်၏ scale အနက် ပိုကြီးသည့်အတိုင်း သုညဘက်သို့ ဖြတ်၍ အနီးစပ်ဆုံးတန်ဖိုး ယူသည်။

### 6. Transaction မှတ်တမ်းကို စာမျက်နှာအလိုက် ဖတ်ရှုခြင်း {#_6-page-through-transaction-history}

Transaction များ (`POST /v1/transactions/query`)၊ အကောင့် transaction များ (`/v1/accounts/{account_id}/transactions`)၊ အကောင့် လှုပ်ရှားမှုများ (`/v1/accounts/{account_id}/history`)၊ စာချုပ်လှုပ်ရှားမှု (`/v1/contracts/activity`) နှင့် စာချုပ်ဖြစ်ရပ်များ (`/v1/contracts/events`) တို့သည် မှတ်တမ်း collection များ ဖြစ်သည်။ Row များသည် အသစ်ဆုံးမှ စတင်လာပြီး cursor သည် ဘလော့ခ် ကိုဩဒိနိတ်များကို ထိန်းထားသောကြောင့် သင် စာမျက်နှာလှန်နေစဉ် commit ဖြစ်သော transaction များသည် နောက်စာမျက်နှာများကို ဘယ်သောအခါမျှ ရွှေ့မပစ်ပါ။ မှတ်တမ်း collection များသည် စိတ်ကြိုက် sorting၊ `include_total=true` နှင့် aggregation ကို ပယ်ချသည်။ Filter ၏ ထိပ်တန်းအဆင့် `and` အတွင်း `block_height` အပေါ် အောက်ခြေကန့်သတ်ချက်တစ်ခုသည် scan ကို စောစီးစွာ ရပ်စေသည်:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

စာမျက်နှာတစ်ခုစီတွင် ကန့်သတ်ထားသော scan ဘတ်ဂျက် ရှိသောကြောင့် ရွေးချယ်မှုတင်းကျပ်သော filter တစ်ခုသည် `next_cursor` နှင့်အတူ တိုတောင်းသော သို့မဟုတ် ဗလာ စာမျက်နှာကို ပြန်ပေးနိုင်သည်။ ၎င်းသည် `null` မဖြစ်မချင်း ဆက်လိုက်ပါ။ ဘေးကင်းသော ဆက်လက်ဖတ်ရှုမှုကို မထုတ်ပေးနိုင်မီ scan က ၎င်း၏ ဘတ်ဂျက်ကို ကုန်ခမ်းစေပါက တောင်းဆိုမှုသည် `query_scan_limit_exceeded` ဖြင့် မအောင်မြင်ပါ။

Transaction row များတွင် `block_height` နှင့် `block_index` ပါဝင်သည်။ List field တစ်ခုသည် ၎င်း၏ element တစ်ခုခု ကိုက်ညီသည့်အခါ ကိုက်ညီသောကြောင့် `asset_definition_ids = "<DEFINITION_ID>"` သည် multisig အဆိုပြုချက်အတွင်းရှိ ညွှန်ကြားချက်များ အပါအဝင် အတိအလင်း ညွှန်ကြားချက်များက ထိုသတ်မှတ်ချက်ကို ရည်ညွှန်းသော transaction များကို ထိန်းထားသည်။ စာချုပ်ခေါ်ဆိုမှုများ၏ ပိုင်ဆိုင်မှုဆိုင်ရာ အကျိုးသက်ရောက်မှုများသည် ဤ field တွင် မပါဝင်ပါ။ အကောင့် လှုပ်ရှားမှုများတွင် `movement_index` ပါဝင်သောကြောင့် transaction တစ်ခု၏ လှုပ်ရှားမှု အများအပြားကို သီးခြားစီ စာမျက်နှာခွဲနိုင်ပြီး filter လုပ်ရန် `asset_id` နှင့် `asset_definition_id` ကို သယ်ဆောင်သည်။ စာချုပ်ဖြစ်ရပ်များကို `block_height`၊ `output_index` နှင့် `emission_index` အလိုက် စီထားသည်။

### 7. Explorer feed များကို ဖတ်ခြင်း {#_7-read-explorer-feeds}

Explorer feed များသည် `filter`၊ `select`၊ `limit` နှင့် `cursor` တို့ဖြင့် `GET /v1/explorer/{collection}` နှင့် `POST /v1/explorer/{collection}/query` ကို သုံးသည်။ Feed များမှာ `accounts`၊ `domains`၊ `asset-definitions`၊ `assets`၊ `nfts`၊ `rwas`၊ `blocks`၊ `transactions`၊ `transactions/latest`၊ `instructions` နှင့် `instructions/latest` တို့ ဖြစ်သည်။ ၎င်းတို့သည် ပုံသေ server အစီအစဉ်ကို ထိန်းထားပြီး စိတ်ကြိုက် sorting၊ `include_total=true` နှင့် aggregation ကို ပယ်ချကာ ပုံသေအားဖြင့် စာမျက်နှာတစ်ခုလျှင် row 25 ခု၊ အများဆုံး 100 ခု ပြန်ပေးသည်။ Filter လုပ်ထားသော စာမျက်နှာတစ်ခုသည် ဆက်လက်ဖတ်ရှုမှုတစ်ခုနှင့်အတူ ဗလာဖြစ်နိုင်ပြီး cursor သည် filter အပြည့်အစုံနှင့် ခေါ်ဆိုသူ၏ မြင်နိုင်ခွင့်ကို ချိတ်ဆက်ထားသည်။

အကောင့်များပေါ်ရှိ `domain` ကဲ့သို့ အဖွဲ့ဝင်ဖြစ်မှု selector များသည် filter အတွက်သာ ဖြစ်ပြီး အပြင်ဘက် conjunction အတွင်း string ညီမျှမှုတစ်ခုတည်းကို လက်ခံသည်:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Endpoint အကိုးအကား](/my/reference/torii-endpoints.md#collection-queries) တွင် feed တစ်ခုစီ၏ အဖွဲ့ဝင်ဖြစ်မှု selector များကို ဖော်ပြထားသည်။

### 8. SDK မှ ခွင့်ပြုချက်များ၊ subscription များနှင့် manifest များကို ဖတ်ခြင်း {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

ထိရောက်သော ခွင့်ပြုချက် row များတွင် role များမှ အမွေဆက်ခံထားသော ခွင့်ပြုချက်များ အပါအဝင် `name` နှင့် `payload` ပါဝင်သည်။ Subscription အစီအစဉ်များတွင် `id`၊ `provider`၊ `billing` နှင့် `pricing` ပါဝင်သည်။ Subscription များသည် `id`၊ `owned_by`၊ စာလုံးအသေး `status`၊ အခြေအနေ field များ၊ `invoice` နှင့် `plan` ပါသော ပြားချပ်သည့် row များ ဖြစ်သည်။ UAID manifest မှတ်တမ်းများသည် `items` ထဲတွင် ရှိပြီး path ရှိ UAID ဖြင့် နယ်ပယ်သတ်မှတ်ထားသည်။ JavaScript၊ Python၊ Swift၊ Kotlin နှင့် C# SDKs တို့သည် collection များအတွက် တူညီသော query ထိန်းချုပ်မှုများ၊ စာမျက်နှာနှင့် cursor iterator ကို ပံ့ပိုးသည်။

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

## စစ်ဆေးပါ {#verify}

အတိအကျ domain filter က `universal.universal` ကိုသာ ပြန်ပို့သင့်ပါတယ်။ အောင်မြင်တဲ့ CLI ထွက်ပေါက်ကိုပဲ ရေတွက်တာထက် ရလဒ်ကို စစ်ဆေးပါ။

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

စာမျက်နှာခွဲထားသော application query များအတွက် ID များသည် စာမျက်နှာများအကြား ထပ်မနေကြောင်း၊ တောင်းဆိုထားသော logical ကန့်သတ်ချက်ကို ဘယ်သောအခါမျှ မကျော်လွန်ကြောင်းနှင့် ငြင်းပယ်ခံရသော cursor သည် မှတ်တမ်းတင်ထားသော checkpoint မှ ပြန်လည်စတင်ကြောင်းကိုလည်း စမ်းသပ်ပါ။

## ပြဿနာဖြေရှင်းခြင်း {#troubleshooting}

- singular query သည် iterable filter, sorting, pagination သို့မဟုတ် fetch parameters ကိုလက်မခံပါ။ ထိုထိန်းချုပ်ချက်များလိုအပ်ပါက သက်ဆိုင်ရာစာရင်းမေးမြန်းမှုကိုအသုံးပြုပါ။
- `limit` သည် စုစုပေါင်းရလဒ် မဟုတ်ဘဲ စာမျက်နှာအရွယ်အစား ဖြစ်သည်- အနည်းဆုံး 1 နှင့် အများဆုံး node ၏ `torii.app_api_max_list_limit` (မူလတန်ဖိုး 500) အထိ ဖြစ်သည်။ Torii ၏ မူလတန်ဖိုးမှာ 100 ဖြစ်သည်။ ထပ်မံဖတ်ရှုရန် `next_cursor`၊ `--all` သို့မဟုတ် SDK iterator ကို လိုက်ပါ။
- `invalid_cursor` ဆိုသည်မှာ cursor ပုံစံမမှန်ခြင်း သို့မဟုတ် အခြား collection၊ path၊ filter၊ sort သို့မဟုတ် aggregate နှင့် သက်ဆိုင်ခြင်း ဖြစ်သည်။ Query ကို ပြန်စပါ။ Opaque တန်ဖိုးကို ပြုပြင်ရန် မကြိုးစားပါနှင့်။
- ရွေးချယ်မှုတင်းကျပ်သော filter တစ်ခုသည် null မဟုတ်သော `next_cursor` ပါရှိသည့် တိုတောင်းသော သို့မဟုတ် ဗလာစာမျက်နှာကို ပြန်ပေးနိုင်သည်။ ၎င်းသည် `null` ဖြစ်သည်အထိ ဆက်လိုက်ပါ။
- `--filter` နှင့် HTTP `filter` parameter တို့သည် `id = "universal.universal"` သို့မဟုတ် `exists(metadata.tier)` ကဲ့သို့ Torii ၏ စာသားသဒ္ဒါကို လက်ခံသည်။ JSON predicate object သည် filter စာသား မဟုတ်သောကြောင့် မမှန်ကန်သော `filter` အဖြစ် မအောင်မြင်ပါ။ `POST …/query` body တစ်ခုသာ JSON ပုံစံကို လက်ခံသည်။
- `(column 17)` ကဲ့သို့ နေရာပါသော `invalid_filter` သည် syntax အမှားကို ညွှန်ပြသည်။ `&&`၊ `||` နှင့် `!` အစား `and`၊ `or` နှင့် `not` ကို သုံးပါ။ စာသားတန်ဖိုးများကို double quote များဖြင့် ဝန်းရံပြီး `display-name` ကဲ့သို့ path အပိုင်းများကို backtick များဖြင့် ဝန်းရံပါ။
- မသိသော collection field တစ်ခုအတွက် `details.expected` သည် လက်ခံသော field များကို ဖော်ပြပြီး `details.hint` ပါရှိပါက ဆင်တူသော အမည် သို့မဟုတ် `metadata.<key>` path တစ်ခုကို အကြံပြုသည်။ မသိသော parameter သို့မဟုတ် body အဖွဲ့ဝင်အတွက် `invalid_query` သည် လက်ခံသော အမည်များကို ဖော်ပြသည်။ CLI သည် ဤအရိပ်အမြွက်များကို ထုတ်ပြပြီး မမှန်ကန်သော flag များနှင့် Torii ၏ `invalid_*` ပယ်ချမှုများအတွက် `4` အခြေအနေဖြင့် ထွက်သည်။
- `query_scan_limit_exceeded` သည် row၊ group နှင့် ကွဲပြားသောတန်ဖိုး ကန့်သတ်ချက်များနှင့် ဘေးကင်းသော ဆက်လက်ဖတ်ရှုမှုကို မထုတ်ပေးနိုင်သော မှတ်တမ်း scan များကို ခြုံငုံသည်။ ဥပမာ မှတ်တမ်း collection များပေါ်တွင် `block_height` ကန့်သတ်ချက်များဖြင့် filter ကို ကျဉ်းမြောင်းစေပါ။ `query_capacity_exceeded` ဆိုသည်မှာ ဖတ်ရှုမှုသည် ခွင့်ပြုထားသော byte ဘတ်ဂျက်ကို ကျော်လွန်သွားခြင်း ဖြစ်နိုင်သည်။ ပိုသေးငယ်သော စာမျက်နှာ သို့မဟုတ် ရွေးချယ်မှုပိုတင်းကျပ်သော query ကို သုံးပါ။
- Row များတွင် field အသစ်များ ပါလာနိုင်သည်။ သင့် client မသိသော field များကို လျစ်လျူရှုပါ။
- ကျယ်ပြန့်ပြီး အကန့်အသတ်မဲ့သော query များသည် peer ၏ အလုပ်နှင့် client ၏ memory ကို တိုးစေသည်။ အသုံးပြုသူနှင့် သင့်လျော်သော logical ကန့်သတ်ချက်နှင့် စာမျက်နှာအရွယ်အစားကို သတ်မှတ်ပါ။
- လက်မှတ်ထိုးထားသော `/v1/query` သည် စာရင်းပြုစုရေး API မဟုတ်ပါ။ ၎င်းသည် singular query များနှင့် filter မပါသော iterable စတင်မှုအနည်းငယ်ကို လက်ခံပြီး `FindDomains` သို့မဟုတ် `FindAssetDefinitions` ကဲ့သို့သော အခြား query များကို `signed_query_shape_not_admitted` ဖြင့် ငြင်းပယ်သည်။ collection endpoint များ၊ CLI `list` command များနှင့် SDK collection reader များသည် filter၊ sort နှင့် cursor သဒ္ဒါ တစ်ခုတည်းကို မျှဝေအသုံးပြုသည်။

## အရင်းအမြစ်နှင့် ဆက်စပ်သော စာတမ်းများ {#source-and-related-docs}

- [ပုံသေသတ်မှတ်ထားသော commit ရှိ Torii collection query သတ်မှတ်ချက်](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ မျှဝေသုံး query ဘာသာစကား](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ CLI collection flag များ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ Rust collection ဖတ်ရှုမှုများနှင့် cursor iterator](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ လက်မှတ်ထိုးထားသော query ဝင်ခွင့်](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Query များ](/my/blockchain/queries.md)
- [မေးမြန်းချက် အကိုးအကား](/my/reference/queries.md)
- [Torii collection endpoint များ](/my/reference/torii-endpoints.md#collection-queries)
- [Stream ဖြစ်ရပ်များ](/my/cookbook/stream-events.md)
- [JavaScript နှင့် TypeScript](/my/guide/tutorials/javascript.md)
