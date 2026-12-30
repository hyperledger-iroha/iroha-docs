---
translation_locale: uz
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha bajariladigan fayllari bilan ishlash {#working-with-iroha-binaries}

Bu sahifada Iroha dasturlarining har biri nima qilishi, uni qanday yig‘ish va ishga tushirish tushuntiriladi.

Iroha 3 operatorining ish jarayoni to‘rtta asosiy bajariladigan fayl atrofida qurilgan:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) — tugun fon xizmatini ishlatish uchun
- `iroha3d_taira` — Taira validatorining kanonik ishga tushirgichi
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) — CLI va operator buyruqlari uchun
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) — kalitlar, genezis, mahalliy tarmoqlar va profillar uchun

Repozitoriyda aniq vazifalar uchun vositalar ham bor:

| Bajariladigan fayl | Vazifasi |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama paketlarini](/uz/guide/tutorials/musubi.md) boshqarish |
| `koto` | Kotodama shartnomalarini kompilyatsiya qilish va sinash hamda muharrirlarda til imkoniyatlarini ta’minlash |
| `iroha_monitor` | Bir nechta tugunni terminaldan kuzatish |
| `izanami` | Sinov tugunlari tarmog‘ida [xaos sinovlarini](/uz/guide/advanced/chaos-testing.md) o‘tkazish |

## Manba kodidan yig‘ish {#build-from-source}

Asosiy ish maydonining ildizidan:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Shundan keyin reliz bajariladigan fayllari `target/release/` katalogida paydo bo‘ladi.

`kagami` va `iroha3d` ni bitta ishchi nusxadan yig‘ing. `kagami localnet up` yonidagi `iroha3d` bajariladigan faylini ishga tushiradi va boshqa manbadan olinganini rad etadi.

Mavjud buyruqlarni ko‘zdan kechirish uchun:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Bevosita repozitoriydan ishga tushirish {#run-directly-from-the-repository}

Hech narsani butun tizim uchun o‘rnatishni istamasangiz, `cargo run` dan foydalaning:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker obrazi {#docker-image}

Asosiy manba kodining ish maydonida ishchi nusxadagi kodga mos Docker Compose fayllarini yaratish uchun `kagami localnet generate` va `kagami docker` ishlatiladi. Obraz Kagami bilan bir xil Git reviziyasidan yig‘ilishi shart. Uni mahalliy teg bilan yig‘ing:

```bash
docker build -t hyperledger/iroha:dev .
```

CLI vositasini konteynerda ishga tushirish:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami vositasini konteynerda ishga tushirish:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Tugunlarni ishga tushirish uchun avval mahalliy tarmoq va Compose faylini yarating:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` ichidagi fayllarda maxfiy kalitlar bor. Tugun kataloglari konteynerda fon xizmatini ishga tushiradigan foydalanuvchi identifikatoriga tegishli bo‘lishi shart. Linux tizimida `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` loyihani to‘g‘ri egalik bilan tayyorlaydi.

Docker’da bir xil manba versiyasidan yigʻilgan bajariladigan fayllar bilan toʻrtta validatorni ishga tushirish uchun [Ishga tushurish Iroha 3](/uz/get-started/launch-iroha.md#docker-kit) qoʻllanmasiga amal qiling.

Konteynerlar kerak bo‘lmasa, `kagami localnet up` to‘rt validatorli tarmoqni bevosita ishga tushiradi va boshqaradi.

## Qaysi bajariladigan fayldan foydalanish kerak {#which-binary-should-i-use}

- Ommaviy Taira validatori relizidan tashqarida tugunlarni ishga tushirish yoki ishlatish uchun `iroha3d` dan foydalaning.
- `iroha3d_taira --sora` dan faqat kanonik Taira validatorini joylashtirishda foydalaning; u Taira tarmog‘ining zanjir, saqlash va ish vaqtidagi imzolovchi profilini majburiy qo‘llaydi. U faqat Unix tizimlarida ishlaydi.
- Reyestrga so‘rov yuborish, tranzaksiyalarni yuborish yoki operator so‘nggi nuqtalarini ko‘rib chiqish kerak bo‘lganda `iroha` dan foydalaning.
- Kalitlar, genezis manifestlari, profil to‘plamlari yoki mahalliy tarmoq fayllari kerak bo‘lganda `kagami` dan foydalaning.
