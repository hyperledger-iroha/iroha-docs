# Rust

[Run the transfer](/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

The Rust SDK is the `iroha` crate. It uses the same data types as the node
itself. Use it to read ledger state, build and sign transactions, wait for
finality, and stream events from a Rust application.

## What You Get

The upstream repository currently exposes:

- the `iroha` Rust client crate, with an async client and a blocking client
- the `iroha` CLI, a complete application built on that crate
- shared data model, crypto, and Norito crates used by the SDK layer

## Recommended Starting Point

Clone the workspace, check out the commit that your network runs, and build the
CLI. The repository pins its Rust toolchain in `rust-toolchain.toml`:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Then [prepare a local network](/guide/tutorials/index.md#prepare-a-local-network)
and list its domains with the generated client config:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Try Taira Read-Only

From the same workspace checkout, try the public Taira diagnostics helper:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

For route-level checks, use Torii's JSON API directly:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

After you create `taira.client.toml`, the same binary can onboard and fund
an account with `iroha taira account` and submit ordinary signed ledger
commands against Taira. Keep those separate from ordinary unit tests because
they require a faucet-funded account and live testnet availability.

## Using the Rust Client Crate

Pin the Iroha Git revision used by your network:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

For a local checkout, use `iroha = { path = "/path/to/iroha/crates/iroha" }`.

The examples below use the blocking client in `iroha::blocking`. In an async
application, use `iroha::client::Client::builder(config).build()?` and add
`.await` to the network calls. The blocking client returns an error when you call
it inside an async runtime.

### Connect

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

The config file names the Torii URL, the network ID, and the account with its
private key. The client signs every transaction with that key.

To create an account ID for a new key:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` creates an ML-DSA-65 key.

### Read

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

`list` requests the next page when the loop reaches it. `list_page` reads one
page. `Collection` names every list, such as `Domains`, `Accounts`,
`AssetDefinitions`, `Nfts`, and `Transactions`.

### Submit and Confirm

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

The fee argument says that the signing account pays. `submit` builds the
transaction, asks Torii for its exact fee, adds the returned limits, signs,
sends, and waits until the transaction is `Applied`. `submit_all` puts several
instructions in one transaction.

To store the hash before you send, do the same steps yourself:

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

### Stream Events

::: warning
Open the stream before you submit. It is live only: it does not reconnect or
replay past events. After an interruption, read the transaction status.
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

`account.blocks().subscribe(height)` streams full blocks. The account needs the
`CanReadAllLedgerData` permission.

### Handle Errors

Reads and streams return `iroha::Error`:

| Variant | Meaning |
| --- | --- |
| `Api` | Torii rejected the request. `code()` returns the error code. |
| `InvalidListQuery` | The query is invalid. The SDK did not send it. |
| `Http` | The response has an error status without a structured error. |
| `Transport`, `Timeout` | The request failed or took too long. |
| `StreamClosed`, `StreamProtocol` | The event stream ended with an error. |

`submit` returns an `eyre::Report`. Downcast it to find the cause.
`TransactionRejectionReason` holds the reason for a rejection.
`TransactionDispatchOutcomeUnknownError` means that the transaction may still
succeed: check its hash, and do not send a new transaction.

## Find More Examples

To see how the Rust surfaces are used in practice, inspect:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

The crate also covers private settlement, durable payment operations, payment QR
codes, Musubi package queries, and
[Kaigi calls](/guide/tutorials/kaigi.md).

For ledger-managed escrow workflows, see
[Native Asset Escrow](/blockchain/escrow.md#rust-sdk). The Rust data model
currently has the most complete typed coverage for marketplace escrow, generic
asset locks, conditional escrow, queries, and events.

To write the full CLI reference to a file, run:

```bash
iroha tools markdown-help > iroha-cli.md
```
