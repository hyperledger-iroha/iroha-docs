---
translation_locale: zh-hant
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

Rust SDK 就是 `iroha` crate。它使用與節點本身相同的資料型別。您可以用它在 Rust 應用程式中讀取帳本狀態、建構與簽署交易、等待最終性，以及串流事件。

## 提供的內容 {#what-you-get}

上游儲存庫目前提供：

- `iroha` Rust 用戶端 crate，提供非同步用戶端與阻塞式用戶端
- `iroha` CLI，一個以該 crate 建置的完整應用程式
- SDK 層所使用的共用資料模型、密碼學與 Norito crates

## 建議起點 {#recommended-starting-point}

複製工作區，簽出您的網路所執行的提交，然後建置 CLI。儲存庫在 `rust-toolchain.toml` 中固定其 Rust 工具鏈：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

接著[準備本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)，並使用產生的用戶端設定列出其網域：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## 以唯讀方式試用 Taira {#try-taira-read-only}

在同一個工作區簽出目錄中，試用公開 Taira 的診斷輔助程式：

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

若要進行路由層級的檢查，請直接使用 Torii 的 JSON API：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

建立 `taira.client.toml` 後，同一個二進位檔可以透過 `iroha taira account` 完成帳戶的加入與注資，並向 Taira 提交一般的已簽署帳本命令。請將這些命令與一般單元測試分開，因為它們需要一個經水龍頭注資的帳戶，並依賴線上測試網的可用性。

## 使用 Rust 用戶端 crate {#using-the-rust-client-crate}

固定您的網路所使用的 Iroha Git 修訂版：

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

若使用本機簽出目錄，請使用 `iroha = { path = "/path/to/iroha/crates/iroha" }`。

下列範例使用 `iroha::blocking` 中的阻塞式用戶端。在非同步應用程式中，請使用 `iroha::client::Client::builder(config).build()?`，並在網路呼叫後加上 `.await`。如果在非同步執行環境中呼叫阻塞式用戶端，它會回傳錯誤。

### 連線 {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

設定檔會指定 Torii URL、網路 ID，以及帳戶及其私鑰。用戶端會使用該金鑰簽署每筆交易。

若要為新金鑰建立帳戶 ID：

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` 會建立 ML-DSA-65 金鑰。

### 讀取 {#read}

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

`list` 會在迴圈執行到下一頁時請求該頁。`list_page` 會讀取一頁。`Collection` 為每個清單命名，例如 `Domains`、`Accounts`、`AssetDefinitions`、`Nfts` 與 `Transactions`。

### 送出與確認 {#submit-and-confirm}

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

費用引數表示由簽署帳戶付款。`submit` 會建構交易、向 Torii 查詢其確切費用、加入回傳的限額、簽署、傳送，並等待交易成為 `Applied`。`submit_all` 會將多個指令放入同一筆交易。

若要在傳送之前儲存雜湊，請自行執行相同的步驟：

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

### 串流事件 {#stream-events}

::: warning
應在送出之前開啟串流。它僅提供即時資料：不會重新連線，也不會重放過去的事件。中斷之後，請讀取交易狀態。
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

`account.blocks().subscribe(height)` 會串流完整的區塊。帳戶需要 `CanReadAllLedgerData` 權限。

### 處理錯誤 {#handle-errors}

讀取與串流會回傳 `iroha::Error`：

| 變體 | 意義 |
| --- | --- |
| `Api` | Torii 拒絕了請求。`code()` 會回傳錯誤代碼。 |
| `InvalidListQuery` | 查詢無效。SDK 並未傳送該查詢。 |
| `Http` | 回應帶有錯誤狀態，但沒有結構化的錯誤。 |
| `Transport`、`Timeout` | 請求失敗或耗時過長。 |
| `StreamClosed`、`StreamProtocol` | 事件串流因錯誤而結束。 |

`submit` 會回傳 `eyre::Report`。將其向下轉型即可找出原因。`TransactionRejectionReason` 包含拒絕的原因。`TransactionDispatchOutcomeUnknownError` 表示交易仍有可能成功：檢查其雜湊，且不要傳送新的交易。

## 尋找更多範例 {#find-more-examples}

若要了解 Rust 介面的實際用法，請檢視：

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

該 crate 也涵蓋隱私結算、持久的付款操作、付款 QR 碼、Musubi 套件查詢，以及 [Kaigi 通話](/zh-hant/guide/tutorials/kaigi.md)。

有關由帳本管理的託管工作流程，請參閱[原生資產託管](/zh-hant/blockchain/escrow.md#rust-sdk)。目前，Rust 資料模型對市場託管、通用資產鎖、條件式託管、查詢與事件提供最完整的型別化涵蓋範圍。

若要將完整的 CLI 參考寫入檔案，請執行：

```bash
iroha tools markdown-help > iroha-cli.md
```
