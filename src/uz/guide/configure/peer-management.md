---
translation_locale: uz
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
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

Kuzatuvchiga ro‘yxatdan o‘tish ham, ovoz huquqi ham kerak emas:

1. Yangi xostda `kagami node init` ni ishga tushiring.
2. Xuddi o‘sha to‘rtta tarmoq faylini uning tugun katalogiga nusxalang.
3. Uning `config.toml` faylida rolni belgilang:

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. Uni `iroha3d --config node/config.toml` bilan ishga tushiring.

Kuzatuvchining egalik isbotini `trusted_peers_pop` ga qo‘shmang. Bu ro‘yxatda faqat validatorlar ko‘rsatiladi. Isboti bo‘lmagan ishonchli tugun kuzatuvchi hisoblanadi.

Tugunga qaysi tugunlar ulanishi mumkinligini cheklash uchun `network.allowlist_only = true` ni belgilang va ularning ochiq kalitlarini `network.allow_keys` da sanab o‘ting. `network.deny_keys` alohida tugunlarni bloklaydi.

## Tugunlarni ro‘yxatdan o‘tkazish {#registering-peers}

NPoS tarmog‘i yangi validator nomzodlarini qabul qiladi. Avval nomzodning kaliti zanjirda ro‘yxatdan o‘tkazilishi, so‘ng uning operatori validator sifatida ro‘yxatdan o‘tishi va steyk qo‘yishi shart. Shundan keyin navbatdagi saylov uni tanlashi mumkin.

### 1. Foydalanuvchiga ruxsatlarni berish {#_1-grant-the-user-permissions}

Tugunni ro‘yxatdan o‘tkazadigan hisobda tegishli `Permission` bo‘lishi shart.

::: info

Standart ijrochi tugunlarni ro‘yxatdan o‘tkazish va ro‘yxatdan chiqarish uchun `CanManagePeers` ruxsat tokenidan foydalanadi. U bu ruxsatni berishni faqat genezisda qabul qiladi, shuning uchun tugunlarni qaysi hisob boshqarishini tarmoqni yaratishdan oldin hal qiling.

:::

Ruxsatlar va rollarni [alohida bobda](/uz/blockchain/permissions.md) batafsilroq ko‘rib chiqamiz.

### 2. Tugunni sozlash {#_2-set-up-a-peer}

Yangi tugunni [Kuzatuvchi qo‘shish](#add-an-observer) bo‘limida tavsiflanganidek tayyorlang, lekin `role` ni standart `validator` qiymatida qoldiring. Tugun saylovda tanlanmaguncha ovoz bermasdan zanjirni kuzatib boradi.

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
