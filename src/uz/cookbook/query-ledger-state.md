---
translation_locale: uz
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Reyestr holatini so‘rash {#query-ledger-state}

## Natija {#outcome}

Taira JSON resurslarini o‘qing va proyeksiya qiling, so‘ng HTTP orqali, CLI dan va SDKs dan Torii to‘plam so‘rovlaridan filtrlar, saralash, server tomonidagi proyeksiya, agregatlar, sahifa chegaralari va shaffof bo‘lmagan `next_cursor` davomi bilan foydalaning. Shuningdek, tranzaksiyalar tarixi va Explorer lentalarini sahifalab ko‘rasiz hamda ro‘yxatlarni imzolangan tiplashtirilgan so‘rovlar orqali olmaysiz, chunki ular ro‘yxatlarni filtrlamaydi, saralamaydi va proyeksiya qilmaydi.

## Oldingi talablar {#prerequisites}

- `curl`, `jq`, Node.js 24, va joriy `iroha` CLI.
- Taira’ga faqat o‘qish huquqi bilan kirish.
- CLI misollari uchun Taira yoki yaratilgan mahalliy tarmoq uchun mijoz sozlamasi.
- Rust misolida, maqsad tarmog‘i bilan bir xil Iroha manbaaviy versiyaga bog‘langan loyiha.
- SDK misollari uchun o‘sha versiyadagi `@iroha/iroha-js` yoki `iroha_python`.

## Qadamlar {#steps}

### 1. Ommaviy Taira manbani ko'zdan kechirish {#_1-page-through-a-public-taira-resource}

Resurs marshrutlari dashboardlar va shuningdek tezkor tekshiruvlar uchun foydalidir. JSON ni so'rang, har bir sahifaga bog'lang va javobni tekshirgandan so'ng faqatgina ilova uchun kerak bo'lgan maydonlarni loyihalang.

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

Bu HTTP interfeysi `limit` va shaffof bo‘lmagan `next_cursor` bilan sahifalaydi; uni `null` bo‘lguncha o‘zgartirmasdan `cursor` sifatida qaytarib yuboring. `total` faqat `include_total=true` ni so‘raganingizda paydo bo‘ladi va bu to‘liq skanerlashni talab qiladi.

### 2. CLI yordamida to‘plamni filtrlash {#_2-filter-a-collection-with-the-cli}

CLI filtr, proyeksiya va sahifa hajmini to‘plamning so‘nggi nuqtasiga yuboradi va bitta sahifani, `{items, next_cursor}` ni chiqaradi. `next_cursor` ni `null` bo‘lguncha kuzatish uchun `--all` ni qo‘shing.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Filtrlash sahifalashdan oldin sodir bo‘ladi. Har bir to‘plam faqat o‘z maydonlarini qabul qiladi; noma’lum maydon hech narsaga mos kelmaslik o‘rniga `invalid_filter` qaytaradi.

Filtrlar SQL `WHERE` ifodasi kabi o‘qiladi:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Taqqoslash operatorlari: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` va `not in [...]`; `exists(field)`, `field is null` va `field is not null` maydon mavjudligini tekshiradi. Ularni `and`, `or`, `not` va qavslar bilan birlashtiring. `metadata.<key>` bitta metama’lumot yozuviga murojaat qiladi; identifikator bo‘lmagan yo‘l segmentini, masalan `display-name` ni, teskari apostroflar ichiga oling. O‘nli sonlar aniq, shuning uchun `10.5` va `"10.5"` bir xil literaldir. `!=` va `not in` shu maydonga ega bo‘lmagan qatorlarga ham mos keladi.

Har bir to‘plam `list` buyrug‘i, jumladan `ledger asset list`, `tx list` va `explorer` buyruqlari, bir xil bayroqlarni qabul qiladi: `--filter` (taxallusi `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` va `--include-total`. `-o jsonl` bilan `--all` sahifalar kelishi bilan har bir qatorni alohida satrga chiqaradi:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Barqaror metadata kaliti bo‘yicha saralash {#_3-sort-by-a-stable-metadata-key}

To‘plamni saralash kalitlari e’lon qilingan maydonlarni va `metadata.<key>` ni qabul qiladi; kamayish tartibi uchun kalit oldiga `-` qo‘ying. O‘sish tartibida kalitga ega bo‘lmagan qatorlar birinchi keladi, teng qiymatlar esa qator identifikatori bo‘yicha tartiblanadi, shuning uchun butun to‘plamda izchil to‘ldirilgan kalitdan foydalaning.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` — server tomonidagi proyeksiya: `--select id,metadata` faqat shu maydonlarni qaytaradi, noma’lum maydon esa `invalid_select` qaytaradi. Har bir tanlangan maydon to‘liq qatordagi JSON yo‘lini saqlaydi, shuning uchun aktiv ta’riflarida `select=id,alias_binding.status` `{"id": …, "alias_binding": {"status": …}}` ni beradi, qatorda bo‘lmagan maydon uchun esa `null` qaytariladi. Imzolangan tiplashtirilgan so‘rovlar har doim to‘liq elementlarni qaytaradi, shuning uchun ularning natijalarini yuqoridagidek mijoz tomonida `jq` yoki JavaScript bilan proyeksiya qiling.

### 4. Rust iteratordan shaffof bo‘lmagan kursorlarni kuzatishini ruxsat bering {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` sahifa hajmini belgilaydi. `list` qaytargan iterator keyingi sahifani serverning `next_cursor` qiymati bilan faqat joriy sahifa to‘liq o‘qilgandan keyin so‘raydi, `take` esa mantiqiy natijani cheklaydi. Bu yerda `client` — `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` bitta sahifani uning `next_cursor` qiymati bilan qaytaradi. `iroha::collections` Torii ning umumiy so‘rov tilini qayta eksport qiladi, shuning uchun `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` ko‘rinishida tuzilgan filtr Torii uni qanday tahlil qilsa, aynan shunday ko‘rsatiladi va tekshiriladi. Asinxron `iroha::client::Client` da ham xuddi shu metodlar bor; uning `list` metodi `TryStreamExt::try_next` bilan o‘qiladigan oqim qaytaradi.

`next_cursor` — o‘z to‘plami, yo‘li, filtri, saralashi va agregatiga bog‘langan, kalitlar to‘plami bo‘yicha shaffof bo‘lmagan pozitsiya. Uni hech qachon tahlil qilmang yoki o‘zingiz yasamang va boshqa filtr yoki saralash bilan qayta ishlatmang; Torii buni `invalid_cursor` bilan rad etadi. `limit`, `select` va `include_total` sahifalar orasida o‘zgarishi mumkin. Sahifalar orasida qo‘shilgan yoki o‘chirilgan qatorlar hech qachon keyingi sahifada aloqasiz qatorlarning takrorlanishiga yoki tushib qolishiga olib kelmaydi.

### 5. JSON so‘rov yuboring va qatorlarni agregatlang {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` xuddi shu boshqaruv parametrlarini JSON obyekti sifatida qabul qiladi. Uning `filter` maydoni dasturlar tuzadigan JSON shaklidan ham foydalanishi mumkin: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` yoki `is_null`) va `args` ga ega tugunlar. JSON shaklidagi o‘nli sonlar `"10.5"` kabi aniq satrlardir.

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

`aggregate` ni faqat `POST` qabul qiladi; u filtrlangan qatorlarni guruhlaydi va `select` bilan birga ishlatilmaydi. `having` guruhlarni filtrlaydi, `sort` esa guruh maydonlari va metrika taxalluslaridan foydalanishi mumkin:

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

Funksiyalar: `count`, `sum`, `min`, `max`, `avg` va `distinct_count`. Agregat ko‘pi bilan 8 ta `group_by` maydoni va 16 ta metrikani qabul qiladi. Agregatlar va `include_total` mos keladigan barcha qatorlarni skanerlaydi, shuning uchun ularni faqat kerak bo‘lganda so‘rang. `total` va `count` aniq; `avg` olti kasr xonasi yoki yig‘indi masshtabidan qaysi biri katta bo‘lsa, o‘sha aniqlikda nol tomon yaxlitlanadi.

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

Explorer lentalari `filter`, `select`, `limit` va `cursor` bilan `GET /v1/explorer/{collection}` va `POST /v1/explorer/{collection}/query` dan foydalanadi. Lentalar: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` va `instructions/latest`. Ular serverning qat’iy tartibini saqlaydi, maxsus saralash, `include_total=true` va agregatsiyani rad etadi hamda sukut bo‘yicha sahifada 25 qator, ko‘pi bilan 100 qator qaytaradi. Filtrlangan sahifa davom kursori bilan birga bo‘sh bo‘lishi mumkin, kursor esa to‘liq filtrni va chaqiruvchining ko‘rinish doirasini bog‘laydi.

Hisoblardagi `domain` kabi a’zolik selektorlari faqat filtrda ishlatiladi va tashqi kon’yunksiyada bitta satr tengligini qabul qiladi:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Oxirgi nuqtalar ma’lumotnomasi](/uz/reference/torii-endpoints.md#collection-queries) har bir lentaning a’zolik selektorlarini sanab o‘tadi.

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

Aniq domen filtri faqat `universal.universal` ni qaytarishi kerak. Faqat muvaffaqiyatli CLI chiqishini hisoblash o‘rniga natijani tekshiring:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Sahifalangan ilova so‘rovlari uchun ID-lar sahifalar bo‘ylab takrorlanmasligini, so‘ralgan mantiqiy chegaradan hech qachon oshib ketilmasligini va rad etilgan kursor hujjatlashtirilgan nazorat nuqtasidan qayta boshlanishini ham sinab ko‘ring.

## Muammolarni bartaraf etish {#troubleshooting}

- Yagona so'rov iterable filtr, tartiblash, sahifalash yoki olish parametrlarini qabul qilmaydi. Ushbu boshqaruvlar kerak bo'lganda mos keluvchi ro'yxat so'rovidan foydalaning.
- `limit` — umumiy natija emas, sahifa hajmi: kamida 1 va ko‘pi bilan tugunning `torii.app_api_max_list_limit` qiymati (standart 500); Torii standarti 100. Ko‘proq o‘qish uchun `next_cursor`, `--all` yoki SDK iteratoriga amal qiling.
- `invalid_cursor` kursor noto‘g‘ri shakllanganini yoki boshqa to‘plam, yo‘l, filtr, saralash yoki agregatga tegishli ekanini anglatadi. So‘rovni qayta boshlang; shaffof bo‘lmagan qiymatni tuzatishga urinmang.
- Kam qatorga mos keladigan filtr null bo‘lmagan `next_cursor` bilan qisqa yoki bo‘sh sahifa qaytarishi mumkin. U `null` bo‘lguncha unga amal qilishda davom eting.
- `--filter` va HTTP `filter` parametri Torii ning matnli grammatikasini qabul qiladi, masalan `id = "universal.universal"` yoki `exists(metadata.tier)`. JSON predikat obyekti filtr matni emas va yaroqsiz `filter` sifatida xato beradi; JSON shaklini faqat `POST …/query` tanasi qabul qiladi.
- `(column 17)` kabi joylashuv ko‘rsatilgan `invalid_filter` sintaksis xatosiga ishora qiladi. `&&`, `||` va `!` o‘rniga `and`, `or` va `not` dan foydalaning, matnli qiymatlarni qo‘shtirnoqqa oling va `display-name` kabi yo‘l segmentlarini teskari apostroflar ichiga oling.
- Noma’lum to‘plam maydoni uchun `details.expected` qabul qilinadigan maydonlarni sanab o‘tadi, `details.hint` esa, mavjud bo‘lsa, o‘xshash nom yoki `metadata.<key>` yo‘lini taklif qiladi. Noma’lum parametr yoki tana a’zosi uchun `invalid_query` qabul qilinadigan nomlarni sanab o‘tadi. CLI bu maslahatlarni chiqaradi va yaroqsiz bayroqlar hamda Torii ning `invalid_*` rad javoblari uchun `4` holati bilan yakunlanadi.
- `query_scan_limit_exceeded` qator, guruh va noyob qiymatlar chegaralarini hamda xavfsiz davomni bera olmaydigan tarix skanerlarini qamrab oladi. Filtrni toraytiring, masalan tarix to‘plamlarida `block_height` chegaralari bilan. `query_capacity_exceeded` o‘qish ruxsat etilgan bayt budjetidan oshganini anglatishi mumkin; kichikroq sahifa yoki tanlovchanroq so‘rovdan foydalaning.
- Qatorlarga yangi maydonlar qo‘shilishi mumkin; mijozingiz bilmaydigan maydonlarni e’tiborsiz qoldiring.
- Keng, chegaralanmagan so‘rovlar tugun ishini va mijoz xotirasi sarfini oshiradi. Mantiqiy chegara va iste’molchiga mos sahifa hajmini belgilang.
- Imzolangan `/v1/query` ro‘yxat olish API-si emas. U yakka so‘rovlarni va filtrlanmagan bir nechta iteratsiyali boshlang‘ich so‘rovlarni qabul qiladi, boshqalarini, masalan `FindDomains` yoki `FindAssetDefinitions` ni, `signed_query_shape_not_admitted` bilan rad etadi. To‘plamlarning so‘nggi nuqtalari, CLI `list` buyruqlari va SDK to‘plam o‘quvchilari yagona filtr, saralash va kursor grammatikasidan foydalanadi.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Mahkamlangan commitdagi Torii to‘plam so‘rovlari kelishuvi](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Mahkamlangan commitdagi umumiy so‘rov tili](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Mahkamlangan commitdagi CLI to‘plam bayroqlari](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Mahkamlangan commitdagi Rust to‘plam o‘qishlari va kursor iteratori](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Mahkamlangan commitdagi imzolangan so‘rovlarni qabul qilish](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [So'rovlar](/uz/blockchain/queries.md)
- [So‘rov havolasi](/uz/reference/queries.md)
- [Torii to‘plam oxirgi nuqtalari](/uz/reference/torii-endpoints.md#collection-queries)
- [Hodisalarni oqimda olish](/uz/cookbook/stream-events.md)
- [JavaScript va TypeScript](/uz/guide/tutorials/javascript.md)
