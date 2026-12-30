---
translation_locale: uz
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: fb3f80c6b9e1cbc036cfa5b8603e697f9af2c911a98b46583e163de7a7640c91
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-source-title-amendment+reviewed-delta
---
# Chiqarishga tayyorgarlik {#release-readiness}

Iroha ilovasi yoki tarmoq o‘zgarishini keyingi bosqichga o‘tkazishdan oldin uni tegishli xavfni ochib bera oladigan eng kichik muhitda sinab ko‘ring. Taira va ishlab chiqarish muhiti uchun to‘rt validator bilan mashq o‘tkazish hamda 24 soatlik sinov kabi belgilangan muddatli nosozlik sinovlari ixtiyoriy. [Tarmoqni joylashtirish spetsifikatsiyasining](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/network_deployment.md) belgilangan versiyasiga qarang.

Taira yoki ishlab chiqarish muhitiga joylashtirish uchun hech qanday regressiya tekshiruvi shart emas. Taira imzolangan manba kodidan foydalanish va undan yig‘ilgan artefaktlarni saqlashni talab qiladi. Joylashtirish jarayonida dastlabki tekshiruvlar, autentifikatsiya qilingan ishga tushirish, yakuniylik va tayyorlik tekshiruvlari hamon bajariladi. Mahkamlangan [Taira relizga tayyorlash shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md) ga qarang.

## Ixtiyoriy mahalliy tarmoq diagnostikasi {#optional-localnet-diagnostics}

- Vaqtinchalik mahalliy tarmoqni ayni Iroha yo‘nalishi va amalda imkon qadar yaqin tasdiqlovchilar soni bilan ishga tushiring.
- Tranzaksiya tuzuvchilari, so'rovni tahlil qilish, rad etishni boshqarish va konfiguratsiyani yuklash uchun birlik testlarini ishga tushiring.
- Keyinchalik ilova foydalanadigan bir xil SDK yoki CLI shakl orqali eng kichik muvaffaqiyatli o‘qish va yozish yo‘llarini mashq qiling.
- Kutilayotgan tranzaksiya kriptografik xeshlarini, holatlarini, voqealarni va holat o‘qishlarini test artefaktlarida saqlang.

Buni [Ishga tushurish Iroha 3](/uz/get-started/launch-iroha.md) va [SDK Darsliklar](/uz/guide/tutorials/) ko‘ring.

## Umumiy sinov tarmog‘ida ixtiyoriy diagnostika {#optional-shared-testnet-diagnostics}

- Ulanish nuqtasining ishlashi, to‘lovlar, hisobni mablag‘ bilan ta’minlash, kechikish va amaliy mashqlar uchun Taira yoki boshqa umumiy test tarmog‘idan foydalaning.
- Jonli testnet yozuvlarini ixtiyoriy qilganda, odatiy test ishlari tarmoq mavjudligiga bog‘liq bo‘lmaydi yoki testnet mablag‘larini sarflamaydi.
- Har bir jonli test tranzaksiyasini yuborishdan oldin imzolovchi mablag‘ini, to‘lov aktivining metadata ma’lumotlarini, ruxsat beruvchi asosiy huquqlarni va kutilayotgan holatni tekshiring.
- Terminal holatni kuting, so‘ng natijaviy holatni faqat o‘qish uchun so‘rov bilan tekshiring.

[SORA Nexus ustida ishlab chiqish: Taira va Minamoto](/uz/get-started/sora-nexus-dataspaces.md) bo‘limiga qarang.

## Asosiy tarmoqqa yoki ishlab chiqarish muhitiga joylashtirish {#mainnet-or-production-deployment}

- Ishlab chiqarish uchun alohida imzolovchilar, mablag‘lar, domenlar va konfiguratsiya yo‘llaridan foydalaning. Sinov tarmog‘i kalitlari yoki kran haqidagi taxminlarni ishlab chiqarishga ko‘chirmang.
- Joylashtirishda ishlatiladigan aniq CLI, tugun binari, konfiguratsiya va imzolangan manbani mahkamlang. SDK’lar orasidagi ixtiyoriy diagnostika uchun [Moslik matritsasi](/uz/reference/compatibility-matrix.md) dan foydalaning.
- Chiqarish oynasidan oldin ruxsatlarni, to‘lov homiyligini, stavka cheklovlarini, monitoringni, zaxira holatini va qaytarish mezonlarini ko‘rib chiqing.
- Yuqori ta’sirga ega yozuvlar uchun yozma tranzaksiya yoki migratsiya rejasini talab qiling.

## Qaytarish va Tiklash {#rollback-and-recovery}

- Kod joylashtirish orqali qaysi o‘zgarishlarni bekor qilish mumkinligini, qaysi o‘zgarishlar zanjirda tranzaksiya talab qilishini va qaysi o‘zgarishlarni to‘g‘ridan-to‘g‘ri bekor qilib bo‘lmasligini aniqlang.
- Zanjir ustidagi ma'lumot o'zgarishlari uchun birinchi ishlab chiqarish yozuvidan oldin kompensatsion tranzaksiyalar yoki ko'chirish skriptlarini tayyorlang.
- Tarmoq o'zgarishlari uchun, chiqarilish vaqtida avvalgi ikkilik fayl, konfiguratsiya paketi, imzolanmış blokcheyn genesis va operatsion ishlash qo'llanmasini mavjud holda saqlang.
- Radd etish darajasi, navbat o‘sishi, kechikish yoki tarmoq hamkorining sog‘lig‘i kabi obyektiv signallarga asoslanib rolloutni to‘xtatish uchun qaror nuqtasini belgilang.

## Yakuni ro‘yxat {#final-checklist}

- Konfiguratsiya muhitga xos va faqat test uchun mo‘ljallangan maxfiy ma’lumotlarni o‘z ichiga olmaydi.
- Tranzaksiya takrorlash xulq-atvori idempotent yoki aniq chegaralangan.
- Ilova rad etish, amal qilish muddati tugashi, kutish vaqti chegarasidan oshish va ulanish nuqtasining mavjud emasligi xatolarini farqlay oladi.
- Monitoring oqim tezligi, kechikish, navbat chuqurligi, rad etishlar, ko‘rinish o‘zgarishlari va tegishli biznes voqealarini o‘z ichiga oladi.
- Operatorlar kutilgan nosozlik holatlari uchun ish qo'llanmalarga ega.
- Xavfsizlik tekshiruvi asosiy saqlash, ruxsatlar, tarmoqga ochiqlik va avtomatlashtirish ruxsat tamoyilini qamrab oldi.
