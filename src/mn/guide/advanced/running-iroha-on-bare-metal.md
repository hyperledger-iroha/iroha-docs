---
translation_locale: mn
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 19dba1e8a286120056f5393a238fabfc112a3811c9d402a4040336124946d57c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Босоо металл дээр Iroha ажиллах {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Сүлжээний хамтрагчдыг Docker Compose-ын дамжуулалгүйгээр шууд хост дээр ажиллуулахыг хүсэж байвал энэ ажлын урсгалыг ашиглана уу. Одоогийн эх сурвалжийн мод нь тохирох блокчэйн genesis, сүлжээний хамтрагчдын тохиргоо, клиент тохиргоо, эхлэх/зогсоох скриптийг бичдэг Kagami генераторуудыг өгдөг.

## 1. Бинар файлуудыг бүтээх {#_1-build-the-binaries}

[Эх сурвалжаас барих](/mn/reference/binaries.md#build-from-source)

Үүний үр дүнд:

- `target/release/iroha3d` сүлжээний хөрш даэмон-д зориулсан
- `target/release/iroha` нь CLI-д зориулсан
- `target/release/kagami` түлхүүр, блокчэйн үүсэл, ба localnet үүсгэхэд

## 2. Орон нутгийн сүлжээ үүсгэх {#_2-generate-a-local-network}

Дөрвөн хөрштэй Iroha 3 localnet үүсгээрэй:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Гаралтын хавтас нь үүсгэсэн `genesis.json`, `genesis.signed.nrt`, `genesis.expected_hash`, баталгаажуулагч бүрт нэг `peerN.toml`, `client.toml`, `start.sh` болон `stop.sh` скриптүүд, мөн тухайн багцад зориулсан яг командуудтай үүсгэсэн `README.md`-г агуулна.

## 3. Сүлжээний хөршүүдийг эхлүүлэх {#_3-start-peers}

Үүсгэсэн түр ашиглах локаль сүлжээний хувьд, үүсгэсэн скриптийг ашиглана:

```bash
./localnet/start.sh
```

Зангилаа бүрийг systemd зэрэг процессийн менежерт холбох шаардлагатай бол `./localnet/start.sh` доторх зангилаа тус бүрийн командыг дагана уу: `<bundle>/state/peerN`-ээс `iroha3d --config <bundle>/peerN.toml`-ийг ажиллуулж, `--sumeragi-assert-fresh-key`-ийг зөвхөн тухайн зангилааны анхны эхлэлд дамжуулна. Зангилаа бүрийн `peerN.toml`, хувийн түлхүүр, хадгалах хавтас болон портуудыг тусад нь байлгана уу.

## 4. Сүлжээг ажиллуулах {#_4-operate-the-network}

Үүсгэсэн клиент тохиргоог ашигла:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
iroha --config ./localnet/client.toml --output-format text ops sumeragi status
```

Дараах командыг ашиглан үүсгэсэн локалнетийг зогсооно:

```bash
./localnet/stop.sh
```

## 5. Үйлдвэрлэлийн тэмдэглэл {#_5-production-notes}

- Үйлдвэрлэлийн зориулалттай шинэ хувийн түлхүүр үүсгээд тэдгээрийг репозиторийн гадна хадгал.
- Зангилаа бүр ижил гарын үсэгтэй genesis гүйлгээ, топологи, итгэмжлэгдсэн зангилаа болон баталгаажуулагчийн PoPs-ийг ашиглаж буйг баталгаажуулах.
- Сүлжээний оролцогч бусад машинуудаас хүрч болохгүй үед л хураагуурын сонсогчийн хаягийг зөвхөн локаль интерфэйсүүдэд холбож бай.
- Torii-ийн нийтийн хандалт, үндсэн баталгаажуулалт, TLS ба давтамжийн хязгаарт урвуу прокси эсвэл галт хана ашиглах.
- Блокчэйн үүслийн эсвэл консенсусын топологийн өөрчлөлтийг нэг компьютерт файл засварлах биш, зохион байгуулалттай шилжилт гэж үз.

Савласан локал хөгжүүлэлтийн хувьд [Эхлүүлэх Iroha 3](../../get-started/launch-iroha.md) Docker Compose ажлын урсгалыг ашигла.
