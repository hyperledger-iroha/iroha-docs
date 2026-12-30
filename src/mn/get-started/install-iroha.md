---
translation_locale: mn
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Суурилуулна уу Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Энэ хуудас нь `hyperledger-iroha/iroha` ажлын орчныг ашиглан Iroha 3 хэрэгслийн багц ба бинаруудыг одоогийн суулгах ажлын урсгалыг хамардаг.

Хост дээр шууд суулгах бол доорх Rust зааврыг дагана. Docker ашиглан дөрвөн баталгаажуулагч ажиллуулах бол [Iroha 3-ыг эхлүүлэх](/mn/get-started/launch-iroha.md) заавраас эхэлнэ.

## 1. Урьдач нөхцөл {#_1-prerequisites}

Эдгээрийг эхлээд суулгана уу:

- [rustup](https://www.rust-lang.org/tools/install), тэгэхээр холбоотой `rust-toolchain.toml` хэрэгслийн сүлжээ (`1.99.1`) автоматаар суурилагдсан байна
- `git`
- сонголтоор, орон нутгийн олон түншийн хурдан эхлүүлэхэд Docker болон Docker Compose

## 2. Ажлын орчныг хуулбарлах {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### Nix хөгжүүлэлтийн нэмэлт орчин {#optional-nix-development-shell}

Nix ашигладаг бол кодын сангийн үндсэн хавтсаас орчныг нээнэ үү. Fenix нь Rust-ийн тогтвортой хувилбарыг өгдөг бөгөөд энэ нь `rust-toolchain.toml` дотор заасан хувилбараас ялгаатай байж болно. Энэ тушаал `flake.lock` файлыг өөрчлөхгүй тул хувилбар нь тогтоогдоогүй хамаарлууд ажиллуулах бүрд өөрчлөгдөж болно.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Хэрэгсэл нэмэхийн тулд [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) дотроос `devShells.default` хэсгийг олоорой. `nativeBuildInputs` жагсаалтад `pkg-config` мөрийн дараа тусдаа мөрөнд `jq` гэж бичнэ үү. `exit` тушаалыг ажиллуулаад орчныг дахин нээж, `jq --version` тушаалаар хувилбарыг шалгана уу.

## 3. Ажлын орчныг байгуулах {#_3-build-the-workspace}

Бүх зүйлийг барь

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Жижиг оператор төвтэй хувилбарын хувьд зөвхөн гол бинаруудыг эвлүүлнэ үү:

[Эх сурвалжаас барих](/mn/reference/binaries.md#build-from-source)

Үр дүнд гарсан хоёртын файлууд `target/debug/` эсвэл `target/release/` дээр бичигдэнэ.

## 4. Суулгасан хэрэгслүүдийг баталгаажуулна уу {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Та ерөнхийдөө ашиглах дөрвөн хоёртын файл нь:

- `iroha3d` стандарт сүлжээний хамтрагч дэвлийн хувьд
- `iroha3d_taira` ганц протокол-стандарт Taira баталгаажуулагч эхлүүлэгчийн хувьд
- Torii болон операторын төгсгөлийн цэгт CLI-ээр хандахад `iroha`
- `kagami` түлхүүрүүд, блокчэйн үүсгэл техникийн нотолгоо, болон локалнет профайлд зориулсан

## 5. Сонголтоор Localnet ба Docker Зам {#_5-optional-localnet-and-docker-path}

Одоогийн эх сурвалжаар дэмжигдсэн локалнет урсгалыг Kagami үүсгэж байна. Энэ нь сүлжээний түншийн тохиргоонууд, блокчейн генерацын бүтээлүүд, клиент тохиргоо, туслах скриптүүд, болон шалгасан кодтой таарах үүрэгтэй Compose файлыг бичдэг:

- Kagami өөрөө эхлүүлж, хянадаг удирдлагатай дотоод сүлжээнд `kagami localnet up`
- дотоод зангилааг шууд ажиллуулах скриптүүдэд `kagami localnet generate`
- `kagami docker` нь Docker Compose -аас localnet директороос үүсгээгдсэн

[Эхлүүлэх Iroha 3](/mn/get-started/launch-iroha.md) хэсгийг үргэлжлүүлнэ үү.
