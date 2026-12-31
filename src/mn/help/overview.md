---
translation_locale: mn
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# Асуудал шийдвэрлэх {#troubleshooting}

Нэг сүлжээний URL болон клиентийн тохиргоог хамтад нь ашиглана уу. `<…>` доторх утгыг солино уу.

[Миний төлбөр ирсэн үү?](/mn/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3-ыг эхлүүлэх](/mn/get-started/launch-iroha.md) · [Ажиллагааны журам](/mn/guide/best-practices/operations.md#runbooks) · [Дэмжлэг авах](./index.md#community)

<DiagnosticGuide />

## Миний гүйлгээ гацсан {#transaction-stuck}

Хэш буцаасны дараа илгээлтийн хүлээх хугацаа хэтэрвэл өөр гүйлгээ бүтээхээс өмнө тэр хэшийг лавлана уу. Сохроор дахин илгээвэл шинээр урьдчилан тооцоолж, гарын үсэг зурсан шинэ агуулга үүснэ.

::: details Хурдан шалгалт · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Сүүлийн команд гүйлгээ `Applied` төгсгөлийн төлөвт хүрсний дараа л амжилттай болно. Хэшийг туршилтын нотлох баримтад хадгална уу; хувийн түлхүүр эсвэл клиентийн бүтэн тохиргоог хэзээ ч хамт бүү хадгал.

:::

HTTP `202` эсвэл дараалалд орсон статус зөвхөн хүлээн авалтыг нотолно. Applied, Rejected, Expired болох эсвэл тогтоосон хүлээх хугацаа дуусах хүртэл төрөлжүүлсэн статусыг үргэлжлүүлэн асууна уу.

[Гүйлгээ илгээж, шалгах](/mn/cookbook/submit-and-verify-transactions.md#verify)

## Гүйлгээ татгалзагдах {#transaction-rejected}

`Rejected` нь гүйцэтгэл амжилтгүй болсныг илэрхийлнэ. Заавар, зөвшөөрөл, шимтгэл төлөх арга эсвэл зааврын хамаарах төлөвийг өөрчлөхөөсөө өмнө татгалзсан шалтгааныг уншина уу.

::: details Хурдан шалгалт · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Хураамжийн урьдчилсан тооцооллоос гарын үсэг зурахаас өмнө татгалзаж болно. `--fee-payer authority`, эрх бүхий дансны XOR үлдэгдэл, сүлжээний ID-г шалгана уу.

:::

**Шалгах**

Заасан шалтгааныг арилгана уу. Шинээр оролдох зөвшөөрөлтэй бол шинэ хэшээр `Applied` төлөвийг шалгана уу.

[Гүйлгээ татгалзагдах](./integration-issues.md#transactions-are-rejected)

## Миний үлдэгдэл өөрчлөгдөөгүй {#balance-unchanged}

Сүлжээ, хүлээн авагч, хөрөнгийг шалгана уу. `Applied` болсны дараа үлдэгдлийг хүлээгдэж буй дүнтэй харьцуулна уу. Энэ жишээнд XOR үлдэгдлийг уншина.

::: details Хурдан шалгалт · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied болсны дараахан эксплорер `404` өгөх нь холбогдсон зангилаа нэг блокоор хоцорсныг илтгэж болно. Уншилтыг дахин оролдоно уу; гүйлгээг дахин бүү илгээ.

[Лавлах хүсэлт хоосон үр дүн буцаах](./integration-issues.md#queries-return-empty-results)

## SDK холбогдохгүй байна {#sdk-connection}

Шалгалтыг аппын хостоос хийнэ үү. URL-ийг засаж, `Ready` хариуг хүлээгээд SDK-ээр дахин уншина уу.

::: details Хурдан шалгалт · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez`-г зөвхөн процесс хариулж байгаа эсэхийг тогтооход ашиглана уу. Ачаалал хүлээн авах эсэхэд `/readyz`-г ашиглана уу. Энэ нь `Ready`, эсвэл шалтгааныг заадаггүй `service_unavailable` алдаатай `503` хариулна. `503` авбал `/status` болон пирийн логийг шалгана уу.

:::

Пир Docker эсвэл Kubernetes дотор ажиллаж байвал клиентийн процессоос хүрч болох хост эсвэл үйлчилгээний хаягийг ашиглана уу. Контейнер доторх `127.0.0.1` нь хост компьютер биш.

[Клиент холбогдохгүй байх](./integration-issues.md#client-cannot-connect)

## Taira-аас туршилтын хөрөнгө авч чадсангүй {#faucet-failed}

Токен түгээгчийн `account_faucet_disabled` кодтой `503` нь энэ байршуулалтад токен түгээгч байхгүйг илтгэнэ. `502` эсвэл хугацаа хэтэрсэн тохиолдолд үйлчилгээ сэргэхийг хүлээнэ үү. `submit` тасалдсан бол өөр нэхэмжлэл бэлтгэхээс өмнө одоо байгаа нэхэмжлэлээ `taira account faucet resume --journal ./taira-faucet-journal`-ээр үргэлжлүүлнэ үү.

::: details Хурдан шалгалт · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

Бодлогод гаргагч, хөрөнгө болон дүнг заасан байна. `prepare` болон `submit` командыг ажиллуулсны дараа хүсэлтээр авсан дүн үлдэгдэлд туссан эсэхийг шалгана уу.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Туршилтын XOR нэхэмжлэх](/mn/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Үйл явдал эсвэл блокийн урсгал эрт зогсох {#event-stream}

`stream_error` үйл явдал нь сервер хоцрогдол эсвэл урсгалыг төгсгөх өөр нөхцөл илрүүлснийг заана. Torii тэр үйл явдлыг нэг удаа илгээж, урсгалыг хаадаг.

::: details Хурдан шалгалт · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Алдааны хариунд JSON-г нөөц хувилбар болгож, үйл явдлын урсгал хүснэ үү. curl-ийн буферлэлтийг унтраана уу. Команд 15 секундийн дараа дуусна; чимээгүй үед зөвхөн холболт амьд буйг илтгэх тайлбар мөр ирэх нь хэвийн.

:::

`Last-Event-ID` бүү илгээ. Torii-ийн SSE төгсгөлийн цэг нь бүх бүртгүүлэгчид зэрэг түгээдэг шууд урсгал болохоос өнгөрсөн үйл явдлыг дахин илгээдэг лог биш бөгөөд дахин илгээх хүсэлтээс татгалздаг.

Шинэ урсгал нээж, завсрыг нөхөхийн тулд бүртгэлийн одоогийн төлөвийг асууна уу. Дараагийн үйл явдлыг тухайн объектыг шууд уншсан үр дүнтэй харьцуулна уу.

[Үйл явдлыг урсгалаар авах](/mn/cookbook/stream-events.md#verify)

## Миний зангилаа блок үүсгэхгүй байна {#no-blocks}

`blocks` нь бүртгэлийн өндөр, `peers` нь холбогдсон пирийн тоо, `queue_size` нь хүлээж буй гүйлгээний тоо юм. Баталгаажуулагчид хоосон блок үүсгэдэггүй тул ачаалалгүй сүлжээнд өндөр өөрчлөгдөхгүй байх нь хэвийн.

::: details Хурдан шалгалт · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Дараалалд ажил байгаа ч бүх зангилаанд өндөр өөрчлөгдөхгүй бол ирцийг шалгаж холболтыг сэргээнэ үү. Блок дахин баталгаажихгүй бол жижүүрийн багт мэдэгдэнэ үү.

[Зогссон зөвшилцөл](/mn/guide/best-practices/operations.md#stalled-consensus) · [Дарааллын дүүрэлт](/mn/guide/best-practices/operations.md#queue-saturation) · [Шинэ сүлжээ блок үүсгэхгүй байх](./deployment-issues.md#new-network-creates-no-blocks)

## Түлхүүрүүдийг шалгах {#check-the-keys}

`iroha3d --config <file> --check-config` нь `public_key`-тэй таарахгүй хувийн түлхүүрийг мэдээлнэ.

::: details Хурдан шалгалт · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Эцсийн байдлаар тодорхойлогдсон тохиргоо болон байгаа генезис материалыг шалгаад, сүлжээний сокет нээлгүй гарна. Тохиргоо, генезис хоёр хүчинтэй бол дэмон `Ready`, тохиргоо хүчинтэй ч генезис блок дотоодод байхгүй бол `Pending` гэж хэвлэнэ. Жинхэнэ эхлүүлэлтийн нэгэн адил SoraNet тээвэрлэлтийн эсвэл урсгал дамжуулалтын таних түлхүүр байхгүй бол эхлээд түүнийг үүсгэнэ.

:::

- [`public_key`](/mn/reference/peer-config/params.md#param-public-key) болон зангилааны `secrets/validator.key` дахь түлхүүр
- [`trusted_peers`](/mn/reference/peer-config/params.md#param-trusted-peers)
- баталгаажуулагч бүрийн эзэмшлийн нотолгоог агуулсан байх ёстой [`trusted_peers_pop`](/mn/reference/peer-config/params.md#param-trusted-peers-pop)

[Тохиргооны асуудлыг шийдвэрлэх](./configuration-issues.md)
