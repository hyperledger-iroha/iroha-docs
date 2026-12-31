---
translation_locale: ka
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

Rust SDK არის კრეიტი `iroha`. ის იმავე მონაცემთა ტიპებს იყენებს, რასაც თავად კვანძი. მისი საშუალებით Rust აპლიკაციიდან შეგიძლიათ წაიკითხოთ რეესტრის მდგომარეობა, ააგოთ და ხელი მოაწეროთ ტრანზაქციებს, დაელოდოთ ფინალურობას და მიიღოთ მოვლენების ნაკადი.

## რას მიიღებთ {#what-you-get}

საწყისი რეპოზიტორია ამჟამად გთავაზობთ:

- Rust კლიენტის კრეიტი `iroha`, რომელსაც ასინქრონული და მბლოკავი კლიენტები აქვს
- `iroha` CLI — ამ კრეიტზე აგებული სრული აპლიკაცია
- მონაცემთა მოდელის, კრიპტოგრაფიისა და Norito-ს საერთო კრეიტები, რომლებსაც SDK-ის შრე იყენებს

## რეკომენდებული საწყისი წერტილი {#recommended-starting-point}

დააკლონირეთ სამუშაო სივრცე, გადადით იმ კომიტზე, რომელსაც თქვენი ქსელი იყენებს, და ააწყვეთ CLI. რეპოზიტორიაში Rust ინსტრუმენტების ვერსია ფაილით `rust-toolchain.toml` არის დაფიქსირებული:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

შემდეგ [მოამზადეთ ლოკალური ქსელი](/ka/guide/tutorials/index.md#prepare-a-local-network) და გენერირებული კლიენტის კონფიგურაციით გამოიტანეთ მისი დომენების სია:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira-ს მოსინჯვა მხოლოდ წაკითხვით {#try-taira-read-only}

სამუშაო სივრცის იმავე სამუშაო ასლიდან სცადეთ Taira-ს საჯარო დიაგნოსტიკის დამხმარე პროგრამა:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

მარშრუტების დონის შემოწმებებისთვის Torii-ს JSON API პირდაპირ გამოიყენეთ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml`-ის შექმნის შემდეგ იმავე ბინარს შეუძლია `iroha taira account`-ით ანგარიშის რეგისტრაცია და დაფინანსება, ასევე Taira-ზე ჩვეულებრივი ხელმოწერილი რეესტრის ბრძანებების გაგზავნა. ისინი ჩვეულებრივი ერთეულის ტესტებისგან ცალკე შეინახეთ, რადგან მათ სატესტო ტოკენების გამცემით დაფინანსებული ანგარიში და ცოცხალი სატესტო ქსელის ხელმისაწვდომობა სჭირდება.

## Rust კლიენტის კრეიტის გამოყენება {#using-the-rust-client-crate}

დააფიქსირეთ Iroha-ს ის Git რევიზია, რომელსაც თქვენი ქსელი იყენებს:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

ლოკალური სამუშაო ასლისთვის გამოიყენეთ `iroha = { path = "/path/to/iroha/crates/iroha" }`.

ქვემოთ მოცემული მაგალითები მბლოკავ კლიენტს იყენებს მოდულიდან `iroha::blocking`. ასინქრონულ აპლიკაციაში გამოიყენეთ `iroha::client::Client::builder(config).build()?` და ქსელურ გამოძახებებს დაუმატეთ `.await`. თუ მბლოკავ კლიენტს ასინქრონული შესრულების გარემოს შიგნით გამოიძახებთ, ის შეცდომას დააბრუნებს.

### დაკავშირება {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

კონფიგურაციის ფაილში მითითებულია Torii-ს URL, ქსელის ID და ანგარიში თავისი პირადი გასაღებით. კლიენტი ყოველ ტრანზაქციას ამ გასაღებით აწერს ხელს.

ახალი გასაღებისთვის ანგარიშის ID-ის შესაქმნელად:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ქმნის ML-DSA-65 გასაღებს.

### წაკითხვა {#read}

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

`list` შემდეგ გვერდს მაშინ ითხოვს, როცა ციკლი მას მიაღწევს. `list_page` ერთ გვერდს კითხულობს. `Collection` ასახელებს ყველა სიას, მათ შორის `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` და `Transactions`.

### გაგზავნა და დადასტურება {#submit-and-confirm}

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

საკომისიოს არგუმენტი მიუთითებს, რომ გადამხდელი ხელმომწერი ანგარიშია. `submit` აგებს ტრანზაქციას, Torii-ს ზუსტ საკომისიოს ეკითხება, დაბრუნებულ ლიმიტებს ამატებს, ხელს აწერს, აგზავნის და ელოდება, სანამ ტრანზაქცია `Applied` გახდება. `submit_all` რამდენიმე ინსტრუქციას ერთ ტრანზაქციაში ათავსებს.

თუ ჰეშის შენახვა გაგზავნამდე გსურთ, იგივე ნაბიჯები თავად შეასრულეთ:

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

### მოვლენების ნაკადის მიღება {#stream-events}

::: warning
ნაკადი ტრანზაქციის გაგზავნამდე გახსენით. ის მხოლოდ მიმდინარე მოვლენებს გადასცემს: ხელახლა არ უკავშირდება და წარსულ მოვლენებს აღარ იმეორებს. შეწყვეტის შემდეგ ტრანზაქციის სტატუსი წაიკითხეთ.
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

`account.blocks().subscribe(height)` სრულ ბლოკებს ნაკადად გადასცემს. ანგარიშს `CanReadAllLedgerData` უფლება სჭირდება.

### შეცდომების დამუშავება {#handle-errors}

წაკითხვები და ნაკადები `iroha::Error`-ს აბრუნებს:

| ვარიანტი | მნიშვნელობა |
| --- | --- |
| `Api` | Torii-მ მოთხოვნა უარყო. `code()` შეცდომის კოდს აბრუნებს. |
| `InvalidListQuery` | მოთხოვნა არასწორია. SDK-ს ის არ გაუგზავნია. |
| `Http` | პასუხს შეცდომის სტატუსი აქვს, მაგრამ სტრუქტურირებული შეცდომის გარეშე. |
| `Transport`, `Timeout` | მოთხოვნა ვერ შესრულდა ან ზედმეტად დიდხანს გაგრძელდა. |
| `StreamClosed`, `StreamProtocol` | მოვლენების ნაკადი შეცდომით დასრულდა. |

`submit` აბრუნებს `eyre::Report`-ს. მიზეზის საპოვნელად ის კონკრეტულ ტიპზე დაიყვანეთ (downcast). `TransactionRejectionReason` უარყოფის მიზეზს ინახავს. `TransactionDispatchOutcomeUnknownError` ნიშნავს, რომ ტრანზაქცია შეიძლება მაინც წარმატებით შესრულდეს: შეამოწმეთ მისი ჰეში და ახალი ტრანზაქცია არ გაგზავნოთ.

## სხვა მაგალითების მოძიება {#find-more-examples}

იმის სანახავად, თუ როგორ გამოიყენება Rust ინტერფეისები პრაქტიკაში, გადახედეთ შემდეგს:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

კრეიტი ასევე მოიცავს კონფიდენციალურ ანგარიშსწორებას, გამძლე საგადახდო ოპერაციებს, გადახდის QR კოდებს, Musubi პაკეტების მოთხოვნებსა და [Kaigi ზარებს](/ka/guide/tutorials/kaigi.md).

რეესტრის მიერ მართული ესქროს სამუშაო ნაკადებისთვის იხილეთ [ადგილობრივი აქტივების ესქრო](/ka/blockchain/escrow.md#rust-sdk). Rust-ის მონაცემთა მოდელს ამჟამად ყველაზე სრული ტიპიზებული დაფარვა აქვს მარკეტპლეისის ესქროს, აქტივების ზოგადი საკეტების, პირობითი ესქროს, მოთხოვნებისა და მოვლენებისთვის.

CLI-ს სრული ცნობარის ფაილში ჩასაწერად გაუშვით:

```bash
iroha tools markdown-help > iroha-cli.md
```
