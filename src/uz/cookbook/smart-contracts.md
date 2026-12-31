---
translation_locale: uz
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Aqlli shartnomani yig‘ish va joylashtirish {#build-and-deploy-a-smart-contract}

## Natija {#outcome}

Kichik Kotodama shartnomasini yozing, uni kompyuteringizda sinang, mahalliy tarmoqqa joylashtiring va chaqiring. Shartnoma salomlashuvlarni reyestr holatida sanaydi.

## Dastlabki talablar {#prerequisites}

- `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` kommitidagi Iroha manba kodining ishchi nusxasi hamda `PATH` ichida bir xil yig‘madan olingan `kagami`, `iroha3d` va `iroha`. [Iroha dasturini o‘rnatish](/uz/get-started/install-iroha.md) sahifasiga qarang.
- O‘sha sahifadagi `koto` kompilyatori.
- `jq`.

Mablag‘ kiritilgan hisob kerak emas. Joylashtirish vaqtida `kagami` mablag‘li ishlab chiquvchi hisobi bor mahalliy tarmoqni yaratadi.

Ish quyidagi vositalar o‘rtasida taqsimlanadi:

| Vosita | Vazifasi |
| --- | --- |
| `koto` | yakka Kotodama fayllarini tekshirish, sinash, formatlash va kompilyatsiya qilish |
| `kagami contract` | mahalliy tarmoqqa shartnomalarni joylashtirish va ularni chaqirish |
| `musubi` | shartnomani paket sifatida boshqarish hamda Taira yoki boshqa tarmoqqa joylashtirish |
| `iroha contract` | baytkod xatolarini mahalliy ravishda tuzatish va istalgan tarmoqdagi shartnomalarni o‘qish |

## Qadamlar {#steps}

### 1. Shartnomani yozish {#_1-write-the-contract}

Git repozitoriyingizda katalog yarating va bu faylni `contracts/hello.ko` nomida saqlang. Bu Iroha repozitoriysidagi [`hello` misoli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko):

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Kalit so‘z | Ma’nosi |
| --- | --- |
| `seiyaku` | shartnoma |
| `state` | reyestr chaqiruvlar orasida saqlaydigan qiymat |
| `hajimari` | dastlabki holatni belgilaydigan funksiya; bir marta bajariladi |
| `kotoage fn` | tranzaksiya chaqiradigan ochiq funksiya; holatni o‘zgartira oladi |
| `view fn` | holatni faqat o‘qiydigan ochiq funksiya; tranzaksiya talab qilmaydi |
| `authorize(anyone)` | funksiyani kim chaqira olishi; har bir ochiq funksiyada ko‘rsatilishi shart |

Kotodama Iroha virtual mashinasi (IVM) uchun baytkodga kompilyatsiya qilinadi. U WASM yoki EVM manba tili emas.

### 2. Uni sinash {#_2-test-it}

Sinovlar shartnoma nomini ko‘rsatadigan alohida modulda yoziladi. Bu faylni `tests/hello.test.ko` nomida saqlang:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Shartnomani tekshiring, keyin sinovni bajaring. Sinov kompilyatsiya qilingan shartnomani tarmoqsiz, mahalliy IVM ichida ishga tushiradi:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Kompilyatsiya qilish va baytkodni ko‘rib chiqish {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` siz uchun kompilyatsiya qiladi. Aniq artefaktni ko‘rib chiqmoqchi yoki bitta kirish nuqtasini nosozlik tuzatuvchida bajarmoqchi bo‘lsangiz, faylni o‘zingiz yig‘ing:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` fayli — baytkod. Manifestda kirish nuqtalari, ularning argumentlari va ularni kim chaqira olishi sanab o‘tiladi. Keyinroq ikkala fayl hali ham manbaga mosligini tasdiqlash uchun buyruqni `--verify` bilan takrorlang; u hech narsa yozmaydi.

### 4. Mahalliy tarmoqqa joylashtirish {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` manbani kompilyatsiya qiladi, baytkodni yuklaydi, manifestni ro‘yxatdan o‘tkazadi va shartnoma nusxasini yaratadi. U har bir tranzaksiyani kompyuteringizda imzolaydi va Applied holatiga o‘tguncha kutadi. Shartnoma `Hello::universal` taxallusini oladi: bu uning `universal` ma’lumotlar makonidagi nomi.

Joylashtirish yarim yo‘lda to‘xtab qolsa, `kagami contract saved` uning jurnalini ko‘rsatadi. Xuddi shu imzolangan tranzaksiyalar bilan davom etish uchun `kagami contract deploy --resume <JOURNAL>` buyrug‘ini bajaring.

### 5. Boshlang‘ich holatga keltirish va chaqirish {#_5-initialize-and-call-it}

Joylashtirish `hajimari` funksiyasini bajarmaydi. Uni siz bajarmaguningizcha shartnoma boshqa har qanday chaqiruvni rad etadi:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Har bir chaqiruv komissiya to‘laydigan tranzaksiyadir. `--max-fee` to‘lashga rozi bo‘lgan eng katta summangizni belgilaydi; standart qiymat — tarmoq komissiya aktivining 1000 birligi. `--readback` chaqiruv Applied holatiga o‘tgandan keyin ko‘rish funksiyasini bajaradi va natijasini chiqaradi.

Argumentlarni bitta JSON obyekti sifatida bering. `int` qiymatlarini o‘nlik sonli satrlar ko‘rinishida yozing, masalan, `--args '{"step":"2"}'`.

### 6. Taira tarmog‘iga joylashtirish {#_6-deploy-to-taira}

`kagami` o‘z tarmoqlaringizni boshqaradi. Taira uchun shartnomani Musubi paketiga joylang; paket uni hamyonga va sizga tegishli domendagi shartnoma taxallusiga bog‘laydi:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Mablag‘ kiritilgan oddiy hisob joylashtira oladi; operator ruxsati kerak emas. Domen uchun yillik ijara haqi to‘lanadi, shuning uchun smetani o‘qing. Chaqiruvlar, ko‘rish funksiyalari va yangilashlar uchun [Musubi paketlari](/uz/guide/tutorials/musubi.md) sahifasiga qarang.

## Tekshirish {#verify}

Hisoblagichni tranzaksiyasiz o‘qing:

```bash
kagami contract view Hello::universal --entrypoint count
```

Bitta salomlashuvdan keyin natija `"1"` bo‘ladi. Keyin xuddi shu shartnomani istalgan tarmoq va istalgan mijoz konfiguratsiyasi bilan ishlaydigan `iroha` CLI orqali o‘qing:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Taxallus `build/deployment.json` faylidagi manzilga olib borishi shart. Tarmoqni `kagami localnet down` bilan to‘xtating; reyestr saqlanib qoladi.

## Muammolarni bartaraf etish {#troubleshooting}

- `koto` kompilyatorning har bir xatosi bilan birga kod chiqaradi. `koto explain <CODE>` uning ma’nosini va qanday tuzatishni ko‘rsatadi.
- Boshlang‘ich holatga keltirishdan oldin chaqiruv rad etilsa, `hajimari` hali bajarilmagan. Joylashtirish natijasida aniq buyruq chiqariladi.
- Kirish nuqtasi `authorize(Increment)` kabi ruxsatni e’lon qilgan bo‘lsa, ruxsatsiz chaqiruvchi rad etiladi. Shartnoma egasi uni `CanUseContractPermission` orqali beradi; [Aqlli shartnomalar](/uz/blockchain/smart-contracts.md) sahifasiga qarang.
- Aktivlarni ko‘chiradigan yoki reyestrning boshqa obyektlarini o‘zgartiradigan shartnoma o‘z hisobi nomidan ishlaydi. Kerakli ruxsatlar va balanslarni chaqiruvchiga emas, shu hisobga bering.
- `kagami` va `iroha3d` bir xil yig‘madan olinishi shart. Qayta yig‘ishdan keyin `localnet up` saqlangan reyestrni rad etsa, `kagami localnet reset local` buyrug‘ini bajaring.
- `deployment authority lacks CanManageAccountAlias` yoki ijrochining `authority is not permitted to manage contract alias` xabari hisob bu taxallusni bog‘lay olmasligini anglatadi. O‘zingiz egalik qiladigan domendagi taxallusdan foydalaning yoki aniq taxallus ruxsatini yoxud uning domen yoki ma’lumotlar makoni ruxsatini shu doira egasidan oling; mahalliy tarmoqda uni genezisda bering.
- Manifest yoki ABI mos kelmasligi baytkod, manifest va tugunning bajarish muhiti bir xil artefaktni tavsiflamayotganini anglatadi. Mahkamlangan commitda qayta quring, so‘ng qurishni `--verify` bilan qayta ishga tushiring.
- Tarmoq nomlar fazosini himoyalashi mumkin. U yerda shartnomalar tasdiqlangan boshqaruv taklifi orqali joylashtiriladi, bevosita joylashtirish esa rad etiladi.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi shartnoma misollari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Qat’iy belgilangan kommitdagi Kotodama vositalar to‘plami buyrug‘i](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Qat’iy belgilangan kommitdagi Kagami qo‘llanmasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Qat’iy belgilangan kommitdagi shartnomani joylashtirish spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Qat’iy belgilangan kommitdagi shartnoma integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Aqlli shartnomalar](/uz/blockchain/smart-contracts.md)
- [CLI ma’lumotnomasi](/uz/get-started/operate-iroha-via-cli.md)
