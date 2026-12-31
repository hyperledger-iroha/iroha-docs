---
translation_locale: am
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# Rust {#rust}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

Rust SDK የሚባለው የ`iroha` ክሬት ነው። ኖዱ ራሱ የሚጠቀምባቸውን የውሂብ ዓይነቶች ይጠቀማል። ከRust መተግበሪያ የመዝገቡን ሁኔታ ለማንበብ፣ ግብይቶችን ለመገንባትና ለመፈረም፣ የመጨረሻ ውሳኔ እስኪያገኙ ለመጠበቅና ክስተቶችን በዥረት ለመቀበል ይጠቀሙበት።

## የሚያገኟቸው ክፍሎች {#what-you-get}

ዋናው የኮድ ማከማቻ በአሁኑ ጊዜ የሚከተሉትን ያቀርባል፦

- የ`iroha` Rust ደንበኛ ክሬት፣ ምላሽ ሳይጠብቅ የሚቀጥል ደንበኛና ምላሽ እስኪመጣ የሚጠብቅ ደንበኛ ይዟል
- በዚያ ክሬት ላይ የተገነባው ሙሉ መተግበሪያ `iroha` CLI
- የSDK ንብርብር የሚጠቀምባቸው የጋራ የውሂብ ሞዴል፣ የምስጠራና የNorito ክሬቶች

## የሚመከረው መነሻ {#recommended-starting-point}

የኮድ ማከማቻውን ይቅዱ፣ መረብዎ የሚያስኬደውን የምንጭ ኮድ ክለሳ ይምረጡና CLI ይገንቡ። የኮድ ማከማቻው የሚጠቀምበት የRust መሣሪያዎች ስብስብ ስሪት በ`rust-toolchain.toml` ተወስኗል፦

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

ከዚያ [የአካባቢ አውታረ መረብ ያዘጋጁ](/am/guide/tutorials/index.md#prepare-a-local-network) እና በተፈጠረው የደንበኛ ውቅር ጎራዎቹን ይዘርዝሩ፦

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## በTaira ላይ በንባብ ብቻ ይሞክሩ {#try-taira-read-only}

ከዚያው የምንጭ ኮድ ቅጂ ውስጥ ሆነው ይፋዊውን የTaira የምርመራ አጋዥ ተግባር ይሞክሩ፦

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

እያንዳንዱን መስመር ለመፈተሽ የTorii JSON API በቀጥታ ይጠቀሙ፦

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml`ን ከፈጠሩ በኋላ፣ ያው ሁለትዮሽ ፕሮግራም በ`iroha taira account` መለያን ማስመዝገብና ገንዘብ መሙላት እንዲሁም መደበኛ የተፈረሙ የብሎክቼይን መዝገብ ትዕዛዞችን ወደ Taira ማስገባት ይችላል። እነዚያን ከተራ አሃድ ሙከራዎች ይለዩ፣ ምክንያቱም ከፋውሴት ገንዘብ የተሞላለት መለያ እና የቀጥታ የቴስትኔት መገኘት ስለሚያስፈልጋቸው ነው።

## የRust ደንበኛ ክሬትን መጠቀም {#using-the-rust-client-crate}

መረብዎ የሚጠቀምበትን የIroha ምንጭ ኮድ ክለሳ በGit ላይ ወስነው ያስቀምጡ፦

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

በአካባቢዎ ላለ የምንጭ ኮድ የሥራ ቅጂ `iroha = { path = "/path/to/iroha/crates/iroha" }` ይጠቀሙ።

ከታች ያሉት ምሳሌዎች በ`iroha::blocking` ውስጥ ያለውን ምላሽ የሚጠብቅ ደንበኛ ይጠቀማሉ። ምላሽ ሳይጠብቅ በሚቀጥል መተግበሪያ ውስጥ `iroha::client::Client::builder(config).build()?` ይጠቀሙና በመረብ ጥሪዎቹ ላይ `.await` ይጨምሩ። ምላሽ የሚጠብቀውን ደንበኛ ምላሽ ሳይጠብቅ ከሚቀጥል ራንታይም ውስጥ ሲጠሩት ስህተት ይመልሳል።

### መገናኘት {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

የውቅር ፋይሉ የTorii URL፣ የመረቡን ID እና መለያውን ከግል ቁልፉ ጋር ይገልጻል። ደንበኛው ሁሉንም ግብይቶች በዚያ ቁልፍ ይፈርማል።

ለአዲስ ቁልፍ የመለያ ID ለመፍጠር፦

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` የML-DSA-65 ቁልፍ ይፈጥራል።

### ማንበብ {#read}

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

ድግግሞሹ ቀጣዩ ገጽ ላይ ሲደርስ `list` ገጹን ይጠይቃል። `list_page` አንድ ገጽ ያነባል። `Collection` እንደ `Domains`፣ `Accounts`፣ `AssetDefinitions`፣ `Nfts` እና `Transactions` ያሉ ዝርዝሮችን ሁሉ በስም ይለያል።

### ማስገባትና ማረጋገጥ {#submit-and-confirm}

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

የአገልግሎት ክፍያው ግቤት ከፋዩ የሚፈርመው መለያ መሆኑን ይገልጻል። `submit` ግብይቱን ይገነባል፣ የአገልግሎት ክፍያውን ትክክለኛ መጠን Toriiን ይጠይቃል፣ የተመለሱትን ገደቦች ይጨምራል፣ ፈርሞ ይልካል፣ ግብይቱም `Applied` እስኪሆን ይጠብቃል። `submit_all` በርካታ ትእዛዞችን በአንድ ግብይት ያካትታል።

ከመላክዎ በፊት ሃሹን ለማስቀመጥ እነዚሁን ደረጃዎች ራስዎ ይፈጽሙ፦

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

### ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
ግብይቱን ከማስገባትዎ በፊት ዥረቱን ይክፈቱ። ክስተቶችን በሚከሰቱበት ጊዜ ብቻ ያስተላልፋል። ግንኙነቱን በራሱ አያድስም፣ ያለፉ ክስተቶችንም እንደገና አይልክም። ግንኙነቱ ከተቋረጠ በኋላ የግብይቱን ሁኔታ ያንብቡ።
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

`account.blocks().subscribe(height)` ሙሉ ብሎኮችን በዥረት ያስተላልፋል። መለያው የ`CanReadAllLedgerData` ፈቃድ ያስፈልገዋል።

### ስህተቶችን ማስተናገድ {#handle-errors}

የንባብ ክዋኔዎችና ዥረቶች `iroha::Error` ይመልሳሉ፦

| ዓይነት | ትርጉም |
| --- | --- |
| `Api` | Torii ጥያቄውን ውድቅ አድርጓል። `code()` የስህተቱን ኮድ ይመልሳል። |
| `InvalidListQuery` | የንባብ ጥያቄው ልክ አይደለም። SDK አልላከውም። |
| `Http` | ምላሹ የስህተት ሁኔታ ያሳያል፣ በተዋቀረ ቅርጽ የቀረበ ስህተት ግን የለውም። |
| `Transport`, `Timeout` | ጥያቄው አልተሳካም ወይም ከመጠን በላይ ጊዜ ወስዷል። |
| `StreamClosed`, `StreamProtocol` | የክስተት ዥረቱ በስህተት ተጠናቋል። |

`submit` የሚመልሰው `eyre::Report` ነው። መንስኤውን ለማወቅ ወደ ተለየው ንዑስ ዓይነት ይቀይሩት። `TransactionRejectionReason` ግብይቱ ውድቅ የተደረገበትን ምክንያት ይዟል። `TransactionDispatchOutcomeUnknownError` ግብይቱ አሁንም ሊሳካ ይችላል ማለት ነው። ሃሹን ይፈትሹ፣ አዲስ ግብይት አይላኩ።

## ተጨማሪ ምሳሌዎችን ማግኘት {#find-more-examples}

የRust መገናኛዎች በተግባር እንዴት ጥቅም ላይ እንደሚውሉ ለማየት የሚከተሉትን ይመርምሩ፦

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

ክሬቱ በግል ሒሳብ ማወራረድን፣ ከመቋረጥ በኋላም የሚቀጥሉ የክፍያ ክዋኔዎችን፣ የክፍያ QR ኮዶችን፣ የMusubi ጥቅል የንባብ ጥያቄዎችንና [የKaigi ጥሪዎችን](/am/guide/tutorials/kaigi.md) ይደግፋል።

በብሎክቼይን መዝገብ ለሚተዳደሩ escrow የስራ ፍሰቶች፣ [ቤተኛ ንብረት Escrow](/am/blockchain/escrow.md#rust-sdk) ይመልከቱ። የ Rust የውሂብ ሞዴል በአሁኑ ጊዜ ለገበያ ቦታ escrow፣ ለአጠቃላይ የንብረት መቆለፊያዎች፣ ለሁኔታዊ escrow፣ ለመጠይቆች እና ለክስተቶች በጣም የተሟላ የተተየበ ሽፋን አለው።

ሙሉውን የCLI ማጣቀሻ ወደ ፋይል ለመጻፍ ይህን ያስኪዱ፦

```bash
iroha tools markdown-help > iroha-cli.md
```
