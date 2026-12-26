---
translation_locale: my
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# လယ်ဂျာအခြေအနေ ဖတ်ခြင်း {#query-ledger-state}

## ရရှိမည့်ရလဒ် {#outcome}

စစ်ထုတ်ကိန်းများ၊ အစဉ်လိုက်စီခြင်း၊ အကွက်ရွေးချယ်ခြင်းနှင့် စာမျက်နှာခွဲခြင်းတို့ကို သုံး၍ ဒိုမိန်းများ၊ အကောင့်များ၊ ပိုင်ဆိုင်မှုများ၊ NFT များနှင့် ထရန်ဇက်ရှင်များကို ဖတ်ပါ။ HTTP မှတစ်ဆင့်ဖြစ်စေ၊ CLI နှင့် Rust တို့တွင်ဖြစ်စေ ဒေတာဖတ်ရန် တောင်းဆိုချက်ရေးသည့် ဘာသာစကားတစ်မျိုးတည်းကို သုံးပြီး မှတ်တမ်းတစ်ခုချင်းကို လက်မှတ်ပါ တောင်းဆိုချက်ဖြင့် ဖတ်ရမည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- `curl`၊ `jq`၊ Node.js 24 နှင့် လက်ရှိ `iroha` CLI။
- Taira သို့ ဖတ်ရန်သက်သက် ဝင်ရောက်ခွင့်။
- CLI နှင့် Rust နမူနာများအတွက် Taira သို့မဟုတ် ထုတ်လုပ်ထားသော [စက်တွင်းကွန်ရက်](/my/get-started/launch-iroha.md) အတွက် ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်။
- Rust နမူနာအတွက် ချိတ်ဆက်မည့် ကွန်ရက်က သုံးသည့် Iroha မူရင်းကုဒ်ဗားရှင်းကိုပင် အတိအကျ သုံးရန် သတ်မှတ်ထားသော ပရောဂျက်တစ်ခု။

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

### 2. CLI ဖြင့် စစ်ထုတ်ပြီး တစ်သုတ်စီ စုခြင်း {#_2-filter-and-batch-with-the-cli}

CLI ရှိ `list` ကွန်မန်းများက ထိုထိန်းချုပ်ချက်များကိုပင် ရွေးချယ်စရာများအဖြစ် လက်ခံသည်။

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

စစ်ထုတ်ကိန်းများတွင် `=`၊ `!=`၊ `<`၊ `<=`၊ `>`၊ `>=`၊ `in [...]`၊ `exists(...)` နှင့် `is null` တို့ကို `and`၊ `or`၊ `not` တို့နှင့် တွဲသုံးနိုင်သည်။ စာသားတွဲများအတွက် မျက်တောင်နှစ်ထပ်ကို သုံးသည်။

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

### 5. လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်ဖြင့် မှတ်တမ်းတစ်ခု ဖတ်ခြင်း {#_5-read-one-record-with-a-signed-query}

`account get` နှင့် `ledger asset get` ကဲ့သို့သော ကွန်မန်းများက မှတ်တမ်းတစ်ခုအတွက် လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်ကို ပို့သည်။ `ledger query stdin` က ကွန်ရက်ပါရာမီတာများ ဖတ်ရန်ကဲ့သို့ ပံ့ပိုးထားသည့် မည်သည့်တောင်းဆိုချက်ကိုမဆို JSON အဖြစ် ပို့သည်။

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

လက်မှတ်ပါသဖြင့် ကွန်ရက်က သင့်အကောင့်သာ ဖတ်ခွင့်ရှိသည့် ဒေတာကို ပြန်ပေးနိုင်သည်။ [ဒေတာဖတ်ရန် တောင်းဆိုချက်ဆိုင်ရာ ကိုးကားချက်](/my/reference/queries.md) တွင် တောင်းဆိုချက်အမျိုးအစားများကို ဖော်ပြထားသည်။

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
- `signed_query_shape_not_admitted` ဆိုလျှင် လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်ဖြင့် စာရင်းတောင်းထားသည်။ ဒေတာအစုဆိုင်ရာ ကွန်မန်းကို ပြောင်းသုံးပါ။ လက်မှတ်ပါ တောင်းဆိုချက်များတွင် မှတ်တမ်းတစ်ခုချင်း ဖတ်သည့်အမျိုးအစားများနှင့် ID စာရင်းအပြည့်အစုံ အနည်းငယ်ကို လက်ခံသည်။
- `query_scan_limit_exceeded` ဆိုလျှင် ဒေတာဖတ်ရန် တောင်းဆိုချက်အရ ဖတ်ရမည့် အတန်းအရေအတွက် များလွန်းသည်။ `id` စစ်ထုတ်ကိန်း ထည့်ပါ သို့မဟုတ် `include_total` ကို ဖယ်ပါ။
- အများသုံးနုဒ်က လက်မှတ်မပါသည့် တောင်းဆိုချက်အတွက် အများမြင်နိုင်သည့် ဒေတာကိုသာ ပြန်ပေးသည်။ အတန်းတစ်ခု မတွေ့ခြင်းသည် အော့ဘ်ဂျက် မရှိ၍မဟုတ်ဘဲ မြင်ခွင့်ဆိုင်ရာ စည်းမျဉ်းကြောင့် ဖြစ်နိုင်သည်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဒေတာအစုမှ ဒေတာဖတ်ရန် တောင်းဆိုချက်ဆိုင်ရာ သတ်မှတ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ လက်မှတ်ပါ ဒေတာဖတ်ရန် တောင်းဆိုချက်၏ JSON ပုံစံ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Rust ဖြင့် ဒေတာအစုမှ ဒေတာဖတ်ရန် တောင်းဆိုချက် နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [ဒေတာဖတ်ရန် တောင်းဆိုချက်များ](/my/blockchain/queries.md)
- [ဒေတာဖတ်ရန် တောင်းဆိုချက်ဆိုင်ရာ ကိုးကားချက်](/my/reference/queries.md)
- [JavaScript နှင့် TypeScript](/my/guide/tutorials/javascript.md)
