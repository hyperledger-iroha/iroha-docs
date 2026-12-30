---
translation_locale: ur
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

Rust SDK `iroha` کریٹ ہے۔ یہ وہی ڈیٹا ٹائپس استعمال کرتا ہے جو خود نوڈ کرتا ہے۔ Rust ایپلیکیشن سے لیجر کی حالت پڑھنے، ٹرانزیکشنز بنانے اور ان پر دستخط کرنے، حتمیت کا انتظار کرنے اور ایونٹس اسٹریم کرنے کے لیے اسے استعمال کریں۔

## آپ کو کیا ملتا ہے {#what-you-get}

اپ اسٹریم ریپوزٹری فی الحال یہ فراہم کرتی ہے:

- `iroha` Rust کلائنٹ کریٹ، جس میں ایک async کلائنٹ اور ایک بلاکنگ کلائنٹ ہے
- `iroha` CLI، جو اسی کریٹ پر بنی ہوئی ایک مکمل ایپلیکیشن ہے
- مشترکہ ڈیٹا ماڈل، کرپٹوگرافی اور Norito کے وہ کریٹس جو SDK کی تہہ استعمال کرتی ہے

## تجویز کردہ نقطۂ آغاز {#recommended-starting-point}

ورک اسپیس کلون کریں، وہ کمٹ چیک آؤٹ کریں جو آپ کا نیٹ ورک چلاتا ہے، اور CLI بلڈ کریں۔ ریپوزٹری اپنی Rust ٹول چین `rust-toolchain.toml` میں پن کرتی ہے:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

پھر [مقامی نیٹ ورک تیار کریں](/ur/guide/tutorials/index.md#prepare-a-local-network) اور تیار کردہ کلائنٹ کنفیگریشن سے اس کے ڈومینز کی فہرست دیکھیں:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira کو صرف پڑھنے کے لیے آزمائیں {#try-taira-read-only}

اسی ورک اسپیس چیک آؤٹ سے عوامی Taira کی تشخیص کا معاون ٹول آزمائیں:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

روٹ کی سطح کی جانچ کے لیے Torii کا JSON API براہِ راست استعمال کریں:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml` بنانے کے بعد وہی بائنری `iroha taira account` کے ذریعے اکاؤنٹ کو شامل اور فنڈ کر سکتی ہے اور Taira پر عام دستخط شدہ لیجر کمانڈز جمع کرا سکتی ہے۔ انہیں عام یونٹ ٹیسٹوں سے الگ رکھیں کیونکہ ان کے لیے فوسیٹ سے فنڈ شدہ اکاؤنٹ اور براہِ راست ٹیسٹ نیٹ کی دستیابی درکار ہوتی ہے۔

## Rust کلائنٹ کریٹ استعمال کریں {#using-the-rust-client-crate}

Iroha کا وہ Git ریویژن پن کریں جو آپ کا نیٹ ورک استعمال کرتا ہے:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

مقامی چیک آؤٹ کے لیے `iroha = { path = "/path/to/iroha/crates/iroha" }` استعمال کریں۔

نیچے کی مثالیں `iroha::blocking` کا بلاکنگ کلائنٹ استعمال کرتی ہیں۔ async ایپلیکیشن میں `iroha::client::Client::builder(config).build()?` استعمال کریں اور نیٹ ورک کالز کے ساتھ `.await` لگائیں۔ اگر بلاکنگ کلائنٹ کو async رن ٹائم کے اندر کال کیا جائے تو وہ خرابی واپس کرتا ہے۔

### جڑیں {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

کنفیگریشن فائل میں Torii URL، نیٹ ورک آئی ڈی، اور اکاؤنٹ اپنی نجی کلید کے ساتھ درج ہوتا ہے۔ کلائنٹ ہر ٹرانزیکشن پر اسی کلید سے دستخط کرتا ہے۔

نئی کلید کے لیے اکاؤنٹ آئی ڈی بنانے کا طریقہ:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ایک ML-DSA-65 کلید بناتا ہے۔

### پڑھیں {#read}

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

`list` اگلا صفحہ اس وقت مانگتا ہے جب لوپ اس تک پہنچتا ہے۔ `list_page` ایک صفحہ پڑھتا ہے۔ `Collection` میں ہر فہرست کا نام ہے، جیسے `Domains`، `Accounts`، `AssetDefinitions`، `Nfts` اور `Transactions`۔

### جمع کرائیں اور تصدیق کریں {#submit-and-confirm}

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

فیس کا آرگیومنٹ بتاتا ہے کہ ادائیگی دستخط کرنے والا اکاؤنٹ کرتا ہے۔ `submit` ٹرانزیکشن بناتا ہے، Torii سے اس کی عین فیس پوچھتا ہے، واپس آنے والی حدود شامل کرتا ہے، دستخط کرتا ہے، بھیجتا ہے، اور ٹرانزیکشن کے `Applied` ہونے تک انتظار کرتا ہے۔ `submit_all` کئی انسٹرکشنز ایک ہی ٹرانزیکشن میں ڈالتا ہے۔

بھیجنے سے پہلے ہیش محفوظ کرنے کے لیے یہی مراحل خود انجام دیں:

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

### ایونٹس اسٹریم کریں {#stream-events}

::: warning
جمع کرانے سے پہلے اسٹریم کھولیں۔ یہ صرف لائیو ہوتی ہے: نہ خود دوبارہ جڑتی ہے نہ گزشتہ ایونٹس دوبارہ بھیجتی ہے۔ رکاوٹ کے بعد ٹرانزیکشن کا اسٹیٹس پڑھیں۔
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

`account.blocks().subscribe(height)` مکمل بلاکس اسٹریم کرتا ہے۔ اکاؤنٹ کے پاس `CanReadAllLedgerData` اجازت ہونی چاہیے۔

### خرابیوں سے نمٹیں {#handle-errors}

ڈیٹا پڑھنے والی کالز اور اسٹریمز `iroha::Error` واپس کرتی ہیں:

| ویریئنٹ | مطلب |
| --- | --- |
| `Api` | Torii نے درخواست رد کر دی۔ `code()` ایرر کوڈ واپس کرتا ہے۔ |
| `InvalidListQuery` | کوئری غلط ہے۔ SDK نے اسے نہیں بھیجا۔ |
| `Http` | جواب میں خرابی کا اسٹیٹس ہے مگر ساختہ خرابی موجود نہیں۔ |
| `Transport`, `Timeout` | درخواست ناکام ہوئی یا اس میں بہت زیادہ وقت لگا۔ |
| `StreamClosed`, `StreamProtocol` | ایونٹ اسٹریم خرابی کے ساتھ ختم ہوئی۔ |

`submit` ایک `eyre::Report` واپس کرتا ہے۔ وجہ معلوم کرنے کے لیے اسے ڈاؤن کاسٹ کریں۔ `TransactionRejectionReason` میں رد ہونے کی وجہ ہوتی ہے۔ `TransactionDispatchOutcomeUnknownError` کا مطلب ہے کہ ٹرانزیکشن اب بھی کامیاب ہو سکتی ہے: اس کا ہیش جانچیں، اور نئی ٹرانزیکشن نہ بھیجیں۔

## مزید مثالیں تلاش کریں {#find-more-examples}

Rust کے فنکشنز کا عملی استعمال دیکھنے کے لیے یہ ملاحظہ کریں:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

یہ کریٹ نجی تصفیے، پائیدار ادائیگی کے آپریشنز، ادائیگی کے QR کوڈز، Musubi پیکجز کی کوئریز اور [Kaigi کالز](/ur/guide/tutorials/kaigi.md) کا بھی احاطہ کرتا ہے۔

لیجر کے زیرِ انتظام ایسکرو ورک فلوز کے لیے [مقامی اثاثہ ایسکرو](/ur/blockchain/escrow.md#rust-sdk) ملاحظہ کریں۔ Rust ڈیٹا ماڈل اس وقت مارکیٹ پلیس ایسکرو، عمومی اثاثہ تالوں، مشروط ایسکرو، استفسارات اور واقعات کے لیے سب سے مکمل ٹائپ شدہ کوریج فراہم کرتا ہے۔

CLI کا مکمل حوالہ فائل میں لکھنے کے لیے یہ چلائیں:

```bash
iroha tools markdown-help > iroha-cli.md
```
