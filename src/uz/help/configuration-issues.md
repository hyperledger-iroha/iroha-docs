---
translation_locale: uz
translation_source: /help/configuration-issues.md
translation_source_hash: f351249e7285c7dda7568a2ac4c0baf00e04eba62b246634e6974040d2d84ed5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Konfiguratsiya muammolarini bartaraf etish {#troubleshooting-configuration-issues}

Avval fon xizmatiga konfiguratsiyani tekshirtiring. U birinchi muammo haqida xabar beradi va tugunni ishga tushirmaydi:

```bash
iroha3d --config node/config.toml --check-config
```

Aniqlangan konfiguratsiya va mavjud genezis materialini tekshiradi, so‘ngra tarmoq soketlarini ochmasdan ishni tugatadi. Konfiguratsiya va genezis yaroqli bo‘lsa, fon xizmati `Ready` yozuvini chiqaradi; konfiguratsiya yaroqli bo‘lib, genezis bloki mahalliy ravishda mavjud bo‘lmasa, `Pending` yozuvini chiqaradi. Haqiqiy ishga tushirishdagi kabi, yetishmayotgan SoraNet transport yoki oqim identifikatsiyasi avval yaratiladi.

[Kalitlarni tekshirish](./overview.md#check-the-keys)

## Docker Compose muhitida eskirgan genezis {#outdated-genesis-on-a-docker-compose-setup}

Iroha-ning Docker Compose varianti bilan ishlaganda, tugun konteynerlaridan biri `Error occurred while reading genesis block` yoki `Signed genesis policy mismatch` xatosi bilan to‘xtab qolishi mumkin. Odatda bu tugun, imzolangan genezis fayli va yaratilgan konfiguratsiya turli Iroha reviziyalari yoki Kagami vositasining turli ishga tushirilishlari natijasida hosil bo‘lganini bildiradi.

Nosozlikni quyidagi qadamlar bilan tekshiring:

1. Joriy konteynerlarni ko‘rish uchun `docker ps` dan foydalaning. Yaratilgan profilga qarab, odatda `hyperledger/iroha:dev` konteynerlarini ko‘rasiz. Standart Docker Compose profilida to‘rtta tugun konteyneri bor, lekin sizda yaratilgan `docker-compose.yml` boshqacha bo‘lishi mumkin.

2. Jurnallarni tekshiring va quyidagi xatolardan birini qidiring. Iroha-ni `docker compose up -d` bilan fon rejimida ishga tushirgan bo‘lsangiz, `docker compose logs` buyrug‘idan foydalaning.

Bunday muammoni bartaraf etish usuli Iroha-dan qanday foydalanayotganingizga bog‘liq. Agar bu oddiy namoyish bo‘lib, tugun ma’lumotlarini saqlab qolish kerak bo‘lmasa, stekni to‘xtating, eski to‘plamni holati bilan birga o‘chiring va Kagami yordamida mos to‘plam yarating. Obrazni va Kagami vositasini bir xil Iroha reviziyasidan yig‘ing:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

So‘ng qayta ishga tushiring va yangidan yaratilgan `./localnet/client.toml` faylidan foydalaning.

Reyestrni saqlab qolish kerak bo‘lsa, genezis fayllariga tegmang. Tarmoq yaratilgandagi aynan o‘sha `genesis.signed.nrt`, `genesis.expected_hash` va tugun konfiguratsiyasini joyiga qaytaring hamda tugunni yana ishga tushiring. Uning `state` katalogini o‘chirmang.

::: info

Ishlab turgan tarmoqda genezisni almashtirib bo‘lmaydi. Boshqa imzolangan genezis boshqa tarmoqni yaratadi.

:::

## Imzolangan genezis siyosatining mos kelmasligi {#signed-genesis-policy-mismatch}

Bu xato tugun faylidagi konsensus sozlamasi imzolangan genezisdagi qiymatdan farq qilishini bildiradi. Qaysi sozlama ekanini tugunning o‘zidan so‘rang:

```bash
iroha3d --config node/config.toml --check-config
```

Imzolangan genezis fayli yonida `nexus-amx-context.v1.bin` bo‘lsa, hisobotda farq qiladigan har bir `nexus` maydoni ko‘rsatiladi. Tarmoq bilan birga kelgan umumiy `network.toml` faylini tiklang. Hisobotda birorta `nexus` maydoni ko‘rsatilmasa, `chain`, `gov` va `oracle` ni tekshiring.

## Noma’lum parametrlar {#unknown-parameters}

`iroha3d` o‘ziga noma’lum kalitlarni rad etadi. Yozilishini tuzating yoki kalitni olib tashlang. Har bir qiymat qaysi fayldan olinganini ko‘rish uchun `--trace-config` ni qo‘shing.

## Maxfiy va ochiq kalitlarning multihash formati {#multihash-format-of-private-and-public-keys}

[Mijoz konfiguratsiyasiga](/uz/guide/configure/client-configuration.md) qarasangiz, undagi kalitlar [multi-hash formatida](https://github.com/multiformats/multihash) berilganini ko‘rasiz.

Kalitni Kagami yoki CLI chiqargan ko‘rinishda aynan nusxalang. Birinchi belgilar kalitning algoritmi va uzunligini bildiradi, shuning uchun ularni olib tashlamang:

| Prefiks | Ochiq kalit algoritmi |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

Eng ko‘p uchraydigan xatolar quyidagilar:

- **Satrni o‘zingiz dekodlash.** Matnni SDK kalit tahlilchisiga bering. Prefiksdan keyingi o‘n oltilik raqamlar xom kalitdir, lekin tahlilchiga prefiks kerak.
- **Ikki kalitni adashtirish.** Maxfiy kalitning prefiksi xuddi shu algoritmdagi ochiq kalitnikidan farq qiladi.
- **Bir-biriga tegishli bo‘lmagan kalitlardan foydalanish.** Mijozlar va tugunlar konfiguratsiyani yuklaganda ikki kalitni solishtiradi va ular mos kelmasa, ishga tushmaydi.

Tahlilchi to‘g‘ri tuzilgan har qanday kalitni qabul qiladi. U kalit boshqa hisobga tegishli ekanini aytib bera olmaydi. Kalitlar yuklansa-yu, tranzaksiyalar rad etilsa, hisob shu tarmoqda ro‘yxatdan o‘tganini tekshiring.
