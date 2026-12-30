---
translation_locale: uz
translation_source: /reference/norito.md
translation_source_hash: 38f263305df28e815e6c35a8f6d34e3b1017de3626f7c86ded2a01d33a0ae1e9
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Norito {#norito}

Norito — Iroha-ning kanonik serializatsiya qatlami. Bu tugunlar, SDK, CLI vositalari, Torii, Kura va yaratilgan artefaktlar aynan bir xil foydali yuk bo‘yicha kelishishi kerak bo‘lganda ishlatiladigan bayt formatidir.

Ma’lumot konsensus, imzolash, xeshlash, doimiy saqlash yoki turli SDK o‘rtasidagi o‘zaro moslikning bir qismi bo‘lsa, Norito formatidan foydalaning. So‘nggi nuqta operatorlar, boshqaruv panellari yoki nosozliklarni tez izlash uchun odam o‘qiy oladigan proyeksiyani aniq taklif qilsa, JSON formatidan foydalaning.

Bu sahifada Norito kadri qanday tuzilishi, dekoderlar uni qanday tekshirishi hamda Iroha dasturchilari qaysi yordamchi funksiya va parametrlardan foydalanishi tushuntiriladi. Ilova dasturchilari odatda bu baytlarni yaratish va o‘qishni SDK-ga topshirishi mumkin.

## Norito qayerda qo‘llanadi {#where-norito-appears}

| Soha | Norito qanday ishlatiladi |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Tranzaksiyalar va so‘rovlar | Torii orqali yuboriladigan imzolangan tranzaksiya va so‘rov foydali yuklari Norito formatida kodlanadi. |
| Genezis | `kagami genesis sign` tugunlar ishga tushganda yuklaydigan imzolangan `.nrt` blokini hosil qiladi. |
| Torii tiplangan javoblari | Tiplangan ikkilik javoblarni qo‘llab-quvvatlaydigan so‘nggi nuqtalar `Accept: application/x-norito` dan foydalanadi. |
| SDK | Rust, Python, JavaScript, Kotlin/Java, Swift, Android va .NET mijozlari baytlarni qo‘lda yig‘ish o‘rniga Norito tuzuvchilari yoki bog‘lamalaridan foydalanadi. |
| Kura ombori | Bloklar, ularning yordamchi yozuvlari va tiklash jurnallari Norito ma’lumotlari sifatida saqlanadi. |
| Manifestlar | SORA Nexus, ma’lumotlar mavjudligi, SoraFS, oqim va ilovalarga mo‘ljallangan manifestlar imzolanishi yoki xeshlanishi kerak bo‘lganda Norito formatidan foydalanadi. |
| Oqim uzatish | Norito Streaming tizimida Norito manifestlari, segment sarlavhalari, boshqaruv kadrlari va muvofiqlik sinov ma’lumotlari ishlatiladi. |

Norito — aqlli shartnoma tili emas. Bu tranzaksiyalar, shartnoma chaqiruvlari, manifestlar va tiplangan API foydali yuklarini tashiydigan deterministik o‘ram va kodekdir.

## Foydali yuk modeli {#payload-model}

Tarmoq orqali uzatiladigan yoki diskda saqlanadigan har bir Norito foydali yuki sarlavha va undan keyingi kodlangan foydali yuk baytlaridan iborat kadrga joylanadi. Sarlavhasiz (yalang) foydali yuklar ichki xeshlash, unumdorlik sinovlari va natijani uzatishdan oldin darhol sarlavhaga o‘raydigan yordamchi API uchun ajratilgan.

| Sarlavha maydoni | O‘lchami | Vazifasi |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| Magic | 4 bayt | ASCII `NRT0`; Norito bo‘lmagan ma’lumotlarni erta rad etish uchun ishlatiladi. |
| Major | 1 bayt | Formatning asosiy versiyasi. Joriy foydali yuklarda `0` ishlatiladi. |
| Minor | 1 bayt | Foydali yuk joylashuvi: standart joylashuv uchun `0x00`, zich joylashuv uchun `0x01`. |
| Sxema xeshi | 16 bayt | Tiplangan dekoderlar kutilmagan foydali yuklarni rad etish uchun ishlatadigan tur identifikatsiyasi. |
| Siqish | 1 bayt | `0 = None`, `1 = Zstd`. Noma’lum qiymatlar rad etiladi. |
| Foydali yuk uzunligi | 8 bayt | Siqilmagan foydali yuk uzunligi, little-endian tartibidagi `u64` qiymati. |
| CRC64 | 8 bayt | Siqilmagan foydali yukning CRC64-XZ tekshiruv summasi, little-endian tartibida. |
| Bayroqlar | 1 bayt | Standart joylashuvning joylashuv bayroqlari; zich joylashuvda har doim `0x00`. |

<ByteLayout name="norito">

1. Birinchi to‘rt bayt `NRT0` yozuvini hosil qiladi. Boshqa har qanday qiymat Norito emas.
2. Asosiy versiya — `0`.
3. Kichik versiya foydali yuk joylashuvini tanlaydi: standart joylashuv uchun `00`.
4. Sxema xeshi turni nomlaydi, shuning uchun dekoder hech qachon noto‘g‘ri turni o‘qimaydi.
5. Siqish bayti siqilmagan ma’lumot uchun `00`, Zstd uchun `01` bo‘ladi.
6. Foydali yuk uzunligi siqish ochilgandan keyingi baytlarni sanaydi.
7. CRC64 tekshiruv summasi foydali yukning shikastlangan baytlarini aniqlaydi.
8. Bayroqlar uzunlik prefikslarining joylashuvini tavsiflaydi.

</ByteLayout>

Sarlavha 40 baytdan iborat. Dekoderlar tiplangan qiymatni qayta tiklashdan oldin sehrli baytlar, versiya, qo‘llab-quvvatlanadigan bayroqlar niqobi, foydali yuk uzunligi, tekshiruv summasi va sxema xeshini tekshiradi. Standart joylashuvdagi siqilmagan kadrda sarlavha bilan foydali yuk orasida nol baytlar bo‘lishi mumkin; ular foydali yuk o‘z turi talab qiladigan tekislashdan boshlanishi uchun qo‘yiladi. Dekoderlar bu baytlarning aniq sonini tekshiradi.

## Joylashuv bayroqlari {#layout-flags}

Norito joylashuv tanlovlarini sarlavhaning oxirgi baytida saqlaydi. Standart v1 yordamchilari har bir qiymatning ixcham uzunlik prefiksi uchun `COMPACT_LEN` (`0x02`) bayrog‘ini yozadi. Chaqiruvchi `flags = 0x00` bilan kodlasa, aniq ko‘rsatilgan o‘zgarmas kenglikdagi uzunlik prefikslari ham o‘qiladi.

| Bayroq | Hex | Ta’siri |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | Har bir qiymatning uzunlik prefiksi uchun kanonik ishorasiz varint sonlaridan foydalanadi. |

Qolgan barcha bitlar zaxiralangan. Kodlovchilar zaxiralangan bitni hech qachon chiqarmaydi, dekoderlar esa bunday bit bor sarlavhani rad etadi.

Bayroqlar aniq ko‘rsatiladi. Dekoderlar joylashuvni foydali yuk shakliga yoki evristikaga qarab taxmin qilmaydi. Barcha tugunlar foydali yukni bir xil talqin qilishi uchun noma’lum yoki yaroqsiz kombinatsiyalar rad etiladi.

### Zich joylashuv {#dense-layout}

Zich joylashuv — foydali yukning ikkinchi, ixchamroq joylashuvi. Kadr uni `0x01` kichik versiyasi va `0x00` bayroqlari bilan tanlaydi. U standart joylashuvdan quyidagilar bilan farq qiladi:

- har bir uzunlik prefiksi hamda har bir ketma-ketlik, xarita va to‘plam elementlari soni eng qisqa shakldagi varint bo‘ladi
- o‘zgarmas uzunlikdagi bayt massivlari va bayt ketma-ketliklari har bir bayt uchun uzunliksiz, xom baytlar sifatida saqlanadi
- enum tegi 4 baytli butun son o‘rniga varint bo‘ladi
- kadrda tekislash uchun to‘ldirish yo‘q

Chaqiruvchi zich joylashuvni so‘ramasa, kodlovchilar standart joylashuvni hosil qiladi; bir joylashuvdagi kadr hech qachon boshqasi sifatida dekodlanmaydi. `to_storage_bytes` saqlash yordamchi funksiyasi zich kadrlarni yozadi. Reyestrning hech bir ta’rifi zich joylashuvni tanlamaydi, shuning uchun tranzaksiyalar, so‘rovlar va bloklar standart joylashuvdan foydalanadi.

## Kodlash qoidalari {#encoding-rules}

Iroha ma’lumotlar modelida uchraydigan keng tarqalgan ma’lumot shakllari uchun Norito deterministik joylashuvlardan foydalanadi:

Quyidagi qoidalar standart joylashuvni tavsiflaydi.

- Satrlar `[len][utf8-bytes]` ko‘rinishida bo‘ladi; yoqilgan bo‘lsa, `len` `COMPACT_LEN` qoidasiga amal qiladi.
- `COMPACT_LEN` o‘rnatilganda har bir qiymatning uzunligi uchun ixcham varint ishlatiladi.
- `COMPACT_LEN` bo‘lmaganda har bir qiymatning uzunligi 8 baytli little-endian `u64` bo‘ladi.
- v1 formatida ketma-ketlik uzunligi sarlavhalari har doim 8 baytli little-endian `u64` bo‘ladi.
- `Vec<u8>` har bir bayt uchun alohida uzunlik o‘rniga `[len_u64][raw-bytes]` ko‘rinishida kodlanadi.
- Boshqa ketma-ketliklar har bir elementni `[len][payload]` ko‘rinishida saqlaydi.
- Strukturalar maydonlarini e’lon qilingan tartibda, har birini `[len][payload]` ko‘rinishida saqlaydi. Ikkilik shaklda maydon nomlari, maydonlar soni yoki siljishlar jadvali bo‘lmaydi.
- Enum — 4 baytli little-endian `u32` tegi, undan keyin esa variantning maydonlari.
- Xaritalar yozuvlar sonini o‘zgarmas `u64` bilan kodlaydi va kalitlarning deterministik tartibidan foydalanadi. `HashMap` yozuvlari kodlashdan oldin kalit bo‘yicha saralanadi; `BTreeMap` o‘zining tabiiy tartibidan foydalanadi.
- `BigInt` eng kam sonli little-endian ikkiga to‘ldiruvchi kod baytlaridan va `u32` bayt uzunligidan foydalanadi. Qiymat ishorali 4,096 bitli butun son bo‘lgani uchun unga ko‘pi bilan 512 bayt kerak.
- `Numeric` `(mantissa, scale)` ko‘rinishida kodlanadi; mantissa butun son qiymatini, scale esa kasr raqamlari sonini saqlaydi.

Bu qoidalar imzolar va xeshlar uchun muhim. Mantiqan bir xil tranzaksiyani tuzadigan ikki SDK bir xil kanonik baytlarni hosil qilishi shart.

## Sxema xeshlari {#schema-hashes}

Tiplangan Norito foydali yuklari sarlavhada 16 baytli sxema xeshini olib yuradi. Xesh — turning e’lon qilingan protokol nomidan, masalan, `iroha.numeric.QuantityValueV1` dan olingan SHA-256 dayjestining bosh qismi. Rust turlari bu nomni `#[derive(NoritoSchema)]` va `#[norito_schema(name = "...")]` bilan e’lon qiladi, shuning uchun Rust turini ko‘chirish yoki qayta nomlash uning kadrlarini o‘zgartirmaydi.

Tiplangan dekoderlar sxemasi mos kelmaydigan ma’lumotni rad etadi. Bu mijozlarni to‘g‘ri Norito kadrini tasodifan noto‘g‘ri tur sifatida dekodlashdan himoya qiladi. SDK sinov ma’lumotlari to‘plami tugun ma’lumotlar modelidan farqlanib qolganda odatda aynan shu xato yuz beradi.

## Siqish va tezlashtirish {#compression-and-acceleration}

Norito mantiqiy foydali yukni o‘zgartirmasdan aniq ko‘rsatilgan va moslashuvchan siqishni qo‘llab-quvvatlaydi:

| Imkoniyat | Vazifasi |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes` | Sarlavhani va undan keyin siqilmagan foydali yukni kodlaydi. |
| `to_compressed_bytes` | Zstd bilan kodlaydi va siqish tegini sarlavhaga yozadi. |
| `to_bytes_auto` | Siqish foydali yoki foydali emasligini deterministik evristika yordamida hal qiladi. |
| CRC64 tezlatish | Hamma joyda portativ CRC64-XZ ishlatiladi; mavjud bo‘lsa, x86_64 da CLMUL yoki aarch64 da PMULL qo‘llanadi. |
| `to_storage_bytes` | Bitta saqlash yozuvini zich joylashuvda kodlaydi hamda oddiy va Zstd shakllarining kichikrog‘ini saqlaydi. |
| GPU yordamida CRC64 va siqish | Ixtiyoriy yordamchi funksiyalar katta foydali yuklarni tezlatishi, so‘ngra zaxira CPU yo‘llariga o‘tishi mumkin. CRC64 Metal va CUDA-ni, siqish esa Metal-ni qo‘llab-quvvatlaydi. |

Apparat yordamida tezlatish dekodlangan mazmunni hech qachon o‘zgartirmaydi. CRC va JSON tezlatgichlarining natijasi portativ kod natijasiga bitma-bit mos kelishi shart. Zstd kadri baytlari CPU va GPU kodlovchilarida farq qilishi mumkin, lekin dekodlangan foydali yuk va Norito sarlavhasi metama’lumotlari tekshirish uchun deterministik bo‘lib qoladi.

## JSON qo‘llab-quvvatlashi {#json-support}

Norito tarkibida Norito turlar tizimidan chiqmasdan JSON bilan ishlashi kerak bo‘lgan so‘nggi nuqtalar va vositalar uchun o‘z JSON steki bor.

| JSON imkoniyati | Qo‘llanishi |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | Deterministik tiplangan JSON kodlash va dekodlash. |
| Chiroyli formatlash va yozish yordamchilari | CLI chiqishi, sinov ma’lumotlari va oqimli `std::io` integratsiyasi. |
| DOM qiymatlari | Norito tizimining JSON qiymatlar modeli orqali dasturiy ishlov berish. |
| Tezkor tiplangan JSON | Ko‘p ishlatiladigan javob turlari uchun strukturaviy tasmaga asoslangan dekodlash va kodlash. |
| Nusxalamaydigan o‘qish vositasi | Imkon bo‘lganda satrlarni kirish matnidan nusxalamay oladigan token skanerlash. |
| 1-bosqich tezlatgichlari | AVX2, NEON, Metal yoki CUDA yordamida ixtiyoriy strukturaviy indekslash, zaxira variant — skalyar kod. |

Iroha kodi tiplangan API foydali yuklari uchun `norito::json` yordamchilarini afzal ko‘rishi kerak. Ishlab chiqarish yo‘llariga oddiy `serde_json` ni qo‘shish SDK va Torii ekstraktorlari kutadigan sxema hamda maydonlarni qayta ishlash tartibidan chetlashish xavfini tug‘diradi.

## Derive makrolarini qo‘llab-quvvatlash {#derive-support}

Rust ma’lumot turlari odatda qo‘lda yozilgan kodek kodi o‘rniga derive makroslaridan foydalanadi. Derive qatlami Norito ikkilik kodeklari, sxemalar va JSON yordamchilarini yarata oladi.

Keng tarqalgan maydon atributlari:

| Atribut | Ta’siri |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]` | Sxemada va JSON-da barqaror nomdan foydalanadi. Ikkilik shakl maydon nomlarini saqlamaydi. |
| `#[norito(skip)]` | Kodlovchi maydonni tashlab ketadi. Dekoder uning `Default` qiymatini qo‘yadi. |
| `#[norito(default)]` | Maydon JSON-da bo‘lmasa, `Default` ishlatiladi. Ikkilik shaklda maydon baribir majburiy. |
| `#[norito(skip_serializing_if = "...")]` | Predikat bajarilganda maydonni JSON-dan chiqarib tashlaydi. |
| `#[norito(flatten)]` | Ichki struktura maydonlarini bevosita tashqi obyektga joylashtiradi. |
| `#[norito(with = "module")]` | Maydonni JSON shaklida kodlash va dekodlashni yordamchi modulga topshiradi. |

Konteynerlar `rename_all`, `deny_unknown_fields`, `tag`, `content` va `validate` atributlarini ham qabul qiladi; oxirgisi ikkilik dekodlashdan keyin qiymatni tekshiradigan funksiyani ko‘rsatadi. Bu to‘plam yopiq: noma’lum atribut kompilyatsiya xatosiga olib keladi.

Derive makroslari imkon bo‘lganda kodlangan uzunlik bo‘yicha taxminlar va aniq uzunlik hisoblarini ham taqdim etadi. Kodlovchilar bu ma’lumotlardan buferlarni oldindan ajratish va ortiqcha nusxalashdan qochish uchun foydalanadi.

## Kreyt imkoniyatlari guruhlari {#crate-feature-families}

Iroha yoki SDK bog‘lamalarini manba kodidan yig‘ayotganda qaysi yordamchilar va tezlatgichlar mavjud bo‘lishini Norito funksiyalari tanlaydi:

| Funksiyalar guruhi | Nimani yoqadi |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec` | Standart to‘plam: siqish, ustunli kodlash, JSON o‘qish va yozish vositalari hamda portativ tezlatish. |
| `base-codec` | JSON-ni qo‘llab-quvvatlaydigan minimal kodek. |
| `compression` | Sarlavhali kadrga joylangan foydali yuklar uchun Zstd qo‘llab-quvvatlashi. |
| `columnar` | Ko‘p skanerlanadigan yo‘llar uchun Norito Column Blocks, moslashuvchan satr kodeklari va nusxalanmaydigan ko‘rinishlar; standart `node-codec` to‘plamiga kiritilgan. |
| `simd-accel` | Mavjud bo‘lganda CPU tezlatishi, deterministik zaxira variant bilan. |
| `json` | Native JSON tahlil vositasi, yozish vositasi, DOM, tiplangan derive makroslari va tezkor yo‘llar. |
| `json-std-io` | JSON stekining ustiga qurilgan o‘qish va yozish yordamchilari. |
| `parallel-stage1-rayon` | Bir nechta ijro oqimida JSON strukturaviy indekslash. |
| `metal-stage1`, `cuda-stage1` | GPU yordamida JSON strukturaviy indekslashning ixtiyoriy backendlari. |
| `metal-crc64`, `cuda-crc64` | Katta foydali yuklar uchun ixtiyoriy GPU CRC64 yordamchilari. |
| `gpu-compression` | Katta foydali yuklar uchun ixtiyoriy Metal Zstd tezlatishi. |
| `stage1-validate` | Tezlatilgan JSON strukturaviy indekslarini skalyar natija bilan solishtiradigan nosozlik izlash tekshiruvi. |

Qaysi funksiyalar mavjudligi SDK to‘plamlari va reliz profillari orasida farq qilishi mumkin. Uzatish formatini mahalliy yig‘ish bayroqlari emas, baribir sarlavha va sxema belgilaydi. Derive makroslari, ixcham uzunliklar hamda xato qaytarishi mumkin bo‘lgan dekoderlar atrofidagi panic tekshiruvlari har doim mavjud va hech qanday funksiyani yoqishni talab qilmaydi.

## Torii va Norito RPC {#torii-and-norito-rpc}

Torii ko‘plab operator marshrutlari uchun JSON taqdim etadi, lekin tiplangan ikkilik marshrutlar Norito formatidan foydalanadi. Joriy tiplangan Norito HTTP tanalarining media turi — `application/x-norito`.

So‘nggi nuqta tiplangan Norito ma’lumotlarini qabul qilsa yoki qaytarsa, quyidagi sarlavhalardan foydalaning:

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

So‘nggi nuqta ikkala ko‘rinishni ham qo‘llab-quvvatlasa, mijozlar aniq afzalliklar ro‘yxatini yuborishi mumkin:

```http
Accept: application/x-norito, application/json
```

Dekodlash xatolari tiplangan Torii xatolari sifatida qaytariladi va telemetriyada sanaladi. Keng tarqalgan sabablar: noto‘g‘ri sehrli baytlar, qo‘llab-quvvatlanmaydigan versiya, qo‘llab-quvvatlanmaydigan funksiya bayrog‘i, tekshiruv summasi mos kelmasligi, noto‘g‘ri tuzilgan UTF-8, yaroqsiz enum tegi va sxema mos kelmasligi.

`torii.transport.norito_rpc` sozlamalari Norito so‘rov tanalarini kim yuborishi mumkinligini boshqaradi. Standart `stage = "ga"` har bir mijozni qabul qiladi; `"canary"` faqat `allowed_clients` ichidagi tokenlarni qabul qiladi; `"disabled"` Norito tanalarini rad etadi. Kirish proksisi mijoz sertifikatini ko‘rsatishi shart bo‘lsa, `require_mtls` ni yoqing. Operator boshqaruv panellari so‘rov kechikishi, muvaffaqiyatsizliklar, faol ulanishlar, javob baytlari va `torii_norito_decode_failures_total` ni JSON trafigidan alohida kuzatishi kerak.

## Norito Streaming protokoli {#norito-streaming}

Norito Streaming xuddi shu deterministik yondashuvni media va real vaqtda uzatish interfeyslariga kengaytiradi. Uning asosiy qismlari:

| Oqim uzatish imkoniyati | Vazifasi |
| --- | --- |
| Manifestlar | Segment kommitmentlari, maxfiylik marshrutlari, imkoniyatlar, kodek profili, shifrlash to‘plami va kontent kaliti metama’lumotlarini e’lon qiladi. |
| Segment sarlavhalari | Segment raqami, davomiyligi, bo‘laklar soni, vaqt ma’lumotlari, entropiya rejimi, audio xulosasi va Merkle ildizlarini bog‘laydi. |
| Bo‘lak kommitmentlari | Tomoshabinlar va uzatish tugunlariga foydali yuk bo‘laklarini uzatish yoki dekodlashdan oldin manifest bo‘yicha tekshirish imkonini beradi. |
| Boshqaruv kadrlari | Manifest e’lonlari, qayta aloqa, kalit yangilanishlari va imkoniyatlarni kelishishni tashiydi. |
| HPKE kalit yangilanishlari | Kelishilgan to‘plam va faqat o‘sib boradigan hisoblagichlar yordamida uzatish sirlarini almashtiradi. |
| Imkoniyatlarni kelishish | Qo‘llab-quvvatlanadigan funksiya bitlari, datagramma cheklovlari, qayta aloqa oralig‘i va maxfiylik talablarining umumiy qismini topadi. |
| FEC va qayta aloqa | Yo‘qotishli real vaqt yo‘llari uchun qabul qiluvchining deterministik hisobotlari va juftlik qarorlaridan foydalanadi. |
| Muvofiqlik vektorlari | Turli tillar uchun umumiy sinov ma’lumotlari SDK bir xil manifestlar, segmentlar va entropiya oqimlarini dekodlashini isbotlaydi. |

Oqim uzatishga xos kodeklar va entropiya profillari Norito-ning asosiy tranzaksiya va so‘rov formatidan alohida, lekin ularning manifestlari va boshqaruv ma’lumotlari baribir Norito formatidan foydalanadi. Shu tufayli marshrutlash, haq undirish va audit dalillarini qayta hosil qilish mumkin.

## Ishlatishga oid tavsiyalar {#operational-guidance}

- Qo‘lda tuzilgan Norito baytlari o‘rniga SDK tuzuvchilari va yaratilgan bog‘lamalarni afzal ko‘ring.
- Sxema mos kelmasligini vaqtinchalik tarmoq nosozligi emas, balki versiya yoki sinov ma’lumotlari muammosi deb hisoblang.
- `.nrt`, `.norito` va manifest artefaktlarini ularni hosil qilgan reliz yoki hodisa to‘plamida arxivlang.
- Imzolangan, xeshlangan yoki doimiy saqlanadigan ma’lumotlar uchun asosiy manba sifatida Norito formatidan foydalaning. Boshqaruv panellari va qo‘lda tekshirish uchun JSON proyeksiyalaridan foydalaning.
- Yangi tiplangan Torii so‘nggi nuqtasini qo‘shayotganda u JSON, Norito yoki ikkalasini qabul qilishini hujjatlashtiring va qo‘llab-quvvatlanadigan kontent turlarini `/openapi.json` da ko‘rsating.
- Tezlatgichni yoqishdan oldin natijalar skalyar kod natijasiga tengligini testlar bilan tekshiring. Tezlatgich xato qilsa, deterministik skalyar zaxira variantdan foydalaning. Foydali yuk semantikasi o‘zgarmasligi shart.

## Tegishli sahifalar {#related-pages}

- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Genezis ma’lumotnomasi](/uz/reference/genesis.md)
- [Ma’lumotlar modeli sxemasi](/uz/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/uz/guide/tutorials/javascript.md)
- [Python SDK](/uz/guide/tutorials/python.md)
- [Swift va iOS SDK](/uz/guide/tutorials/swift.md)

## Asosiy repozitoriydagi ma’lumotnomalar {#upstream-references}

- [Norito formati spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/norito/README.md)
