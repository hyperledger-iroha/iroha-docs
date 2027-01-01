---
translation_locale: uz
translation_source: /blockchain/consensus.md
translation_source_hash: 42e9deadbe64ad512db0212961a51cd96874e637f777dd99d7ca999cc6ff1c58
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Konsensus {#consensus}

Tranzaksiyalar Sumeragi ularni blok sifatida taklif qilishidan oldin navbatga tushadi. Validatorlar taklifni mustaqil tekshiradi va bajaradi, so‘ng faqat o‘zlari qayta hosil qila oladigan holat o‘tishini imzolaydi. Talab etilgan validatorlar kvorumi natijaga rozi bo‘lgach va mos foydali yuk mavjud bo‘lgach, blok yakuniy ravishda yoziladi.

Barcha Iroha 3 tarmoqlari ma’lumotlar mavjudligi uchun imzolangan RS16 manifestlari va bo‘laklaridan, shuningdek, sertifikatlangan blok tanasini tiklashdan foydalanadi. Ma’lumotlar mavjudligi joylashtirishning ixtiyoriy imkoniyati emas, balki konsensus talabidir.

Bu sahifada validatorlar blok bo‘yicha qanday kelishishi, yetakchi yoki foydali yuk bo‘lmaganda nima qilishi va buni ishlayotgan tarmoqda qanday kuzatish mumkinligi tushuntiriladi.

## Sumeragi {#sumeragi}

Sumeragi — Iroha dasturining Vizantiya nosozliklariga chidamli konsensus mexanizmi. U navbatdan tranzaksiyalarni oladi, validator tugunlarni bir xil tartiblangan blok bo‘yicha kelishuvga olib keladi va bu blokni yetarlicha validator bir xil natijani takrorlab, yakunlash sertifikatini imzolagandan keyingina yakunlaydi.

### Taklif va yakunlash jarayoni {#proposal-and-commit-path}

Sumeragi reyestrni har safar bitta blok balandligiga oldinga siljitadi. Har bir balandlikda bitta validator joriy ko‘rinish uchun taklifchi vazifasini bajaradi. Taklifchi mos tranzaksiyalarni navbatdan oladi, nomzod blokni tuzadi va taklifni faol validatorlar to‘plamiga e’lon qiladi.

Takliflar ishga qarab paydo bo‘ladi. Yetakchi hech qachon bo‘sh blok taklif qilmaydi, shuning uchun bo‘sh turgan tarmoq blokka kiritiladigan tranzaksiya paydo bo‘lguncha o‘sha balandlikda qoladi.

Har bir raund, ya’ni bitta balandlikning bitta ko‘rinishi, qo‘mitani barcha validatorlar o‘zlari hisoblab chiqadigan tartibga soladi:

| Rol | Kim | Vazifasi |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- |
| Yetakchi | Tartibdagi birinchi validator | Blokni tuzadi va uni boshqa barcha a’zolarga yuboradi |
| A guruh | Yetakchi bilan birga dastlabki `2f + 1` validator | Odatdagi holatda ovoz beradi |
| Ovoz yig‘uvchi | A guruhning oxirgi validatori | Ovozlarni yig‘adi va har bir sertifikatni hammaga tarqatadi |
| B guruh | Qolgan `f` validator | Blokni tekshiradi va saqlaydi, A guruh sekinlashsa, ovoz beradi |

Yetakchi o‘rni har bir balandlikda, shuningdek har bir muvaffaqiyatsiz ko‘rinishdan keyin navbatdagi validatorga o‘tadi. Yaqinda yakunlangan bloklarda navbati o‘tkazib yuborilgan validator bir muddat, standart holatda 128 blok davomida, boshqalardan keyinga qo‘yiladi.

<CommitteeBloom controls />

Boshqalar qanday javob berishini ko‘rish uchun bitta validatorni oflayn qiling. Kamida `2f + 1` validator onlayn bo‘lsa, qo‘mita ishlashda davom etadi.

Ruxsatli joylashtirishlarda ham, nomzodlar ko‘rsatiladigan steyk isboti (NPoS) joylashtirishlarida ham bir xil Sumeragi konveyeri ishlatiladi:

1. Yetakchi taklifni imzolaydi va uni foydali yukning imzolangan bo‘laklari bilan birga boshqa barcha a’zolarga yuboradi.
2. Har bir a’zo foydali yukni qayta tiklaydi, tekshiradi, doimiy saqlaydi va tranzaksiyalarni bir xil global holatga nisbatan bajaradi.
3. A guruh a’zolari ovoz yig‘uvchiga Prepare ovozini yuboradi. Ovozda blok xeshi va bajarilish natijasi ko‘rsatiladi.
4. Ovoz yig‘uvchi mos kelgan `2f + 1` ovozni Prepare sertifikatiga birlashtiradi va uni hammaga tarqatadi.
5. Prepare sertifikatini olgan A guruh a’zolari ovoz yig‘uvchiga Commit ovozini yuboradi.
6. Ovoz yig‘uvchi mos kelgan `2f + 1` ovozni Commit sertifikatiga birlashtiradi va uni hammaga tarqatadi. Blok yakuniy bo‘ladi.
7. Har bir a’zo blokni o‘z bloklar omboriga yozadi, global holatini yangilaydi va keyingi balandlikni boshlaydi.

Sertifikatlar o‘z vaqtida kelmasa, ko‘rinishdan voz kechishdan oldin ishga ko‘proq validator qo‘shiladi. Avval B guruh ham ovoz yig‘uvchiga ovoz yuboradi. Bu yetarli bo‘lmasa, har bir a’zo o‘z ovozlarini butun qo‘mitaga tarqatadi va sertifikatni istalgan a’zo tuzishi mumkin bo‘ladi.

Validatorlar faqat mahalliy ravishda qayta hosil qila oladigan ma’lumotlarni imzolaydi. Ovoz berishdan oldin validator quyidagilarni tekshiradi: taklif kutilgan zanjir, balandlik va ko‘rinishga tegishlimi; u shu ko‘rinishning yetakchisidan kelganmi; foydali yuk o‘zining imzolangan manifestiga mosmi; tranzaksiya imzolari va cheklovlari to‘g‘rimi. Taklifda kutilgan natija ko‘rsatilmaydi. Har bir validator natijani o‘zi hisoblaydi va uni o‘z ovoziga yozadi. Turli natijalar uchun berilgan ovozlar hech qachon bitta sertifikatga jamlanmaydi, shuning uchun boshqa narsani hisoblagan validator yakuniy natijani o‘zgartira olmaydi.

Ovozlar — imzolangan kichik konsensus xabarlari. Ularda tarmoq nusxasi, epoxa, balandlik, ko‘rinish, blok xeshi, bajarilish natijasi va validator ko‘rsatiladi. Tekshirilgan imzolar Prepare va Commit kvorum sertifikatlarini hosil qiladi. Commit sertifikati yetarli sondagi validatorlar bir xil blok uchun bir xil natijani kuzatganining doimiy isbotidir.

Qo‘mitaning barcha a’zolari bir xil algoritm bilan imzolaydi. Iroha konsensus kalitlari uchun ikkita algoritmni qo‘llab-quvvatlaydi va tanlov genezisda belgilanadi:

| Algoritm | `kagami` dagi nomi | Sertifikat |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| BLS-normal (BLS12-381) | `bls_normal` | Imzolar bitta 96 baytli qiymatga birlashtiriladi |
| ML-DSA-65 | `ml-dsa` | Postkvant algoritm; har bir imzolovchi uchun bittadan 3,309 baytli imzoni o‘z ichiga oladi |

Ikkalasi ham egalik isbotini talab qiladi: bu operatorda maxfiy kalit borligini isbotlaydigan imzo. Ikki algoritm aralashgan qo‘mita rad etiladi. BLS-normal bilan boshlangan NPoS tarmog‘i boshqaruv nazoratidagi `validator_voting_upgrade_v1` parametri orqali epoxa chegarasida ML-DSA-65 ga o‘tishi mumkin. Bu o‘tishni orqaga qaytarib bo‘lmaydi.

### Kvorum va kuzatuvchilar {#quorum-and-observers}

Birinchi reliz protokoli faqat 4 tadan 31 tagacha validatordan iborat, aniq `3f + 1` o‘lchamli ovoz beruvchi qo‘mitani qabul qiladi. Shunga ko‘ra to‘g‘ri o‘lchamlar 4, 7, 10 va hokazo, 31 gacha. `n = 3f + 1` uchun Vizantiya nosozliklarining ruxsat etilgan soni `f`, Commit kvorumi esa `2f + 1`. Har bir validatorning steykidan qat’i nazar bitta teng ovozi bor. Genezis yaratish va ishga tushirishdagi tekshiruv qo‘mitaning boshqa har qanday tuzilishini rad etadi.

Kuzatuvchi tugunlar yakunlangan bloklarni sinxronlashi mumkin, lekin ular taklif qilmaydi, ovoz bermaydi va Commit kvorumida hisobga olinmaydi. Ovoz beruvchi validatorlar sonini oshirmasdan mahalliy so‘rov quvvati, indekslash, monitoring yoki bloklarning mintaqaviy nusxasi kerak bo‘lganda kuzatuvchilardan foydalaning. Tugun konfiguratsiyasida `sumeragi.role = "observer"` ni belgilang. Validator standart holatda ko‘pi bilan 64 kuzatuvchi bilan ulanishni saqlaydi; cheklovni oshirish uchun `sumeragi.max_observers` ni o‘zgartiring.

O‘z kaliti va saqlash joyiga ega kuzatuvchi tugun qo‘shing. Imzolangan asl boshlang‘ich blok va tarmoqdagi ishonchli tugunlarni ko‘rsating. `permissioned` tarmog‘ida validatorlar ham kuzatuvchini `trusted_peers` ro‘yxatiga kiritishi kerak; [Validatorlar kuzatuvchini qabul qiladigan qilish](/uz/guide/configure/peer-management.md#let-the-validators-accept-it) bo‘limiga qarang. Ishga tushirishning bitta usulini tanlang. To‘rtta validator bo‘lsa, avvalgidek uchta ovoz talab qilinadi. O‘qish so‘rovlariga xizmat ko‘rsatishdan oldin oxirgi qo‘llangan blokning balandligi va xeshini validatordagi qiymatlar bilan solishtiring.

```toml
[sumeragi]
role = "observer"
```

```bash
iroha3d --config "$OBSERVER_CONFIG" --check-config
iroha3d --config "$OBSERVER_CONFIG"
```

```bash
docker run -d --name iroha-observer --network "$PEER_NETWORK" \
  -v "$OBSERVER_CONFIG_DIR:/config:ro" -v "$OBSERVER_DATA_DIR:/node" \
  --entrypoint iroha3d "$IROHA_IMAGE" --config /config/observer.toml
docker logs --tail 50 iroha-observer
```

```bash
# Optional: an observer runs without registration. Register the key only if the
# peer should be able to become a validator candidate on an NPoS network.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer register \
  --key "$PEER_KEY" --pop "$PEER_POP"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

Ro‘yxatdan o‘tish uchun ruxsat talab qilinadi. Ro‘yxatdan o‘tishning o‘zi ovoz berish huquqini bermaydi. Kuzatuvchini olib tashlashdan oldin yangi o‘qish so‘rovlarini qabul qilishni to‘xtating va avvalgi so‘rovlar yakunlanishini kuting. Qo‘mitaning amaldagi hamda kuchga kirishi kutilayotgan tarkiblarini tekshiring, so‘ng kuzatuvchini to‘xtating. Keyinchalik tiklash uchun uning ma’lumotlarini saqlab qo‘ying. Faol validatorni olib tashlashdan oldin qo‘mita tarkibini tegishli ruxsat bilan o‘zgartirish lozim.

```bash
# Only if you registered the key.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer unregister --key "$PEER_KEY"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

### Ko‘rinishni almashtirish va tiklash {#view-changes-and-recovery}

Ko‘rinish — Sumeragi bitta balandlikni muayyan taklif etuvchi va vaqt rejasi bilan yakunlashga qilgan urinishi. Taklif, foydali yuk, ovoz yoki yakunlash jarayoni to‘xtab qolsa, sur’at boshqaruvchisi balandlikni keyingi ko‘rinishga o‘tkazishi mumkin. Ko‘rinishni almashtirish yakunlangan blokni qayta yozmaydi. U validatorlar yakunlanmagan balandlikni qanday tugatishga urinishini o‘zgartiradi va ma’lum bo‘lgan eng yuqori kvorum yoki yakunlash dalilini keyingi ko‘rinishga olib o‘tadi, shunda tugunlar bir-biriga zid bloklarni yakunlamaydi.

Validatorlar almashtirishni imzolangan Timeout ovozlari bilan amalga oshiradi. Har bir ovoz validator ko‘rgan eng yuqori Prepare sertifikatini o‘zida olib yuradi. Bunday ovozlarning `2f + 1` tasi Timeout sertifikatini hosil qiladi, u esa keyingi yetakchi bilan keyingi ko‘rinishni boshlaydi. Timeout sertifikatida Prepare sertifikati bo‘lsa, yangi yetakchi aynan o‘sha blokni qayta taklif qilishi shart. Aks holda u yangi blok taklif qilishi mumkin.

Birinchi ko‘rinish taym-auti to‘rt validator uchun 2 soniya, kattaroq qo‘mitalar uchun 3 soniya. U har bir muvaffaqiyatsiz ko‘rinishdan keyin yarmiga oshadi va 30 soniyagacha boradi. Bu qiymatlarni o‘zgartirish uchun `sumeragi.view_timeout_base_ms` va `sumeragi.view_timeout_max_ms` ni belgilang.

Foydali yukni tiklash yakuniylik qaroridan alohida. Tugun blokning to‘liq foydali yukini olishdan oldin kvorum yoki yakunlash sertifikatini olishi mumkin. Bunday holda tugun imzolangan RS16 foydali yuk bo‘laklarini yoki sertifikatlangan blok tanasini so‘raydi, tiklangan baytlarni e’lon qilingan xeshlarga nisbatan tekshiradi va shundan keyingina blokni global holatga va Kura omboriga qo‘llaydi.

Har bir validator nimalarni imzolagani haqida kichik xavfsizlik yozuvini ham yuritadi, shunda qayta ishga tushish uni hech qachon bir-biriga zid ikki ovozni imzolashga majbur qilmaydi. Yozuv bloklar ombori yonida, `<store directory>-sumeragi-records` da saqlanadi.

::: warning Xavfsizlik yozuvlarini hech qachon zaxira nusxadan tiklamang

Xavfsizlik yozuvlarini zaxira nusxalarga kiritmang va ularni hech qachon boshqa xostga ko‘chirmang. Agar ular bor disk obrazini tiklasangiz, tugunni bir marta `iroha3d --sumeragi-storage-restored` bilan ishga tushiring.

:::

### Konsensus rejimlari {#consensus-modes}

Tanlangan rejim validatorlar to‘plami qanday shakllanishi va ishlashini boshqaradi. U imzolangan genesisda [`consensus_mode`](/uz/reference/genesis.md) orqali e’lon qilinadi va har bir balandlik kontekstida o‘zgarmas saqlanadi. Mahalliy `[sumeragi]` sozlamasi tugun rolini, imzolash materiallari saqlanishini, xavfsizlik yozuvi yo‘llarini va hujjatlashtirilgan vaqt cheklovi hamda sinxronizatsiya o‘zgartirishlarini tanlaydi. Blok va tranzaksiya chegaralari, konsensus rejimi va sur’ati imzolangan genesis va commit qilingan holatdan keladi. Validatorlarga bir xil imzolangan genesis, topologiya, ishonchli tengdosh ma’lumotlari va amaldagi Sumeragi parametrlari kerak.

| Rejim | Qayerga mos | Validatorlar to‘plami | Ekspluatatsiyada e’tibor beriladigan jihat |
| ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Ruxsatli | Yopiq, konsorsium va operator boshqaradigan tarmoqlar | Imzolangan genezisda sanab o‘tilgan validatorlar. Ular o‘zgarmaydi | Barcha validatorlarda imzolangan genezis, ishonchli tugunlar, tugun kalitlari va Sumeragi parametrlari bir xil bo‘lishini ta’minlang |
| NPoS | Validatsiya nominatsiya va steyk siyosatiga bo‘ysunadigan ommaviy yoki SORA Nexus yo‘nalishidagi tarmoqlar | Genezisda birinchi validatorlar sanab o‘tiladi. Keyingi epoxalarda ular o‘z steyki yetarli bo‘lgan ro‘yxatdan o‘tgan nomzodlar orasidan saylanadi | Steyk holati nusxalari, imzolangan epoxa va saylov kirish ma’lumotlari, validatorlarning PoPs isbotlari va o‘zgarmas bloklar oralig‘i butun tarmoqda bir xil bo‘lishini ta’minlang |

::: tip Ruxsatli rejim

Validatorlar ro‘yxati ongli operatsion tanlov bo‘lganda ruxsatli rejimdan foydalaning. Mustaqil joylashtiriladigan Iroha tarmoqlari uchun odatda shu rejimdan boshlanadi. Validatorlar imzolangan genezisning bir qismidir, shuning uchun boshqa validatorlardan foydalanish yangi tarmoq yaratishni anglatadi. Yana bir tugunni ro‘yxatdan o‘tkazish unga hech qachon ovoz huquqini bermaydi. Har bir validator bir xil imzolangan genezis va Sumeragi parametrlari bilan ishlashi shart. Genezisi boshqa bo‘lgan validator boshqa tarmoqda bo‘ladi va uning ovozlari hisobga olinmaydi.

:::

::: tip NPoS rejimi

Joylashtirish profili validatorlarning ishtiroki nominatsiya va steyk holati bilan belgilanishini nazarda tutsa, NPoS rejimidan foydalaning. Ommaviy SORA Nexus tarmoqlari NPoS dan foydalanadi va ular uchun yaratilgan profillarda ishga tushirish paytida kerak bo‘ladigan validator identifikatorlari, egalik isbotlari (Proofs-of-Possession), epoxa sozlamalari va Sumeragi NPoS parametrlari bo‘ladi. Epoxa o‘zgarishlari faol validatorlar to‘plamini belgilangan balandliklarda almashtirishi mumkin, shuning uchun operatorlar konsensus sog‘ligini ham, keyingi a’zolar ro‘yxatini belgilaydigan steyk yoki nominatsiya holatini ham kuzatib borishi kerak.

:::

### Epoxalar va saylovlar {#epochs-and-elections}

Epoxa — NPoS qo‘mitasi o‘zgarmay turadigan ma’lum sondagi bloklar, standart holatda 3,600 ta. `E` epoxasining oxirgi blokida tarmoq `E + 2` epoxasi uchun qo‘mitani saylaydi, shunda saylangan validatorlarga tayyorlanish uchun bitta to‘liq epoxa qoladi. Kim saylanishi mumkinligini steyk hal qiladi. U validatorga ko‘proq ovoz bermaydi.

Qo‘mitaning har bir o‘zgarishini joriy validatorlar sertifikatlaydi. Chegaraga yetganda saylangan validatorlarning hammasi tayyor bo‘lmasa, o‘zgarish bekor qilinadi va joriy qo‘mita ishda davom etadi. Tarmoq to‘xtamaydi.

Bir-biriga zid ikki xabarni imzolagan validator o‘ziga qarshi dalil yaratadi. Yetakchilar bunday dalillarni bloklarga, har biriga ko‘pi bilan sakkiztadan xabar qilib, kiritadi va ularni `iroha ops sumeragi evidence list` ko‘rsatadi. NPoS rejimida reyestr ma’lum kechikishdan keyin steyk bo‘yicha jarima qo‘llaydi.

[Validatorlar va steyking](/uz/blockchain/staking.md) sahifasida saylovlar, mukofotlar, jarimalar va zanjirdagi sozlamalar tushuntiriladi. Epoxalar oralig‘ida validatorlarni almashtirish hali ishlab chiqarish tarmoqlari uchun tasdiqlanmagan.

## Ko‘p yo‘lakli konsensus {#multilane-consensus}

Ma’lumotlar makonlari ma’lumot, vakolat, siyosat va ilovalar uchun muhitlarni belgilaydi. Ularning yo‘laklari tarqatish va sertifikatlash sig‘imini oshiradi. Kataloglar alohida: `nexus.dataspace_catalog` ma’lumotlar makonlarini, `nexus.lane_catalog` esa har biri bitta ma’lumotlar makoniga havola qiluvchi yo‘laklarni belgilaydi. Bir nechta yo‘lak bitta ma’lumotlar makonini bo‘lishishi mumkin.

Har bir tarmoqda `0` yo‘lagi bor, uning tartibini global zanjirning o‘zi belgilaydi. Boshqaruv nazoratidagi zanjir parametri `sumeragi_lane_policy` ularni belgilagan bo‘lsa, zanjir qo‘shimcha yo‘laklarni ham yuritishi mumkin. Har bir qo‘shimcha yo‘lak o‘z qo‘mitasi, balandliklari va sertifikatlariga ega alohida Sumeragi nusxasidir.

Yo‘lak tranzaksiya paketlarini sertifikatlaydi. U hech qachon global holatni o‘zgartirmaydi. Global zanjir o‘z blokida navbatdagi sertifikatlangan yo‘lak bloklarini ko‘rsatadi, so‘ngra global zanjirning har bir validatori ularning tranzaksiyalarini bir xil tartibda birin-ketin bajaradi. Yo‘lak tranzaksiyasini yakuniy qiladigan narsa — global Commit sertifikati.

Shunday qilib, yo‘laklar tranzaksiyalarni qabul qilish, tarqatish va sertifikatlash quvvatini oshiradi. Ular bajarish quvvatini oshirmaydi: hammasini baribir global zanjir bajaradi.

Mahalliy yakuniylikka ega ma’lumotlar makonining o‘z imzolangan ildizi bor: bu — o‘z State’iga ega alohida bajarish chegarasi. Ildiz baribir SORA Nexus tarmog‘iga ulangan, chunki uning genezisi global zanjirni ota zanjir sifatida ko‘rsatadi. Ma’lumotlar makoni katalog yozuvini ro‘yxatdan o‘tkazish bu ildizni yaratmaydi. Ildizlar orasidagi atomiklik alohida AMX protokolidan foydalanadi. Belgilangan nomzodda bu yo‘lning pul amallari va butun tarmoq bo‘yicha malaka tekshiruvi hali ochiq.

[Yo‘laklar va ma’lumotlar makonlari](/uz/blockchain/lanes-and-dataspaces.md) sahifasida tranzaksiyalar yo‘lakka qanday yetib borishi, global zanjir yo‘lak bloklarini qanday birlashtirishi, yo‘laklar qachon ochilib-yopilishi hamda mahalliy yakuniylikka ega ma’lumotlar makonlari bajarishni qanday miqyoslashi tushuntiriladi.

Belgilangan [yo‘lak amalga oshirilishi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs), [yo‘lak shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_lanes.md), [mustaqil ma’lumotlar makoni shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) va [malaka holati](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_goals.md)ga qarang.

## Ma’lumotlar mavjudligi va foydali yukni tiklash {#data-availability-and-payload-recovery}

Validator ovoz berishdan oldin blokning foydali yukiga ega bo‘lishi shart. Yetakchi foydali yukni qatorlarga bo‘ladi va Reed-Solomon turidagi yo‘qotishlarni tiklovchi RS16 kodi bilan juftlik qatorlarini qo‘shadi: foydali yukni qayta tiklash uchun qatorlarning yetarlicha katta istalgan qismi kifoya.

Tavsiya etilgan joylashuvda 256 KiB hajmli qatorlar to‘rtta ma’lumot qatori va ikkita juftlik qatoridan iborat guruhlarga ajratiladi. Guruhning istalgan to‘rt qatori uni qayta tiklaydi, shuning uchun ikkitasini yo‘qotish hech qanday zarar keltirmaydi. Foydali yuk hajmi 16 MiB gacha bo‘lishi mumkin.

<ShardRecovery />

Yetakchi `PayloadManifest` va har bir `PayloadChunk` ni imzolaydi va ularni boshqa barcha a’zolarga yuboradi: avval ma’lumot qatorlari, so‘ng juftlik qatorlari. Validator faqat kanonik tanani qayta tiklagandan, manifest va bo‘lak xeshlarini tekshirgandan, tanani doimiy saqlagandan va deterministik tekshiruvni tugatgandan keyin Prepare ovozini berishi mumkin. Qatorlari hali yetishmayotgan a’zo ularni boshqa a’zolardan so‘raydi.

Sertifikat kvorum rozi bo‘lganini isbotlaydi. U foydali yukni o‘zida olib yurmaydi. Blok yakuniyligini uning tanasini olishdan oldin bilgan tugun, masalan oflayn bo‘lgan tugun, sertifikatlar va imzolangan qatorlarni olib keladi, ularni tekshiradi va bloklarni balandlik tartibida qo‘llaydi.

## Konsensusni kuzatish {#monitor-consensus}

Bitta tugundan konsensusni qanday ko‘rayotganini so‘rang. Bu buyruqlar operator marshrutlarini o‘qiydi, shuning uchun ularga tugun qabul qiladigan operator kaliti kerak:

| Buyruq | Nimani ko‘rsatadi |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `iroha ops sumeragi status` | Balandlik, ko‘rinish, bosqich, yetakchi, ovoz yig‘uvchi, yakunlangan va qo‘llangan balandliklar hamda tugun nega imzolamayotgani |
| `iroha ops sumeragi lanes` | Har bir qo‘shimcha yo‘lakning zanjirdagi yozuvi va yo‘lakning o‘z nusxasi holati |
| `iroha ops sumeragi diagnostics` | Nosozliklarni bartaraf etish uchun navbat, konveyer va NPoS tafsilotlari; bu qiymatlar yakuniylik isboti emas |
| `iroha ops sumeragi params` | Zanjirdagi Sumeragi parametrlari; tugun `developer` yoki `full` telemetriya profilidan foydalanishi kerak |
| `iroha ops sumeragi evidence list` | Bir-biriga zid imzolar haqida qayd etilgan xabarlar |

```bash
iroha --config ./client.toml \
  --operator-private-key-file /absolute/path/operator.key \
  --output-format text ops sumeragi status
```

Holatdagi `halted` tugun xavfsizlikni himoya qilish uchun to‘xtaganini bildiradi: masalan, uning xavfsizlik yozuvi shikastlangan yoki u sertifikatlangan natijadan farq qiladigan natijani hisoblagan. To‘xtagan tugun operator aralashuvini talab qiladi.

Prometheus shu holatni vaqt bo‘yicha ko‘rsatadi. Navbatdan tashqari har bir qatorda `lane` yorlig‘i bor: global zanjir uchun `global` yoki yo‘lak raqami.

| Metrika | Nimani ko‘rsatadi |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `sumeragi_committed_height`, `sumeragi_applied_height` | Oldinga siljish va qo‘llash yakuniylikdan qancha orqada qolayotgani |
| `sumeragi_round_view`, `sumeragi_view_changes_total` | Ishdan chiqayotgan yetakchilar yoki aloqa kanallari |
| `sumeragi_round_stage` | B guruh yoki butun qo‘mita yordam berishi kerak bo‘lgan raundlar |
| `sumeragi_commit_latency_ms`, `sumeragi_apply_latency_ms` | Yakuniylikkacha bo‘lgan vaqt va holatni yangilash vaqti |
| `sumeragi_fetch_requests_total` | Yetishmayotgan bloklar (`kind="sync"`) yoki tanalar (`kind="body"`) uchun so‘rovlar |
| `sumeragi_tx_queue_depth`, `sumeragi_tx_queue_saturated` | Bloklar bo‘shatishga ulgurmaydigan tezlikda to‘layotgan navbat |
| `sumeragi_halted` | To‘xtagan tugun, `reason` bilan |

Metrikalarni qanday yig‘ish va o‘qish haqida [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md) sahifasiga qarang.
