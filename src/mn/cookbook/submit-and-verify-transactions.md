---
translation_locale: mn
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Гүйлгээ илгээж, шалгах {#submit-and-verify-transactions}

## Үр дүн {#outcome}

Taira гүйлгээг урьдчилан шалгаж, хураамжийн яг урьдчилсан тооцооллыг хүлээн зөвшөөрч, гарын үсэг зурж илгээгээд, Applied эцэслэлтийг хүлээж, эцэслэн баталсан гүйлгээг хэшээр нь шалгана уу.

<FlowScene name="feeQuote">

1. Клиент гарын үсэггүй гүйлгээг Torii руу илгээж, хураамжийн урьдчилсан тооцоолол хүснэ.
2. Torii яг хураамжийг буцаана.
3. Клиент урьдчилсан тооцооллыг гүйлгээнд нэмж, гарын үсэг зурна.
4. Клиент гарын үсэгтэй гүйлгээг нэг удаа илгээнэ.
5. Баталгаажуулагчид түүнийг блокт эцэслэн батална.
6. Клиент статус `Applied` болтол статусыг асууна.

</FlowScene>

## Урьдчилсан шаардлага {#prerequisites}

- [Taira-д холбогдох](./connect-to-taira.md) хуудсаар гаргасан, санхүүжүүлсэн `taira.client.toml` ба `TAIRA_ACCOUNT_ID`.
- Одоогийн `iroha` CLI ба `jq`.
- Түр зуурын Taira гарын үсэг зурагч. Түүний түлхүүр болон эдгээр бичих командыг Minamoto дээр бүү ашигла.

## Алхмууд {#steps}

### 1. Төгсгөлийн цэг, эрх бүхий данс, хураамжийн үлдэгдлийг урьдчилан шалгах {#_1-preflight-the-endpoint-authority-and-fee-balance}

Эхлээд дарааллын агшны хуулбарыг уншиж, дараа нь эрх бүхий дансны хураамжийн үлдэгдэл харагдаж байгааг нотолно уу.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Данс эсвэл хураамжийн үлдэгдэл байхгүй бол зогсоно уу. Эрх бүхий данс нь төлж чадахгүй бол хүчинтэй заавар ч хураамжийн хүлээн авалтыг давж чадахгүй.

### 2. Хураамжийг тооцоолж, гарын үсэг зурж, нэг удаа илгээх {#_2-quote-sign-and-submit-once}

CLI хураамжийн урьдчилсан тооцоололд зориулж яг тэр гарын үсэггүй агуулгыг илгээж, хүлээн зөвшөөрсөн төлбөрийн зорилгын тодорхойлолтыг гүйлгээнд холбож, гарын үсэг зурж, илгээнэ. JSON горим гүйлгээний хэш, гарын үсэгтэй гүйлгээ, хүлээн зөвшөөрсөн урьдчилсан тооцооллыг хамтад нь буцаана.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Энэ жорд `--no-wait` бүү ашигла. Команд амжилтын баримт бичихээс өмнө баталгаажуулалтыг хүлээдэг.

### 3. Боловсруулалтын эцсийн төлөвийг хүлээх {#_3-wait-for-terminal-pipeline-state}

Амжилтыг HTTP хүлээн авалт эсвэл дараалалд орсноор дүгнэхийн оронд төрөлжүүлсэн статусын туслах функцийг ашиглана уу. `--wait`-тэй бол команд бүх сүлжээнээс асууж, гүйлгээ Applied болсон үед л амжилттай болно.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` ба `Expired` нь төгсгөлийн бүтэлгүйтэл болохоос дахин оролдож болох амжилтын төлөв биш. Гүйлгээг өөрчлөх эсвэл дахин бүтээхээс өмнө шалтгааныг нь бичиж тэмдэглэнэ үү.

### 4. Хадгалагдсан гүйлгээг унших {#_4-read-the-stored-transaction}

Дамжлагын статус боловсруулалт дууссан эсэхэд хариулна. Харин гүйлгээг лавлах нь хүлээн авсан гүйлгээ ижил хэшээр хадгалагдсаныг шалгана.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

Эксплорер бол мөн тэр гүйлгээг зөвхөн унших хоёр дахь харагдац юм. Энэ нь хэшийг том үсгээр, хяналтын нийлбэртэй `hash:<HEX>#<CHECKSUM>` хэлбэрээр бичнэ.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Өөрийн зааврыг илгээхийн тулд тэдгээрийн JSON массивыг `tx stdin` руу дамжуулна уу. `--emit-instructions` нэмбэл CLI-ийн бичих аливаа команд зааврыг илгээхийн оронд хэвлэх ба `--stdin-instructions` нь дамжуулсан зааврыг командын өөрийн зааврын өмнө байрлуулна. Энэ нь хоёр зааврыг нэг атомар гүйлгээнд илгээнэ:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Төлөв өөрчилдөг зааврын хувьд өөрчилсөн объектыг лавлаж дуусгана уу. [Метадата](./metadata.md), [Орлуулагдах хөрөнгө](./fungible-assets.md), [NFT](./nfts.md) жорууд ийм дараах төлөвийн уншилтыг агуулна.

## Шалгах {#verify}

Гурван бичлэг бүгд ижил хэш дээр тохирч байгаа болон эксплорер `Rejected` биш `Committed` гэж мэдээлж байгааг шалга:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Илгээлтийн баримт болон эцсийн статусыг туршилтын нотлох баримт болгон хадгална уу. Тэдгээр нь гарын үсэг зурах түлхүүрийг биш, гүйлгээний нийтэд ил материалыг агуулна.

## Асуудал шийдвэрлэх {#troubleshooting}

- HTTP `202` эсвэл дараалалд орсон статус зөвхөн хүлээн авалтыг нотолно. Applied, Rejected, Expired болох эсвэл тогтоосон хүлээх хугацаа дуусах хүртэл төрөлжүүлсэн статусыг үргэлжлүүлэн асууна уу.
- Хэш буцаасны дараа илгээлтийн хүлээх хугацаа хэтэрвэл өөр гүйлгээ бүтээхээс өмнө тэр хэшийг лавлана уу. Сохроор дахин илгээвэл шинээр урьдчилан тооцоолж, гарын үсэг зурсан шинэ агуулга үүснэ.
- Хоёр удаа илгээж болохгүй төлбөрт `tx prepare --journal <DIR> < instructions.json`-оор гарын үсэг зурж, дараа нь `tx submit --journal <DIR>`-оор илгээнэ үү. Тасалдлын дараа `tx resume` мөн тэр гарын үсэгтэй гүйлгээг үргэлжлүүлэн хянах бөгөөд шинийг хэзээ ч илгээхгүй.
- Хураамжийн урьдчилсан тооцооллоос гарын үсэг зурахаас өмнө татгалзаж болно. `--fee-payer authority`, эрх бүхий дансны XOR үлдэгдэл, сүлжээний ID-г шалгана уу.
- `Rejected` нь ихэвчлэн зааврын шалгалт, зөвшөөрөл, хураамж эсвэл хуучирсан төлөвийг илтгэнэ. Энэ нь амжилтгүй гүйцэтгэлийн эцэслэн баталсан нотлох баримт тул дамжуулалтын алдаа гэж үзэж дахин оролдох ёсгүй.
- Applied болсны дараахан эксплорер `404` өгөх нь холбогдсон зангилаа нэг блокоор хоцорсныг илтгэж болно. Уншилтыг дахин оролдоно уу; гүйлгээг дахин бүү илгээ.
- Өндөр эрхтэй заавар үүсгэсэн дотоод сүлжээнд ажилладаг боловч Taira татгалзвал яг тохирох Taira зөвшөөрөл эсвэл засаглалаар оноосон нэрийн орон зайг авна уу. Дотоод үр дүн нийтийн сүлжээний эрх олгохгүй.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь гүйлгээ илгээх ба хураамжийн урьдчилсан тооцооллын хэрэгжүүлэлт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Бэхэлсэн коммит дахь гүйлгээ баталгаажуулах хэрэгжүүлэлт ба тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Гүйлгээ](/mn/blockchain/transactions.md)
- [CLI гарын авлага](/mn/get-started/operate-iroha-via-cli.md)
- [Torii-ийн төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md)
