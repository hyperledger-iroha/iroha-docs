---
translation_locale: uz
translation_source: /guide/best-practices/index.md
translation_source_hash: b668a6053f9c34cc6c801d29cb627fcd4d5bdd81a99f2374df2f8192f21edf4b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Eng yaxshi amaliyotlar {#best-practices}

Bu bo‘limda Iroha ilovalari va tarmoqlari uchun ishlab chiqarish muhitiga mo‘ljallangan tavsiyalar jamlangan. U qaror qaysi funksiya yordamida amalga oshirilishiga emas, qabul qilishingiz kerak bo‘lgan qarorning o‘ziga qarab tuzilgan.

Undan umumiy sinov tarmog‘idagi mashq, ishlab chiqarish muhitida ishga tushirish yoki mijozning yirik relizi oldidan nazorat ro‘yxati sifatida foydalaning.

## Toifalar {#categories}

| Toifa | Asosiy mavzular |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Ilovalar ishlab chiqish](./application-development.md) | Mijoz konfiguratsiyasi, tranzaksiyalarni yuborish, qayta urinishlar, hodisalar, so‘rovlar va agentlar yordamida ishlab chiqish |
| [Ma’lumotlarni modellashtirish](./data-modeling.md) | Domenlar, hisoblar, aktivlar, NFT, metama’lumotlar, zanjirdan tashqari ma’lumotlar va nomlash qoidalari |
| [Tarmoqni joylashtirish](./network-deployment.md) | Genezis, topologiya, tugun kalitlari, Torii xizmatining ochiqligi, konsensus sozlamalari va muhitlarni ajratish |
| [Ekspluatatsiya](./operations.md) | Kuzatuvchanlik, ish yo‘riqnomalari, zaxira nusxalar, o‘zgarishlarni boshqarish, quvvat tekshiruvlari va hodisalarni bartaraf etish |
| [Xavfsizlik va kirish huquqi](./security-and-access.md) | Sirlar bilan ishlash, ruxsatlar, texnik hisoblar, tarmoqqa kirish va audit izlari |
| [Relizga tayyorlik](./release-readiness.md) | Mahalliy tarmoq, Taira, Minamoto, moslik tekshiruvlari, jonli tarmoq uchun himoya choralari va ortga qaytarishni rejalashtirish |

## Umumiy qoidalar {#cross-cutting-rules}

- Mahalliy ishlab chiqish, umumiy sinov tarmog‘i va ishlab chiqarish konfiguratsiyasini bir-biridan alohida saqlang.
- Genezis, tugunlar topologiyasi, ijrochi siyosati va kalitlarni nazorat qilinadigan joylashtirish artefaktlari deb hisoblang.
- Reyestrning doimiy holatini o‘ylab modellashtiring. Metama’lumotlardan katta, maxfiy yoki tez-tez o‘zgaradigan ma’lumotlarni tashlab qo‘yadigan joy sifatida foydalanmang.
- Tranzaksiyalarni rad etish, muddat tugashi, qayta urinishlar va kechikkan holatni qayta ishlay oladigan idempotent ish jarayonlari orqali yuboring.
- Keng administrator huquqlaridan ko‘ra tor ruxsatlar, alohida texnik hisoblar va aniq ish yo‘riqnomalarini afzal ko‘ring.
- Ixtiyoriy diagnostika uchun bir martalik mahalliy tarmoqlar va umumiy sinov tarmoqlaridan foydalaning. To‘liq regressiya sinovlari, mashqlar va uzoq sinov muddatlari joylashtirish uchun majburiy shart emas; imzolangan manbani saqlash va joylashtirish ish jarayonining o‘z tekshiruvlari baribir qo‘llanadi.

## Tegishli ma’lumotnomalar {#related-references}

- [Konfiguratsiya va boshqarish](/uz/guide/configure/overview.md)
- [Xavfsizlik](/uz/guide/security/)
- [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md)
- [Moslik jadvali](/uz/reference/compatibility-matrix.md)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
