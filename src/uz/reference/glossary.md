---
translation_locale: uz
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Glossariy <!-- omit in toc --> {#glossary}

Bu hujjatlarda ishlatiladigan atamalarning qisqa ta’riflari. Har bir yozuvda atama to‘liq tushuntirilgan sahifaga havola bor.

- [Tarmoq va konsensus](#network-and-consensus)
- [Tugun komponentlari](#node-components)
- [Reyestr obyektlari](#ledger-objects)
- [Tranzaksiyalar va dasturlar](#transactions-and-programs)
- [SORA Nexus va ilovalar](#sora-nexus-and-applications)

## Tarmoq va konsensus {#network-and-consensus}

### Blokcheyn reyestrlari {#blockchain-ledgers}

Blokcheyn reyestri — ko‘plab kompyuterlar birgalikda yuritadigan yozuvlar to‘plami. Tranzaksiyalar bloklarga guruhlanadi va har bir blokda oldingi blokning xeshi ko‘rsatiladi. Eski blokdagi o‘zgarish uning xeshini o‘zgartiradi, shuning uchun boshqa kompyuterlar buni payqaydi.

### Tugun {#peer}

Iroha tarmog‘ida tugun — boshqa Iroha jarayonlari va mijoz ilovalari ulana oladigan Iroha jarayonining nusxasi. Dastur nomi — `iroha3d`. Bitta mashinada bir nechta Iroha tuguni ishlashi mumkin.

Boshqa blokcheynlarda xuddi shu tushuncha node deb atalishi mumkin.

Tugun o‘z xost tizimidagi jarayon bo‘lishi mumkin. U Docker konteynerida va Kubernetes podida ham ishlashi mumkin.

### Validator {#validator}

Bloklar uchun ovoz beradigan tugun. Zanjirni ovoz bermasdan kuzatadigan tugun _kuzatuvchi_ deb ataladi. [Kvorum va kuzatuvchilar](/uz/blockchain/consensus.md#quorum-and-observers) bo‘limiga qarang.

### Genezis bloki {#genesis-block}

Tarmoqning birinchi bloki. U dastlabki hisoblar, aktivlar va sozlamalarni yaratadi. Har bir tugunga bir xil imzolangan genezis bloki kerak. [Genezis bloki](/uz/guide/configure/genesis.md) sahifasiga qarang.

### Tarmoq identifikatori {#network-id}

Genezis blokining xeshi. Imzolangan so‘rovlar va tranzaksiyalar uni o‘z ichiga oladi, shuning uchun bitta tarmoq uchun qo‘yilgan imzo boshqasida yaroqsiz bo‘ladi. Tarmoqda konfiguratsiyadan olingan yorliq bo‘lgan _zanjir identifikatori_ va hisob manzillari prefiksini belgilaydigan son bo‘lgan _zanjir diskriminanti_ ham bor.

### Vizantiya nosozliklariga chidamlilik (BFT) {#byzantine-fault-tolerance-bft}

Ayrim validatorlar ishdan chiqqanda yoki insofsiz harakat qilganda ham to‘g‘ri ishlay olish qobiliyati. `3f + 1` validatordan iborat qo‘mita `f` ta nosoz validatorga chidaydi: 4 tadan 1 tasiga, 7 tadan 2 tasiga yoki 10 tadan 3 tasiga.

### Kvorum {#quorum}

Bosqich tugashi uchun rozi bo‘lishi kerak bo‘lgan validatorlar soni: `3f + 1` tadan `2f + 1` tasi.

### Balandlik {#height}

Blokning zanjirdagi o‘rni. Genezis blokining balandligi 1 ga teng.

### Ko‘rinish {#view}

Muayyan balandlikdagi blok bo‘yicha kelishuvga erishish uchun bitta urinish.

### Ko‘rinishni almashtirish {#view-change}

Konsensusga erishish urinishi muvaffaqiyatsiz tugaganda bajariladigan jarayon. Tartibdagi keyingi validator navbatdagi ko‘rinishning [yetakchisi](#leader) bo‘ladi. [Ko‘rinishni almashtirish va tiklash](/uz/blockchain/consensus.md#view-changes-and-recovery) bo‘limiga qarang.

### Yetakchi {#leader}

Bitta ko‘rinishda blokni tuzadigan validator. Har bir validator umumiy tasodifiy ma’lumotlardan har bir epoxa uchun bir xil tartibni hisoblaydi. Yetakchi o‘rni har bir balandlikda va har bir muvaffaqiyatsiz ko‘rinishdan keyin shu tartib bo‘ylab siljiydi.

### Epoxa {#epoch}

Validatorlar qo‘mitasi va tasodifiy boshlang‘ich qiymati o‘zgarmaydigan balandliklar oralig‘i. [Epoxalar va saylovlar](/uz/blockchain/consensus.md#epochs-and-elections) bo‘limiga qarang.

### NPoS {#npos}

Nominated Proof-of-Stake. Bu rejimda qo‘mitaga qaysi validatorlar kirishini steykka qo‘yilgan tokenlar belgilaydi. Ruxsatli rejimda buni tarmoq ishtirokchilari hal qiladi. [Steyking](/uz/blockchain/staking.md) sahifasiga qarang.

## Tugun komponentlari {#node-components}

### Sumeragi (Imperator) {#sumeragi-emperor}

Iroha tizimining [konsensus](/uz/blockchain/consensus.md) uchun javob beradigan moduli.

### Torii (Darvoza) {#torii-gate}

[Tugunning](#peer) HTTP serveri. U tranzaksiyalar va so‘rovlarni qabul qiladi, hodisalarni oqim tarzida uzatadi, holat va operator marshrutlariga xizmat ko‘rsatadi. [Torii so‘nggi nuqtalari](./torii-endpoints.md) sahifasiga qarang.

### Kura (Ombor) {#kura-warehouse}

Bloklarning doimiy ombori. Kura imzolangan bloklar, blok xeshlari, balandlik indekslari, tiklash uchun yordamchi fayllar va Commit sertifikatini tuzgan a’zolar ro‘yxati metama’lumotlarini diskda saqlaydi. Holat nusxasi mavjud bo‘lmasa yoki mahalliy bloklar omboridan orqada qolgan bo‘lsa, [global holat ko‘rinishi](#world-state-view-wsv) Kura bloklaridan qayta tuziladi. [Kura ombori](/uz/blockchain/world.md#kura-storage) bo‘limiga qarang.

### Global holat ko‘rinishi (WSV) {#world-state-view-wsv}

Blokcheynning joriy holatining xotiradagi ifodasi. WSV tarkibida `World`, yakunlangan bloklar xeshlari, tranzaksiya indekslari, konsensus topologiyasi va so‘rovlar ishlatadigan hosila indekslar bor. U faqat yakunlangan bloklar orqali yangilanadi va uni [Kura](#kura-warehouse) asosida qayta tuzish mumkin. [Global holat ko‘rinishi](/uz/blockchain/world.md#world-state-view-wsv) bo‘limiga qarang.

### Kagami (ustoz va namuna va/yoki ko‘zgu) {#kagami-teacher-and-exemplar-and-or-looking-glass}

Operator vositasi. U kalitlar, genezis bloklari va to‘liq mahalliy tarmoqlarni yaratadi, shuningdek, bloklar va sxemalarni ko‘zdan kechiradi. [Iroha bajariladigan fayllari bilan ishlash](./binaries.md) sahifasiga qarang.

### Norito {#norito}

Tranzaksiyalar, bloklar, ombor va Torii so‘rov va javob tanalarining ko‘pchiligi uchun ishlatiladigan ikkilik format. [Norito](./norito.md) sahifasiga qarang.

### Versiyalash {#versioning}

Iroha 3 ning birinchi chiqarilishi blokni uzatish formatining bitta kanonik versiyasini qo‘llab-quvvatlaydi. `/v1/api/version` oxirgi nuqtasi genezis qo‘llanganidan keyin `SignedBlock::WIRE_VERSION` qiymatini qaytaradi, ungacha esa xizmat mavjud emasligi haqidagi javobni beradi. Bu qo‘llab-quvvatlanadigan uzatish formatini bildiradi; u turli protokol tuzilmalari o‘rtasidagi moslikni kelishmaydi va tarmoqni yangilashga ruxsat bermaydi.

### Merkle daraxti (xesh daraxti) {#merkle-tree-hash-tree}

Xeshlar daraxti. U butun to‘plamni yubormasdan, bitta element katta to‘plamga tegishli ekanini isbotlaydi. Blok sarlavhasida shu blokdagi tranzaksiyalarning Merkle ildizi bor, shuning uchun mijoz tranzaksiya blokda ekanini tekshira oladi. Batafsil ma’lumot uchun [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) sahifasiga qarang.

## Reyestr obyektlari {#ledger-objects}

### Hisob {#account}

Aktivlarga egalik qiladigan va tranzaksiyalarni imzolaydigan identifikatsiya birligi. Uni bitta kalit yoki kalitlar guruhi boshqaradi. [Hisoblar](/uz/blockchain/accounts.md) sahifasiga qarang.

### Hisob identifikatori va I105 {#account-id-and-i105}

Hisob identifikatori — hisobni boshqaradigan qoidalardan hisoblab chiqariladigan 50 baytli qiymat. I105 uning matn shakli bo‘lib, tarmoqni ham ko‘rsatadi. [I105 hisob manzillari](./i105.md) sahifasiga qarang.

### Taxallus {#alias}

Hisobga, aktiv ta’rifiga yoki shartnomaga ishora qiluvchi o‘qish oson bo‘lgan yorliq, masalan, `alice@wonderland.universal`. [Nomlash qoidalari](./naming.md) sahifasiga qarang.

### Domen {#domain}

Aktivlar va boshqa obyektlarning nomlangan, egasi bor guruhi. Uning to‘liq nomi ma’lumotlar makonini ham o‘z ichiga oladi, masalan, `wonderland.universal`. [Domenlar](/uz/blockchain/domains.md) sahifasiga qarang.

### Aktiv {#asset}

Blokcheynlarda aktiv — qimmatga ega obyektning blokcheyndagi ifodasi.

Aktivlar haqida qo‘shimcha ma’lumot [bu yerda](/uz/blockchain/assets.md).

### O‘zaro almashtiriladigan aktivlar {#fungible-assets}

Bunday aktivlarni shu turdagi boshqa aktivlarga osongina ayirboshlash mumkin, chunki ular o‘zaro almashtiriladi. Masalan, bitta valyutaning barcha birliklari qiymati bo‘yicha teng.

### O‘zaro almashtirilmaydigan aktivlar {#non-fungible-assets}

O‘zaro almashtirilmaydigan aktiv (NFT) — o‘z mazmuniga va bitta egasiga ega noyob obyekt. [NFT](/uz/blockchain/nfts.md) sahifasiga qarang.

### Real dunyo aktivlari {#real-world-assets}

Real dunyo aktivi (RWA) yozuvi reyestrdan tashqaridagi biror narsaning miqdorini, masalan, ombordagi tovarlarni ifodalaydi. [RWA](/uz/blockchain/rwas.md) sahifasiga qarang.

### Zarb qilish imkoniyati {#mintability}

Aktiv ta’rifining yangi birliklarni qanchalik tez-tez yaratish mumkinligini belgilaydigan sozlamasi: cheklovsiz, bir marta, belgilangan marta yoki hech qachon. [Zarb qilish imkoniyati](/uz/blockchain/assets.md#mintability) bo‘limiga qarang.

### Metama’lumotlar {#metadata}

Hisob, domen, aktiv ta’rifi yoki boshqa obyektga biriktirilgan nomlangan JSON qiymatlari. [Metama’lumotlar](/uz/blockchain/metadata.md) sahifasiga qarang.

### Ruxsat va rol {#permission-and-role}

Ruxsat hisobga bir turdagi amalni bajarish imkonini beradi. Rol — ruxsatlarning nomlangan guruhi. [Ruxsatlar](/uz/blockchain/permissions.md) sahifasiga qarang.

## Tranzaksiyalar va dasturlar {#transactions-and-programs}

### Tranzaksiya {#transaction}

Reyestrni o‘zgartirish haqidagi imzolangan so‘rov. U ko‘rsatmalar yoki dasturni o‘z ichiga oladi. Undagi o‘zgarishlarning yo hammasi qo‘llanadi, yo hech biri qo‘llanmaydi. [Tranzaksiyalar](/uz/blockchain/transactions.md) sahifasiga qarang.

### Iroha maxsus ko‘rsatmalari (ISI) {#iroha-special-instructions-isi}

`Register`, `Mint` va `Transfer` kabi reyestr holatini o‘zgartiradigan o‘rnatilgan amallar. ISI haqida batafsil ma’lumot [bu yerda](/uz/blockchain/instructions.md).

### Iroha uchun qo‘shimcha maxsus ko‘rsatma {#custom-iroha-special-instruction}

Mazmunini tarmoqning o‘z _ijrochisi_ belgilaydigan ko‘rsatma. Ijrochi — ko‘rsatmalarni tekshiradigan va bajaradigan dastur; barcha tugunlar bir xil ijrochidan foydalanishi shart.

### Iroha so‘rovi {#iroha-query}

Global holat ko‘rinishini o‘zgartirmasdan o‘qish so‘rovi. So‘rovlar haqida batafsil ma’lumot [bu yerda](/uz/blockchain/queries.md).

### Hodisa {#event}

Reyestrda biror narsa, masalan, o‘tkazma yoki blokning yakunlanishi sodir bo‘lgani haqidagi xabar. Mijozlar hodisalarga obuna bo‘lishi mumkin. [Hodisalar](/uz/blockchain/events.md) sahifasiga qarang.

### Aqlli shartnomalar {#smart-contracts}

Reyestrda saqlanadigan hamda tranzaksiyalar yoki triggerlarda bajariladigan dasturlar. [Aqlli shartnomalar](/uz/blockchain/smart-contracts.md) sahifasiga qarang.

### Kotodama {#kotodama}

Iroha aqlli shartnomalarini yozish tili. Kompilyator Iroha virtual mashinasida bajariladigan `.to` faylini hosil qiladi.

### IVM {#ivm}

Iroha virtual mashinasi. U kompilyatsiya qilingan shartnomalarni ish hajmiga cheklov qo‘yib bajaradi, shunda har bir validator bir xil natija oladi.

### Triggerlar {#triggers}

Trigger hodisa ro‘y berganda ko‘rsatmalar yoki shartnomani bajaradi: bu reyestr ma’lumotlarining o‘zgarishi, blok, vaqt yoki to‘g‘ridan-to‘g‘ri chaqiruv bo‘lishi mumkin. Triggerlar haqida batafsil ma’lumot [bu yerda](/uz/blockchain/triggers.md).

### Musubi {#musubi}

Kotodama manba kutubxonalari uchun paket menejeri. [Musubi paketlari](/uz/guide/tutorials/musubi.md) sahifasiga qarang.

### Hijiri {#hijiri}

Hisoblarga xavf qiymatini beradigan va har bir xavf oralig‘i uchun komissiya koeffitsiyentini belgilaydigan zanjirdagi yozuvlar. Reyestr bu yozuvlarni saqlaydi va tekshiradi, ammo hech bir komissiya hisobida ulardan foydalanilmaydi. Ular tugunlar reytingiga ham, konsensusdagi ovoz berishga ham ta’sir qilmaydi.

## SORA Nexus va ilovalar {#sora-nexus-and-applications}

### Ma’lumotlar makoni {#data-space}

O‘z nomlari, balanslari, ruxsatlari va siyosatiga ega muhit. [Yo‘laklar va ma’lumotlar makonlari](/uz/blockchain/lanes-and-dataspaces.md) sahifasiga qarang.

Ma’lumotlar makoni — muassasa yoki ilovaning holati, vakolati, boshqaruvi, maxfiylik va kirish siyosati hamda ilovalari uchun SORA Nexus muhiti. Uni `DataSpaceId` identifikatsiya qiladi, ma’lumotlar makoni katalogi (`[[nexus.dataspace_catalog]]`) esa uni belgilaydi. Yo‘laklar ma’lumotlar makoni katalogi yozuvlariga havola qiladi, lekin ularni hech qachon yaratmaydi.

Ma’lumotlar makoni va uning [yo‘laklari](#lane) bir-biridan farq qiladi: bitta ma’lumotlar makoniga bir nechta yo‘lak xizmat qilishi mumkin va yo‘lak qo‘shish ma’lumotlar makonini yaratmaydi. Masalan, [SORA Nexus’ning standart sozlamasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml) `core`, `governance` va `zk` yo‘laklarini `universal` ma’lumotlar makoniga biriktiradi.

Yakuniyligi mahalliy bo‘lsa ham, har bir ma’lumotlar makoni SORA Nexus tarmog‘iga ulangan. Mahalliy yakuniylikka ega ma’lumotlar makonining o‘z ildizi bor: bu — o‘zining imzolangan genezisi, holati (State) va konsensus nusxasiga ega alohida bajarish chegarasi. Genezis global zanjirni shu ildizning ota zanjiri sifatida ko‘rsatadi. Ma’lumotlar makoni katalogidagi yozuvning o‘zi bunday ildizni yaratmaydi. [Ko‘p yo‘lakli konsensus](/uz/blockchain/consensus.md#multilane-consensus) bo‘limiga qarang.

### Yo‘lak {#lane}

Yo‘lak — [ma’lumotlar makoni](#data-space)ning yo‘naltirish, tarqatish va sertifikatlash mexanizmi. Yo‘laklarni yo‘lak katalogi (`[[nexus.lane_catalog]]`) belgilaydi. Har bir yo‘lakning `LaneConfig` sozlamasida `id` — uning `LaneId` qiymati, `dataspace_id` esa uning ma’lumotlar makonining `DataSpaceId` qiymati. Hatto har bir ma’lumotlar makoniga bittadan yo‘lak to‘g‘ri keladigan joylashtirishda ham bu ikki identifikator bir-birining o‘rnini bosa olmaydi.

Global zanjir `0` yo‘lakni bevosita tartiblaydi; boshqa faol ochiq yo‘laklar esa global zanjir birlashtiradigan va umumiy holatga nisbatan bajaradigan tartiblangan paketlarni sertifikatlaydi. Yo‘lak sertifikati holatni (State) o‘zgartirmaydi va holatning (State) yakuniyligi hisoblanmaydi. [Ko‘p yo‘lakli konsensus](/uz/blockchain/consensus.md#multilane-consensus) bo‘limiga qarang.

`lane_catalog` dagi yozuv sertifikatlovchi yo‘lakni ishga tushirmaydi. Buni zanjirdagi `sumeragi_lane_policy` parametri qiladi. [Yo‘laklarni sozlash](/uz/blockchain/lanes-and-dataspaces.md#configure-lanes) bo‘limiga qarang.

### UAID {#uaid}

Universal hisob identifikatori; `uaid:` va o‘n oltilik ko‘rinishdagi xesh shaklida yoziladi. U bitta shaxsni uning bir nechta ma’lumotlar makonidagi hisoblari bilan bog‘laydi. [FHE va UAID](/uz/blockchain/sora-nexus-services.md#fhe-and-uaid) sahifasiga qarang.

### Kagemusha {#kagemusha}

Oflayn to‘lov hamyoni. Ikki qurilma tugunga ulanmasdan qiymat almashishi mumkin.

### Kaigi {#kaigi}

Ishtirokchilari va to‘lovi reyestrga yoziladigan maxfiy audio va video qo‘ng‘iroqlar. [Kaigi avtorizatsiyasi](/uz/guide/tutorials/kaigi.md) sahifasiga qarang.

### SoraFS {#sorafs}

Bloklardan tashqaridagi fayllar uchun ombor. Mazmun xeshi bo‘yicha topiladi, provayderlar esa uni hali ham saqlayotganini isbotlaydi. [SoraFS](/uz/blockchain/sora-nexus-services.md#sorafs) sahifasiga qarang.

### Soracloud {#soracloud}

SORA Nexus tugunlarida ilovalarni joylashtirish xizmati. [Soracloud](/uz/blockchain/sora-nexus-services.md#soracloud) sahifasiga qarang.

### SoraNet {#soranet}

Qaysi mijoz qaysi xizmat bilan aloqa qilayotganini yashiradigan uzatish tarmog‘i. [SoraNet](/uz/blockchain/sora-nexus-services.md#soranet) sahifasiga qarang.
