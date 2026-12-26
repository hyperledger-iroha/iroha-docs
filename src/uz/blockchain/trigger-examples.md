---
translation_locale: uz
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Hodisa triggeri misoli {#event-trigger-example}

Bu misol ma’lumotlar triggerini bosqichma-bosqich rejalashtiradi. Ma’lumotlar triggeri reyestr obyekti o‘zgarganda biror amalni bajaradi. Misoldagi hisob identifikatorlarida domen yo‘q.

Tarmoqda quyidagilar bor deb olaylik:

- Alice kaliti bilan boshqariladigan kanonik hisob
- Mad Hatter kaliti bilan boshqariladigan kanonik hisob
- `wonderland.universal` ostida `tea` sifatida proyeksiyalangan aktiv ta’rifi
- har bir hisobda shu aktivning balansi

Maqsad — Alice hisobidagi choy balansini kuzatadigan va mos ma’lumot hodisasi chiqarilganda Mad Hatter hisobidan choy o‘tkazadigan triggerni ro‘yxatdan o‘tkazish.

## 1. Hisoblar va aktivlarni tayyorlash {#_1-prepare-accounts-and-assets}

Avval ishtirokchi hisoblarni va aktiv ta’rifini ro‘yxatdan o‘tkazing. Hisob identifikatori hisobning kontrolleridan, masalan, uning kalitidan hosil bo‘ladi. Domenlar `domain.dataspace` shaklidan foydalanadi:

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

Aktiv ta’rifining baribir mazmuni yashirin kanonik manzili bo‘ladi. Ro‘yxatdan o‘tkazgandan keyin bu manzilni saqlang yoki so‘rab oling va trigger amalida ishlating.

## 2. Triggerning vakolatli hisobini tanlash {#_2-choose-the-trigger-authority}

Triggerning vakolatli hisobi — trigger qaysi hisob nomidan ishlasa, o‘sha hisob. Ma’lumotlar triggerida vakolatli hisob trigger nimani kuzatishi mumkinligini ham belgilaydi. U filtrda ko‘rsatilgan aynan o‘sha obyektning egasi bo‘lishi shart.

Alice hisobidagi choy balansini kuzatish uchun vakolatli hisob quyidagilardan biri bo‘lishi mumkin:

- Alice hisobi, chunki balans unda saqlanadi
- `tea` ta’rifiga egalik qiladigan hisob

Boshqa hech qanday hisob, masalan, alohida texnik hisob, bu balansni kuzata olmaydi. Parlament `CanRegisterGlobalDataTrigger` bergan vakolatli hisob bundan mustasno. [Ma’lumotlar triggerining doirasi](/uz/blockchain/triggers.md#data-trigger-scope-and-capacity) bo‘limiga qarang.

Bu misolda `tea` ta’rifining egasidan foydalaniladi. Mad Hatter choyi bu hisobda emas, shuning uchun uni ko‘chirishga ruxsat kerak. Mad Hatter vakolatli hisobga aynan shu balans uchun `CanTransferAsset` ruxsatini beradi.

## 3. Bajariladigan dasturni belgilash {#_3-define-the-executable}

Bajariladigan qism — hodisa filtri mos kelganda trigger yuboradigan ko‘rsatmalar ketma-ketligi. Bu misolda u bitta o‘tkazmadan iborat:

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

Yakuniy tranzaksiya foydali yuki uchun SDK tarkibidagi tiplangan tuzuvchilardan foydalaning. Bajariladigan dasturni tuzishdan oldin kanonik identifikatorlarni tahlil qiling yoki so‘rov bilan oling.

## 4. Hodisa filtrini belgilash {#_4-define-the-event-filter}

Hodisalarni o‘zingizga kerakli obyekt bilan cheklaydigan ma’lumot hodisasi filtridan foydalaning:

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

Faqat o‘zingizga kerakli hodisani, masalan, aktiv qo‘shilishi yoki kamayishini moslang. Bu o‘tkazmaning o‘zi Alice balansini o‘zgartiradi. Agar filtr bu o‘zgarishga ham mos kelsa, trigger chuqurlik cheklovigacha qayta-qayta ishga tushadi va butun tranzaksiya muvaffaqiyatsiz tugaydi. Bu yerda faqat aktiv kamayishini moslang, shunda choy qo‘shadigan o‘tkazma mos kelmaydi.

Har bir ma’lumot hodisasiga mos keladigan filtr uchun `CanRegisterGlobalDataTrigger` kerak.

## 5. Triggerni ro‘yxatdan o‘tkazish {#_5-register-the-trigger}

Triggerni quyidagilar bilan ro‘yxatdan o‘tkazing:

- barqaror `TriggerId`
- bajariladigan ko‘rsatmalar ketma-ketligi
- `Repeats::Indefinitely` yoki `Repeats::Exactly(n)`
- triggerning vakolatli hisobi
- hodisa filtri
- ixtiyoriy metama’lumotlar

Triggerni ro‘yxatdan o‘tkazishning o‘zi oddiy tranzaksiyadir. Uni triggerning vakolatli hisobi imzolashi mumkin. Boshqa hisobga esa o‘sha vakolatli hisob uchun `CanRegisterTrigger` kerak.

## Bajarilish tartibi {#execution-order}

Ma’lumotlar triggeri hodisani keltirib chiqargan tranzaksiya ichida ishlaydi:

1. Tranzaksiya ko‘rsatmalari bajariladi va ma’lumot hodisalarini chiqaradi.
2. Har bir hodisa ro‘yxatdan o‘tgan ma’lumotlar triggerlari bilan solishtiriladi.
3. Mos kelgan trigger darhol ishlaydi. Uning ko‘rsatmalari yana hodisalar chiqarishi, ular esa boshqa triggerlarni ishga tushirishi mumkin. Standart holatda bu zanjir uch triggergacha chuqur bo‘lishi mumkin.
4. Tranzaksiya va barcha triggerlar birga muvaffaqiyatli yoki birga muvaffaqiyatsiz tugaydi. Mad Hatter hisobida choy qolmagan bo‘lsa, trigger muvaffaqiyatsiz tugaydi va Alice balansini o‘zgartirgan tranzaksiya ham muvaffaqiyatsiz tugaydi.

Trigger `Repeats::Exactly(n)` dan foydalansa, Iroha uni oxirgi ishlashidan keyin o‘chiradi. Undan oldin yana takrorlashlar zarb qiling yoki triggerni qaytadan ro‘yxatdan o‘tkazing.
