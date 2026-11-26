---
translation_locale: uz
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: c37bdf6be5ebb3d1e1babf6bf985cf4737dcc40f064fda708be485c33a5ea66a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-source-title-amendment+reviewed-delta
---
# Chiqarishga tayyorgarlik {#release-readiness}

Iroha ilovasi yoki tarmoq o‘zgarishini keyingi bosqichga o‘tkazishdan oldin uni tegishli xavfni ochib bera oladigan eng kichik muhitda sinab ko‘ring. Mahalliy tarmoq, regressiya, umumiy sinov tarmog‘i, mashq va uzoq muddatli sinovlar diagnostikadir, joylashtirish uchun majburiy shartlar emas: Iroha tarmog‘ini reliz qilish to‘liq regressiya sinovini, to‘rt validatorli mashqni yoki 24 soatlik sinov kabi belgilangan muddatli nosozlik sinovini talab qilmaydi. Imzolangan manbadan joylashtiring va uning artefaktlarini saqlashni ta’minlang; joylashtirish ish jarayoni baribir o‘zining dastlabki tekshiruvi, autentifikatsiya qilingan ishga tushirish, yakuniylik va tayyorlik tekshiruvlarini bajaradi. Mahkamlangan [Taira relizga tayyorlash shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md) ga qarang.

## Ixtiyoriy mahalliy tarmoq diagnostikasi {#localnet-gate}

- Vaqtinchalik mahalliy tarmoqni ayni Iroha yo‘nalishi va amalda imkon qadar yaqin tasdiqlovchilar soni bilan ishga tushiring.
- Tranzaksiya tuzuvchilari, so'rovni tahlil qilish, rad etishni boshqarish va konfiguratsiyani yuklash uchun birlik testlarini ishga tushiring.
- Keyinchalik ilova foydalanadigan bir xil SDK yoki CLI shakl orqali eng kichik muvaffaqiyatli o‘qish va yozish yo‘llarini mashq qiling.
- Kutilayotgan tranzaksiya kriptografik xeshlarini, holatlarini, voqealarni va holat o‘qishlarini test artefaktlarida saqlang.

Buni [Ishga tushurish Iroha 3](/uz/get-started/launch-iroha.md) va [SDK Darsliklar](/uz/guide/tutorials/) ko‘ring.

## Umumiy sinov tarmog‘ida ixtiyoriy diagnostika {#shared-testnet-gate}

- Ulanish nuqtasining ishlashi, to‘lovlar, hisobni mablag‘ bilan ta’minlash, kechikish va amaliy mashqlar uchun Taira yoki boshqa umumiy test tarmog‘idan foydalaning.
- Jonli testnet yozuvlarini ixtiyoriy qilganda, odatiy test ishlari tarmoq mavjudligiga bog‘liq bo‘lmaydi yoki testnet mablag‘larini sarflamaydi.
- Har bir jonli test tranzaksiyasini yuborishdan oldin imzolovchi mablag‘ini, to‘lov aktivining metadata ma’lumotlarini, ruxsat beruvchi asosiy huquqlarni va kutilayotgan holatni tekshiring.
- Terminal holatni kuting, so‘ng natijaviy holatni faqat o‘qish uchun so‘rov bilan tekshiring.

[SORA Nexus ustida ishlab chiqish: Taira va Minamoto](/uz/get-started/sora-nexus-dataspaces.md) bo‘limiga qarang.

## Asosiy tarmoqqa yoki ishlab chiqarish muhitiga joylashtirish {#mainnet-or-production-gate}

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
