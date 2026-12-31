---
translation_locale: mn
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Жишээ сүлжээ: Гишүүдийн клуб {#example-network-a-members-club}

Энэ хичээлээр дотоод сүлжээнд нэг жижиг, бүрэн аппликейшн бүтээнэ. Клуб нь гишүүний татвар төлдөг гишүүдтэй, хоёр хүний удирддаг сантай, мөн хэн гишүүн болж болох тухай өөрийн дүрэмтэй.

Та Iroha-ийн дараах хэсгүүдийг хамтад нь ашиглана:

| Клубын хэрэгцээ | Iroha-ийн хэсэг |
| --- | --- |
| Хэн нэгэн клубыг байгуулна | [Администраторын данс](#_1-start-the-network) |
| Хэн ч ганцаараа мөнгийг зарцуулж чадахгүй | [Олон гарын үсэгтэй сан](#_3-create-the-treasury) |
| Гишүүд сануулгагүйгээр сар бүр төлнө | [Цагийн триггертэй гэрээ](#_4-collect-the-dues) |
| Гишүүд бие биедээ итгэх шаардлагагүйгээр арилжаа хийнэ | [Атомар солилцоо](#_5-exchange-two-assets) |
| Клуб хандалтын өөрийн дүрэмтэй | [Гэрээний зөвшөөрөл](#_6-add-your-own-access-rule) |

Энэ видео 1–5-р алхмыг хоёр минут хагаст харуулна. Дуугүй бөгөөд бичвэр нь англи хэл дээр байна:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Танд `iroha`, `iroha3d`, `kagami`, `musubi` бинар файлууд болон `jq` хэрэгтэй. [Iroha суулгах](/mn/get-started/install-iroha.md) хуудсыг үзнэ үү. Бүх командыг нэг терминалд, нэг шинэ хавтаст ажиллуулна уу.

## 1. Сүлжээг эхлүүлэх {#_1-start-the-network}

Kagami дөрвөн баталгаажуулагч болон аль хэдийн мөнгөтэй нэг данс үүсгэнэ. Энэ данс бол клубын администратор:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Удаан компьютерт илүү их хугацаа хэрэгтэй бол `kagami localnet up --timeout 600`-г ашиглана уу.

::: tip Түлхүүрүүд хаана байдаг вэ

Бүртгэлд хувийн түлхүүр хэзээ ч байдаггүй. Түлхүүр бүр эзэмшигчийнхээ файл эсвэл төхөөрөмжид үлдэх бөгөөд сүлжээ зөвхөн гарын үсгийг хардаг. Түлхүүр, нууц үг, хувийн баримт бичгийг [метадатад](/mn/blockchain/metadata.md) бүү оруул: зангилаа бүр түүнийг хадгалах бөгөөд та түүнийг түүхээс устгаж чадахгүй. [Криптограф түлхүүр хадгалах](/mn/guide/security/storing-cryptographic-keys.md) хуудсыг үзнэ үү.

:::

## 2. Хүмүүсийг үүсгэх {#_2-create-the-people}

Хүн бүрд клиентийн файл үүсгэнэ үү. Шилжүүлэг тэдэнд хураамж төлөх мөнгө өгч, дансыг нь бүртгэнэ:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice, Bob хоёр бол гишүүд. Carol, Dan хоёр санг хариуцна.

## 3. Санг үүсгэх {#_3-create-the-treasury}

Сан бол [олон гарын үсэгтэй данс](/mn/cookbook/multisig.md) юм. Түүнд хувийн түлхүүр байхгүй. Хариуцагч хоёулаа зөвшөөрсөн үед л мөнгө сангаас гарна:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Үүрэг бол ажлыг хуваалцах өөр нэг арга юм. Үүргийг эзэмшигч бүр **ганцаараа** үйлдэл хийж чадна. Өдөр тутмын ажилд үүрэг, хэд хэдэн хүн шаардлагатай үйлдэлд олон гарын үсэгтэй данс ашиглана уу.

## 4. Гишүүний татвар цуглуулах {#_4-collect-the-dues}

Энэ гэрээ гишүүдийн жагсаалтыг хадгална. Ажиллаж байгааг нь харах боломжтой байлгахын тулд цагийн триггер `collect`-ийг минут тутам дуудна. Жинхэнэ клубт 30 хоног гэж тохируулна:

<<< @/public/examples/contracts/dues.ko{kotodama}

Цагийн триггер зөвхөн блок дотор ажилладаг бөгөөд сул зогсож буй сүлжээ блок үүсгэдэггүй. `native_progress_attempts` тохируулсан үед гишүүний татвар цуглуулах цаг болоход баталгаажуулагчид блок үүсгэнэ. [Сул зогсож буй сүлжээн дэх хуваарь](/mn/blockchain/triggers.md#schedules-on-an-idle-network) хэсгийг үзнэ үү.

Iroha 3-т данс домэйнгүй тул “домэйны бүх данс” гэж байхгүй. Оронд нь гэрээ өөрийн жагсаалтыг хадгална. Энэ нь бас илүү аюулгүй: хүн зөвхөн өөрийн гарын үсгээр гишүүн болно.

Гэрээг `dues.ko` нэрээр хадгална уу. [Musubi](/mn/guide/tutorials/musubi.md) түүнийг бүтээж, байршуулж, түүн рүү дуудлага илгээнэ. Гэрээний нэр домэйнд харьяалагддаг тул администратор эхлээд домэйн түрээсэлнэ. Доорх хоёр функц дараа нь бичих зүйлийг багасгана:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Дуудлага бүр эхлээд бүх газын хязгаарынхаа хураамжийг нөөцөлдөг бөгөөд энд ойролцоогоор 75 XOR байна. Дараа нь зөвхөн ашигласан газдаа төлөх бөгөөд энэ нь 1 XOR-оос бага.

Гэрээг байршуулж, эхний төлөвийг нь тохируулна уу:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` өөрийн жишээнд зориулсан тест ч үүсгэдэг. `musubi test` ажиллуулахаас өмнө тэр тестийг солино уу.

Гэрээ өөрийн дансны нэрээр үйлдэл хийдэг. Түүнд хоёр эрх хэрэгтэй бөгөөд тус бүрийг тухайн зүйлийн эзэмшигч олгоно:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Энд бүх хүн нэг терминал хуваалцаж байна. Жинхэнэ клубт гишүүн бүр багцын өөрийн хуулбартай, зөвхөн өөрийн клиентийн файлтай байна.

Нэг минутаас удаан хүлээгээд, үр дүнг уншина уу:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` хоёр гишүүн болон цуглуулалтын тоог харуулна. Энэ тоонд анхны гишүүн элсэхээс өмнөх цуглуулалтууд ч орно. Хоёр гишүүнтэй үед сан тухай бүр 10 XOR-оор өснө. Зогсоохыг хүссэн гишүүн `leave`-ийг дуудаж, зөвшөөрлөө хүчингүй болгоно.

::: warning Хязгааргүй зөвшөөрөл

`CanTransferAsset` дээд дүнгүй. Гишүүд гэрээний кодод итгэдэг ч гэрээний эзэмшигч тэр кодыг сольж чадна. Ийм гэрээний эзэмшлийг олон гарын үсэгтэй дансанд өгч, эх кодыг нь нийтэлнэ үү.

:::

## 5. Хоёр хөрөнгө солилцох {#_5-exchange-two-assets}

Alice, Bob нар хоёр талын хөрөнгийг барьж байх гуравдагч хүнгүйгээр арилжаа хийхийг хүсэж байна. Энэ гэрээнд `accept` хоёр шилжүүлгийг нэг гүйлгээнд хийнэ. Аль нэг нь амжилтгүй болбол аль нь ч хийгдэхгүй:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Эхлээд администратор хоёр дахь хөрөнгө болох клубын оноог үүсгэж, 10 оноог Alice-д өгнө:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Гэрээг `exchange.ko` нэрээр хадгалж, байршуулна уу. `hajimari` функцгүй тул та түүнийг шууд ашиглаж болно. Alice 3 оноог 6 XOR-оор зарна. Тал бүр гэрээнд зөвхөн өөрийн өгөх хөрөнгийг шилжүүлэхийг зөвшөөрнө:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

Одоо Bob 3 оноотой, Alice 7 оноотой:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Хамгаалалтыг харахын тулд Alice-аар өөрт нь байгаагаас олон оноо санал болгуулж үзнэ үү. Сүлжээ Bob-ийн `accept`-ээс татгалзана. Түүний 6 XOR өөрт нь үлдэх бөгөөд тэрээр зөвхөн шимтгэл төлнө. Байгууллага хоорондын арилжаанд [тооцооны зааврыг](/mn/blockchain/payments.md#settle-trades) ашиглана уу. Тэдгээрт гэрээ хэрэггүй.

## 6. Хандалтын өөрийн дүрмийг нэмэх {#_6-add-your-own-access-rule}

Клуб зөвхөн гишүүд орж болно гэсэн өөрийн дүрэмтэй байхыг хүсэж байна. Үүний тулд сүлжээг өөрчлөх шаардлагагүй. Өөрийн зөвшөөрөлтэй гэрээ хангалттай:

<<< @/public/examples/contracts/club.ko{kotodama}

[Хандалтыг гэрээгээр удирдах](/mn/blockchain/executor.md#let-a-contract-manage-access) хэсэг гэрээ `Member`-ийг хэрхэн олгодгийг тайлбарлана. Харин сүлжээний гүйлгээ **бүрд** үйлчлэх дүрэмд шинэ гүйцэтгэгч хэрэгтэй. [Гүйцэтгэгчийг солих](/mn/blockchain/executor.md#replace-the-executor) хэсэг команд, эрсдэл, хяналтыг харуулна.

## Метадата уу, түлхүүр үү {#metadata-or-keys}

Клуб гурван төрлийн өгөгдлийг гурван газарт хадгална:

| Өгөгдөл | Газар | Шалтгаан |
| --- | --- | --- |
| Хувийн түлхүүр | Хүн бүрийн төхөөрөмж эсвэл файл | Түлхүүртэй хүн дансыг удирдана |
| Гишүүдийн жагсаалт, нээлттэй саналууд | Гэрээний төлөв | Гэрээний дүрэм өөрчлөлт бүрийг хамгаалах ёстой |
| Харагдах нэр, клубын дүрмийн холбоос | Данс эсвэл домэйны [метадата](/mn/blockchain/metadata.md) | Объектыг тодорхойлдог бөгөөд унших эрхтэй хэн ч харж чадна |

## Сүлжээг зогсоох {#stop-the-network}

```bash
kagami localnet down
```

Бүртгэл дискэн дээр үлдэнэ. `kagami localnet up` зогссон газраасаа үргэлжлүүлэх бөгөөд `kagami localnet reset local` энэ бүртгэлийг ашиглалтаас гаргана.

## Холбоотой хуудсууд {#related-pages}

- [Жинтэй олон гарын үсэг](/mn/cookbook/multisig.md)
- [Ухаалаг гэрээ бүтээж, байршуулах](/mn/cookbook/smart-contracts.md)
- [Триггер](/mn/blockchain/triggers.md)
- [Зөвшөөрөл ба үүрэг](/mn/cookbook/permissions-and-roles.md)
