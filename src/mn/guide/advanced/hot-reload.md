---
translation_locale: mn
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 5fc2eacb2a5e357149282c74e041563625536421227185dd4668476ce3431ed5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Docker контейнер дахь Iroha-г шууд солих {#hot-reload-iroha-in-a-docker-container}

Шууд солихыг зөвхөн дотоод дебагт ашиглана уу. Дотоод ердийн хөгжүүлэлтэд дүрсийг дахин бүтээх эсвэл Kagami-ийн шинэ багцаас үүсгэсэн Docker Compose стекийг дахин эхлүүлэхийг эрхэмлэнэ үү.

## Пирийн бинар файлыг солих {#replace-the-peer-binary}

Эх нэгдсэн төслөөс (workspace) Linux-ийн дэмоны бинар файлыг бүтээнэ үү. Бүтээх зорилт нь дүрсийн CPU-ийн төрөл болон C сантай таарах ёстой, жишээ нь:

```bash
cargo build --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Түүнийг ажиллаж буй пирийн контейнерт хуулаад, дараа нь тэр контейнерийг дахин эхлүүлнэ үү:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Бүх пир Iroha-ийн ижил хувилбарыг ажиллуулах ёстой. Протокол эсвэл гүйцэтгэлийн бодлого нь өөр пирүүд хоорондоо холбогдохоос татгалзана.

Контейнерийн нэрийг `docker ps`-ээр нягтална уу. Үүсгэсэн стект пирийн контейнеруудыг `./docker-compose.yml` тодорхойлдог.

## Түр зуурын сүлжээнд генезисийг дахин эцэслэн батлах {#recommit-genesis-in-a-disposable-network}

Пир зөвхөн хадгалах сан нь хоосон үед генезисийг эцэслэн батална. Түр зуурын Docker сүлжээний хувьд стекийг зогсоож, хуучин багцыг төлөвтэй нь хамт устгаад, шинэ багц үүсгэж, дахин эхлүүлнэ үү:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Энэ нь хуучин сүлжээний бүртгэлийг устгана. Үзүүлсэнчлэн Compose файлыг багцын хавтасны гадна хадгална уу. `kagami docker` зөвхөн BLS-normal баталгаажуулагчийг дэмждэг бөгөөд энэ нь `localnet generate`-ийн анхдагч сонголт юм.

Төлөвийг нь хадгалах ёстой сүлжээнд генезисийг бүү соль.

## Өөрийн тохиргоог ашиглах {#use-custom-configuration}

Пирийн тохиргоо нь TOML форматтай. Үүсгэсэн багцад пир бүрд нэг файл байна: `peer0.toml`-оос `peer3.toml` хүртэл. Compose файл тэдгээр тус бүрийг хэштэй нь хамт агуулж, пирийн түлхүүр болон төлөвийг `./localnet/nodes/`-оос холбоно.

Тохиргоог өөрчлөхийн тулд `./localnet` доторх пирийн файлыг засаж, `kagami docker`-ийг `--force`-той дахин ажиллуулаад, стекийг дахин эхлүүлнэ үү. Контейнер доторх хуулбарыг бүү зас. Үүсгэсэн файлуудыг хамтад нь хадгална уу: зангилаа гарын үсэгтэй генезистэйгээ таарахгүй тохиргооноос татгалздаг.
