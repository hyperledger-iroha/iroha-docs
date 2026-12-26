---
translation_locale: ba
translation_source: /guide/tutorials/rust.md
translation_source_hash: 0e9585d13512b957064a1d15f6160d1d238194e3c29782a071eace7c4039760b
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Rust {#rust}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

Rust SDK — `iroha` крейты. Ул төйөндөң үҙендә ҡулланылған мәғлүмәт типтарын ҡуллана. Уның ярҙамында Rust ҡушымтаһынан реестр торошон уҡығыҙ, транзакциялар төҙөп, уларға ҡул ҡуйығыҙ, тулыһынса раҫланыуын көтөгөҙ һәм ваҡиғалар ағымын ҡабул итегеҙ.

## Нимәләр инә {#what-you-get}

Төп репозиторийҙа әлеге ваҡытта түбәндәгеләр бар:

- Rust өсөн асинхрон һәм блоклаусы клиенттарҙы үҙ эсенә алған `iroha` клиент крейты
- `iroha` CLI — ошо крейт нигеҙендә төҙөлгән тулы ҡушымта
- SDK ҡатламы ҡулланған уртаҡ мәғлүмәттәр моделе, криптография һәм Norito крейттары

## Нимәнән башларға {#recommended-starting-point}

Эш киңлеген клонлағыҙ, селтәрегеҙҙә ҡулланылған коммитҡа күсегеҙ һәм CLI-ҙы йыйығыҙ. Репозиторийҙа Rust ҡоралдары йыйылмаһының версияһы `rust-toolchain.toml` файлында беркетелгән:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Шунан [локаль селтәр әҙерләгеҙ](/ba/guide/tutorials/index.md#prepare-a-local-network) һәм булдырылған клиент конфигурацияһын ҡулланып, уның домендары исемлеген сығарығыҙ:

```bash
cargo run --release -p iroha_cli --bin iroha -- \
  --config ./localnet/client.toml ledger domain list
```

## Taira-ны уҡыу режимында һынап ҡарау {#try-taira-read-only}

Шул уҡ эш киңлегенең күсермәһендә асыҡ Taira селтәренең диагностика өсөн ярҙамсы ҡоралын эшләтеп ҡарағыҙ:

```bash
cargo run --bin iroha -- taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Айырым маршруттарҙы тикшереү өсөн туранан-тура Torii JSON API интерфейсын ҡулланығыҙ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml` файлын булдырғас, шул уҡ башҡарылма файл ярҙамында Taira селтәрендә ҡул ҡуйылған һынау командаларын эшләтергә мөмкин. Уларҙы ғәҙәти модуль һынауҙарынан айырым тотоғоҙ, сөнки улар өсөн токендар таратыу хеҙмәте аша аҡса һалынған аккаунт һәм эшләп торған һынау селтәренә тоташыу мөмкинлеге кәрәк.

## Rust клиенты крейтын ҡулланыу {#using-the-rust-client-crate}

Селтәрегеҙ ҡулланған Iroha репозиторийының Git коммитын нығытығыҙ:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "a75648058b70af6a961af0570ed8142520aeca8b", package = "iroha" }
eyre = "0.6"
```

Локаль эш күсермәһе өсөн `iroha = { path = "/path/to/iroha/crates/iroha" }` тип күрһәтегеҙ.

Түбәндәге миҫалдарҙа `iroha::blocking` модулындағы блоклаусы клиент ҡулланыла. Асинхрон ҡушымтала `iroha::client::Client::builder(config).build()?` ҡулланығыҙ һәм селтәр аша саҡырыуҙарға `.await` өҫтәгеҙ. Блоклаусы клиентты асинхрон башҡарыу мөхитендә саҡырһағыҙ, ул хата ҡайтара.

### Тоташыу {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Конфигурация файлында Torii-ҙың URL адресы, селтәрҙең ID-һы, аккаунт һәм уның йәшерен асҡысы күрһәтелә. Клиент һәр транзакцияға ошо асҡыс менән ҡул ҡуя.

Яңы асҡыс өсөн аккаунт ID-һын булдырыу юлы:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ML-DSA-65 асҡысын булдыра.

### Уҡыу {#read}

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

Цикл сираттағы биткә еткәс, `list` шул битте һорай. `list_page` бер битте уҡый. `Collection` һәр исемлектең атамаһын билдәләй, мәҫәлән, `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` һәм `Transactions`.

### Ебәреү һәм раҫлау {#submit-and-confirm}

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

Комиссия аргументы түләүҙе ҡул ҡуйған аккаунт башҡарыуын күрһәтә. `submit` транзакцияны төҙөй, Torii-ҙан комиссияның теүәл күләмен һорай, ҡайтарылған сиктәрҙе өҫтәй, транзакцияға ҡул ҡуя, уны ебәрә һәм статусы `Applied` булғансы көтә. `submit_all` бер нисә инструкцияны бер транзакцияға берләштерә.

Ебәрер алдынан хешты һаҡлау өсөн шул уҡ аҙымдарҙы үҙегеҙ башҡарығыҙ:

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

### Ваҡиғаларҙы ағым аша алыу {#stream-events}

::: warning
Транзакцияны ебәрер алдынан ағымды асығыҙ. Ул реаль ваҡытта ғына эшләй, үҙенән-үҙе яңынан тоташмай һәм үткән ваҡиғаларҙы ҡабат ебәрмәй. Бәйләнеш өҙөлгәндән һуң транзакцияның статусын уҡығыҙ.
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

`account.blocks().subscribe(height)` ағым аша тулы блоктарҙы ебәрә. Аккаунтҡа `CanReadAllLedgerData` рөхсәте кәрәк.

### Хаталарҙы эшкәртеү {#handle-errors}

Уҡыу һәм ағым менән эшләү методтары `iroha::Error` хатаһын ҡайтара:

| Вариант | Мәғәнәһе |
| --- | --- |
| `Api` | Torii һорауҙы кире ҡаҡты. `code()` хата кодын ҡайтара. |
| `InvalidListQuery` | Уҡыу һорауы дөрөҫ түгел. SDK уны ебәрмәне. |
| `Http` | Яуапта хата статусы бар, әммә структураланған хата юҡ. |
| `Transport`, `Timeout` | Һорау үтәлмәне йәки уны үтәүгә артыҡ күп ваҡыт китте. |
| `StreamClosed`, `StreamProtocol` | Ваҡиғалар ағымы хата менән тамамланды. |

`submit` методы `eyre::Report` ҡайтара. Сәбәбен асыҡлау өсөн уны аныҡ типҡа килтерегеҙ. `TransactionRejectionReason` кире ҡағыу сәбәбен һаҡлай. `TransactionDispatchOutcomeUnknownError` транзакцияның әле уңышлы тамамланыуы мөмкин тигәнде аңлата. Уның хешын тикшерегеҙ һәм яңы транзакция ебәрмәгеҙ.

## Башҡа миҫалдарҙы ҡайҙан табырға {#find-more-examples}

Rust интерфейстарын ғәмәлдә нисек ҡулланғандарын белеү өсөн түбәндәгеләрҙе ҡарағыҙ:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Крейт шулай уҡ йәшерен иҫәпләшеүҙәрҙе, өҙөклөктән һуң да һаҡланған түләү операцияларын, түләү өсөн QR-кодтарҙы, Musubi пакеттарына уҡыу һорауҙарын һәм [Kaigi аша шылтыратыуҙарҙы](/ba/guide/tutorials/kaigi.md) хуплай.

Реестр идара иткән эскроу менән эшләү тәртибен [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md#rust-sdk) бүлегендә ҡарағыҙ. Әлеге ваҡытта сауҙа майҙансығындағы эскроу, активтарҙы дөйөм тәртиптә бикләү, аноним эскроу, уҡыу һорауҙары һәм ваҡиғалар өсөн типтар Rust мәғлүмәттәр моделендә иң тулы итеп бирелгән.

CLI буйынса тулы белешмәне файлға яҙыу өсөн түбәндәге команданы үтәгеҙ:

```bash
cargo run --release -p iroha_cli --bin iroha -- tools markdown-help > iroha-cli.md
```
