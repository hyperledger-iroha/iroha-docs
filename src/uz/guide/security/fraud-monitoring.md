---
translation_locale: uz
translation_source: /guide/security/fraud-monitoring.md
translation_source_hash: a60dc24e2586e0b4fa379c52c25ed0f0ec2cb9a830a1c64a529f0b69284a1c7b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Firibgarlik monitoringi {#fraud-monitoring}

Iroha joylashtirilishida firibgarlikni kuzatish — reyestr hodisalari, so‘rovlar, ruxsatlar va ilova kontekstiga tayangan operatsion nazoratdir. Iroha nimalar yuborilgani, qabul qilingani, rad etilgani va yakuniy ravishda yozilganini qayd etadi. Kuzatuv tizimingiz biznes jarayoningiz uchun qaysi andozalar shubhali ekanini belgilaydi va bunday holatlarni tekshiruvchilarga yoki avtomatik javob nazoratlariga yo‘naltiradi.

Firibgarlik monitoringiga validator ichiga joylangan mantiq emas, alohida xizmat sifatida qarang. Xizmat reyestr faolligiga obuna bo‘lishi, uni zanjirdan tashqari xavf konteksti bilan boyitishi, dalillarni doimiy saqlashi va javob tranzaksiyalarini faqat aniq ruxsatlari bor hisoblar orqali yuborishi kerak.

Reyestrda bitta o‘rnatilgan nazorat vositasi bor: boshqaruv har bir tranzaksiyada tasdiqlangan baholash tizimi bergan xavf bahosi bo‘lishini talab qilishi mumkin. U standart holatda o‘chirilgan. [Xavf bahosini talab qilish](#require-a-risk-assessment) bo‘limiga qarang.

## Monitoring modeli {#monitoring-model}

Foydali monitoring konveyeri to‘rt bosqichdan iborat:

1. **Yig‘ish**: Torii hodisa oqimlari, so‘rovlar va metrikalardan reyestr va operator signallarini to‘plang.
2. **Boyitish**: hodisalarga mijoz holati, kontragentlar ro‘yxati, ilova seansi identifikatorlari, kutilayotgan cheklovlar va ish identifikatorlari kabi zanjirdan tashqari kontekstni qo‘shing.
3. **Aniqlash**: shubhali xatti-harakatni deterministik qoidalar, tekshiruvchilar navbati yoki xavfni ballash orqali toping.
4. **Javob berish**: operatorlarni ogohlantiring, ilova tomonidagi ish jarayonlarini to‘xtatib turing, keraksiz ruxsatlarni bekor qiling yoki boshqaruv tartibingiz ruxsat bersa, o‘zgarishni qoplaydigan tranzaksiyalarni yuboring.

Har bir validator bir xil qarorni qayta ijro etishi shart bo‘lmasa, siyosat qarorlarini konsensusdan tashqarida saqlang. Bajarish muhitidagi tekshiruv ruxsatlar va tranzaksiya yaroqliligini ta’minlashi kerak. Firibgarlik monitoringi esa xavfni tushuntirishi, dalillarni saqlashi va operatorlarga tez harakat qilishga yordam berishi kerak.

## Yig‘iladigan signallar {#signals-to-collect}

Tor obunalardan boshlang, kengroq oqimlarni esa faqat tekshiruv o‘tkazish uchun qo‘shing:

| Signal | Manba | Foydalanish |
| --- | --- | --- |
| Tranzaksiya holati | Konveyer hodisalari | Takroriy rad etishlar, muvaffaqiyatsiz avtorizatsiya urinishlari va odatdan tashqari yuborish shakllarini aniqlash |
| Hisob hayot sikli va metama’lumotlari | Ma’lumot hodisalari va hisob so‘rovlari | Yangi hisoblar, taxallus o‘zgarishlari, identifikatsiya yangilanishlari va kutilmagan metama’lumot tahrirlarini aniqlash |
| Aktiv balanslari va o‘tkazmalar | Aktiv ma’lumot hodisalari va aktiv so‘rovlari | Yuqori qiymatli harakat, ko‘p hisobga tez tarqatish, balansning bo‘shatilishi va odatdan tashqari kontragentlarni aniqlash |
| Rollar va ruxsatlar | Rol va ruxsat so‘rovlari, rol ma’lumot hodisalari | Imtiyozlarning oshirilishi, favqulodda berilgan ruxsatlar va eskirgan yuqori xavfli kirish huquqlarini aniqlash |
| Trigger va shartnoma o‘zgarishlari | Trigger, shartnoma va ijrochi hodisalari | Yangi avtomatlashtirish, o‘zgargan bajarilish yo‘llari va shubhali yangilashlarni aniqlash |
| Konfiguratsiya va tugun o‘zgarishlari | Konfiguratsiya va tugun hodisalari | Tekshirish, tarmoq yoki operator kuzatuviga ta’sir qiladigan boshqaruv o‘zgarishlarini aniqlash |
| Operator tizimlarining sog‘lomligi | `/metrics` va Sumeragi holat marshrutlari | Foydalanuvchining shubhali xatti-harakatini tugunning ortiqcha yuklanishi, navbat bosimi yoki tarmoq nosozliklaridan ajratish |

Qoidaga faqat hisoblar, aktivlar, rollar yoki konfiguratsiya o‘zgarishlari kerak bo‘lganda butun hodisalar oqimini qayta ishlamaslik uchun [hodisa filtrlaridan](/uz/blockchain/filters.md) foydalaning. Davriy solishtirish uchun oqimni sahifalangan [so‘rovlar](/uz/blockchain/queries.md) bilan birga ishlating, shunda monitor ishlamay qolgan vaqtdan keyin holatini tiklay oladi.

Hodisa oqimlari faqat jonli uzatiladi. Ularda qayta o‘qish kursori yo‘q, shuning uchun uzilib qolgan monitor oradagi hodisalarni o‘tkazib yuboradi. Oxirgi qayta ishlangan blok balandligini yozib boring. Qayta ulangach, yetishmayotgan bloklarni `/v1/blocks/stream` manzilidagi bloklar oqimidan o‘qing yoki ma’lumotlarni so‘rovlar bilan solishtirib to‘ldiring. Bloklar oqimi uchun `CanReadAllLedgerData` ruxsati kerak. Bundan tashqari, monitor cheklangan ma’lumotlar makonidagi hodisalarni faqat uning hisobi shu makonni o‘qish huquqiga ega bo‘lsa ko‘radi.

## Aniqlash qoidalari {#detection-rules}

Keng tarqalgan qoida oilalari:

| Qoida oilasi | Shart misoli | Odatdagi javob |
| --- | --- | --- |
| Tezlik | Hisob qisqa vaqt oralig‘ida kutilgandan ko‘p summa yoki ko‘p sonli o‘tkazma jo‘natadi | Tekshiruvchilarni ogohlantirish va shu hisob uchun ilova tomonida mablag‘ yechib olishni to‘xtatib turish |
| Ko‘p hisobga tarqatish | Mablag‘ bitta hisobdan yangi paydo bo‘lgan ko‘plab hisoblarga ko‘chadi | Keyingi o‘tkazmalarga ruxsat berishdan oldin qo‘lda tasdiqlashni talab qilish |
| Balansning bo‘shatilishi | Kalit, taxallus yoki metama’lumot o‘zgarishidan ko‘p o‘tmay hisob balansining katta qismi chiqib ketadi | Hisob egallab olingan bo‘lishi mumkin deb yuqoriroq bosqichga o‘tkazish |
| Imtiyozlarning oshirilishi | Yuqori xavfli ruxsat yoki rol o‘zgarishlar uchun ajratilgan vaqtdan tashqarida beriladi | Operatorlarni ogohlantirish va ruxsat bergan tranzaksiyani ko‘rib chiqish |
| Rad etishlarning keskin ko‘payishi | Bitta imzolovchi yoki mijozning tranzaksiyalari qayta-qayta rad etiladi | Hisobga kirish ma’lumotlari suiiste’mol qilinishi, integratsiya xatolari yoki tizimni paypaslab ko‘rishni tekshirish |
| Avtomatlashtirish o‘zgarishi | Trigger, shartnoma yoki ijrochiga oid obyekt kutilmaganda o‘zgaradi | O‘zgarish ko‘rib chiqilmaguncha unga bog‘liq ish jarayonlarini to‘xtatib turish |
| Boshqaruvga daxldor o‘zgarish | Tugun, konfiguratsiya yoki bajarish muhiti holati tasdiqlangan arizasiz o‘zgaradi | Boshqaruv yozuvi va hodisalarga javob berish jarayoni bilan solishtirish |

Qoidalarda qanday dalil kerakligi, qaysi vaqt oralig‘i baholanishi, qanday amal bajarilishi hamda ishni kim yoki qaysi tizim yopa olishi aniq ko‘rsatilishi kerak. Mijoz xavfi, aktiv turi yoki yurisdiksiyaga bog‘liq chegara qiymatlari bir martalik skriptlarda emas, monitoring xizmati konfiguratsiyasida turishi kerak.

## Xavf bahosini talab qilish {#require-a-risk-assessment}

Boshqaruv `fraud_admission_policy_v1` maxsus parametri orqali qabul qilish tekshiruvini yoqishi mumkin. Shundan keyin har bir tugun keyingi blokdan boshlab har bir tranzaksiyaga bir xil qoidani qo‘llaydi:

| Maydon | Ma’nosi |
| ------------------------------ | ------------------------------------------------------------------- |
| `version` | Har doim `1` |
| `enabled` | Tekshiruvni yoqadi. Standart holatda o‘chirilgan |
| `required_minimum_band` | Qabul qilinadigan eng past daraja. U ko‘rsatilmasa, hech narsa tekshirilmaydi |
| `missing_assessment_permitted` | Bahosi yo‘q tranzaksiya baribir qabul qilinishi yoki qilinmasligi |
| `attesters` | Ko‘pi bilan 256 ta baholash tizimi; har birida `engine_id` va ochiq kalit bor |

Mijoz imzolashdan oldin baholash xizmatidan baho oladi va natijani tranzaksiya metama’lumotlariga joylaydi:

| Metama’lumot kaliti | Qiymati |
| ---------------------------- | ---------------------------------------------------------------- |
| `fraud_assessment_band` | `low`, `medium`, `high` yoki `critical` |
| `fraud_assessment_tenant` | Bahoni so‘ragan to‘lov provayderining nomi |
| `fraud_assessment_score_bps` | Ball, ko‘pi bilan 10,000. U darajaga mos kelishi kerak |
| `fraud_assessment_envelope` | Imzolangan `FraudAssessment`; Norito formatida kodlangan va base64 ko‘rinishida yozilgan |
| `fraud_assessment_digest` | Bahoning imzosiz xeshi, o‘n oltilik ko‘rinishda |

Tugun kutilgan darajani ball asosida ikki shkaladan biri bo‘yicha aniqlaydi:

| Ball | `low` | `medium` | `high` | `critical` |
| ------------- | ----------- | ----------- | ----------- | ------------ |
| 1,000 yoki undan kam | 0-249 | 250-549 | 550-749 | 750-1,000 |
| 1,000 dan yuqori | 1,001-2,499 | 2,500-5,499 | 5,500-7,499 | 7,500-10,000 |

Baholash tizimingizda bitta shkaladan foydalaning. 0 dan 10,000 gacha bo‘lgan shkalada 1,000 va undan kam ballardan qoching, chunki tugun ularni kichik shkala bo‘yicha o‘qiydi: 900 ball `critical` hisoblanadi.

Siyosatda tasdiqlovchi tizimlar ko‘rsatilgan bo‘lsa, o‘ram va dayjest majburiydir. Bunda tugun baholash tizimining imzosini, imzolangan ball metama’lumotlardagi ballga tengligini va dayjestni tekshiradi.

Bu tekshiruvga tayanishdan oldin uning cheklovlarini bilib oling:

- U eng past darajadan **quyi** darajani rad etadi. `required_minimum_band` qiymati `low` bo‘lsa, har bir yaroqli baho, jumladan `critical` ham o‘tadi. Tekshiruv faqat baholash tizimi biror narsani baholaganini isbotlaydi. U xavfli to‘lovlarni to‘smaydi.
- Tugun tizimning `decision` qarorini o‘qimaydi va bahoni tranzaksiya bilan solishtirmaydi. Imzolangan bahoni boshqa tranzaksiyaga biriktirish mumkin. Undan qayta foydalanishni xizmatingiz rad etishi kerak.
- Tasdiqlovchi tizimlar bo‘lmasa, ball faqat yuboruvchining da’vosidir.
- Metama’lumotlar ochiq. To‘lov provayderi uchun psevdonim ishlating va mijozlar ma’lumotlarini hech qachon kiritmang.
- O‘rnatilgan to‘lov va maxfiy hisob-kitob amallari metama’lumot yubormaydi, shuning uchun bahoni talab qiladigan siyosat ularni rad etadi.

Tugun konfiguratsiyasidagi `[fraud_monitoring]` bo‘limida faqat baholash xizmatining `service_endpoints`, `connect_timeout_ms` (500) va `request_timeout_ms` (1500) sozlamalari bor. Bu sozlamalar tranzaksiyani na qabul qila oladi, na rad eta oladi.

Telemetriya yoqilgan bo‘lsa, `/metrics` tekshiruv haqida hisobot beradi:

| Metrika | Nimani sanaydi |
| ------------------------------------ | -------------------------------------------------------------- |
| `fraud_psp_assessments_total` | Baholar, provayder va daraja bo‘yicha |
| `fraud_psp_missing_assessment_total` | Bahosi yo‘q tranzaksiyalar, `missing` yoki `permitted` sababi bilan |
| `fraud_psp_invalid_metadata_total` | Noto‘g‘ri tuzilgan metama’lumotlar, maydon bo‘yicha |
| `fraud_psp_attestation_total` | Imzo va dayjest natijalari, baholash tizimi bo‘yicha |
| `fraud_psp_score_bps` | Ballar taqsimoti |

## Hisoblarning xavf yozuvlari {#account-risk-records}

Reyestr komissiya koeffitsiyenti siyosatini va har bir hisob uchun xavf qiymatini ham saqlashi mumkin. Bu qism Hijiri deb ataladi. Uni yangilash uchun `CanSetHijiriParameters` ruxsati kerak.

Bu yozuvlar to‘lovlarga ta’sir qilmaydi. Hech bir komissiya hisobi ularni o‘qimaydi, ular tranzaksiyalarni to‘smaydi va validatorlarga ta’sir ko‘rsatmaydi. Firibgarlikka qarshi nazorat vositasi sifatida ularga tayanmang.

## Javob choralari {#response-controls}

Ogohlantirishlarni yoqishdan oldin javob amallarini ishlab chiqing. Jiddiy firibgarlik ishi uchun aniqlashdan cheklashgacha bo‘lgan hujjatlashtirilgan tartib bo‘lishi kerak:

- ta’sirlangan domen yoki aktiv ta’rifi uchun javobgar xavfsizlik, ekspluatatsiya va biznes mas’ullarini xabardor qilish
- aniqlash qoidasi ishlatgan blok balandligi, blok xeshi, tranzaksiya xeshi, vakolatli hisob, foydali yuk va so‘rovning holat nusxasini saqlab qo‘ying
- xaridni rasmiylashtirish, mablag‘ yechib olish, imzolash, ko‘prik yoki hisob-kitob jarayonlari kabi reyestrdan tashqaridagi ilova amallarini to‘xtatib turish
- hodisaga javob berish rejasiga ko‘ra endi asosi qolmagan rol yoki ruxsatlarni bekor qilish
- faol boshqaruv siyosati va ruxsatlar modeli yo‘l qo‘ygandagina keyingi reyestr tranzaksiyalarini yuborish
- dalillar imzolovchi oshkor bo‘lganini ko‘rsatsa, kalitlarni almashtirish

Monitoring xizmatiga keng yozish huquqini bermang. Xizmatga bajarishi ruxsat etilgan javob amallari uchun zarur bo‘lgan eng kichik ruxsatlar to‘plamiga ega alohida texnik hisobdan foydalaning. Aktivlarni ko‘chirishi, ruxsatlarni o‘zgartirishi yoki validatorlarga tegishli konfiguratsiyani almashtirishi mumkin bo‘lgan har qanday ish jarayonida inson tasdig‘i saqlanib qolishi kerak.

## Dalillar va saqlash muddati {#evidence-and-retention}

Monitoring dalillarini validator ma’lumotlari katalogidan alohida, faqat qo‘shib boriladigan tizimda saqlang. Har bir ogohlantirishda quyidagilar bo‘lishi kerak:

- hodisalar oqimining nomi va filtri
- blok balandligi va blok xeshi
- tranzaksiya xeshi va vakolatli hisob
- ta’sirlangan hisob, domen, aktiv, rol, trigger yoki konfiguratsiya identifikatori
- hodisaning xom foydali yuki yoki uning kanonik xeshi
- ogohlantirishni boyitishda ishlatilgan so‘rov natijalarining nusxalari
- qoida nomi, versiyasi, chegara qiymati, ball va tekshiruvchining qarori

Tarmoqning ma’lumotlarni boshqarish siyosati aniq ruxsat bermasa, nozik tekshiruv qaydlarini ochiq reyestr metama’lumotlari sifatida saqlamang. Zanjirdan tashqaridagi ishni zanjirdagi holatga bog‘lash kerak bo‘lsa, shaxsiy tafsilotlarni oshkor qilmaydigan ish identifikatori, imzolangan tasdiqnoma yoki xesh kommitmentini afzal ko‘ring.

## Joriy etish uchun nazorat ro‘yxati {#implementation-checklist}

- `/metrics` va operator marshrutlari uchun kerakli telemetriya profilini yoqing.
- Kuzatayotgan obyektlaringiz uchun Torii hodisa oqimlariga tor filtrlar bilan obuna bo‘ling.
- Oxirgi qayta ishlangan blok balandligini doimiy saqlang va qayta ulangandan keyin bo‘shliqlarni to‘ldiring.
- Oqimlarni muntazam jadval bo‘yicha sahifalangan so‘rovlar bilan solishtiring.
- Xavf chegaralari va ruxsat ro‘yxatlarini versiyalari boshqariladigan konfiguratsiyada saqlang.
- Avtomatik amallarni yoqishdan oldin ogohlantirish qoidalarini o‘tgan bloklarda sinab ko‘ring.
- Javob amallari uchun alohida texnik hisoblardan foydalaning.
- Berilgan rol va ruxsatlarni muntazam jadval bo‘yicha ko‘rib chiqing.
- Firibgarlik monitoringi ogohlantirishlarini hodisalarga javob berish jarayoniga kiriting.

## Tegishli sahifalar {#related-pages}

- [Hodisalar](/uz/blockchain/events.md)
- [Hodisalar oqimini o‘qish](/uz/cookbook/stream-events.md)
- [Filtrlar](/uz/blockchain/filters.md)
- [So‘rovlar](/uz/blockchain/queries.md)
- [Ruxsatlar](/uz/blockchain/permissions.md)
- [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Operatsion xavfsizlik](/uz/guide/security/operational-security.md)
