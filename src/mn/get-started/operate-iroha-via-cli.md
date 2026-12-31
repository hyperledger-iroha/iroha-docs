---
translation_locale: mn
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha 3-ыг CLI-аар ажиллуулах {#operate-iroha-3-via-cli}

`iroha` бинар файл нь Iroha 3-ын командын мөрийн клиент юм. Түүгээр бүртгэлийн төлөвийг лавлаж, гүйлгээ илгээж, операторын төгсгөлийн цэгүүдийг шалгана уу.

## 1. Урьдчилсан шаардлага {#_1-prerequisites}

Эхлээд дотоод сүлжээг эхлүүлнэ үү:

- [Iroha 3-ыг эхлүүлэх](./launch-iroha.md)

Доорх жишээнүүд `iroha`-г `PATH`-д байгаа гэж үзэх бөгөөд [Iroha 3-ыг эхлүүлэх](./launch-iroha.md) хуудсанд үүсгэсэн дотоод сүлжээний клиентийн тохиргоог ашиглана:

```bash
./localnet/client.toml
```

## 2. CLI-ын үндсэн тохиргоо {#_2-basic-cli-setup}

Дээд түвшний тусламжийг харуулах:

```bash
iroha --help
```

Бүлэг, команд бүр өөрийн тусламжтай, жишээ нь `iroha ledger asset --help`. CLI дараах дээд түвшний командын бүлгүүдэд хуваагдана:

| Бүлэг | Юунд ашиглах |
| --- | --- |
| `account` | данс, тэдгээрийн метадата, үүрэг, зөвшөөрөл, түүх |
| `ledger` | домэйн, хөрөнгө, NFT, үүрэг, параметр, олон гарын үсэгтэй данс, блок, үйл явдал |
| `tx` | гүйлгээний статус, багц, гүйлгээний туслах хэрэгсэл |
| `explorer` | шүүлтүүр, хуудаслалттай эксплорерын жагсаалтууд |
| `trigger` | триггер бүртгэх, шалгах, ажиллуулах |
| `contract` | гэрээний код, алиас, дуудлага, зөвхөн унших дуудлага, дотоод дебаг |
| `app` | алиас тохируулах, засаглал зэрэг аппликейшний API-ийн туслах хэрэгсэл |
| `dataspace` | өгөгдлийн орон зайн тодорхойлолтыг төлөвлөх, хэрэгжүүлэх, шалгах |
| `ops` | операторын оношилгоо |
| `taira` | Taira туршилтын сүлжээ: оношилгоо, токен түгээгч (faucet), анхны бүртгэл |
| `tools` | хаяг хөрвүүлэх, түлхүүрийн туслах хэрэгсэл, хөгжүүлэгчийн бусад хэрэгсэл |
| `offline`, `soracloud`, `sccp` | офлайн кодлогч ба тайлан, SoraCloud аппликейшний үйлчилгээ, SORA-ийн гинж хоорондын шилжүүлэг ба нотолгоо |

Глобал сонголтуудыг бүлгийн нэрийн өмнө бичнэ:

| Сонголт | Үйлчлэл |
| --- | --- |
| `--config <PATH>` | клиентийн тохиргоог сонгоно |
| `--fee-payer authority` | гарын үсэг зурж буй данс гүйлгээний хураамжийг төлнө; илгээх гүйлгээ бүрд хураамж төлөгчийг тодорхой заах шаардлагатай |
| `--output-format text` эсвэл `json` | гаралтын форматыг сонгоно; анхдагч нь терминалд текст, дамжуулах сувагт (pipe) JSON |
| `--machine` | автоматжуулалтын хатуу горим: JSON гаралттай, тохиргооны нөөц хувилбар ашиглахгүй |

Хураамжийг спонсороор төлүүлэхийн тулд `--fee-payer sponsor`-г спонсорын `--fee-program` ба `--fee-program-revision`-той хамт ашиглана уу.

## 3. Нийтийн Taira туршилтын сүлжээг туршиж үзэх {#_3-try-the-public-taira-testnet}

Дотоод пир ажиллуулах эсвэл гарын үсэг зурагч үүсгэхээс өмнө Taira дээр зөвхөн унших шалгалтыг туршиж болно. Эдгээр команд Torii-ийн нийтийн JSON маршрутуудыг ашигладаг бөгөөд туршилтын сүлжээний XOR зарцуулахгүй.

Taira-ийн статусыг шалгах:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Нэвтрээгүй уншигчид харагдах домэйнуудыг жагсаана:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Хэдэн хөрөнгийн тодорхойлолт, тэдгээрийн одоогийн нийлүүлэлтийг жагсаах:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Одоогийн `iroha` бинар файл байгаа бол Taira-ийн оношилгооны туслах командыг ажиллуулна уу:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml`-г зөвхөн гарын үсэгтэй командуудыг туршихад бэлэн болсон үедээ үүсгэнэ үү. Тохиргооны талаар [SORA Nexus-ийн өгөгдлийн орон зайд холбогдох](/mn/get-started/sora-nexus-dataspaces.md), токен түгээгчийн талаар [Taira дээр туршилтын XOR авах](/mn/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) хэсгийг үзнэ үү. Токен түгээгч дансыг санхүүжүүлэх хүртэл Taira дээр бичих командуудыг бүү ажиллуул.

Үлдэгдэл харагдсаны дараа жижиг гүйлгээ илгээнэ үү:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Бүртгэлийн үндсэн командууд {#_4-basic-ledger-commands}

Бүх домэйныг жагсаах:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Жагсаах командууд нийтлэг сонголттой: `--filter`, `--sort`, `--select`, `--limit`, `--cursor`. Жишээ нь, хөрөнгийн тодорхойлолтуудыг зөвхөн хоёр талбартай харуулах:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Клиент дансны XOR үлдэгдлийг унших:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Энгийн ping гүйлгээ илгээх:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Гүйлгээ илгээдэг команд хураамжийг урьдчилан тооцоолж, гарын үсэг зурж, илгээгээд, гүйлгээ хэрэгжих хүртэл хүлээнэ. Баримтад түүний `hash` байна. Үүгээр гүйлгээг дахин хайж олно уу:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Саяхны блокийг унших эсвэл блокийн үйл явдалд бүртгүүлэх:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` үйл явдал бүрийг Base64-өөр кодолсон Norito хэлбэрээр хэвлэнэ. Үйл явдлыг JSON хэлбэрээр уншихын тулд [үйл явдлын урсгалын маршрут](/mn/cookbook/stream-events.md)-ыг ашиглана уу.

### Домэйн үүсгэх {#create-a-domain}

Домэйн бол түрээсэлдэг нэр тул `ledger domain`-д `register` команд байхгүй. Musubi хэтэвч нэг жилийн түрээсийг урьдчилан тооцоолж, төлөөд, домэйныг таны дансанд бүртгэнэ:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` гарын үсэг зурагчийг Musubi-ийн нууц хэтэвчний санд `local` нэрээр хуулна. `--wallet` байхгүй бол хоёр команд `default` нэртэй хэтэвчийг ашиглана.

`iroha` клиент эхлээд нягталж үзэх JSON зорилгын тодорхойлолтоос мөн адил зүйлийг хийж чадна. Энэ тодорхойлолтыг [SNS бүртгэгчийн API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) хуудсанд тайлбарласан. Төлөвлөгөөг нэг минутын дотор хэрэгжүүлэх эсвэл дахин үүсгэнэ үү:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Зорилгын тодорхойлолт нь өгөгдлийн орон зайн ID, эзэмшигчийн каноник данс, түрээсийн хугацаа, одоогийн урьдчилсан тооцооллын хамгаалалтыг тогтоодог. Хамгаалалтын утгыг өөр сүлжээнээс гараар бүү хуул.

## 5. Операторын командууд {#_5-operator-commands}

Зөвшилцлийн операторын командуудад баталгаажуулагчид хүлээн зөвшөөрдөг түлхүүр шаардлагатай. Түлхүүрийг `client.toml`-д оруулалгүй, зөвхөн эзэмшигч нь уншиж чадах файлыг тодорхой зааж дамжуулна уу. Зам нь үнэмлэхүй байх ёстой. Үүсгэсэн дотоод сүлжээнд ийм түлхүүр байдаг:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Дараалал, боловсруулалтын дамжлага, сонгууль, эгнээний оношилгоо (эдгээр нь албан ёсны эх сурвалж биш):

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Зөвшилцлийн эгнээнүүд болон тус бүр дэх энэ зангилааны төлөв:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Баталгаажуулагчийн буруу үйлдлийн бүртгэгдсэн нотлох баримт:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` зэрэг операторын зарим командад `developer` эсвэл `full` [телеметрийн профайл](/mn/reference/torii-endpoints.md#telemetry-profiles)-тай зангилаа мөн шаардлагатай. Үүсгэсэн дотоод сүлжээ `extended`-г ашигладаг. Гинжин дэх параметрүүдийг операторын түлхүүргүйгээр уншихын тулд:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Дараагийн алхам {#_6-where-to-go-next}

- [Жорын эмхэтгэл](/mn/cookbook/)
- [SDK хичээлүүд](/mn/guide/tutorials/)
- [Torii-ийн төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md)
- [Iroha-ийн бинар файлуудтай ажиллах](/mn/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Командын бүрэн лавлагааг Markdown файлд бичихийн тулд дараахыг ажиллуулна уу:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
