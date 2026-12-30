---
translation_locale: uz
translation_source: /reference/binaries.md
translation_source_hash: ecd674127aaf7142b74649daf0ad9d487604512c3fa9e4b14fdbcf30078dd6ab
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Iroha Binarlar bilan ishlash {#working-with-iroha-binaries}

Iroha 3 operator ish jarayoni to'rtta asosiy ikkilik atrofida aylanadi:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/irohad) tugun daemonini ishga tushirish uchun
- `iroha3d_taira` kanonik Taira tasdiqlovchi tugunini ishga tushirish uchun
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_cli) uchun CLI va operator buyruqlari
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_kagami) kalitlar, blokcheyn genesis, lokal tarmoqlar va profillar uchun

## Manbadan yarating {#build-from-source}

Yuqori oqim ish maydoni ildizidan:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Chiqarish binary fayllari shundan so‘ng `target/release/` da mavjud bo‘ladi.

Buyruq sirtini tekshirish uchun:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## To'g'ridan-to'g'ri repozitoriyadan ishga tushiring {#run-directly-from-the-repository}

Agar hech narsani global tarzda o‘rnatishni xohlamasangiz, `cargo run` dan foydalaning:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Rasm {#docker-image}

Yuqqori darajadagi ish maydoni `kagami localnet` va `kagami docker` dan foydalangan holda tekshirilgan kodga mos keladigan Docker Compose fayllarini yaratadi. `hyperledger/iroha:dev` tasvir ushbu yaratilgan fayllar bilan ishlatilishi mumkin.

Konteynerda CLI ni ishga tushiring:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Konteynerda Kagami ni ishga tushiring:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Tarmoq peerini ishga tushirish uchun avval localnet va Compose faylini yarating:

```bash
kagami localnet --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

## Qaysi ikkilikni ishlatishim kerak? {#which-binary-should-i-use}

- Ochiq Taira tasdiqlovchi relizidan tashqaridagi tugunlarni ishga tushirish yoki boshqarish uchun `iroha3d` dan foydalaning.
- `iroha3d_taira --sora` dan faqat kanonik Taira tasdiqlovchi tugunini joylashtirishda foydalaning; u Taira zanjiri, saqlash va bajarish muhiti imzolovchisi profilini majburiy qo‘llaydi.
- `iroha` dan blockchain daftarini so‘rash, tranzaksiyalarni yuborish yoki operator API tugunlarini tekshirish kerak bo‘lganda foydalaning.
- Kalitlar, boshlang‘ich holat manifestlari, profil to‘plamlari yoki mahalliy tarmoq resurslari kerak bo‘lsa, `kagami` dan foydalaning.
