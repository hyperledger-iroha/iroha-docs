---
translation_locale: my
translation_source: /guide/tutorials/rust.md
translation_source_hash: 0e9585d13512b957064a1d15f6160d1d238194e3c29782a071eace7c4039760b
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Rust {#rust}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

Rust SDK သည် `iroha` ခရိတ်ဖြစ်သည်။ နုဒ်ကိုယ်တိုင် သုံးသည့် ဒေတာအမျိုးအစားများကိုပင် သုံးသည်။ Rust အက်ပ်မှ လယ်ဂျာအခြေအနေကို ဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တည်ဆောက်၍ လက်မှတ်ထိုးရန်၊ အပြီးသတ်အတည်ပြုမှုကို စောင့်ရန်နှင့် ဖြစ်ရပ်များကို ဆက်တိုက်ရယူရန် သုံးပါ။

## ရရှိမည့် လုပ်ဆောင်ချက်များ {#what-you-get}

လက်ရှိတွင် မူလကုဒ်သိုလှောင်ရာမှ အောက်ပါတို့ကို ရယူနိုင်သည်:

- ရလဒ်ကို စောင့်စရာမလိုသည့် ကလိုင်းယင့်နှင့် စောင့်ရသည့် ကလိုင်းယင့် နှစ်မျိုးပါသော `iroha` Rust ကလိုင်းယင့်ခရိတ်
- ထိုခရိတ်ကို အခြေခံ၍ တည်ဆောက်ထားသည့် ပြည့်စုံသောအက်ပ်ဖြစ်သည့် `iroha` CLI
- SDK အလွှာက သုံးသည့် မျှဝေသုံး ဒေတာမော်ဒယ်၊ ကုဒ်ဝှက်စနစ်နှင့် Norito ခရိတ်များ

## စတင်ရန် အကြံပြုထားသည့်နေရာ {#recommended-starting-point}

အလုပ်နေရာကို ပုံတူကူးယူပြီး သင့်ကွန်ရက်သုံးနေသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းအတိုင်း မူရင်းကုဒ်ကို ရယူကာ CLI ကို တည်ဆောက်ပါ။ ကုဒ်သိုလှောင်ရာတွင် Rust ကိရိယာအစုံ၏ ဗားရှင်းကို `rust-toolchain.toml` ၌ အတိအကျ သတ်မှတ်ထားသည်။

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

ထို့နောက် [စက်တွင်းကွန်ရက် ပြင်ဆင်ပါ](/my/guide/tutorials/index.md#prepare-a-local-network)။ ထုတ်လုပ်ပေးထားသည့် ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်ဖြင့် ထိုကွန်ရက်ရှိ ဒိုမိန်းများကို စာရင်းထုတ်ပါ။

```bash
cargo run --release -p iroha_cli --bin iroha -- \
  --config ./localnet/client.toml ledger domain list
```

## Taira ကို ဖတ်ရန်သီးသန့် စမ်းကြည့်ခြင်း {#try-taira-read-only}

ရယူထားသော အလုပ်နေရာ မူရင်းကုဒ်မိတ္တူ တစ်ခုတည်းမှ အများသုံး Taira အတွက် ပြဿနာရှာဖွေရေး အကူပရိုဂရမ်ကို စမ်းသုံးပါ:

```bash
cargo run --bin iroha -- taira doctor \
  --public-root https://taira.sora.org \
  --json
```

လမ်းကြောင်းတစ်ခုချင်း စစ်ဆေးရန် Torii ၏ JSON API ကို တိုက်ရိုက်သုံးပါ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml` ဖန်တီးပြီးနောက် ထိုဘိုင်နရီဖြင့်ပင် Taira တွင် လက်မှတ်ထိုးထားသည့် အစမ်းစစ်ဆေးရေး ကွန်မန်းများကို လုပ်ဆောင်နိုင်သည်။ စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်မှ ငွေဖြည့်ထားသော အကောင့်နှင့် လည်ပတ်နေသည့် စမ်းသပ်ကွန်ရက်ကို ဆက်သွယ်နိုင်ရန် လိုအပ်သဖြင့် ၎င်းတို့ကို ပုံမှန် အစိတ်အပိုင်းအလိုက် စမ်းသပ်မှုများနှင့် သီးခြားခွဲထားပါ။

## Rust ကလိုင်းယင့် ပက်ကေ့ချ်ကို အသုံးပြုခြင်း {#using-the-rust-client-crate}

သင့်ကွန်ရက်က သုံးသည့် Iroha Git ကုဒ်ဗားရှင်းကို ပုံသေသတ်မှတ်ပါ:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "a75648058b70af6a961af0570ed8142520aeca8b", package = "iroha" }
eyre = "0.6"
```

စက်တွင်း၌ ရယူထားသော မူရင်းကုဒ်မိတ္တူအတွက် `iroha = { path = "/path/to/iroha/crates/iroha" }` ကို သုံးပါ။

အောက်ပါနမူနာများတွင် `iroha::blocking` ရှိ ရလဒ်ကို စောင့်ရသည့် ကလိုင်းယင့်ကို သုံးထားသည်။ ရလဒ်ကို မစောင့်ဘဲ ဆက်လုပ်နိုင်သည့် အက်ပ်တွင် `iroha::client::Client::builder(config).build()?` ကို သုံးပြီး ကွန်ရက်မှတစ်ဆင့် ခေါ်သုံးသည့်နေရာများ၌ `.await` ထည့်ပါ။ ရလဒ်ကို စောင့်ရသည့် ကလိုင်းယင့်ကို မစောင့်ဘဲ ဆက်လုပ်နိုင်သည့် ရန်းတိုင်မ်အတွင်းမှ ခေါ်သုံးလျှင် အမှားပြန်ပေးသည်။

### ချိတ်ဆက်ခြင်း {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

ပြင်ဆင်သတ်မှတ်ချက်ဖိုင်တွင် Torii URL၊ ကွန်ရက် ID နှင့် အကောင့်အပြင် ၎င်း၏ လျှို့ဝှက်ကီးကိုပါ ဖော်ပြထားသည်။ ကလိုင်းယင့်က ထိုကီးဖြင့် ထရန်ဇက်ရှင်တိုင်းကို လက်မှတ်ထိုးသည်။

ကီးအသစ်အတွက် အကောင့် ID ဖန်တီးရန် အောက်ပါအတိုင်း လုပ်ဆောင်ပါ။

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` က ML-DSA-65 ကီးတစ်ခုကို ဖန်တီးသည်။

### ဖတ်ရှုခြင်း {#read}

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

လုပ်ငန်းပတ်လမ်းက နောက်စာမျက်နှာသို့ ရောက်သည့်အခါ `list` က ထိုစာမျက်နှာကို တောင်းသည်။ `list_page` က စာမျက်နှာတစ်ခုကို ဖတ်သည်။ `Collection` တွင် `Domains`၊ `Accounts`၊ `AssetDefinitions`၊ `Nfts` နှင့် `Transactions` ကဲ့သို့သော စာရင်းအားလုံး၏ အမည်များ ပါရှိသည်။

### တင်သွင်းခြင်းနှင့် အတည်ပြုခြင်း {#submit-and-confirm}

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

ဝန်ဆောင်ခအတွက် အာဂျူမန့်က လက်မှတ်ထိုးသည့် အကောင့်ကပင် ဝန်ဆောင်ခပေးမည်ဟု ဖော်ပြသည်။ `submit` က ထရန်ဇက်ရှင်ကို တည်ဆောက်ပြီး ဝန်ဆောင်ခအတိအကျကို Torii ထံ တောင်းသည်။ ပြန်ရလာသည့် ကန့်သတ်ချက်များကို ထည့်ပြီး လက်မှတ်ထိုးကာ ပေးပို့၍ ထရန်ဇက်ရှင်အခြေအနေ `Applied` ဖြစ်လာသည်အထိ စောင့်သည်။ `submit_all` က ညွှန်ကြားချက်များစွာကို ထရန်ဇက်ရှင်တစ်ခုတည်းတွင် ထည့်သည်။

မပို့မီ ဟက်ရှ်ကို သိမ်းထားရန် အထက်ပါအဆင့်များအတိုင်း ကိုယ်တိုင် လုပ်ဆောင်ပါ။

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

### ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

::: warning
မတင်သွင်းမီ ဒေတာစီးကြောင်းကို ဖွင့်ပါ။ လက်ရှိဖြစ်ရပ်များကိုသာ ရရှိသည်။ အလိုအလျောက် ပြန်မချိတ်ဆက်သလို ယခင်ဖြစ်ရပ်များကိုလည်း ပြန်မပို့ပါ။ ချိတ်ဆက်မှု ပြတ်တောက်ပြီးနောက် ထရန်ဇက်ရှင်အခြေအနေကို ဖတ်ပါ။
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

`account.blocks().subscribe(height)` ဖြင့် ဘလောက်အပြည့်အစုံများကို ဆက်တိုက်ရယူသည်။ အကောင့်တွင် `CanReadAllLedgerData` ခွင့်ပြုချက် လိုအပ်သည်။

### အမှားများ ကိုင်တွယ်ခြင်း {#handle-errors}

ဒေတာဖတ်ခြင်းနှင့် ဒေတာစီးကြောင်းများမှ `iroha::Error` ကို ပြန်ပေးသည်။

| အမျိုးအစား | အဓိပ္ပာယ် |
| --- | --- |
| `Api` | Torii က တောင်းဆိုချက်ကို ငြင်းပယ်လိုက်သည်။ `code()` က အမှားကုဒ်ကို ပြန်ပေးသည်။ |
| `InvalidListQuery` | ဒေတာဖတ်ရန် တောင်းဆိုချက် မမှန်ကန်ပါ။ SDK က မပို့ခဲ့ပါ။ |
| `Http` | တုံ့ပြန်ချက်တွင် အမှားအခြေအနေ ပါသော်လည်း သတ်မှတ်ပုံစံဖြင့် ဖော်ပြထားသည့် အမှား မပါပါ။ |
| `Transport`၊ `Timeout` | တောင်းဆိုချက် မအောင်မြင်ပါ သို့မဟုတ် အချိန်ကြာလွန်းသည်။ |
| `StreamClosed`၊ `StreamProtocol` | အမှားတစ်ခုကြောင့် ဖြစ်ရပ်ဒေတာစီးကြောင်း ရပ်သွားသည်။ |

`submit` က `eyre::Report` ကို ပြန်ပေးသည်။ အကြောင်းရင်း သိရှိရန် သက်ဆိုင်ရာ အမျိုးအစားခွဲသို့ ပြောင်းပါ။ ငြင်းပယ်ရသည့် အကြောင်းရင်းကို `TransactionRejectionReason` တွင် သိမ်းထားသည်။ `TransactionDispatchOutcomeUnknownError` ဆိုလျှင် ထရန်ဇက်ရှင် အောင်မြင်နိုင်သေးသည်။ ၎င်း၏ ဟက်ရှ်ကို စစ်ဆေးပါ။ ထရန်ဇက်ရှင်အသစ် မပို့ပါနှင့်။

## နောက်ထပ်နမူနာများ ရှာဖွေခြင်း {#find-more-examples}

Rust လုပ်ဆောင်ချက်များကို လက်တွေ့မည်သို့ သုံးသည်ကို သိရန် အောက်ပါတို့ကို လေ့လာပါ။

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

ခရိတ်တွင် လျှို့ဝှက်စာရင်းရှင်းလင်းမှု၊ အခြေအနေကို ရေရှည်သိမ်းထားသည့် ငွေပေးချေမှုလုပ်ငန်းများ၊ ငွေပေးချေမှု QR ကုဒ်များ၊ Musubi ပက်ကေ့ချ်ဆိုင်ရာ ဒေတာဖတ်ရန် တောင်းဆိုချက်များနှင့် [Kaigi ခေါ်ဆိုမှုများ](/my/guide/tutorials/kaigi.md) လည်း ပါဝင်သည်။

လယ်ဂျာက စီမံသည့် ကြားခံအပ်နှံမှု လုပ်ငန်းစဉ်များအတွက် [ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု](/my/blockchain/escrow.md#rust-sdk) ကို ကြည့်ပါ။ ဈေးကွက်တွင်း ကြားခံအပ်နှံမှု၊ ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း၊ အမည်မဖော်သော ကြားခံအပ်နှံမှု၊ ဒေတာဖတ်ရန် တောင်းဆိုချက်များနှင့် ဖြစ်ရပ်များအတွက် လက်ရှိတွင် Rust ဒေတာမော်ဒယ်က ဒေတာအမျိုးအစားများကို အပြည့်စုံဆုံး သတ်မှတ်ပံ့ပိုးထားသည်။

CLI ကိုးကားချက်အပြည့်အစုံကို ဖိုင်တစ်ခုတွင် ရေးထုတ်ရန် အောက်ပါကွန်မန်းကို လုပ်ဆောင်ပါ။

```bash
cargo run --release -p iroha_cli --bin iroha -- tools markdown-help > iroha-cli.md
```
