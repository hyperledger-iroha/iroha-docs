---
translation_locale: zh-hans
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

Rust SDK 是 `iroha` crate。它使用与节点自身相同的数据类型。使用它从 Rust 应用程序读取账本状态、构建并签名交易、等待最终性，以及流式接收事件。

## 包含的内容 {#what-you-get}

上游仓库目前提供：

- `iroha` Rust 客户端 crate，包含异步客户端和阻塞客户端
- `iroha` CLI，基于该 crate 构建的完整应用程序
- SDK 层使用的共享数据模型、密码学和 Norito crate

## 建议的起点 {#recommended-starting-point}

克隆工作区，检出你的网络所运行的提交版本，并构建 CLI。该仓库在 `rust-toolchain.toml` 中固定了其 Rust 工具链：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

然后[准备本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)，并使用生成的客户端配置列出其中的域：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## 以只读方式试用 Taira {#try-taira-read-only}

从同一个工作区检出目录中，试用公共 Taira 诊断辅助工具：

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

对于路由级检查，直接使用 Torii 的 JSON API：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

创建 `taira.client.toml` 后，同一个二进制文件可以通过 `iroha taira account` 完成账户的接入和注资，并向 Taira 提交普通的已签名账本命令。请将这些命令与普通单元测试分开，因为它们需要一个通过水龙头注资的账户，并依赖在线测试网的可用性。

## 使用 Rust 客户端 crate {#using-the-rust-client-crate}

固定你的网络所使用的 Iroha Git 修订版本：

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

对于本地检出目录，使用 `iroha = { path = "/path/to/iroha/crates/iroha" }`。

下面的示例使用 `iroha::blocking` 中的阻塞客户端。在异步应用程序中，使用 `iroha::client::Client::builder(config).build()?`，并在网络调用后添加 `.await`。如果在异步运行时中调用阻塞客户端，它会返回错误。

### 连接 {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

配置文件指定 Torii URL、网络 ID，以及账户及其私钥。客户端使用该密钥对每笔交易签名。

要为新密钥创建账户 ID：

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` 创建 ML-DSA-65 密钥。

### 读取 {#read}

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

循环到达下一页时，`list` 会请求该页。`list_page` 读取一页。`Collection` 为每个列表命名，例如 `Domains`、`Accounts`、`AssetDefinitions`、`Nfts` 和 `Transactions`。

### 提交并确认 {#submit-and-confirm}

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

费用参数表示由签名账户付费。`submit` 构建交易，向 Torii 请求其确切费用，添加返回的限额，签名，发送，并等待交易变为 `Applied`。`submit_all` 将多条指令放入一笔交易。

要在发送之前保存哈希值，自行执行相同的步骤：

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

### 流式接收事件 {#stream-events}

::: warning
在提交之前打开事件流。它只提供实时数据：不会重新连接，也不会重放过去的事件。中断之后，读取交易状态。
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

`account.blocks().subscribe(height)` 流式传输完整的区块。该账户需要 `CanReadAllLedgerData` 权限。

### 处理错误 {#handle-errors}

读取操作和流返回 `iroha::Error`：

| 变体 | 含义 |
| --- | --- |
| `Api` | Torii 拒绝了请求。`code()` 返回错误代码。 |
| `InvalidListQuery` | 查询无效。SDK 没有发送该查询。 |
| `Http` | 响应带有错误状态，但没有结构化错误。 |
| `Transport`、`Timeout` | 请求失败或耗时过长。 |
| `StreamClosed`、`StreamProtocol` | 事件流因错误而结束。 |

`submit` 返回 `eyre::Report`。对其进行向下转型以找出原因。`TransactionRejectionReason` 包含拒绝的原因。`TransactionDispatchOutcomeUnknownError` 表示交易仍可能成功：检查其哈希值，不要发送新交易。

## 查找更多示例 {#find-more-examples}

要了解 Rust 接口的实际用法，查看：

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

该 crate 还涵盖隐私结算、持久化支付操作、支付 QR 码、Musubi 软件包查询和 [Kaigi 通话](/zh-hans/guide/tutorials/kaigi.md)。

有关由账本管理的托管工作流程，请参阅[原生资产托管](/zh-hans/blockchain/escrow.md#rust-sdk)。目前，Rust 数据模型对市场托管、通用资产锁、条件托管、查询和事件提供了最完整的类型化覆盖。

要将完整的 CLI 参考写入文件，运行：

```bash
iroha tools markdown-help > iroha-cli.md
```
