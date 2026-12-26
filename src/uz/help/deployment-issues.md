---
translation_locale: uz
translation_source: /help/deployment-issues.md
translation_source_hash: 9c1610a0553c1cad685fb76c34afe7dc8f5446d7a0afceaec0d7be1e26af620d
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Joylashtirish muammolarini bartaraf etish {#troubleshooting-deployment-issues}

Bu bo‘limda Iroha 3 joylashtirishlaridagi muammolarni bartaraf etish bo‘yicha maslahatlar berilgan. Siz duch kelgan muammo bu yerda tavsiflanmagan bo‘lsa, biz bilan [Telegram](https://t.me/hyperledgeriroha) orqali bog‘laning.

## Yaratilgan artefaktlardan boshlash {#start-with-generated-artifacts}

Mahalliy va sinov joylashtirishlarida qo‘lda yozilgan tugun fayllari o‘rniga Kagami yaratgan artefaktlarni afzal ko‘ring:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

Yaratilgan katalogda tugun konfiguratsiyalari, genezis materiali, ishga tushirish skriptlari va Iroha 3 yig‘malari uchun README fayli bor. Alohida mashinalardagi validatorlar uchun `kagami node init` va `kagami network create` dan foydalaning. [Tarmoqni joylashtirish uchun kalitlar](/uz/guide/configure/keys-for-network-deployment.md) sahifasiga qarang.

## Tugun ishga tushmayapti {#peer-does-not-start}

Avval fon xizmatiga konfiguratsiyani tekshirtiring. U birinchi muammo haqida xabar beradi va tugunni ishga tushirmaydi:

```bash
cargo run -p irohad --bin iroha3d -- --config ./config.toml --check-config
```

Keyin quyidagilarni tekshiring:

- `iroha3d --config <path>` tugunning o‘z TOML fayliga ishora qiladi.
- tugun konfiguratsiyasidagi `public_key` `<data_dir>/secrets/validator.key` ichidagi maxfiy kalitga tegishli.
- `<data_dir>/secrets/` ichidagi fayllarni faqat `iroha3d` ni ishga tushiradigan foydalanuvchi o‘qiy oladi.
- `genesis.public_key` genezis tranzaksiyasini imzolashda ishlatilgan kalitga mos keladi, `genesis.expected_hash_file` esa u bilan birga yaratilgan xesh faylini ko‘rsatadi.
- validator tugunlarining identifikatsiyasida BLS-Normal yoki ML-DSA-65 kalitlari ishlatiladi va `trusted_peers_pop` har bir validator uchun kalitga egalik isboti yozuvini o‘z ichiga oladi. Kuzatuvchining yozuvi bo‘lmaydi.
- konfiguratsiyada noma’lum kalitlar yo‘q.
- Torii va P2P portlarini boshqa jarayon band qilmagan.
- Kura ombori katalogi shu zanjirga tegishli va boshqa tarmoq profilidan nusxalanmagan.

Fon xizmati bir nechta TOML qatlamini o‘qiganda konfiguratsiya trassirovkasidan foydalaning:

```bash
cargo run -p irohad --bin iroha3d -- --config ./config.toml --trace-config
```

## Yangi tarmoq bloklar yaratmayapti {#new-network-creates-no-blocks}

Tugunlar ulansa-yu, blok balandligi 1 da qolsa, jurnallardan `this validator key has no safety record for this chain` yozuvini qidiring. Yangi tarmoq birinchi marta ishga tushirilganda har bir validator bir marta `--sumeragi-assert-fresh-key` bilan ishga tushirilishi shart:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami yaratadigan ishga tushirish skripti va Compose fayli bu bayroqni siz uchun beradi.

Ma’lumotlarini yo‘qotgan validator uchun bu bayroqdan hech qachon foydalanmang. Bunday validator ishlab turgan tugunlar uning kalitini qayta qayd etmaguncha hech narsani imzolamaydi. `kagami localnet generate` yaratgan to‘plamda validatorni bir marta shu tarzda ishga tushirish uchun bo‘sh `nodes/peerN/state/sumeragi-reanchor` faylini yarating.

## Docker va Compose {#docker-and-compose}

Buyruq satri argumentlari va konfiguratsiya fayllari ishchi nusxadagi kodga mos kelishi uchun Compose faylini Kagami yaratgan joriy mahalliy tarmoq natijasidan hosil qiling:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Compose joylashtirishi ishga tushib, keyin to‘xtab qolsa, fon xizmati jurnallaridan quyidagilarni qidiring:

- mos kelmaydigan `chain`
- tugunlardan biri boshqa genezis tranzaksiyasi yoki manifestidan foydalanayotgani
- faqat konteyner tarmog‘i ichida ishlaydigan e’lon qilingan P2P manzillari
- genezis qayta yaratilgandan keyin tugunning eski holatidan foydalanish

Yaratilgan Compose fayli mahalliy tarmoq to‘plamidan har bir tugunning `nodes/peerN` katalogini ulaydi. Yangi genezisni sinab ko‘rayotganda stekni to‘xtating, butun to‘plamni o‘chiring hamda to‘plamni ham, Compose faylini ham qayta yarating. Tugun eski bloklar omborini yangi genezis bilan ishlata olmaydi.

## Kubernetes {#kubernetes}

Kubernetes muhitida har bir validatorni holatni saqlaydigan infratuzilma deb hisoblang:

- har bir tugunga barqaror identifikatsiya kaliti va barqaror doimiy tom bering. Bitta validator kaliti bilan hech qachon ikkita podni ishga tushirmang
- boshqa tugunlar klaster ichidan aniqlay oladigan P2P manzillarini e’lon qiling
- bosqichma-bosqich chiqarish davomida konfiguratsiya va genezis fayllarini o‘zgarmas konfiguratsiya sifatida ulang
- genezis yoki topologiyadagi barcha o‘zgarishlarni config-map avtomatik yangilanishi sifatida emas, ataylab va bosqichma-bosqich joriy qiling

Pod qayta-qayta ishga tushsa, undagi to‘ldirilgan konfiguratsiyani kutilgan [`peer.template.toml`](/uz/reference/peer-config/index.md#template) bilan solishtiring va tugun eski Kura ma’lumotlarini qayta ijro etmayotganini tekshiring.

## Sora profili {#sora-profile}

SoraFS, maxsus yo‘laklar yoki ko‘p yo‘lakli marshrutlashni yoqadigan maxfiy yoki mahalliy Iroha 3 joylashtirishlari standart fon xizmatini Sora profili yoqilgan holda ishga tushirishi shart. `--sora` bo‘lmasa, fon xizmati bunday konfiguratsiya bilan ishga tushmaydi:

```bash
cargo run -p irohad --bin iroha3d -- --config ./config.toml --sora
```

Bitta tarmoqdagi barcha validatorlarda bir xil profildan izchil foydalaning. `--sora` ni `profile` kaliti bor tugun fayli bilan birga ishlatmang. Bu kalit allaqachon to‘liq o‘rnatilgan profilni tanlaydi.

Ommaviy Taira validatorlari maxsus ishga tushirgichdan foydalanadi. U Taira tarmog‘ining aniq zanjiri, a’zolar ro‘yxati, o‘chirilgan ichki SoraFS ombori va bajarish vaqti imzolovchisi profilini majburiy qiladi. To‘ldirilgan Taira konfiguratsiyasini ishga tushirishdan oldin tekshiring:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Ommaviy Taira validatorini umumiy `iroha3d` bilan ishga tushirmang; majburiy profil uchun [`iroha3d` CLI ma’lumotnomasiga](/uz/reference/iroha3d-cli.md) qarang.
