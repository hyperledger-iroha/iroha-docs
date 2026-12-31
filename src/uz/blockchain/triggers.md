---
translation_locale: uz
translation_source: /blockchain/triggers.md
translation_source_hash: abf49061311333b88644b56ef9280c15911697a854a382315258a35306a89510
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Triggerlar {#triggers}

Triggerlar hodisa filtrini bajariladigan amalga bog‘laydi. Hodisa trigger filtriga mos kelganda Iroha trigger amalini blokni bajarishning bir qismi sifatida ishga tushiradi.

<FlowScene name="trigger">

1. Tranzaksiya reyestrni o‘zgartiradi va bu o‘zgarish hodisa hosil qiladi.
2. Iroha hodisani har bir triggerning filtri bilan solishtiradi.
3. Mos kelgan trigger o‘z amalini o‘zining vakolatli hisobi nomidan boshlaydi.
4. Amal global holatni o‘sha blokning bir qismi sifatida o‘zgartiradi.

</FlowScene>

## Tuzilishi {#structure}

Ro‘yxatdan o‘tgan `Trigger` quyidagilarni o‘z ichiga oladi:

- `id`: `Name` ni o‘rab turgan `TriggerId`
- `action`: bajariladigan dastur, vakolatli hisob, filtr, takrorlash siyosati, qayta urinish siyosati va metama’lumotlar

Amal quyidagilarni o‘z ichiga oladi:

- `executable`: `Instructions`, `ContractCall`, `Ivm` yoki `Batch`
- `repeats`: `Indefinitely` yoki `Exactly(n)`
- `authority`: bajariladigan dasturni chaqiradigan hisob
- `filter`: `EventFilterBox` filtri
- `retry_policy`: jadval bo‘yicha ishlaydigan vaqt triggerlari uchun ixtiyoriy qayta urinish tartibi
- `metadata`: triggerning ixtiyoriy mazmundagi metama’lumotlari

`Batch` — birga muvaffaqiyatli yoki birga muvaffaqiyatsiz tugaydigan ko‘rsatmalar va shartnoma chaqiruvlarining tartiblangan ro‘yxati. `ContractCall` oldindan belgilangan argumentlarni tashiy olmaydi: chaqirilgan kirish nuqtasi ularni triggerni ishga tushirgan hodisadan oladi. Ma’lumotlar modelida `IvmProved` ham belgilangan, lekin triggerni ro‘yxatdan o‘tkazishda u rad etiladi.

## Hodisa filtrlari {#event-filters}

Trigger shartlari obunalar bilan bir xil hodisa filtri modelidan foydalanadi. Trigger turini hodisa filtri belgilaydi:

| Trigger turi | Filtr | Qachon ishlaydi |
| --- | --- | --- |
| Ma’lumotlar | `Data` | Mos reyestr obyektini o‘zgartiradigan tranzaksiya ichida. |
| Chaqiruv bo‘yicha | `ExecuteTrigger` | [`ExecuteTrigger`](/uz/blockchain/instructions.md#executetrigger) ko‘rsatmasini yuboradigan tranzaksiya ichida. |
| Vaqt | `Time` | Har bir blokda bir marta (`PreCommit`) yoki jadval bo‘yicha. |
| Konveyer | `Pipeline` | Tranzaksiya tasdiqlanganda yoki rad etilganda yoxud blok tasdiqlanganda. |

Trigger yakunlanishi hodisalariga obuna bo‘lish mumkin, lekin trigger ulardan o‘z filtri sifatida foydalana olmaydi. Vaqt va konveyer triggerlari o‘zlari ro‘yxatdan o‘tkazilgan blokka javob bermaydi.

Ish jarayoniga mos keladigan eng tor filtrni afzal ko‘ring. Keng filtrlar diagnostika uchun foydali, lekin ular blokni bajarish vaqtidagi ishni ko‘paytiradi.

Filtr oilalari uchun [Filtrlar](/uz/blockchain/filters.md) sahifasiga qarang.

## Vaqt triggerlari {#time-triggers}

Vaqt triggerlari vaqt hodisasi filtridan foydalanadi. Global holat ko‘rinishi mos vaqt shartiga yetganda, Iroha trigger amalini uning vakolatli hisobi nomidan bajaradi. Jadvalda boshlanish vaqti va ixtiyoriy davr bo‘ladi. Davr bo‘lmasa, trigger bir marta ishlaydi. Jadval bo‘yicha ishlaydigan vaqt triggerlari quyida tavsiflangan qayta urinish siyosatidan foydalanishi mumkin.

### Bo‘sh turgan tarmoqdagi jadvallar {#schedules-on-an-idle-network}

Ish bo‘lmaganda Iroha blok yaratmaydi. Shu sababli standart holatda jadval bo‘yicha ishlaydigan trigger belgilangan vaqtidan keyingi birinchi blokda ishlaydi va bo‘sh turgan tarmoq uni kechiktirishi mumkin.

Vaqti kelgan jadval uchun validatorlar blok yaratishi uchun triggerni ro‘yxatdan o‘tkazayotganda `native_progress_attempts` metama’lumot kalitini belgilang. Uning qiymati — 1 dan 1,024 gacha bo‘lgan butun son:

- Amal muvaffaqiyatli yoki muvaffaqiyatsiz tugashidan qat’i nazar, har bir ishlash bitta urinishni sarflaydi.
- Nolga yetganda trigger ro‘yxatda qoladi, lekin yana boshqa ishni kutadi.
- Keyinchalik qiymatni o‘zgartira yoki to‘ldira olmaysiz. Ko‘proq urinish olish uchun triggerni qaytadan ro‘yxatdan o‘tkazing.
- Triggerning o‘z amali bu kalitga ega triggerni ro‘yxatdan o‘tkaza olmaydi.

Tarmoq ko‘pi bilan 4,096 ta vaqt triggerini saqlaydi.

## Takrorlash {#repetition}

`Repeats::Indefinitely` triggerni ro‘yxatdan chiqarilgunga qadar faol saqlaydi.

`Repeats::Exactly(n)` triggerga belgilangan marta ishga tushish imkonini beradi. Iroha triggerni oxirgi ishlashidan keyin o‘chiradi. O‘shangacha triggerning vakolatli hisobi yoki `CanModifyTrigger` ruxsatiga ega hisob [`Mint` va `Burn`](/uz/blockchain/instructions.md#mint-burn) bilan takrorlashlarni qo‘shishi yoki kamaytirishi mumkin. Undan keyin trigger hali ham kerak bo‘lsa, uni qaytadan ro‘yxatdan o‘tkazing.

## Triggerni to‘xtatib turish {#pausing-a-trigger}

Triggerni o‘chirmasdan to‘xtatish uchun `__enabled` metama’lumot kalitini `false` qiling. Davom ettirish uchun uni `true` qiling yoki olib tashlang. CLI vositasida har biri uchun buyruq bor:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## Vakolatli hisob va ruxsatlar {#authority-and-permissions}

Triggerning vakolatli hisobi — bajariladigan dasturni chaqirish uchun ishlatiladigan hisob. Uzoq vaqt ishlaydigan vaqt, konveyer va chaqiruv triggerlari uchun alohida texnik hisobdan foydalaning, shunda kerakli ruxsatlar aniq bo‘ladi va operatorning shaxsiy hisobidan ajratiladi. Ma’lumotlar triggerining vakolatli hisobi trigger kuzatadigan obyektning egasi bo‘lishi shart.

Vakolatli hisobga bajariladigan ko‘rsatmalar yoki shartnoma chaqiruvi talab qiladigan ruxsatlar kerak. Hisob o‘zi vakolatli hisob bo‘lgan triggerlarni ro‘yxatdan o‘tkazishi mumkin. Boshqa vakolatli hisob uchun ro‘yxatdan o‘tkazishga esa `CanRegisterTrigger` kerak. Chaqiruv bo‘yicha ishlaydigan triggerni faqat uning vakolatli hisobi yoki `CanExecuteTrigger` ruxsatiga ega hisob bajarishi mumkin.

Shartnoma faollashtirilganda uning manifestidagi triggerlar ro‘yxatdan o‘tkazilishi mumkin. Ular shartnomaning o‘z hisobi nomidan ishlaydi.

### Ma’lumotlar triggerining doirasi va sig‘imi {#data-trigger-scope-and-capacity}

Ma’lumotlar triggerining filtri uning vakolati egalik qiladigan subyektlar doirasida qolishi kerak:

- `Account` filtri vakolatning o‘z hisobini ko‘rsatishi kerak
- `Domain`, `AssetDefinition`, `Nft` yoki `Rwa` filtri vakolatga tegishli bitta domen, aktiv ta’rifi, NFT yoki RWA ni ko‘rsatishi kerak
- `Trigger` filtri vakolati ayni bo‘lgan triggerni ko‘rsatishi kerak
- `Bond` filtri vakolatga tegishli aktiv ta’rifini ko‘rsatishi kerak
- `Asset` filtri aktiv, uning aktiv ta’rifi yoki o‘tkazmaning manba yoxud maqsad hisobidan kamida bittasini cheklashi, har bir cheklov esa vakolatga tegishli bo‘lishi kerak: hisobi vakolatning o‘zi bo‘lgan aktiv ID si, u egalik qiladigan aktiv ta’rifi yoki uning o‘z hisobi

Boshqa har qanday ma’lumotlar filtri trigger vakolati uchun `CanRegisterGlobalDataTrigger { authority }` ni talab qiladi. Bunga `Any`, subyekt moslagichi bo‘lmagan filtr, vakolat egalik qilmaydigan subyektni ko‘rsatgan filtr hamda `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` va `Governance` kabi boshqa hodisa oilalari kiradi. Iroha bu ruxsatni bevosita ro‘yxatdan o‘tkazayotgan hisobning o‘z ruxsatlarida tekshiradi, shuning uchun uni rol orqali berib bo‘lmaydi. Parlament uni bitta hisob uchun garov qo‘ygan fuqaro yuborgan `ProposeGlobalDataTriggerPermissionGovernance` taklifi orqali beradi yoki bekor qiladi, genezis esa bunday triggerni ro‘yxatdan o‘tkazishdan oldin uni berishi shart. Genezisdan tashqarida boshqa vakolat uchun bevosita ro‘yxatdan o‘tkazish baribir `CanRegisterTrigger` ni talab qiladi.

Iroha trigger har safar ishga tushishi kerak bo‘lganda qamrovni qayta tekshiradi. Egalik qamrovidagi trigger vakolati subyektga endi egalik qilmayotgan paytda o‘tkazib yuboriladi, global trigger esa ro‘yxatdan o‘tkazgan hisobda ruxsat bo‘lmagan paytda o‘tkazib yuboriladi.

Konsensus bitta vakolatli hisob uchun ko‘pi bilan 64 ta, umuman esa 4,096 ta ma’lumotlar triggeriga ruxsat beradi. Aniq obyekt va hodisa oilasi bo‘yicha indekslar nomzodlarni kanonik identifikator tartibida tanlaydi. Bitta boshlang‘ich tranzaksiya, zanjirli ishga tushishlarni ham qo‘shganda, ma’lumotlar triggerlarini ko‘pi bilan 256 marta ishga tushirishi mumkin. Triggerlar zanjiri `smart_contract.execution_depth` parametri qiymatigacha, standart holatda 3 gacha chuqur bo‘lishi mumkin. Har bir indekslangan filtr tekshiruvi, ishga tushish, o‘rnatilgan ko‘rsatma va VM ko‘rsatmasi blokning umumiy gaz byudjetidan sarflaydi.

Ma’lumotlar triggeri kaskadi hodisani chiqargan tranzaksiya, vaqt triggerining ishga tushishi yoki konveyer triggerining ishga tushishi bilan birga atomik bajariladi. Trigger muvaffaqiyatsiz tugasa, ishga tushish yoki chuqurlik chegarasidan oshsa yoxud gaz budjetini tugatsa, Iroha kaskadni uning manbai bilan birga orqaga qaytaradi.

## Qayta urinish siyosati {#retry-policy}

Vaqt triggerlari uchun qayta urinish siyosatini yoqish mumkin. Qayta urinish siyosati quyidagilarni belgilaydi:

- `max_retries`: birinchi ishga tushish muvaffaqiyatsiz tugagandan keyin nechta qayta urinishga ruxsat beriladi
- `retry_after_ms`: qayta urinish mumkin bo‘lguncha Iroha qancha vaqt kutadi

Qayta urinish siyosatini faqat jadval bo‘yicha ishlaydigan vaqt triggerlari qabul qiladi. Qayta urinishlar byudjeti tugaganda trigger ro‘yxatdan chiqariladi.

## So‘rovlar {#queries}

Trigger holatini ko‘rish uchun trigger so‘rovlaridan foydalaning:

- [`FindTriggers`](/uz/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/uz/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/uz/reference/queries.md#triggers-contracts-transactions-and-blocks)

Shuningdek qarang:

- [Hodisa triggeri misoli](/uz/blockchain/trigger-examples.md)
- [Hodisalar](/uz/blockchain/events.md)
- [Ko‘rsatmalar](/uz/blockchain/instructions.md)
- [Ruxsatlar](/uz/blockchain/permissions.md)
