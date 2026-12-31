---
translation_locale: uz
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Aqlli shartnomalar {#smart-contracts}

Aqlli shartnoma — Iroha virtual mashinasida (IVM) ishlaydigan va tranzaksiya ichida reyestr holatini o‘zgartiradigan dastur. Uni Kotodama tilida yozishingiz, joylashtirishingiz va uning *kirish nuqtalari* deb ataladigan funksiyalarini chaqirishingiz mumkin. Shartnomani qadamma-qadam joylashtirish va chaqirish uchun [Aqlli shartnomani yig‘ish va joylashtirish](/uz/cookbook/smart-contracts.md) sahifasiga qarang.

<FlowScene name="contract">

1. Siz Kotodama manba kodini IVM baytkodiga kompilyatsiya qilasiz.
2. Joylashtirish tranzaksiyasi baytkodni reyestrda saqlaydi va unga manzil beradi.
3. Mijoz shu manzildagi kirish nuqtasini chaqiradigan tranzaksiyani imzolaydi.
4. Har bir validator dasturni IVM ichida bajaradi va bir xil holat o‘zgarishlarini oladi.
5. Chaqiruv ilovalar kuzatishi mumkin bo‘lgan hodisalar haqida xabar beradi.

</FlowScene>

Tranzaksiya bitta `Executable` foydali yukini tashiydi:

- `Executable::Instructions`: Iroha maxsus ko‘rsatmalarining tartiblangan to‘plami
- `Executable::ContractCall`: joylashtirilgan shartnoma nusxasini havola orqali chaqirish
- `Executable::Batch`: birga muvaffaqiyatli yoki birga muvaffaqiyatsiz tugaydigan ko‘rsatmalar va shartnoma chaqiruvlarining tartiblangan aralashmasi
- `Executable::Ivm`: Iroha VM baytkodi

Ma’lumotlar modelida natijalarining isboti bor baytkod uchun `Executable::IvmProved` ham belgilangan. Uni hech bir tarmoq qabul qilmaydi: Torii bunday tranzaksiyani `PRTRY:PROVED_EXECUTION_UNAVAILABLE` bilan rad etadi.

Kotodama — Iroha uchun yuqori darajadagi aqlli shartnoma tili. `.ko` manba fayli deterministik IVM baytkodiga kompilyatsiya qilinadi; joylashtirish uchun u odatda `.to` artefakti sifatida saqlanadi. Kotodama faqat IVM uchun mo‘ljallangan. U RISC-V yoki WebAssembly uchun kod yaratmaydi.

Har bir kompilyator diagnostikasining barqaror kodi bor; kodlar [Kotodama diagnostikasi](/uz/reference/kotodama-diagnostics.md) ma’lumotnomasida tushuntirilgan.

IVM — yagona virtual mashina, 1-versiya esa yagona ilova ikkilik interfeysi (ABI). ABI dastur foydalanishi mumkin bo‘lgan tizim chaqiruvlari va ma’lumot formatlarini belgilaydi. Tugunlar uni dasturni qabul qilganda va uni bajarganda yana tekshiradi.

## Yozuvlar bilan ishlash {#working-with-records}

Har bir saqlanadigan obyektni yozuvda saqlang. Uni bir marta `var` bog‘lanishiga o‘qing, maydonlarini yangilang va yozuvni aniq tarzda qayta saqlang.

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` mavjud bo‘lmagan qiymatni shu xato bilan rad etadi. Xarita yozuvining maydoniga joyida qiymat berib bo‘lmaydi, shuning uchun `Values[id].value = ...` rad etiladi; buning o‘rniga yozuvdan nusxa oling, uni o‘zgartiring va saqlang. Ikkala yozish amalini ham nusxa doirasidagi `CounterAdmin` ruxsati himoya qiladi. Nusxaning joriy egasi bo‘lgan hisob yoki aynan shu ruxsat egasi uni chaqiruvchilarga joylashtirilgan `contract` manzili va `permission: "CounterAdmin"` bilan `CanUseContractPermission` sifatida berishi mumkin.

## Aqlli shartnomalardan qachon foydalanish kerak {#when-to-use-smart-contracts}

Tranzaksiyani bevosita ifodalash mumkin bo‘lsa, oddiy ko‘rsatmalardan foydalaning:

- obyektlarni ro‘yxatdan o‘tkazish yoki ro‘yxatdan chiqarish
- aktivlarni zarb qilish, yo‘q qilish yoki o‘tkazish
- metama’lumotlarni yangilash
- ruxsatlar berish yoki ularni bekor qilish
- triggerni bajarish
- zanjirdagi parametrlarni belgilash

Tranzaksiyaga statik ko‘rsatmalar ketma-ketligi bilan ifodalash noqulay bo‘lgan tayyor mantiq kerak bo‘lganda yoki joylashtirilgan shartnoma nusxasini havola orqali chaqirish lozim bo‘lganda aqlli shartnomadan foydalaning.

## IVM bajariladigan dasturlari {#ivm-executables}

`Executable::Ivm` xom IVM baytkodini o‘z ichiga oladi. Tugunlar bu baytkodni zanjir uchun sozlangan bajarish muhiti cheklovlari doirasida bajaradi. Baytkodni kichik va deterministik saqlang; shartnomalar tranzaksiya bajarilishining bir qismi bo‘lgani uchun konsensusga ta’sir qiladi.

Kompilyatsiya qilingan dastur 48 baytli sarlavha bilan boshlanadi. Unda sarlavha versiyasi, bajarish cheklovlari, ABI versiyasi va dastur mo‘ljallab kompilyatsiya qilingan ABI xeshi ko‘rsatiladi.

<ByteLayout name="ivm">

1. Dastlabki to‘rt bayt `IVM` va undan keyingi nol baytdan iborat.
2. Sarlavhaning asosiy versiyasi — `1`.
3. Sarlavhaning kichik versiyasi — `1`.
4. Rejim — `00`; nol bilimli isbot trassirovkasi bilan ishlaydigan dastur uchun esa `01`.
5. Sikllar cheklovi nol bilimli isbot trassirovkasiga taalluqli. Boshqa dasturlar uchun u nolga teng.
6. ABI versiyasi — `1`.
7. ABI xeshi dastur kutadigan tizim chaqiruvlarining aniq to‘plamini ko‘rsatadi.

</ByteLayout>

Ko‘rsatmalar kengligi 32 bit bo‘lib, ular 32 ta umumiy maqsadli 64 bitli registrdan foydalanadi. `r0` registri o‘qilganda doim nol qaytaradi. [Sarlavha spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md) va [IVM README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md) fayliga qarang.

Bu cheklovlar har bir bajarilishga taalluqli. Tarmoq qiymatlarni o‘zgartirishi mumkin:

| Cheklov | Standart qiymat |
| --- | --- |
| Gaz | Imzolovchi tranzaksiyada belgilaydigan, blokning gaz cheklovidan oshmaydigan gaz cheklovi |
| Xotira | 1 MiB |
| Natija | 4,096 element va 8 MiB |
| Joylashtirilgan shartnoma baytkodining hajmi | 16 MiB |

Gaz dastur bajargan ishni o‘lchaydi. Gazi tugagan dastur to‘xtaydi va uning barcha o‘zgarishlari bekor qilinadi.

## IVM tizim chaqiruvlari {#ivm-syscalls}

IVM baytkodi raqamlangan tizim chaqiruvlari orqali xost muhitiga murojaat qiladi. Quyidagi ABI 1-versiyasining tizim chaqiruvlari qat’iy belgilangan Iroha manba kodidan yaratilgan.

::: details ABI 1-versiyasining tizim chaqiruvlari

```generated-reference
ivm-syscalls
```

:::

## Joylashtirilgan shartnoma chaqiruvlari {#deployed-contract-calls}

`Executable::ContractCall` joylashtirilgan shartnoma nusxasini manzil bo‘yicha chaqiradi. Undan shartnoma kodi alohida ro‘yxatdan o‘tkazilganda va tranzaksiyalar har safar baytkodni tashish o‘rniga uni havola orqali chaqirishi kerak bo‘lganda foydalaning. Chaqiruvda shartnoma manzili, kutilayotgan kod xeshi, kirish nuqtasi va uning argumentlari ko‘rsatiladi. Agar shu paytda shartnomada boshqa kod bo‘lsa, chaqiruv muvaffaqiyatsiz tugaydi.

Shartnoma manzili `irohac` bilan boshlanadi. U tarmoq identifikatori, ma’lumotlar makoni, joylashtiruvchi hisob va joylashtirish raqamidan hosil qilinadi, shuning uchun bir xil shartnomaning manzili har bir tarmoqda har xil bo‘ladi.

Kotodama tilida to‘rt turdagi kirish nuqtasi bor:

| E’lon | Vazifasi |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | Holatni o‘zgartira oladigan ochiq funksiya |
| `view fn` | Faqat holatni o‘qiydigan ochiq funksiya |
| `hajimari` (`始まり`) | Birinchi faollashtirishdan keyin bir marta ishlab, holatni sozlaydi |
| `kaizen` (`改善`) | Yangilashdan keyin bir marta ishlab, holatni ko‘chiradi |

Har bir ochiq funksiya uni kim chaqira olishini e’lon qiladi. `authorize(anyone)` har qanday hisobga ruxsat beradi. `authorize(Name)` faqat shartnomaning `Name` ruxsatiga ega hisoblarga yo‘l qo‘yadi. Uni shartnoma egasi [`CanUseContractPermission`](/uz/reference/permissions.md) bilan beradi.

## Shartnomaning hayot sikli va egaligi {#contract-lifecycle-and-ownership}

Joylashtirilgan har bir manzil, hatto shartnoma faol bo‘lmagan paytda ham, `ContractLifecycleControlV1` yozuvini saqlab qoladi. Yozuvda birinchi joylashtirishning o‘zgarmas kelib chiqish ma’lumotlari, joriy va kutilayotgan ega, Parlamentning bekor qilinishi mumkin bo‘lgan vakolat topshirig‘i (agar bo‘lsa), faol kod xeshi, eng oxirgi faol bo‘lgan kod xeshi, solishtirib almashtirish uchun nolga teng bo‘lmagan tahrir raqami va saqlangan favqulodda to‘xtatib turish (agar bo‘lsa) turadi. Bevosita joylashtirish yuboruvchi hisobni ega qilib tayinlaydi va uni joylashtirish manbasi sifatida yozadi. Parlament orqali joylashtirish Parlamentni ega qilib tayinlaydi; uning taklif kiritgan hisobi, taklif mazmuni identifikatori va muvaffaqiyatli boshqaruv urinishi identifikatori faqat kelib chiqish ma’lumotlari sifatida yoziladi.

Ro‘yxatdan o‘tgan har qanday hisob, komissiyalarni to‘lasa, shartnoma artefaktini ro‘yxatdan o‘tkazishi va uni joylashtirishi mumkin. Konfiguratsiyada belgilangan himoyalangan nomlar fazolari bundan mustasno: u yerda birinchi hayot sikli yozuvini faqat Parlamentning sertifikatlangan joylashtirish yo‘li yaratishi mumkin.

Hayot siklining egasi bitta hisob yoki Parlament bo‘ladi. Hisobga tegishli egalikni o‘zgartirish uchun `OfferContractOwnership`, keyin esa kutilayotgan eganing `AcceptContractOwnership` ko‘rsatmasi ishlatiladi; joriy ega qabul qilinmagan taklifni `CancelContractOwnershipOffer` bilan qaytarib olishi mumkin. Qabul qilish Parlamentga berilgan har qanday vakolat topshirig‘ini o‘chiradi. Hisob shartnomaga egalik qilib turganda yoki qabul qilinmagan taklifda kutilayotgan ega bo‘lganda uni o‘chirish rad etiladi.

Hisob egasi Parlamentga shartnomani yangilash, faollashtirish yoki faolsizlantirishga ruxsat berishi, keyin esa bu vakolat topshirig‘ini bekor qilishi mumkin. Vakolat topshirig‘i Parlamentga egalikni o‘tkazish yoki topshiriqning o‘zini o‘zgartirishga hech qachon ruxsat bermaydi. Parlamentga tegishli shartnomalardagi o‘zgarishlar va Parlament tomonidan qabul qilish boshqaruvning sertifikatlangan ta’sirlari orqali kuchga kiritiladi.

Bevosita `ActivateContractInstance` va `DeactivateContractInstance` ko‘rsatmalari faqat joriy ega hisobga ochiq. Ularda yozuvning aniq `expected_revision` qiymati bo‘lishi shart; eskirgan yoki nolga teng tahrirlar rad etiladi. Bevosita faollashtirish hayot sikli yozuvini yarata olmaydi va `active_code_hash` ni o‘zgartirishdan oldin ro‘yxatdan o‘tgan artefakt, manifest va ABI yaroqliligini tekshiradi. Yangi kod shartnoma holatini o‘qib bo‘ladigan holda saqlashi kerak: u mavjud holat kalitini olib tashlay, qayta nomlay yoki uning turini o‘zgartira olmaydi. Agar u yakka qiymat qo‘shsa, shu qiymatni belgilash uchun unda `kaizen` ilgak funksiyasi bo‘lishi kerak. Faolsizlantirish faol kod xeshini tozalaydi, lekin egalik va kelib chiqish ma’lumotlarini saqlab qoladi. Hayot siklining har bir muvaffaqiyatli o‘tishi tahrirni oshiradi va o‘tishdan keyingi to‘liq holatni hodisa sifatida chiqaradi.

Faollashtirish manifestda e’lon qilingan bitta hayot sikli ilgak funksiyasini ham navbatga qo‘yishi mumkin. Manifestida `EntryPointKind::Hajimari` kirish nuqtasi (`hajimari`/`始まり`) bo‘lgan birinchi faollashtirish `Hajimari` ni navbatga qo‘yadi. Faol manzilni manifestida `EntryPointKind::Kaizen` kirish nuqtasi (`kaizen`/`改善`) bo‘lgan kodga qayta bog‘lash `Kaizen` ni navbatga qo‘yadi. Bog‘lanish darhol o‘zgaradi, lekin shartnoma hali tayyor bo‘lmaydi: navbatga qo‘yilgan aynan o‘sha ilgak funksiya muvaffaqiyatli bajarilmaguncha har bir `Kotoage` va `View` chaqiruvi rad etiladi. Ilgak funksiya kutilayotgan paytda yana faollashtirish ham rad etiladi.

Tayyorlab qo‘yilgan ilgak funksiyani o‘sha shartnoma manzilida va yangi kod xeshi bilan `Executable::ContractCall` orqali chaqiring; bunda aynan `hajimari` yoki `kaizen` kirish nuqtasidan va uning manifestida e’lon qilingan argumentlardan foydalaning. Chaqiruvchiga aynan shu manzil va ilgak funksiya uchun `CanInvokeContractEntrypoint` ruxsati kerak. Uni shartnoma egasi bo‘lgan hisob, jumladan, o‘ziga ham berishi mumkin. Kutilayotgan belgida bajarish muhiti yaratgan deterministik `transition_id` va yangi `code_hash` bo‘ladi; `Kaizen` belgisida `previous_code_hash` ham bo‘ladi. Mijozlar `transition_id` ni hisoblamaydi ham, yubormaydi ham. Muvaffaqiyatli ilgak funksiya belgini atomik ravishda ishlatib yuboradi, muvaffaqiyatsizi esa uni keyingi qayta urinish uchun kutish holatida qoldiradi.

Favqulodda darajadagi Parlament taklifi to‘xtatib turishni faqat Parlamentning to‘liq konveyeri orqali va Siyosat hay’atining dastlabki o‘rinlarining kamida uchdan ikki qismi “Ha” ovozini berganda joriy etishi mumkin. To‘xtatib turish joriy tahrir, kod xeshi va nolga teng bo‘lmagan insident dayjestini bog‘laydi hamda ko‘pi bilan 3,600 blok davom etadi. U faqat chaqiruvlar va trigger bajarilishini to‘xtatib tura oladi: uni uzaytirib bo‘lmaydi, u kod, egalik yoki vakolat topshirig‘ini o‘zgartira olmaydi. Chaqiruvlar va mos trigger bajarilishlari joriy etish balandligidan muddat tugash balandligigacha (uning o‘zi kirmaydi) bloklanadi. Muddat tugashi bajarilishni avtomatik tiklaydi, lekin to‘xtatib turish yozuvini o‘chirmaydi. Yozuv tozalanishidan oldin sertifikatlangan `CompleteEmergencyHoldRetrospective` amali aynan shu to‘xtatib turish identifikatorlari va dayjestini hamda nolga teng bo‘lmagan xulosa ildizini bog‘lashi shart; bu retrospektiv ko‘rib chiqish tugamaguncha boshqa to‘xtatib turishni joriy etib bo‘lmaydi.

Ilova API yoqilgan bo‘lsa, autentifikatsiyadan o‘tgan mijoz saqlangan holatni `GET /v1/gov/contracts/{contract_address}` bilan o‘qishi mumkin. Undagi `found` maydoni manzilda hozir faol kod borligini emas, balki hayot sikli yozuvi mavjudligini bildiradi.

## Ishlatishga oid tavsiyalar {#operational-guidance}

- Shartnomalarni deterministik saqlang. Shartnomaning ishlashi mahalliy tizim soatiga, xost fayl tizimi holatiga, tarmoq chaqiruvlariga yoki tugunning boshqa mahalliy kirish ma’lumotlariga bog‘liq bo‘lmasligi shart.
- Foydali yuklarni ixcham saqlang. Katta baytkod tranzaksiya hajmini va blokni tarqatish xarajatini oshiradi.
- Reyestrdagi oddiy o‘zgarishlar uchun tiplangan ko‘rsatmalarni afzal ko‘ring. Ularni audit qilish osonroq va bajarish arzonroq.
- Shartnoma egaligi va ilgak funksiya ruxsatlariga yuqori xavfli operatsion nazorat vositalari sifatida munosabatda bo‘ling. Ega shartnoma kodini almashtira oladi.

Shuningdek qarang:

- [Aqlli shartnomani yig‘ish va joylashtirish](/uz/cookbook/smart-contracts.md)
- [Ko‘rsatmalar](/uz/blockchain/instructions.md)
- [Triggerlar](/uz/blockchain/triggers.md)
- [Ruxsatlar](/uz/blockchain/permissions.md)
- [Ma’lumotlar modeli sxemasi](/uz/reference/data-model-schema.md)
