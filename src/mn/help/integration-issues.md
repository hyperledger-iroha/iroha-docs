---
translation_locale: mn
translation_source: /help/integration-issues.md
translation_source_hash: b3ecb5b9ce1023ac098f32f26548c34f1be91a36316dd9680f7f9633f4f3be65
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# Интеграцын асуудлыг шийдвэрлэх {#troubleshooting-integration-issues}

[Миний гүйлгээ гацсан](./overview.md#transaction-stuck) · [Миний үлдэгдэл өөрчлөгдөөгүй](./overview.md#balance-unchanged) · [Taira-аас туршилтын хөрөнгө авч чадсангүй](./overview.md#faucet-failed)

## Клиент холбогдохгүй байх {#client-cannot-connect}

Клиентийн тохиргоо пирийн Torii хаяг руу зааж байгаа эсэхийг шалгана уу:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI-ийн шалгалтад ижил файлыг тодорхой дамжуулна уу:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

Пир Docker эсвэл Kubernetes дотор ажиллаж байвал клиентийн процессоос хүрч болох хост эсвэл үйлчилгээний хаягийг ашиглана уу. Контейнер доторх `127.0.0.1` нь хост компьютер биш.

::: details Хурдан шалгалт · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez`-г зөвхөн процесс хариулж байгаа эсэхийг тогтооход ашиглана уу. Ачаалал хүлээн авах эсэхэд `/readyz`-г ашиглана уу. Энэ нь `Ready`, эсвэл шалтгааныг нэрлэсэн нэг өгүүлбэртэй `503` хариулна.

:::

Нийтийн Taira дээрх туршилтыг төгсгөлийн цэгийг гарын үсэггүй хүсэлтээр шалгахаас эхэлнэ үү:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Эдгээр команд `502`, TLS, DNS эсвэл хугацаа хэтэрсэн алдаагаар бүтэлгүйтвэл дансны түлхүүр, гүйлгээний агуулгыг дибаг хийхээс өмнө сүлжээний холболтыг засах эсвэл нийтийн туршилтын сүлжээний төгсгөлийн цэгийг сэргэхийг хүлээнэ үү.

**Шалгах**

Шалгалтыг аппын хостоос хийнэ үү. URL-ийг засаж, `Ready` хариуг хүлээгээд SDK-ээр дахин уншина уу.

## Гүйлгээ татгалзагдах {#transactions-are-rejected}

Гүйлгээний ихэнх алдаа таних мэдээлэл эсвэл эрхийн зөрүүгээс үүсдэг:

- клиент өөр сүлжээний `chain` эсвэл `network_id` ашиглаж байна, жишээ нь шинэ дотоод сүлжээ үүсгэсний дараа
- данс генезист эсвэл өмнөх гүйлгээгээр бүртгэгдээгүй
- дансанд гүйцэтгэгчийн шаарддаг зөвшөөрлийн токен эсвэл үүрэг байхгүй
- данс гүйлгээний хураамжийг төлж чадахгүй байна
- домэйны ID-д `domain.dataspace` гэх мэт өгөгдлийн орон зайн тодотгол дутуу

[Гүйлгээ татгалзагдах](./overview.md#transaction-rejected)

## Лавлах хүсэлт хоосон үр дүн буцаах {#queries-return-empty-results}

Лавлах хүсэлтийн хоосон үр дүн нь хүсэлт амжилтгүй болсныг үргэлж илтгэхгүй. Дараахыг шалгана уу:

- объектыг үүсгэх ёстой гүйлгээ эцэслэн батлагдсан эсэх
- лавласан домэйн, хөрөнгийн тодорхойлолт эсвэл дансны ID каноник эсэх
- хуудаслалт эсвэл шүүлтүүр хүлээж буй мөрийг хасаагүй эсэх
- клиент өөр дотоод сүлжээнд биш, зорьсон сүлжээндээ холбогдсон эсэх

Домэйныг шалгахдаа хамгийн өргөн хүрээтэй лавлах хүсэлтээс эхэлнэ үү:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

[Миний үлдэгдэл өөрчлөгдөөгүй](./overview.md#balance-unchanged)

## Үйл явдал эсвэл блокийн урсгал эрт зогсох {#event-or-block-streams-stop-early}

Блок, үйл явдлын урсгалын жишээ Torii-ийн урсгалын төгсгөлийн цэгүүдээс хамаардаг. Пир ажиллаж байгаа эсэхийг шалгаад, хугацааны хязгаартай туршина уу:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

Үйл явдал ирсээр байсан ч `--timeout` тэр хугацааны дараа бүртгүүлэлтийг бүхэлд нь дуусгана. `ledger blocks`-д `CanReadAllLedgerData` зөвшөөрөлтэй данс хэрэгтэй. Үүсгэсэн дотоод сүлжээний клиентэд энэ зөвшөөрөл бий.

[Үйл явдал эсвэл блокийн урсгал эрт зогсох](./overview.md#event-stream)

HTTP интеграцад төгсгөлийн цэгийн замаа одоогийн [Torii төгсгөлийн цэгийн лавлагаатай](/mn/reference/torii-endpoints.md) харьцуулна уу.
