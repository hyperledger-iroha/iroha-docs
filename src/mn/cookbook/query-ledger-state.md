---
translation_locale: mn
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Бүртгэлийн төлөвийг лавлах {#query-ledger-state}

## Үр дүн {#outcome}

Домэйн, данс, хөрөнгө, NFT, гүйлгээг шүүлтүүр, эрэмбэлэлт, талбарын сонголт, хуудаслалттай уншина уу. Ижил лавлах хэлийг HTTP, CLI, Rust дээр ашиглаж, дан бичлэгийг гарын үсэгтэй лавлах хүсэлтээр уншина.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, Node.js 24, одоогийн `iroha` CLI.
- Taira-г зөвхөн унших хандалт.
- CLI болон Rust жишээнд Taira эсвэл үүсгэсэн [дотоод сүлжээ](/mn/get-started/launch-iroha.md)-ний клиентийн тохиргоо.
- Rust жишээнд зорилтот сүлжээтэй ижил Iroha эх кодын хувилбарт бэхэлсэн төсөл.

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

### 2. CLI-аар шүүж, багцлах {#_2-filter-and-batch-with-the-cli}

CLI-ийн `list` командууд ижил удирдлагыг сонголт хэлбэрээр авна:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Шүүлтүүр `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)`, `is null`-ийг дэмжих бөгөөд `and`, `or`, `not`-оор нэгтгэнэ. Мөр утгыг давхар хашилтад бичнэ.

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

### 5. Нэг бичлэгийг гарын үсэгтэй лавлах хүсэлтээр унших {#_5-read-one-record-with-a-signed-query}

`account get`, `ledger asset get` зэрэг команд нэг бичлэгт гарын үсэгтэй лавлах хүсэлт илгээнэ. `ledger query stdin` дэмжигдсэн аливаа лавлах хүсэлтийг JSON хэлбэрээр илгээнэ, жишээ нь сүлжээний параметрүүд:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Гарын үсэг нь зөвхөн тухайн данс унших эрхтэй өгөгдлийг сүлжээ буцаах боломж олгоно. Лавлах хүсэлтийн төрлүүдийг [лавлах хүсэлтийн лавлагаа](/mn/reference/queries.md) жагсаасан.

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
- `signed_query_shape_not_admitted` нь гарын үсэгтэй лавлах хүсэлт жагсаалт хүссэнийг илтгэнэ. Оронд нь цуглуулгын команд ашиглана уу. Гарын үсэгтэй лавлах хүсэлт нэг бичлэгийн төрлүүд болон цөөн хэдэн бүрэн ID жагсаалтыг хүлээн авна.
- `query_scan_limit_exceeded` нь лавлах хүсэлт хэт олон мөр уншиж байгааг илтгэнэ. `id` шүүлтүүр нэмэх эсвэл `include_total`-ыг хасна уу.
- Нийтийн зангилаа гарын үсэггүй хүсэлтэд зөвхөн нийтэд нээлттэй өгөгдөл буцаана. Мөр дутуу байгаа нь объект байхгүйгээс биш, харагдах байдлын дүрмээс болсон байж болно.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь цуглуулгын лавлах хүсэлтийн тодорхойлолт](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Бэхэлсэн коммит дахь гарын үсэгтэй лавлах хүсэлтийн JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Бэхэлсэн коммит дахь Rust цуглуулгын лавлах хүсэлтийн жишээ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Лавлах хүсэлт](/mn/blockchain/queries.md)
- [Лавлах хүсэлтийн лавлагаа](/mn/reference/queries.md)
- [JavaScript ба TypeScript](/mn/guide/tutorials/javascript.md)
