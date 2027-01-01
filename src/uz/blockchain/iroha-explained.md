---
translation_locale: uz
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha haqida tushuncha {#iroha-explained}

Iroha 3 — Hyperledger Iroha platformasining birinchi relizi. Bitta yadro mustaqil joylashtirilgan tarmoqlarni ham, ma’lumotlar makonlari va ko‘p yo‘lakli marshrutlash uchun SORA Nexus bajarish modelini ham qo‘llab-quvvatlaydi.

Iroha hisoblar, aktivlar va boshqa obyektlarning umumiy reyestrini yuritadi. Mijozlar uni imzolangan tranzaksiyalar bilan o‘zgartiradi, validatorlar guruhi esa har bir o‘zgarish bo‘yicha kelishadi. Bu sahifa asosiy qismlarni nomlaydi, tranzaksiyaning ular orqali yo‘lini kuzatadi va reyestr ma’lumotlar makonlariga qanday bo‘linishini ko‘rsatadi.

## Asosiy tarkibiy qismlar {#core-building-blocks}

- **`iroha3d`** tugunlarni ishga tushiradi
- **Torii** — mijoz va operatorlar uchun shlyuz
- **Sumeragi** konsensusni ta’minlaydi
- **Norito** — [kanonik ikkilik format](/uz/reference/norito.md)
- **IVM** ko‘chma aqlli shartnomalar va baytkodni bajaradi
- **Kotodama** yuqori darajadagi `.ko` shartnomalarini IVM uchun `.to` baytkodiga kompilyatsiya qiladi
- **Kagami** kalitlar, genezis, profillar va mahalliy tarmoqlarni tayyorlaydi
- **SORA Nexus xizmat qatlamlari** ilovalarni joylashtirish, maxfiylikni saqlaydigan uzatish, ma’lumotlarni saqlash va nomlash uchun Soracloud, Inrou, SoraNet, SoraFS va SoraDNS xizmatlarini qo‘shadi

## Bajarish modeli {#execution-model}

Global holatdagi har bir o‘zgarish tranzaksiyalar orqali yuz beradi. Tranzaksiyalar ko‘rsatmalar, shartnoma chaqiruvlari yoki IVM baytkodini tashiydi, Torii esa mijozlar ularni yuboradigan yoki ularning natijalarini kuzatadigan asosiy yo‘ldir.

<FlowScene name="transaction">

1. Mijoz tranzaksiyani imzolaydi va uni istalgan tugundagi Torii xizmatiga yuboradi.
2. Tugun uni tekshiradi, o‘z navbatiga qo‘yadi va boshqa tugunlarga tarqatadi.
3. Joriy Sumeragi yetakchisi uni blokka qo‘shadi va blokni boshqa validatorlarga yuboradi. Ularning har biri blokni bajaradi va o‘zi hisoblagan natija uchun ovoz beradi.
4. Kvorum kelishganda blok yakuniy bo‘ladi. Har bir tugun uni Kura omborida saqlaydi va o‘z global holatini yangilaydi.
5. Mijoz natijani tranzaksiya holatidan yoki hodisadan bilib oladi.

</FlowScene>

Tranzaksiya yo to‘liq qo‘llanadi, yo umuman qo‘llanmaydi. Bitta ko‘rsatma muvaffaqiyatsiz tugasa, tranzaksiya rad etiladi va uning hech bir ko‘rsatmasi kuchga kirmaydi.

- Ma’lumotlar makonlari bitta reyestr modeli ichida nomlar, balanslar va siyosatni ajratadi
- Yo‘laklar global zanjir tranzaksiyalarni bajarishidan oldin ularni parallel ravishda sertifikatlaydi
- Marshrutlash tranzaksiya qaysi yo‘lak va ma’lumotlar makonida qayta ishlanishini hal qiladi

## Ko‘p ma’lumotlar makonli arxitektura {#multi-dataspace-architecture}

Ma’lumotlar makoni — o‘z nomlari, balanslari, ruxsatlari va siyosatiga ega SORA Nexus muhiti. Ko‘pchilik ma’lumotlar makonlari global zanjir ichida joylashgan: ular bitta `World` dan birga foydalanadi va ularning tranzaksiyalarini global zanjirning barcha validatorlari bajaradi. Ma’lumotlar makoni o‘zining imzolangan genezisi, validatorlari va global holati bilan mahalliy yakuniylikka ham ega bo‘lishi mumkin. U baribir SORA Nexus tarmog‘iga ulangan: uning genezisi global zanjirni ota zanjir sifatida ko‘rsatadi. [Yo‘laklar va ma’lumotlar makonlari](/uz/blockchain/lanes-and-dataspaces.md) sahifasida ikkalasi solishtirilgan.

Bajarish vaqtida ma’lumotlar makoni raqamli `DataSpaceId` va katalog metadatasi bilan ifodalanadi. `DataSpaceId::UNIVERSAL` uchun `0` ajratilgan; standart katalogda `universal` ma’lumotlar makoni bor. Har bir sozlangan ma’lumotlar makonida quyidagilar mavjud:

- noyob raqamli identifikator
- `universal` kabi noyob taxallus yoki ochiq ro‘yxatdan o‘tkazilgan institutsional nom
- operator interfeyslari uchun ixtiyoriy tavsif
- ma’lumotlar makoni va uzatish qo‘mitalarining hajmini aniqlash uchun ishlatiladigan, nolga teng bo‘lmagan `fault_tolerance` qiymati

`DataSpaceCatalog` ma’lumotlar makonlarini, `LaneCatalog` esa yo‘laklarni belgilaydi. Har bir yo‘lak `dataspace_id` orqali aniq bitta ma’lumotlar makoniga havola qiladi; ma’lumotlar makoni bir nechta yo‘lakni o‘z ichiga olishi mumkin. `DataSpaceId` va `LaneId` alohida identifikatorlardir, yo‘lak taxallusi yana bir ma’lumotlar makonini yaratmaydi.

Tugun konfiguratsiyasida yo‘laklar katalogi ham bor. Yo‘lak yozuvida `LaneId`, u xizmat qiladigan `DataSpaceId`, taxallus, ko‘rinuvchanlik (`public` yoki `restricted`), saqlash profili (`full_replica`, `commitment_only` yoki `split_replica`), isbot sxemasi hamda ixtiyoriy boshqaruv, hisob-kitob va rejalashtiruvchi metama’lumotlari bo‘ladi. Katalog yozuvi ishlarning bir sinfi uchun siyosatni belgilaydi. U alohida sertifikatlovchi yo‘lakni ishga tushirmaydi: buning uchun zanjirdagi `sumeragi_lane_policy` parametri kerak.

Marshrutlash yo‘li quyidagicha:

1. Konfiguratsiya tekshirilgan `DataSpaceCatalog`, `LaneCatalog` va `LaneRoutingPolicy` obyektlarini tuzadi.
2. Tranzaksiyalar navbati faol yo‘lak marshrutizatoridan yo‘lak identifikatori va ma’lumotlar makoni identifikatorini o‘z ichiga olgan `RoutingDecision` ni so‘raydi.
3. Global bajarish uchun boshqaruv qatlamining to‘liq to‘plamlari va ma’lumotlar makonlari orasidagi koordinatorlar yo‘lak `0`dan foydalanadi. Aniq universal bo‘lmagan ko‘rsatma yoki kontrakt manzili maqsadlari hisob yoki ko‘rsatma yorlig‘i qoidalaridan oldin mos ma’lumotlar makoni va qo‘mitasi bor qabul qilingan belgilangan yo‘lakni tanlaydi. Boshqa ish commit qilingan aniq qoidalar va standart shardingga amal qiladi; aniq universal maqsadlar universal yo‘laklarda qoladi.
4. Aniqlangan marshrut ikkala katalog bo‘yicha tekshiriladi. Noma’lum yo‘laklar, noma’lum ma’lumotlar makonlari hamda yo‘lak va ma’lumotlar makonining bir-biriga mos kelmasligi deterministik marshrutlash xatolaridir. Ikki xil ma’lumotlar makoniga taalluqli tranzaksiya navbatga kirishidan oldin rad etiladi. Buning uchun [ma’lumotlar makonlari o‘rtasidagi atomik protokoldan](/uz/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces) foydalaning.
5. Telemetriya bu taqsimotni yo‘lak va ma’lumotlar makonining faolligi hamda to‘planib qolgan navbati ko‘rinishida kuzatish imkonini beradi.

Obyekt identifikatorlari shuning uchun ham muhim. Domenlar o‘z identifikatorida ma’lumotlar makoni taxallusini o‘z ichiga oladi, masalan `payments.universal`, shuning uchun domenga tegishli yozish amallarini marshrutlash mumkin. Hisoblar esa kanonik va domensiz bo‘lib qoladi, shu sababli bitta hisobni uning `AccountId` qiymatini o‘zgartirmasdan turli ilova doiralariga bog‘lash mumkin. Aktiv ta’rifining egalik qiluvchi domeni yoki asosiy ma’lumotlar makoni bo‘lishi mumkin; bu aktiv amallariga to‘g‘ri ma’lumotlar makoni marshrutini meros qilib olish imkonini beradi.

Standart holatda tugun `universal` ichida bitta yo‘lakdan foydalanadi. `iroha3d --sora` tanlaydigan, dastur bilan birga keladigan SORA profili o‘sha ma’lumotlar makonida (`DataSpaceId::UNIVERSAL == 0`) uchta yo‘lakni belgilaydi:

| Yo‘lak | ID | Yo‘lak ko‘rinuvchanligi | Ish yuki |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Oddiy reyestr trafigi va standart marshrutlash. |
| `governance` | 1 | `public` | Boshqaruv ko‘rsatmalari. |
| `zk` | 2 | `public` | Nol bilimli isbot ilovalari va shartnomalarni joylashtirish. |

`DataSpaceId::UNIVERSAL == 0` — ajratilgan asosiy qiymat. Yuqoridagi `governance` va `zk` nomlari alohida ma’lumotlar makonlari emas, yo‘laklarni bildiradi. Turli institutsional chegaralar uchun aniq ma’lumotlar makoni yozuvlari kerak; o‘z tranzaksiyalarini bajaradigan ma’lumotlar makoniga qo‘shimcha ravishda SORA Nexus tarmog‘iga ulangan o‘z imzolangan ildizi zarur.

Bitta ma’lumotlar makonining barcha yo‘laklari bir xil ko‘rinuvchanlikka ega, `universal` esa doim ochiq. `restricted` ma’lumotlar makoniga tegishli tranzaksiyalar faqat ularni olishga ruxsati bor tugunlarga tarqatiladi. Ko‘rinuvchanlikning o‘zi ma’lumotlarni maxfiy qilmaydi.

Bu munosabatlar belgilangan [profil konstruktorlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs), [yo‘lak amalga oshirilishi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs) va [mustaqil ildiz shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) bilan belgilanadi.

Sumeragi har doim ma’lumotlar mavjudligi mexanizmidan foydalanadi. Bu Iroha 3 konsensus protokolining bir qismi bo‘lib, uni joylashtirish profili orqali o‘chirib bo‘lmaydi.

Bajarish muhitining ishlash tartibi konfiguratsiya fayllari va zanjirdagi parametrlardan olinadi. Muhit o‘zgaruvchilari ishlab chiqarish muhitida funksiyalarni yoqib-o‘chirish vositasi emas.

## Keyin o‘qing {#read-next}

- [Konsensus](/uz/blockchain/consensus.md)
- [Yo‘laklar va ma’lumotlar makonlari](/uz/blockchain/lanes-and-dataspaces.md)
- [SORA Nexus xizmatlari](/uz/blockchain/sora-nexus-services.md)
- [Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md)
- [Global holat, WSV va Kura ombori](/uz/blockchain/world.md)
- [Genezis ma’lumotnomasi](/uz/reference/genesis.md)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
