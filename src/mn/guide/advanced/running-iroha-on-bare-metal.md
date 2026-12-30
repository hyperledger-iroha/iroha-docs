---
translation_locale: mn
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha-г физик серверт ажиллуулах {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Пирүүдийг Docker Compose-оор биш, хост дээр шууд ажиллуулах бол энэ дарааллыг хэрэглэнэ үү. Kagami хоорондоо таарсан генезис, пирийн тохиргоо, клиентийн тохиргоо, эхлүүлэх/зогсоох скриптүүдийг бичнэ.

## 1. Бинар файлуудыг бүтээх {#_1-build-the-binaries}

Iroha-ийн эх нэгдсэн төслөөс (workspace):

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Үүний үр дүнд дараах файлууд гарна:

- `target/release/iroha3d`: пирийн дэмон
- `target/release/iroha`: CLI
- `target/release/kagami` түлхүүр, генезис, дотоод сүлжээ, сүлжээ үүсгэхэд

## 2. Дотоод сүлжээ үүсгэх {#_2-generate-a-local-network}

Дөрвөн пиртэй Iroha 3 дотоод сүлжээ үүсгэх:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Гаралтын хавтас шинэ эсвэл хоосон байх ёстой. Дараа нь түүнд үүсгэсэн `genesis.json`, `genesis.signed.nrt`, пир бүрийн нэг `peerN.toml` файл, `client.toml`, туслах скриптүүд, мөн тухайн багцад яг тохирох командуудтай үүсгэсэн `README.md` байна. Пир бүрийн түлхүүр ба төлөв `nodes/peerN/`-д байрлана.

`0` дугаартай пир Torii-г 8080 порт дээр, P2P-г 1337 порт дээр ажиллуулна. Дараагийн пир бүр дараагийн портыг ашиглана. Тэдгээрийг `--base-api-port` ба `--base-p2p-port`-оор өөрчилнө үү.

::: tip

`kagami localnet up` нь Kagami-ийн удирддаг, дөрвөн баталгаажуулагчтай сүлжээг үүсгэж эхлүүлнэ. Энэ нь ажиллуулалт хооронд бүртгэлийг хадгална. Сүлжээг удирдахдаа `kagami localnet status`, `logs`, `down`-ыг, ашиглалтаас гаргахдаа `kagami localnet reset <NAME>`-ийг ашиглана уу.

:::

## 3. Пирүүдийг эхлүүлэх {#_3-start-peers}

Үүсгэсэн түр зуурын дотоод сүлжээнд үүсгэсэн скриптийг ашиглана уу:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Скриптийн эхлүүлэх `iroha3d` программыг сонгохын тулд `IROHAD_BIN`-ийг тохируулна уу. Пир бүр логоо `peerN.log`-д бичнэ.

Пир бүрийг systemd зэрэг процесс удирдагчид холбох шаардлагатай бол тус бүрийг `iroha3d --config <file>`-ээр эхлүүлнэ үү. Пир бүрийн тохиргооны файл, хувийн түлхүүр, хадгалалтын хавтас, портыг тусад нь байлгана уу.

## 4. Сүлжээг ажиллуулах {#_4-operate-the-network}

Үүсгэсэн клиентийн тохиргоог ашиглана уу:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Үүсгэсэн дотоод сүлжээг зогсоох:

```bash
bash ./localnet/stop.sh
```

## 5. Пирүүдийг тусдаа хост дээр ажиллуулах {#_5-run-peers-on-separate-hosts}

Дотоод сүлжээ бүх түлхүүрийг нэг машин дээр хадгалдаг тул түүнийг зөвхөн хөгжүүлэлтэд ашиглана уу. Тусдаа хостуудын хувьд хост бүр дээр `kagami node init`-ийг, харин `kagami network create`-ийг нэг удаа ажиллуулна уу. Ямар ч хувийн түлхүүр хостоосоо гарахгүй. [Анхны баталгаажуулагчдыг үүсгэх](/mn/guide/configure/peer-management.md#create-the-first-validators) хэсгийг дагана уу.

Шинэ сүлжээг анх удаа эхлүүлэхэд нэг нэмэлт туг шаардлагатай:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Энэ тугийг systemd нэгжид бүү оруул. Дараагийн бүх эхлүүлэлт зөвхөн дараахыг ашиглана:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Бодит ашиглалтын тэмдэглэл {#_6-production-notes}

- Бодит ашиглалтад шинэ хувийн түлхүүр үүсгэж, репозитороос гадуур хадгална уу.
- Бүх пирд ижил `network.toml` болон гарын үсэгтэй генезисийн файлыг өгнө үү. Ингэснээр тэд баталгаажуулагчид болон тэдний эзэмшлийн нотолгооны талаар санал нэг байна.
- Файл өөрчлөгдсөн бол эхлүүлэх бүрийн өмнө `iroha3d --config <file> --check-config`-ийг ажиллуулна уу.
- Зөвшилцлийн аюулгүй байдлын бичлэгийг (төлөвийн хавтас дахь `kura-sumeragi-records`) нөөц хуулбараас хасна уу. Сэргээсэн хуучин бичлэг баталгаажуулагчийг хоёр удаа санал өгөхөд хүргэж болзошгүй.
- Пирд бусад машинаас хүрэх ёсгүй үед л сонсогч хаягийг зөвхөн тухайн хостын дотоод интерфейстэй холбоно уу.
- Torii-г гадагш нээх, basic auth, TLS, хүсэлтийн давтамжийн хязгаарт урвуу прокси эсвэл галт хана ашиглана уу.
- Генезис эсвэл баталгаажуулагчийн жагсаалтыг нэг пир дээр бүү зас. Тэдгээр нь сүлжээний бүх хугацаанд тогтмол байна.

Контейнертэй дотоод хөгжүүлэлтэд [Iroha 3-ыг эхлүүлэх](../../get-started/launch-iroha.md) хуудасны Docker Compose ажлын урсгалыг ашиглана уу.
