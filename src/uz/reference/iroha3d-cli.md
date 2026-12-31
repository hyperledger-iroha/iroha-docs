---
translation_locale: uz
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

`iroha3d` — Iroha 3 tugunining standart fon xizmati. Cargo paketi `irohad` deb nomlangan, shuning uchun manba kodining ishchi nusxasidan bajariladigan faylni quyidagicha ishga tushiring:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

Bu sahifada operatorlar tugunni ishga tushirish, tekshirish va tiklash uchun ishlatadigan parametrlar keltirilgan.

Ommaviy Taira sinov tarmog‘i uchun reliz obrazi `iroha3d_taira` dan foydalanadi. U xuddi shu CLI parametrlarini qabul qiladi, lekin bundan tashqari Taira tarmog‘ining kanonik zanjir, validator, ombor va bajarish vaqti imzolovchisi profilini majburiy qiladi. Bajarish vaqtida ishlatiladigan hisobga kirish ma’lumotlarini ochmasdan Taira konfiguratsiyasini quyidagicha tekshiring:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Kanonik Taira profilining operator haqiqiy qiymatlarni qo‘ygan shaklidan foydalaning; repozitoriydagi shablonda hali o‘rnatish o‘rinbosarlari bor. Taira bilan sinovda uni umumiy SORA Nexus yoki ishlab chiqarish muhiti SoraFS sozlamalari bilan almashtirmang.

## `--config` {#arg-config}

- **Turi:** fayl yo‘li
- **Qisqa shakli:** `-c`

[Tugun konfiguratsiyasining](/uz/reference/peer-config/index.md) yo‘li.

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **Turi:** fayl yo‘li

Konsensusni tekshirish uchun ishlatiladigan ixtiyoriy genezis manifesti JSON fayli.

## `--check-config` {#arg-check-config}

Aniqlangan konfiguratsiya va mavjud genezis materialini tekshiradi, so‘ngra tarmoq soketlarini ochmasdan ishni tugatadi. Konfiguratsiya va genezis yaroqli bo‘lsa, fon xizmati `Ready` yozuvini chiqaradi; konfiguratsiya yaroqli bo‘lib, genezis bloki mahalliy ravishda mavjud bo‘lmasa, `Pending` yozuvini chiqaradi. Haqiqiy ishga tushirishdagi kabi, yetishmayotgan SoraNet transport yoki oqim identifikatsiyasi avval yaratiladi.

Yig‘ma va konfiguratsiyaning moslik qiymatlarini bitta JSON obyekti sifatida chiqarish uchun `--json` parametrini qo‘shing.

## `--check-storage` {#arg-check-storage}

- **Turi:** bayroq
- **Birga ishlatib bo‘lmaydi:** `--check-config`

To‘xtatilgan tugunning bloklar omborini o‘zgartirmasdan o‘qiydi, saqlangan eng yangi blokni bitta JSON obyekti sifatida chiqaradi va biror blokni o‘qib bo‘lmasa, xato bilan tugaydi. Tekshiruv ishlab turgan tugunga tegishli omborni rad etadi.

## `--check-replay` {#arg-check-replay}

- **Turi:** bayroq
- **Birga ishlatib bo‘lmaydi:** `--check-config`, `--check-storage`

To‘xtatilgan tugunning omborini vaqtinchalik katalogga nusxalaydi, u yerda eng yangi holat nusxasini tiklaydi va undan keyingi har bir blokni qaytadan bajaradi. Buyruq natijani bitta JSON obyekti sifatida chiqaradi va blok o‘zining sertifikatlangan natijasini takrorlamasa, xato bilan tugaydi. Tugunni yangilashdan oldin bu buyruqni yangi `iroha3d` yig‘masi bilan bajaring.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **Turi:** bayroq

Bu tugunning konsensus kalitlari shu zanjir uchun hech qachon imzo qo‘ymaganini bildiradi. Sumeragi har bir kalit uchun xavfsizlik yozuvini saqlaydi va bu yozuv yo‘qolmaganini bilmaguncha hech narsani imzolamaydi. Bu bayroqni yangi kalit birinchi marta ishga tushirilganda bir marta bering. Ma’lumotlar yo‘qolgandan keyin uni hech qachon bermang.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **Turi:** bayroq
- **Birga ishlatib bo‘lmaydi:** `--sumeragi-assert-fresh-key` va tekshirish parametrlari

Tiklangan xavfsizlik yozuvlarini chetga olib qo‘yadi, shunda tugun imzolashdan oldin o‘z tarixini boshqa validatorlar bilan solishtiradi. Yozuvlar bor disk obrazini tiklaganingiz yoki klonlaganingizdan keyin yoki ishonchingiz komil bo‘lmaganda bu bayroqni bir marta bering. Bir vaqtning o‘zida `3f + 1` qo‘mitaning ko‘pi bilan `f` ta validatorini tiklang.

## Bajarish muhitining nazorat nuqtalari {#runtime-checkpoints}

Nazorat nuqtasi paketi yangi tugunga butun zanjirni bajarish o‘rniga yaqindagi holatdan boshlash imkonini beradi.

- `--receive-runtime-checkpoint-from <URL>` boshqa tugunning Torii manzilidan paketni yuklab oladi, uni tekshiradi va keyingi blokni nusxada qayta ijro etadi.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` paket uchun yangi maxfiy katalogni tanlaydi.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` boshqa tugun talab qilsa, API tokenini taqdim etadi.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` shu tugun saqlab qolgan nazorat nuqtasidan paket yaratadi.

Bu buyruqlar tugunni ishga tushirmaydi.

## `--trace-config` {#arg-trace-config}

- **Turi:** bayroq
- **Muhit o‘zgaruvchisi:** `TRACE_CONFIG`

Konfiguratsiya qatlamlari o‘qilayotganda va tahlil qilinayotganda trassirovka jurnallarini yoqadi.

## `--config-blake3` {#arg-config-blake3}

- **Turi:** 64 raqamli o‘n oltilik BLAKE3 dayjesti
- **Talab qiladi:** `--config`

Konfiguratsiya fayli baytlari berilgan dayjestga mos kelishini talab qiladi. Yaxlitligi shunday bog‘langan fayl bitta faylga birlashtirilgan bo‘lishi shart; unda `extends` bo‘lishi mumkin emas.

## `--terminal-colors` {#arg-terminal-colors}

- **Turi:** mantiqiy qiymat, `--terminal-colors=true` yoki `--terminal-colors=false` ko‘rinishida beriladi
- **Standart qiymati:** terminal imkoniyatlarini aniqlash
- **Muhit o‘zgaruvchisi:** `TERMINAL_COLORS`

ANSI rangli chiqishini boshqaradi.

## `--language` {#arg-language}

- **Turi:** satr

Fon xizmati xabarlari uchun ishlatiladigan tizim tilini almashtiradi.

## `--sora` {#arg-sora}

- **Turi:** bayroq
- **Muhit o‘zgaruvchisi:** `IROHA_SORA_PROFILE`

SoraFS, SoraNet qo‘l siqishuvi va ko‘p yo‘lakli konsensus ishlatadigan SORA Nexus profilini yoqadi. Siz aniq sozlagan SORA Nexus topologiyasi saqlanib qoladi. Taira ishga tushirgichi har doim shu bayroq bilan chaqiriladi.

## FastPQ sozlamalarini almashtirish {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` va `--fastpq-poseidon-mode <MODE>` faqat `cpu` yoki `gpu` qiymatini qabul qiladi. Qolgan parametrlar telemetriya yorliqlarini almashtiradi:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

Masalan:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## Oflayn eksport va sinov mashqlari {#offline-exports-and-rehearsals}

Bu parametrlar tarmoq operatorlari va auditorlar uchun. Ularning hech biri tugunni ishga tushirmaydi. Jadvalda boshqacha aytilmagan bo‘lsa, ular `--check-replay` bilan ishlaydi; bu parametr to‘xtatilgan tugun omborining nusxasi bilan ishlaydi.

| Parametr | Natija |
| --- | --- |
| `--export-taira-history` | yangi maxfiy katalogda Taira qayta ijro indeksi va asl bloklar |
| `--attest-runtime-floor <HEIGHT>` | saqlab qolingan nazorat nuqtasi haqida bitta imzolangan bayonot; bu alohida amal bo‘lib, `--check-replay` bilan birga bajarib bo‘lmaydi |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | imzolangan SoraFS tuzatish tranzaksiyasini vaqtinchalik holatda bajaradi |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | rejalashtirilgan Taira o‘zgarishlarini vaqtinchalik holatda bir martalik kalitlar bilan bajaradi |
| `--recover-stock-row`, `--stock-row-output` | bitta Stock seansining ochiq isboti |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | SoraFS vakolatini yangilash uchun ko‘rib chiqish paketi |
| `--world-payout-export-request`, `--world-payout-export-output` | mavjud komissiya yozuvi va uni tasdiqlaydigan holat hamda yakuniylik isbotlari |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | asl Ironwood holat yozuvlari, faqat operator uchun |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | sertifikatlangan komissiya yozuvlaridan tuzilgan ishonch langari yoki isbot |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | `--check-config` bilan birga hisob genezisdan keyin SoraCloud xizmatlarini joylashtira olishini tekshiradi |

Sinov mashqi o‘z o‘zgarishlarini saqlamaydi. U hech qanday blokni imzolamaydi va hech narsani e’lon qilmaydi.

## Yaratilgan yordam matni {#generated-help}

Quyida belgilab qo‘yilgan `iroha3d` yig‘masining to‘liq yordam matni keltirilgan:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

O‘z ishchi nusxangizdagi yordam matnini ko‘rish uchun quyidagini ishga tushiring:

```shell
iroha3d --help
```
