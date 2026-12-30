---
translation_locale: mn
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Бүртгэлийн төлөвийг лавлах {#query-ledger-state}

## Үр дүн {#outcome}

Домэйн, данс, хөрөнгө, NFT, гүйлгээг шүүлтүүр, эрэмбэлэлт, талбарын сонголт, хуудаслалттай уншина уу. Ижил лавлах хэлийг HTTP, CLI, Rust дээр ашиглаж, дан бичлэгийг гарын үсэгтэй лавлах хүсэлтээр уншина.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, Node.js 24, одоогийн `iroha` CLI.
- Taira-г зөвхөн унших хандалт.
- CLI болон Rust жишээнд Taira эсвэл үүсгэсэн [дотоод сүлжээ](/mn/get-started/launch-iroha.md)-ний клиентийн тохиргоо.
- Rust жишээнд зорилтот сүлжээтэй ижил Iroha эх кодын хувилбарт бэхэлсэн төсөл.
- SDK-ийн жишээнүүдэд: тухайн хувилбарын `@iroha/iroha-js` эсвэл `iroha_python`.

## Алхмууд {#steps}

### 1. Нийтийн Taira нөөцийг хуудаслан унших {#_1-page-through-a-public-taira-resource}

Бүх цуглуулга ижил удирдлагыг хүлээн авна:

| Удирдлага | Жишээ | Утга учир |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | үлдээх мөрүүд, SQL-ийн `WHERE` нөхцөл шиг бичнэ |
| `sort` | `-quantity,id` | эрэмбэлэх түлхүүрүүд; `-` нь буурахаар гэсэн үг |
| `select` | `id,name` | буцаах талбарууд |
| `limit` | `50` | хуудас дахь мөрийн тоо; анхдагч нь 100, зангилаанууд анхдагчаар 500 хүртэл зөвшөөрнө |
| `cursor` | өмнөх `next_cursor` | хуудасны дараагаас үргэлжлүүлнэ |
| `include_total` | `true` | таарсан мөрийн яг тоог мөн буцаана |

Хуудас `items` ба `next_cursor`-ыг агуулна. `next_cursor` нь `null` болтол хуудсуудыг уншина уу. Хуудас богино, бүр хоосон ч байж, гэхдээ курсортой байж болно.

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

Нийт тоонд бүрэн скан шаардагддаг тул зөвхөн харуулах үедээ хүснэ үү.

Урт шүүлтүүрийг `POST`-ийн их биед оруулах нь тохиромжтой. `POST` мөн мөрүүдийг бүлэглэж, бүлэг бүрийн нийлбэрийг тооцоолж чадна. Энэ нь эзэмшигч бүрийн домэйныг тоолно:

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

Функцүүд нь `count`, `sum`, `min`, `max`, `avg` болон `distinct_count` юм. Агрегат хамгийн ихдээ 8 `group_by` талбар болон 16 хэмжүүр авна. Агрегатууд болон `include_total` нь таарсан бүх мөрийг хайдаг тул зөвхөн хэрэгтэй үедээ хүснэ. `total` ба `count` яг утгатай; `avg` нь зургаан аравтын орон эсвэл нийлбэрийн масштабын аль ихээр нь тэг рүү бөөрөнхийлнө.

`POST …/query` нь ижил удирдлагуудыг JSON объект хэлбэрээр хүлээн авна. Түүний `filter` нь программуудын бүтээдэг JSON хэлбэрийг мөн ашиглаж болно: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` эсвэл `is_null`) болон `args` бүхий зангилаанууд. JSON хэлбэр дэх аравтын тоонууд `"10.5"` гэх мэт яг утгатай мөр тэмдэгтүүд байна.

### 2. CLI-аар шүүж, багцлах {#_2-filter-and-batch-with-the-cli}

CLI-ийн `list` командууд ижил удирдлагыг сонголт хэлбэрээр авна:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Харьцуулалтууд нь `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` болон `not in [...]` юм; `exists(field)`, `field is null` болон `field is not null` нь талбар байгаа эсэхийг шалгана. Тэдгээрийг `and`, `or`, `not` болон хаалтаар хослуулна. `metadata.<key>` нь нэг метаөгөгдлийн оруулгыг заана; `display-name` гэх мэт танигч биш замын сегментийг урвуу хашилтад хийнэ. Аравтын бутархай тоо яг утгатай тул `10.5` ба `"10.5"` нь ижил литерал юм. `!=` болон `not in` нь тухайн талбаргүй мөрүүдэд ч тохирно.

`--all` курсор бүрийг дагана. `-o jsonl`-той бол хуудсууд ирэх тутам нэг мөрд нэг бичлэг хэвлэнэ:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Метадатагаар шүүж, талбар сонгох {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` метадатагийн нэг бичлэгийг заана. Түүгээр шүүж, эрэмбэлж, эсвэл буцааж болно. Энгийн танигч биш түлхүүрийг урвуу хашилтад (backtick) бичнэ үү:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

Цуглуулгын эрэмбэлэх түлхүүрүүд зарлагдсан талбарууд болон `metadata.<key>`-г хүлээн авдаг; буурах дарааллаар эрэмбэлэхийн тулд түлхүүрийн өмнө `-` тавь. Өсөх дарааллаар эрэмбэлэхэд тухайн түлхүүргүй мөрүүд эхэнд орох бөгөөд ижил утгатай мөрүүд мөрийн таних тэмдгийн дагуу эрэмбэлэгддэг тул цуглуулгын туршид тогтмол бөглөгдсөн түлхүүрийг ашигла.

### 4. Rust-аас хуудаслах {#_4-page-from-rust}

Rust клиент ижил лавлах хүсэлтийг төрөлжүүлсэн хэсгүүдээс бүтээнэ. `list_page` нэг хуудас уншиж, `list` нь шаардлагатай үед дараагийн хуудсуудыг татдаг давтагч буцаана:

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

`next_cursor` нь өөрийн цуглуулга, зам, шүүлтүүр, эрэмбэлэлт болон агрегатад холбогдсон, тунгалаг бус түлхүүрийн олонлогийн байрлал юм. Үүнийг хэзээ ч задлах эсвэл өөрөө зохиож үүсгэх хэрэггүй бөгөөд өөр шүүлтүүр эсвэл эрэмбэлэлттэй дахин бүү ашигла; Torii үүнийг `invalid_cursor`-оор татгалзана. `limit`, `select` болон `include_total` нь хуудас хооронд өөрчлөгдөж болно. Хуудас хооронд нэмэгдсэн эсвэл устгагдсан мөрүүд дараагийн хуудсанд хамааралгүй мөрүүдийг хэзээ ч давтах эсвэл алгасахад хүргэхгүй.

### 5. Нэг бичлэгийг гарын үсэгтэй лавлах хүсэлтээр унших {#_5-read-one-record-with-a-signed-query}

`account get`, `ledger asset get` зэрэг команд нэг бичлэгт гарын үсэгтэй лавлах хүсэлт илгээнэ. `ledger query stdin` дэмжигдсэн аливаа лавлах хүсэлтийг JSON хэлбэрээр илгээнэ, жишээ нь сүлжээний параметрүүд:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Гарын үсэг нь зөвхөн тухайн данс унших эрхтэй өгөгдлийг сүлжээ буцаах боломж олгоно. Лавлах хүсэлтийн төрлүүдийг [лавлах хүсэлтийн лавлагаа](/mn/reference/queries.md) жагсаасан.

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

Explorer-ийн урсгалууд `filter`, `select`, `limit` болон `cursor`-тай хамт `GET /v1/explorer/{collection}` ба `POST /v1/explorer/{collection}/query`-г ашиглана. Урсгалууд нь `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` болон `instructions/latest` юм. Тэдгээр нь серверийн тогтмол дарааллыг хадгалж, захиалгат эрэмбэлэлт, `include_total=true` болон агрегатыг татгалзах бөгөөд анхдагчаар хуудсанд 25 мөр, хамгийн ихдээ 100 мөр, харин `blocks`-ийн хувьд 1,000 мөр буцаана. Шүүсэн хуудас үргэлжлэлтэйгээр хоосон байж болох бөгөөд курсор нь бүтэн шүүлтүүр болон дуудагчийн харагдацыг холбоно.

Дансны `domain` зэрэг гишүүнчлэлийн сонгогчид зөвхөн шүүлтүүрт ашиглагддаг бөгөөд гадаад конъюнкц дотор нэг мөр тэмдэгтийн тэнцүү байдлыг авна:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Төгсгөлийн цэгийн лавлагаа](/mn/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) нь урсгал бүрийн гишүүнчлэлийн сонгогчдыг жагсаана.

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

## Шалгах {#verify}

Домэйны яг таарах шүүлтүүр зөвхөн `universal.universal`-ийг буцаах хэрэгтэй. CLI амжилттай дууссаныг л тооцолгүй, үр дүнг шалгана уу:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Хуудасласан лавлах хүсэлттэй аппликейшнд ID хуудас хооронд давтагдахгүй байгааг, мөн `next_cursor` `null` болоход код зогсдогийг бас туршина уу.

## Асуудал шийдвэрлэх {#troubleshooting}

- `400 invalid_query` хүлээн зөвшөөрөх параметрийн нэрсийг жагсаана. Удирдлага бүр зөвхөн нэг удаа орж болно.
- `400 invalid_filter` бичлэгийн алдааны баганыг, эсвэл талбар үл мэдэгдэх үед хамгийн ойр талбарын нэрийг өгнө. Shell-д шүүлтүүрийг бүхэлд нь дан хашилтад авна уу.
- `400 invalid_cursor` нь хуудас хооронд шүүлтүүр, эрэмбэлэлт эсвэл зам өөрчлөгдсөнийг илтгэнэ. Эхний хуудаснаас дахин эхэлнэ үү. `limit` ба `select` өөрчлөгдөж болно.
- `--filter` болон HTTP-ийн `filter` параметр нь `id = "universal.universal"` эсвэл `exists(metadata.tier)` зэрэг Torii-ийн текст дүрмийг хүлээн авна. JSON предикат объект нь шүүлтүүрийн текст биш тул хүчингүй `filter` болж бүтэлгүйтнэ; JSON хэлбэрийг зөвхөн `POST …/query`-ийн их бие хүлээн авна.
- `signed_query_shape_not_admitted` нь гарын үсэгтэй лавлах хүсэлт жагсаалт хүссэнийг илтгэнэ. Оронд нь цуглуулгын команд ашиглана уу. Гарын үсэгтэй лавлах хүсэлт нэг бичлэгийн төрлүүд болон цөөн хэдэн бүрэн ID жагсаалтыг хүлээн авна.
- `query_scan_limit_exceeded` нь мөр, бүлэг болон давхардаагүй утгын хязгаарууд, мөн аюулгүй үргэлжлэл гаргаж чадахгүй түүхийн хайлтуудыг хамарна. Шүүлтүүрийг нарийсга, жишээлбэл түүхийн цуглуулгууд дээр `block_height`-ийн хязгаар тавь. `query_capacity_exceeded` нь уншилт зөвшөөрөгдсөн байтын төсвөөс хэтэрсэн гэсэн үг байж болно; илүү жижиг хуудас эсвэл илүү нарийн сонголттой асуулга ашигла.
- Мөрүүдэд шинэ талбар нэмэгдэж болно; клиентийн тань мэдэхгүй талбаруудыг үл тоомсорло.
- Нийтийн зангилаа гарын үсэггүй хүсэлтэд зөвхөн нийтэд нээлттэй өгөгдөл буцаана. Мөр дутуу байгаа нь объект байхгүйгээс биш, харагдах байдлын дүрмээс болсон байж болно.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь цуглуулгын лавлах хүсэлтийн тодорхойлолт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Бэхэлсэн коммит дахь гарын үсэгтэй лавлах хүсэлтийн JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Тогтоосон commit дахь хуваалцсан асуулгын хэл](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Тогтоосон commit дахь CLI-ийн цуглуулгын тугууд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Тогтоосон commit дахь Rust-ийн цуглуулга унших функцууд болон курсорын итератор](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Бэхэлсэн коммит дахь Rust цуглуулгын лавлах хүсэлтийн жишээ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Лавлах хүсэлт](/mn/blockchain/queries.md)
- [Лавлах хүсэлтийн лавлагаа](/mn/reference/queries.md)
- [Torii-ийн цуглуулгын төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md#collection-queries)
- [Үйл явдлын урсгалыг хүлээн авах](/mn/cookbook/stream-events.md)
- [JavaScript ба TypeScript](/mn/guide/tutorials/javascript.md)
