---
translation_locale: uz
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 1a4aee64764b440d75ad711741888fc8cbc988fd8cd10cc3ba9f391642d95e99
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-title-amendment
---

# Relizga tayyorlik {#release-readiness}

Iroha ilovasi yoki tarmoq o‘zgarishini keyingi bosqichga o‘tkazishdan oldin uni tegishli xavfni ochib bera oladigan eng kichik muhitda sinab ko‘ring. Taira va ishlab chiqarish muhiti uchun to‘rt validator bilan mashq o‘tkazish hamda 24 soatlik sinov kabi belgilangan muddatli nosozlik sinovlari ixtiyoriy. [Tarmoqni joylashtirish spetsifikatsiyasining](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/network_deployment.md) belgilangan versiyasiga qarang.

Taira yoki ishlab chiqarish muhitiga joylashtirish uchun hech qanday regressiya tekshiruvi shart emas. Taira imzolangan manba kodidan foydalanish va undan yig‘ilgan artefaktlarni saqlashni talab qiladi. Joylashtirish jarayonida dastlabki tekshiruvlar, autentifikatsiya qilingan ishga tushirish, yakuniylik va tayyorlik tekshiruvlari hamon bajariladi. Mahkamlangan [Taira relizga tayyorlash shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_release.md) ga qarang.

## Ixtiyoriy mahalliy tarmoq diagnostikasi {#optional-localnet-diagnostics}

- Xuddi shu Iroha yo‘nalishi va amalda imkon boricha yaqin validatorlar soni bilan vaqtinchalik mahalliy tarmoqni ishga tushiring.
- Tranzaksiya tuzuvchilari, so‘rovlarni tahlil qilish, rad etishni qayta ishlash va konfiguratsiyani yuklash uchun birlik testlarini bajaring.
- Eng kichik muvaffaqiyatli o‘qish va yozish yo‘llarini ilova keyinchalik ishlatadigan SDK yoki CLI shaklining o‘zida sinab ko‘ring.
- Kutilayotgan tranzaksiya xeshlari, holatlari, hodisalar va holat o‘qishlarini sinov artefaktlariga yozib oling.

[Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md) va [SDK o‘quv qo‘llanmalari](/uz/guide/tutorials/) sahifalariga qarang.

## Umumiy sinov tarmog‘ida ixtiyoriy diagnostika {#optional-shared-testnet-diagnostics}

- So‘nggi nuqtalar ishlashi, komissiyalar, hisobga mablag‘ kiritish, kechikish va operatsion mashqlar uchun Taira yoki boshqa umumiy sinov tarmog‘idan foydalaning.
- Jonli sinov tarmog‘iga yozish faqat ataylab yoqilganda ishlasin. Shunda oddiy testlar tarmoq mavjudligiga bog‘liq bo‘lmaydi va sinov tarmog‘idagi mablag‘ni sarflamaydi.
- Har bir jonli sinov tranzaksiyasini yuborishdan oldin imzolovchi mablag‘ini, komissiya aktivi metama’lumotlarini, vakolatli hisob ruxsatlarini va kutilayotgan holatni tekshiring.
- Yakuniy holatni kuting, keyin hosil bo‘lgan holatni faqat o‘qiydigan so‘rov bilan tekshiring.

[SORA Nexus ustida ishlab chiqish: Taira va Minamoto](/uz/get-started/sora-nexus-dataspaces.md) bo‘limiga qarang.

## Asosiy tarmoqqa yoki ishlab chiqarish muhitiga joylashtirish {#mainnet-or-production-deployment}

- Ishlab chiqarish uchun alohida imzolovchilar, mablag‘, domenlar va konfiguratsiya yo‘llaridan foydalaning. Sinov tarmog‘i kalitlarini yoki kranga oid taxminlarni ishlab chiqarish muhitiga ko‘chirmang.
- Joylashtirishda ishlatiladigan aniq CLI, tugun binari, konfiguratsiya va imzolangan manbani mahkamlang. SDK’lar orasidagi ixtiyoriy diagnostika uchun [Moslik matritsasi](/uz/reference/compatibility-matrix.md) dan foydalaning.
- Reliz oynasidan oldin ruxsatlar, komissiya homiyligi, so‘rovlar tezligi cheklovlari, monitoring, zaxira nusxalar holati va ortga qaytarish mezonlarini ko‘rib chiqing.
- Katta ta’sirli yozuvlar uchun yozma tranzaksiya yoki migratsiya rejasini talab qiling.

## Ortga qaytarish va tiklash {#rollback-and-recovery}

- Qaysi o‘zgarishlarni kodni qayta joylashtirish bilan ortga qaytarish mumkinligini, qaysilari zanjirdagi tranzaksiyani talab qilishini va qaysilarini bevosita bekor qilib bo‘lmasligini belgilang.
- Zanjirdagi ma’lumotlarni o‘zgartirish uchun ishlab chiqarish muhitidagi birinchi yozuvdan oldin o‘zgarishni qoplaydigan tranzaksiyalar yoki migratsiya skriptlarini tayyorlang.
- Tarmoqdagi o‘zgarishlar uchun reliz davomida oldingi bajariladigan fayl, konfiguratsiya to‘plami, imzolangan genezis va ish yo‘riqnomasini qo‘l ostida saqlang.
- Tugunni yangilashdan oldin uni to‘xtating va yangi bajariladigan faylni `--check-config`, `--check-storage` va `--check-replay` bilan ishga tushiring. Bu tekshiruvlar saqlangan reyestrni o‘zgartirmaydi.
- Rad etishlar ulushi, navbat o‘sishi, kechikish yoki tugunlar holati kabi xolis ko‘rsatkichlar asosida bosqichma-bosqich chiqarishni to‘xtatish uchun qaror nuqtasini belgilang.

## Yakuniy nazorat ro‘yxati {#final-checklist}

- Konfiguratsiya aynan shu muhitga xos va unda faqat sinov uchun mo‘ljallangan sirlar yo‘q.
- Tranzaksiyani qayta yuborish idempotent yoki aniq cheklangan.
- Ilova rad etish, muddat tugashi, taym-aut va so‘nggi nuqtaning mavjud emasligi bilan bog‘liq xatolarni bir-biridan farqlay oladi.
- Monitoring o‘tkazish qobiliyati, kechikish, navbat chuqurligi, rad etishlar, ko‘rinishni almashtirishlar va tegishli biznes hodisalarini qamrab oladi.
- Operatorlarda kutiladigan nosozlik turlari uchun ish yo‘riqnomalari bor.
- Xavfsizlik tekshiruvi kalitlarni saqlash, ruxsatlar, tarmoq ochiqligi va avtomatlashtirish vakolatlarini qamrab olgan.
