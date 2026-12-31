---
translation_locale: uz
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Kotodama tili bilan tanishuv {#kotodama-language-tour}

Kotodama `.ko` manba kodini Iroha virtual mashinasi (IVM) uchun `.to` baytkodiga kompilyatsiya qiladi. `seiyaku` — nomlangan ochiq kirish nuqtalari, doimiy holati va aniq kirish qoidalariga ega joylashtirilgan shartnoma. `module` paket eksport qilishi mumkin bo‘lgan qayta ishlatiladigan manba e’lonlarini o‘z ichiga oladi.

Alohida manba birliklari uchun `koto` kompilyatoridan, `Musubi.toml`, bog‘liqliklar va bir nechta maqsadga ega loyihalar uchun esa [Musubi](./musubi.md) dan foydalaning. Kompilyator, SDK va tugunni bir xil manba versiyasidan yig‘ing, shunda ularning ABI V1 va gaz qoidalari mos keladi. Iroha repozitoriysi nusxasida kompilyatorni `cargo run -p kotodama_toolchain --bin koto --` sifatida ishga tushiring yoki quyidagi buyruqlar nazarda tutganidek, yig‘ilgan `koto` binar faylini `PATH` ga qo‘shing.

## To‘liq shartnoma {#a-complete-contract}

Buni `counter.ko` deb saqlang:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

Uni tekshiring, formatlang, kompilyatsiya qiling va ochiq interfeysini ko‘zdan kechiring:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

Sukut bo‘yicha yig‘ish profili — `dev`, natijalar esa `target/kotodama/dev` ostiga yoziladi: `counter.to`, `counter.manifest.json` va manba xaritasini o‘z ichiga olgan, xesh bilan kalitlangan yordamchi fayllar. `.to` artefakti tugun qabul qiladigan interfeysni bog‘laydi. Uning manifesti va manba xaritasi vositalarga aynan shu artefakt bo‘yicha chaqiruvlarni kodlash va xatolarni tushuntirish imkonini beradi.

Joylashtirilgan nusxa uning `hajimari` ilgagi tugaguncha kutish holatida qoladi; ilgakni ishga tushiradigan hisobga joylashtirilgan shartnoma manzili va ilgakning aniq selektori uchun [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) ruxsati kerak. Nusxaning joriy egasi bo‘lgan hisob `increment` ni chaqirishi mumkin bo‘lgan hisoblarga joylashtirilgan manzil uchun `Increment` ni `CanUseContractPermission` sifatida berishi mumkin. Aynan shu ruxsatni olgan hisob ham uni boshqa hisobga berishi mumkin. `current` ni istalgan kishi chaqira oladi, chunki uning e’lonida `authorize(anyone)` aniq ko‘rsatilgan. Bitta joylashtirilgan manzil uchun berilgan ruxsat boshqa manzilni ochmaydi, hatto ikkalasi bir xil baytkodni ishlatsa ham.

## Brendlangan kalit so‘zlar {#the-branded-keywords}

Har bir romaji va kanji juftligi bitta kalit so‘zdir. Yozilish shakllarini erkin aralashtiring; formatlash siz yozgan shaklni saqlab qoladi.

| Romaji | Kanji | Shartnomadagi ma’nosi |
| ---------- | -------- | ------------------------------- |
| `seiyaku` | `誓約` | Shartnoma e’loni |
| `kotoage` | `言挙げ` | Holatni o‘zgartiruvchi ochiq kirish nuqtasi |
| `hajimari` | `始まり` | Dastlabki faollashtirish ilgagi |
| `kaizen` | `改善` | Almashtiruvchi kodga ko‘chirish ilgagi |

Ochiq o‘qish uchun `view fn` dan, xususiy yordamchi funksiya uchun `fn` dan foydalaning. Ko‘rish funksiyasining sofligi yordamchi chaqiruvlar orqali ham tekshiriladi. Hayot davri ilgaklari bajarish muhiti boshqaradigan avtorizatsiyadan foydalanadi va manba kodda `authorize` bandiga ega emas.

Muharrir ikkala yozilish shaklini ham tushuntiradi. Terminal ham xuddi shu lug‘atni taqdim etadi:

```sh
koto explain kotoage
koto explain 言挙げ
```

## E’lonlar va chaqiruvlar {#declarations-and-calls}

E’lonlarda avval tur yoziladi: `int amount`. Chaqiruvlarda argument e’lon qilingan parametr yorlig‘i bilan nomlanadi: `amount: 30`. Xususiy funksiya chaqiruvlari pozitsion argumentlarni ham qabul qiladi; boshqa shartnomaga qilinadigan chaqiruvlar esa har bir yorliqni talab qiladi. Avtorizatsiya bandi qaytariladigan turdan oldin keladi, masalan `authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` o‘zgarmas bog‘lanish yaratadi; `var` qiymat berishga ruxsat beradi. Holatdan o‘qilgan mahalliy yozuvni yangilash uni avtomatik saqlamaydi. Yangilangan yozuvni o‘zining skalyar holat katagiga yoki `StateMap` yozuviga qayta yozing.

Tekshiriladigan butun sonlar uchun `int`, ishorali o‘nli qiymatlar uchun `decimal` va manfiy bo‘lmagan miqdorlar uchun `quantity` dan foydalaning. Arifmetika hech qachon jimgina to‘lib qaytmaydi yoki suzuvchi nuqtali songa o‘tmaydi. `int` bo‘lishi natijani nol tomon kesadi. Aniq natijasini ifodalab bo‘lmaydigan `decimal` yoki `quantity` bo‘lishi tiplashtirilgan sonli xato bilan to‘xtaydi; yaxlitlash ilova qoidasining bir qismi bo‘lsa, aniq yaxlitlash amalidan foydalaning. JSON API chegaralarida bu sonli qiymatlar o‘nli satrlar ko‘rinishida bo‘ladi.

## Nominal enum turlari {#nominal-enums}

Cheklangan ilova qiymati uchun oddiy `enum` dan foydalaning. Har bir variantning aniq ko‘rsatilgan noldan farqli kodi bor; e’lon tartibi uning identifikatorini belgilamaydi. Moslashtirish ifodasi har bir variantni aynan bir marta qamrab olishi kerak.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

Turli e’lonlardan kelgan turlar, hatto variant nomlari va kodlari mos kelsa ham, bir-biridan farqli bo‘lib qoladi. Enum qiymatlari yozuvlarda, ixtiyoriy qiymatlarda, natijalarda, cheklangan ro‘yxatlarda va saqlangan holatda uchrashi mumkin. JSON chaqiruvlari aniq variant nomidan foydalanadi, masalan `{"status":"Paused"}`, va sonli kodni yoki to‘liq malakali manba ifodasini rad etadi. Imzolangan manifest oddiy enumlarni `enum_types` da qayd etadi; ilova xatolarining o‘z katalogi bor.

## Mavjud bo‘lmagan qiymatlar va ilova xatolari {#missing-values-and-application-errors}

`Option<T>` qiymat yo‘qligini aniq ifodalaydi. `StateMap.get(key)` ixtiyoriy qiymat qaytaradi; ilova qoidasiga ko‘ra moslashtirish ifodasi, aniq standart qiymat yoki `.expect(Error::Variant)` dan foydalaning. `Option::none` mavjud birlik qiymatidan farq qiladi. `.unwrap_or(value)` ga beriladigan standart argument darhol hisoblanadi; `.expect(error)` esa xato ifodasini faqat muvaffaqiyatsizlik yuz berganda hisoblaydi.

`error enum` aniq ko‘rsatilgan, noldan farqli kodlarga ega nominal ilova xatolarini e’lon qiladi. `require(condition, Error::Variant)` shart yolg‘on bo‘lsa, bajarilishni to‘xtatadi. Rad javobi aniq xato turi va variantini ko‘rsatadi. `Result<T, E>` kirish nuqtasiga tiklanadigan ilova xatosini qaytarish imkonini beradi. Uning xato yuklamasi istalgan qo‘llab-quvvatlanadigan qiymat turi, jumladan oddiy enum bo‘lishi mumkin. `require` yoki `.expect` bilan rad etish uchun `error enum` varianti talab qilinadi.

Holatni o‘zgartiruvchi ochiq funksiyadan tashqi `Result::err` qaytarilishi o‘sha chaqiruvning holatini va navbatga qo‘yilgan ta’sirlarini, jumladan muvaffaqiyatli ichki chaqiruvlarni ham orqaga qaytaradi. Xato qiymati, sarflangan gaz va o‘qish bog‘liqliklari saqlanib qoladi. Boshqa qaytarilgan qiymat ichidagi `Result` oddiy ma’lumotdir. Xususiy yordamchi funksiyalar oddiy qiymat semantikasini saqlaydi.

## Vakolat va saqlov {#authority-and-custody}

Kirish nuqtasi ruxsati kirish nuqtasini kim chaqirishi mumkinligini boshqaradi. Reyestr amallari ham bajarilayotgan shartnoma subyektida o‘z ruxsatlarini tekshiradi. `Increment` ni berish mablag‘ o‘tkazish yoki boshqa birovning metama’lumotlarini o‘zgartirish ruxsatini bermaydi.

`context::authority()` bevosita chaqiruvchini aniqlaydi. Ichki shartnoma chaqiruvida bu chaqirayotgan shartnomaning subyekti bo‘ladi. Joriy shartnomaning o‘z subyekti uchun `context::seiyaku_subject()` dan foydalaning. Bajarish muhiti allaqachon faol bo‘lgan shartnoma manziliga, jumladan ko‘rish funksiyalariga qilinadigan chaqiruvlarni rad etadi va ichma-ich chaqiruvlarni 32 ta bilan cheklaydi.

Ilova rollari uchun e’lon qilingan nusxa ruxsatlaridan foydalaning. Ilovaga kerak bo‘lganda aniq `import permission` zanjirning umumiy ruxsatini bog‘laydi; ixtiyoriy satr avtorizatsiya siyosati hisoblanmaydi.

## Tiplashtirilgan shartnoma chaqiruvlari va hodisalar {#typed-contract-calls-and-events}

Chaqirmoqchi bo‘lgan shartnomangizning to‘liq `.to` artefaktini import qiling. Import yo‘li manba fayliga nisbatan belgilanadi va paketga tegishli manbalar ro‘yxatida qoladi. Masalan, `pool.to` manba yonida saqlangan bo‘lsa, chaqiruvchi `seiyaku` ichida `import seiyaku "pool.to" as Pool;` ni e’lon qiling. Holatni o‘zgartiruvchi funksiya ichida manzilni bog‘lang va import qilingan metodni chaqiring:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

Kompilyator metod nomlari, yorliqlar, argument turlari va qaytariladigan turlarni o‘sha qabul qilingan artefaktga nisbatan tekshiradi. Bajarilish vaqtida manzil ayni kod xeshi va kirish nuqtasiga mos kelishi kerak. Shu sababli chaqiriladigan shartnoma kodini almashtirish chaqiruvchilarni uning yangi artefaktiga nisbatan qayta yig‘ishni talab qiladi. Havola shaffof emas; tiplashtirilmagan selektor yoki JSON yuklamasi o‘rniga uning qabul qilingan metodlaridan foydalaning.

Ko‘rish funksiyasi boshqa ko‘rish funksiyasini chaqirishi mumkin. Holatni o‘zgartiruvchi kirish nuqtasi ko‘rish funksiyasini yoki o‘zgartiruvchi funksiyani chaqirishi mumkin. Har bir ichki chaqiruv chaqirilayotgan shartnomaning hayot davri va ruxsat qoidalarini qo‘llaydi. Foydalanuvchi turlari chegara orqali o‘tganda ham to‘liq nominal identifikatorini saqlaydi. `Pool` ning o‘zi e’lon qilgan ochiq tur uchun `Pool::Receipt` dan, uning `Data` moduli e’lon qilgan bir ma’noli ochiq tur uchun `Pool::Data::Receipt` dan foydalaning. Bog‘liqlik versiyalari to‘qnashganda aniq identifikatorni oshkora bog‘lang:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

Yuqoridagi hisoblagich `Incremented` ni e’lon qiladi va muvaffaqiyatli yangilanishdan keyin uni chiqaradi. Imzolangan interfeys hodisa sxemasini qat’iy belgilaydi. Har bir qayd etilgan chiqarish shartnoma manzili, kod xeshi, kirish nuqtasi, chaqiruvchi va sxemaga bog‘langan yuklamani chiqarilish tartibida qayd etadi. Muvaffaqiyatsiz yoki orqaga qaytarilgan chaqiruv o‘zining hech bir chiqarishini e’lon qilmaydi.

## Shartnomani sinab koʻring {#test-the-contract}

Buni `counter.ko` yoniga `counter.test.ko` nomi bilan saqlang:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

Test argumentlari oddiy tiplashtirilgan qiymatlardir: `step: 3` butun son, kursor yoki nominal yozuv esa chaqiruv davomida o‘z turini saqlaydi. Kompilyator testlarni bajarishdan oldin yetishmayotgan, ortiqcha, turi noto‘g‘ri yoki nomi xato yozilgan argumentlarni rad etadi. Test modulidagi xususiy yordamchi funksiyalar ham `test::` ichki funksiyalarini chaqirishi mumkin, shuning uchun tayyorgarlik kodini umumlashtirish mumkin; shartnomaning o‘z yordamchi funksiyalari esa buni qila olmaydi.

Har bir test o‘zining fiksturasidan boshlanadi. `actor("owner")` test hisobini uning taxallusi va tanlangan zanjir diskriminantidan deterministik tarzda hosil qiladi. Bu hisoblar mahalliy test ma’lumotlaridir. Faollashtirish aniq bajariladi: `hajimari` tugashidan oldingi oddiy chaqiruvlar hayot davri bo‘yicha rad javobini qaytaradi. Test hisobotlarida gaz va sikllar soni hamda manbadagi joylashuvlar ko‘rsatiladi. Muvaffaqiyatsiz `test::assert_eq` haqiqiy va kutilgan qiymatlarni, agar ularni ko‘rsatish mumkin bo‘lsa, ham bildiradi. Izlar o‘zgargan registrlar va operatorlar joylashuvini, jumladan inlayn qilingandan keyingi yordamchi funksiyalar kelib chiqishini ko‘rsatadi.

Fikstura boshqaruvlari quyidagilar:

| Amal | Maqsad |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | Deterministik yoki aniq identifikatsiya qilingan test ishtirokchisini ro‘yxatdan o‘tkazish. |
| `caller(account)` | Dastlabki chaqiruvchini tanlash; ishtirokchi taxallusi ham qabul qilinadi. |
| `register_account(account)` | Kanonik hisob identifikatorini boshlang‘ich ma’lumot sifatida qo‘shish. |
| `register_account_alias(alias, account[, dataspace])` | Taxallusni hisobga bog‘lash va kerak bo‘lsa uning fikstura hisobini yaratish. |
| `register_domain(domain)` | Domenni boshlang‘ich ma’lumot sifatida qo‘shish. |
| `register_asset_definition(asset_definition[, mintability])` | Aktiv ta’rifini boshlang‘ich ma’lumot sifatida qo‘shish. |
| `set_balance(account, asset_definition, amount)` | Fiksturada hisobni mablag‘ bilan ta’minlash. |
| `set_account_metadata(account, key, value)` | Hisob metama’lumotlarini boshlang‘ich ma’lumot sifatida qo‘shish. |
| `grant_permission([account,] permission)` | Hisobga yoki dastlabki chaqiruvchiga reyestr ruxsatini berish. |
| `grant_seiyaku_permission(account, permission)` | Maqsadli nusxaning e’lon qilingan bitta ruxsatini berish. |
| `grant_seiyaku_lifecycle_permission(account, hook)` | E’lon qilingan bitta hayot davri ilgagiga kirish huquqini berish. |
| `grant_seiyaku_effect_permission(permission)` | Maqsadli shartnoma subyektiga reyestr ruxsatini berish. |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Maqsadli subyektga shu aktiv qoldig‘ini o‘tkazishga ruxsat berish; global qoldiq uchun `dataspace` ni ko‘rsatmang. |
| `state_set(path, value)` | Maqsadli nusxa ostiga bitta kodlangan doimiy qiymatni boshlang‘ich ma’lumot sifatida yozish. |
| `upgrade_from("previous.to")` | Boshlang‘ich sifatida yozilgan oldingi holatni tekshirish va joriy maqsadni almashtiruvchi kod sifatida tayyorlash. |
| `vrf_epoch_seed(epoch, seed)` | Aynan bitta davrning 32 baytli VRF urug‘ini belgilash; urug‘ belgilanmagan davrlar mavjud bo‘lmagan holda qoladi. |
| `public_input(name, value)` | Kodlangan ochiq kirish ma’lumotlari konvertini taqdim etish. |

Ko‘chirish testi uchun `upgrade_from` dan oldin eski skalyar qiymatlarni boshlang‘ich ma’lumot sifatida yozing va oldingi to‘liq artefaktni testning manbalar ro‘yxatiga kiriting. So‘ng almashtiruvchi kodda `kaizen` ni chaqiring. Mos kelmaydigan saqlangan sxemalar rad etiladi; muvaffaqiyatsiz ko‘chirishlar kutilayotgan o‘tishni saqlab qoladi va o‘z ta’sirlarini orqaga qaytaradi, shuning uchun test tuzatilgan qayta urinishni tekshira oladi.

## Doimiy o‘zgarishlar va diagnostika {#durable-changes-and-diagnostics}

Kodni almashtirish saqlangan holatni saqlab qoladi. Yangilash tekshiruvi olib tashlangan yoki turi o‘zgartirilgan saqlangan maydonlarni rad etadi. Yangi qo‘shilgan xaritalar bo‘sh holda boshlanadi; yangi qo‘shilgan skalyar holat esa ko‘chirish yakunlanishidan oldin `kaizen` va yaroqli boshlang‘ich qiymatni talab qiladi. Muvaffaqiyatsiz ko‘chirish qayta urinish uchun o‘tishni kutilayotgan holatda qoldiradi. Joylashtirishdan oldin almashtiruvchi kodni oldingi to‘liq artefaktga nisbatan tekshiring:

```sh
koto build --upgrade-from previous.to counter.ko
```

Kompilyator diagnostika kodini uning manbadagi oralig‘i bilan, mavjud bo‘lsa, tuzatish taklifi bilan birga xabar qiladi. Tushuntirish uchun `koto explain CODE` dan foydalaning. LSP diagnostikasi, buyruq satri tekshiruvlari va test kompilyatsiyasi bir xil kompilyatordan foydalanadi.

Bajarilish vaqtidagi nosozliklar yopiq nosozlik turini, kod xeshini, kirish nuqtasi identifikatorini va bajarilish pozitsiyasini o‘z ichiga oladi. Mos manba xaritasi ko‘rsatma siljishini manbadagi joyga moslaydi. Ichki xatolar o‘zi kelib chiqqan shartnomadagi joylashuvni saqlaydi. Nominal ilova rad javoblari VM nosozliklaridan alohida qoladi.

Normativ ma’lumotnoma — mahkamlangan [Kotodama V1 tili spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md); `koto --help` va `koto <command> --help` barcha parametrlarni sanab o‘tadi. [Musubi paketlari](./musubi.md), [determinizm va tasodifiylik bo‘yicha qo‘llanma](./randomness.md) hamda [aqlli shartnoma hayot davri](../../blockchain/smart-contracts.md) bilan davom eting.
