---
translation_locale: uz
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# To‘lovlar {#payments}

Iroha pulni bitta atomik qadamda ko‘chira oladi, uning ko‘chganini ikkala tomonga isbotlay oladi va keyinroq uni dastlabki to‘lov hisobidan qaytara oladi. Bu sahifada o‘rnatilgan to‘lov ko‘rsatmasi, kvitansiyalar, mablag‘ni qaytarish, komissiyalar, to‘lov QR kodlari, ISO 20022 ko‘prigi va oflayn hamyonlar yoritilgan.

Vazifaga mos vositani tanlang:

| Nima qilmoqchisiz | Nimadan foydalanish kerak |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Kuzatiladigan hisob-fakturasiz aktivni bir marta ko‘chirish | [`Transfer`](/uz/blockchain/instructions.md) ko‘rsatmasi |
| Hisob-fakturani aynan bir marta to‘lash va kvitansiyani saqlash | Bitta ko‘chirishli `SettleAtomic` |
| Ko‘p kishiga to‘lash yoki aktivlarni ayirboshlash: yo hammasi, yo hech biri | Bir nechta ko‘chirishli `SettleAtomic` |
| Shart bajarilguncha mablag‘ni ushlab turish | Eskrou qismi bor `SettleAtomic` yoki [o‘rnatilgan eskrou](/uz/blockchain/escrow.md) |
| Tomonlar va summalarni yashirish | [Atomik maxfiy hisob-kitob](/uz/get-started/atomic-private-settlement.md) |
| ISO 20022 formatida ishlaydigan bank tizimini ulash | [ISO 20022 ko‘prigi](#accept-iso-20022-messages) |
| Tarmoqsiz telefondan telefonga to‘lash | [Oflayn hamyonlar](#pay-offline), ishlab chiqarish muhiti uchun tasdiqlanmagan |

`SettleAtomic` to‘lovlari ochiq. Ma’lumotlar makonini o‘qiy oladigan har kim to‘lovchini, oluvchini, aktivni, summani va biznes havolasini ko‘radi.

## SettleAtomic bilan to‘lash {#pay-with-settleatomic}

`SettleAtomic` — to‘liq to‘lov topshirig‘ini tashiydigan bitta ko‘rsatma:

| Maydon | Ma’nosi |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | To‘lovni bajarishi kerak bo‘lgan tarmoq |
| `settlement_id` | Biznes identifikatori: `owner` hisobi va `reference` |
| `movements` | 255 tagacha ko‘chirish; har birida manba balansi, oluvchi va summa bo‘ladi |
| `escrows` | Shartlari bajarilguncha qulflanadigan 16 tagacha summa |
| `expires_at_height` | To‘lov bajarilishi mumkin bo‘lgan oxirgi blok balandligi |
| `metadata` | Imzo qamrab oladigan qo‘shimcha ma’lumotlar |

Topshiriqda kamida bitta ko‘chirish yoki eskrou bo‘lishi kerak. Reyestr biror balansni o‘zgartirishdan oldin har bir qismni tekshiradi, shuning uchun yo ularning hammasi qo‘llanadi, yo hech biri. Bundan uchta qoida kelib chiqadi:

- Har bir manba o‘z to‘lovlarini topshiriqdan oldingi balansi hisobidan qoplay olishi kerak. O‘sha topshiriqda olingan pul bilan boshqa ko‘chirishni to‘lab bo‘lmaydi.
- Har bir oluvchi hisob allaqachon mavjud bo‘lishi kerak.
- Ko‘chirishlar manba va oluvchi bo‘yicha saralangan va takrorlarsiz bo‘lishi kerak. JavaScript tuzuvchisi ularni siz uchun saralaydi.

Bu JavaScript misoli hisob-faktura uchun 12.5 birlik miqdorida to‘lov tuzadi:

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### Har bir to‘lovga biznes identifikatorini berish {#give-each-payment-a-business-identity}

`settlement_id` hisob-faktura yoki buyurtma kabi biznes hodisasini nomlaydi. Uning `owner` qiymati shu topshiriqda to‘lovchi hisob bo‘lishi kerak; yakka to‘lovda bu to‘lovchining o‘zi. Ikki to‘lovchi bir xil `reference` dan ziddiyatsiz foydalanishi mumkin.

Muvaffaqiyatli to‘lov o‘z identifikatorini butunlay sarflab bo‘ladi. Qayta urinishni aynan shu xavfsiz qiladi:

- Xuddi shu to‘lovni yana yuborsangiz, reyestr nusxani `AlreadySettled` deb rad etadi va dastlabki to‘lov blokini ko‘rsatadi.
- Identifikatorni boshqa summa, oluvchi yoki amal qilish muddati bilan qayta ishlatsangiz, u `ConflictingIntent` deb rad etiladi.

Rad etilgan nusxa pul ko‘chirmaydi. To‘lovchi imzolagan, bitta ko‘chirishdan iborat va eskrousiz to‘lovda nusxa uchun komissiya ham olinmaydi.

Biznes havolasini summa yoki oluvchi asosida tuzmang. Aks holda o‘zgargan topshiriq yangi identifikator oladi va mijoz ikki marta to‘lab qo‘yishi mumkin.

### Bir nechta hisobdan to‘lash {#pay-from-more-than-one-account}

Imzolovchi faqat o‘z balanslaridan mablag‘ yecha oladi. Qolgan har bir to‘lovchi avval imzolovchiga `CanExecuteSettlement` ruxsatini berib, rozilik bildirishi kerak. Ruxsatda aniq balans, hisob-kitob identifikatori va to‘liq topshiriqning xeshi ko‘rsatiladi. Biror shart o‘zgarsa, xesh ham o‘zgaradi va ruxsat amal qilmaydi. To‘lovchi topshiriq bajarilgunga qadar ruxsatni bekor qilishi mumkin.

JavaScript tilida `settleAtomicIntentHash` tasdiqlanadigan xeshni qaytaradi.

### Shart bajarilguncha pulni qulflash {#lock-money-until-a-condition-is-met}

Eskrou qismi manbadan mablag‘ni yechadi va summani reyestr saqlovida ushlab turadi. Ko‘rsatilgan tasdiqlovchi hisoblar shartlarni tasdiqlaganda uni benefitsiar oladi. Agar ular `expires_at_ms` gacha tasdiqlamasa, reyestr mablag‘ni manbaga qaytaradi. Shundan keyin eskrou har qanday [shartli eskrou](/uz/blockchain/escrow.md) kabi ishlaydi.

## Kvitansiyani olish va tekshirish {#get-and-verify-a-receipt}

Muvaffaqiyatli topshiriq aniqlangan ko‘chirishlar, topshiriq xeshi va u ochgan eskroular bilan doimiy `SettlementReceipt` yozadi. Muvaffaqiyatsiz topshiriq hech narsa yozmaydi. Kvitansiyani `FindSettlementReceiptById` so‘rovi bilan o‘qing. Uni hisob-kitob identifikatoridagi ega o‘qiy oladi. Boshqa har kimga shu hisob uchun `CanReadAccountData` yoki `CanReadAllLedgerData` kerak.

So‘rov javobi — bitta tugunning hisoboti. Tovarni jo‘natish yoki mijoz hisobiga mablag‘ yozishdan oldin to‘lovni o‘zingiz tekshiring. SDK to‘lov mijozlari ishonchli genezisingizdan to‘lovgacha bo‘lgan blok sertifikatlarini, so‘ng imzolangan tranzaksiyani, uning natijasini va komissiyasini tekshiradi. Faqat muvaffaqiyatli o‘tgan tekshiruv `VerifiedPaymentReceipt` qaytaradi.

`NativePaymentSession` bu jarayonni Rust, Node.js uchun JavaScript, Swift, Kotlin va Java tillarida boshqaradi. U global balansning to‘lovchining o‘zi imzolagan bitta ko‘chirishi uchun ishlaydi. U diskda shifrlangan jurnal yuritadi, shuning uchun favqulodda to‘xtash to‘lovni yo‘qotmaydi va takrorlamaydi:

| Amal | Nima qiladi |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | Avvalgi muvaffaqiyatni qidiradi. Topilmasa, ko‘pi bilan bitta yangi tranzaksiyani imzolaydi va yuboradi |
| `resume` | Allaqachon imzolangan tranzaksiya bilan davom etadi. Hech qachon yangisini imzolamaydi |
| `recover` | Faqat natijani tekshiradi. Hech narsani imzolamaydi va yubormaydi |

Taym-autdan keyin yangi to‘lov emas, `resume` yoki `recover` ni chaqiring. CLI ham xuddi shu amallarni taklif qiladi:

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

[CLI ma’lumotnomasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments) kirish fayllarini hamda `workflow-id`, `resume`, `recover` va `credit` buyruqlarini tavsiflaydi.

### Mijoz hisobiga bir marta yozish {#credit-a-customer-once}

Ko‘p mijozlar uchun to‘lov qabul qiladigan bank yoki do‘kon tekshirilgan kvitansiyani `PaymentInbox` ga uzatishi mumkin. U har bir to‘lov identifikatori uchun bitta kirim yozuvini saqlaydi, hatto bir xil dalil bir necha marta kelsa yoki xizmat qayta ishga tushsa ham. Saqlangan o‘sha yozuvni kirimning o‘zi deb hisoblang. Bunga qo‘shimcha ravishda alohida balansni oshirmang.

## To‘langan mablag‘ni qaytarish {#refund-a-payment}

Mablag‘ni qaytarishni oluvchi imzolaydi. Bu teskari yo‘nalishdagi yangi `SettleAtomic` to‘lovi bo‘lib, u dastlabki to‘lovga metama’lumotlari orqali bog‘lanadi:

| Turi | Metama’lumot kaliti | Summa |
| ------- | ------------------------------- | ------------------------------------------------------- |
| To‘liq | `native_payment_full_return` | Dastlabki summaning hammasi |
| Qisman | `native_payment_partial_return` | Dastlabki summadan kam, o‘zingiz belgilaydigan qism raqami bilan |

Reyestr dastlabki to‘lovning yana qanchasini qaytarish mumkinligini kuzatib boradi. Barcha bog‘langan qaytarishlar jami hech qachon undan oshmaydi, hatto bir nechtasi bitta blokka tushsa ham. Har bir qaytarish o‘z kvitansiyasini oladi, dastlabki kvitansiya esa o‘zgarmaydi.

Bog‘langan qaytarishlar faqat to‘lovchining o‘zi bevosita imzolagan, bitta global balansga oid to‘lov uchun mumkin. Paketlar, eskroular va aqlli shartnomalardan qilingan to‘lovlar uchun mumkin emas. To‘lovchiga oddiy o‘tkazma bilan qaytarish ishlaydi, lekin reyestr uni dastlabki to‘lovga bog‘lamaydi.

JavaScript, Swift, Kotlin va Java to‘liq qaytarishlarni `fullReturn` bilan tuzadi. Rust SDK ikkala turni ham `NativePaymentFullReturnRequest` va `NativePaymentPartialReturnRequest` bilan tuzadi.

## Komissiyalarni to‘lash {#pay-the-fees}

Tarmoq har bir tranzaksiya uchun komissiya olishi mumkin. Imzolovchi kim to‘lashini va ko‘pi bilan qancha undirilishi mumkinligini ko‘rsatadi:

1. Imzolanmagan tranzaksiyani `POST /v1/fees/quote` ga yuboring. Tugun har bir to‘lov turi uchun komissiyani qaytaradi.
2. Smetani tranzaksiyaga imzolanadigan eng yuqori summalar sifatida ko‘chiring. Reyestr hech qachon siz imzolaganingizdan ko‘p undirmaydi.
3. Imzolang va yuboring. Haqiqiy komissiya tranzaksiya natijasida ko‘rinadi.

To‘lovchi imzolovchining o‘zi yoki homiy bo‘ladi. Homiy byudjet va qoidalarga ega g‘aznani mablag‘ bilan ta’minlaydi, shundan so‘ng dasturga qo‘shilgan foydalanuvchilar komissiya to‘lamaydi. [Maxfiy ma’lumotlar makoni uchun komissiyalarga homiylik qilish](/uz/get-started/private-dataspace-fee-sponsor.md) sahifasiga qarang.

Tarmoq bitta chakana aktivdagi to‘lovlar uchun alohida tekshirish komissiyasini ham olishi mumkin. Buning uchun avval [SORA Parlamenti](/uz/blockchain/governance.md) uning siyosatini kuchga kiritishi kerak. Siyosat ro‘yxatdan o‘tgan har bir hamyon bir oyda nechta to‘lovni bepul qilishi mumkinligini, har bir keyingi to‘lov narxini va o‘rtacha balansga bog‘liq oylik xizmat haqini belgilaydi. Aniq komissiyani `POST /v1/validation-fee/quote` dan oling.

## QR kod bilan to‘lov so‘rash {#request-a-payment-with-a-qr-code}

To‘lov so‘rovining QR kodi oluvchi va tarmoqni, shuningdek, aktiv, summa va qisqa tavsifdan istalganini tashiydi. Rust, JavaScript, Kotlin va Swift SDK to‘plamlari bir xil formatni o‘qiydi va yozadi. JavaScript tilida bu funksiyalar `encodePaymentQrV1` va `decodePaymentQrV1` deb ataladi.

So‘rov imzolanmagan. U o‘zini kim yaratgani haqida hech narsani isbotlamaydi. Hamyon tarmoq o‘zinikiga mos kelishini tekshirishi, foydalanuvchiga oluvchi, aktiv, summa va komissiyalarni ko‘rsatishi hamda tavsifni ishonchsiz matn deb hisoblashi kerak.

## ISO 20022 xabarlarini qabul qilish {#accept-iso-20022-messages}

ISO 20022 — banklar to‘lovlar uchun ishlatadigan xabar formati. Tugun shu xabarlardan ikkitasini o‘rnatilgan to‘lovlarga aylantiradigan ko‘prikni ishga tushirishi mumkin:

| Xabar | Ma’nosi | Reyestrdagi natija |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | Banklar o‘rtasida mijozning kredit o‘tkazmasi | Bitta `SettleAtomic` |
| `pacs.009` | Moliya muassasalari o‘rtasidagi o‘tkazma | Bitta `SettleAtomic` |
| Boshqalar | Holat, qaytarish, bekor qilish, qimmatli qog‘ozlar, garov | Yozib qo‘yiladi, pul ko‘chmaydi |

Ko‘prik standart holatda o‘chirilgan. Uni `[torii.iso_bridge]` bo‘limida yoqing. Operator IBAN raqamlarini hisoblarga, valyutalarni aktivlarga moslaydi, har bir valyuta uchun eng katta summani belgilaydi hamda ishtirokchi muassasalarni imzolash kalitlari bilan ro‘yxatga kiritadi. O‘rnatilgan profillar xabarlarni `generic-iso20022`, `swift-cbpr-plus`, `fedwire-funds`, `sepa-sct-inst` yoki `securities-csd` qoidalari bo‘yicha tekshiradi.

Amalda uchta jihat eng muhim:

- **Qabul qilindi degani to‘landi degani emas.** Ko‘prik xabarni saqlab qo‘yganda `202 Accepted` deb javob beradi. Xabar holatini uning tranzaksiyasi yakunlanguncha so‘rab turing va kimningdir hisobiga mablag‘ yozishdan oldin kvitansiyani tekshiring.
- **Ko‘prik roziliksiz pul ola olmaydi.** U o‘z hisobi bilan imzolaydi. Qarzdor boshqa hisob bo‘lsa, o‘sha hisob avval aynan shu topshiriq uchun `CanExecuteSettlement` ruxsatini berishi kerak.
- **`pacs.004` qaytarish xabari faqat hisobotdir.** U to‘lovchiga mablag‘ni qaytarmaydi. Bog‘langan qaytarishni ham yuboring.

Profil xabarlarni tekshiradi. U tugunni Swift, Fedwire yoki SEPA tizimiga ulamaydi. Marshrutlar va majburiy maydonlar uchun [ISO 20022 ma’lumotnomasiga](/uz/reference/torii-endpoints.md#iso-20022-bridge) qarang.

## Savdo bitimlari bo‘yicha hisob-kitob {#settle-trades}

Bu ko‘rsatmalar savdo bitimining ikkala tomoni bo‘yicha hisob-kitobni birga bajaradi. Ularning har biriga mablag‘i yechiladigan har bir hisobning aynan shu bitim uchun roziligi kerak:

| Bitim | Ko‘rsatma | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| To‘lov evaziga yetkazib berish | `DvpIsi` | `iroha app settlement dvp` |
| To‘lov evaziga to‘lov | `PvpIsi` | `iroha app settlement pvp` |
| Orakul kursi bo‘yicha valyuta ayirboshlash | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| Repo bitimi | `RepoIsi`, `ReverseRepoIsi` | `iroha app repo` |
| Obligatsiya kuponlari va qaytarib olish | `RegisterBond`, `RecordBondCashflow` va boshqalar | Yo‘q |

Valyuta ayirboshlash to‘lov yo‘nalishi orqali o‘tadi: bu ikki aktiv, kurs manbasi, zaxira egasi hamda bitta to‘lov va vaqt oralig‘i uchun cheklovlarni ko‘rsatadigan, boshqaruv tomonidan belgilangan siyosat. Uni o‘zgartirish uchun hisobga `CanSetFxCorridorPolicy` kerak.

[Qayta sotib olish shartnomalari](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md) va [obligatsiyalar](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md) spetsifikatsiyalarida ularning to‘liq qoidalari berilgan.

## Oflayn to‘lash {#pay-offline}

Kagemusha — tarmoqsiz telefondan telefonga to‘lash uchun hamyon protokoli. U hisobdan yuklab olingan naqd pul kabi ishlaydi.

::: warning
Kagemusha tugunda hamda Kotlin va Swift SDK to‘plamlarida implementatsiya qilingan, lekin ishlab chiqarish muhiti uchun tasdiqlanmagan. To‘liq jarayon hali haqiqiy telefonlarda haqiqiy isbotlar bilan sinovdan o‘tkazilishi kerak va uning isbot tizimi mustaqil tekshiruvni tugatmagan. Haqiqiy qiymat yuklamang.
:::

<FlowScene name="offlinePayment">

1. To‘lovchi onlayn paytida hisobdan qiymat yuklaydi.
2. Oluvchining telefoni to‘lov so‘rovini ko‘rsatadi.
3. To‘lovchining telefoni isbot bilan to‘lovni qaytaradi. Oluvchining telefoni uni tarmoqsiz tekshiradi.
4. Oluvchi keyinroq onlayn bo‘ladi va qiymatni hisobga tushiradi.

</FlowScene>

1. **Ro‘yxatdan o‘tish.** Telefon onlayn paytida o‘zining himoyalangan apparat qismida to‘lov kalitini yaratadi. Emitent ishlab chiqaruvchining apparat tasdiqnomasini tekshiradi va hamyon uchun guvohnomani imzolaydi. Operator bu xizmatni `torii.kagemusha_enrollment` bilan yoqadi.
2. **Yuklash.** Reyestr summani hisobdan zaxiraga ko‘chiradi va yuklash kvitansiyasini yozadi. Shundan keyin hamyon bu summani oflayn sarflashi mumkin.
3. **To‘lash.** Oluvchining telefoni aynan shu to‘lovchi va summa uchun so‘rov tuzadi. To‘lovchi uni tasdiqlaydi va uning telefoni qiymat haqiqiy yuklashlardan kelgani hamda ilgari sarflanmaganining nol bilimli isboti bilan to‘lovni qaytaradi. Oluvchining telefoni isbotni o‘zi tekshiradi va kirim kvitansiyasi bilan javob beradi. Hech qanday server qatnashmaydi.
4. **Hisobga tushirish.** Qiymatni saqlayotgan har kim onlayn bo‘lib, uni yana hisob balansiga aylantirishi mumkin. Zaxira har bir tushirishni bir marta to‘laydi.

Telefon mahalliy isbot qadamini tugatgach, olingan qiymatni yana oflayn sarflash mumkin. Qo‘ldan qo‘lga o‘tishlar soni cheklanmagan.

Quyidagi cheklovlarni tushunib oling:

- **To‘lov to‘lovchining telefoni uni yakunlaganda uzil-kesil bo‘ladi.** Bekor qilish, taym-aut yoki mablag‘ni qaytarish yo‘q. Aloqa uzilsa, to‘lovchi faqat o‘sha to‘lovni o‘sha oluvchiga qayta yuborishi mumkin.
- **Xavfsizlik telefonga bog‘liq.** Ikki marta sarflashdan himoya ishlab chiqaruvchining root qilinmagan va jailbreak qilinmagan operatsion tizimi hamda ishlayotgan himoyalangan apparat qismi mavjud deb hisoblaydi. Tasdiqnoma ro‘yxatdan o‘tish paytida tekshiriladi. U keyinroq egallab olingan telefonni himoya qilmaydi.
- **Har bir aktivga avval zaxira hisobi kerak.** Bu hisob o‘zini zaxira sifatida ro‘yxatdan o‘tkazadi va unga shu aktiv uchun `CanManageKagemushaWallet` kerak. Ro‘yxatdan o‘tkazish doimiydir.

Yuklash va tushirish oddiy reyestr yozuvlaridir: hisob, aktiv va summa ochiq. Telefonlar o‘rtasidagi to‘lov reyestrga yuborilmaydi, lekin u anonim emas. Telefonlar hamyon identifikatorlarini va har bir hisob identifikatorining xeshini almashadi, shuning uchun har bir tomon o‘zi allaqachon biladigan hisobni tanib olishi mumkin.

### Ma’lumotlarni telefonlar o‘rtasida uzatish {#move-data-between-phones}

Telefonlar bu xabarlarni QR kod, NFC yoki yaqin masofadagi ulanish orqali almashishi mumkin. Petal Stream — yana bir usul: bir ekran ijro etadigan, boshqa telefonning kamerasi esa o‘qiydigan, olcha gulbarglaridan iborat animatsiyali kod. Kamera istalgan kadrdan boshlashi va kadrlarni o‘tkazib yuborishi mumkin, chunki oqim tiklash ma’lumotlarini uzluksiz yuborib turadi. Oluvchidan javob kerak emas.

Petal Stream istalgan kichik foydali yukni tashiydi; oluvchining standart sozlamalarida bu ko‘pi bilan 65,536 bayt. U faqat uzatish xatolarini tekshiradi. U shifrlamaydi va imzolamaydi, shuning uchun ekranni suratga olgan har kim foydali yukni o‘qiy oladi.

Uni Rust, Kotlin, Swift, JavaScript, Python va C# kutubxonalari implementatsiya qiladi. CLI yordamida sinab ko‘ring:

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## Tegishli sahifalar {#related-pages}

- [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md)
- [Atomik maxfiy hisob-kitob](/uz/get-started/atomic-private-settlement.md)
- [O‘zaro moslik](/uz/blockchain/interoperability.md)
- [Firibgarlik monitoringi](/uz/guide/security/fraud-monitoring.md)
- [O‘rnatilgan hisob-kitob spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [To‘lov QR spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Petal Stream spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
