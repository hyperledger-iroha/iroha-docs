---
translation_locale: mn
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Интеграцын асуудлыг шийдвэрлэх {#troubleshooting-integration-issues}

Энэ хэсэг Iroha 3-тай интеграц хийх үеийн асуудлыг шийдвэрлэх зөвлөмжийг агуулна. Танд тулгарсан асуудлыг энд тайлбарлаагүй бол [Telegram](https://t.me/hyperledgeriroha)-аар бидэнтэй холбогдоно уу.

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

Нийтийн Taira дээрх туршилтыг төгсгөлийн цэгийг гарын үсэггүй хүсэлтээр шалгахаас эхэлнэ үү:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Эдгээр команд `502`, TLS, DNS эсвэл хугацаа хэтэрсэн алдаагаар бүтэлгүйтвэл дансны түлхүүр, гүйлгээний агуулгыг дибаг хийхээс өмнө сүлжээний холболтыг засах эсвэл нийтийн туршилтын сүлжээний төгсгөлийн цэгийг сэргэхийг хүлээнэ үү.

## Гүйлгээ татгалзагдах {#transactions-are-rejected}

Гүйлгээний ихэнх алдаа таних мэдээлэл эсвэл эрхийн зөрүүгээс үүсдэг:

- клиент өөр сүлжээний `chain` эсвэл `network_id` ашиглаж байна, жишээ нь шинэ дотоод сүлжээ үүсгэсний дараа
- данс генезист эсвэл өмнөх гүйлгээгээр бүртгэгдээгүй
- дансанд гүйцэтгэгчийн шаарддаг зөвшөөрлийн токен эсвэл үүрэг байхгүй
- данс гүйлгээний хураамжийг төлж чадахгүй байна
- домэйны ID-д `domain.dataspace` гэх мэт өгөгдлийн орон зайн тодотгол дутуу

Туршилтын гүйлгээ илгээнэ үү. Гүйлгээ илгээдэг CLI команд бүрд `--fee-payer` хэрэгтэй. Дибаг хийх үед алдааг уншихад хялбар болгохын тулд `--output-format text` ашиглана уу:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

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

## Үйл явдал эсвэл блокийн урсгал эрт зогсох {#event-or-block-streams-stop-early}

Блок, үйл явдлын урсгалын жишээ Torii-ийн урсгалын төгсгөлийн цэгүүдээс хамаардаг. Пир ажиллаж байгаа эсэхийг шалгаад, хугацааны хязгаартай туршина уу:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

Үйл явдал ирсээр байсан ч `--timeout` тэр хугацааны дараа бүртгүүлэлтийг бүхэлд нь дуусгана. `ledger blocks`-д `CanReadAllLedgerData` зөвшөөрөлтэй данс хэрэгтэй. Үүсгэсэн дотоод сүлжээний клиентэд энэ зөвшөөрөл бий.

HTTP интеграцад төгсгөлийн цэгийн замаа одоогийн [Torii төгсгөлийн цэгийн лавлагаатай](/mn/reference/torii-endpoints.md) харьцуулна уу.
