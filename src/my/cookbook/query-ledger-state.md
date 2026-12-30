---
translation_locale: my
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+claude-opus-5-5
---

# လယ်ဂျာအခြေအနေ ဖတ်ခြင်း {#query-ledger-state}

## ရရှိမည့်ရလဒ် {#outcome}

စစ်ထုတ်ကိန်းများ၊ အစဉ်လိုက်စီခြင်း၊ အကွက်ရွေးချယ်ခြင်းနှင့် စာမျက်နှာခွဲခြင်းတို့ကို သုံး၍ ဒိုမိန်းများ၊ အကောင့်များ၊ ပိုင်ဆိုင်မှုများ၊ NFT များနှင့် ထရန်ဇက်ရှင်များကို ဖတ်ပါ။ HTTP မှတစ်ဆင့်ဖြစ်စေ၊ CLI နှင့် Rust တို့တွင်ဖြစ်စေ ဒေတာဖတ်ရန် တောင်းဆိုချက်ရေးသည့် ဘာသာစကားတစ်မျိုးတည်းကို သုံးပြီး မှတ်တမ်းတစ်ခုချင်းကို လက်မှတ်ပါ တောင်းဆိုချက်ဖြင့် ဖတ်ရမည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- `curl`၊ `jq`၊ Node.js 24 နှင့် လက်ရှိ `iroha` CLI။
- Taira သို့ ဖတ်ရန်သက်သက် ဝင်ရောက်ခွင့်။
- CLI နှင့် Rust နမူနာများအတွက် Taira သို့မဟုတ် ထုတ်လုပ်ထားသော [စက်တွင်းကွန်ရက်](/my/get-started/launch-iroha.md) အတွက် ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်။
- Rust နမူနာအတွက် ချိတ်ဆက်မည့် ကွန်ရက်က သုံးသည့် Iroha မူရင်းကုဒ်ဗားရှင်းကိုပင် အတိအကျ သုံးရန် သတ်မှတ်ထားသော ပရောဂျက်တစ်ခု။
- SDK ဥပမာများအတွက် ထို revision မှ `@iroha/iroha-js` သို့မဟုတ် `iroha_python`။

## အဆင့်များ {#steps}

### 1. Taira ရှိ အများသုံးဒေတာကို စာမျက်နှာအလိုက် ဖတ်ခြင်း {#_1-page-through-a-public-taira-resource}

ဒေတာအစုတိုင်းက အောက်ပါထိန်းချုပ်ချက်များကို လက်ခံသည်။

| ထိန်းချုပ်ချက် | နမူနာ | အဓိပ္ပာယ် |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | ရွေးယူမည့် အတန်းများအတွက် စည်းကမ်းချက်ကို SQL ၏ `WHERE` အပိုဒ်ကဲ့သို့ ရေးသည် |
| `sort` | `-quantity,id` | အစဉ်စီရန် ကီးများ။ `-` က ကြီးစဉ်ငယ်လိုက်ဟု ဆိုလိုသည် |
| `select` | `id,name` | ပြန်ပေးရမည့် အကွက်များ |
| `limit` | `50` | တစ်မျက်နှာလျှင် အတန်းအရေအတွက်။ မူလသတ်မှတ်ချက်မှာ 100 ဖြစ်ပြီး နုဒ်များက မူလသတ်မှတ်ချက်အရ 500 အထိ ခွင့်ပြုသည် |
| `cursor` | ယခင် `next_cursor` | စာမျက်နှာတစ်ခုပြီးသည့်နေရာမှ ဆက်ဖတ်ရန် |
| `include_total` | `true` | ကိုက်ညီသည့် အတန်းအရေအတွက် အတိအကျကိုပါ ပြန်ပေးရန် |

စာမျက်နှာတစ်ခုတွင် `items` နှင့် `next_cursor` ပါသည်။ `next_cursor` က `null` ဖြစ်သည်အထိ စာမျက်နှာများကို ဖတ်ပါ။ စာမျက်နှာတွင် အတန်းနည်းနည်းသာ ပါလျှင်ဖြစ်စေ၊ လုံးဝအလွတ်ဖြစ်လျှင်ပင်ဖြစ်စေ ဆက်ဖတ်ရန် နေရာညွှန်တန်ဖိုး ပါနိုင်သေးသည်။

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

စုစုပေါင်းတွက်ရန် ဒေတာအားလုံးကို စစ်ဖတ်ရသဖြင့် ဖော်ပြမည့်အခါမှသာ တောင်းပါ။

ရှည်လျားသည့် စစ်ထုတ်ကိန်းများကို `POST` ကိုယ်ထည်တွင် ထည့်ခြင်းက ပိုသင့်တော်သည်။ `POST` ဖြင့် အတန်းများကို အုပ်စုခွဲပြီး တစ်စုချင်းစီ၏ စုစုပေါင်းကိုလည်း တွက်နိုင်သည်။ အောက်ပါနမူနာက ပိုင်ရှင်တစ်ဦးစီ၏ ဒိုမိန်းအရေအတွက်ကို ရေတွက်သည်။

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

Function များမှာ `count`၊ `sum`၊ `min`၊ `max`၊ `avg` နှင့် `distinct_count` တို့ ဖြစ်သည်။ Aggregate တစ်ခုသည် `group_by` field အများဆုံး 8 ခုနှင့် metric 16 ခုကို လက်ခံသည်။ Aggregate များနှင့် `include_total` သည် ကိုက်ညီသော set အပြည့်အစုံကို scan လုပ်သောကြောင့် လိုအပ်မှသာ တောင်းဆိုပါ။ `total` နှင့် `count` တို့သည် အတိအကျ ဖြစ်သည်။ `avg` သည် ဒဿမ ခြောက်နေရာ သို့မဟုတ် ပေါင်းလဒ်၏ scale အနက် ပိုကြီးသည့်အတိုင်း သုညဘက်သို့ ဖြတ်၍ အနီးစပ်ဆုံးတန်ဖိုး ယူသည်။

`POST …/query` သည် တူညီသော ထိန်းချုပ်မှုများကို JSON object တစ်ခုအဖြစ် လက်ခံသည်။ ၎င်း၏ `filter` သည် ပရိုဂရမ်များ တည်ဆောက်သည့် JSON ပုံစံကိုလည်း သုံးနိုင်သည်- `op` (`and`၊ `or`၊ `not`၊ `eq`၊ `ne`၊ `lt`၊ `lte`၊ `gt`၊ `gte`၊ `in`၊ `nin`၊ `exists` သို့မဟုတ် `is_null`) နှင့် `args` ပါသော node များ။ JSON ပုံစံရှိ ဒဿမကိန်းများသည် `"10.5"` ကဲ့သို့ အတိအကျ string များ ဖြစ်သည်။

### 2. CLI ဖြင့် စစ်ထုတ်ပြီး တစ်သုတ်စီ စုခြင်း {#_2-filter-and-batch-with-the-cli}

CLI ရှိ `list` ကွန်မန်းများက ထိုထိန်းချုပ်ချက်များကိုပင် ရွေးချယ်စရာများအဖြစ် လက်ခံသည်။

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

နှိုင်းယှဉ်မှုများမှာ `=`၊ `!=`၊ `<`၊ `<=`၊ `>`၊ `>=`၊ `in [...]` နှင့် `not in [...]` တို့ ဖြစ်သည်။ `exists(field)`၊ `field is null` နှင့် `field is not null` တို့သည် field ရှိ၊ မရှိကို စစ်ဆေးသည်။ ၎င်းတို့ကို `and`၊ `or`၊ `not` နှင့် ကွင်းများဖြင့် ပေါင်းစပ်ပါ။ `metadata.<key>` သည် metadata entry တစ်ခုကို ညွှန်းသည်။ `display-name` ကဲ့သို့ identifier မဟုတ်သော path အပိုင်းကို backtick များဖြင့် ဝန်းရံပါ။ ဒဿမကိန်းများသည် အတိအကျဖြစ်သောကြောင့် `10.5` နှင့် `"10.5"` သည် တူညီသော literal ဖြစ်သည်။ `!=` နှင့် `not in` တို့သည် ထို field မပါသော row များနှင့်လည်း ကိုက်ညီသည်။

`--all` က နေရာညွှန်တန်ဖိုးတိုင်းအတိုင်း ဆက်ဖတ်သည်။ `-o jsonl` ဖြင့် သုံးလျှင် စာမျက်နှာများ ရောက်လာသည်နှင့် တစ်ကြောင်းလျှင် တစ်တန်းစီ ရေးထုတ်သည်။

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. မက်တာဒေတာဖြင့် စစ်ထုတ်ပြီး အကွက်များ ရွေးခြင်း {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` က မက်တာဒေတာတစ်ခုကို ညွှန်းသည်။ ယင်းကို အခြေခံ၍ စစ်ထုတ်ပါ၊ အစဉ်စီပါ သို့မဟုတ် ယင်းတန်ဖိုးကို ပြန်ပေးပါ။ ရိုးရိုးအမှတ်အသား မဟုတ်သည့် ကီးကို နောက်ပြန်မျက်တောင်အတွင်း ထည့်ရေးပါ။

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

collection ၏ စီရန် key များသည် ကြေညာထားသော field များနှင့် `metadata.<key>` ကို လက်ခံသည်။ ကြီးစဉ်ငယ်လိုက်စီရန် key ၏ ရှေ့တွင် `-` ကို ထည့်ပါ။ key မပါသော row များသည် ငယ်စဉ်ကြီးလိုက် အစီအစဉ်တွင် အရင်ဆုံးနေရာယူပြီး တူညီနေသည့် row များသည် row ၏ အထောက်အထားအတိုင်း စီသောကြောင့် collection တစ်ခုလုံးတွင် တသမတ်တည်း ဖြည့်သွင်းထားသော key ကို အသုံးပြုပါ။

### 4. Rust မှ စာမျက်နှာခွဲဖတ်ခြင်း {#_4-page-from-rust}

Rust ကလိုင်းယင့်က ဒေတာအမျိုးအစား သတ်မှတ်ထားသော အစိတ်အပိုင်းများဖြင့် အလားတူ ဒေတာဖတ်ရန် တောင်းဆိုချက်ကို တည်ဆောက်သည်။ `list_page` က စာမျက်နှာတစ်ခုကို ဖတ်ပြီး `list` က လိုအပ်ချိန်တွင် နောက်ထပ်စာမျက်နှာများကို ရယူပေးသည့် အစဉ်လိုက်ဖတ်ကိရိယာကို ပြန်ပေးသည်။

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

`next_cursor` သည် ၎င်း၏ collection၊ path၊ filter၊ sort နှင့် aggregate တို့နှင့် ချိတ်ဆက်ထားသော opaque keyset နေရာတစ်ခု ဖြစ်သည်။ ၎င်းကို ဘယ်သောအခါမျှ parse မလုပ်ပါနှင့်၊ ကိုယ်တိုင် မဖန်တီးပါနှင့်။ မတူသော filter သို့မဟုတ် sort ဖြင့် ပြန်မသုံးပါနှင့်။ Torii သည် ထိုသို့ပြုလုပ်မှုကို `invalid_cursor` ဖြင့် ပယ်ချသည်။ `limit`၊ `select` နှင့် `include_total` တို့သည် စာမျက်နှာများကြား ပြောင်းလဲနိုင်သည်။ စာမျက်နှာများကြား ထည့်သွင်းခြင်း သို့မဟုတ် ဖယ်ရှားခြင်းခံရသော row များကြောင့် နောက်စာမျက်နှာတွင် မသက်ဆိုင်သော row များ ထပ်ပေါ်ခြင်း သို့မဟုတ် ကျော်သွားခြင်း ဘယ်သောအခါမျှ မဖြစ်ပါ။

### 5. လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်ဖြင့် မှတ်တမ်းတစ်ခု ဖတ်ခြင်း {#_5-read-one-record-with-a-signed-query}

`account get` နှင့် `ledger asset get` ကဲ့သို့သော ကွန်မန်းများက မှတ်တမ်းတစ်ခုအတွက် လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်ကို ပို့သည်။ `ledger query stdin` က ကွန်ရက်ပါရာမီတာများ ဖတ်ရန်ကဲ့သို့ ပံ့ပိုးထားသည့် မည်သည့်တောင်းဆိုချက်ကိုမဆို JSON အဖြစ် ပို့သည်။

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

လက်မှတ်ပါသဖြင့် ကွန်ရက်က သင့်အကောင့်သာ ဖတ်ခွင့်ရှိသည့် ဒေတာကို ပြန်ပေးနိုင်သည်။ [ဒေတာဖတ်ရန် တောင်းဆိုချက်ဆိုင်ရာ ကိုးကားချက်](/my/reference/queries.md) တွင် တောင်းဆိုချက်အမျိုးအစားများကို ဖော်ပြထားသည်။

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

Explorer feed များသည် `filter`၊ `select`၊ `limit` နှင့် `cursor` တို့ဖြင့် `GET /v1/explorer/{collection}` နှင့် `POST /v1/explorer/{collection}/query` ကို သုံးသည်။ Feed များမှာ `accounts`၊ `domains`၊ `asset-definitions`၊ `assets`၊ `nfts`၊ `rwas`၊ `blocks`၊ `transactions`၊ `transactions/latest`၊ `instructions` နှင့် `instructions/latest` တို့ ဖြစ်သည်။ ၎င်းတို့သည် ပုံသေ server အစီအစဉ်ကို ထိန်းထားပြီး စိတ်ကြိုက် sorting၊ `include_total=true` နှင့် aggregation ကို ပယ်ချကာ ပုံသေအားဖြင့် စာမျက်နှာတစ်ခုလျှင် row 25 ခု၊ အများဆုံး 100 ခု သို့မဟုတ် `blocks` အတွက် အများဆုံး 1,000 ခု ပြန်ပေးသည်။ Filter လုပ်ထားသော စာမျက်နှာတစ်ခုသည် ဆက်လက်ဖတ်ရှုမှုတစ်ခုနှင့်အတူ ဗလာဖြစ်နိုင်ပြီး cursor သည် filter အပြည့်အစုံနှင့် ခေါ်ဆိုသူ၏ မြင်နိုင်ခွင့်ကို ချိတ်ဆက်ထားသည်။

အကောင့်များပေါ်ရှိ `domain` ကဲ့သို့ အဖွဲ့ဝင်ဖြစ်မှု selector များသည် filter အတွက်သာ ဖြစ်ပြီး အပြင်ဘက် conjunction အတွင်း string ညီမျှမှုတစ်ခုတည်းကို လက်ခံသည်:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Endpoint အကိုးအကား](/my/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) တွင် feed တစ်ခုစီ၏ အဖွဲ့ဝင်ဖြစ်မှု selector များကို ဖော်ပြထားသည်။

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

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

ဒိုမိန်းအတိအကျဖြင့် စစ်ထုတ်ကိန်းက `universal.universal` ကိုသာ ပြန်ပေးသင့်သည်။ CLI အောင်မြင်စွာ အဆုံးသတ်ရုံဖြင့် မဆုံးဖြတ်ဘဲ ရလဒ်ကို စစ်ဆေးပါ။

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

စာမျက်နှာခွဲသည့် အက်ပ်၏ ဒေတာဖတ်ရန် တောင်းဆိုချက်များအတွက် စာမျက်နှာများကြား ID မထပ်ကြောင်းနှင့် `next_cursor` က `null` ဖြစ်လျှင် သင့်ကုဒ်က ရပ်ကြောင်းကိုလည်း စမ်းသပ်ပါ။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `400 invalid_query` က လက်ခံသည့် ပါရာမီတာအမည်များကို စာရင်းပြသည်။ ထိန်းချုပ်ချက်တစ်ခုစီ တစ်ကြိမ်သာ ပါနိုင်သည်။
- `400 invalid_filter` က ရေးထုံးအမှားရှိသည့် ကော်လံကို ပြသည်။ အကွက်အမည်ကို မသိလျှင် အနီးစပ်ဆုံး အကွက်အမည်ကို ပြသည်။ ရှဲလ်တွင် စစ်ထုတ်ကိန်းတစ်ခုလုံးကို မျက်တောင်တစ်ထပ်အတွင်း ထည့်ပါ။
- `400 invalid_cursor` ဆိုလျှင် စာမျက်နှာတစ်ခုနှင့်တစ်ခုကြား စစ်ထုတ်ကိန်း၊ အစဉ်စီပုံ သို့မဟုတ် လမ်းကြောင်း ပြောင်းသွားသည်။ ပထမစာမျက်နှာမှ ပြန်စပါ။ `limit` နှင့် `select` ကိုမူ ပြောင်းနိုင်သည်။
- `--filter` နှင့် HTTP `filter` parameter တို့သည် `id = "universal.universal"` သို့မဟုတ် `exists(metadata.tier)` ကဲ့သို့ Torii ၏ စာသားသဒ္ဒါကို လက်ခံသည်။ JSON predicate object သည် filter စာသား မဟုတ်သောကြောင့် မမှန်ကန်သော `filter` အဖြစ် မအောင်မြင်ပါ။ `POST …/query` body တစ်ခုသာ JSON ပုံစံကို လက်ခံသည်။
- `signed_query_shape_not_admitted` ဆိုလျှင် လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်ဖြင့် စာရင်းတောင်းထားသည်။ ဒေတာအစုဆိုင်ရာ ကွန်မန်းကို ပြောင်းသုံးပါ။ လက်မှတ်ပါ တောင်းဆိုချက်များတွင် မှတ်တမ်းတစ်ခုချင်း ဖတ်သည့်အမျိုးအစားများနှင့် ID စာရင်းအပြည့်အစုံ အနည်းငယ်ကို လက်ခံသည်။
- `query_scan_limit_exceeded` သည် row၊ group နှင့် ကွဲပြားသောတန်ဖိုး ကန့်သတ်ချက်များနှင့် ဘေးကင်းသော ဆက်လက်ဖတ်ရှုမှုကို မထုတ်ပေးနိုင်သော မှတ်တမ်း scan များကို ခြုံငုံသည်။ ဥပမာ မှတ်တမ်း collection များပေါ်တွင် `block_height` ကန့်သတ်ချက်များဖြင့် filter ကို ကျဉ်းမြောင်းစေပါ။ `query_capacity_exceeded` ဆိုသည်မှာ ဖတ်ရှုမှုသည် ခွင့်ပြုထားသော byte ဘတ်ဂျက်ကို ကျော်လွန်သွားခြင်း ဖြစ်နိုင်သည်။ ပိုသေးငယ်သော စာမျက်နှာ သို့မဟုတ် ရွေးချယ်မှုပိုတင်းကျပ်သော query ကို သုံးပါ။
- Row များတွင် field အသစ်များ ပါလာနိုင်သည်။ သင့် client မသိသော field များကို လျစ်လျူရှုပါ။
- အများသုံးနုဒ်က လက်မှတ်မပါသည့် တောင်းဆိုချက်အတွက် အများမြင်နိုင်သည့် ဒေတာကိုသာ ပြန်ပေးသည်။ အတန်းတစ်ခု မတွေ့ခြင်းသည် အော့ဘ်ဂျက် မရှိ၍မဟုတ်ဘဲ မြင်ခွင့်ဆိုင်ရာ စည်းမျဉ်းကြောင့် ဖြစ်နိုင်သည်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဒေတာအစုမှ ဒေတာဖတ်ရန် တောင်းဆိုချက်ဆိုင်ရာ သတ်မှတ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်၏ JSON ပုံစံ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ မျှဝေသုံး query ဘာသာစကား](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ CLI collection flag များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ Rust collection ဖတ်ရှုမှုများနှင့် cursor iterator](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Rust ဖြင့် ဒေတာအစုမှ ဒေတာဖတ်ရန် တောင်းဆိုချက် နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [ဒေတာဖတ်ရန် တောင်းဆိုချက်များ](/my/blockchain/queries.md)
- [ဒေတာဖတ်ရန် တောင်းဆိုချက်ဆိုင်ရာ ကိုးကားချက်](/my/reference/queries.md)
- [Torii collection endpoint များ](/my/reference/torii-endpoints.md#collection-queries)
- [Stream ဖြစ်ရပ်များ](/my/cookbook/stream-events.md)
- [JavaScript နှင့် TypeScript](/my/guide/tutorials/javascript.md)
