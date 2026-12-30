---
translation_locale: uz
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Reyestr holatini so‘rash {#query-ledger-state}

## Natija {#outcome}

Domenlar, hisoblar, aktivlar, NFT va tranzaksiyalarni filtrlar, saralash, maydon tanlash va sahifalash bilan o‘qing. Siz bir xil so‘rov tilidan HTTP orqali, CLI vositasida va Rust tilida foydalanasiz hamda yakka yozuvlarni imzolangan so‘rov bilan o‘qiysiz.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq`, Node.js 24 va joriy `iroha` CLI vositasi.
- Taira tarmog‘iga faqat o‘qish uchun kirish.
- CLI va Rust misollari uchun Taira yoki yaratilgan [mahalliy tarmoqning](/uz/get-started/launch-iroha.md) mijoz konfiguratsiyasi.
- Rust misoli uchun maqsadli tarmoq bilan bir xil Iroha manba kodi reviziyasiga qat’iy bog‘langan loyiha.
- SDK misollari uchun o‘sha versiyadagi `@iroha/iroha-js` yoki `iroha_python`.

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

Funksiyalar: `count`, `sum`, `min`, `max`, `avg` va `distinct_count`. Agregat ko‘pi bilan 8 ta `group_by` maydoni va 16 ta metrikani qabul qiladi. Agregatlar va `include_total` mos keladigan barcha qatorlarni skanerlaydi, shuning uchun ularni faqat kerak bo‘lganda so‘rang. `total` va `count` aniq; `avg` olti kasr xonasi yoki yig‘indi masshtabidan qaysi biri katta bo‘lsa, o‘sha aniqlikda nol tomon yaxlitlanadi.

`POST …/query` xuddi shu boshqaruv parametrlarini JSON obyekti sifatida qabul qiladi. Uning `filter` maydoni dasturlar tuzadigan JSON shaklidan ham foydalanishi mumkin: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` yoki `is_null`) va `args` ga ega tugunlar. JSON shaklidagi o‘nli sonlar `"10.5"` kabi aniq satrlardir.

### 2. CLI bilan filtrlash va paketlash {#_2-filter-and-batch-with-the-cli}

CLI `list` buyruqlari xuddi shu boshqaruvlarni parametr sifatida oladi:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Taqqoslash operatorlari: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` va `not in [...]`; `exists(field)`, `field is null` va `field is not null` maydon mavjudligini tekshiradi. Ularni `and`, `or`, `not` va qavslar bilan birlashtiring. `metadata.<key>` bitta metama’lumot yozuviga murojaat qiladi; identifikator bo‘lmagan yo‘l segmentini, masalan `display-name` ni, teskari apostroflar ichiga oling. O‘nli sonlar aniq, shuning uchun `10.5` va `"10.5"` bir xil literaldir. `!=` va `not in` shu maydonga ega bo‘lmagan qatorlarga ham mos keladi.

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

To‘plamni saralash kalitlari e’lon qilingan maydonlarni va `metadata.<key>` ni qabul qiladi; kamayish tartibi uchun kalit oldiga `-` qo‘ying. O‘sish tartibida kalitga ega bo‘lmagan qatorlar birinchi keladi, teng qiymatlar esa qator identifikatori bo‘yicha tartiblanadi, shuning uchun butun to‘plamda izchil to‘ldirilgan kalitdan foydalaning.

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

`next_cursor` — o‘z to‘plami, yo‘li, filtri, saralashi va agregatiga bog‘langan, kalitlar to‘plami bo‘yicha shaffof bo‘lmagan pozitsiya. Uni hech qachon tahlil qilmang yoki o‘zingiz yasamang va boshqa filtr yoki saralash bilan qayta ishlatmang; Torii buni `invalid_cursor` bilan rad etadi. `limit`, `select` va `include_total` sahifalar orasida o‘zgarishi mumkin. Sahifalar orasida qo‘shilgan yoki o‘chirilgan qatorlar hech qachon keyingi sahifada aloqasiz qatorlarning takrorlanishiga yoki tushib qolishiga olib kelmaydi.

### 5. Imzolangan so‘rov bilan bitta yozuvni o‘qish {#_5-read-one-record-with-a-signed-query}

`account get` va `ledger asset get` kabi buyruqlar bitta yozuv uchun imzolangan so‘rov yuboradi. `ledger query stdin` qo‘llab-quvvatlanadigan istalgan so‘rovni JSON ko‘rinishida yuboradi, masalan, tarmoq parametrlari uchun:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Imzo tufayli tarmoq faqat hisobingiz o‘qiy oladigan ma’lumotlarni qaytarishi mumkin. So‘rov turlari [so‘rovlar ma’lumotnomasida](/uz/reference/queries.md) sanab o‘tilgan.

### 6. Tranzaksiyalar tarixini sahifalab ko‘ring {#_6-page-through-transaction-history}

Tranzaksiyalar (`POST /v1/transactions/query`), hisob tranzaksiyalari (`/v1/accounts/{account_id}/transactions`), hisob harakatlari (`/v1/accounts/{account_id}/history`), shartnoma faolligi (`/v1/contracts/activity`) va shartnoma hodisalari (`/v1/contracts/events`) tarix to‘plamlaridir. Qatorlar eng yangisidan boshlab keladi va kursor blok koordinatalarini saqlaydi, shuning uchun siz sahifalayotgan paytda qayd etilgan tranzaksiyalar keyingi sahifalarni hech qachon siljitmaydi. Tarix to‘plamlari maxsus saralash, `include_total=true` va agregatsiyani rad etadi. Filtrning yuqori darajadagi `and` ifodasida `block_height` uchun quyi chegara skanerlashni erta yakunlaydi:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Har bir sahifaning skanerlash budjeti cheklangan, shuning uchun tanlab oluvchi filtr `next_cursor` bilan birga qisqa yoki bo‘sh sahifa qaytarishi mumkin; u `null` bo‘lguncha unga amal qilishda davom eting. Agar skanerlash xavfsiz davomni bera olishidan oldin budjetini tugatsa, so‘rov `query_scan_limit_exceeded` bilan muvaffaqiyatsiz tugaydi.

Tranzaksiya qatorlarida `block_height` va `block_index` bor. Ro‘yxat maydoni uning istalgan elementi mos kelganda mos keladi, shuning uchun `asset_definition_ids = "<DEFINITION_ID>"` aniq ko‘rsatmalari, jumladan ko‘p imzoli taklif ichidagi ko‘rsatmalar o‘sha ta’rifga havola qiladigan tranzaksiyalarni qoldiradi. Shartnoma chaqiruvlarining aktivlarga ta’siri bu maydonda aks etmaydi. Hisob harakatlari `movement_index` ni qo‘shadi, shuning uchun bitta tranzaksiyaning bir nechta harakati mustaqil sahifalanadi, shuningdek ular filtrlash uchun `asset_id` va `asset_definition_id` ni o‘z ichiga oladi. Shartnoma hodisalari `block_height`, `output_index` va `emission_index` bo‘yicha tartiblanadi.

### 7. Explorer lentalarini o‘qing {#_7-read-explorer-feeds}

Explorer lentalari `filter`, `select`, `limit` va `cursor` bilan `GET /v1/explorer/{collection}` va `POST /v1/explorer/{collection}/query` dan foydalanadi. Lentalar: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` va `instructions/latest`. Ular serverning qat’iy tartibini saqlaydi, maxsus saralash, `include_total=true` va agregatsiyani rad etadi hamda sukut bo‘yicha sahifada 25 qator, ko‘pi bilan 100 qator, `blocks` uchun esa 1,000 qator qaytaradi. Filtrlangan sahifa davom kursori bilan birga bo‘sh bo‘lishi mumkin, kursor esa to‘liq filtrni va chaqiruvchining ko‘rinish doirasini bog‘laydi.

Hisoblardagi `domain` kabi a’zolik selektorlari faqat filtrda ishlatiladi va tashqi kon’yunksiyada bitta satr tengligini qabul qiladi:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Oxirgi nuqtalar ma’lumotnomasi](/uz/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) har bir lentaning a’zolik selektorlarini sanab o‘tadi.

### 8. SDK orqali ruxsatlar, obunalar va manifestlarni o‘qing {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Amaldagi ruxsatlar qatorlari `name` va `payload` ni, jumladan rollardan meros qolgan ruxsatlarni ham o‘z ichiga oladi. Obuna rejalari `id`, `provider`, `billing` va `pricing` ni o‘z ichiga oladi; obunalar `id`, `owned_by`, kichik harflardagi `status`, holat maydonlari, `invoice` va `plan` ga ega tekis qatorlardir. UAID manifest yozuvlari `items` ichida bo‘lib, yo‘ldagi UAID bilan cheklanadi. JavaScript, Python, Swift, Kotlin va C# SDKs to‘plamlar uchun bir xil so‘rov boshqaruvlari, sahifa va kursor iteratorini taqdim etadi.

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
- `--filter` va HTTP `filter` parametri Torii ning matnli grammatikasini qabul qiladi, masalan `id = "universal.universal"` yoki `exists(metadata.tier)`. JSON predikat obyekti filtr matni emas va yaroqsiz `filter` sifatida xato beradi; JSON shaklini faqat `POST …/query` tanasi qabul qiladi.
- `signed_query_shape_not_admitted` imzolangan so‘rov ro‘yxat so‘raganini bildiradi. O‘rniga to‘plam buyrug‘idan foydalaning. Imzolangan so‘rovlar yakka yozuv turlarini va bir nechta to‘liq identifikatorlar ro‘yxatini qabul qiladi.
- `query_scan_limit_exceeded` qator, guruh va noyob qiymatlar chegaralarini hamda xavfsiz davomni bera olmaydigan tarix skanerlarini qamrab oladi. Filtrni toraytiring, masalan tarix to‘plamlarida `block_height` chegaralari bilan. `query_capacity_exceeded` o‘qish ruxsat etilgan bayt budjetidan oshganini anglatishi mumkin; kichikroq sahifa yoki tanlovchanroq so‘rovdan foydalaning.
- Qatorlarga yangi maydonlar qo‘shilishi mumkin; mijozingiz bilmaydigan maydonlarni e’tiborsiz qoldiring.
- Ommaviy tugun imzolanmagan so‘rovga faqat ochiq ma’lumotlarni qaytaradi. Qator yo‘q bo‘lsa, obyekt mavjud emasligi emas, balki ko‘rinish qoidasi sabab bo‘lishi mumkin.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi to‘plam so‘rovlari spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Qat’iy belgilangan kommitdagi imzolangan so‘rov JSON sxemasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Mahkamlangan commitdagi umumiy so‘rov tili](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Mahkamlangan commitdagi CLI to‘plam bayroqlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Mahkamlangan commitdagi Rust to‘plam o‘qishlari va kursor iteratori](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Qat’iy belgilangan kommitdagi Rust to‘plam so‘rovi misoli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [So‘rovlar](/uz/blockchain/queries.md)
- [So‘rovlar ma’lumotnomasi](/uz/reference/queries.md)
- [Torii to‘plam oxirgi nuqtalari](/uz/reference/torii-endpoints.md#collection-queries)
- [Hodisalarni oqimda olish](/uz/cookbook/stream-events.md)
- [JavaScript va TypeScript](/uz/guide/tutorials/javascript.md)
