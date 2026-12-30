---
translation_locale: uz
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 19dba1e8a286120056f5393a238fabfc112a3811c9d402a4040336124946d57c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Bare Metal-da Iroha ni ishga tushirish {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Tugunlarni Docker Compose orqali emas, bevosita mezbon kompyuterlarda ishga tushirmoqchi bo‘lsangiz, ushbu ish jarayonidan foydalaning. Joriy manba daraxti bir-biriga mos boshlang‘ich holat, tugun sozlamalari, mijoz sozlamasi va ishga tushirish/to‘xtatish skriptlarini yozadigan Kagami generatorlarini taqdim etadi.

## 1. Binarlarni yaratish {#_1-build-the-binaries}

[Manbadan yarating](/uz/reference/binaries.md#build-from-source)

Bu quyidagilarni hosil qiladi:

- `target/release/iroha3d` tarmoq tengdosh daemon uchun
- `target/release/iroha` uchun CLI
- `target/release/kagami` kalit, blokcheyn genesi va localnet yaratish uchun

## 2. Mahalliy Tarmoq Yaratish {#_2-generate-a-local-network}

To‘rtta tugundan iborat Iroha 3 mahalliy tarmog‘ini yarating:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Chiqish katalogida yaratilgan `genesis.json`, `genesis.signed.nrt`, `genesis.expected_hash`, har bir validator uchun bitta `peerN.toml`, `client.toml`, `start.sh` va `stop.sh` skriptlari hamda o‘sha paket uchun aniq buyruqlar yozilgan, yaratilgan `README.md` mavjud.

## 3. Tarmoq tengdoshlari ishga tushiriladi {#_3-start-peers}

Yaratilgan disposable localnet uchun, yaratilgan skriptdan foydalaning:

```bash
./localnet/start.sh
```

Agar har bir tugunni systemd kabi jarayon boshqaruvchisiga ulash kerak bo‘lsa, `./localnet/start.sh` dagi har bir tugun uchun buyruqqa amal qiling: `<bundle>/state/peerN` katalogidan `iroha3d --config <bundle>/peerN.toml` ni ishga tushiring va `--sumeragi-assert-fresh-key` ni faqat shu tugunning birinchi ishga tushirilishida bering. Har bir tugunning `peerN.toml` fayli, shaxsiy kaliti, saqlash katalogi va portlarini alohida saqlang.

## 4. Tarmoqni boshqarish {#_4-operate-the-network}

Yaratilgan mijoz konfiguratsiyasidan foydalaning:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
iroha --config ./localnet/client.toml --output-format text ops sumeragi status
```

Yaratilgan localnetni to'xtatish uchun:

```bash
./localnet/stop.sh
```

## 5. Ishlab chiqarish yozuvlari {#_5-production-notes}

- Ishlab chiqarish uchun yangi shaxsiy kalitlarni yarating va ularni repozitoriyadan tashqarida saqlang.
- Har bir tugun ayni imzolangan boshlang‘ich tranzaksiya, topologiya, ishonchli tugunlar va tasdiqlovchilarning PoPs qiymatlaridan foydalanishini ta’minlang.
- Tarmoq hamkori boshqa mashinalardan yetib bo‘lmasligi kerak bo‘lgan holda, tinglovchi manzillarni faqat host-local interfeyslariga bog‘lang.
- Torii ochiqligi, asosiy autentifikatsiya, TLS va tezlik chegaralash uchun teskari proksi yoki firewalldan foydalaning.
- Boshlang‘ich holat yoki konsensus topologiyasi o‘zgarishlarini bitta tugun faylini tahrirlash emas, muvofiqlashtirilgan ko‘chirish deb qarang.

Konteynerlashtirilgan mahalliy rivojlanish uchun, [Ishga tushurish Iroha 3](../../get-started/launch-iroha.md) Docker Compose ish oqimini ishlating.
