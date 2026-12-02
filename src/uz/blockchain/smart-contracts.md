---
translation_locale: uz
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# Aqlli shartnomalar {#smart-contracts}

Iroha tranzaksiyalari `Executable` foydali yuklarini bajaradi. Joriy ma’lumotlar modeli quyidagilarni qo‘llab-quvvatlaydi:

- `Executable::Instructions`: Iroha maxsus ko‘rsatmalaridan iborat tartibli majmua;
- `Executable::ContractCall`: joylashtirilgan shartnoma nusxasini havola orqali chaqirish;
- `Executable::Ivm`: Iroha VM baytkodi;
- `Executable::IvmProved`: oldindan hisoblangan ko‘rsatmalar qoplami va isbot majburiyatlariga ega Iroha VM baytkodi.

Kotodama — Iroha yuqori darajadagi aqlli shartnoma tili. `.ko` manba fayli deterministik IVM baytkodiga kompilyatsiya qilinadi va joylashtirish uchun odatda `.to` artefakti sifatida saqlanadi. Kotodama faqat IVM ni nishonlaydi; RISC-V yoki WebAssembly ni emas.

Har bir kompilyator diagnostikasining barqaror kodi bor; kodlar [Kotodama diagnostikasi](/uz/reference/kotodama-diagnostics.md) ma’lumotnomasida tushuntirilgan.

Birinchi reliz faqat ABI ning 1-versiyasini qo‘llab-quvvatlaydi. Tizim chaqiruvlari va ko‘rsatkich-ABI siyosati qabul qilish hamda bajarishda majburiy qo‘llanadigan yagona shartsiz V1 shartnomasidir; muqobil bajarish muhiti rejimi yo‘q.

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

Tranzaksiyani bevosita ifodalash mumkin bo‘lsa, odatiy ko‘rsatmalardan foydalaning:

- obyektlarni ro‘yxatdan o‘tkazish yoki chiqarish;
- aktivlarni zarb qilish, yoqish yoki o‘tkazish;
- metama’lumotni yangilash;
- ruxsatlarni berish yoki bekor qilish;
- triggerni bajarish;
- zanjirdagi parametrlarni o‘rnatish.

Tranzaksiyaga statik ko‘rsatmalar ketma-ketligi bilan ifodalash noqulay bo‘lgan paketlangan mantiq kerak bo‘lsa yoki joylashtirilgan shartnoma nusxasini havola orqali chaqirish lozim bo‘lsa, aqlli shartnomadan foydalaning.

## IVM bajariladigan foydali yuklari {#ivm-executables}

`Executable::Ivm` xom IVM baytkodini olib yuradi. Tugunlar uni zanjir uchun sozlangan bajarish muhiti chegaralarida bajaradi. Baytkodni kichik va deterministik saqlang; shartnomalar tranzaksiya bajarilishining bir qismi bo‘lgani uchun konsensusga ta’sir qiladi.

`Executable::IvmProved` isbot olib yuradigan jarayonlar uchun mo‘ljallangan. U quyidagilarni o‘z ichiga oladi:

- IVM baytkodi;
- deterministik ko‘rsatmalar qoplami;
- bajarish hodisalari majburiyati;
- gaz siyosati majburiyati.

Isbot qoplamni bajarilgan baytkodga bog‘laydi. Konveyer siyosatiga qarab, tasdiqlovchilar isbotni tekshirishi va qo‘shimcha xavfsizlik tekshiruvi sifatida bajarishni takrorlashi mumkin.

## IVM tizim chaqiruvlari {#ivm-syscalls}

IVM baytkodi raqamlangan tizim chaqiruvlari orqali xost muhitiga murojaat qiladi. Quyidagi ABI 1-versiyasining tizim chaqiruvlari qat’iy belgilangan Iroha manba kodidan yaratilgan.

::: details ABI 1-versiyasining tizim chaqiruvlari

```generated-reference
ivm-syscalls
```

:::

## Joylashtirilgan shartnoma chaqiruvlari {#deployed-contract-calls}

`Executable::ContractCall` joylashtirilgan shartnoma nusxasini manzil orqali chaqiradi. Shartnoma kodi alohida ro‘yxatdan o‘tgan va tranzaksiyalar baytkodni har safar olib yurish o‘rniga uni havola orqali chaqirishi kerak bo‘lsa, undan foydalaning.

## Shartnoma hayot davri va egalik {#contract-lifecycle-and-ownership}

Har bir joylashtirilgan manzil shartnoma faol bo‘lmaganida ham `ContractLifecycleControlV1` yozuvini saqlaydi. Yozuvda birinchi joylashtirishning o‘zgarmas kelib chiqishi, joriy va kutilayotgan ega, bekor qilinadigan Parlament vakolati (agar bo‘lsa), faol kod xeshi, noldan farqli solishtirish-va-almashtirish tahriri hamda saqlanayotgan favqulodda cheklov (agar bo‘lsa) bo‘ladi. Bevosita joylashtirish joylashtiruvchi hisobni ega qiladi va uni joylashtirish manbai sifatida qayd etadi. Parlament joylashtirishi Parlamentni ega qiladi va kelib chiqish sifatida taklifchi, taklif mazmuni identifikatori va muvaffaqiyatli boshqaruv urinishi identifikatorini qayd etadi.

Himoyalangan nomlar makoniga xom joylashtirish rad etiladi. U yerdagi manzillar faqat sertifikatlangan Parlament joylashtirish yo‘li orqali yaratiladi.

Hayot davri egasi yo bitta hisob, yo Parlament bo‘ladi. Hisob egasi `OfferContractOwnership` dan foydalanadi va taklifni `CancelContractOwnershipOffer` bilan qaytarib olishi mumkin. Parlament egasi sertifikatlangan `OfferOwnership` va `CancelOwnershipOffer` amallaridan foydalanadi. Kutilayotgan hisob `AcceptContractOwnership` bilan, kutilayotgan Parlament esa sertifikatlangan `AcceptParliamentOwnership` orqali qabul qiladi. Taklifni qabul qilish Parlamentga berilgan har qanday vakolatni bekor qiladi. Hisob shartnomaga egalik qilayotgan yoki ochiq taklifda kutilayotgan ega bo‘lib turgan paytda uni ro‘yxatdan chiqarib bo‘lmaydi.

Hisob egasi Parlamentga shartnomani faollashtirish yoki faolsizlantirishga ruxsat berib, keyin bu vakolatni bekor qilishi mumkin, ammo vakolat Parlamentga hech qachon egalikni o‘tkazish yoki vakolatni o‘zgartirish imkonini bermaydi. Parlamentga tegishli o‘zgarishlar va Parlamentning qabul qilishi sertifikatlangan boshqaruv ta’sirlari orqali amalga oshiriladi.

Xom `ActivateContractInstance` va `DeactivateContractInstance` ko‘rsatmalari faqat joriy hisob egasiga ochiq. Ular yozuvning aniq `expected_revision` qiymatini olib yurishi shart; eskirgan yoki nol tahrir xavfsiz tarzda rad etiladi. Xom faollashtirish hayot davri yozuvini yarata olmaydi va `active_code_hash` ni o‘zgartirishdan avval ro‘yxatdan o‘tgan artefakt, manifest va ABI ni tekshiradi. Faolsizlantirish faol kod xeshini tozalaydi, ammo egalik va kelib chiqishni saqlaydi. Har bir muvaffaqiyatli hayot davri o‘tishi tahrirni oshiradi va amaldan keyingi butun holatni chiqaradi.

Faollashtirish manifest e’lon qilgan bitta hayot davri ilgagini ham tayyorlashi mumkin. Manifestida `EntryPointKind::Hajimari` kirish nuqtasi (`hajimari`/`始まり`) bo‘lgan dastlabki faollashtirish `Hajimari` ni tayyorlaydi. Faol manzilni manifestida `EntryPointKind::Kaizen` kirish nuqtasi (`kaizen`/`改善`) bo‘lgan kodga qayta bog‘lash `Kaizen` ni tayyorlaydi. Bog‘lanish darhol o‘zgaradi, ammo shartnoma hali tayyor emas: aynan tayyorlangan ilgak muvaffaqiyatli tugamaguncha har bir `Kotoage` va `View` chaqiruvi rad etiladi. Ilgak kutilayotganida boshqa faollashtirish ham rad etiladi.

Tayyorlangan ilgakni ayni shartnoma manzili va yangi kod xeshida `Executable::ContractCall` bilan, aynan `hajimari` yoki `kaizen` kirish nuqtasi va uning manifestida e’lon qilingan argumentlardan foydalanib chaqiring. Chaqiruvchi shu ilgak uchun manzil va selektor doirasidagi `CanInvokeContractEntrypoint` ruxsatiga ega bo‘lishi kerak; egalikning o‘zi chaqiruvga vakolat bermaydi. Bu ruxsatni hayot davrining joriy egasi bo‘lgan hisob, aynan shu ruxsat egasi, aqlli shartnoma kodi menejeri yoki genezis berishi mumkin. Kutilayotgan belgi bajarish muhiti hosil qilgan deterministik `transition_id` va yangi `code_hash` ni, `Kaizen` belgisi esa `previous_code_hash` ni ham o‘z ichiga oladi. Mijozlar `transition_id` ni hisoblamaydi ham, yubormaydi ham. Muvaffaqiyatli ilgak belgini atomik sarflaydi, muvaffaqiyatsiz ilgak esa keyinroq qayta urinish uchun uni kutilayotgan holatda qoldiradi.

Parlamentning favqulodda darajadagi taklifi joriy tahrir, kod xeshi va noldan farqli hodisa dayjestini bog‘lasa, ko‘pi bilan 3,600 blokka cheklov joriy qilishi mumkin. Uning Siyosat hakamlar hay’ati sertifikati uchun dastlabki o‘rinlarning kamida uchdan ikki qismidan «Aye» (yoqlash) ovozlari kerak. Cheklov kodni, egalikni yoki vakolatni o‘zgartirmaydi. Bevosita va trigger asosidagi chaqiruvlar cheklov joriy qilingan balandlikdan muddat tugash balandligigacha, oxirgisini kiritmagan holda, bloklanadi. Muddat tugashi bajarilishni tiklaydi, ammo cheklovni o‘chirmaydi. Yozuv tozalanishidan oldin sertifikatlangan `CompleteEmergencyHoldRetrospective` amali keyinroq aynan shu cheklov identifikatorlari va dayjestini hamda noldan farqli xulosa ildizini bog‘lashi shart; bu retrospektiva yakunlanmaguncha boshqa cheklov joriy qilib bo‘lmaydi.

Ilova API si yoqilganda saqlanayotgan holatni `GET /v1/gov/contracts/{contract_address}` bilan o‘qing. Uning `found` maydoni hayot davri yozuvi mavjudligini bildiradi, manzilda hozir faol kod borligini emas.

## Ishlatishga oid tavsiyalar {#operational-guidance}

- Shartnomalarni deterministik saqlang. Shartnoma xatti-harakati mahalliy tizim soati, mezbon fayl tizimi holati, tarmoq chaqiruvlari yoki tugunga xos boshqa kirishlarga bog‘liq bo‘lmasligi kerak.
- Foydali yuklarni ixcham saqlang. Katta baytkod tranzaksiya hajmi va blok tarqatish xarajatini oshiradi.
- Reyestrdagi sodda o‘zgarishlar uchun tiplashtirilgan ko‘rsatmalarni tanlang. Ularni tekshirish osonroq va bajarish arzonroq.
- Shartnomani yangilash va ro‘yxatdan o‘tkazish ruxsatlarini yuqori xavfli operatsion boshqaruv deb hisoblang.

Shuningdek qarang:

- [Ko'rsatmalar](/uz/blockchain/instructions.md)
- [Triggerlar](/uz/blockchain/triggers.md)
- [Ruxsatnomalar](/uz/blockchain/permissions.md)
- [Ma'lumotlar modeli sxemasi](/uz/reference/data-model-schema.md)
