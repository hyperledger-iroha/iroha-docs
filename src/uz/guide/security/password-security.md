---
translation_locale: uz
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Parol xavfsizligi {#password-security}

Parollar operator konsollari, sirlar omborlari, zaxira nusxalar va mahalliy kalit fayllarini himoya qilishi mumkin. Parol — nazorat choralaridan faqat biri. Uni kalitlarni xavfsiz saqlash, kirish nazorati va imkon bo‘lgan joyda ko‘p omilli autentifikatsiya bilan birga ishlating.

## Noyob, avtomatik yaratilgan parollardan foydalanish {#use-unique-generated-passwords}

- Har bir hisob va muhit uchun alohida parol yarating.
- Uzun tasodifiy parollarni yaratish va saqlash uchun parol menejeridan foydalaning.
- Bir nechta so‘zdan iborat parol iborasidan faqat uning so‘zlari yetarlicha katta ro‘yxatdan tasodifiy tanlangan bo‘lsa foydalaning.
- Parollarda ismlar, sanalar, manzillar, iqtiboslar, klaviatura ketma-ketliklari va qayta ishlatilgan bo‘laklarni qo‘llamang.
- Xizmat qo‘llab-quvvatlasa, inson kiritadigan parol o‘rniga xizmat yaratgan token yoki kriptografik kalitdan foydalaning.

Uzunlik va oldindan aytib bo‘lmaslik bezak uchun belgi almashtirishlardan muhimroq. Oson topiladigan so‘zga bitta belgi qo‘shish natijani xavfsiz qilmaydi.

## Parol bilan himoyalangan hisoblarni muhofaza qilish {#protect-password-based-accounts}

- Imkon bo‘lgan joyda fishingga chidamli ko‘p omilli autentifikatsiyani yoqing.
- Takroriy autentifikatsiya muvaffaqiyatsizliklari uchun tezlik cheklovlari, bloklash siyosati va ogohlantirishlarni qo‘llang.
- Parollarni faqat autentifikatsiyalangan va shifrlangan kanallar orqali yuboring.
- Parollar va tiklash kodlarini jurnallarga, buyruq satrlariga, manba kodi repozitoriylariga, konfiguratsiya fayllariga, tiketlarga va chatga kiritmang.
- Server tomonida parolni tekshirish uchun saqlanadigan qiymatlarni tuz qo‘shadigan va ko‘p xotira talab qiladigan parol xeshlash funksiyasi bilan yarating; uning parametrlari joylashtirishga mos bo‘lsin.

## Saqlash, tiklash va almashtirish {#storage-recovery-and-replacement}

- Auditdan o‘tgan, zaxira nusxalari shifrlangan va sinab ko‘rilgan parol menejeridan foydalaning.
- Tiklash kodlarini ular tiklaydigan qurilmadan alohida saqlang. Tiklash ma’lumotlari uchun himoyalangan joyda saqlanadigan oflayn qog‘oz nusxa ham mos bo‘lishi mumkin.
- Parol menejeridan eksport qilingan fayllar va zaxira nusxa tashuvchilariga kirishni cheklang.
- Parol oshkor bo‘lgani gumon qilinsa, undan ruxsatsiz qayta foydalanilgan bo‘lsa yoki siyosat bo‘yicha almashtirishni talab qiladigan hodisa yuz bersa, parolni almashtiring.
- Hisobni tiklash tartiblarini ishlab chiqarish muhitida ishga tushirishdan oldin sinab ko‘ring.

::: warning

Maxfiy kalitni ochadigan parol shu kalitning oshkor bo‘lgan nusxasini xavfsiz qila olmaydi. Maxfiy kalit oshkor bo‘lgani gumon qilinsa, joylashtirishda belgilangan kalitni almashtirish yoki bekor qilish tartibiga amal qiling.

:::

[Operatsion xavfsizlik](./operational-security.md) va [Kriptografik kalitlarni saqlash](./storing-cryptographic-keys.md) sahifalariga qarang.
