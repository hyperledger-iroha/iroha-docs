---
translation_locale: uz
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Reyestr holatini so‘rash {#query-ledger-state}

## Natija {#outcome}

Domenlar, hisoblar, aktivlar, NFT va tranzaksiyalarni filtrlar, saralash, maydon tanlash va sahifalash bilan o‘qing. Siz bir xil so‘rov tilidan HTTP orqali, CLI vositasida va Rust tilida foydalanasiz hamda yakka yozuvlarni imzolangan so‘rov bilan o‘qiysiz.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq`, Node.js 24 va joriy `iroha` CLI vositasi.
- Taira tarmog‘iga faqat o‘qish uchun kirish.
- CLI va Rust misollari uchun Taira yoki yaratilgan [mahalliy tarmoqning](/uz/get-started/launch-iroha.md) mijoz konfiguratsiyasi.
- Rust misoli uchun maqsadli tarmoq bilan bir xil Iroha manba kodi reviziyasiga qat’iy bog‘langan loyiha.

## Qadamlar {#steps}

### 1. Ommaviy Taira resursini sahifalab o‘qish {#_1-page-through-a-public-taira-resource}

Har bir to‘plam bir xil boshqaruv parametrlarini qabul qiladi:

| Parametr | Misol | Ma’nosi |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | saqlab qolinadigan qatorlar; SQL `WHERE` bandi kabi yoziladi |
| `sort` | `-quantity,id` | saralash kalitlari; `-` kamayish tartibini bildiradi |
| `select` | `id,name` | qaytariladigan maydonlar |
| `limit` | `50` | sahifadagi qatorlar soni; standart qiymat 100, tugunlar standart holatda 500 tagacha ruxsat beradi |
| `cursor` | oldingi `next_cursor` | sahifadan keyin davom ettirish |
| `include_total` | `true` | mos keladigan qatorlarning aniq sonini ham qaytarish |

Sahifada `items` va `next_cursor` bo‘ladi. `next_cursor` qiymati `null` bo‘lguncha sahifalarni o‘qing. Sahifa qisqa yoki hatto bo‘sh bo‘lib, baribir kursorga ega bo‘lishi mumkin.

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

Umumiy sonni hisoblash to‘liq skanerlashni talab qiladi, shuning uchun uni faqat ko‘rsatadigan bo‘lsangiz so‘rang.

Uzun filtrlarni `POST` so‘rovi tanasida yuborish qulayroq. `POST` qatorlarni guruhlashi va har bir guruh bo‘yicha jami qiymatlarni hisoblashi ham mumkin. Quyidagi misol har bir egaga tegishli domenlarni sanaydi:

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

### 2. CLI bilan filtrlash va paketlash {#_2-filter-and-batch-with-the-cli}

CLI `list` buyruqlari xuddi shu boshqaruvlarni parametr sifatida oladi:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Filtrlar `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` va `is null` ni qo‘llab-quvvatlaydi; ular `and`, `or` va `not` bilan birlashtiriladi. Satrlar qo‘sh qo‘shtirnoqqa olinadi.

`--all` barcha kursorlar bo‘ylab oxirigacha o‘qiydi. `-o jsonl` bilan u sahifalar kelishi bilan har bir qatorni alohida satrga chiqaradi:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Metama’lumotlar bo‘yicha filtrlash va maydonlarni tanlash {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` bitta metama’lumot yozuviga murojaat qiladi. U bo‘yicha filtrlang, saralang yoki uni natijada qaytaring. Oddiy identifikator bo‘lmagan kalitni teskari apostroflar ichiga oling:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Rust tilida sahifalash {#_4-page-from-rust}

Rust mijozi xuddi shu so‘rovni tiplangan qismlardan tuzadi. `list_page` bitta sahifani o‘qiydi, `list` esa keyingi sahifalarni kerak bo‘lganda oladigan iterator qaytaradi:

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

### 5. Imzolangan so‘rov bilan bitta yozuvni o‘qish {#_5-read-one-record-with-a-signed-query}

`account get` va `ledger asset get` kabi buyruqlar bitta yozuv uchun imzolangan so‘rov yuboradi. `ledger query stdin` qo‘llab-quvvatlanadigan istalgan so‘rovni JSON ko‘rinishida yuboradi, masalan, tarmoq parametrlari uchun:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Imzo tufayli tarmoq faqat hisobingiz o‘qiy oladigan ma’lumotlarni qaytarishi mumkin. So‘rov turlari [so‘rovlar ma’lumotnomasida](/uz/reference/queries.md) sanab o‘tilgan.

## Tekshirish {#verify}

Aniq domen filtri faqat `universal.universal` ni qaytarishi kerak. Faqat CLI muvaffaqiyatli tugaganiga tayanmasdan, natijani tekshiring:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Sahifalanadigan ilova so‘rovlarida identifikatorlar sahifalar orasida takrorlanmasligini va `next_cursor` qiymati `null` bo‘lganda kodingiz to‘xtashini ham sinang.

## Muammolarni bartaraf etish {#troubleshooting}

- `400 invalid_query` qabul qilinadigan parametr nomlarini sanab beradi. Har bir parametr faqat bir marta kelishi mumkin.
- `400 invalid_filter` sintaktik xato ustunini yoki maydon noma’lum bo‘lsa, unga eng yaqin maydon nomini ko‘rsatadi. Buyruq qobig‘ida butun filtrni bittalik qo‘shtirnoqqa oling.
- `400 invalid_cursor` filtr, saralash yoki yo‘l sahifalar orasida o‘zgarganini bildiradi. Birinchi sahifadan qayta boshlang. `limit` va `select` o‘zgarishi mumkin.
- `signed_query_shape_not_admitted` imzolangan so‘rov ro‘yxat so‘raganini bildiradi. O‘rniga to‘plam buyrug‘idan foydalaning. Imzolangan so‘rovlar yakka yozuv turlarini va bir nechta to‘liq identifikatorlar ro‘yxatini qabul qiladi.
- `query_scan_limit_exceeded` so‘rov juda ko‘p qatorni o‘qishini bildiradi. `id` filtrini qo‘shing yoki `include_total` ni olib tashlang.
- Ommaviy tugun imzolanmagan so‘rovga faqat ochiq ma’lumotlarni qaytaradi. Qator yo‘q bo‘lsa, obyekt mavjud emasligi emas, balki ko‘rinish qoidasi sabab bo‘lishi mumkin.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi to‘plam so‘rovlari spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Qat’iy belgilangan kommitdagi imzolangan so‘rov JSON sxemasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Qat’iy belgilangan kommitdagi Rust to‘plam so‘rovi misoli](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [So‘rovlar](/uz/blockchain/queries.md)
- [So‘rovlar ma’lumotnomasi](/uz/reference/queries.md)
- [JavaScript va TypeScript](/uz/guide/tutorials/javascript.md)
