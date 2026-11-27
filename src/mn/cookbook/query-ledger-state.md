---
translation_locale: mn
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Блокчэйн бүртгэлийн төлөвийг лавлах {#query-ledger-state}

## Үр дүн {#outcome}

Taira-ийн JSON нөөцүүдийг уншиж, проекц хийгээд, дараа нь Torii-ийн цуглуулгын асуулгуудыг HTTP-ээр, CLI-аас болон SDKs-аас шүүлтүүр, эрэмбэлэлт, сервер талын проекц, агрегат, хуудасны хязгаар болон тунгалаг бус `next_cursor` үргэлжлэлтэйгээр ашиглана. Мөн гүйлгээний түүх болон Explorer-ийн урсгалуудыг хуудаслан үзэж, жагсаалтыг гарын үсэгтэй төрөлжсөн асуулгаар авахгүй, учир нь тэдгээр нь жагсаалтыг шүүх, эрэмбэлэх, проекц хийхгүй.

## Өмнөх шаардлагууд {#prerequisites}

- `curl`, `jq`, Node.js 24, ба одоогийн `iroha` CLI.
- Зөвхөн унших Taira хандалт.
- CLI жишээнүүдэд: Taira эсвэл үүсгэсэн локал сүлжээний клиентийн тохиргоо.
- Rust жишээний хувьд, зорьсон сүлжээтэй ижил Iroha эх үүсвэрийн шинэчлэлт дээр тогтсон төсөл.
- SDK-ийн жишээнүүдэд: тухайн хувилбарын `@iroha/iroha-js` эсвэл `iroha_python`.

## Алхамууд {#steps}

### 1. Нийтийн Taira нөөцөөр хуудаслах {#_1-page-through-a-public-taira-resource}

Нөөцийн маршрутууд нь самбарууд болон хурдан шалгалтуудад ашигтай. JSON-ийг асууж, хуудсыг бүрэн холбож, хариуг шалгасны дараа програмд зөвхөн шаардлагатай талбарыг төсөвлөөрэй.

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

Энэ HTTP гадаргуу `limit` болон тунгалаг бус `next_cursor`-оор хуудасладаг; түүнийг `null` болох хүртэл өөрчлөлгүйгээр `cursor` болгон буцааж илгээ. `total` нь зөвхөн `include_total=true`-г хүссэн үед гарч ирэх бөгөөд энэ нь бүрэн скан хийхийг шаарддаг.

### 2. CLI-ээр цуглуулгыг шүүх {#_2-filter-a-collection-with-the-cli}

CLI нь шүүлтүүр, проекц болон хуудасны хэмжээг цуглуулгын төгсгөл цэг рүү илгээж, нэг хуудас буюу `{items, next_cursor}`-г хэвлэдэг. `next_cursor`-ийг `null` болох хүртэл дагахын тулд `--all`-г нэм.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Шүүлт хуудаслахаас өмнө хийгддэг. Цуглуулга бүр зөвхөн өөрийн талбаруудыг хүлээн авдаг; үл мэдэгдэх талбар юуг ч тааруулахгүй байхын оронд `invalid_filter` буцаадаг.

Шүүлтүүрүүд SQL-ийн `WHERE` нөхцөл шиг уншигдана:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Харьцуулалтууд нь `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` болон `not in [...]` юм; `exists(field)`, `field is null` болон `field is not null` нь талбар байгаа эсэхийг шалгана. Тэдгээрийг `and`, `or`, `not` болон хаалтаар хослуулна. `metadata.<key>` нь нэг метаөгөгдлийн оруулгыг заана; `display-name` гэх мэт танигч биш замын сегментийг урвуу хашилтад хийнэ. Аравтын бутархай тоо яг утгатай тул `10.5` ба `"10.5"` нь ижил литерал юм. `!=` болон `not in` нь тухайн талбаргүй мөрүүдэд ч тохирно.

`ledger asset list`, `tx list` болон `explorer` командуудыг оролцуулаад цуглуулгын `list` команд бүр ижил тугуудыг хүлээн авна: `--filter` (өөр нэр нь `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` болон `--include-total`. `-o jsonl`-тэй үед `--all` нь хуудсууд ирэх тусам мөр бүрийг тусдаа шугамаар хэвлэнэ:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Тогтвортой мета өгөгдлийн түлхүүрээр эрэмбэлнэ {#_3-sort-by-a-stable-metadata-key}

Цуглуулгын эрэмбэлэх түлхүүрүүд зарлагдсан талбарууд болон `metadata.<key>`-г хүлээн авдаг; буурах дарааллаар эрэмбэлэхийн тулд түлхүүрийн өмнө `-` тавь. Өсөх дарааллаар эрэмбэлэхэд тухайн түлхүүргүй мөрүүд эхэнд орох бөгөөд ижил утгатай мөрүүд мөрийн таних тэмдгийн дагуу эрэмбэлэгддэг тул цуглуулгын туршид тогтмол бөглөгдсөн түлхүүрийг ашигла.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` нь сервер талын проекц юм: `--select id,metadata` нь зөвхөн тэдгээр талбарыг буцааж, үл мэдэгдэх талбар `invalid_select` буцаана. Сонгосон талбар бүр бүтэн мөр дэх JSON замаа хадгалдаг тул хөрөнгийн тодорхойлолтууд дээр `select=id,alias_binding.status` нь `{"id": …, "alias_binding": {"status": …}}`-г өгөх ба мөрөнд байхгүй талбарт `null` байна. Гарын үсэгтэй төрөлжсөн асуулгууд үргэлж бүтэн элементүүдийг буцаадаг тул тэдгээрийн үр дүнг дээрхтэй адил клиент талд `jq` эсвэл JavaScript-ээр проекц хийнэ.

### 4. Rust давтагчийг бүдэг заагуудыг дагахыг зөвшөөр {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` нь хуудасны хэмжээг тогтоодог. `list`-ийн буцаасан итератор нь одоогийн хуудсыг бүрэн уншсаны дараа л серверийн `next_cursor`-оор дараагийн хуудсыг хүсдэг бөгөөд `take` нь логик үр дүнг хязгаарладаг. Энд `client` нь `iroha::blocking::Client` юм.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` нь нэг хуудсыг түүний `next_cursor`-той хамт буцаана. `iroha::collections` нь Torii-ийн хуваалцсан асуулгын хэлийг дахин экспортолдог тул `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` хэлбэрээр бүтээсэн шүүлтүүр Torii-ийн задлан шинжилдэгтэй яг адил дүрслэгдэж, шалгагдана. Асинхрон `iroha::client::Client` нь ижил аргуудтай; түүний `list` нь `TryStreamExt::try_next`-ээр уншдаг урсгалыг буцаана.

`next_cursor` нь өөрийн цуглуулга, зам, шүүлтүүр, эрэмбэлэлт болон агрегатад холбогдсон, тунгалаг бус түлхүүрийн олонлогийн байрлал юм. Үүнийг хэзээ ч задлах эсвэл өөрөө зохиож үүсгэх хэрэггүй бөгөөд өөр шүүлтүүр эсвэл эрэмбэлэлттэй дахин бүү ашигла; Torii үүнийг `invalid_cursor`-оор татгалзана. `limit`, `select` болон `include_total` нь хуудас хооронд өөрчлөгдөж болно. Хуудас хооронд нэмэгдсэн эсвэл устгагдсан мөрүүд дараагийн хуудсанд хамааралгүй мөрүүдийг хэзээ ч давтах эсвэл алгасахад хүргэхгүй.

### 5. JSON асуулга илгээж, мөрүүдийг агрегатлах {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` нь ижил удирдлагуудыг JSON объект хэлбэрээр хүлээн авна. Түүний `filter` нь программуудын бүтээдэг JSON хэлбэрийг мөн ашиглаж болно: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` эсвэл `is_null`) болон `args` бүхий зангилаанууд. JSON хэлбэр дэх аравтын тоонууд `"10.5"` гэх мэт яг утгатай мөр тэмдэгтүүд байна.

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

`aggregate`-г зөвхөн `POST` хүлээн авна; энэ нь шүүгдсэн мөрүүдийг бүлэглэдэг бөгөөд `select`-тэй хамт ашиглах боломжгүй. `having` нь бүлгүүдийг шүүж, `sort` нь бүлгийн талбарууд болон хэмжүүрийн өөр нэрүүдийг ашиглаж болно:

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

Функцүүд нь `count`, `sum`, `min`, `max`, `avg` болон `distinct_count` юм. Агрегат хамгийн ихдээ 8 `group_by` талбар болон 16 хэмжүүр авна. Агрегатууд болон `include_total` нь таарсан бүх мөрийг хайдаг тул зөвхөн хэрэгтэй үедээ хүснэ. `total` ба `count` яг утгатай; `avg` нь зургаан аравтын орон эсвэл нийлбэрийн масштабын аль ихээр нь тэг рүү бөөрөнхийлнө.

### 6. Гүйлгээний түүхийг хуудаслах {#_6-page-through-transaction-history}

Гүйлгээнүүд (`POST /v1/transactions/query`), дансны гүйлгээнүүд (`/v1/accounts/{account_id}/transactions`), дансны хөдөлгөөнүүд (`/v1/accounts/{account_id}/history`), гэрээний үйл ажиллагаа (`/v1/contracts/activity`) болон гэрээний үйл явдлууд (`/v1/contracts/events`) нь түүхийн цуглуулгууд юм. Мөрүүд хамгийн шинээсээ эхэлж ирэх бөгөөд курсор блокийн координатыг хадгалдаг тул таныг хуудаслах явцад бүртгэгдсэн гүйлгээнүүд дараагийн хуудсуудыг хэзээ ч шилжүүлэхгүй. Түүхийн цуглуулгууд захиалгат эрэмбэлэлт, `include_total=true` болон агрегатыг татгалзана. Шүүлтүүрийн дээд түвшний `and` дотор `block_height`-д доод хязгаар тавивал хайлт эрт дуусна:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Хуудас бүр хязгаарлагдмал хайлтын төсөвтэй тул нарийн сонголттой шүүлтүүр `next_cursor`-ын хамт богино эсвэл хоосон хуудас буцааж болно; түүнийг `null` болох хүртэл үргэлжлүүлэн дагана. Хайлт аюулгүй үргэлжлэл гаргаж амжихаас өмнө төсвөө дуусгавал хүсэлт `query_scan_limit_exceeded`-ээр амжилтгүй болно.

Гүйлгээний мөрүүд `block_height` болон `block_index`-ийг агуулна. Жагсаалт талбар нь аль нэг элемент нь таарвал таарсанд тооцогдох тул `asset_definition_ids = "<DEFINITION_ID>"` нь илэрхий заавар нь, олон гарын үсэгтэй саналын доторх заавар орно, тухайн тодорхойлолтыг заасан гүйлгээнүүдийг үлдээнэ. Гэрээний дуудлагын хөрөнгөнд үзүүлэх нөлөө энэ талбарт ордоггүй. Дансны хөдөлгөөнүүд `movement_index`-ийг нэмдэг тул нэг гүйлгээний хэд хэдэн хөдөлгөөн бие даан хуудаслагдах ба шүүлтүүрт зориулж `asset_id` болон `asset_definition_id`-г агуулна. Гэрээний үйл явдлуудыг `block_height`, `output_index` болон `emission_index`-ээр эрэмбэлнэ.

### 7. Explorer-ийн урсгалуудыг унших {#_7-read-explorer-feeds}

Explorer-ийн урсгалууд `filter`, `select`, `limit` болон `cursor`-тай хамт `GET /v1/explorer/{collection}` ба `POST /v1/explorer/{collection}/query`-г ашиглана. Урсгалууд нь `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` болон `instructions/latest` юм. Тэдгээр нь серверийн тогтмол дарааллыг хадгалж, захиалгат эрэмбэлэлт, `include_total=true` болон агрегатыг татгалзах бөгөөд анхдагчаар хуудсанд 25 мөр, хамгийн ихдээ 100 мөр буцаана. Шүүсэн хуудас үргэлжлэлтэйгээр хоосон байж болох бөгөөд курсор нь бүтэн шүүлтүүр болон дуудагчийн харагдацыг холбоно.

Дансны `domain` зэрэг гишүүнчлэлийн сонгогчид зөвхөн шүүлтүүрт ашиглагддаг бөгөөд гадаад конъюнкц дотор нэг мөр тэмдэгтийн тэнцүү байдлыг авна:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Төгсгөлийн цэгийн лавлагаа](/mn/reference/torii-endpoints.md#collection-queries) нь урсгал бүрийн гишүүнчлэлийн сонгогчдыг жагсаана.

### 8. SDK-аас зөвшөөрөл, захиалга болон манифестуудыг унших {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Хүчин төгөлдөр зөвшөөрлийн мөрүүд үүргээс өвлөгдсөн олголтыг оруулаад `name` болон `payload`-ыг агуулна. Захиалгын төлөвлөгөөнүүд `id`, `provider`, `billing` болон `pricing`-ийг агуулна; захиалгууд нь `id`, `owned_by`, жижиг үсгээр бичигдсэн `status`, төлөвийн талбарууд, `invoice` болон `plan` бүхий хавтгай мөрүүд юм. UAID манифестын бичлэгүүд `items` дотор байх ба замд байгаа UAID-аар хүрээлэгдэнэ. JavaScript, Python, Swift, Kotlin болон C# SDKs нь цуглуулгад зориулсан ижил асуулгын удирдлага, хуудас болон курсорын итераторыг санал болгоно.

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

## Баталгаажуулах {#verify}

Тодорхой домэйн шүүлт нь зөвхөн `universal.universal`-ийг буцаах ёстой. Зөвхөн амжилттай CLI гарцыг тоолохын оронд үр дүнг шалгаарай:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Хуудасладаг аппликейшны асуулгуудын хувьд мөн ID-ууд хуудсуудын хооронд давтагдахгүй, хүссэн логик хязгаараас хэзээ ч хэтрэхгүй, мөн татгалзсан курсорын дараа баримтжуулсан шалгах цэгээс дахин эхэлдэг эсэхийг туршиж шалга.

## Алдааг олох болон засах {#troubleshooting}

- Ганц асуулт нь давталттай шүүлтүүр, эрэмбэлэлт, хуудаслах эсвэл татах параметрүүдийг хүлээн авдаггүй. Эдгээр хяналтууд хэрэгтэй бол холбогдох жагсаалтын асуултыг ашиглана уу.
- `limit` нь нийт үр дүн биш, хуудасны хэмжээ юм: хамгийн багадаа 1, хамгийн ихдээ зангилааны `torii.app_api_max_list_limit` (анхдагч нь 500); Torii-ийн анхдагч утга 100. Илүү ихийг уншихын тулд `next_cursor`, `--all` эсвэл SDK итераторыг дага.
- `invalid_cursor` нь курсор буруу бүтэцтэй, эсвэл өөр цуглуулга, зам, шүүлтүүр, эрэмбэлэлт эсвэл агрегатад хамаардаг гэсэн үг. Асуулгыг дахин эхлүүл; тунгалаг бус утгыг засах гэж бүү оролд.
- Нарийн сонголттой шүүлтүүр null биш `next_cursor`-тэй богино эсвэл хоосон хуудас буцааж болно. Түүнийг `null` болох хүртэл үргэлжлүүлэн дага.
- `--filter` болон HTTP-ийн `filter` параметр нь `id = "universal.universal"` эсвэл `exists(metadata.tier)` зэрэг Torii-ийн текст дүрмийг хүлээн авна. JSON предикат объект нь шүүлтүүрийн текст биш тул хүчингүй `filter` болж бүтэлгүйтнэ; JSON хэлбэрийг зөвхөн `POST …/query`-ийн их бие хүлээн авна.
- `(column 17)` гэх мэт байрлал заасан `invalid_filter` нь синтаксийн алдааг заана. `&&`, `||` болон `!`-ийн оронд `and`, `or` болон `not`-ийг ашиглаж, текст утгуудыг хашилтад хийж, `display-name` зэрэг замын сегментүүдийг урвуу хашилтад хийнэ.
- Үл мэдэгдэх цуглуулгын талбарын хувьд `details.expected` нь хүлээн зөвшөөрөгдөх талбаруудыг жагсааж, `details.hint` байгаа үед ижил төстэй нэр эсвэл `metadata.<key>` замыг санал болгоно. Үл мэдэгдэх параметр эсвэл их биеийн гишүүний хувьд `invalid_query` нь хүлээн зөвшөөрөгдөх нэрсийг жагсаана. CLI эдгээр зөвлөмжийг хэвлэж, хүчингүй тугууд болон Torii-ийн `invalid_*` татгалзлуудад `4` төлөвтэйгөөр гарна.
- `query_scan_limit_exceeded` нь мөр, бүлэг болон давхардаагүй утгын хязгаарууд, мөн аюулгүй үргэлжлэл гаргаж чадахгүй түүхийн хайлтуудыг хамарна. Шүүлтүүрийг нарийсга, жишээлбэл түүхийн цуглуулгууд дээр `block_height`-ийн хязгаар тавь. `query_capacity_exceeded` нь уншилт зөвшөөрөгдсөн байтын төсвөөс хэтэрсэн гэсэн үг байж болно; илүү жижиг хуудас эсвэл илүү нарийн сонголттой асуулга ашигла.
- Мөрүүдэд шинэ талбар нэмэгдэж болно; клиентийн тань мэдэхгүй талбаруудыг үл тоомсорло.
- Өргөн, хязгааргүй асуулгууд зангилаануудын ажил болон клиентийн санах ойн хэрэглээг нэмэгдүүлдэг. Хэрэглэгч талд тохирсон логик хязгаар болон хуудасны хэмжээг тогтоо.
- Гарын үсэгтэй `/v1/query` нь жагсаалтын API биш. Энэ нь ганц үр дүнтэй асуулгууд болон цөөн хэдэн шүүлтүүргүй давтагдах асуулгын эхлэлийг хүлээн авч, `FindDomains` эсвэл `FindAssetDefinitions` зэрэг бусдыг `signed_query_shape_not_admitted`-ээр татгалздаг. Цуглуулгын төгсгөл цэгүүд, CLI-ийн `list` командууд болон SDK-ийн цуглуулга уншигчид шүүлтүүр, эрэмбэлэлт, курсорын нэг ижил дүрэм зүйг хуваалцдаг.

## Эх сурвалж ба холбогдох баримт бичгүүд {#source-and-related-docs}

- [Тогтоосон commit дахь Torii-ийн цуглуулгын асуулгын гэрээ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Тогтоосон commit дахь хуваалцсан асуулгын хэл](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Тогтоосон commit дахь CLI-ийн цуглуулгын тугууд](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Тогтоосон commit дахь Rust-ийн цуглуулга унших функцууд болон курсорын итератор](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Тогтоосон commit дахь гарын үсэгтэй асуулгыг хүлээн авах дүрэм](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Асуултууд](/mn/blockchain/queries.md)
- [Асуулгын лавлагаа](/mn/reference/queries.md)
- [Torii-ийн цуглуулгын төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md#collection-queries)
- [Үйл явдлын урсгалыг хүлээн авах](/mn/cookbook/stream-events.md)
- [JavaScript ба TypeScript](/mn/guide/tutorials/javascript.md)
