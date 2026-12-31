---
translation_locale: uz
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Tarmoqni joylashtirish {#network-deployment}

Iroha tarmog‘iga muvofiqlashtirilgan tizim sifatida qarang. Barcha validatorlar bir xil imzolangan genezis va bir xil umumiy `network.toml` faylidan foydalanishi shart. Konfiguratsiyasidagi konsensus sozlamasi imzolangan genezisdan farq qilsa, tugun ishga tushishni rad etadi.

## Muhitlarni ajratish {#environment-separation}

- Mahalliy ishlab chiqish, umumiy sinov tarmog‘i, oraliq muhit va ishlab chiqarish uchun alohida konfiguratsiya to‘plamlarini yuriting.
- Vaqtinchalik bo‘lmagan har bir muhit uchun yangi kalitlar yarating. Mahalliy tarmoq yoki Taira kalitlarini ishlab chiqarish muhitida qayta ishlatmang.
- Tugun konfiguratsiyasi, mijoz konfiguratsiyasi, imzolangan genezis, skriptlar va joylashtirish qaydlarini versiyalangan bitta reliz artefakti sifatida birga saqlang.
- Maxfiy kalitlarni repozitoriylar va joylashtirish shablonlaridan tashqarida saqlang.

[Tarmoqni joylashtirish uchun kalitlar](/uz/guide/configure/keys-for-network-deployment.md) sahifasiga qarang.

## Genezis va topologiya {#genesis-and-topology}

- Har bir validator xostida `kagami node init` buyrug‘ini bajaring va faqat ekranga chiqarilgan validator satrlarini yig‘ing. `kagami network create` ularning kalitga egalik isbotlarini tekshiradi va barcha tugunlar uchun umumiy fayllarni yozadi. Maxfiy kalitlar hech qachon o‘z xostidan chiqmaydi.
- `3f + 1` ta validatordan foydalaning. Eng kami to‘rtta; bunda bitta nosoz validatorga chidash mumkin.
- Validatorlar va konsensus sozlamalarini ishga tushirishdan oldin tanlang. Ruxsatli tarmoqda validatorlarni genezis qat’iy belgilaydi.
- Quvvatni rejalashtirishda validatorlarni kuzatuvchilardan ajrating. Kuzatuvchilar ovoz bermaydi va blok taklif qilmaydi, lekin baribir ombor, blok sinxronlash va tarmoq o‘tkazish qobiliyatini sarflaydi.
- Ishlayotgan tarmoqda genezisni almashtirishni rejalashtirmang. Boshqa imzolangan genezis boshqa tarmoqni yaratadi.

Tarmoqni Docker yordamida ishga tushirish va bitta validator to‘xtatilgach tarmoqning tiklanishini sinash uchun [to‘rtta validatorni ishga tushirish qo‘llanmasidan](/uz/get-started/launch-iroha.md) foydalaning.

[Genezis](/uz/reference/genesis.md), [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md) va [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md#node-count-and-quorum) sahifalariga qarang.

## Torii va tarmoqqa kirish {#torii-and-network-access}

- Torii xizmati xost yoki yopiq tarmoqdan tashqariga ochiq bo‘lsa, uni teskari proksi yoki xavfsizlik devori ortiga joylang.
- Joylashtirish talab qilsa, tashqi chegarada TLS ulanishini yakunlang hamda oddiy autentifikatsiya, so‘rovlar tezligi va hajmi cheklovlarini qo‘llang. CLI va Rust mijozi oddiy autentifikatsiya ma’lumotlarini `client.toml` faylidagi `[basic_auth]` bo‘limidan yuboradi.
- Faqat muhitga kerak bo‘lgan so‘nggi nuqtalarni e’lon qiling. Operator va telemetriya marshrutlari faqat o‘qish uchun ochiq marshrutlarga qaraganda qattiqroq cheklanishi kerak. `/status` va `/metrics` imzo talab qilmaydi, shuning uchun ularni tashqi chegarada cheklang.
- Tugunlar masofaviy trafikni bevosita qabul qilmasligi kerak bo‘lsa, tinglovchi manzillarini xostning ichki interfeyslariga bog‘lang.

[Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md) va [Virtual xususiy tarmoqlar](/uz/guide/security/vpn.md) sahifalariga qarang.

## Konsensus va sig‘im {#consensus-and-capacity}

- Bloklar oralig‘ini tanlashdan oldin joylashtirishni o‘lchab ko‘ring. Imzolangan genezis bu oraliqni qat’iy belgilaydi, shuning uchun uni validatorlar soni va tarmoq kechikishi bir xil bo‘lgan tarmoqda sinang.
- O‘lchovlar juda qisqa ekanini ko‘rsatmasa, `sumeragi.view_timeout_base_ms` standart qiymatini saqlab qoling. U har bir tugunning o‘ziga tegishli va bloklar oralig‘ini o‘zgartirmaydi.
- Faqat o‘tkazish qobiliyatining qisqa o‘lchovlariga emas, navbat qaysi tomonga o‘zgarayotganiga ham qarang. Barqaror yuk ostida o‘sayotgan navbat tarmoq haddan tashqari yuklanganini bildiradi.
- Har bir unumdorlik sinovi uchun amaldagi Sumeragi parametrlari, telemetriya profili, validatorlar soni, tarmoqdagi RTT, ish yuki tarkibi va apparat tafsilotlarini qayd eting.
- Bir vaqtda faqat bitta chegaralangan navbat yoki foydali yukni tiklash cheklovini o‘zgartiring hamda kechikish, trafik, xotira va teskari bosimning o‘zgarishdan oldingi va keyingi ko‘rsatkichlarini saqlab qo‘ying.

[Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md) sahifasiga qarang.

## Jismoniy serverlar va jarayonlarni boshqarish {#bare-metal-and-process-management}

- Har bir tugunning `config.toml` fayli, ma’lumotlar katalogi va portlarini alohida saqlang. Ma’lumotlar katalogidagi `secrets/` ichida tugun kalitlari, `state/` ichida esa uning reyestri turadi.
- Bajariladigan fayl yoki konfiguratsiya o‘zgargan bo‘lsa, har safar ishga tushirishdan oldin `iroha3d --config <file> --check-config` buyrug‘ini bajaring.
- Qayta ishga tushirish, jurnal yuritish va resurs siyosatlari aniq belgilangan systemd kabi jarayon boshqaruvchilaridan foydalaning.
- Sinov topologiyasini boshqariladigan xostlarga ko‘chirishda Kagami mahalliy tarmoq to‘plamlaridagi yaratilgan README va ishga tushirish buyruqlarini saqlab qoling.

[Iroha dasturini jismoniy serverda ishga tushirish](/uz/guide/advanced/running-iroha-on-bare-metal.md) sahifasiga qarang.
