---
translation_locale: uz
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Relizga tayyorlik {#release-readiness}

Iroha ilovasi yoki tarmoqdagi o‘zgarishni keyingi bosqichga o‘tkazishdan oldin uning ishlashini tegishli xavfni ko‘rsata oladigan eng kichik muhitda isbotlang. Keyin umumiy sinov tarmog‘i va ishlab chiqarish bosqichlaridan shoshilmasdan o‘ting.

## Mahalliy tarmoq bosqichi {#localnet-gate}

- Xuddi shu Iroha yo‘nalishi va amalda imkon boricha yaqin validatorlar soni bilan vaqtinchalik mahalliy tarmoqni ishga tushiring.
- Tranzaksiya tuzuvchilari, so‘rovlarni tahlil qilish, rad etishni qayta ishlash va konfiguratsiyani yuklash uchun birlik testlarini bajaring.
- Eng kichik muvaffaqiyatli o‘qish va yozish yo‘llarini ilova keyinchalik ishlatadigan SDK yoki CLI shaklining o‘zida sinab ko‘ring.
- Kutilayotgan tranzaksiya xeshlari, holatlari, hodisalar va holat o‘qishlarini sinov artefaktlariga yozib oling.

[Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md) va [SDK o‘quv qo‘llanmalari](/uz/guide/tutorials/) sahifalariga qarang.

## Umumiy sinov tarmog‘i bosqichi {#shared-testnet-gate}

- So‘nggi nuqtalar ishlashi, komissiyalar, hisobga mablag‘ kiritish, kechikish va operatsion mashqlar uchun Taira yoki boshqa umumiy sinov tarmog‘idan foydalaning.
- Jonli sinov tarmog‘iga yozish faqat ataylab yoqilganda ishlasin. Shunda oddiy testlar tarmoq mavjudligiga bog‘liq bo‘lmaydi va sinov tarmog‘idagi mablag‘ni sarflamaydi.
- Har bir jonli sinov tranzaksiyasini yuborishdan oldin imzolovchi mablag‘ini, komissiya aktivi metama’lumotlarini, vakolatli hisob ruxsatlarini va kutilayotgan holatni tekshiring.
- Yakuniy holatni kuting, keyin hosil bo‘lgan holatni faqat o‘qiydigan so‘rov bilan tekshiring.

[SORA 3 asosida ishlab chiqish: Taira va Minamoto](/uz/get-started/sora-nexus-dataspaces.md) sahifasiga qarang.

## Asosiy tarmoq yoki ishlab chiqarish bosqichi {#mainnet-or-production-gate}

- Ishlab chiqarish uchun alohida imzolovchilar, mablag‘, domenlar va konfiguratsiya yo‘llaridan foydalaning. Sinov tarmog‘i kalitlarini yoki kranga oid taxminlarni ishlab chiqarish muhitiga ko‘chirmang.
- Zarur SDK o‘rtasidagi ssenariylarni [Moslik matritsasi](/uz/reference/compatibility-matrix.md) yordamida tasdiqlang. Joylashtirishda ishlatiladigan aniq CLI, tugun ikkilik fayli, konfiguratsiya va tarmoq relizini alohida mahkamlang va sinang.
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
