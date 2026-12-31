---
translation_locale: kk
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Rust SDK — `iroha` крейті. Ол түйіннің өзі пайдаланатын деректер түрлерін қолданады. Оны Rust қолданбасынан тізілім күйін оқу, транзакцияларды құрастыру және оларға қол қою, түпкіліктілікті күту және оқиғаларды ағынмен алу үшін пайдаланыңыз.

## Не аласыз {#what-you-get}

Негізгі репозиторий қазір мыналарды ұсынады:

- асинхронды және бұғаттайтын клиенттері бар `iroha` Rust клиент крейті
- сол крейттің негізінде құрылған толық қолданба — `iroha` CLI
- SDK қабаты пайдаланатын ортақ деректер моделі, криптография және Norito крейттері

## Ұсынылатын бастапқы нүкте {#recommended-starting-point}

Жұмыс кеңістігін клондап, желіңіз іске қосатын коммитке ауысыңыз да, CLI құралын құрастырыңыз. Репозиторий өзінің Rust құралдар жинағын `rust-toolchain.toml` файлында бекітеді:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Содан кейін [жергілікті желіні дайындап](/kk/guide/tutorials/index.md#prepare-a-local-network), жасалған клиент конфигурациясымен оның домендерінің тізімін шығарыңыз:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira желісін тек оқу режимінде сынап көру {#try-taira-read-only}

Сол жұмыс кеңістігінің көшірмесінен жалпыға ашық Taira диагностикасының көмекші құралын іске қосып көріңіз:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Маршрут деңгейіндегі тексерулер үшін Torii қызметінің JSON API интерфейсін тікелей пайдаланыңыз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml` жасағаннан кейін сол бинарлық файл `iroha taira account` арқылы есептік жазбаны қосып, қаржыландыра алады және Taira желісіне кәдімгі қол қойылған тізілім командаларын жібере алады. Бұларды қарапайым бірлік тесттерінен бөлек сақтаңыз, өйткені олар тестнетке қаржыландырылған есептік жазбаны және тірі тестнеттің қолжетімділігін қажет етеді.

## Rust клиент крейтін пайдалану {#using-the-rust-client-crate}

Желіңіз пайдаланатын Iroha Git ревизиясын бекітіп қойыңыз:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Жергілікті көшірме үшін `iroha = { path = "/path/to/iroha/crates/iroha" }` жолын пайдаланыңыз.

Төмендегі мысалдар `iroha::blocking` ішіндегі бұғаттайтын клиентті пайдаланады. Асинхронды қолданбада `iroha::client::Client::builder(config).build()?` пайдаланып, желілік шақыруларға `.await` қосыңыз. Бұғаттайтын клиентті асинхронды орындау ортасының ішінде шақырсаңыз, ол қате қайтарады.

### Қосылу {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Конфигурация файлында Torii URL мекенжайы, желі ID-і және жеке кілтімен бірге аккаунт көрсетіледі. Клиент әр транзакцияға сол кілтпен қол қояды.

Жаңа кілт үшін аккаунт ID-ін жасау:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ML-DSA-65 кілтін жасайды.

### Оқу {#read}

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

`list` цикл келесі бетке жеткенде сол бетті сұратады. `list_page` бір бетті оқиды. `Collection` барлық тізімді атайды, мысалы `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` және `Transactions`.

### Жіберу және растау {#submit-and-confirm}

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

Комиссия аргументі комиссияны қол қоятын аккаунт төлейтінін білдіреді. `submit` транзакцияны құрастырады, оның нақты комиссиясын Torii-ден сұрайды, қайтарылған шектеулерді қосады, қол қояды, жібереді және транзакция `Applied` болғанша күтеді. `submit_all` бірнеше нұсқауды бір транзакцияға салады.

Хэшті жібермес бұрын сақтау үшін сол қадамдарды өзіңіз орындаңыз:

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

### Оқиғаларды ағынмен алу {#stream-events}

::: warning
Ағынды транзакцияны жібермес бұрын ашыңыз. Ол тек нақты уақытта жұмыс істейді: қайта қосылмайды және өткен оқиғаларды қайта жібермейді. Үзілістен кейін транзакция мәртебесін оқыңыз.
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

`account.blocks().subscribe(height)` толық блоктарды ағынмен береді. Аккаунтқа `CanReadAllLedgerData` рұқсаты қажет.

### Қателерді өңдеу {#handle-errors}

Оқу операциялары мен ағындар `iroha::Error` қайтарады:

| Нұсқа | Мағынасы |
| --- | --- |
| `Api` | Torii сұранысты қабылдамады. `code()` қате кодын қайтарады. |
| `InvalidListQuery` | Сұрау жарамсыз. SDK оны жіберген жоқ. |
| `Http` | Жауапта қате мәртебесі бар, бірақ құрылымдалған қате жоқ. |
| `Transport`, `Timeout` | Сұраныс сәтсіз аяқталды немесе тым ұзаққа созылды. |
| `StreamClosed`, `StreamProtocol` | Оқиға ағыны қатемен аяқталды. |

`submit` функциясы `eyre::Report` қайтарады. Себебін табу үшін оны нақты түрге келтіріңіз (downcast). `TransactionRejectionReason` қабылданбау себебін сақтайды. `TransactionDispatchOutcomeUnknownError` транзакцияның әлі де сәтті өтуі мүмкін екенін білдіреді: оның хэшін тексеріңіз және жаңа транзакция жібермеңіз.

## Басқа мысалдарды табу {#find-more-examples}

Rust интерфейстерінің іс жүзінде қалай пайдаланылатынын көру үшін мыналарды қараңыз:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Бұл крейт құпия есеп айырысуды, үзілістен кейін жалғасатын төлем операцияларын, төлемнің QR кодтарын, Musubi пакеттеріне сұрауларды және [Kaigi қоңырауларын](/kk/guide/tutorials/kaigi.md) да қамтиды.

Тізілім басқаратын эскроу жұмыс ағындары үшін [Туынды активтерді сенімхатта сақтау](/kk/blockchain/escrow.md#rust-sdk) бөлімін қараңыз. Қазіргі уақытта Rust деректер моделі нарықтық эскроуға, жалпы активтерді құлыптауға, шартты эскроуға, сұрауларға және оқиғаларға ең толық типтелген қамтуды қамтамасыз етеді.

CLI анықтамасын толығымен файлға жазу үшін мынаны орындаңыз:

```bash
iroha tools markdown-help > iroha-cli.md
```
