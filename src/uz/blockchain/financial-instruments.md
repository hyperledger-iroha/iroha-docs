---
translation_locale: uz
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Moliyaviy instrumentlar {#financial-instruments}

Iroha keng tarqalgan moliyaviy ish jarayonlari uchun o‘rnatilgan ko‘rsatmalarga ega. Siz ikki aktivni xavfsiz almashtirishingiz, obligatsiya chiqarishingiz, garov evaziga naqd pul qarz olishingiz, obuna uchun to‘lov undirishingiz yoki hisob nimani yuborishi mumkinligini cheklashingiz mumkin. Qoidalarga rioya etilishini reyestr ta’minlaydi, shuning uchun ular uchun aqlli shartnoma kerak emas.

| Instrument | Vazifasi | Standart ijrochida |
| --- | --- | --- |
| [Hisob-kitob](#settlement) | Bir nechta balansni yo birga ko‘chiradi, yo umuman ko‘chirmaydi | Mavjud |
| [Obligatsiyalar](#bonds) | Qarz qog‘ozlarini chiqaradi, kuponlarni va so‘ndirish summasini to‘laydi | Mavjud |
| [Qayta sotib olish shartnomalari](#repurchase-agreements) | Belgilangan sanagacha garov evaziga naqd pul qarz beradi | Mavjud |
| [Aktiv o‘tkazmalarini nazorat qilish](#asset-transfer-controls) | Bitta hisobning aktivdan foydalanishini bloklaydi yoki cheklaydi | Mavjud |
| [Chakana kunlik limitlar](#retail-daily-limits) | Bir shaxsning barcha hisoblari bo‘yicha kunlik sarfini cheklaydi | Mavjud |
| [Obunalar](#subscriptions) | Hisobdan jadval bo‘yicha to‘lov undiradi | Mavjud |
| [NFT takliflari](#nft-offers) | NFT tokenini qat’iy narxda sotadi | Rad etiladi |
| [DeFi yozuvlari](#defi-records) | Xazinalar, bozorlar va niyatlar haqidagi yozuvlarni saqlaydi | Rad etiladi |
| [Maxfiy almashtirishlar](#private-swaps) | Ikki maxfiy valyutani jamg‘arma narxida almashtiradi | Faollashtirish kerak |

“Rad etiladi” tarmoq bu ko‘rsatmalarni qabul qiladigan [ijrochini](/uz/blockchain/permissions.md#runtime-validators) o‘rnatishi kerakligini bildiradi. “Faollashtirish kerak” tarmoq bu imkoniyatni genezisda tanlashi yoki boshqaruv orqali yoqishi kerakligini bildiradi. Mablag‘ni bitta tomon bilan yoki shart bajarilguncha qulflash uchun [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md) sahifasiga qarang.

## Hisob-kitob {#settlement}

Hisob-kitob balanslarni bitta atomik qadamda almashtiradi. Yo har bir harakat muvaffaqiyatli bajariladi, yo hech biri bajarilmaydi. Hech bir tomon birinchi bo‘lib yuborishi va ikkinchisiga ishonishi shart emas.

| Ko‘rsatma | Nima uchun ishlatiladi |
| --- | --- |
| `DvpIsi` | To‘lovga qarshi yetkazib berish (DvP): obligatsiya kabi bitta aktiv naqd pulga qarshi |
| `PvpIsi` | To‘lovga qarshi to‘lov (PvP): bir valyuta boshqasiga qarshi |
| `SettleAtomic` | Bitta qadamda 255 tagacha o‘tkazma va 16 tagacha [shartli eskrou](/uz/blockchain/escrow.md#conditional-escrow) |

### Rozilik {#consent}

Hisob-kitobni bitta hisob imzolaydi. DvP yoki PvP holatida bu birinchi qismning yuboruvchisidir. Nimadir to‘laydigan boshqa har bir hisob avval aniq shartlarga rozilik berishi shart. U buni `CanExecuteSettlement` ruxsati bilan qiladi, bu ruxsatda quyidagilar ko‘rsatiladi:

- hisob-kitob yechib olishi mumkin bo‘lgan balans
- hisob-kitob identifikatori
- to‘liq hisob-kitobning xeshi

Biror summa, hisob yoki aktiv o‘zgarsa, xesh ham o‘zgaradi va ruxsat endi mos kelmaydi. Hisob-kitob identifikatorida egasining hisobi va havola belgisi bo‘ladi va u faqat bir marta muvaffaqiyatli bajarilishi mumkin.

### Bitim bo‘yicha hisob-kitob qilish {#settle-a-trade}

<FlowScene name="settlement">

1. Xaridor va sotuvchi shartlar bo‘yicha kelishadi. Ikkalasi ham ulardan bir xil xeshni hisoblaydi.
2. Xaridor shu xesh uchun `CanExecuteSettlement` ruxsatini beradi.
3. Sotuvchi hisob-kitobni imzolaydi va yuboradi.
4. Qimmatli qog‘oz va naqd pul egalari bir qadamda almashadi. Bitta qism bajarilmasa, ikkalasi ham ko‘chmaydi.

</FlowScene>

Bu misolda sotuvchi 10 birlik qimmatli qog‘ozni yetkazib beradi va 1,000 birlik naqd pul oladi. Avval xaridor rozilik beradi, so‘ng sotuvchi hisob-kitob qiladi:

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

Standart reja avval yetkazib berish qismini bajaradi. Atomiklik har doim “yo hammasi, yo hech narsa” tamoyiliga bo‘ysunadi. CLI vositasida `iroha app settlement dvp` va `iroha app settlement pvp` bor. Kvitansiyani keyinroq o‘qish uchun `FindSettlementReceiptById` [so‘rovidan](/uz/reference/queries.md) foydalaning.

### FX to‘lov yo‘nalishlari {#fx-corridors}

FX to‘lov yo‘nalishi hisoblarga ikki valyutani zanjirdagi narx manbasidan olingan kurs bo‘yicha almashtirish imkonini beradi. Operator siyosatni `SetFxCorridorPolicy` bilan belgilaydi, eskrouni `FundFxCorridorEscrow` bilan mablag‘ bilan ta’minlaydi, hisoblar esa `SettleFxCorridor` bilan hisob-kitob qiladi. Standart ijrochi bu ko‘rsatmalarni qabul qiladi, lekin kursni e’lon qiladigan orakul ko‘rsatmalarini rad etadi. Shu sababli to‘lov yo‘nalishidan foydalanishdan oldin tarmoqqa orakul ko‘rsatmalarini qabul qiladigan ijrochi kerak.

## Obligatsiyalar {#bonds}

Obligatsiya — to‘lov jadvaliga ega sonli aktiv. Aktiv ta’rifi qimmatli qog‘ozning o‘zi, har bir butun birlik esa bitta obligatsiya qog‘ozidir. `RegisterBond` shartlarni biriktiradi: emitent, to‘lov agenti, to‘lov aktivi, nominal, kupon stavkasi, chiqarish va so‘ndirish sanalari hamda 400 tagacha pul oqimi.

Obligatsiyani tayyorlash uchun emitent kasr xonalari soni nol va balanslari global bo‘lgan aktiv ta’rifini ro‘yxatdan o‘tkazadi va butun taklif hajmini o‘z hisobiga zarb qiladi. Ro‘yxatdan o‘tkazilgandan keyin hech kim boshqa birlik zarb qila olmaydi.

Har bir kupon va yakuniy so‘ndirish bir xil qadamlardan o‘tadi:

| Qadam | Ko‘rsatma | Kim | Qachon |
| --- | --- | --- | --- |
| Egalarni qayd etish | `RecordBondCashflow` | Istalgan hisob | Qayd etish sanasidan boshlab. Har bir chaqiruv 512 tagacha yozuvni qamraydi; holat `Recorded` bo‘lguncha takrorlang. |
| Pulni kiritish | `FundBondCashflow` | To‘lov agenti yoki emitent | Qayd etilgandan keyin. Summa to‘lanishi kerak bo‘lgan jami summaga teng bo‘lishi shart. |
| Egasiga to‘lash | `ClaimBondCashflow` | Egasining o‘zi yoki uning nomidan to‘lov agenti | To‘lov sanasidan boshlab. |
| Yopish | `CloseBondCashflow` | To‘lov agenti | To‘lov sanasidan boshlab. Hali talab qilmagan egasi keyinroq ham talab qilishi mumkin. |

Qayd etish sanasidan boshlab egalar qayd etilguncha birliklarni ko‘chirib bo‘lmaydi. Eskroudagi birliklar eskrouni ochgan hisobga tegishli deb hisoblanadi. Emitentdagi birliklar daromad keltirmaydi. So‘ndirish talabi egasining birliklarini yo‘q qiladi.

Istisno holatlar uchun boshqa ko‘rsatmalar bor:

- `CallBond` shartlar ruxsat bersa, emitentga obligatsiyani muddatidan oldin so‘ndirish imkonini beradi.
- `DeclareBondDefault` to‘lov agentiga imtiyozli davrdan keyin o‘tkazib yuborilgan to‘lovni qayd etish imkonini beradi.
- `ReplaceBondPayingAgent` emitentga boshqa to‘lov agentini tanlash imkonini beradi.
- `RetireBondTreasuryUnits` emitentga o‘zidagi birliklarni yo‘q qilish imkonini beradi.

Shartlarda ISIN kabi identifikatorlar va yuridik hujjatning xeshi ham bo‘lishi mumkin. Kunlarni hisoblash qoidasi shunchaki yorliqdir: reyestr jadvaldagi summalarni to‘laydi va foizni hisoblamaydi.

Obligatsiyalarni `FindBondById` va `FindBonds` bilan yoki `GET /v1/bonds`, `GET /v1/bonds/{bond_id}` va `GET /v1/bonds/{bond_id}/entitlements` orqali o‘qing.

## Qayta sotib olish shartnomalari {#repurchase-agreements}

Qayta sotib olish shartnomasida (repo) bir hisob naqd pul qarz oladi va garov sifatida aktiv topshiradi. Muddat kelganda u naqd pulni foizi bilan qaytaradi va garovni qaytarib oladi. Garov qarz beruvchida yoki uchinchi hisobda, ya’ni kastodianda turishi mumkin.

| Ko‘rsatma | Kim | Ta’siri |
| --- | --- | --- |
| `RepoIsi` | Qarz oluvchi (*tashabbuskor*) | Naqd pul va garovni birga ko‘chiradi hamda shartnomani qayd etadi |
| `RepoMarginCallIsi` | Istalgan ishtirokchi | Marja tekshiruvini qayd etadi. U mablag‘ni ko‘chirmaydi. |
| `ReverseRepoIsi` | Muddat kelgandan boshlab istalgan ishtirokchi yoki shartlar ruxsat bersa, undan oldin qarz oluvchi | Naqd pulni foizi bilan qaytaradi va garovni qaytarib beradi |

Boshlashdan oldin qarz oluvchiga ikkita `CanExecuteSettlement` ruxsati kerak: biri naqd pul uchun qarz beruvchidan, ikkinchisi garovni keyinchalik chiqarish uchun uni saqlaydigan hisobdan.

Foiz muddat kelguncha o‘tgan haqiqiy kunlar soni va 360 kunlik yil asosida hisoblanadi hamda pastga yaxlitlanadi. Garov diskonti, marja tekshiruvi oralig‘i va muddatidan oldin qaytarish shartnomaning bir qismidir. Shartnoma identifikatoridan bir marta foydalanish mumkin va garovni muddat davomida almashtirib bo‘lmaydi.

CLI buyruqlari: `iroha app repo initiate`, `unwind`, `margin`, `list` va `get`. Ilovalar `GET /v1/repo/agreements` ni o‘qishi mumkin.

## Aktiv o‘tkazmalarini nazorat qilish {#asset-transfer-controls}

Aktiv ta’rifining egasi bitta hisob aktivdan qanday foydalanishini cheklashi mumkin:

| Ko‘rsatma | Ta’siri | Boshqa hisob uchun token |
| --- | --- | --- |
| `SetAssetTransferAvailability` | Kiruvchi va chiquvchi o‘tkazmalarni yoqadi yoki o‘chiradi | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | Chiquvchi o‘tkazmalarni bloklaydi yoki ularga ruxsat beradi | Yo‘q |
| `SetAssetTransferControl` | Kunlik, haftalik yoki oylik chiquvchi summani cheklaydi | `CanSetAssetTransferDailyLimit`, faqat kunlik limit uchun |
| `SetAssetHoldingLimit` | Hisob saqlashi mumkin bo‘lgan balansni cheklaydi | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` hisobning barcha cheklovlarini almashtiradi, shuning uchun har safar to‘liq ro‘yxatni yuboring. Davrlar UTC bo‘yicha hisoblanadi: kun yarim tunda, hafta esa dushanba kuni boshlanadi.

`SetAssetTransferAvailability` 0 dan boshlanadigan tahrir raqamini o‘z ichiga oladi. Boshqa o‘zgarish oldinroq kelgan bo‘lsa, tahrir farq qiladi va ko‘rsatma bajarilmaydi. Bu sozlama zarb qilish va yo‘q qilishga ta’sir qilmaydi.

Tokenlarning foydali yuki haqida [Ruxsat tokenlari](/uz/reference/permissions.md) sahifasiga qarang.

## Chakana kunlik limitlar {#retail-daily-limits}

Bitta hisobga qo‘yilgan kunlik limit bir nechta hisobi bor shaxsni to‘xtata olmaydi. Chakana kunlik limit shaxsning o‘ziga qo‘llanadi: uning barcha hisoblari har bir UTC kunida bitta umumiy summaga ega bo‘ladi.

1. `ActivateRetailDailyLimitV1` yangi aktiv ta’rifini uning limiti, shaxs identifikatorlarini beruvchi emitent va pul chiqaradigan hisob bilan birga ro‘yxatdan o‘tkazadi. Cheklov keyingi UTC kunidan kuchga kiradi.
2. Identifikator emitenti hisob muayyan shaxsga tegishli ekani haqidagi bayonotni imzolaydi. `BindRetailIdentityV1` uni qayd etadi. Bu bog‘lanishni keyinchalik o‘zgartirib bo‘lmaydi.
3. `RetailMonetaryMovementV1` zaxiraga zarb qiladi, chakana hisobga mablag‘ kiritadi, mablag‘ni qaytarib oladi yoki zaxirani yo‘q qiladi.

Aktiv ma’lumotlar makoni bilan cheklangan balanslardan va ikkita kasr xonasidan foydalanishi shart va u faqat siyosatida ko‘rsatilgan maxfiy ma’lumotlar makonida ishlaydi.

Aktivda chakana qoidalarsiz, bitta shaxsning barcha hisoblari uchun siyosat ham bo‘lishi mumkin. [Ko‘rsatmalar ma’lumotnomasidagi](/uz/reference/instructions.md#assets) `SetAssetUidPolicyV1` ga qarang.

## Obunalar {#subscriptions}

Obuna obunachidan jadval bo‘yicha to‘lov undiradi. U oddiy reyestr obyektlaridan tuziladi:

- *Reja* — aktiv ta’rifidagi `subscription_plan` kaliti ostida turadigan metama’lumotlar.
- *Obuna* — mazmunida `subscription` kaliti bo‘lgan NFT.
- [Vaqt triggeri](/uz/blockchain/triggers.md#time-triggers) to‘lov undirishni bajaradi va natijani `subscription_invoice` kalitiga yozadi.

Bu reja har oy boshida 120 birlik undiradi:

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

Davriylik `fixed_period` ham bo‘lishi mumkin. Foydalanishga asoslangan narxlar uchun `pricing.kind` ni `usage` qilib belgilang va `unit_price`, `unit_key` hamda `asset_definition` ni ko‘rsating. Shundan keyin provayder davr mobaynida foydalanish hajmini qayd etib boradi.

Obuna holati `active`, `paused`, `past_due`, `canceled` yoki `suspended` bo‘ladi. To‘lov undirilmasa, Iroha `retry_backoff_ms` dan keyin yana urinib ko‘radi. Muvaffaqiyatsiz urinishlar soni `max_failures` ga yetganda u obunani to‘xtatib qo‘yadi.

Ilovalar quyidagi Torii marshrutlaridan foydalanadi:

| Marshrut | Maqsadi |
| --- | --- |
| `/v1/subscriptions/plans` | Rejalarni yaratish yoki ularning ro‘yxatini olish |
| `/v1/subscriptions` | Obunalarni yaratish yoki ularning ro‘yxatini olish |
| `/v1/subscriptions/{subscription_id}` | Bitta obunani o‘qish |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | Obunani o‘zgartirish yoki u bo‘yicha to‘lov undirish |

`POST` imzolanmagan tranzaksiyani qaytaradi. Uni mijoz tomonida imzolang va yuboring. Torii hech qachon maxfiy kalitni qabul qilmaydi. CLI buyruqlari `iroha app subscriptions` ostida joylashgan.

## NFT takliflari {#nft-offers}

NFT taklifi bitta [NFT](/uz/blockchain/nfts.md) tokenini qat’iy narxda sotadi. Standart ijrochi bu ko‘rsatmalarni rad etadi.

| Ko‘rsatma | Kim | Ta’siri |
| --- | --- | --- |
| `OfferNftV1` | NFT egasi | NFT tokenini protokol saqloviga o‘tkazadi va narxni, muddat tugaydigan balandlikni hamda ixtiyoriy ravishda oldindan belgilangan xaridorni e’lon qiladi. |
| `BuyNftV1` | Xaridor | Bitta qadamda narxni to‘laydi va NFT tokenini oladi. Shartlar taklifga aynan mos kelishi shart. |
| `CancelNftOfferV1` | Sotuvchi yoki taklif muddati tugagandan keyin istalgan kishi | NFT tokenini sotuvchiga qaytaradi. |

NFT taklif qilingan paytda uning mazmunini o‘zgartirib bo‘lmaydi. Iroha platformasida auksion ko‘rsatmasi yo‘q. `GET /v1/nft-offers/capabilities` javobida `qualified: false` bo‘ladi, ya’ni bu reliz mazkur imkoniyatni ishlab chiqarish muhitiga tayyor deb hisoblamaydi.

## DeFi yozuvlari {#defi-records}

`DeFiInstructionBox` kredit xazinalari, marja bozorlari, savdo niyatlari va shunga o‘xshash mahsulotlar yozuvlarini hisob metama’lumotlarida saqlaydi. Yozuvlar aktivlarni ko‘chirmaydi, qulflamaydi va zarb qilmaydi, standart ijrochi esa bu ko‘rsatmani rad etadi. Iroha platformasida o‘rnatilgan ommaviy ayirboshlash jamg‘armasi yo‘q. Bunday jamg‘arma yaratish uchun [aqlli shartnoma](/uz/blockchain/smart-contracts.md) yozing.

## Maxfiy almashtirishlar {#private-swaps}

Maxfiy almashtirish har bir valyuta o‘z emitentining maxfiy ma’lumotlar makonida qolishi shart bo‘lganda ikki valyutani almashtiradi. Jamg‘arma egasi ikkala valyutani ham ta’minlaydi va narxni belgilaydi. To‘lovchi bir ma’lumotlar makonida to‘laydi, oluvchi esa ikkinchisida boshqa valyutani oladi. Kuzatuvchilar almashtirishda qaysi nomdagi jamg‘arma ishlatilganini va qaysi narx pog‘onalari kesib o‘tilganini ko‘radi, lekin summalarni ham, jamg‘arma zaxiralarini ham ko‘rmaydi.

Bu imkoniyat standart holatda o‘chirilgan. Yangi tarmoq uni genezis blokida tanlashi, ishlayotgan tarmoq esa boshqaruv orqali yoqishi mumkin. [Maxfiy almashtirish spetsifikatsiyasiga](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md) qarang.

## Tegishli hujjatlar {#related-docs}

- [Aktivlar](/uz/blockchain/assets.md)
- [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md)
- [Ko‘rsatmalar ma’lumotnomasi](/uz/reference/instructions.md#financial-instruments)
- [So‘rovlar ma’lumotnomasi](/uz/reference/queries.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
