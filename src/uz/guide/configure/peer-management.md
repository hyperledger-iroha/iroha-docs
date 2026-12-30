---
translation_locale: uz
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Tugunlarni boshqarish {#peer-management}

Tarmoq tuguni — ochiq kaliti bilan aniqlanadigan, ishlab turgan `iroha3d` tuguni. Ba’zi tugunlar validatorlardir: ular bloklarni taklif qiladi va ovoz beradi. Qolganlari kuzatuvchilar: ular zanjirni kuzatib boradi va so‘rovlarga xizmat ko‘rsatadi. Bu sahifada yangi tarmoq validatorlarini qanday tanlash, kuzatuvchilarni qo‘shish hamda tugunlarni ro‘yxatdan o‘tkazish yoki olib tashlash tushuntiriladi.

## Kim ovoz bera oladi {#who-can-vote}

| Konsensus rejimi | Birinchi validatorlar | Validatorlar qanday o‘zgaradi |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | Imzolangan genezisda ko‘rsatilgan | Ular o‘zgarmaydi. Boshqa validatorlardan foydalanish uchun yangi tarmoq yarating |
| `npos` | Imzolangan genezisda ko‘rsatilgan | Har bir epoxa oxiridagi saylov ro‘yxatdan o‘tgan va steyk qo‘ygan nomzodlar orasidan tanlaydi |

Ikkala rejimda ham validatorlar guruhida aynan `3f + 1` a’zo, 4 tadan 31 tagacha bo‘ladi va ulardan ko‘pi bilan `f` tasi nosoz bo‘lganda guruh ishlashda davom etadi. Har bir validatorning bitta ovozi bor.

Tugunni zanjirda ro‘yxatdan o‘tkazishning o‘zi unga hech qachon ovoz huquqini bermaydi.

## Birinchi validatorlarni yaratish {#create-the-first-validators}

Har bir operator kalitlarni o‘z mashinasida yaratadi. Maxfiy kalitlar undan hech qachon chiqmaydi.

<FlowScene name="networkCreation">

1. Har bir validator xosti o‘z kalitlarini yaratadi.
2. Xostlar tarmoq yaratuvchisiga faqat ochiq qiymatlarni yuboradi.
3. Yaratuvchi har bir egalik isbotini tekshiradi va genezisni imzolaydi.
4. Bir xil imzolangan fayllar har bir xostga yetkaziladi.
5. Har bir xost o‘z konfiguratsiyasini tekshiradi va ishga tushadi. Validatorlar ulanadi va bloklarni yakunlaydi.

</FlowScene>

1. Har bir validator xostida tugun katalogini yarating. Boshqa validatorlar yeta oladigan manzildan foydalaning:

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. Har bir operator chiqarilgan `validator:` qatorini tarmoqni yaratadigan shaxsga yuboradi. Qatorda faqat ochiq qiymatlar bor: ochiq kalit, manzil va operator maxfiy kalitga ega ekanini isbotlaydigan egalik isboti.

3. Tarmoq yaratuvchisi barcha qatorlar bilan bitta buyruqni ishga tushiradi:

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami har bir isbotni va guruh hajmini tekshiradi hamda genezisni yangi kalit bilan imzolaydi.

4. `network.toml`, `genesis.signed.nrt`, `genesis.expected_hash` va `nexus-amx-context.v1.bin` fayllarini `./network` dan har bir tugun katalogiga nusxalang. `./network/secrets/` ni maxfiy saqlang.

5. Har bir xostda konfiguratsiyani tekshiring va tugunni ishga tushiring:

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

`--sumeragi-assert-fresh-key` dan faqat yangi tarmoqni birinchi marta ishga tushirishda foydalaning. U validator kaliti hech qachon hech narsani imzolamaganini bildiradi. Validator ma’lumotlarini yo‘qotganidan keyin undan hech qachon foydalanmang: validator bir-biriga zid ikkita ovozni imzolashi mumkin.

:::

Postkvant ML-DSA-65 kalitlaridan foydalanadigan validatorlar uchun har bir xostda `kagami node init` ga `--validator-algorithm ml-dsa` ni bering. Barcha validatorlar bir xil algoritmdan foydalanishi shart.

## Kuzatuvchi qo‘shish {#add-an-observer}

Ishlab turgan tarmoqqa istalgan vaqtda kuzatuvchi qo‘shishingiz mumkin. Uni zanjirda ro‘yxatdan o‘tkazish kerak emas. Unga kerak bo‘lgan to‘rtta faylda faqat ochiq qiymatlar bor.

`permissioned` tarmog‘ida validatorlar ham kuzatuvchiga ishonishi kerak: uni validatorlarning `trusted_peers` ro‘yxatiga qo‘shing va bitta validatorni qayta ishga tushiring. `npos` tarmog‘i har qanday kuzatuvchini qabul qiladi.

Bu misollarda `./network` — `kagami network create` yaratgan katalog, `203.0.113.9` esa yangi xost manzili. Keyin solishtira olish uchun avval tarmoq holatini yozib oling:

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` shu validatorga ulangan tugunlarni sanaydi, validatorning o‘zi hisobga kirmaydi. To‘rtta validatorli tarmoqda u `3` bo‘ladi.

### Jismoniy serverda {#on-bare-metal}

1. Yangi xostda tugun katalogini yarating va tarmoq fayllarini unga nusxalang:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. Rolni belgilang:

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. `permissioned` tarmog‘ida [validatorlar uni qabul qiladigan qiling](#let-the-validators-accept-it).

4. Konfiguratsiyani tekshiring va tugunni ishga tushiring:

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### Docker obrazi bilan {#with-a-docker-image}

1. Katalogni yuqoridagi qadamlardagidek yarating, lekin Torii konteynerning barcha interfeyslarida tinglasin:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   So‘ngra xuddi shu tarzda tarmoq fayllarini nusxalang, rolni belgilang va validatorlar kuzatuvchini qabul qiladigan qiling.

2. Bitta konteynerni ishga tushiring. Obrazdagi Iroha versiyasi tarmoqdagi bilan bir xil bo‘lishi shart:

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` tugunni katalog egasi nomidan ishga tushiradi. `iroha3d` boshqa foydalanuvchiga tegishli maxfiy kalitlarni rad etadi. Kuzatuvchi o‘z zanjirini ulangan katalogda saqlaydi, shuning uchun konteynerni zanjirni yo‘qotmasdan almashtirishingiz mumkin.

3. Jurnalni o‘qing:

   ```bash
   docker logs --follow iroha-observer
   ```

### Validatorlar kuzatuvchini qabul qiladigan qilish {#let-the-validators-accept-it}

Bu qadam faqat `permissioned` tarmog‘ida kerak. `kagami node init` kuzatuvchi uchun `validator:` qatorini chiqargan. `=` belgisidan oldingi qism uning ochiq kaliti va manzilidir. Bu qismni har bir validatordagi `network.toml` faylining ro‘yxatiga qo‘shing:

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

So‘ngra bitta validatorni qayta ishga tushiring va uning balandligi boshqalarnikiga tenglashguncha kuting. U kuzatuvchiga bo‘lgan ishonchini boshqa validatorlarga yetkazadi, shuning uchun ular kuzatuvchini qayta ishga tushmasdan qabul qiladi. Ular buni faqat xotirada saqlaydi, shuning uchun faylni hammasida o‘zgartiring. Ular uni keyingi qayta ishga tushganda o‘qiydi.

Kuzatuvchining egalik isbotini `trusted_peers_pop` ga qo‘shmang. Bu ro‘yxatda faqat validatorlar ko‘rsatiladi. Isboti bo‘lmagan ishonchli tugun kuzatuvchi hisoblanadi.

Validatorlar kuzatuvchiga ishonmasa, ularning jurnallarida `Dropping untrusted observer in permissioned network` ko‘rinadi, kuzatuvchining `/readyz` manzili esa `503` javobini beradi.

### Uning boshqalarga yetib olganini tekshiring {#check-that-it-has-caught-up}

Kuzatuvchi zanjirni genezisdan boshlab yuklab oladi va bajaradi. Uning balandligini validator balandligi bilan solishtiring:

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Ikkala balandlik teng bo‘lib, `/readyz` `Ready` javobini berganda u boshqalarga yetib olgan bo‘ladi. Bungacha unga ilovalar trafigini yubormang. Tarmoqda faollik bo‘lmasa, bitta tranzaksiya yuboring va ikkala balandlik ham oshishini tekshiring.

So‘ngra tarmoqni avvalgi holati bilan solishtiring:

| | Oldin | Kuzatuvchi bilan | Uni olib tashlagandan keyin |
| --- | --- | --- | --- |
| Validatorlar | 4 | 4 | 4 |
| Kuzatuvchilar | 0 | 1 | 0 |
| Validatordagi `peers` | 3 | 4 | 3 |
| Blok uchun kerakli ovozlar | 3 | 3 | 3 |

Kuzatuvchi tarmoqning nosozliklarga chidamliligini oshirmaydi ham, kamaytirmaydi ham. Zanjirda ro‘yxatdan o‘tmagan kuzatuvchi o‘zining `/status` javobida `peers` uchun har doim `0` ko‘rsatadi.

Tugunga qaysi tugunlar ulanishi mumkinligini cheklash uchun `network.allowlist_only = true` ni belgilang va ularning ochiq kalitlarini `network.allow_keys` da sanab o‘ting. `network.deny_keys` alohida tugunlarni bloklaydi.

### Kuzatuvchini olib tashlash {#remove-the-observer}

Unga trafik yuborishni to‘xtating, keyin jarayonni yoki konteynerni to‘xtating:

```bash
docker stop iroha-observer
docker rm iroha-observer
```

Zanjirda hech narsa o‘zgarmaydi, chunki kuzatuvchi hech qachon ro‘yxatdan o‘tmagan. Uni keyinroq yana ishga tushirmoqchi bo‘lsangiz, katalogini saqlab qo‘ying. Aks holda katalogni o‘chiring, chunki unda maxfiy kalitlar bor. Shuningdek, validatorlardagi `trusted_peers` ro‘yxatidan kuzatuvchining qatorini olib tashlang.

## Nechta tugun qo‘shish yoki olib tashlash mumkin {#how-many-nodes-you-can-add-or-remove}

| Tugunlar | Qo‘shish | Olib tashlash yoki to‘xtatish |
| --- | --- | --- |
| Kuzatuvchilar | Istalgancha. Har biri butun zanjirni yuklab oladi, shuning uchun ularni birin-ketin qo‘shing | Istalgancha, istalgan vaqtda |
| `permissioned` tarmog‘idagi validatorlar | Qo‘shib bo‘lmaydi. Guruhni genezis belgilaydi | Bir vaqtda ko‘pi bilan `f` tasini to‘xtating. Bundan ko‘prog‘i ishlamay qolsa, ular qaytguncha tarmoq to‘xtaydi |
| `npos` tarmog‘idagi nomzodlar | Istalgancha. Ularga ovoz huquqini faqat saylov beradi | Nomzod validator bo‘lib turganda mumkin emas. U avval validatorlikdan [chiqishi](/uz/blockchain/staking.md) shart |

`n = 3f + 1` ta validator bo‘lganda blok uchun `2f + 1` ta ovoz kerak:

| Validatorlar | Ishlamay qolishi mumkin (`f`) | Kerakli ovozlar |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

Texnik xizmat paytida validatorlarni bittadan qayta ishga tushiring. Keyingisini to‘xtatishdan oldin qayta ishga tushirilganining balandligi boshqalarnikiga tenglashguncha kuting.

## Joylashtirish vositalari nimani qila oladi va nimani qila olmaydi {#what-deployment-tools-can-and-cannot-do}

Kagami, Docker Compose va Kubernetes fayllarni yaratadi va jarayonlarni ishga tushiradi. Kim ovoz berishini ular hal qilmaydi:

| Vazifa | Joylashtirish vositasi | Zanjirda |
| --- | --- | --- |
| Yangi tarmoq uchun kalitlar, konfiguratsiya va genezisni yaratish | Ha | — |
| Tugunni ishga tushirish, to‘xtatish yoki ko‘chirish | Ha | — |
| Kuzatuvchi qo‘shish | Ha | — |
| Nomzodni ro‘yxatdan o‘tkazish | — | `ledger peer register` |
| Nomzodga ovoz huquqini berish | — | `npos` saylovi |
| `permissioned` tarmog‘ida validatorni almashtirish | Yangi tarmoq yarating | — |

Generatorni ko‘proq tugun bilan qayta ishga tushirsangiz, boshqa genezisli boshqa tarmoq hosil bo‘ladi. Bu ishlab turgan tarmoqni kengaytirmaydi.

## Tugunlarni ro‘yxatdan o‘tkazish {#registering-peers}

NPoS tarmog‘i yangi validator nomzodlarini qabul qiladi. Avval nomzodning kaliti zanjirda ro‘yxatdan o‘tkazilishi, so‘ng uning operatori validator sifatida ro‘yxatdan o‘tishi va steyk qo‘yishi shart. Shundan keyin navbatdagi saylov uni tanlashi mumkin.

### 1. Foydalanuvchiga ruxsatlarni berish {#_1-grant-the-user-permissions}

Tugunni ro‘yxatdan o‘tkazadigan hisobda tegishli `Permission` bo‘lishi shart.

::: info

Standart ijrochi tugunlarni ro‘yxatdan o‘tkazish va ro‘yxatdan chiqarish uchun `CanManagePeers` ruxsat tokenidan foydalanadi. U bu ruxsatni berishni faqat genezisda qabul qiladi, shuning uchun tugunlarni qaysi hisob boshqarishini tarmoqni yaratishdan oldin hal qiling.

:::

Ruxsatlar va rollarni [alohida bobda](/uz/blockchain/permissions.md) batafsilroq ko‘rib chiqamiz.

### 2. Tugunni sozlash {#_2-set-up-a-peer}

Yangi tugunni [Kuzatuvchi qo‘shish](#add-an-observer) bo‘limida tavsiflanganidek tayyorlang, lekin `role` ni standart `validator` qiymatida qoldiring. Tugun saylovda tanlanmaguncha ovoz bermasdan zanjirni kuzatib boradi. Uni ro‘yxatdan o‘tkazishdan oldin [boshqalarga yetib olishini](#check-that-it-has-caught-up) kuting.

### 3. Ko‘rsatmani yuborish {#_3-submit-the-instruction}

Ochiq kalitni uning egalik isboti bilan birga ro‘yxatdan o‘tkazing:

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` ikkala qiymatni `public_key` va `pop_hex` sifatida chiqaradi. Kalit BLS-normal yoki ML-DSA-65 bo‘lishi shart.

::: tip

Tugunni ro‘yxatdan o‘tkazish ko‘rsatmasini yuborish _yangi tugun jarayonini_ **ishga tushirmaydi** (va ishga tushira olmaydi ham).

:::

Ro‘yxatdan o‘tgan tugunlar ro‘yxatini quyidagicha chiqaring:

```bash
iroha --config client.toml ledger peer list all
```

## Tugunlarni ro‘yxatdan chiqarish {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

Tugun joriy validator bo‘lib turganda yoki steyk qo‘ygan validator hisobiga bog‘langanda tarmoq bu ko‘rsatmani rad etadi. NPoS validatori avval chiqishi va faolsizlantirish balandligini kutishi shart.

Tugunni ro‘yxatdan chiqarish uning konsensus kalitini o‘chirib qo‘yadi. U jarayonni to‘xtatmaydi. Ulanishni ham uzish uchun boshqa tugunlarda kalitni `network.deny_keys` ga qo‘shing va ularni qayta ishga tushiring.

Ruxsatli tarmoqda validator noto‘g‘ri ishlasa, uni ovoz berish orqali chiqarib bo‘lmaydi. Ko‘pi bilan `f` validator nosoz bo‘lganda tarmoq ishlashda davom etadi. Uni almashtirish kerak bo‘lsa, o‘sha validatorsiz yangi tarmoq yarating.
