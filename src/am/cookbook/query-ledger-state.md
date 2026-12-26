---
translation_locale: am
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የመዝገቡን ሁኔታ መጠየቅ {#query-ledger-state}

## ውጤት {#outcome}

ማጣሪያ፣ ቅደም ተከተል፣ የመስክ ምርጫና ውጤቶችን በገጽ የመከፋፈል ዘዴ ተጠቅመው ጎራዎችን፣ መለያዎችን፣ ንብረቶችን፣ NFT እና ግብይቶችን ያንብቡ። በHTTP፣ በCLI እና በRust ተመሳሳይ የንባብ ጥያቄ ቋንቋ ይጠቀማሉ። በተፈረመ የንባብ ጥያቄም ግቤቶችን አንድ በአንድ ያነባሉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ Node.js 24 እና የአሁኑ `iroha` CLI።
- ለንባብ ብቻ የሚያገለግል የTaira መዳረሻ።
- ለCLI እና Rust ምሳሌዎች የTaira ወይም የተፈጠረ [የአካባቢ አውታረ መረብ](/am/get-started/launch-iroha.md) የደንበኛ ውቅር።
- ለRust ምሳሌ፣ የታለመው መረብ የሚጠቀምበትን የIroha ምንጭ ኮድ ክለሳ ብቻ እንዲጠቀም የተዋቀረ ፕሮጀክት።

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

### 2. በCLI ያጣሩና በጥቅል ያደራጁ {#_2-filter-and-batch-with-the-cli}

የCLI `list` ትእዛዞች እነዚሁን መቆጣጠሪያዎች እንደ አማራጭ ይቀበላሉ፦

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

ማጣሪያዎች `=`፣ `!=`፣ `<`፣ `<=`፣ `>`፣ `>=`፣ `in [...]`፣ `exists(...)` እና `is null` ይደግፋሉ። እነዚህን በ`and`፣ `or` እና `not` ማጣመር ይቻላል። ሕብረቁምፊዎች በድርብ ጥቅሶች ይታጠራሉ።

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

### 5. በተፈረመ የንባብ ጥያቄ አንድ ግቤት ያንብቡ {#_5-read-one-record-with-a-signed-query}

እንደ `account get` እና `ledger asset get` ያሉ ትእዛዞች ለአንድ ግቤት የተፈረመ የንባብ ጥያቄ ይልካሉ። `ledger query stdin` ማንኛውንም የሚደገፍ የንባብ ጥያቄ፣ ለምሳሌ የመረቡን ግቤቶች የሚጠይቅ ጥያቄ፣ በJSON ቅርጽ ይልካል፦

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

ፊርማው መረቡ የእርስዎ መለያ ብቻ ማንበብ የሚችለውን ውሂብ እንዲመልስ ያስችላል። [የንባብ ጥያቄ ማጣቀሻው](/am/reference/queries.md) የንባብ ጥያቄ ዓይነቶችን ይዘረዝራል።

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
- `signed_query_shape_not_admitted` ማለት በተፈረመ የንባብ ጥያቄ ዝርዝር ተጠይቋል ማለት ነው። በምትኩ የስብስብ ትእዛዝ ይጠቀሙ። የተፈረሙ የንባብ ጥያቄዎች አንድ ግቤት የሚመልሱ ዓይነቶችንና ጥቂት ሙሉ የID ዝርዝሮችን ይቀበላሉ።
- `query_scan_limit_exceeded` ከታየ የንባብ ጥያቄው ከመጠን በላይ ረድፎችን ያነባል። የ`id` ማጣሪያ ይጨምሩ ወይም `include_total` ያስወግዱ።
- ይፋዊ ኖድ ላልተፈረመ ጥያቄ የሚመልሰው ይፋዊ ውሂብን ብቻ ነው። ረድፍ ያልታየው በታይነት ደንብ ምክንያት ሊሆን ይችላል። ይህ የግድ አካሉ የለም ማለት አይደለም።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የስብስብ የንባብ ጥያቄዎች ዝርዝር መግለጫ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የተፈረመ የንባብ ጥያቄ JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የRust የስብስብ የንባብ ጥያቄ ምሳሌ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [የንባብ ጥያቄዎች](/am/blockchain/queries.md)
- [የንባብ ጥያቄዎች ማጣቀሻ](/am/reference/queries.md)
- [JavaScript እና TypeScript](/am/guide/tutorials/javascript.md)
