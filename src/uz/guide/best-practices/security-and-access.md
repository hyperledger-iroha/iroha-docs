---
translation_locale: uz
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Xavfsizlik va kirish huquqi {#security-and-access}

Iroha-da xavfsizlik amaliyoti tor vakolatlar, kalitlarni nazorat ostida saqlash, tarmoq ochiqligini aniq belgilash va audit qilsa bo‘ladigan o‘zgarishlarga asoslanishi kerak.

## Kalitlarni saqlash {#key-custody}

- Ishlab chiqarish kalitlarini ishlab chiqarish darajasidagi entropiya bilan yarating va maxfiy kalitlarni repozitoriylar, vazifalarni kuzatish tizimlari, promptlar, chat jurnallari va CI chiqishidan tashqarida saqlang.
- Mijozlar, tugunlar, genezisni imzolash, validatorlar, komissiya homiylari va texnik hisoblar uchun alohida kalitlardan foydalaning.
- Kalitlarni yozma tartib bo‘yicha almashtiring va tiklashni haqiqiy hodisadan oldin mashq qiling.
- Joylashtirish xavfi buni oqlasa, yuqori qiymatli imzolash kalitlari uchun apparat yoki operatsion tizim himoyasidagi ombordan foydalaning.

[Kriptografik kalitlarni yaratish](/uz/guide/security/generating-cryptographic-keys.md) va [Kriptografik kalitlarni saqlash](/uz/guide/security/storing-cryptographic-keys.md) bo‘limlariga qarang.

## Ruxsatlar {#permissions}

- Ish jarayoniga yetadigan eng kichik ruxsat tokeni yoki rolni bering.
- Xizmatlar, triggerlar, agentlar va avtomatlashtirish uchun alohida texnik hisoblarni afzal ko‘ring. Uzoq vaqt ishlaydigan avtomatlashtirishni operatorning shaxsiy hisobi orqali yuritmang.
- `CanManagePeers`, `CanManageRoles` va `CanUpgradeExecutor` ruxsatlari kimda bo‘lishini genezisda hal qiling. Standart ijrochi ularni keyinroq berishga hech kimga yo‘l qo‘ymaydi.
- Ishlab chiqarishga ishga tushirishdan oldin tarmoq tengdoshini boshqarish, metama'lumotlarni o'zgartirish, chiqarish, yo'q qilish, trigger ro'yxatdan o'tkazish, bajaruvchi o'zgarishlari va SORA Nexus boshqaruv huquqlarini ko'rib chiqing.
- Vaqtinchalik ruxsatlarni ular kerak bo‘lgan texnik xizmat oynasi yoki migratsiya tugagandan keyin bekor qiling.

[Ruxsatlar](/uz/blockchain/permissions.md) va [Ruxsat tokenlari](/uz/reference/permissions.md) sahifalariga qarang.

## Tarmoqdagi ochiqlik {#network-exposure}

- Tugunlararo, Torii, telemetriya va operator marshrutlarini muhitga qarab cheklang. O‘qish ommaga ochiq bo‘lishi yozish yoki operator marshrutlariga kirish ham ochiq ekanini anglatmaydi.
- Joylashtirishga mos joylarda VPN, xavfsizlik devorlari, teskari proksilar, TLS ulanishini tashqi chegarada yakunlash va so‘rovlar tezligi cheklovlaridan foydalaning.
- Oddiy autentifikatsiya ma’lumotlari, proksi tokenlari va uzatilgan sarlavhalarni repozitoriyga kiritiladigan konfiguratsiyaga qo‘shmang.
- Ruxsatsiz mijozlar cheklangan marshrutlarga yetib bora olmasligini sinab ko‘ring.

[Virtual xususiy tarmoqlar](/uz/guide/security/vpn.md) va [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md) sahifalariga qarang.

## Firibgarlik va suiiste’mol monitoringi {#fraud-and-abuse-monitoring}

- Aktivlarning kutilmagan ko‘chishi, ruxsat berilishi, triggerlar va tugunlardagi o‘zgarishlar hamda takroran rad etilgan tranzaksiyalarni aniqlash uchun reyestr hodisalari va operatsion ko‘rsatkichlarni monitoring qiling.
- Dalillarni tranzaksiya xeshlari, blok balandliklari, hodisa yozuvlari, jurnallar va holat nusxalari bilan birga saqlang.
- Ogohlantirishlarni ta’sirlangan aktivlar yoki ish jarayonlari uchun javobgar bo‘lgan xavfsizlik, ekspluatatsiya va biznes mas’ullariga yo‘naltiring.

[Firibgarlik monitoringi](/uz/guide/security/fraud-monitoring.md) sahifasiga qarang.

## Agentlar va avtomatlashtirish uchun himoya qoidalari {#agent-and-automation-guardrails}

- Avtomatlashtirishni faqat o‘qish ruxsatlari bilan boshlang va yozish vakolatini faqat ish jarayoni ko‘rib chiqilgandan keyin qo‘shing.
- Avtomatlashtirish ishlab chiqarish muhitiga ataylab joylashtirilgan xizmat bo‘lmasa, jonli tarmoqdagi o‘zgarishlar uchun insonning aniq tasdig‘ini talab qiling.
- Maxfiy kalitlarni agent promptlarida oshkor qilmang. Sirlarni muhit o‘zgaruvchilari, tizim kalitlar ombori, apparat imzolovchilari yoki Git e’tiborsiz qoldiradigan konfiguratsiya fayllaridan yuklaydigan mahalliy koddan foydalaning.
- Avtomatlashtirish qarorlarini auditga yordam beradigan, lekin sirlarni oshkor qilmaydigan tarzda jurnalga yozing.
