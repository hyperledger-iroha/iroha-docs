---
translation_locale: uz
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha dasturini jismoniy serverda ishga tushirish {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Tugunlarni Docker Compose orqali emas, bevosita xostlarda ishga tushirmoqchi bo‘lsangiz, shu ish tartibidan foydalaning. Kagami bir-biriga mos genezis, tugun konfiguratsiyalari, mijoz konfiguratsiyasi hamda ishga tushirish va to‘xtatish skriptlarini yozadi.

## 1. Bajariladigan fayllarni yig‘ish {#_1-build-the-binaries}

Asosiy Iroha ish maydonida:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Natijada quyidagilar hosil bo‘ladi:

- `target/release/iroha3d` — tugunning fon xizmati uchun
- `target/release/iroha` — CLI uchun
- `target/release/kagami` — kalitlar, genezis, mahalliy tarmoq va tarmoq yaratish uchun

## 2. Mahalliy tarmoq yaratish {#_2-generate-a-local-network}

To‘rt tugunli Iroha 3 mahalliy tarmog‘ini yarating:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Chiqish katalogi yangi yoki bo‘sh bo‘lishi kerak. Shundan so‘ng unda yaratilgan `genesis.json`, `genesis.signed.nrt`, har bir tugun uchun bittadan `peerN.toml` fayli, `client.toml`, yordamchi skriptlar va aynan shu to‘plam uchun aniq buyruqlar yozilgan `README.md` bo‘ladi. Har bir tugunning kalitlari va holati `nodes/peerN/` katalogida turadi.

`0`-tugun Torii xizmatini 8080-portda, P2P aloqasini esa 1337-portda taqdim etadi. Har bir keyingi tugun navbatdagi portdan foydalanadi. Portlarni o‘zgartirish uchun `--base-api-port` va `--base-p2p-port` parametrlaridan foydalaning.

::: tip

`kagami localnet up` to‘rt validatorli tarmoqni yaratadi va ishga tushiradi, uni siz uchun Kagami boshqaradi. U reyestrni ishga tushirishlar orasida saqlab qoladi. Tarmoqni boshqarish uchun `kagami localnet status`, `logs` va `down`, uni butunlay tugatish uchun esa `kagami localnet reset <NAME>` buyrug‘idan foydalaning.

:::

## 3. Tugunlarni ishga tushirish {#_3-start-peers}

Yaratilgan vaqtinchalik mahalliy tarmoq uchun tayyor skriptdan foydalaning:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Skript ishga tushiradigan `iroha3d` bajariladigan faylini tanlash uchun `IROHAD_BIN` o‘zgaruvchisini belgilang. Har bir tugun o‘z jurnalini `peerN.log` fayliga yozadi.

Har bir tugunni systemd kabi jarayonlar boshqaruvchisiga ulash kerak bo‘lsa, ularning har birini `iroha3d --config <file>` bilan ishga tushiring. Har bir tugunning konfiguratsiya fayli, maxfiy kalitlari, ombor katalogi va portlarini alohida saqlang.

## 4. Tarmoqni boshqarish {#_4-operate-the-network}

Yaratilgan mijoz konfiguratsiyasidan foydalaning:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Yaratilgan mahalliy tarmoqni quyidagicha to‘xtating:

```bash
bash ./localnet/stop.sh
```

## 5. Tugunlarni alohida xostlarda ishga tushirish {#_5-run-peers-on-separate-hosts}

Mahalliy tarmoq barcha kalitlarni bitta mashinada saqlaydi, shuning uchun undan faqat ishlab chiqishda foydalaning. Alohida xostlar uchun har bir xostda `kagami node init`, bir marta esa `kagami network create` buyrug‘ini bajaring. Hech bir maxfiy kalit o‘z xostidan chiqmaydi. [Birinchi validatorlarni yaratish](/uz/guide/configure/peer-management.md#create-the-first-validators) bo‘limiga amal qiling.

Yangi tarmoqni birinchi marta ishga tushirish uchun bitta qo‘shimcha bayroq kerak:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Bu bayroqni systemd xizmat fayliga kiritmang. Keyingi har bir ishga tushirishda faqat quyidagidan foydalaniladi:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Ishlab chiqarish muhiti uchun eslatmalar {#_6-production-notes}

- Ishlab chiqarish muhiti uchun yangi maxfiy kalitlar yarating va ularni repozitoriydan tashqarida saqlang.
- Har bir tugunga bir xil `network.toml` va imzolangan genezis faylini bering, shunda ular validatorlar hamda validatorlarning kalitga egalik isbotlari bo‘yicha bir xil ma’lumotga ega bo‘ladi.
- Fayl o‘zgargan bo‘lsa, har safar ishga tushirishdan oldin `iroha3d --config <file> --check-config` buyrug‘ini bajaring.
- Konsensus xavfsizligi yozuvlarini (holat katalogidagi `kura-sumeragi-records`) zaxira nusxalarga kiritmang. Tiklangan eski yozuv validatorning ikki marta ovoz berishiga yo‘l qo‘yishi mumkin.
- Tinglovchi manzillarni xostning mahalliy interfeyslariga faqat boshqa mashinalar tugunga ulana olmasligi kerak bo‘lganda bog‘lang.
- Torii xizmatini tashqariga ochish, oddiy autentifikatsiya, TLS va so‘rovlar tezligini cheklash uchun teskari proksi yoki xavfsizlik devoridan foydalaning.
- Genezisni yoki validatorlar ro‘yxatini bitta tugunda tahrirlamang. Ular tarmoqning butun umri davomida o‘zgarmaydi.

Konteynerlarda mahalliy ishlab chiqish uchun [Iroha 3 ni ishga tushirish](../../get-started/launch-iroha.md) sahifasidagi Docker Compose tartibidan foydalaning.
