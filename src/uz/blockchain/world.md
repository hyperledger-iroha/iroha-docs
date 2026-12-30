---
translation_locale: uz
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Global holat {#world}

`World` — boshqa obyektlarni o‘z ichiga oladigan global obyekt. So‘rov o‘qiy oladigan va ko‘rsatma o‘zgartira oladigan hamma narsa uning ichida. Bu sahifada `World` nimalarni saqlashi, yakunlangan blok uni qanday o‘zgartirishi hamda tugun bloklarni qanday saqlashi va qayta ishga tushgandan keyin holatini qanday tiklashi tushuntiriladi. `World` quyidagilardan iborat:

- blok va tranzaksiya cheklovlari kabi zanjirdagi parametrlar
- ro‘yxatdan o‘tgan tugunlar va konsensus jadvali
- ro‘yxatdan o‘tgan domenlar
- ro‘yxatdan o‘tgan [hisoblar](/uz/blockchain/accounts.md) va ularning taxalluslari
- [aktiv ta’riflari, balanslar](/uz/blockchain/assets.md), [NFT](/uz/blockchain/nfts.md) va [RWA](/uz/blockchain/rwas.md)
- ro‘yxatdan o‘tgan [triggerlar](/uz/blockchain/triggers.md)
- ro‘yxatdan o‘tgan [rollar](/uz/blockchain/permissions.md#permission-groups-roles)
- ro‘yxatdan o‘tgan [ruxsat tokeni ta’riflari](/uz/blockchain/permissions.md#permission-tokens)
- barcha hisoblarning ruxsat tokenlari
- [faol bajarish muhiti ijrochisi](/uz/blockchain/permissions.md#runtime-validators).

Domenlar, tugunlar yoki rollar ro‘yxatdan o‘tkazilganda yoki ro‘yxatdan chiqarilganda, ro‘yxatdan o‘tkazish/chiqarish [ko‘rsatmasining](/uz/blockchain/instructions.md) obyekti `World` bo‘ladi.

## Global holat ko‘rinishi (WSV) {#world-state-view-wsv}

Global holat ko‘rinishi — joriy blokcheyn holatining operativ xotiradagi ifodasi. U `World`, yakunlangan bloklar xeshlari, tranzaksiya indekslari va joriy validatorlar qo‘mitasini o‘z ichiga oladi. Bloklarning to‘liq foydali yuklari o‘zgaruvchan WSV ma’lumotlari sifatida takrorlanmaydi, balki Kura omboridan beriladi.

WSV — so‘rovlar o‘qiydigan va blokni bajarish o‘zgartiradigan holat. U o‘z-o‘zidan doimiy asosiy manba emas. Doimiy tarix [Kura](#kura-storage) omborida saqlanadi; WSV Kura bloklaridan qayta tuzilishi yoki holat nusxasidan yuklanib, so‘ngra yangiroq Kura bloklarini qayta ijro etish orqali joriy holatga yetkazilishi mumkin.

### WSV nimalarni kuzatib boradi {#what-the-wsv-tracks}

WSV `World` obyektidan kengroq. Amalda u quyidagilarni o‘z ichiga oladi:

- `World`: parametrlar, tugunlar, domenlar, hisoblar, aktivlar, NFT, rollar, ruxsatlar, triggerlar, ijrochi ma’lumotlari va ma’lumotlar modelining ro‘yxatdan o‘tgan boshqa obyektlari
- yakunlangan bloklarning xeshlari va oxirgi yakunlangan balandlik
- so‘rovlar va kvitansiyalar ishlatadigan, tranzaksiyadan blokka olib boradigan indekslar
- konsensus ishlatadigan joriy va oldingi yakunlash topologiyasi
- yakunlangan bloklardan hosil qilingan, xotiradagi indekslar, masalan, ma’lumotlar mavjudligi kommitmentlari, kvitansiya kursorlari, pin niyatlari va so‘rov proyeksiyasi belgilari
- bloklarni deterministik bajarish uchun zarur kriptografiya, boshqaruv, konveyer, kontent, hisob-kitob va SORA Nexus sozlamalari kabi bajarish muhiti sozlamasining oniy tasvirlari.

So‘rovlar odatda bu tuzilmalar ustidagi faqat o‘qiydigan `StateView` ni oladi. Bu ko‘rinish — so‘rovni bajarish uchun izchil holat nusxasi; u WSV holatini bevosita o‘zgartirishga imkon bermaydi.

### WSV qanday o‘zgaradi {#how-the-wsv-changes}

WSV o‘zgarishlari yakunlanishidan oldin vaqtincha tayyorlab qo‘yiladi. Blokni bajarish blok doirasidagi holat ustqatlamini yaratadi va har bir qabul qilingan tranzaksiya o‘z ko‘rsatmalarini tranzaksiya doirasidagi ustqatlamda qo‘llaydi. Shu tranzaksiyalar chaqirgan ma’lumotlar triggerlari xuddi shu blok kontekstida bajariladi. Vaqt triggerlari blokdagi tranzaksiya natijalaridan keyin ko‘rib chiqiladi.

Konsensus blokni yakunlagach, tugun bloklarni qat’iy ravishda balandlik tartibida qo‘llaydi:

1. U yangi holatni tayyorlaydi. Odatda ovoz berishdan oldin hisoblagan natijasidan qayta foydalanadi; aks holda blokni yana bajaradi.
2. U o‘z natijasini Commit sertifikatidagi natija bilan solishtiradi.
3. U blok va uning sertifikatini Kura omboriga doimiy yozadi.
4. U tayyorlangan WSV o‘zgarishlarini bitta qadamda yakunlaydi, shuning uchun o‘quvchilar hech qachon qisman yakunlangan blokni ko‘rmaydi.

Tugunning o‘z natijasi sertifikatlangan natijadan farq qilsa, u blokni qo‘llash o‘rniga to‘xtaydi. Shunda `iroha ops sumeragi status` `apply_diverged` deb xabar beradi. Buning odatiy sabablari — buzilgan holat yoki dasturiy ta’minotning boshqa yig‘masi.

Konsensus uchun hal qiluvchi qoida shuki, tugunlar bir xil yakunlangan bloklardan bir xil WSV holatiga kelishi shart. WSV ma’lumotlarini mahalliy ravishda bevosita tahrirlash ko‘rsatmalarni chetlab o‘tadi va tekshirish yoki qayta ijro etish paytida tugunlar o‘rtasida nomuvofiqlik keltirib chiqaradi.

### Ishga tushirish va qayta ijro etish {#startup-and-replay}

Ishga tushishda Iroha avval Kura omborini tayyorlaydi va saqlangan bloklar balandligini aniqlaydi. So‘ng u holat nusxasini yuklashga urinadi. Yaroqli holat nusxasi bo‘lmasa, Iroha boshlang‘ich holatni yaratadi va yakunlangan bloklarni Kura omboridan qayta ijro etadi. Agar holat nusxasi yaroqli, lekin Kura omboridan orqada bo‘lsa, faqat yetishmayotgan balandliklar oralig‘i qayta ijro etiladi.

Qayta ijro etish har bir saqlangan blokni va uning Commit sertifikatini tekshiradi, uni bajaradi va natijani sertifikatlangan natija bilan solishtiradi. Demak, Kura — WSV holatini tiklash yo‘li, holat nusxalari esa butun zanjirni qayta ijro etishdan xalos qiladigan optimallashtirish.

Tugun imzolangan holat nusxasini standart holatda har 10 daqiqada [`snapshot.store_dir`](/uz/reference/peer-config/params.md#param-snapshot-store-dir) ga yozadi.

::: info Holat nusxalari uchun kalitli holat kommitmenti kerak

Tugun holat nusxasidan faqat boshqaruv tomonidan belgilangan bajarish muhiti yangilanishi orqali `iroha.keyed-state.radix-blake3.v1` kalitli holat kommitmentini qabul qilgan tarmoqda ishga tusha oladi. Boshqa tarmoqlarda tugun ma’lumotli holat nusxalarini e’tiborsiz qoldiradi va zanjirni genezisdan boshlab qayta ijro etadi, shuning uchun zanjir o‘sgani sari qayta ishga tushirish ko‘proq vaqt oladi.

:::

## Kura ombori {#kura-storage}

_Kura_ — Iroha bloklarining doimiy ombori. U imzolangan bloklar va tiklash metama’lumotlarini saqlaydi. U WSV holatining o‘zgaruvchan ikkinchi nusxasini saqlamaydi.

Kura ombori [`kura.store_dir`](/uz/reference/peer-config/params.md#param-kura-store-dir) ildizida joylashgan. Shu ildiz ichida global zanjir va har bir sertifikatlangan yo‘lakning o‘z fayllari bor:

| Yo‘l | Vazifasi |
| --- | --- |
| `blocks/canonical/blocks.data` | Norito kadrlariga joylangan, ketma-ket yozilgan imzolangan bloklar; har biri o‘z Commit sertifikati bilan. |
| `blocks/canonical/blocks.index` | Blok balandligini `blocks.data` ichidagi baytlarga bog‘laydigan, o‘lchami belgilangan `(start, length)` yozuvlari. |
| `blocks/canonical/blocks.hashes` | Tez qidirish va ishga tushishdagi tekshiruv uchun balandlik bo‘yicha blok xeshlari. |
| `blocks/canonical/blocks.count.norito` | Bloklar indeksining nechta yozuvidan xavfsiz foydalanish mumkinligini qayd etadigan doimiy yakunlash belgisi. |
| `blocks/canonical/da_blocks/` | Disk byudjetiga rioya qilish uchun eski blok tanalari tez-tez ishlatiladigan fayldan chiqarilganda, `blocks.data` dan tashqarida saqlanadigan blok foydali yuklari. |
| `blocks/canonical/pipeline/sidecars.norito` va `sidecars.index` | Blok balandligi bo‘yicha indekslangan konveyerni tiklash yordamchi fayllari. |
| `lanes/<instance>/` | Bitta [yo‘lak](/uz/blockchain/lanes-and-dataspaces.md) inkarnatsiyasining sertifikatlangan bloklari, har bir yo‘lak balandligi uchun bittadan fayl. |

Ikki katalog Kura ildizining ichida emas, uning yonida turadi:

| Yo‘l | Vazifasi |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | Tugun qabul qilgan, lekin hali qo‘llamagan blok tanalari. |
| `<store_dir>-sumeragi-records/` | Bu validator nimalarni imzolagani haqidagi xavfsizlik yozuvlari. Ularni zaxira nusxalarga qo‘shmang va hech qachon ko‘chirmang; [Ko‘rinishni almashtirish va tiklash](/uz/blockchain/consensus.md#view-changes-and-recovery) bo‘limiga qarang. |

Kura zanjir uchun xotirada ixcham vektor saqlaydi: har bir balandlikda blok xeshi va ixtiyoriy ravishda blok tanasi bo‘ladi. Genezis bloki keshda qoladi, genezisdan boshqa eng so‘nggi [`kura.blocks_in_memory`](/uz/reference/peer-config/params.md#param-kura-blocks-in-memory) ta blokning tanasi xotirada saqlanadi. Eskiroq blok tanalari xotiradan chiqariladi va kerak bo‘lganda Kura fayllaridan qayta yuklanadi.

Tayyorlash paytida standart `strict` rejimi har bir saqlangan blokni va uning ota blok bilan bog‘lanishini tekshiradi. `fast` rejimi faqat favqulodda holatlar uchun: tugun imzolangan holat nusxasidan cheklangan diagnostikani ishga tushiradi va konsensusda qatnashmaydi. Shundan keyin `strict` rejimiga qayting. [`kura.init_mode`](/uz/reference/peer-config/params.md#param-kura-init-mode) bo‘limiga qarang.

Kura yangi bloklarni fonda ishlaydigan yozuvchi orqali yozadi. Yozuvchi blok foydali yuklari, xeshlar va indeks yozuvlarini qo‘shadi, so‘ng sozlangan fsync siyosatiga — standart `batched` yoki `always` ga — muvofiq doimiy sanoq belgisini oldinga suradi. Disk byudjeti nazorati faol bo‘lsa, Kura eski blok tanalarini `da_blocks/` ga chiqarishi mumkin, xeshlar va indeks yozuvlari esa tekshirish va qidirish uchun mavjud bo‘lib qoladi. Standart holatda disk cheklovi yo‘q.
