---
translation_locale: uz
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha 3 ni o‘rnatish {#install-iroha-3}

Bu sahifada asosiy `hyperledger-iroha/iroha` ish maydoni yordamida Iroha 3 vositalar to‘plami va bajariladigan fayllarini o‘rnatishning joriy tartibi yoritilgan.

## 1. Dastlabki talablar {#_1-prerequisites}

Avval quyidagilarni o‘rnating:

- [rustup](https://www.rust-lang.org/tools/install) — mahkamlangan `rust-toolchain.toml` vositalar to‘plami (`1.99.1`) avtomatik o‘rnatilishi uchun
- `git`
- ixtiyoriy: konteynerdagi mahalliy tarmoq uchun Linux tizimida Compose v2 bilan Docker
- ixtiyoriy: hissa qo‘shuvchilar tekshiruvlari uchun Python 3.11 yoki undan yangi versiya va [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. Ish maydonini klonlash {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Yetishmayotgan narsalar va ularni o‘rnatadigan buyruqlar ro‘yxatini chiqarish uchun ishchi nusxada `make doctor` buyrug‘ini ishga tushiring.

## 3. Ish maydonini yig‘ish {#_3-build-the-workspace}

Fon xizmati, buyruqlar qatori mijozi va tarmoq vositasini birga yig‘ing, so‘ng ularni `PATH` ga qo‘shing:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` o‘zi bilan bir joyda turgan `iroha3d` faylini ishga tushiradi va tekshiradi, shuning uchun ikkalasini bir xil ishchi nusxadan yig‘ing.

Shartnoma paketlari uchun Kotodama vositalarini ham yig‘ing:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Optimallashtirilgan bajariladigan fayllar uchun `--release` qo‘shing va buning o‘rniga `target/release` dan foydalaning:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Hosil bo‘lgan bajariladigan fayllar `target/debug/` yoki `target/release/` katalogiga yoziladi.

`cargo build --workspace` har bir kreytni kompilyatsiya qiladi va taxminan 20 daqiqa davom etadi. U faqat Iroha kodining o‘zi ustida ishlaganda kerak bo‘ladi.

## 4. O‘rnatilgan vositalarni tekshirish {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

Odatda quyidagi bajariladigan fayllardan foydalanasiz:

| Bajariladigan fayl | Vazifasi |
| --- | --- |
| `iroha3d` | tugunni ishga tushirish |
| `iroha3d_taira` | Taira validatorini uning qat’iy belgilangan tarmoq tuzilishi bilan ishga tushirish |
| `iroha` | reyestrni o‘qish, tranzaksiyalarni yuborish va operator so‘nggi nuqtalariga so‘rov yuborish |
| `kagami` | mahalliy tarmoqlarni ishga tushirish, shartnomalarni joylashtirish, kalitlar va genezis yaratish |
| `musubi` | Kotodama shartnoma paketlarini yig‘ish, sinash, joylashtirish va chaqirish |
| `koto` | alohida Kotodama manba fayllarini tekshirish, kompilyatsiya qilish, sinash va formatlash |

## 5. Ixtiyoriy mahalliy tarmoq va Docker yo‘li {#_5-optional-localnet-and-docker-path}

Kagami ishchi nusxadagi kodga mos keladigan mahalliy tarmoqlarni yaratadi:

- `kagami localnet up` siz uchun to‘rt validatorli tarmoqni ishga tushiradi va boshqaradi
- `kagami localnet generate` tugun konfiguratsiyalarini, imzolangan genezisni, mijoz konfiguratsiyasini hamda ishga tushirish va to‘xtatish skriptlarini siz tanlagan katalogga yozadi
- `kagami docker` yaratilgan katalog uchun Docker Compose faylini yozadi

[Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasi bilan davom eting.
