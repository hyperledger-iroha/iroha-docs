---
translation_locale: uz
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# Iroha dan foydalanish {#using-iroha}

Iroha aktivga kim egalik qilishi va qaysi transfer muvaffaqiyatli bo'lganligi qayd etiladi. Hamyon so'rovlarni ko'rib chiqish va ularni hisobingiz bilan avtorizatsiya qilish imkonini beradi. Bu yerda siz hisob yaratmasdan yoki pul mablag'larini ko'chirmasdan mashq qilishingiz mumkin.

## Tarmoqni tanlang {#choose-a-network}

XOR testi bilan mashq qilish uchun Taira dan foydalaning. Minamoto haqiqiy XOR dan foydalanadi. Har bir tarmoq alohida balansga ega. Hech narsa yuborishdan oldin ikkala hamyondagi tarmoqni tekshiring.

Taira-ni qo'llab-quvvatlaydigan hamyonda alohida sinov hisobini yarating. Agar hamyon kranni taklif qilsa, undan sinov uchun XOR so'rash uchun foydalaning. Imzolashdan oldin tarmoq va miqdorni tekshiring. Balans paydo bo'lguncha kuting.

[Sinov tarmog‘i XOR mablag‘ini olish · CLI](/uz/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## To'lovni qabul qilish {#receive-a-payment}

Hamyoningizda qabul qiluvchi hisobni oching va uning umumiy I105 manzilini baham ko'ring. Katta harflar va yaponcha belgilarni o'z ichiga olgan holda butun manzilni to'liq nusxa ko'chiring. Hech qachon shaxsiy kalit yoki tiklash iborasini baham ko'rmang.

Taxallus - bu hisob uchun o'qilishi mumkin bo'lgan nom. Yuboruvchidan uning hamyoni hal qiladigan manzilni sizniki bilan solishtirishini so'rang.

<AddressInspector />

Ranglar tarmoq prefiksi, hisob identifikatori va nazorat summasini ajratib turadi. Ushbu diagrammada faqat qismlar ko'rsatilgan. Manzilni tasdiqlash va oluvchini alohida tasdiqlash uchun hamyoningizdan foydalaning.

## Hamyonni ulang va yuboring {#connect-a-wallet-and-send}

1. Ishonchli ilovani oching. Ulanishni qabul qilishdan oldin uning nomini va talab qilingan ruxsatlarni tekshiring.
2. Aktiv va miqdorni tanlang. To'liq qabul qiluvchi manzili va hamyondagi tarmoqni mo'ljallangan manzil bilan solishtiring.
3. To'lovni va maksimal to'lovni kim to'lashini tekshiring. Har qanday kutilmagan so'rovni rad eting. Ulanishni tasdiqlash va to'lovni tasdiqlash alohida qarorlardir.
4. Bir marta ma'qullang va tranzaksiya xeshini saqlang. Tugatganingizdan so'ng ilovani o'chiring.

So'rovni ko'rib chiqish uchun to'lov olinadi. Agar siz 1 XOR yuborsangiz va 0.01 XOR to'lovni to'lasangiz, siz 1.01 XOR sarflaysiz va qabul qiluvchi 1 XOR oladi.

## Transferni mashq qiling {#practice-a-transfer}

Natijani tanlang va bitta test tokenini simulyatsiya qilingan uzatish orqali o'ting. Balanslar va to'lovlar bunga misoldir. Hech qanday so'rov bu sahifani tark etmaydi.

<PaymentPractice />

## Mening to'lovim keldimi? {#did-my-payment-arrive}

To'g'ri tarmoqdagi asl xeshni qidiring. Tranzaktsiya natijasini va qabul qiluvchi hisobdagi aniq aktivning qoldig'ini tekshiring. Agar hamyon aloqani yo'qotsa, qayta yuborishdan oldin o'sha xeshni tekshiring.

[Sinov operatsiyasini tekshiring](/uz/get-started/explore.md#read-a-block)

[Muvaffaqiyatsiz to'lov bo'yicha yordam oling](/uz/help/overview.md)

[Hisoblar va taxalluslar qanday ishlashini bilib oling](/uz/blockchain/accounts.md)
