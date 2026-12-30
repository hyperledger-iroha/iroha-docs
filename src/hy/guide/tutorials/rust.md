---
translation_locale: hy
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Rust SDK-ն `iroha` crate-ն է։ Այն օգտագործում է տվյալների նույն տիպերը, ինչ հանգույցը։ Դրա միջոցով Rust հավելվածից կարող եք կարդալ մատյանի վիճակը, կառուցել և ստորագրել գործարքներ, սպասել վերջնականության և ստանալ իրադարձությունների հոսքը։

## Ինչ եք ստանում {#what-you-get}

Հիմնական պահոցը ներկայումս տրամադրում է՝

- `iroha` Rust կլիենտի crate-ը՝ ասինխրոն և արգելափակող կլիենտներով
- `iroha` CLI-ն՝ այդ crate-ի վրա կառուցված ամբողջական հավելված
- տվյալների մոդելի, կրիպտոգրաֆիայի և Norito-ի ընդհանուր crate-ներ, որոնք օգտագործում է SDK-ի շերտը

## Առաջարկվող մեկնարկային կետ {#recommended-starting-point}

Կլոնավորեք աշխատանքային տարածքը, անցեք այն քոմիթին, որով աշխատում է ձեր ցանցը, և կառուցեք CLI-ն։ Պահոցն իր Rust գործիքաշարի տարբերակն ամրագրում է `rust-toolchain.toml`-ում՝

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Այնուհետև [պատրաստեք տեղային ցանց](/hy/guide/tutorials/index.md#prepare-a-local-network) և կլիենտի գեներացված կազմաձևումով ցուցակագրեք դրա դոմենները՝

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira-ի փորձարկում միայն ընթերցմամբ {#try-taira-read-only}

Աշխատանքային տարածքի նույն տեղային պատճենից փորձեք հանրային Taira-ի ախտորոշման օժանդակ գործիքը՝

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Երթուղիների մակարդակի ստուգումների համար ուղղակիորեն օգտագործեք Torii-ի JSON API-ը՝

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml`-ը ստեղծելուց հետո նույն երկուական ֆայլը կարող է `iroha taira account`-ով գրանցել և ֆինանսավորել հաշիվ, ինչպես նաև Taira-ում ներկայացնել մատյանի սովորական ստորագրված հրամաններ։ Դրանք պահեք սովորական միավորային թեստերից առանձին, քանի որ դրանք պահանջում են փորձնական միջոցների տրամադրման ծառայությամբ ֆինանսավորված հաշիվ և կենդանի փորձնական ցանցի հասանելիություն։

## Rust կլիենտի crate-ի օգտագործում {#using-the-rust-client-crate}

Ամրակայեք Iroha-ի Git-ի այն վերանայումը, որն օգտագործում է ձեր ցանցը՝

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Տեղային պատճենի դեպքում օգտագործեք `iroha = { path = "/path/to/iroha/crates/iroha" }`։

Ստորև բերված օրինակներն օգտագործում են `iroha::blocking`-ի արգելափակող կլիենտը։ Ասինխրոն հավելվածում օգտագործեք `iroha::client::Client::builder(config).build()?` և ցանցային կանչերին ավելացրեք `.await`։ Արգելափակող կլիենտը սխալ է վերադարձնում, երբ այն կանչում եք ասինխրոն կատարման միջավայրի ներսում։

### Միացում {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Կազմաձևման ֆայլում նշված են Torii-ի URL-ը, ցանցի ID-ն և հաշիվն իր գաղտնի բանալիով։ Կլիենտն այդ բանալիով ստորագրում է յուրաքանչյուր գործարք։

Նոր բանալու համար հաշվի ID ստեղծելու համար՝

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()`-ը ստեղծում է ML-DSA-65 բանալի։

### Ընթերցում {#read}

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

`list`-ը հաջորդ էջի հարցումն ուղարկում է, երբ ցիկլը հասնում է դրան։ `list_page`-ը կարդում է մեկ էջ։ `Collection`-ում նշված են բոլոր ցանկերը, օրինակ՝ `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` և `Transactions`։

### Ուղարկում և հաստատում {#submit-and-confirm}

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

Միջնորդավճարի արգումենտը նշում է, որ վճարում է ստորագրող հաշիվը։ `submit`-ը կառուցում է գործարքը, Torii-ից ստանում դրա ճշգրիտ միջնորդավճարը, ավելացնում վերադարձված սահմանաչափերը, ստորագրում, ուղարկում և սպասում, մինչև գործարքը դառնա `Applied`։ `submit_all`-ը մի քանի հրահանգ ներառում է մեկ գործարքում։

Հեշը մինչև ուղարկելը պահպանելու համար նույն քայլերը կատարեք ինքներդ՝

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

### Իրադարձությունների հոսքի ստացում {#stream-events}

::: warning
Հոսքը բացեք ուղարկելուց առաջ։ Այն փոխանցում է միայն ընթացիկ իրադարձությունները. չի վերամիանում և անցյալ իրադարձությունները կրկին չի ուղարկում։ Ընդհատումից հետո կարդացեք գործարքի կարգավիճակը։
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

`account.blocks().subscribe(height)`-ը հոսքով փոխանցում է ամբողջական բլոկները։ Հաշվին անհրաժեշտ է `CanReadAllLedgerData` թույլտվությունը։

### Սխալների մշակում {#handle-errors}

Սխալի դեպքում ընթերցումները և հոսքերը վերադարձնում են `iroha::Error`՝

| Տարբերակ | Նշանակություն |
| --- | --- |
| `Api` | Torii-ն մերժել է հարցումը։ `code()`-ը վերադարձնում է սխալի կոդը։ |
| `InvalidListQuery` | Հարցումն անվավեր է։ SDK-ն այն չի ուղարկել։ |
| `Http` | Պատասխանն ունի սխալի կարգավիճակ, բայց չի պարունակում կառուցվածքավորված սխալ։ |
| `Transport`, `Timeout` | Հարցումը ձախողվել է կամ չափազանց երկար է տևել։ |
| `StreamClosed`, `StreamProtocol` | Իրադարձությունների հոսքն ավարտվել է սխալով։ |

`submit`-ը վերադարձնում է `eyre::Report`։ Պատճառը գտնելու համար այն բերեք կոնկրետ տիպի (downcast)։ `TransactionRejectionReason`-ը պարունակում է մերժման պատճառը։ `TransactionDispatchOutcomeUnknownError`-ը նշանակում է, որ գործարքը դեռ կարող է հաջողվել. ստուգեք դրա հեշը և նոր գործարք մի ուղարկեք։

## Այլ օրինակներ {#find-more-examples}

Տեսնելու համար, թե ինչպես են Rust ինտերֆեյսներն օգտագործվում գործնականում, ուսումնասիրեք՝

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Այս crate-ն ընդգրկում է նաև գաղտնի վերջնահաշվարկը, վճարումների կայուն գործողությունները, վճարման QR կոդերը, Musubi փաթեթների հարցումները և [Kaigi զանգերը](/hy/guide/tutorials/kaigi.md)։

Մատյանի կողմից կառավարվող էսկրոուի աշխատանքային հոսքերի համար տես [Ակտիվների բնիկ էսկրոու](/hy/blockchain/escrow.md#rust-sdk)։ Rust-ի տվյալների մոդելը ներկայումս ունի ամենաամբողջական տիպավորված ծածկույթը շուկայական էսկրոուի, ակտիվների ընդհանուր արգելափակումների, պայմանական էսկրոուի, հարցումների և իրադարձությունների համար։

CLI-ի ամբողջական տեղեկատուն ֆայլում գրելու համար գործարկեք՝

```bash
iroha tools markdown-help > iroha-cli.md
```
