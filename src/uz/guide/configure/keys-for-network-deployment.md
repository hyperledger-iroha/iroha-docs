---
translation_locale: uz
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 6f023150bc7e1b726eb3ce865e3216600bd70e9521060ec1762cf656c9548a55
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Tarmoqni joylashtirish uchun kalitlar {#keys-for-network-deployment}

Har bir tarmoqqa mijozlar, validatorlar, tugunlararo ulanishlar va genezisni imzolash uchun alohida kalitlar kerak. Bu sahifada kalitlar ro‘yxati, har biri qayerda turishi va ularni qanday yaratish ko‘rsatilgan.

## Kalitlar qayerda ishlatiladi {#where-keys-are-used}

| Kalit | Algoritm | Maxfiy kalit joyi | Ochiq kalit joyi |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Validator identifikatori | BLS-normal yoki ML-DSA-65 | `<data_dir>/secrets/validator.key` | tugun faylidagi `public_key` va `network.toml` dagi `trusted_peers` |
| Transport identifikatori | Ed25519 | `<data_dir>/secrets/transport.key` | Maxfiy kalitdan hosil qilinadi |
| Striming identifikatori | Ed25519 | `<data_dir>/secrets/streaming.key` | Maxfiy kalitdan hosil qilinadi |
| Genezisni imzolash kaliti | ML-DSA-65 yoki Ed25519 | yaratilgan tarmoqning `secrets/genesis.private_key` fayli | `network.toml` dagi `[genesis].public_key` |
| Mijoz hisobi kaliti | Tarmoq ruxsat beradigan har qanday algoritm | `client.toml` dagi `private_key_file` yoki `private_key` | `[account].public_key` va zanjirda ro‘yxatdan o‘tgan hisob |

Tugun faylida maxfiy kalitlar bo‘lmaydi. `iroha3d` kalit faylini faqat u bitta havolali, faqat egasi o‘qiy oladigan oddiy fayl bo‘lsa qabul qiladi. Yetishmayotgan transport yoki striming kalitini u birinchi ishga tushishda yaratadi. `validator.key` ni u hech qachon yaratmaydi va almashtirmaydi.

Har bir validatorning `trusted_peers_pop` ichida egalik isboti ham bor. U operator validatorning maxfiy kalitiga ega ekanini isbotlaydi. Ikkala konsensus rejimida ham har bir validator uchun shunday isbot kerak:

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

Isboti bo‘lmagan ishonchli tugun kuzatuvchidir. Ro‘yxat bo‘sh bo‘lsa, validatorlar yo‘q.

## Mahalliy tarmoqlar {#local-networks}

Mahalliy yoki sinov joylashtirishlarida bu fayllarning hammasini Kagami birgalikda yaratsin:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

## Alohida mashinalardagi tarmoqlar {#networks-on-separate-machines}

Har bir validatorning kalitlarini ular ishlatiladigan mashinaning o‘zida yarating. Har bir xostda:

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

Bu uchta tugun kalitini `./node/secrets/` ga va boshlang‘ich `./node/config.toml` ni yozadi. U mavjud kalitlarni almashtirishni rad etadi. Natijaning oxirgi qatorlarida faqat ochiq qiymatlardan iborat `validator:` qatori bo‘ladi. Shu qatorni tarmoqni yaratadigan shaxsga yuboring; u keyin quyidagini ishga tushiradi:

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

Bu buyruq genezisni imzolash kaliti va operator hisobi kalitini `./network/secrets/` ichida yaratadi. Bu katalogni hech qachon tarqatmang. Har bir tugunga kerak bo‘ladigan fayllarda maxfiy kalitlar yo‘q. Birinchi ishga tushirishni ham o‘z ichiga olgan to‘liq tartib uchun [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md#create-the-first-validators) sahifasiga qarang.

Mavjud Sora Nexus tarmog‘i uchun kuzatuvchi tayyorlashda bosqichma-bosqich yo‘l-yo‘riqdan foydalaning:

```bash
cargo run --bin kagami -- wizard
```

## Alohida kalitlar juftlarini yaratish {#generate-individual-key-pairs}

Alohida kalit materiali uchun `kagami keys` dan foydalaning:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --out-dir ./client-key
```

`--algorithm` bo‘lmasa, buyruq ML-DSA-65 kalitini yaratadi.

Validator kalitlari uchun egalik isbotini ham qo‘shing. `--pop` parametri `bls_normal` va `ml-dsa` bilan ishlaydi:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--seed-hex` dan faqat qayta hosil qilinadigan ishlab chiqish sinov ma’lumotlari uchun aynan 32 baytli o‘n oltilik sir bilan foydalaning. Ishlab chiqarish muhitida uni ko‘rsatmang, shunda Kagami operatsion tizimning tasodifiylik manbasidan foydalanadi; so‘ngra shifrlanmagan maxfiy kalit eksportini kalitlarni saqlash uchun tasdiqlangan himoyalangan muhitga ko‘chiring. Buyruq maxfiy kalitlarni hech qachon ekranga chiqarmaydi.

## Tugunlar o‘rtasidagi muvofiqlik {#peer-consistency}

Barcha validatorlarda imzolangan genezis, ishonchli tugunlarning ochiq kalitlari va validatorlarning egalik isbotlari bir xil bo‘lishi shart. Har bir tugunga bir xil `network.toml` berish buni ta’minlaydi. Bitta yetishmayotgan yoki mos kelmaydigan tugun kaliti tarmoqning ishga tushishiga yoki konsensusga erishishiga to‘sqinlik qilishi mumkin.

Tarmoqqa kamida to‘rtta validator kerak va ularning soni `3f + 1` bo‘lishi shart: 4, 7, 10 va hokazo, 31 gacha. Har bir tugunning o‘z maxfiy kaliti bo‘lishi shart, lekin har bir tugun konfiguratsiyasida ishonchli tugunlarning bir xil to‘plami bo‘lishi kerak.

## Mijoz hisoblari {#client-accounts}

`client.toml` dagi mijoz hisobi zanjirda oldindan mavjud bo‘lishi shart. Uni genezis manifesti yoki keyingi tranzaksiya ro‘yxatdan o‘tkazishi mumkin. Genezisni imzolagan hisobdan uzoq muddatli ilova hisobi sifatida foydalanmang; genezis imtiyozlari faqat genezis raundida amal qiladi, ishlab chiqarish muhitidagi mijozlar esa o‘z hisoblari va rollaridan foydalanishi kerak.
