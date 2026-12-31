---
translation_locale: dz
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# Rust {#rust}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

Rust SDK དེ་ `iroha` ཀྲེཊི་ཨིན། འདི་གིས་མཐུད་མཚམས་རང་དང་གནད་སྡུད་རིགས་ཅོག་འཐདཔ་ལག་ལེན་འཐབ་ཨིན། Rust གློག་རིམ་ནང་ལས་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ལྷག་ནི་ ཚོང་འབྲེལ་བཟོ་སྟེ་མིང་རྟགས་བཀོད་ནི་ མཐའ་བཅད་ཚུན་བསྒུག་ནི་དང་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི་ལུ་འདི་ལག་ལེན་འཐབ།

## ཐོབ་མི་ཚུ {#what-you-get}

ད་ལྟོ་འབྱུང་ཁུངས་ངོ་མའི་ཀོཌི་མཛོད་ལས་གཤམ་གསལ་ཚུ་སྤྱོད་ཚུགས:

- དུས་མི་མཉམ་པའི་ཞབས་ཏོག་ལེན་མི་དང་ལན་བསྒུག་མི་ཞབས་ཏོག་ལེན་མི་གཉིས་ཡོད་པའི་ `iroha` Rust ཞབས་ཏོག་ལེན་མིའི་ཀྲེཊི
- ཀྲེཊི་དེ་གུ་བཟོ་སྐྲུན་འབད་མི་གློག་རིམ་ཆ་ཚང་ `iroha` CLI
- SDK བང་རིམ་གྱིས་སྤྱོད་མི་མཉམ་སྤྱོད་གནད་སྡུད་དཔེ་གཞི་དང་གསང་རྩིས་ Norito ཀྲེཊི་ཚུ

## འོས་སྦྱོར་འབད་བའི་འགོ་འཛུགས་ས {#recommended-starting-point}

ལཱ་གི་ས་སྒོ་འདྲ་བཤུས་འབད་ ཁྱོད་ཀྱི་ཡོངས་འབྲེལ་གུ་གཡོག་བཀོལ་མི་ཀོ་མིཊི་བཏོན་ཏེ་ CLI བཟོ་སྐྲུན་འབད། ཀོཌི་མཛོད་ཀྱིས་ Rust ལག་ཆས་ཀྱི་ཚོགས་ཀྱི་ཐོན་རིམ་ `rust-toolchain.toml` ནང་གཏན་འཁེལ་བཟོཝ་ཨིན།

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

དེ་ལས་ [ས་གནས་ཡོངས་འབྲེལ་གྲ་སྒྲིག་འབད་ནི](/dz/guide/tutorials/index.md#prepare-a-local-network) གི་ཤུལ་ལས་ བཟོ་ཡོད་མི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་གིས་དེ་གི་མངའ་ཁོངས་ཚུ་གི་ཐོ་སྟོན།

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira ལྷག་ནི་རྐྱངམ་ཅིག་སྦེ་ཚོད་བལྟ {#try-taira-read-only}

ལཱ་གི་ས་སྒོའི་འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་དེ་རང་ལས་ མི་མང་ Taira གི་སྐྱོན་བརྟག་གྲོགས་རམ་ཚོད་བལྟ:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

ལམ་རེ་རེ་ཞིབ་དཔྱད་འབད་ནི་ལུ་ Torii གི་ JSON API ཐད་ཀར་ལག་ལེན་འཐབ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

ཁྱོད་ཀྱིས་ `taira.client.toml` བཟོ་ཚར་ཞིནམ་ལས་ ཨང་རྟགས་གཉིས་ལྡན་ལས་རིམ་གཅིག་པ་དེ་གིས་ `iroha taira account` གིས་ རྩིས་ཐོ་ཅིག་ ནང་འཛུལ་འབད་དེ་ མ་དངུལ་བཙུགས་ཚུགས་པ་མ་ཚད་ Taira ལུ་ སྤྱིར་བཏང་མིང་རྟགས་བཀོད་པའི་ རྩིས་དེབ་བཀའ་རྒྱ་ཚུ་ ཕུལ་ཚུགས། འདི་ཚུ་ སྤྱིར་བཏང་ཆ་ཕྲན་བརྟག་དཔྱད་ཚུ་ལས་ སོ་སོར་སྦེ་བཞག་དགོ་ ག་ཅི་སྨོ་ཟེར་བ་ཅིན་ འདི་ཚུ་ལུ་ བརྟག་དཔྱད་ཊོ་ཀེན་ཞབས་ཏོག་གིས་ མ་དངུལ་བཙུགས་པའི་ རྩིས་ཐོ་དང་ ཐད་ཀར་བརྟག་དཔྱད་དྲ་རྒྱ་ཐོབ་ཚུགས་པ་ དགོཔ་ཨིན།

## Rust ཞབས་ཏོག་ལེན་མིའི་ཀྲེཊི་ལག་ལེན་འཐབ་ནི {#using-the-rust-client-crate}

ཁྱོད་ཀྱི་ཡོངས་འབྲེལ་གྱིས་སྤྱོད་མི་ Iroha Git བསྐྱར་བཅོས་གཏན་འཁེལ་བཟོ་བཞག:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

ས་གནས་ཀྱི་འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ལུ་ `iroha = { path = "/path/to/iroha/crates/iroha" }` ལག་ལེན་འཐབ།

འོག་གི་དཔེ་ཚུ་ནང་ `iroha::blocking` གི་ལན་བསྒུག་མི་ཞབས་ཏོག་ལེན་མི་ལག་ལེན་འཐབ་ཨིན། དུས་མི་མཉམ་པའི་གློག་རིམ་ནང་ `iroha::client::Client::builder(config).build()?` ལག་ལེན་འཐབ་སྟེ་ཡོངས་འབྲེལ་འབོད་ས་ཚུ་ལུ་ `.await` ཁ་སྐོང་རྐྱབ། དུས་མི་མཉམ་པའི་གཡོག་བཀོལ་མ་ལག་ནང་ལན་བསྒུག་མི་ཞབས་ཏོག་ལེན་མི་འབོད་པ་ཅིན་འཛོལ་བ་སླར་ལོག་བྱིནམ་ཨིན།

### མཐུད་ནི {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

རིམ་སྒྲིག་ཡིག་སྣོད་ནང་ Torii URL དང་ཡོངས་འབྲེལ་གྱི་ ID དེ་ལས་རྩིས་ཐོ་དང་དེ་གི་སྒེར་གྱི་ལྡེ་མིག་བཀོད་ཡོད། ཞབས་ཏོག་ལེན་མི་གིས་ལྡེ་མིག་དེ་གིས་ཚོང་འབྲེལ་རེ་རེ་ལུ་མིང་རྟགས་བཀོདཔ་ཨིན།

ལྡེ་མིག་གསརཔ་ཅིག་ལུ་རྩིས་ཐོའི་ ID བཟོ་ཐངས་འདི་འོག་ལུ་ཡོད།

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` གིས་ ML-DSA-65 ལྡེ་མིག་ཅིག་བཟོཝ་ཨིན།

### ལྷག་ནི {#read}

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

འཁོར་རིམ་དེ་ཤོག་ལེབ་ཤུལ་མམ་གུ་ལྷོདཔ་ད་ `list` གིས་ཤོག་ལེབ་དེ་ཞུཝ་ཨིན། `list_page` གིས་ཤོག་ལེབ་གཅིག་ལྷགཔ་ཨིན། `Collection` གིས་ `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` དང་ `Transactions` བཟུམ་གྱི་ཐོ་རེ་རེའི་མིང་བཀོདཔ་ཨིན།

### ཕུལ་ཏེ་ངེས་གཏན་བཟོ་ནི {#submit-and-confirm}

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

འཐུས་ཀྱི་ནང་འཇུག་གནས་གོང་གིས་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོདཔ་ཨིནམ་སྟོནམ་ཨིན། `submit` གིས་ཚོང་འབྲེལ་བཟོ་ Torii ལས་དེ་གི་འཐུས་ཏག་ཏག་ཞུ་ ལོག་ཐོབ་མི་ཚད་བཀག་ཚུ་བཙུགས་ མིང་རྟགས་བཀོད་དེ་བཏང་ཞིནམ་ལས་ཚོང་འབྲེལ་ `Applied` མ་འགྱོ་ཚུན་བསྒུགཔ་ཨིན། `submit_all` གིས་བཀོད་རྒྱ་ལེ་ཤ་ཚོང་འབྲེལ་གཅིག་ནང་བཙུགསཔ་ཨིན།

མ་གཏང་བའི་ཧེ་མ་ཧེཤ་ཉར་བཞག་ནི་ལུ་ རིམ་པ་དེ་ཚུ་རང་གིས་འབད།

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

### འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

::: warning
མ་ཕུལ་བའི་ཧེ་མ་རྒྱུན་སྤེལ་ཁ་ཕྱེ། འདི་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིནམ་ལས་ལོག་མཐུད་ནི་དང་ཧེ་མའི་འབྱུང་རྐྱེན་ཚུ་ལོག་གཏང་ནི་མེད། བར་ན་ཆད་སོང་པ་ཅིན་ཚོང་འབྲེལ་གྱི་གནས་ཚད་ལྷག།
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

`account.blocks().subscribe(height)` གིས་སྡེབ་ཚན་ཧྲིལ་བུམ་ཚུ་རྒྱུན་སྤེལ་འབདཝ་ཨིན། རྩིས་ཐོ་ལུ་ `CanReadAllLedgerData` གནང་བ་དགོ།

### འཛོལ་བ་སེལ་ནི {#handle-errors}

ལྷག་ནི་དང་རྒྱུན་སྤེལ་གྱིས་ `iroha::Error` སླར་ལོག་བྱིནམ་ཨིན།

| རྣམ་གྲངས | གོ་དོན |
| --- | --- |
| `Api` | Torii གིས་ཞུ་བ་ངོས་ལེན་མ་འབད། `code()` གིས་འཛོལ་བའི་ཀོཌི་སླར་ལོག་བྱིནམ་ཨིན། |
| `InvalidListQuery` | འདྲི་དཔྱད་ནུས་མེད་ཨིན། SDK གིས་མ་བཏང་། |
| `Http` | ལན་གསལ་ནང་འཛོལ་བའི་གནས་ཚད་ཡོད་རུང་བཀོད་རིས་ཅན་གྱི་འཛོལ་བ་མེད། |
| `Transport`, `Timeout` | ཞུ་བ་མ་འགྲུབ་པ་ཡང་ན་དུས་ཚོད་རིང་དྲགས་ཡི། |
| `StreamClosed`, `StreamProtocol` | འཛོལ་བ་འཐོན་ཏེ་འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་མཇུག་བསྡུ་ཡི། |

`submit` གིས་ `eyre::Report` ཅིག་སླར་ལོག་བྱིནམ་ཨིན། རྒྱུ་མཚན་འཚོལ་ནི་ལུ་དེ་དམིགས་བསལ་རིགས་འོག་མ་ལུ་བསྒྱུར། `TransactionRejectionReason` ནང་ངོས་ལེན་མ་འབད་བའི་རྒྱུ་མཚན་ཡོད། `TransactionDispatchOutcomeUnknownError` ཟེར་མི་འདི་ཚོང་འབྲེལ་ད་རུང་མཐར་འཁྱོལ་སྲིདཔ་ཨིན། དེ་གི་ཧེཤ་ཞིབ་དཔྱད་འབད། ཚོང་འབྲེལ་གསརཔ་མ་གཏང་།

## དཔེ་ཁ་སྐོང་འཚོལ་ནི {#find-more-examples}

Rust ངོས་འདྲ་བ་ཚུ་དངོས་སུ་ག་དེ་སྦེ་ལག་ལེན་འཐབ་ཨིན་ན་ཤེས་ནི་ལུ་འོག་གི་ཚུ་བལྟ།

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

ཀྲེཊི་ནང་གསང་བའི་རྩིས་སྤྲོད་དང་ བར་ན་ཆད་རུང་གནས་མི་དངུལ་སྤྲོད་བྱ་བ་ དངུལ་སྤྲོད་ཀྱི་ QR ཀོཌི་ Musubi ཐུམ་སྒྲིལ་འདྲི་དཔྱད་དང་ [Kaigi ཁ་པར](/dz/guide/tutorials/kaigi.md) ཚུ་ཡང་ཚུདཔ་ཨིན།

རྩིས་དེབ་ཀྱིས་ འཛིན་སྐྱོང་འབད་མི་ བར་གཏོགས་བདག་ཉར་གྱི་ལཱ་རྒྱུན་ཚུ་གི་དོན་ལུ་ [རང་སའི་རྒྱུ་དངོས་བཅོལ་ཉར](/dz/blockchain/escrow.md#rust-sdk) ལུ་བལྟ་དགོ། ད་ལྟོའི་སྐབས་ Rust གནད་སྡུད་རྣམ་གཞག་ནང་ལུ་ ཚོང་རའི་བར་གཏོགས་བདག་ཉར་དང་ སྤྱིར་བཏང་རྒྱུ་དངོས་ཀྱི་བཀག་སྡོམ་ ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ དྲི་བཀོད་ དེ་ལས་ བྱུང་རྐྱེན་ཚུ་གི་དོན་ལུ་ དབྱེ་བ་ཅན་གྱི་ཁྱབ་ཚད་ ཆ་ཚང་ཤོས་ཡོདཔ་ཨིན།

CLI གཞི་བསྟུན་ཆ་ཚང་ཡིག་སྣོད་ཅིག་ནང་འབྲི་ནི་ལུ་འོག་གི་བརྡ་བཀོད་གཡོག་བཀོལ།

```bash
iroha tools markdown-help > iroha-cli.md
```
