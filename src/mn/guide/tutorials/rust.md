---
translation_locale: mn
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Rust SDK нь `iroha` крейт юм. Энэ нь зангилаатай ижил өгөгдлийн төрлүүдийг ашигладаг. Rust аппликейшнээс бүртгэлийн төлөвийг унших, гүйлгээ бүтээж гарын үсэг зурах, эцэслэлтийг хүлээх, үйл явдлыг урсгалаар авахад ашиглана уу.

## Юу багтдаг вэ {#what-you-get}

Эх репозитор одоогоор дараахыг агуулна:

- `iroha` Rust клиент крейт, асинхрон ба блоклодог клиенттэй
- `iroha` CLI, энэ крейт дээр бүтээсэн бүрэн аппликейшн
- SDK давхаргын ашигладаг өгөгдлийн загвар, криптограф, Norito-ийн хуваалцсан крейтүүд

## Зөвлөмж болгох эхлэл {#recommended-starting-point}

Нэгдсэн төслийг (workspace) хувилж, сүлжээнийхээ ажиллуулж буй коммитыг сонгоод, CLI-г бүтээнэ үү. Репозитор Rust хэрэгслийн багцаа `rust-toolchain.toml`-д бэхэлсэн:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Дараа нь [дотоод сүлжээ бэлтгэж](/mn/guide/tutorials/index.md#prepare-a-local-network), үүсгэсэн клиентийн тохиргоогоор домэйнуудыг нь жагсаана уу:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira дээр зөвхөн унших хүсэлт туршиж үзэх {#try-taira-read-only}

Нэгдсэн төслийн ижил хуулбараас нийтийн Taira-ийн оношилгооны туслах хэрэгслийг туршиж үзнэ үү:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Маршрутын түвшний шалгалтад Torii-ийн JSON API-г шууд ашиглана уу:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml`-г үүсгэсний дараа нэг бинар файл `iroha taira account` ашиглан данс бүртгэж санхүүжүүлэх, мөн Taira руу ердийн гарын үсэгтэй блокчэйн бүртгэлийн командуудыг илгээх боломжтой. Эдгээр нь туршилтын хөрөнгө олгох үйлчилгээгээр санхүүжүүлсэн данс болон ажиллаж буй туршилтын сүлжээ шаарддаг тул ердийн нэгжийн тестүүдээс тусад нь байлгана уу.

## Rust клиент крейтийг ашиглах {#using-the-rust-client-crate}

Сүлжээний тань ашигладаг Iroha Git коммитыг бэхэлнэ үү:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Дотоод хуулбарт `iroha = { path = "/path/to/iroha/crates/iroha" }`-г ашиглана уу.

Доорх жишээнүүд `iroha::blocking` дахь блоклодог клиентийг ашиглана. Асинхрон аппликейшнд `iroha::client::Client::builder(config).build()?`-г ашиглаж, сүлжээний дуудлагуудад `.await` нэмнэ үү. Блоклодог клиентийг асинхрон рантайм дотор дуудвал алдаа буцаана.

### Холбогдох {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Тохиргооны файл Torii URL, сүлжээний ID, хувийн түлхүүртэй дансыг нэрлэнэ. Клиент гүйлгээ бүрд тэр түлхүүрээр гарын үсэг зурна.

Шинэ түлхүүрт дансны ID үүсгэхийн тулд:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ML-DSA-65 түлхүүр үүсгэнэ.

### Унших {#read}

```rust
use iroha::{
    collections::{Collection, ListQuery, field},
    data_model::prelude::AssetDefinitionId,
};

let me = client.client().account().clone();
let xor: AssetDefinitionId = "6TEAJqbb8oEPmLncoNiMRbLEK6tw".parse()?;

let query = ListQuery::new()
    .filter(field("asset").eq(xor.to_string()))
    .limit(10);
for balance in client.list(Collection::AccountAssets(me.clone()), query) {
    println!("{:?}", balance?.get("quantity"));
}
```

Давталт дараагийн хуудсанд хүрэхэд `list` түүнийг хүснэ. `list_page` нэг хуудас уншина. `Collection` нь `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Transactions` зэрэг жагсаалт бүрийг нэрлэнэ.

### Илгээж, баталгаажуулах {#submit-and-confirm}

```rust
use iroha::data_model::{
    prelude::{AccountId, AssetId, Transfer},
    transaction::FeePaymentIntent,
};

let recipient = AccountId::parse_encoded(&std::env::var("IROHA_RECIPIENT")?)?;
let transfer = Transfer::asset_quantity(AssetId::new(xor, me), 1_u32, recipient);

let hash = client.submit(transfer, FeePaymentIntent::authority(Vec::new(), None))?;
println!("Applied: {hash}");
```

Хураамжийн аргумент гарын үсэг зурж буй данс төлөхийг заана. `submit` гүйлгээг бүтээж, Torii-оос яг хураамжийг нь асууж, буцаж ирсэн хязгаарыг нэмээд, гарын үсэг зурж, илгээж, гүйлгээ `Applied` болтол хүлээнэ. `submit_all` хэд хэдэн зааврыг нэг гүйлгээнд оруулна.

Илгээхээсээ өмнө хэшийг хадгалахын тулд ижил алхмуудыг өөрөө гүйцэтгэнэ үү:

```rust
use iroha::{
    client::{AccountTransactionDraft, FeeQuoteRequest},
    data_model::prelude::InstructionBox,
};

let account = client.account_client();
let instructions: Vec<InstructionBox> = vec![transfer.into()];
let mut payload = account.prepare_transaction(AccountTransactionDraft::new(
    instructions,
    FeePaymentIntent::authority(Vec::new(), None),
    Default::default(),
))?;
let quote = client.quote_fees(FeeQuoteRequest::AccountSignature { payload: &payload })?;
payload.fee_payment = quote.intent;

let transaction = account.sign_transaction(payload)?;
println!("Submitting {}", transaction.hash());
client.submit_transaction_and_wait(&transaction)?;
```

### Үйл явдлыг урсгалаар авах {#stream-events}

::: warning
Илгээхээсээ өмнө урсгалыг нээнэ үү. Урсгал зөвхөн шууд горимтой: дахин холбогддоггүй, өнгөрсөн үйл явдлыг дахин илгээдэггүй. Тасалдсаны дараа гүйлгээний статусыг уншина уу.
:::

```rust
use iroha::{
    blocking::AccountClient,
    data_model::events::{
        EventBox,
        pipeline::{PipelineEventBox, TransactionEventFilter},
    },
};
use std::time::Duration;

let events = AccountClient::from_client(client.account_client().clone())?;
let mut stream = events
    .events()
    .subscribe([TransactionEventFilter::default().for_hash(transaction.hash())])?;

while let Some(event) = stream.recv(Some(Duration::from_secs(60)))? {
    if let EventBox::Pipeline(PipelineEventBox::Transaction(event)) = event {
        println!("{:?}", event.status());
    }
}
```

`account.blocks().subscribe(height)` бүтэн блокуудыг урсгалаар өгнө. Дансанд `CanReadAllLedgerData` зөвшөөрөл шаардлагатай.

### Алдаа боловсруулах {#handle-errors}

Уншилт ба урсгал `iroha::Error` буцаана:

| Хувилбар | Утга учир |
| --- | --- |
| `Api` | Torii хүсэлтээс татгалзсан. `code()` алдааны кодыг буцаана. |
| `InvalidListQuery` | Лавлах хүсэлт хүчингүй. SDK түүнийг илгээгээгүй. |
| `Http` | Хариу нь алдааны статустай боловч бүтэцтэй алдаа агуулаагүй. |
| `Transport`, `Timeout` | Хүсэлт амжилтгүй болсон эсвэл хэт удсан. |
| `StreamClosed`, `StreamProtocol` | Үйл явдлын урсгал алдаагаар дууссан. |

`submit` нь `eyre::Report` буцаана. Шалтгааныг олохын тулд түүнийг тодорхой төрөл рүү нь хөрвүүлнэ үү (downcast). `TransactionRejectionReason` татгалзсан шалтгааныг агуулна. `TransactionDispatchOutcomeUnknownError` нь гүйлгээ амжилттай болж магадгүй хэвээр байгааг илтгэнэ: хэшийг нь шалгаж, шинэ гүйлгээ бүү илгээ.

## Илүү олон жишээ олох {#find-more-examples}

Rust интерфейсүүдийг бодитоор хэрхэн ашигладгийг харахын тулд дараахыг үзнэ үү:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Крейт мөн нууцлалтай тооцоо, найдвартай хадгалагддаг төлбөрийн үйлдэл, төлбөрийн QR код, Musubi багцын лавлах хүсэлт, [Kaigi дуудлагыг](/mn/guide/tutorials/kaigi.md) хамардаг.

Блокчэйн бүртгэлийн удирддаг эскроугийн ажлын урсгалын хувьд [Уугуул хөрөнгийн эскроу](/mn/blockchain/escrow.md#rust-sdk)-г үзнэ үү. Rust өгөгдлийн загвар одоогоор зах зээлийн эскроу, ерөнхий хөрөнгийн түгжээ, нөхцөлт эскроу, асуулга болон үйл явдлын хамгийн бүрэн төрөлжсөн хамралттай.

CLI-ийн бүрэн лавлагааг файлд бичихийн тулд дараахыг ажиллуулна уу:

```bash
iroha tools markdown-help > iroha-cli.md
```
