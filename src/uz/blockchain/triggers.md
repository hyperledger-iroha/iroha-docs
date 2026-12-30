---
translation_locale: uz
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Triggerlar {#triggers}

Trigger hodisa filtrini bajariladigan amal bilan bog‘laydi. Hodisa trigger filtriga mos kelganda Iroha trigger amalini blok bajarilishining bir qismi sifatida baholaydi.

## Tuzilishi {#structure}

Ro‘yxatdan o‘tgan `Trigger` quyidagilarni o‘z ichiga oladi:

- `id`: `Name` ni o‘rab turuvchi `TriggerId`;
- `action`: bajariladigan amal, vakolat, filtr, takrorlash siyosati, qayta urinish siyosati va metama’lumot.

Ushbu harakat quyidagilarni o'z ichiga oladi:

- `executable`: `Instructions`, `ContractCall`, `Ivm` yoki `IvmProved`;
- `repeats`: `Indefinitely` yoki `Exactly(n)`
- `authority`: bajariladigan amalni chaqiradigan hisob;
- `filter`: `EventFilterBox`;
- `retry_policy`: rejalashtirilgan vaqt triggerlari uchun ixtiyoriy qayta urinish xatti-harakati;
- `metadata`: triggerning ixtiyoriy metama’lumoti.

## Hodisa filtrlari {#event-filters}

Qo‘zg‘atuvchi shartlari obunalar bilan bir xil hodisa filtri modelidan foydalanadi. Yuqori darajadagi hodisa filtri quyidagilarga mos kelishi mumkin:

- konveyer hodisalari
- ma'lumotlar hodisalari
- vaqt hodisalari
- triggerni bajarish hodisalari
- trigger tugashi hodisalari

Ish jarayoniga mos eng tor filtrni tanlang. Keng filtrlar diagnostika uchun foydali, ammo blok bajarilishi paytidagi ishni oshiradi.

Joriy filtr oilalari uchun [Filtrlar](/uz/blockchain/filters.md) bo‘limiga qarang.

## Vaqt triggerlari {#time-triggers}

Vaqt triggerlari vaqt hodisasi filtridan foydalanadi. Global holat ko‘rinishi mos vaqt shartiga yetganda Iroha trigger amalini trigger vakolati ostida bajaradi. Quyida bayon qilingan qayta urinish siyosatidan aynan vaqt triggerlari foydalanishi mumkin.

## Takrorlash {#repetition}

`Repeats::Indefinitely` qo‘zg‘atuvchini ro‘yxatdan chiqarilguncha faol saqlaydi.

`Repeats::Exactly(n)` triggerning qat’iy miqdorda ishga tushishiga ruxsat beradi. Sanoq tugagach ayni xatti-harakat yana kerak bo‘lsa, yangi trigger ro‘yxatdan o‘tkazing.

## Vakolat va ruxsatlar {#authority-and-permissions}

Trigger vakolati bajariladigan amalni chaqiradigan hisobdir. Uzoq muddatli triggerlar uchun alohida texnik hisobdan foydalaning, shunda kerakli ruxsatlar aniq va operatorning shaxsiy hisobidan ajratilgan bo‘ladi.

Vakolat bajariladigan ko‘rsatmalar yoki shartnoma chaqiruvi talab qiladigan ruxsatlarga ega bo‘lishi kerak. Genezisdan tashqarida boshqa vakolat uchun bevosita `Register::trigger` amali `CanRegisterTrigger { authority }` ni talab qiladi. Shartnomani faollashtirish manifestdagi triggerni shartnomaning o‘z ro‘yxatdan o‘tgan subyekti ostida ro‘yxatdan o‘tkazishi mumkin.

### Ma’lumotlar triggerining qamrovi va sig‘imi {#data-trigger-scope-and-capacity}

Ma’lumotlar triggerining filtri uning vakolati egalik qiladigan subyektlar doirasida qolishi kerak:

- `Account` filtri vakolatning o‘z hisobini ko‘rsatishi kerak
- `Domain`, `AssetDefinition`, `Nft` yoki `Rwa` filtri vakolatga tegishli bitta domen, aktiv ta’rifi, NFT yoki RWA ni ko‘rsatishi kerak
- `Trigger` filtri vakolati ayni bo‘lgan triggerni ko‘rsatishi kerak
- `Bond` filtri vakolatga tegishli aktiv ta’rifini ko‘rsatishi kerak
- `Asset` filtri aktiv, uning aktiv ta’rifi yoki o‘tkazmaning manba yoxud maqsad hisobidan kamida bittasini cheklashi, har bir cheklov esa vakolatga tegishli bo‘lishi kerak: hisobi vakolatning o‘zi bo‘lgan aktiv ID si, u egalik qiladigan aktiv ta’rifi yoki uning o‘z hisobi

Boshqa har qanday ma’lumotlar filtri trigger vakolati uchun `CanRegisterGlobalDataTrigger { authority }` ni talab qiladi. Bunga `Any`, subyekt moslagichi bo‘lmagan filtr, vakolat egalik qilmaydigan subyektni ko‘rsatgan filtr hamda `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` va `Governance` kabi boshqa hodisa oilalari kiradi. Iroha bu ruxsatni bevosita ro‘yxatdan o‘tkazayotgan hisobning o‘z ruxsatlarida tekshiradi, shuning uchun uni rol orqali berib bo‘lmaydi. Parlament uni bitta hisob uchun garov qo‘ygan fuqaro yuborgan `ProposeGlobalDataTriggerPermissionGovernance` taklifi orqali beradi yoki bekor qiladi, genezis esa bunday triggerni ro‘yxatdan o‘tkazishdan oldin uni berishi shart. Genezisdan tashqarida boshqa vakolat uchun bevosita ro‘yxatdan o‘tkazish baribir `CanRegisterTrigger` ni talab qiladi.

Iroha trigger har safar ishga tushishi kerak bo‘lganda qamrovni qayta tekshiradi. Egalik qamrovidagi trigger vakolati subyektga endi egalik qilmayotgan paytda o‘tkazib yuboriladi, global trigger esa ro‘yxatdan o‘tkazgan hisobda ruxsat bo‘lmagan paytda o‘tkazib yuboriladi.

Iroha har bir trigger vakolati uchun ko‘pi bilan 64 ta, jami esa 4,096 ta ma’lumotlar triggerini qabul qiladi. Har bir ma’lumotlar hodisasi uchun u nomzodlarni aniq subyekt va hodisa oilasi bo‘yicha kalitlangan indeksdan qidiradi va ularni trigger ID tartibida baholaydi; ishga tushayotgan trigger chiqargan hodisalar keyingi nomzoddan oldin chuqurlik bo‘yicha birinchi tartibda qayta ishlanadi. Bitta tranzaksiya ma’lumotlar triggerlarini kaskadlar bilan birga ko‘pi bilan 256 marta ishga tushira oladi, ichma-ich joylashuv esa aqlli shartnomaning `execution_depth` parametri bilan cheklanadi. Indeks skanerlari, filtr tekshiruvlari, ishga tushishlar hamda trigger tanalaridagi ko‘rsatmalar va IVM bajarilishi — barchasi blokning umumiy gaz budjetidan foydalanadi.

Ma’lumotlar triggeri kaskadi hodisani chiqargan tranzaksiya, vaqt triggerining ishga tushishi yoki konveyer triggerining ishga tushishi bilan birga atomik bajariladi. Trigger muvaffaqiyatsiz tugasa, ishga tushish yoki chuqurlik chegarasidan oshsa yoxud gaz budjetini tugatsa, Iroha kaskadni uning manbai bilan birga orqaga qaytaradi.

## Qayta sinab koʻrish siyosati {#retry-policy}

Vaqt triggerlari qayta urinish siyosatini tanlashi mumkin. Bu siyosat quyidagilarni belgilaydi:

- `max_retries`: dastlabki muvaffaqiyatsiz ishga tushishdan keyin nechta qayta urinishga ruxsat berilishi;
- `retry_after_ms`: qayta urinishga ruxsat berilguncha Iroha qancha kutishi.

Qayta urinish budjeti tugagach, trigger ro‘yxatdan chiqariladi.

## So'rovlar {#queries}

Qo‘zg‘atuvchi holatini tekshirish uchun joriy so‘rovlardan foydalaning:

- [`FindTriggers`](/uz/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/uz/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/uz/reference/queries.md#triggers-contracts-transactions-and-blocks)

Shuningdek qarang:

- [Hodisa triggeri misoli](/uz/blockchain/trigger-examples.md)
- [Hodisalar](/uz/blockchain/events.md)
- [Ko'rsatmalar](/uz/blockchain/instructions.md)
- [Ruxsatnomalar](/uz/blockchain/permissions.md)
