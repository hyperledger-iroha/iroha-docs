---
translation_locale: mn
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha 3 суулгах {#install-iroha-3}

Энэ хуудсанд Iroha 3-ын хэрэгслийн багц болон бинар файлуудыг үндсэн `hyperledger-iroha/iroha` нэгдсэн төслөөс (workspace) суулгах одоогийн дарааллыг тайлбарлана.

## 1. Урьдчилсан шаардлага {#_1-prerequisites}

Эхлээд дараах зүйлсийг суулгана уу:

- [rustup](https://www.rust-lang.org/tools/install); энэ нь `rust-toolchain.toml`-д бэхэлсэн хэрэгслийн багцыг (`1.99.1`) автоматаар суулгана
- `git`
- нэмэлтээр, контейнержсэн дотоод сүлжээнд зориулж Linux дээр Compose v2-той Docker
- нэмэлтээр, хувь нэмэр оруулагчийн шалгалтад зориулж Python 3.11 буюу түүнээс шинэ хувилбар болон [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. Нэгдсэн төслийг (workspace) хуулбарлах {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Дутуу байгаа зүйлсийг суулгах командынх нь хамт жагсаахын тулд эх кодын хуулбар дотор `make doctor` ажиллуулна уу.

## 3. Нэгдсэн төслийг (workspace) бүтээх {#_3-build-the-workspace}

Дэмон, командын мөрийн клиент, сүлжээний хэрэгслийг хамтад нь бүтээж, `PATH`-даа нэмнэ үү:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` хажууд нь байгаа `iroha3d`-г эхлүүлж, шалгадаг тул хоёуланг нь нэг эх кодын хуулбараас бүтээнэ үү.

Гэрээний багцад зориулж Kotodama хэрэгслүүдийг мөн бүтээнэ үү:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Оновчилсон бинар файл авахын тулд `--release` нэмж, `target/release`-г ашиглана уу:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Үүссэн бинар файлууд `target/debug/` эсвэл `target/release/`-д бичигдэнэ.

`cargo build --workspace` бүх крейтийг эмхэтгэх бөгөөд 20 орчим минут зарцуулна. Энэ нь зөвхөн Iroha-г өөрийг нь хөгжүүлэхэд хэрэгтэй.

## 4. Суулгасан хэрэгслүүдийг шалгах {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

Ихэвчлэн ашиглах бинар файлууд:

| Бинар файл | Юунд ашиглах |
| --- | --- |
| `iroha3d` | пир ажиллуулах |
| `iroha3d_taira` | тогтмол сүлжээний бүтэцтэй Taira баталгаажуулагч ажиллуулах |
| `iroha` | бүртгэлийг унших, гүйлгээ илгээх, операторын төгсгөлийн цэгүүдийг лавлах |
| `kagami` | дотоод сүлжээ эхлүүлэх, гэрээ байршуулах, түлхүүр болон генезис үүсгэх |
| `musubi` | Kotodama гэрээний багцыг бүтээх, турших, байршуулах, дуудах |
| `koto` | бие даасан Kotodama эх файлыг шалгах, эмхэтгэх, турших, форматлах |

## 5. Дотоод сүлжээ ба Docker ашиглах нэмэлт арга {#_5-optional-localnet-and-docker-path}

Kagami нь татаж авсан эх кодтой таарах дотоод сүлжээ үүсгэнэ:

- `kagami localnet up` дөрвөн баталгаажуулагчтай сүлжээг эхлүүлж, удирдана
- `kagami localnet generate` пирийн тохиргоо, гарын үсэгтэй генезис, клиентийн тохиргоо, эхлүүлэх ба зогсоох скриптүүдийг сонгосон хавтсанд бичнэ
- `kagami docker` үүсгэсэн хавтаст зориулж Docker Compose файл бичнэ

Цааш [Iroha 3-ыг эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үргэлжлүүлнэ үү.
