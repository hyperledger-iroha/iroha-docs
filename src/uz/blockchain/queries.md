---
translation_locale: uz
translation_source: /blockchain/queries.md
translation_source_hash: 167157481c6e0b13b435a8e50a0c31e88f1980f3f9631de43f79325d2bcce9a1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# So‘rovlar {#queries}

Hodisa obunachilari va filtrlar blokcheyn holatidagi o‘zgarishlarni kuzatib borishi mumkin. Joriy holatni bevosita ko‘rish kerak bo‘lganda so‘rovdan foydalaning.

So‘rovlar — ko‘rsatmaga o‘xshash kichik obyektlar. Iroha tuguniga so‘rov yuborib, uning global holatining joriy ko‘rinishidan ma’lumot olasiz.

O‘qishning ikki usuli bor:

| Usul | Nima uchun ishlatiladi | Qanday ishlaydi |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| To‘plam marshrutlari | Ilovalar, boshqaruv panellari va skriptlardagi ro‘yxatlar | Filtrlar, saralash va sahifa kursori bilan `/v1/...` marshrutlari orqali JSON |
| Imzolangan reyestr so‘rovlari | Bitta aniq obyekt yoki Rust tilida yoxud aqlli shartnomada tiplangan natija | `FindAccountById` kabi, hisob imzolagan tiplangan so‘rov |

Ikkalasi ham bitta tugunning oxirgi qo‘llangan blokidan keyingi holatini o‘qiydi. So‘rov reyestrni hech qachon o‘zgartirmaydi va unga komissiya olinmaydi.

Tarmoq boshqa ma’lumotlarni ham taqdim etishi mumkin. Har bir Iroha tarmog‘ida mavjudligi kafolatlangan yagona ma’lumot turi — so‘rash mumkin bo‘lgan global holat ma’lumotlari.

Iroha joylashtirilgan har bir tizimda boshqa ma’lumotlar ham mavjud bo‘lishi mumkin. Masalan, telemetriya ma’lumotlarining mavjudligi tarmoq administratorlariga bog‘liq. Hisoblash quvvatini ishning o‘ziga emas, balki uni kuzatishga ajratish yoki ajratmaslikni faqat ular hal qiladi. Ba’zi funksiyalar esa har doim talab qilinadi, masalan, hisobingiz balansiga kirish imkoni.

So‘rov natijalarini tugun tomonida bir vaqtning o‘zida [saralash](#sorting), [sahifalash](#pagination) va [filtrlash](#filters) mumkin.

So‘rov nimani qaytarishi uni imzolagan hisobga bog‘liq. Ro‘yxatdan o‘tgan har bir hisob o‘z ma’lumotlarini o‘qiy oladi. Ba’zi so‘rovlar butun reyestrni ro‘yxat qilib beradi va `CanReadAllLedgerData` ruxsatini talab qiladi. Har bir so‘rovga kirish qoidasi [so‘rovlar ma’lumotnomasida](/uz/reference/queries.md) ko‘rsatilgan.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Taira keng tarqalgan resurslar uchun JSON orqali ishlaydigan, faqat o‘qiydigan so‘rov yordamchilarini taqdim etadi. SDK-ni ulashdan oldin ulardan sahifalash va javoblarni qayta ishlashni mashq qilish uchun foydalaning:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

Ilova diagnostikasida bu tezkor tekshiruvlarni imzolangan tranzaksiya testlaridan alohida saqlang. Faqat o‘qiydigan so‘rovning muvaffaqiyatsizligi odatda imzolovchi sozlamasidan ko‘ra, birinchi navbatda so‘nggi nuqta mavjudligi, tarmoqqa ulanish yoki marshrut mosligi bilan bog‘liq muammoni ko‘rsatadi.

## So‘rov yaratish {#create-a-query}

Ro‘yxatni o‘qish uchun uni `ListQuery` bilan tavsiflang va to‘plam nomini ko‘rsating. Bu misol mijoz hisobiga tegishli aktiv ta’riflarini o‘qiydi:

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

Bitta obyektni o‘qish yoki tiplangan Rust qiymatini olish uchun reyestr so‘rovini yuboring. _Yakka_ so‘rov bitta qiymatni, _iteratsiyalanadigan_ so‘rov esa ko‘p qiymatni qaytaradi:

```rust
let parameters = client.client().query_single(FindParameters)?;

for domain in client.client().query(FindDomains).execute()? {
    println!("{}", domain?.id());
}
```

Boshqa SDK ham xuddi shu to‘plam o‘qishlarini taklif qiladi; [tillar bo‘yicha qo‘llanmalarga](/uz/guide/tutorials/index.md) qarang. Buyruqlar qatorida `list` va `get` quyi buyruqlaridan foydalaning, masalan `iroha ledger asset list`.

## Sahifalash {#pagination}

To‘plam marshruti bir safar bitta sahifani qaytaradi. Sahifa hajmini `limit` belgilaydi. Yana qatorlar bo‘lsa, javobda `next_cursor` bo‘ladi. Keyingi sahifani olish uchun uni o‘zgartirmasdan, o‘sha filtr va saralash tartibi bilan qaytarib yuboring. Faqat `next_cursor` bo‘lmaganda to‘xtang: sahifa qisqa yoki hatto bo‘sh bo‘lib, undan keyin yana qatorlar kelishi mumkin. Rust tilida `client.list(...)` kursorni siz uchun kuzatib boradi, `client.list_page(...)` esa bitta sahifani qaytaradi.

`include_total` ni so‘ramasangiz, javobda umumiy son bo‘lmaydi. Sanash har bir mos qatorni o‘qiydi, shuning uchun katta to‘plamlarda undan foydalanmang.

Iteratsiyalanadigan reyestr so‘rovi natijani paketlarga bo‘lib, standart holatda har birida 100 tadan element bilan qaytaradi. Iterator keyingi paketni kerak bo‘lganda so‘raydi. Paket hajmini 10,000 gacha o‘zgartirish uchun `with_fetch_size` dan, siljish va cheklovni belgilash uchun `with_pagination` dan foydalaning.

## Filtrlar {#filters}

So‘rov yaratishda faqat ko‘rsatilgan filtrga mos natijalarni qaytarish uchun filtrdan foydalanish mumkin.

To‘plam filtri maydonlarni solishtiradi va taqqoslashlarni `and`, `or` va `not` bilan birlashtiradi. Matn shakli SQL tilidagi `WHERE` shartiga o‘xshaydi hamda marshrutning `filter` parametrida va CLI vositasining `--filter` parametrida ishlaydi:

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| Matn | Rust | Nimaga mos keladi |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1` | `field("a").eq(1)`, `.ne(1)` | Teng, teng emas |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | Kichikroq yoki kattaroq qiymatlar |
| `a in [1, 2]`, `a not in [1, 2]` | `.is_in([1, 2])`, `.not_in([1, 2])` | Bir nechta qiymatdan biri yoki hech biri |
| `a is null`, `a is not null` | `.is_null()`, `.is_not_null()` | Yo‘q yoki mavjud qiymatlar |
| `exists(a)` | `.exists()` | Shu maydonga ega obyektlar |

[Metama’lumot](/uz/blockchain/metadata.md) qiymati bo‘yicha filtrlash uchun `metadata.<key>` dan foydalaning.

Iteratsiyalanadigan reyestr so‘rovi `filter` yoki `filter_with` bilan tiplangan predikatni qabul qiladi.

## Saralash {#sorting}

To‘plam marshruti o‘zi qo‘llab-quvvatlaydigan maydonlar bo‘yicha saralaydi. Teng qiymatlar tartibini aniqlash uchun bir nechta kalit qo‘shing, kamayish tartibi uchun esa kalit oldiga `-` qo‘ying, masalan `sort=-quantity,id`. Tranzaksiyalar kabi tarix to‘plamlari har doim avval eng yangi qatorni qaytaradi va saralash tartibini qabul qilmaydi.

Iteratsiyalanadigan reyestr so‘rovi bitta [metama’lumot](/uz/blockchain/metadata.md) kaliti bo‘yicha saralaydi. Odatiy misol — `registered-on` metama’lumot yozuviga ega hisob: u hisoblarni ro‘yxatdan o‘tgan tartibida chiqarish imkonini beradi. `with_sorting(Sorting::by_metadata_key(key))` dan foydalaning.

## Ma’lumotnoma {#reference}

Batafsil ma’lumot uchun [mavjud so‘rovlar ro‘yxatiga](/uz/reference/queries.md) qarang.
