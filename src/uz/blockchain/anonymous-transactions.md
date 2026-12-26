---
translation_locale: uz
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Anonim tranzaksiyalar {#anonymous-transactions}

Iroha maxfiy jamg‘armalar yordamida to‘lov tafsilotlarini ochiq reyestrga chiqarmasligi mumkin. Jamg‘armada hisob balanslari o‘rniga shifrlangan yozuvlar turadi va har bir o‘tkazma yashirin yozuvlar balansi to‘g‘ri kelishini tasdiqlaydigan nol bilimli isbotni o‘z ichiga oladi. Bu sahifadan qanday jamg‘armalar borligini, ularning har biri nimani yashirishini va nimalar ochiq qolishini bilib oling.

::: warning Ishlab chiqarish muhiti uchun tasdiqlanmagan
Jamg‘arma tarmoqda faqat boshqaruv uni yaratgandan keyin mavjud bo‘ladi. Quyidagi protokollar tugunda implementatsiya qilingan, lekin yig‘mada mavjudligi xavfsizlik auditi ham, joylashtirish tayyorligi haqidagi bayonot ham emas. Shunga asoslanib ulardan haqiqiy qiymat uchun foydalanmang.
:::

## Maxfiy jamg‘armalar {#private-pools}

Hamyon o‘tkazmani mahalliy ravishda isbotlaydi va uni `SubmitPrivacyProofV1` bilan yuboradi. Tugun ko‘rsatilgan protokol uchun kompilyatsiya qilingan tekshiruvchini tanlaydi, boshqaruv reyestrga yakuniy yozgan cheklovlarni qo‘llaydi, isbotni tekshiradi va shundan keyin jamg‘armani yangilaydi: sarflangan yozuvlarning nullifikatorlarini qayd etadi va yangi yozuvlar kommitmentlarini qo‘shadi. Nullifikator — yozuvning ikki marta sarflanishiga yo‘l qo‘ymaydigan, lekin aynan qaysi yozuv bo‘lganini ko‘rsatmaydigan bir martalik belgi.

| Protokol identifikatori | Qiymat qanday kiradi va chiqadi | Nimani yashirish uchun mo‘ljallangan |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | Jamg‘arma zaxirasi orqali ochiq depozit va yechib olish | Jamg‘arma ichidagi summa, yuboruvchi va oluvchi |
| `iroha-ivm-private-note-stark-v1` | Jamg‘arma zaxirasi orqali ochiq depozit va yechib olish | Jamg‘arma ichidagi summa, yuboruvchi va oluvchi |
| `monero-fcmp-plus-plus-v1` | Yo‘q. Boshqaruv yozuvlarni yaratish paytida belgilaydi | Yuboruvchi |
| `pq-masp-stark-v1` | Yo‘q. Boshqaruv yozuvlarni yaratish paytida belgilaydi | Summa, yuboruvchi va oluvchi |
| `anonymous-pgc-k-out-of-n-v1` | Yo‘q. Boshqaruv shifrlangan hisoblarni yaratish paytida belgilaydi | E’lon qilingan hisoblar to‘plami ichida yuboruvchi va oluvchi |

`ironwood-halo2-actions-v1` — Orchard turidagi yana bir jamg‘arma. U o‘zining `SubmitPrivacyIronwoodProofV1` ko‘rsatmasidan foydalanadi va har bir validator qo‘llab-quvvatlaydigan, boshqaruv tasdiqlagan bajarish muhiti yangilanishi uni yoqmaguncha faol bo‘lmaydi.

Zaxirasi bor jamg‘arma qiymatni uch usulda harakatlantiradi:

1. **Depozit**: yuboruvchi hisob oddiy aktivning ma’lum summasini zaxiraga to‘laydi va maxfiy yozuvlar oladi. Summa ochiq bo‘ladi.
2. **Maxfiy o‘tkazma**: yozuvlar jamg‘arma ichida sarflanadi va yaratiladi. Hech qanday summa e’lon qilinmaydi.
3. **Yechib olish**: yozuvlar sarflanadi va zaxira yuboruvchi hisobga to‘laydi. Summa ochiq bo‘ladi.

Zaxira bo‘sh holda boshlanadi, shuning uchun jamg‘arma hech qachon kiritilgan depozitdan ko‘p to‘lay olmaydi.

Jamg‘arma yaratish uchun `CanEnactGovernance` ruxsati kerak. Ko‘rsatmalar: `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyIronwoodPoolV1`, `BootstrapPrivacyPgcAccountsV1`, qolgan uchta protokol uchun esa `BootstrapPrivacyProofManagedPoolV1`.

`SubmitPrivacyProofV1` hech qanday balansni o‘zgartirmaydigan isbotlarni ham yetkazadi: diapazon isbotlari, polinomial kommitmentlar va anonim guvohnomalarni taqdim etish.

### Nimalar ochiq qoladi {#what-stays-public}

Maxfiy jamg‘armadagi har bir tranzaksiya uchun quyidagi ma’lumotlar reyestrda turadi:

- tranzaksiyani imzolab yuboradigan hisob va uning tarmoq komissiyasi
- protokol, jamg‘arma va aktiv ta’rifi
- tranzaksiya vaqti va u isbotlangan jamg‘arma ildizi
- kirishlar va chiqishlar soni hamda protokol ishlatadigan bo‘lsa, nullifikatorlar, yangi yozuvlar kommitmentlari va shifrlangan yozuvlar
- depozit yoki yechib olishning summasi va yo‘nalishi hamda zaxira balansi

Ba’zi protokollar ko‘proq ma’lumot e’lon qiladi:

- Private-note, FCMP++ va PQ-MASP jamg‘armalari har bir shifrlangan yozuv bilan birga oluvchi kalitini e’lon qiladi. Kalitdan qayta foydalangan oluvchi o‘sha to‘lovlarni bir-biriga bog‘lab qo‘yadi.
- PQ-MASP avtorizatsiya kalitining dayjestini e’lon qiladi. Bu kalitdan qayta foydalanish u bilan qilingan sarflarni bir-biriga bog‘lab qo‘yadi.
- PGC nomzod hisoblarning butun to‘plamini va oluvchilar sonini e’lon qiladi. Yuboruvchi va oluvchilar faqat shu hisoblar orasida yashirin bo‘ladi.

Reyestrni o‘qiy oladigan har kim, jumladan validatorlar va auditorlar ham, bu ma’lumotlarni ko‘radi. Bitta hisobdan bir nechta tranzaksiya yuborish ularni bir-biriga bog‘lab qo‘yadi, bir-biriga mos depozit va yechib olish summalari ham shunday qiladi. Protokollar tarmoq trafigini yashirmaydi: so‘rovni qabul qilgan tugun uning qayerdan kelganini baribir kuzatishi mumkin.

### Tugun nimani qo‘llab-quvvatlashini tekshirish {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` ishlayotgan yig‘madagi aniq protokollarni qaytaradi va har birini sababi bilan birga mavjud yoki mavjud emas deb belgilaydi. So‘rovni hisob imzolagan bo‘lishi kerak. `Available` kompilyatsiya qilingan tekshiruvchini tavsiflaydi. U jamg‘arma mavjudligini ham, protokol auditdan o‘tganini ham ko‘rsatmaydi.

SDK metodlari:

| SDK | Metod |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

Ma’lumotlar makonlari o‘rtasidagi maxfiy hisob-kitob uchun [atomik maxfiy hisob-kitob](/uz/get-started/atomic-private-settlement) sahifasiga qarang.

## Hamyon isbotlari {#wallet-proofs}

SDK to‘plamlarida maxfiy yozuvlar uchun alohida mahalliy isbotlovchi ham bor. Ma’lumotlar modelida `Shield`, `ZkTransfer` yoki `Unshield` ko‘rsatmasi yo‘q, shuning uchun bu isbotlar reyestrni o‘zgartirishga ruxsat bermaydi. Aktiv ta’riflarida maxfiylik siyosati rejimi (`TransparentOnly`, `Convertible` yoki `ShieldedOnly`) bo‘lishi mumkin, lekin hech bir ko‘rsatma shu rejim asosida yozuvlarni yaratmaydi yoki sarflamaydi.

`iroha_core_zk::confidential::ConfidentialProver` ni tiplangan `NetworkId`, `AssetDefinitionId` va egalik qilinadigan `Zeroizing<[u8; 32]>` sarflash kaliti bilan yarating. Bir yoki ikkita haqiqiy yozuv ochilishini `prove_transfer` yoki `prove_unshield` ga ko‘chiring (move).

`ConfidentialTree::Paths` ni autentifikatsiyalangan ildiz va har bir haqiqiy kirish uchun aynan bitta a’zolik yo‘li bilan ishlating. Soxta yozuv yoki yo‘l kerak emas. Yo‘l yo‘nalishlari kirish bargining indeksiga mos kelishi shart.

`prove_unshield` uchun `None` to‘liq qaytarib olishni tanlaydi; `Some(change)` esa aniq maxfiy qoldiqni beradi. Isbotlovchi kanonik isbot sxemalari va kalitlarni tanlaydi hamda isbotni mahalliy tekshiradi. Sarflash kaliti va egalik qilinadigan ochilishlar obyekt yo‘q qilinganda (drop) xotiradan tozalanadi. Muvaffaqiyatsizliklarni `ConfidentialProverError` orqali qayta ishlang.

JavaScript uchun mahalliy isbotlarni `ConfidentialProver`, `proveTransfer()` va `proveRedemption()` yordamida yaratadigan [SDK hamyon misoliga](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge) qarang.

Python uchun [hamyon misoliga](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py) qarang: `ConfidentialProver` tranzaksiya yubormasdan mahalliy isbotlar yaratish uchun `prove_transfer` va `prove_unshield` metodlarini beradi.

Isbotlashdan oldin maxfiy qaytim yozuvining ochilish ma’lumotlarini xavfsiz saqlang. Uning yangi barg indeksini autentifikatsiyalagandan keyin saqlangan ochilishni qayta tuzing va quyidagi yordamchi funksiyalardan birini ishlating: `ConfidentialUnshieldOutputV3::into_input` (Rust), `ConfidentialChange.to_input` (Python), `ConfidentialChange.asInput` (Swift), `ConfidentialChangeNote.toInput` (Kotlin), `ConfidentialChangeNote.ToInput` ([C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)), `confidentialChangeToInput` (JavaScript). Ular hamyonning standart diversifikatoridan foydalanadi; u sarflangan kirishning diversifikatoridan farq qilishi mumkin.

## Mahalliy misol {#local-example}

Misolni implementatsiya repozitoriysidan ishga tushiring. U operatsion tizimning tasodifiylik manbasidan foydalanadi va tranzaksiya yubormasdan mahalliy isbot yaratadi:

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## Maxfiylik chegaralari {#privacy-limits}

Bu bo‘lim mahalliy hamyon isbotlariga tegishli. Kirish kommitmentlari ochiq bo‘lib, sarfni u ishlatgan yozuvlar bilan bog‘laydi. Isbotlar yozuv summalari, nonce qiymatlari, sarflash kalitlari va Merkle yo‘llarini yashiradi; ochiq qaytarib olish summalari esa ko‘rinib turadi. Ular tranzaksiyalarni bir-biriga bog‘lab bo‘lmasligini ham, hisob yoki tarmoq anonimligini ham ta’minlamaydi.

Ilova o‘z avtorizatsiyasi va holat tekshiruvlariga ega, protokolning o‘zida amalga oshirilgan reyestr amalidan foydalanishi shart. Mahalliy tekshirilgan isbotning o‘zi sarfni tasdiqlamaydi va reyestr yozuvini yaratmaydi.
