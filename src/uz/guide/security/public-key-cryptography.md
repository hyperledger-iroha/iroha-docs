---
translation_locale: uz
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ochiq kalitli kriptografiya {#public-key-cryptography}

Ochiq kalitli kriptografiya o‘zaro bog‘langan ochiq kalit va maxfiy kalitdan foydalanadi. Ochiq kalitni boshqalarga berish mumkin. Maxfiy kalit esa vakolatli hisob nazoratida qolishi shart. Xavfsizlik qo‘llab-quvvatlanadigan algoritmdan foydalanishga, kalitlarni xavfsiz tasodifiylik bilan yaratishga va maxfiy kalitni himoya qilishga bog‘liq.

## Raqamli imzolar {#digital-signatures}

Imzolovchi raqamli imzoni maxfiy kalit bilan yaratadi. Tekshiruvchi imzoni mos ochiq kalit yordamida tekshiradi.

Haqiqiy imzo imzolangan baytlar o‘zgarmaganini va ularni maxfiy kalit egasi tasdiqlaganini ko‘rsatadi. U o‘z-o‘zidan shaxsni aniqlamaydi. Shaxs ochiq kalit yoki hisob kontrolleri qanday ro‘yxatdan o‘tkazilgani va boshqarilganiga bog‘liq.

Imzolar yaxlitlik va avtorizatsiya dalilini beradi. Ular imzolangan mazmunni shifrlamaydi.

Iroha bir nechta imzo algoritmini, jumladan Ed25519, secp256k1 va ML-DSA-65 algoritmlarini qo‘llab-quvvatlaydi. ML-DSA-65 kvant kompyuterlari hujumiga bardosh berish uchun ishlab chiqilgan. Hisoblar qaysi algoritmlardan foydalanishi mumkinligini har bir tarmoq o‘zi belgilaydi. [Algoritmlar](./generating-cryptographic-keys.md#algorithms) bo‘limiga qarang.

## Ochiq kalit bilan shifrlash {#public-key-encryption}

Ochiq kalitli ayrim sxemalar ma’lumotni oluvchining ochiq kaliti uchun shifrlaydi. Oluvchi bu ma’lumot shifrini mos maxfiy kalit bilan ochadi. Shifrlash va imzolash alohida amallar bo‘lib, turli kalit yoki algoritmlardan foydalanishi mumkin.

Iroha tranzaksiyasini imzolash ochiq reyestr ma’lumotlarini maxfiy qilmaydi. Foydali yuk mazmuni maxfiy qolishi kerak bo‘lsa, joylashtirish uchun tasdiqlangan maxfiylik mexanizmidan foydalaning.

## Mijoz tomonidagi kalitlar {#keys-on-the-client-side}

Har bir tranzaksiya hisob kontrollerining sozlangan siyosatini qanoatlantirishi shart. Oddiy hisob bitta imzolash kalitidan foydalanishi mumkin. Boshqaruv ostidagi hisob esa murakkabroq kontroller siyosatini qo‘llashi mumkin.

Mijoz dasturi maxfiy kalitlarni va kontrollerning boshqa maxfiy ma’lumotlarini himoya qilishi shart. Ochiq matnli mijoz konfiguratsiyasi faqat mahalliy ishlab chiqish va nazorat ostidagi sinovlar uchun yaroqli. Ishlab chiqarish muhitidagi integratsiyalar sirlar boshqaruvchisidan, kalitlarning apparat himoyasidagi omboridan, ajratilgan imzolash xizmatidan yoki auditdan o‘tgan boshqa himoyalangan imzolash muhitidan foydalanishi kerak.

Turli muhit va maqsadlar uchun alohida kalitlardan foydalaning. Bitta kalitni qayta ishlatish bu foydalanishlarni bir-biriga bog‘laydi va kalit oshkor bo‘lganda zararni oshiradi.

[Kriptografik kalitlarni yaratish](./generating-cryptographic-keys.md), [Kriptografik kalitlarni saqlash](./storing-cryptographic-keys.md) va [Operatsion xavfsizlik](./operational-security.md) bo‘limlariga qarang.
