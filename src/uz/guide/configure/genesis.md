---
translation_locale: uz
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Genezis {#genesis}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Genezis zanjirning boshlang‘ich holatini belgilaydi. Tahrirlanadigan manba — JSON manifesti, Iroha 3 tuguni esa imzolangan Norito faylidan foydalanadi. Shu imzolangan fayldagi blokning xeshi tarmoq identifikatoridir, shuning uchun genezis fayllari har xil bo‘lgan ikki tarmoq bir xil zanjir identifikatoridan foydalansa ham, turli tarmoqlardir.

::: details Standart genezis manba shabloni (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## Fayllar {#files}

Asosiy repozitoriyda `defaults/genesis.template.json` da to‘liq bo‘lmagan manba shabloni bor. `.template.json` faylini tekshirish, imzolash yoki tugunda ishlatish mumkin emas. Kagami yaratgan tarmoqlar to‘liq manifestni va imzolangan faylni chiqish katalogiga yozadi:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`kagami localnet generate` ham, `kagami network create` ham quyidagi fayllarni yozadi:

| Fayl | Mazmuni | Kimga kerak |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | Tahrirlanadigan manifest | Tarmoqni yaratadigan shaxsga |
| `genesis.signed.nrt` | Imzolangan genezis bloki | Har bir tugunga |
| `genesis.expected_hash` | Bitta qatordagi tarmoq identifikatori | Har bir tugunga va har bir mijozga |
| `genesis.public_key` | Genezis imzosini tekshiradigan kalit | Har bir tugunga, `[genesis]` orqali |
| `nexus-amx-context.v1.bin` | Imzo qamrab oladigan SORA Nexus sozlamalari | Har bir tugunga, tushunarli xato xabarlari uchun |
| `genesis.private_key` | Imzolash kaliti; `network create` uchun `secrets/` ichida | Yaratuvchidan boshqa hech kimga; uni oflayn saqlang |

Shu katalogda yaratilgan `README.md` tanlangan profil uchun aniq fayllar va ishga tushirish buyruqlarini qayd etadi.

## Tugun konfiguratsiyasi {#peer-configuration}

Tugunlar imzolangan genezis faylini `[genesis]` bo‘limida ko‘rsatadi. `kagami network create` bilan yaratilgan tarmoqda bu bo‘lim umumiy `network.toml` ichida:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

Qiymatni faylning o‘ziga yozish uchun `expected_hash = "hash:..."` dan foydalaning. Genezis fayli noto‘g‘ri bo‘lgan tugun ishga tushishni rad etadi.

Tarmoqdagi barcha tugunlarda imzolangan genezis fayli, uning kutilgan xeshi va genezis ochiq kaliti bir xil bo‘lishi shart.

## Genezis nimalarni belgilab qo‘yadi {#what-genesis-fixes}

Genezis bir marta, 1-blok sifatida bajariladi. Unda quyidagilar bor:

- zanjir identifikatori va konsensus rejimi: `permissioned` yoki `npos`
- birinchi validatorlar, har bir kalit uchun egalik isboti bilan
- keyinchalik o‘zgartirib bo‘lmaydigan bloklar oralig‘i
- birinchi hisoblar, aktivlar, ruxsatlar va zanjirdagi parametrlar
- har bir tugunning `nexus`, `gov` va `oracle` konfiguratsiyasidagi konsensus sozlamalariga kommitment

Validatorlar ro‘yxatida aynan `3f + 1` tugun, 4 tadan 31 tagacha bo‘lishi shart. Tugun o‘z faylini imzolangan genezis bilan qanday solishtirishi [Konfiguratsiya va boshqarish](/uz/guide/configure/overview.md) sahifasida tushuntirilgan.

## Genezisni imzolash {#signing-genesis}

Manifestni qo‘lda tahrirlasangiz, tugunlarni ishga tushirishdan oldin uni tekshiring va imzolang:

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` bitta validatorning faqat egasi o‘qiy oladigan tugun faylini ko‘rsatadi. Imzo tugunlaringiz ishlatadigan sozlamalarni qamrab olishi uchun uni bering. Faylda `extends` bo‘lmasligi shart. Yangi katalogga yozing, chunki Kagami boshqa identifikator saqlangan `genesis.expected_hash` ni almashtirishni rad etadi. Uchala chiqish faylini har bir tugunga nusxalang, `genesis.expected_hash` ni esa mijozlarga bering. Har bir imzoda yaratilish vaqti bor, shuning uchun o‘sha manifestni qayta imzolash yangi tarmoq identifikatorini hosil qiladi.

`GENESIS_PRIVATE_KEY_FILE` egasiga tegishli, `0600` rejimidagi, bitta qattiq havolali oddiy fayl bo‘lishi hamda unda bitta kanonik maxfiy kalit multihash qiymati va oxirida yangi satr belgisi bo‘lishi shart. Kagami ramziy havolalarni rad etadi va xom genezis maxfiy kalitini buyruqlar satrida hech qachon qabul qilmaydi.

Ikkala konsensus rejimida ham manifestda validatorlar har bir kalitning egalik isboti bilan ko‘rsatilishi shart. `kagami localnet generate` va `kagami network create` bu tafsilotlarni avtomatik bajaradi.

## Genezisni qayta yakunlash {#recommitting-genesis}

Tugun genezisni faqat uning ombori bo‘sh bo‘lganda yakunlaydi. Yangi genezisni sinash uchun tugunlarni to‘xtating va yangi katalogda yangi mahalliy tarmoq yarating. Faqat holat katalogini o‘chirmang: yaratilgan validator o‘z kaliti yangi ekanini faqat bir marta tasdiqlay oladi va shundan keyin bo‘sh tarix bilan ishga tushishni rad etadi.

Ishlab turgan tarmoqda genezisni almashtirib bo‘lmaydi. Boshqa imzolangan genezis — bu boshqa tarmoq va uning tugunlari eski tarmoq bloklari hamda ulanishlarini rad etadi.
