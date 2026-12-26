---
translation_locale: uz
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 9202bd60de6f2281a4456914306b234cebfce31601a6c5f543ea273d9a278d01
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ma’lumotlar makonlari o‘rtasida atomik maxfiy hisob-kitobni amalga oshirish {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` 2 tadan 255 tagacha SORA Nexus ma’lumotlar makonining har birida bittadan maxfiy hisob-kitob qismini muvofiqlashtiradi va barcha qismlarni bitta global holat tranzaksiyasida yakunlaydi. Rad etilgan, muddati tugagan yoki bekor qilingan to‘plam hech bir qismni qo‘llamaydi. Ochiq Native AMX DvP/PvP alohida protokol yo‘li bo‘lib qoladi.

Bu sahifa protokol nimalarni sir saqlashini tushunish, unga kerakli zanjir siyosati va tugun cheklovlarini belgilash hamda bitta to‘plamni isbotdan kvitansiyagacha kuzatish uchun mo‘ljallangan.

::: warning Ishlab chiqarish muhiti uchun tasdiqlanmagan
Protokol har bir tugunga kompilyatsiya qilingan va tugunda uni yoqib-o‘chiradigan sozlama yo‘q. Boshqaruv har bir ma’lumotlar makonida hisob-kitob jamg‘armasini faollashtirmaguncha u hech narsa qilmaydi. U mustaqil kriptografik tekshiruvdan o‘tmagan va ishlab chiqarish muhiti uchun tasdiqlanmagan. Undan haqiqiy CBDC mablag‘lari uchun foydalanmang.
:::

## Protokol nimalarni yashiradi {#what-the-protocol-hides}

Har bir qism ikki kirish va uch chiqishli qat’iy belgilangan maxfiy yozuv isbotidan foydalanadi. Qo‘mita validatorlari isbotni va mazmuni yashirin holat o‘tishini tekshiradi; ular tomonlar, aktiv, summa, izoh yoki biznes natijasini ochiq matnda olmaydi. Vakolatli mahalliy auditor to‘ldirilgan audit kapsulasining shifrini ochadi, uning mazmunini tekshiradi va faqat shu maqsadga mo‘ljallangan tasdiqni imzolaydi. Standart siyosat boshqaruv tomonidan belgilangan auditorlar to‘plamidan bitta tasdiqni qabul qiladi.

Ochiq tashuvchi tranzaksiya va kvitansiya quyidagilarni ataylab oshkor qiladi:

- tarmoq va to‘plam identifikatorlari
- ishtirokchi ma’lumotlar makonlarining marshrutlari va ishtirokchilar soni
- vaqt ma’lumotlari va muddat tugaydigan balandliklar
- jamg‘armalarning barqaror, mazmuni yashirin identifikatorlari, ildizlar, nullifikatorlar, kommitmentlar va soni qat’iy belgilangan shifrmatn o‘rinlari
- qo‘mitalarning vakolatli a’zolari hamda aniq 3/4 mavjudlik, Prepare va Commit sertifikatlari
- har bir jamg‘arma audit siyosatlarining dayjestlari, ularning kalit epoxalari va faollashtirish balandliklari bilan
- homiy, ochiq tarmoq komissiyasi, xarajatni qoplash shartlariga kommitment va yakuniy holat

Bu mazmunning maxfiyligi, trafik oqimining anonimligi emas. Vaqt, ishtirokchilar soni, ma’lumotlar makoni identifikatori va barqaror jamg‘armadagi faollik ochiq qoladi. Faqat bitta CBDC joylashgan ma’lumotlar makonida aktiv identifikatori ochiq e’lon qilinmasa ham, uni marshrutdan bilib olish mumkin.

Kim nimani o‘qiy oladi:

| O‘quvchi | Nimani ko‘radi |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Reyestrni o‘qiy oladigan har kim | Yuqoridagi ochiq ro‘yxat |
| Qism qo‘mitasining to‘rtta validatori | Shu qismning isboti, shifrlangan kapsulasi, mazmuni yashirin holat o‘zgarishi va audit tasdiqlari |
| Qism siyosatida ko‘rsatilgan auditor | Shu qismning shifri ochilgan tomonlari, aktivi, summalari va izohi; boshqa qismlarniki emas |
| To‘plamni tuzadigan hamyon | O‘zi boshqaradigan har bir qismni isbotlash uchun kerak bo‘lgan hamma narsa |

### Oddiy hisoblardan moliyalashtirish ochiq kechadi {#funding-from-ordinary-accounts-is-public}

To‘plam asosiy summani maxfiy yozuvlar o‘rniga oddiy hisob balanslaridan olishi mumkin. Har bir to‘lovchi eskrou qulfini imzolaydi, ro‘yxatdan o‘tkazish va yakunlash tranzaksiyalari esa to‘liq to‘lov rejasini o‘z ichiga oladi. Bu rejimda to‘lovning o‘zi ochiq bo‘ladi: har bir o‘tkazmaning to‘lovchisi, oluvchisi, aktivi, summasi va vaqti reyestrda turadi. To‘plam keyinchalik bekor qilinsa ham, ro‘yxatdan o‘tkazish ularni e’lon qilib bo‘lgan bo‘ladi. Faqat aktivlarning ma’lumotlar makonlari va jamg‘armalarga mosligi hamda jamg‘armalar ichidagi komissiya, xarajatni qoplash va qaytim qiymatlari maxfiy qoladi.

Har bir to‘plamga yana ikkita cheklov tegishli:

- Homiy yakunlashdan oldin istalgan vaqtda, hatto Commit sertifikatlari mavjud bo‘lganidan keyin ham, to‘plamni bekor qilishi mumkin. Tomonlardan biri bilan til biriktirishi mumkin bo‘lgan homiyni qabul qilmang.
- Hisob-kitob jamg‘armasidan oddiy hisob balansiga chiqish yo‘li yo‘q. Jamg‘armadagi taklif hajmi boshqaruv uni faollashtirganda belgilanadi.

## Joylashtirish talablari {#deployment-requirements}

To‘plam bo‘yicha hisob-kitob qilishdan oldin operatorlarga quyidagilarning barchasi kerak:

1. har bir ishtirok etuvchi ma’lumotlar makoni uchun aynan to‘rtta validator; ularning BLS konsensus kalitlari va egalik isbotlari har xil bo‘lishi kerak
2. har bir ishtirok etuvchi marshrut uchun to‘plamda ko‘rsatilgan balandlikda aniqlangan, reyestrga yakuniy yozilgan yo‘lak yozuvi
3. har bir ma’lumotlar makonida `ActivatePrivateSettlementPoolV1` orqali faollashtirilgan va boshqaruv tomonidan belgilangan maxfiy hisob-kitob jamg‘armasi
4. jamg‘arma ishlatadigan va yakunlangan maxfiylik siyosati ruxsat bergan maxfiy yozuv isboti implementatsiyasi
5. boshqaruv tomonidan belgilangan kamida bitta mahalliy `PrivateSettlementAuditPolicyV1`; unda auditorning alohida imzolash va gibrid shifrlash kalitlari, kalit epoxasi, balandlik bo‘yicha amal qilish oralig‘i, kapsulani to‘ldirish sinfi va tasdiqlash chegarasi bo‘lishi kerak
6. boshqaruv belgilagan saqlash muddati uchun yetarli maxfiy yordamchi ma’lumotlar ombori
7. ro‘yxatdan o‘tkazish va yakunlash tranzaksiyalarini yuboradigan hamda ularning tarmoq komissiyalarini to‘laydigan neytral homiy hisobi

Auditor validatorni ham ishlatishi mumkin, lekin konsensus, auditor imzosi va auditor shifrlashi uchun alohida kalitlardan foydalanishi shart. Foydalanishdan chiqarilgan shifr ochish kalitlarini tartibga soluvchi talab qilgan saqlash muddati davomida saqlang yoki ularni foydalanishdan chiqarishdan oldin kapsula kalitlarini qayta o‘rashni boshqaruv orqali tasdiqlating va sinab ko‘ring.

To‘rt validatorning vakolati mijoz bergan ma’lumotga emas, balki zanjir holatiga tayanadi. Manifestdagi `authority_context_height` balandligida har bir validator yo‘lak va ma’lumotlar makonining aniq tartiblangan a’zolar ro‘yxatini hamda faol yo‘lak inkarnatsiyasini konsensus holatidan aniqlaydi, aniqlangan balandlik mos kelishini talab qiladi va to‘rtta BLS kaliti bilan egalik isbotlarini tekshiradi. Yuklash, Prepare va yakuniy kvitansiyani qabul qilishning barchasi aynan shu tarixiy vakolatdan foydalanadi.

Jamg‘armani faollashtirish yoki almashtirish uchun `CanEnactGovernance` ruxsati kerak. Ularning hech birini genezis blokida bajarib bo‘lmaydi, chunki marshrut oldingi blok bo‘yicha aniqlanadi.

## Zanjir siyosatini belgilash {#set-the-chain-policy}

Qabul qilish cheklovlari tugun konfiguratsiyasi emas, balki zanjir holatidir. Ular `private_settlement_policy_v1` maxsus parametrida saqlanadi. Agar parametr bo‘lmasa, har bir tugun quyidagi o‘rnatilgan V1 cheklovlaridan foydalanadi:

| Cheklov | O‘rnatilgan qiymat | Ma’nosi |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | Bitta to‘plamdagi qismlarning eng ko‘p soni |
| `max_expiry_blocks` | 7,200 | To‘plamning kontekst balandligidan muddati tugashigacha bo‘lgan eng uzun oraliq |
| `audit_timeout_blocks` | 1,200 | Audit tasdig‘i uchun ajratilgan bloklar |
| `prepare_timeout_blocks` | 1,200 | Prepare uchun ajratilgan bloklar |
| `commit_timeout_blocks` | 1,200 | Commit uchun ajratilgan bloklar |
| `capsule_padding_classes` | `0b1111` | Ruxsat etilgan kapsula o‘lchamlari: 4, 16, 64 va 256 KiB |
| `max_proof_bytes` | 8 MiB | Eng katta isbot |
| `max_capsule_bytes` | 1 MiB | To‘liq kodlangan eng katta audit kapsulasi |
| `max_carrier_bytes` | 4 MiB | Homiy imzolagan eng katta to‘liq tranzaksiya |
| `sidecar_retention_blocks` | 1,000,000 | Validatorlar shifrlangan materialni saqlaydigan bloklar soni |
| `min_auditor_approvals` | 1 | Audit siyosati qo‘llashi mumkin bo‘lgan eng past tasdiqlash chegarasi |

Boshqaruv cheklovni `SetParameter` orqali o‘zgartiradi. Joriy cheklovlar rejalashtirilgan balandlikkacha kuchda qoladi; bu balandlik joriy cheklovlar ruxsat beradigan oxirgi muddat tugashidan keyin kelishi kerak. Ro‘yxatdan o‘tkazib bo‘lingan to‘plam o‘zi boshlangan cheklovlar asosida yakunlanishi yoki bekor qilinishi mumkin.

`max_capsule_bytes` butun `PrivateSettlementAuditCapsuleV1` tuzilmasining kanonik Norito kodlanishini cheklaydi: AAD, nonce, shifrmatn, vektor chegaralari, auditor identifikatorlari va har bir o‘ralgan DEK qatori. Bu faqat shifrmatnga tegishli cheklov emas. `max_carrier_bytes` esa faqat sertifikatlangan to‘plamni emas, balki homiy imzolagan to‘liq kanonik tranzaksiyani cheklaydi. Tarmoqning odatdagi tranzaksiya cheklovlari ham mustaqil yuqori chegara sifatida amal qiladi.

Har bir audit siyosati bitta to‘ldirish sinfini belgilaydi. Hamyon shu siyosatga tegishli har bir kapsulani bir xil o‘lchamgacha to‘ldiradi, shuning uchun o‘lcham summaga yoki izohga bog‘liq emas. Audit ma’lumotlari sinfga sig‘maydigan qism hamyon biror yozuvni band qilishidan oldin rad etiladi.

## Tugun sig‘imini sozlash {#set-node-capacity}

`[nexus.atomic_private_settlement]` bo‘limida faqat mahalliy saqlash va so‘rov cheklovlari turadi. Ular zanjir nimani qabul qilishini o‘zgartirmaydi:

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

Bular standart qiymatlar, unumdorlik bo‘yicha tavsiya emas. Har bir homiyga tegishli ikki qiymat Prepare sertifikati paydo bo‘lgunga qadar bitta homiy egallashi mumkin bo‘lgan yozuvlarni cheklaydi. `max_inflight_requests` homiy so‘rovlariga, validator va auditor so‘rovlariga hamda holatni ochiq o‘qishga alohida-alohida qo‘llanadi. Cheklovga yetgan tugun `503 private_settlement_overloaded` deb, bitta hisob band bo‘lsa `429 private_settlement_account_busy` deb, `Retry-After: 1` bilan birga javob beradi. Bu javoblarning hech biri to‘plam natijasi haqida biror narsa bildirmaydi.

## Hisob-kitob jarayoni {#settlement-workflow}

<FlowScene name="privateSettlement">

1. Hamyon har bir qismning isboti va shifrlangan tafsilotlarini shu qismning to‘rtta validatoriga yuboradi.
2. Auditor qism tafsilotlarining shifrini ochadi, ularni tekshiradi va tasdiqlaydi.
3. Har bir qo‘mita Prepare bosqichini sertifikatlaydi. Homiy to‘plamni ro‘yxatdan o‘tkazadi, global zanjir esa uni qulflaydi.
4. Har bir qo‘mita reyestrdagi qulflarni ko‘radi va Commit bosqichini sertifikatlaydi.
5. Bitta global tranzaksiya yo barcha qismlarni qo‘llaydi, yo hech birini.

</FlowScene>

Mijoz isbotlar va shifrlangan kapsulalarni mahalliy ravishda tuzadi. Isbotning maxfiy kirish ma’lumotlari nativ hamyon yoki nativ ishchi jarayon ichida qolishi shart; ularni ilova jurnallariga, Python obyektlariga, HTTP so‘rovlariga yoki doimiy muvofiqlashtirish yozuvlariga serializatsiya qilmang.

Kapsula va har bir auditor uchun DEK o‘ramining autentifikatsiyalangan ma’lumotlari aniq holatga biriktirilgan qo‘mita dayjesti va `authority_context_height` qiymatini, shuningdek tarmoq, yo‘nalish/inkarnatsiya, to‘plam, bosqich, siyosat, kalit davri va ochiq matn majburiyatini o‘z ichiga oladi. O‘ralgan kalitni boshqa tarkibga yoki vakolatning boshqa tarixiy kontekstiga ko‘chirib bo‘lmaydi.

So‘ngra koordinator har bir kanonik qism uchun quyidagi ketma-ketlikni bajaradi:

1. Dastlabki shifrlangan materialni to‘rtta validatorning hammasiga yuboring, ularning ulushlarini aniq 3/4 mavjudlik sertifikatiga birlashtiring va sertifikatlangan qismni yuklang.
2. Vakolatli auditor o‘z kapsulasini olsin va shifrini ochsin, ochiq bog‘lanishlarni qayta hisoblasin, mahalliy siyosatni qo‘llasin va tasdiq yuborsin.
3. To‘rtta validatordan Prepare ovozlarini so‘rang. Har bir validator ovoz berishdan oldin holat o‘zgarishini mustaqil tekshiradi va uni doimiy omborda tayyorlab qo‘yadi. Kanonik 3/4 Prepare sertifikatini o‘zgarishni tayyorlab qo‘ygan va javob bergan har bir validatorda doimiy saqlang.
4. Har bir qism Prepare sertifikatiga ega bo‘lgach, o‘zgarmas to‘liq Prepare to‘sig‘ini tuzing. Homiy uni global reyestrga `RegisterAtomicPrivateSettlementPrepareV1` orqali yuboradi. Bu tranzaksiya to‘plam yakunlanguncha, bekor qilinguncha yoki muddati tugaguncha uning har bir nullifikatori, chiqishi va oluvchisini qulflaydi. Tranzaksiya qo‘llanguncha kuting.
5. Kanonik 3/4 Commit sertifikatlarini so‘rang va doimiy saqlang. Validator faqat o‘zining reyestr holatida ro‘yxatdan o‘tgan qulflar paydo bo‘lgandan keyin ovoz beradi.
6. Homiy sertifikatlangan to‘liq to‘plam bilan aynan bitta `FinalizeAtomicPrivateSettlementV1` ko‘rsatmasini o‘z ichiga olgan bitta tranzaksiyani imzolab yuborsin. Shu tranzaksiyada yo barcha qismlar qo‘llanadi, yo hech biri. Yakunlashdan oldin homiy buning o‘rniga `AbortAtomicPrivateSettlementV1` yuborishi mumkin.
7. Global yakuniylikka erishilguncha to‘plamning ochiq holati va kvitansiyasini so‘rab turing. Mahalliy yordamchi ma’lumotlar holatini o‘sha o‘zgarmas global yakuniy yozuv bilan solishtirib tasdiqlanmaguncha vaqtinchalik deb hisoblang.

Ro‘yxatdan o‘tkazish va yakunlash ikkita oddiy tranzaksiyadir, shuning uchun homiy har biri uchun tarmoq komissiyasini to‘laydi. Belgilangan bitta qism homiyning xarajatini maxfiy tarzda qoplashi mumkin, lekin faqat to‘plam bo‘yicha hisob-kitob amalga oshsa.

Koordinator qayta ishga tushsa, u doimiy saqlangan Prepare va Commit sertifikatlarini qo‘mita a’zolaridan qayta o‘qiydi. U hech qachon autentifikatsiya qilinmagan mahalliy keshdan sertifikatni qayta tuzmaydi.

Rust mijozi bu jarayonni quyidagi va boshqa metodlar orqali taqdim etadi: `certify_and_upload_private_settlement_legs_v1`, `prepare_private_settlement_bundle_v1`, `register_private_settlement_prepare_and_wait_v1`, `commit_private_settlement_bundle_v1` va `submit_private_settlement_bundle_v1`. Qayta ishga tushirishga chidamli muvofiqlashtirish `recover_or_prepare_private_settlement_bundle_v1` va `recover_or_commit_private_settlement_bundle_v1` metodlaridan foydalanadi. Qo‘mita va auditor chaqiruvlari rol uchun alohida ko‘rsatilgan kirish ma’lumotlarini talab qiladi; ular oddiy hisob imzolovchisidan qayta foydalanmaydi.

`AccountClient::private_settlement` tayyorlangan qismlar uchun aynan shu ketma-ketlikni bajaradi va doimiy jurnal yuritadi, shuning uchun qayta ishga tushgan jarayon o‘sha to‘plamni davom ettiradi. [`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_private_settlement/README.md) kreyti uning oldiga nativ isbotlash, yozuvlarni shifrlangan holda saqlash va tiklashni qo‘shadi. Undagi `OneCallPrivateSettlementOperation` hisob-kitobni faqat yakunlovchi blokni mahkamlangan genezisga nisbatan tekshirgandan keyin qaytaradi.

## Auditor siyosatini xavfsiz almashtirish {#rotate-an-auditor-policy-safely}

Maxfiylik bo‘yicha boshqaruv ruxsat bergan `RotatePrivateSettlementPoolPolicyV1` ko‘rsatmasidan foydalaning. U joriy boshqaruv dayjestini aniq ko‘rsatishi, marshrut, jamg‘arma va aktivni bog‘lash kommitmentini o‘zgarishsiz saqlashi, boshqaruv tahririni bittaga oshirishi, qat’iy yangiroq kalit epoxasi hamda boshqa siyosat/boshqaruv dayjestlaridan foydalanishi va almashtirishni o‘z ichiga olgan blokda faollashishi kerak. Ro‘yxatdan o‘tgan biror to‘plam jamg‘armadan hali foydalanayotgan bo‘lsa, almashtirish rad etiladi. Jamg‘armaning oldingi chegarasi (frontier), ildizlari, nullifikatorlari, chiqishlari, takrorlanishdan himoya to‘plamlari va yakunlangan kvitansiyalari saqlanib qoladi. Almashtirish faollashadigan balandlikda o‘sha marshrut/jamg‘armaga tegishli kvitansiyani qo‘shmang; ko‘rsatma bunday chegaraviy holatni rad etadi.

Jamg‘armaning ochiq ko‘rinishi almashtirilgan siyosat tahrirlarining to‘liq shajarasini saqlab qoladi. Shuning uchun almashtirishdan oldin yakunlangan kvitansiya qayta ishga tushirishdan keyin ham haqiqiy qoladi va aynan shu kvitansiyani qayta yuborish idempotentligicha qoladi. Shajara tugallanmagan ishga ruxsat bermaydi: eski siyosatga tegishli bo‘lib, faollashtirish chegarasidan o‘tib qolgan har qanday to‘plam global holat o‘zgarmasidan oldin xavfsiz tomonga og‘ib rad etiladi. Saqlangan kapsulalarni ochish uchun kerak bo‘lgan har bir eski shifr ochish kalitini saqlang yoki uni yo‘q qilishdan oldin boshqaruv tasdiqlagan va sinovdan o‘tgan kapsula kalitlarini qayta o‘rash jarayonini tugating.

## Torii marshrutlari guruhi {#torii-route-family}

Bu marshrutlar kanonik Norito so‘rov va javob obyektlaridan foydalanadi. Autentifikatsiyalangan va cheklangan javoblar maxfiy `no-store` kesh rejimidan foydalanadi.

| Amal | Metod va yo‘l | Chaqiruvchi |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| Jamg‘arma kontekstini o‘qish | `POST /v1/nexus/private-settlements/context/{height}` | kanonik hisob imzosi |
| Qismni yuklash | `POST /v1/nexus/private-settlements/legs` | kanonik hisob imzosi |
| Mavjudlik ulushi | `POST /v1/nexus/private-settlements/legs/availability-shares` | kanonik hisob imzosi |
| Prepare ovozi | `POST /v1/nexus/private-settlements/phases/prepare-votes` | kanonik hisob imzosi |
| Commit ovozi | `POST /v1/nexus/private-settlements/phases/commit-votes` | kanonik hisob imzosi |
| Bosqich QC sertifikatini saqlash | `POST /v1/nexus/private-settlements/phases/certificates` | kanonik hisob imzosi |
| Bosqich QC sertifikatlarini tiklash | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | manifest homiysi |
| Qism holati | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | kanonik hisob imzosi |
| Qo‘mita uchun isbot | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | aynan shu ro‘yxatdagi validator |
| Saqlangan isbot | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | aynan ro‘yxatdagi validator |
| Audit kapsulasi | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | boshqaruv tomonidan belgilangan auditor |
| Saqlangan kapsula | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | boshqaruv tomonidan belgilangan auditor |
| Auditor tasdig‘i | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | boshqaruv belgilagan auditor |
| Tranzaksiyani yuborish | `POST /v1/nexus/private-settlements/bundles` | manifestdagi homiy |
| To‘plam holati | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | ochiq |
| Kvitansiya yoki bekor qilish | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | ochiq |

Ochiq holat va kvitansiya API interfeyslari faqat hujjatlashtirilgan ochiq maydonlarni ko‘rsatadi. Xususan, oddiy qism holati tasdiqlar sonini ham, boshqaruv belgilagan auditorlar chegarasini ham oshkor qilmaydi. Cheklangan o‘qishlar mavjud bo‘lmagan, ruxsat berilmagan va saqlash muddati tugagan materialni ataylab bir xil “mavjud emas” javob sinfiga birlashtiradi. Yuborish marshruti homiy bevosita imzolagan aynan bitta ro‘yxatdan o‘tkazish, yakunlash yoki bekor qilish ko‘rsatmasini qabul qiladi. Uning `202` javobida faqat to‘plam identifikatori, qabul qilish paytida kuzatilgan balandlik va tashuvchi tranzaksiya xeshi bo‘ladi; u navbatga qo‘yilgan bekor qilish allaqachon yakuniy deb da’vo qilmaydi. SDK to‘plamlari ikkala identifikator tekshiruv summasiga ega kanonik Norito `Hash` JSON literallari bo‘lishini, balandlik esa aniq ishorasiz 64 bitli butun son bo‘lishini talab qiladi; yetishmayotgan, ortiqcha, turi noto‘g‘ri, kanonik bo‘lmagan, tekshiruv summasi xato, manfiy, manfiy nol, kasrli yoki to‘lib ketgan maydonlar rad etiladi. Ishonchli yakuniy holat uchun to‘plam holatidan yoki kvitansiyadan foydalaning. Bu tugunda yakuniy yozuv bo‘lmasa, kvitansiya marshruti 200 holati bilan `Pending` javobini beradi; bu to‘plam mavjudligini ko‘rsatmaydi. Holat kodi ham aniq bo‘lishi shart: tashuvchi tranzaksiyani qabul qilish marshruti `202` talab qiladi, V1 maxfiy hisob-kitobning boshqa barcha muvaffaqiyatli javoblari esa `200` talab qiladi. Mijozlar boshqa muvaffaqiyatli `2xx` kodlarini interfeys kelishuvidan chetlanish sifatida rad etadi va kutilmagan javob tanasini mijoz xatolarida takrorlamaydi. Ular serverning rad etish kodini faqat u `[A-Za-z0-9_.:-]{1,128}` ga mos kelganda ko‘rsatadi va javobni tahlil qilish/tekshirish sabablarini tashlab yuboradi; shunda javob tanasining mazmuni yoki hujumchi tanlagan JSON maydon nomlari sabablarni yozadigan jurnallarda qayta paydo bo‘lmaydi.

## Nosozlik va tiklash {#failure-and-recovery}

Auditor tasdiqlari yo‘q yoki eskirgan bo‘lsa, validator ovozlari uchtadan kam bo‘lsa, ildizlar yoki epoxalar noto‘g‘ri bo‘lsa, nullifikatorlar takrorlansa, isbotlar yoki kapsulalar almashtirib qo‘yilgan bo‘lsa, qismlar tartibi kanonik bo‘lmasa, to‘plam muddati tugagan bo‘lsa yoki xarajatni qoplash shartlari mos kelmasa, global holat o‘zgarishidan oldin rad etiladi. Commit sertifikatlari maxfiy holatni hech qachon o‘zgartirmaydi.

Validatorlar yordamchi fayllar, tayyorlab qo‘yilgan holat o‘zgarishlari va bosqich sertifikatlarini fsync bilan diskka tushirgandan keyingina ularni tasdiqlaydi. Qayta ishga tushganda ular band qilishlarni kanonik doimiy yozuvlardan qayta tiklaydi, so‘ngra o‘zgarmas global kvitansiyalar, bekor qilish belgilari yoki muddat tugashi bilan solishtiradi. Nazorat ostidagi solishtirish jarayoni solishtiriladigan yakuniy nomzod bo‘lmaganda ham sinxron kuzatilgan ishonchli balandlikda saqlash muddati tugagan yakuniy yozuvlarni tozalaydi, tozalash xatosida esa xavfsiz tomonga og‘ib to‘xtaydi. Tayyorlab qo‘yilgan qulflarni faqat ishonchli global yakuniy yozuv bo‘shatadi. Aynan bir xil yakunlangan kvitansiyani qayta yuborish idempotentdir; unga zid qayta yuborish deterministik tarzda rad etiladi.

Band qilish identifikatori to‘liq marshrutni o‘z ichiga oladi. Nullifikatorlar `(route, pool_id, nullifier)` dan, chiqishlar esa `(route, pool_id, commitment)` dan foydalanadi. Boshqa marshrutdagi teng yashirin qiymatlar mustaqildir; aynan bir marshrutdagi to‘qnashuv esa qayta ishga tushirishdan keyin ham qulflangan holda qoladi. To‘plam jamg‘armaning boshini band qilmaydi. Qism ko‘pi bilan 1,024 epoxa oldingi saqlangan ildizga nisbatan isbotlanadi va to‘plam yakunlanganda validatorlar uning chiqishlarini joriy daraxtga qo‘shadi, shuning uchun oraliqda boshqa to‘plamlar ham o‘sha jamg‘armada hisob-kitob qilishi mumkin.

Ekspluatatsiya ogohlantirishlarida faqat to‘plam, marshrut, bosqich, dayjest, balandlik va sabab sinfining mazmuni yashirin maydonlaridan foydalaning. Shifri ochilgan kapsulalar, hisob yoki aktiv identifikatorlari, summalar, izohlar, ko‘rish kaliti ma’lumotlari, isbotning maxfiy kirish ma’lumotlari yoki tahlil qiluvchi dastur foydali yuklarini hech qachon jurnallarga, hodisalarga, metrika yorliqlariga yoki trassirovka oraliqlariga joylamang.

## Narx bo‘yicha hisob-kitob qilish {#settle-at-a-price}

Narxli hisob-kitob ikki valyutani bitta likvidlik provayderi narxlar kitobidagi kurs bo‘yicha almashtiradi. Har bir valyuta o‘z ma’lumotlar makonida qoladi. Ochiq bayonotda jamg‘arma, yo‘nalish va bitim nechta narx oralig‘ini kesib o‘tgani ko‘rsatiladi. Unda ikkala summa ham, provayder zaxiralari ham ko‘rsatilmaydi.

Bu `/v1/nexus/private-swaps/` ostidagi alohida ko‘rsatmalar va marshrutlar to‘plamidir. Boshqaruv `iroha.private_swap.v1` bajarish muhiti qo‘shimchasini faollashtirmaguncha yoki tarmoqning imzolangan genezisi uni tanlamaguncha u faol emas. U ishlab chiqarish muhiti uchun tasdiqlanmagan.

## Haqiqiy mablag‘dan oldingi tasdiqlash {#qualification-before-real-value}

Repozitoriydagi testlar buni ishlab chiqarish muhiti uchun tasdiqlangan CBDC hisob-kitob tizimiga aylantirmaydi. Joylashtirmoqchi bo‘lgan aynan o‘sha yig‘ma va konfiguratsiya uchun kamida quyidagilarni to‘plang:

- isbot, kapsula, siyosat, kalitlarni almashtirish, xarajatni qoplash va qayta yuborish bo‘yicha hujumni taqlid qiluvchi sinov holatlari
- rejalashtirgan har bir ishtirokchilar soni uchun to‘rt validatorli haqiqiy qo‘mitalar, validator va koordinatorning qayta ishga tushishi, xabarlar yo‘qolishi va tarmoq bo‘linishlari bilan
- Torii, tugunlararo trafik, bloklar, ombor, holat nusxalari, hodisalar, jurnallar va telemetriya bo‘yicha ma’lumot sizib chiqishi tahlili
- mo‘ljallangan apparatda o‘lchangan kechikish va resurs sarfi
- isbot munosabati, audit kapsulasi va xarajatni qoplash bog‘lanishlari hamda ma’lumotlar makonlari o‘rtasidagi holat mashinasining mustaqil tekshiruvi

[Protokol spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement.md) va [tahdidlar modeli](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement_threat_model.md) farazlarni hamda relizning hali bajarilmagan talablarini bayon qiladi.
