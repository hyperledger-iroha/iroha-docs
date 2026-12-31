---
translation_locale: mn
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha 3 суулгах {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Энэ хуудсанд Iroha 3-ын хэрэгслийн багц болон бинар файлуудыг үндсэн `hyperledger-iroha/iroha` нэгдсэн төслөөс (workspace) суулгах одоогийн дарааллыг тайлбарлана.

Хост дээр шууд суулгах бол доорх Rust зааврыг дагана. Docker ашиглан дөрвөн баталгаажуулагч ажиллуулах бол [Iroha 3-ыг эхлүүлэх](/mn/get-started/launch-iroha.md#docker-kit) заавраас эхэлнэ.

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
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Дутуу байгаа зүйлсийг суулгах командынх нь хамт жагсаахын тулд эх кодын хуулбар дотор `make doctor` ажиллуулна уу.

### Nix хөгжүүлэлтийн нэмэлт орчин {#optional-nix-development-shell}

Nix ашигладаг бол кодын сангийн үндсэн хавтсаас орчныг нээнэ үү. Fenix нь Rust-ийн тогтвортой хувилбарыг өгдөг бөгөөд энэ нь `rust-toolchain.toml` дотор заасан хувилбараас ялгаатай байж болно. Энэ тушаал `flake.lock` файлыг өөрчлөхгүй тул хувилбар нь тогтоогдоогүй хамаарлууд ажиллуулах бүрд өөрчлөгдөж болно.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Хэрэгсэл нэмэхийн тулд [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) дотроос `devShells.default` хэсгийг олоорой. `nativeBuildInputs` жагсаалтад `pkg-config` мөрийн дараа тусдаа мөрөнд `jq` гэж бичнэ үү. `exit` тушаалыг ажиллуулаад орчныг дахин нээж, `jq --version` тушаалаар хувилбарыг шалгана уу.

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
iroha3d_taira --help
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
