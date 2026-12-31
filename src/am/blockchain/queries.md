---
translation_locale: am
translation_source: /blockchain/queries.md
translation_source_hash: 401de330cd8ea2eab9e68322ec2528db106707651f92058c21ac49920efb786f
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6
---

# የንባብ ጥያቄዎች {#queries}

ክስተቶች እንዲደርሷቸው የተመዘገቡ ደንበኞችና ማጣሪያዎች የብሎክ ሰንሰለቱን የሁኔታ ለውጦች መከታተል ይችላሉ። ወቅታዊውን ሁኔታ በቀጥታ ማየት ሲፈልጉ የንባብ ጥያቄ ይጠቀሙ።

የንባብ ጥያቄዎች በአወቃቀራቸው ትእዛዝ የሚመስሉ አነስተኛ የውሂብ አካላት ናቸው። ስለ መዝገቡ ወቅታዊ ሁኔታ ከአንድ የIroha አቻ አንጻር ዝርዝር መረጃ ለማግኘት የንባብ ጥያቄ ወደ አቻው ይላኩ።

ለማንበብ ሁለት መንገዶች አሉ፦

| መንገድ | የሚያገለግለው | አሠራር |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| የስብስብ መስመሮች | በመተግበሪያዎች፣ በመቆጣጠሪያ ሰሌዳዎችና በስክሪፕቶች ውስጥ ላሉ ዝርዝሮች | በ`/v1/...` መስመሮች በኩል JSON ከማጣሪያዎች፣ ከአደራደርና ከገጽ ጠቋሚ ጋር |
| የተፈረሙ የመዝገብ ንባብ ጥያቄዎች | ለአንድ የተወሰነ አካል ወይም በRust ወይም በስማርት ውል ውስጥ ዓይነቱ ለተገለጸ ውጤት | እንደ `FindAccountById` ያለ በመለያ የተፈረመ፣ ዓይነቱ የተገለጸ የንባብ ጥያቄ |

ሁለቱም አንድ አቻ የቅርቡን ብሎክ ከተገበረ በኋላ ያለውን ሁኔታ ያነባሉ። የንባብ ጥያቄ መዝገቡን ፈጽሞ አይቀይርም፣ የአገልግሎት ክፍያም አያስከፍልም።

አውታረ መረብ ሌላ መረጃም ሊያቀርብ ይችላል። በሁሉም የIroha አውታረ መረቦች ላይ መገኘቱ ዋስትና ያለው በንባብ ጥያቄ የሚገኘው የመዝገቡ ወቅታዊ ሁኔታ መረጃ ብቻ ነው።

Iroha እንደተሰማራበት ሥርዓት ተጨማሪ መረጃ ሊገኝ ይችላል። ለምሳሌ የቴሌሜትሪ ውሂብ ይቅረብ አይቅረብ የሚወስኑት የአውታረ መረቡ አስተዳዳሪዎች ናቸው። ሥራውን ራሱን ለመፈጸም ሊውል ከሚችለው የማስላት አቅም ለሥራው ክትትል ይመድቡ አይመድቡ ሙሉ በሙሉ የእነርሱ ውሳኔ ነው። እንደ መለያዎ ቀሪ ሒሳብ ማየት ያሉ አንዳንድ ተግባራት ግን ሁልጊዜ መገኘት አለባቸው።

የስብስብ መስመር በአንድ ጥያቄ ውጤቶቹን በአቻው በኩል [ማጣራት](#filters)፣ [መደርደር](#sorting) እና [በገጽ መከፋፈል](#pagination) ይችላል።

የንባብ ጥያቄ የሚመልሰው ውጤት በሚፈርምበት መለያ ይወሰናል። እያንዳንዱ የተመዘገበ መለያ የራሱን ውሂብ ማንበብ ይችላል። አንዳንድ የንባብ ጥያቄዎች ሙሉ መዝገቡን ስለሚዘረዝሩ የ`CanReadAllLedgerData` ፈቃድ ይፈልጋሉ። [የንባብ ጥያቄዎች ማጣቀሻው](/am/reference/queries.md) የእያንዳንዱን ጥያቄ የመዳረሻ ደንብ ያሳያል።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

Taira ለተለመዱ ሀብቶች በJSON በኩል የንባብ ጥያቄ ብቻ የሚያቀርቡ አጋዥ ተግባራትን ያቀርባል። SDK ከማዋሃድዎ በፊት ውጤቶችን በገጽ መከፋፈልና ምላሾችን ማስተናገድ ለመለማመድ ይጠቀሙባቸው፦

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

የመተግበሪያ ችግር ሲመረምሩ እነዚህን የመጀመሪያ ደረጃ ፍተሻዎች ከተፈረሙ ግብይቶች ሙከራዎች ለይተው ያካሂዱ። ለንባብ ብቻ የሚውል ጥያቄ ሳይሳካ ሲቀር ከፈራሚው ቅንብር በፊት ብዙውን ጊዜ መፈተሽ ያለብዎት የግንኙነት ነጥቡ መሥራቱን፣ መረቡ ተደራሽ መሆኑን ወይም መስመሩ ተኳኋኝ መሆኑን ነው።

## የንባብ ጥያቄ መፍጠር {#create-a-query}

ዝርዝር ለማንበብ በ`ListQuery` ይግለጹትና የስብስቡን ስም ይጥቀሱ። ይህ ምሳሌ የደንበኛው መለያ ባለቤት የሆነባቸውን የንብረት ዓይነት መግለጫዎች ያነባል፦

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

አንድ አካል ለማንበብ ወይም ዓይነቱ የተገለጸ የRust እሴት ለማግኘት የመዝገብ ንባብ ጥያቄ ይላኩ። _ነጠላ_ የንባብ ጥያቄ አንድ እሴት፣ _በተራ የሚነበብ_ የንባብ ጥያቄ ደግሞ ብዙ እሴቶችን ይመልሳል፦

```rust
let parameters = client.client().query_single(FindParameters)?;

for trigger in client.client().query(FindActiveTriggerIds).execute()? {
    println!("{}", trigger?);
}
```

ለመተግበሪያ ዝርዝሮች ማጣራትን፣ መደርደርን፣ የተመረጡ መስኮችን፣ ድምር ውጤቶችን እና የጠቋሚ ገጽ አሰጣጥን የሚያቀርቡትን [የTorii ስብስብ መጠይቆች](/am/cookbook/query-ledger-state.md) ይጠቀሙ። የተፈረመው `POST /v1/query` ነጠላ መጠይቆችን እና አሥር ሊደጋገሙ የሚችሉ የመጠይቅ ጅማሬዎችን ይቀበላል። `FindPeers`፣ `FindAssetFiTransferReceiptV1`፣ `FindAssetFiContextV1` እና `FindAssetEscrowsByAssetDefinitionV1` የመጀመሪያውን ስብስብ ያለ ቀጣይ ክፍል የሚመልሰውን ጊዜያዊ የጠቋሚ ሁነታ ይፈልጋሉ። `FindAccountIds`፣ `FindTriggers`፣ `FindActiveTriggerIds`፣ `FindAssetUidPoliciesV1`፣ `FindAssetUidEnrollmentV1` እና `FindAssetFiLinkV1` የተከማቹ ጠቋሚዎችንም ይቀበላሉ። አሥሩም ሁሉንም የሚያዛምድ መስፈርት፣ የተገደበ ቆጠራ፣ ዜሮ ማካካሻ እና የሜታዳታ መደርደር አለመኖርን ይፈልጋሉ። Torii ሌላ ማንኛውንም ሊደጋገም የሚችል ቅርጽ በHTTP 400 `query_validation_failed` እና በ`signed_query_shape_not_admitted` በሚጀምር፣ መጠይቁን በሚሰይም እና የስብስብ መገናኛ ነጥቦችን በሚዘረዝር መልእክት ውድቅ ያደርጋል። ከታች ያለው ካታሎግ በሰንሰለት ላይ በሚደረግ አፈጻጸም የሚጠቀሙ መጠይቆችንም ይሸፍናል፤ አንድ መጠይቅ እዚህ መኖሩ የተፈረመው `/v1/query` ይቀበለዋል ማለት አይደለም።

ሌሎቹ SDK ተመሳሳይ የስብስብ ንባብ ዘዴዎችን ያቀርባሉ። [የቋንቋዎቹን መመሪያዎች](/am/guide/tutorials/index.md) ይመልከቱ። በትእዛዝ መስመር ላይ `list` እና `get` የተባሉትን ንዑስ ትእዛዞች ይጠቀሙ፣ ለምሳሌ `iroha ledger asset list`።

## ውጤቶችን በገጽ መከፋፈል {#pagination}

የስብስብ መስመር በአንድ ጊዜ አንድ ገጽ ይመልሳል። `limit` የገጹን መጠን ይወስናል። ተጨማሪ ረድፎች ካሉ ምላሹ `next_cursor`ን ይይዛል። ቀጣዩን ገጽ ለማግኘት ጠቋሚውን ሳይቀይሩ ከቀድሞው ማጣሪያና ቅደም ተከተል ጋር መልሰው ይላኩ። ማቆም ያለብዎት `next_cursor` ሳይኖር ሲቀር ብቻ ነው። ተጨማሪ ረድፎች እያሉ ገጹ አጭር አልፎ ተርፎም ባዶ ሊሆን ይችላል። በRust ውስጥ `client.list(...)` ጠቋሚውን ይከተልልዎታል፣ `client.list_page(...)` ደግሞ አንድ ገጽ ብቻ ይመልሳል።

`include_total`ን ካልጠየቁ ምላሹ ጠቅላላ ብዛቱን አይይዝም። ለመቁጠር ማጣሪያውን የሚያልፍ እያንዳንዱ ረድፍ ስለሚነበብ ለትላልቅ ስብስቦች አይጠቀሙበት።

በተራ የሚነበብ የተፈረመ የንባብ ጥያቄ ውጤቱን በጥቅል ይመልሳል፣ በነባሪ በእያንዳንዱ ጥቅል 100 ንጥሎች ይኖራሉ። ተራ በተራ አንባቢው ቀጣዩን ጥቅል ሲያስፈልገው ይጠይቃል። የጥቅሉን መጠን እስከ 10,000 ድረስ ለመቀየር `with_fetch_size`ን ይጠቀሙ። በተራ የሚነበቡ የተፈረሙ የንባብ ጥያቄዎች ማጣሪያ፣ የአደራደር ቅደም ተከተል ወይም የሚዘለሉ ንጥሎችን ብዛት አይቀበሉም።

## ማጣሪያዎች {#filters}

የንባብ ጥያቄ ሲፈጥሩ ከተወሰነው ሁኔታ ጋር የሚዛመዱ ውጤቶች ብቻ እንዲመለሱ ማጣሪያ መጠቀም ይችላሉ።

የስብስብ ማጣሪያ መስኮችን ያነጻጽራል፣ ንጽጽሮቹንም በ`and`፣ `or` እና `not` ያጣምራል። የጽሑፍ ቅርጹ የSQL `WHERE` ሐረግን ይመስላል። በመስመር `filter` ግቤትና በCLI የ`--filter` አማራጭ ውስጥ ይሠራል፦

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| ጽሑፍ | Rust | የሚዛመዱት |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1` | `field("a").eq(1)`, `.ne(1)` | እኩል፣ እኩል ያልሆኑ |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | ያነሱ ወይም የበለጡ እሴቶች |
| `a in [1, 2]`, `a not in [1, 2]` | `.is_in([1, 2])`, `.not_in([1, 2])` | ከተዘረዘሩት እሴቶች አንዱ የሆኑ ወይም አንዳቸውም ያልሆኑ |
| `a is null`, `a is not null` | `.is_null()`, `.is_not_null()` | የሌሉ ወይም ያሉ እሴቶች |
| `exists(a)` | `.exists()` | መስኩ ያላቸው አካላት |

በ[ሜታዳታ](/am/blockchain/metadata.md) እሴት ለማጣራት `metadata.<key>`ን ይጠቀሙ።

## መደርደር {#sorting}

የስብስብ መስመር ውጤቶችን በሚደግፋቸው መስኮች ይደረድራል። እኩል እሴቶች ሲኖሩ ቅደም ተከተሉን ለመወሰን ብዙ ቁልፎችን ያክሉ። ከትልቅ ወደ ትንሽ ለመደርደር ከቁልፉ በፊት `-` ያስቀምጡ፣ ለምሳሌ `sort=-quantity,id`። እንደ ግብይቶች ያሉ የታሪክ ስብስቦች ሁልጊዜ የቅርቡን ረድፍ አስቀድመው ይመልሳሉ፣ የአደራደር ቅደም ተከተልም አይቀበሉም።

## ማጣቀሻ {#reference}

ስለ እያንዳንዱ ዝርዝር መረጃ ለማግኘት [የሚገኙትን የንባብ ጥያቄዎች ዝርዝር](/am/reference/queries.md) ይመልከቱ።
