---
translation_locale: mn
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-ийн бинар файлуудтай ажиллах {#working-with-iroha-binaries}

Энэ хуудас Iroha-ийн программ бүр юу хийдэг, хэрхэн бүтээж ажиллуулахыг тайлбарлана.

Iroha 3 операторын ажлын урсгал үндсэн дөрвөн бинар файлд тулгуурладаг:

- пирийн дэмон ажиллуулах [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad)
- Taira баталгаажуулагчийг эхлүүлэх каноник `iroha3d_taira`
- CLI болон операторын командуудад зориулсан [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli)
- түлхүүр, генезис, дотоод сүлжээ, профайлд зориулсан [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami)

Репозиторт мөн тодорхой ажилд зориулсан хэрэгслүүд бий:

| Программ | Зориулалт |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama багцуудыг](/mn/guide/tutorials/musubi.md) удирдах |
| `koto` | Kotodama гэрээг эмхэтгэх, турших, редакторын хэлний дэмжлэг өгөх |
| `iroha_monitor` | Хэд хэдэн пирийг терминалаас ажиглах |
| `izanami` | Туршилтын пирүүдийн сүлжээнд [эмх замбараагүй нөхцөлийн туршилт](/mn/guide/advanced/chaos-testing.md) явуулах |

## Эх кодоос бүтээх {#build-from-source}

Эх нэгдсэн төслийн (workspace) үндсэн хавтаснаас:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Дараа нь хувилбарын бинар файлууд `target/release/`-д бэлэн болно.

`kagami` ба `iroha3d`-г нэг хуулбараас бүтээнэ үү. `kagami localnet up` хажууд нь байгаа `iroha3d` бинар файлыг ажиллуулж, өөр эх кодоос гарсныг нь хүлээн авахаас татгалзана.

Командуудыг үзэхийн тулд:

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## Репозитороос шууд ажиллуулах {#run-directly-from-the-repository}

Юу ч глобалаар суулгахыг хүсэхгүй бол `cargo run`-ыг ашиглана уу:

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
```

## Docker дүрс {#docker-image}

Эх нэгдсэн төсөл (workspace) `kagami localnet generate` ба `kagami docker`-ээр сонгосон кодтой таарах Docker Compose файлуудыг үүсгэдэг. Дүрсийг Kagami-тай ижил Git хувилбараас бүтээсэн байх ёстой. Дотоод шошготойгоор бүтээнэ үү:

```bash
docker build -t hyperledger/iroha:dev .
```

CLI-г контейнерт ажиллуулна уу:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami-г контейнерт ажиллуулна уу:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Пир эхлүүлэхийн тулд эхлээд дотоод сүлжээ болон Compose файл үүсгэнэ үү:

```bash
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` доторх файлууд хувийн түлхүүр агуулна. Контейнер дотор дэмоныг ажиллуулдаг хэрэглэгчийн ID зангилааны хавтаснуудыг эзэмшдэг байх ёстой. Linux дээр `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` төслийг зөв эзэмшилтэйгээр бэлтгэнэ.

Контейнер хэрэггүй бол `kagami localnet up` дөрвөн баталгаажуулагчтай сүлжээг шууд эхлүүлж, удирдана.

## Аль бинар файлыг ашиглах вэ? {#which-binary-should-i-use}

- Нийтийн Taira баталгаажуулагчийн хувилбараас гадуур пир эхлүүлэх эсвэл ажиллуулах үедээ `iroha3d`-г ашиглана уу.
- `iroha3d_taira --sora`-г зөвхөн Taira-ийн каноник баталгаажуулагчийн байршуулалтад ашиглана уу; энэ нь Taira-ийн гинж, хадгалалт, ажиллах үеийн гарын үсэг зурагчийн профайлыг мөрдүүлдэг. Зөвхөн Unix системд ажиллана.
- Бүртгэлийг лавлах, гүйлгээ илгээх, операторын төгсгөлийн цэгүүдийг шалгах шаардлагатай бол `iroha`-г ашиглана уу.
- Түлхүүр, генезисийн манифест, профайлын багц эсвэл дотоод сүлжээний файлууд хэрэгтэй үед `kagami`-г ашиглана уу.
