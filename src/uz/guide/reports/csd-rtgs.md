---
translation_locale: uz
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# CSD va RTGS hisob-kitobi {#csd-and-rtgs-settlement}

Qimmatli qog‘ozlarning markaziy depozitariysi (CSD) qimmatli qog‘oz kimga tegishli ekanini qayd etadi. Real vaqtdagi yalpi hisob-kitob tizimi (RTGS) uning haqini to‘laydigan pulni ko‘chiradi. Agar ikki tizim turli vaqtda ishlasa, tomonlardan biri tavakkal qiladi: qimmatli qog‘ozni yetkazib, pulni olmasligi yoki to‘lab, qimmatli qog‘ozni olmasligi mumkin.

Iroha ikkala tomonni bir bosqichda ko‘chirib, bu xavfni bartaraf etadi. Bu yondashuv Osiyo taraqqiyot banki va Fujitsu bilan CSD hamda RTGS tizimlarini bog‘lagan konsepsiya isbotida sinab ko‘rilgan. Bu sahifada bunday bog‘lanishni Iroha 3 bilan qanday qurish tavsiflanadi.

## Ikki tizimni modellashtirish {#model-the-two-systems}

| Bozordagi roli | Reyestrda |
| --- | --- |
| Qimmatli qog‘oz | Depozitariyga tegishli aktiv ta’rifi. Reyestr kuponlarni ham to‘lashi kerak bo‘lsa, [obligatsiyadan](/uz/blockchain/financial-instruments.md#bonds) foydalaning. |
| Pul | Markaziy bank yoki uning agentiga tegishli aktiv ta’rifi |
| Ishtirokchi | Ikkala aktiv ham saqlanadigan hisob |
| ISIN kabi identifikator | Qimmatli qog‘oz aktiv ta’rifidagi metama’lumotlar |
| Kim saqlashi yoki yuborishi mumkinligi qoidalari | [Ruxsatlar](/uz/blockchain/permissions.md) va [o‘tkazish nazorati](/uz/blockchain/financial-instruments.md#asset-transfer-controls) |

## Bitim bo‘yicha hisob-kitob qilish {#settle-a-trade}

To‘lovga qarshi yetkazib berish (DvP) ikki qismli bitta `DvpIsi` ko‘rsatmasidan foydalanadi:

<FlowScene name="settlement">

1. Xaridor va sotuvchi shartlar bo‘yicha kelishadi. Ikkalasi ham ulardan bir xil xeshni hisoblaydi.
2. Xaridor shu xesh uchun `CanExecuteSettlement` ruxsatini beradi.
3. Sotuvchi hisob-kitobni imzolaydi va yuboradi.
4. Qimmatli qog‘oz va naqd pul egalari bir qadamda almashadi. Bitta qism bajarilmasa, ikkalasi ham ko‘chmaydi.

</FlowScene>

Rust tilidagi to‘liq misol uchun [Hisob-kitob](/uz/blockchain/financial-instruments.md#settlement) bo‘limiga qarang. Buyruqlar satrida sotuvchi hisob-kitobni quyidagicha bajaradi:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

Hisob-kitob identifikatori sizning havola raqamingiz va egasining hisobini `$` belgisi bilan birlashtiradi. U faqat bir marta muvaffaqiyatli o‘tishi mumkin, shuning uchun takroriy yuborish bitim bo‘yicha ikki marta hisob-kitob qila olmaydi. Oxirgi ikki parametr ISO 20022 xabarlaridan foydalanadigan tizimlar uchun hisob-kitobning `sese.023` dastlabki ko‘rinishini yozadi. Ular reyestr bajaradigan ishni o‘zgartirmaydi.

Ikki valyutani almashtirish uchun `iroha app settlement pvp` bilan to‘lovga qarshi to‘lovdan (PvP) foydalaning.

## Ikki tizimni alohida saqlash {#keep-the-two-systems-apart}

Depozitariy va markaziy bank ko‘pincha bitta reyestrdan birga foydalana olmaydi. SORA Nexus tarmog‘ida ularning har biriga o‘z qoidalari va balanslariga ega alohida [ma’lumotlar makonini](/uz/blockchain/lanes-and-dataspaces.md) bering. Hisob-kitob baribir ikkalasini qamrab olishi mumkin:

- [Atomik maxfiy hisob-kitob](/uz/get-started/atomic-private-settlement.md) turli maxfiy ma’lumotlar makonlaridagi qismlar bo‘yicha hisob-kitob qiladi va summalarni maxfiy saqlaydi.
- [Yo‘laklar va ma’lumotlar makonlari](/uz/blockchain/lanes-and-dataspaces.md) sahifasida bitta tranzaksiya bir nechta ma’lumotlar makonini birga qanday o‘zgartirishi tushuntiriladi.

## Mavjud tizimlarni ulash {#connect-existing-systems}

Torii xizmatida `securities-csd` profili bo‘lgan ISO 20022 ko‘prigi bor. U qimmatli qog‘ozlarga oid quyidagi xabarlarni qabul qiladi:

| Xabar | Vazifasi |
| --- | --- |
| `sese.023` | Hisob-kitob ko‘rsatmasi |
| `sese.024` | Hisob-kitob holati |
| `sese.025` | Hisob-kitob tasdig‘i |
| `colr.012` | Garovni almashtirish |

Ko‘prik har bir xabarni operator taqdim etgan ma’lumotnoma ma’lumotlari, masalan, moliyaviy instrument, savdo maydoni va hisob-kitob hisoblari bilan solishtirib tekshiradi. U xabar va uning holatini qayd etadi, ammo CSD yoki RTGS tarmog‘iga o‘zi ulanmaydi. Bu ulanishni operator yuritishi kerak. [ISO 20022 ko‘prigi](/uz/reference/torii-endpoints.md#iso-20022-bridge) sahifasiga qarang.

## Ishga tushirishdan oldin {#before-you-go-live}

- To‘lov qismi muvaffaqiyatsiz bo‘lgan holatni sinang va qimmatli qog‘oz ko‘chmaganini tekshiring.
- Rozilik yo‘q va summa o‘zgartirilgan holatlarni sinang. Ikkalasida ham hisob-kitob muvaffaqiyatsiz tugashi shart.
- Ikkala aktivni CSD va RTGS tizimi yozuvlari bilan solishtiring.
- Hisobni kim bloklashi mumkinligini hal qiling va bu nazoratni sinang.
- [Relizga tayyorlik](/uz/guide/best-practices/release-readiness.md) ro‘yxatini bajaring.
