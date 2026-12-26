---
translation_locale: uz
translation_source: /guide/best-practices/operations.md
translation_source_hash: 402b533e2c30c3c61f84e919b46c58996ece04d54a6c93b961af43be23fa485a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ekspluatatsiya {#operations}

Operatsion tayyorlik tarmoqni validator xostlariga shoshilinch va rejasiz kirishga tayanmasdan kuzatish, o‘zgartirish, zaxiralash va tiklash mumkinligini anglatadi.

## Kuzatuvchanlik {#observability}

- Telemetriya profilini ongli ravishda tanlang. Standart `operator` profili `/status` ma’lumotini, shuningdek, operator kaliti bilan imzolangan so‘rovlar uchun Sumeragi holati marshrutlarini taqdim etadi. `/metrics` kerak bo‘lsa, `extended` profilidan, ishlab chiquvchi marshrutlari ham kerak bo‘lgan sinovlarda esa `full` profilidan foydalaning.
- Boshqaruv panelida qabul qilingan va rad etilgan tranzaksiyalar tezligi, yakunlash kechikishi, navbat chuqurligi, navbatning to‘lib qolishi, ko‘rinishni almashtirishlar, tashlab yuborilgan konsensus xabarlari va ombor to‘lishini ko‘rsating.
- Holat nusxalari, metrikalar o‘lchovlari, jurnallar va joylashtirish konfiguratsiyasini hodisa yoki unumdorlik sinovi artefaktlarining bitta to‘plamida saqlang.
- Navbatning uzluksiz o‘sishi, rad etishlarning kutilmagan ko‘payishi, blok balandligining to‘xtab qolishi, ko‘rinishning tez-tez almashishi va tugunlar holatidagi o‘zgarishlar haqida ogohlantirish yuboring.

[Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md) sahifasiga qarang.

## Amaliy yo‘riqnomalar {#runbooks}

- Tugunni qayta ishga tushirish, Torii ishining yomonlashuvi, kalitning oshkor bo‘lishi, ruxsatlardagi xatolar, komissiya homiysi mablag‘ining tugashi, tiqilib qolgan navbatlar va tarmoq bo‘linishi belgilari uchun ish yo‘riqnomalarini yozing.
- Yozish amallaridan oldin, ayniqsa tugunni ro‘yxatdan o‘tkazish, ruxsat berish va parametrlarni o‘zgartirishda, faqat o‘qiydigan aniq tekshiruvlarni kiriting.
- Favqulodda aloqa ma’lumotlari va muammoni yuqoriga uzatish qoidalarida maxfiy operatsion ma’lumotlar bo‘lsa, ularni hujjatlar repozitoriysidan tashqarida saqlang.
- Ish yo‘riqnomalarini har bir hodisa, mashq yoki yirik yangilashdan keyin qayta ko‘rib chiqing.

[Operatsion xavfsizlik](/uz/guide/security/operational-security.md) sahifasiga qarang.

## Zaxira nusxalar va tiklash {#backups-and-recovery}

- Tugun omborining zaxira nusxasini joylashtirish talab qiladigan tiklash nuqtasiga muvofiq oling. Nusxa izchil bo‘lishi uchun avval tugunni to‘xtating.
- `<data_dir>/state/kura-sumeragi-records` katalogini har qanday zaxira nusxa va disk obrazidan chiqarib tashlang. Bular validatorning imzolash xavfsizligi yozuvlari bo‘lib, eski nusxa uni ikki marta ovoz berishdan himoya qila olmaydi.
- Tiklashni ishlab chiqarishga tegishli bo‘lmagan xostlarda tekshiring. Tugun to‘xtatilgan holatda bloklar o‘qilishini tasdiqlash uchun `iroha3d --config <file> --check-storage` buyrug‘ini, ularni qayta bajarib, natijalarni sertifikatlangan natijalar bilan solishtirish uchun esa `--check-replay` parametrini ishlating.
- Validator ma’lumotlarini tiklagan yoki nusxalagandan keyin uni bir marta `--sumeragi-storage-restored` bilan ishga tushiring. Bir vaqtda ko‘pi bilan `f` ta validatorni tiklang.
- Imzolangan genezis, reliz metama’lumotlari, tugun konfiguratsiyasi va kalitlarni saqlash yozuvlarini validator xosti ishlamay qolganda ham tiklab bo‘ladigan qilib saqlang.
- Tiklash tartibi boshqa tugunlardan sinxronlashi, zaxira nusxadan tiklashi yoki ishdan chiqqan tugunni yangi identifikatorli tugun bilan almashtirishini hujjatlashtiring.
- Tiklash tartiblarini hech qachon birinchi marta ishlab chiqarish muhitidagi hodisa paytida sinab ko‘rmang.

## O‘zgarishlarni boshqarish {#change-management}

- Zanjirdagi konfiguratsiya o‘zgarishlarini ko‘rib chiqish, oldindan o‘qib tekshirish, avtorizatsiya va o‘zgarishdan keyingi tekshiruvni talab qiladigan tranzaksiyalar deb hisoblang.
- Tugun sozlamalarini o‘zgartirish uchun uning faylini tahrirlang, `--check-config` bilan tekshiring va tugunni qayta ishga tushiring. Ularni o‘zgartiradigan masofaviy interfeys yo‘q.
- Validatorlarni bittadan qayta ishga tushiring va keyingisiga o‘tishdan oldin joriysi tarmoqqa yetib olishini kuting.
- Tugunlarning bajariladigan faylini moslik rejasi va ortga qaytarish to‘g‘risida qaror qabul qilinadigan nuqta bilan bosqichma-bosqich yangilang.
- Migratsiya rejasi talab qilmasa, tugunlar topologiyasi, konsensus sozlamalari va ilova yuklamasini bitta texnik xizmat oralig‘ida birga o‘zgartirmang.
- Operatsion o‘zgarishlarning tranzaksiya xeshlari va blok balandliklarini qayd eting.

[To‘xtatmasdan almashtirish](/uz/guide/advanced/hot-reload.md) va [Moslik jadvali](/uz/reference/compatibility-matrix.md) sahifalariga qarang.

## Sig‘imni qayta ko‘rib chiqish {#capacity-reviews}

- Validatorlar soni, apparat, tarmoqdagi joylashuv, ish yuki tarkibi yoki konsensus parametrlari o‘zgarganda yuklama tekshiruvlarini qayta o‘tkazing.
- O‘tkazish qobiliyatining eng qulay sharoitdagi qisqa o‘lchoviga tayanmang; qizish davrini, barqaror holatni va kutilayotgan eng yuqori yukni o‘lchang.
- Qabul qilingan tranzaksiyalar tezligini yakunlangan tranzaksiyalar tezligi va navbat chuqurligi bilan solishtiring. Yuborilgan TPS yakunlangan TPS qiymatidan oshsa va navbatlar o‘ssa, tarmoq barqaror ishlay oladigan chegaradan o‘tib ketgan bo‘ladi.
