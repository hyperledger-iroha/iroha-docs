---
translation_locale: uz
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ifodalar, shartlar va mantiq {#expressions-conditionals-logic}

[Iroha maxsus ko‘rsatmalarida](./instructions.md) ifodalar emas, aniq qiymatlar bo‘ladi. `Transfer` bitta manba, bitta oluvchi va bitta summani ko‘rsatadi va yo muvaffaqiyatli bajariladi, yo bajarilmaydi. Hisoblash, shart yoki reyestr holatiga bog‘liq qaror kerak bo‘lganda shu sahifadagi vositalardan birini tanlang.

| Nima qilmoqchisiz | Nimadan foydalanasiz |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Bir nechta qadamni yo hammasi qo‘llanadigan, yo hech biri qo‘llanmaydigan qilib bajarish | Bir nechta ko‘rsatmali bitta tranzaksiya yoki `Batch` |
| Zanjirda qiymatni hisoblash yoki shart bo‘yicha tarmoqlanish | Kotodama tilida yozilgan [aqlli shartnoma](./smart-contracts.md) |
| Biror narsa yuz berganda javob qaytarish | [Hodisa filtri](./filters.md) bor [trigger](./triggers.md) |
| Shart bajarilguncha aktivni ushlab turish | [Aktivlar uchun o‘rnatilgan eskrou](./escrow.md) |
| Amalga faqat ma’lum hisoblarga ruxsat berish | [Ruxsatlar va rollar](./permissions.md) |
| Reyestrdan tashqaridagi ma’lumotlar asosida qaror qabul qilish | Ilovangizda hisoblang, so‘ng aniq qiymatli ko‘rsatmalarni yuboring |

## Shartnomasiz shartlar {#conditions-without-a-contract}

Ko‘rsatma o‘zining dastlabki shartlarini o‘zi tekshiradi. Mavjud bo‘lmagan aktiv ta’rifiga `Mint` bajarilmaydi, balansdan ortiq `Transfer` ham bajarilmaydi. Bajarilmagan ko‘rsatma butun tranzaksiyani rad ettiradi, shuning uchun bir-biriga bog‘liq ko‘rsatmalarni bitta tranzaksiyaga joylang.

Holatni [so‘rov](./queries.md) bilan o‘qib, u o‘zgarmay qoladi deb hisoblamang. Sizniki bajarilishidan oldin boshqa tranzaksiya uni o‘zgartirishi mumkin. Shartni bajarilish paytida ko‘rsatma yoki shartnomaning o‘zi tekshirsin.

## Shartnomadagi shartlar {#conditions-in-a-contract}

Kotodama tilida arifmetik, taqqoslash va mantiqiy operatorlar, `if` va sikllar bor. Bu shartnoma har bir qahva uchun 10 ball qaytaradi va manfiy sonni hisoblashni rad etadi:

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` — faqat o‘qish uchun kirish nuqtasi: uni istalgan kishi chaqirishi mumkin va u hech narsani o‘zgartirmaydi. Har bir validator bir xil baytkodni bir xil kirish ma’lumotlari bilan bajaradi, shuning uchun ularning hammasi bir xil natijaga keladi. Shartnomani kompilyatsiya qilish, joylashtirish va chaqirish haqida [Aqlli shartnomalar](./smart-contracts.md) sahifasiga qarang.
