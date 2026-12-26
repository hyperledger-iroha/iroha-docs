---
translation_locale: uz
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Moslik jadvali {#compatibility-matrix}

Bu sahifada har bir Iroha SDK to‘plamida nimalar borligi va qaysi SDK to‘plamlariaro ssenariylar uchun sinov natijalari qayd etilgani ko‘rsatilgan. Undan ilovangiz uchun SDK tanlashda foydalaning.

## Har bir SDK tarkibi {#what-each-sdk-contains}

Bu jadvalda qat’iy belgilangan [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha) reviziyasidagi SDK manbalarining ochiq API interfeyslari tavsiflanadi. Bu sinov natijasi emas.

| Imkoniyat | Rust | Python | JavaScript / TypeScript | Kotlin va Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| I105 hisob manzillari | Ha | Ha | Ha | Ha | Ha | Ha |
| Torii xizmatiga imzolangan hisob so‘rovlari | Ha | Ha | Ha | Ha | Ha | Ha |
| Tranzaksiyalarni tuzish, imzolash va yuborish, so‘ngra holatini kuzatish | Ha | Ha | Ha | Ha | Ha | Ha |
| Hisoblar, aktivlar va boshqa yozuvlarning filtrlangan ro‘yxatlari | Ha | Ha | Ha | Ha | Ha | Ha |
| `POST /v1/query` orqali imzolangan so‘rovlar | Ha | Ha | Yo‘q | Cheklangan | Cheklangan | Ha |
| Jonli hodisalar | Ha | Ha | Ha | Ha | Ha | Ha |
| IrohaConnect hamyon seanslari | Ha | Ha | Ha | Ha | Ha | Yo‘q |
| Kaigi qo‘ng‘iroqlari | Ha | Ha | Ha | Ha | Ha | Ha |
| Petal Stream optik uzatish | Ha | Ha | Ha | Ha | Ha | Ha |
| Kagemusha oflayn hamyoni | Yo‘q | Yo‘q | Faqat o‘qish | Ha | Ha | Yo‘q |

Ayrim kataklar qo‘shimcha izoh talab qiladi:

- **Cheklangan** SDK `POST /v1/query` dan faqat bitta maqsadda — tranzaksiya yakunlangan blokda ekanini tekshirish uchun foydalanishini bildiradi. Boshqa o‘qishlar uchun filtrlangan ro‘yxatlardan foydalaning.
- **Faqat o‘qish** SDK hamyon dalillarini Torii xizmatidan olishi mumkinligini bildiradi. U hamyonni saqlay olmaydi va to‘lov qila olmaydi.
- Java ilovalari `core-jvm` va `client-android` Kotlin kutubxonalaridan foydalanadi.
- Petal Stream Rust (`iroha_petal`) va Python (`iroha-petal`) uchun alohida paketdir.

SDK o‘rnatish va birinchi tranzaksiyani yuborish uchun [SDK o‘quv qo‘llanmalari](/uz/guide/tutorials/index.md) sahifasiga qarang.

## Qayd etilgan ssenariy natijalari {#recorded-scenario-results}

Quyidagi jadval qat’iy belgilangan reviziya uchun hujjatlarga kiritilgan holat nusxasini yuklaydi. U quyidagilardan iborat:

- birinchi ustunda **ssenariylar**
- qolgan ustunlarda **SDK**
- qamrab olingan, muvaffaqiyatsiz tugagan va ma’lumoti yo‘q ssenariylar uchun **holat belgilari**

Faqat yangilash jarayoni tekshirgan natijalar qamrab olingan yoki muvaffaqiyatsiz deb ko‘rsatiladi. Qat’iy belgilangan reviziya bo‘yicha dalili yo‘q ssenariylar boshqa manba reviziyasining natijalarini meros olmaydi, balki ma’lumot yo‘q deb ko‘rsatiladi. Ma’lumot yo‘qligi SDK to‘plamida bu imkoniyat yo‘qligini anglatmaydi.

<CompatibilityMatrixTable />

::: info
`VITE_COMPAT_MATRIX_URL` ni faqat birga yetkazilgan holat nusxasini mos jonli backend bilan almashtirish uchun belgilang. Bu o‘zgaruvchi bo‘lmasa, sahifa `src/public/compat-matrix.json` faylini yuklaydi.
:::
