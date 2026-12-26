---
translation_locale: ja
translation_source: /guide/tutorials/rust.md
translation_source_hash: 0e9585d13512b957064a1d15f6160d1d238194e3c29782a071eace7c4039760b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Rust {#rust}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

Rust SDK は `iroha` クレートです。ノード自体と同じデータ型を使用します。Rust アプリケーションから、台帳の状態の読み取り、トランザクションの構築と署名、ファイナリティの待機、イベントのストリーミングに使用できます。

## 利用できる機能 {#what-you-get}

上流のリポジトリは、現在、次のものを公開しています：

- `iroha` Rust クライアントクレート（非同期クライアントとブロッキングクライアントを含む）
- `iroha` CLI（このクレートを使って構築された完全なアプリケーション）
- SDK 層が使用する、共有のデータモデル、暗号、Norito のクレート

## 推奨する出発点 {#recommended-starting-point}

ワークスペースをクローンし、ネットワークが実行しているコミットをチェックアウトして、CLI をビルドします。リポジトリでは、Rust ツールチェーンが `rust-toolchain.toml` で固定されています：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

次に、[ローカルネットワークを準備](/ja/guide/tutorials/index.md#prepare-a-local-network)し、生成されたクライアント設定を使ってドメインを一覧表示します：

```bash
cargo run --release -p iroha_cli --bin iroha -- \
  --config ./localnet/client.toml ledger domain list
```

## Taira を読み取り専用で試す {#try-taira-read-only}

同じワークスペースのチェックアウトから、公開 Taira の診断ヘルパーを試します：

```bash
cargo run --bin iroha -- taira doctor \
  --public-root https://taira.sora.org \
  --json
```

ルート単位の確認には、Torii の JSON API を直接使用します：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml` を作成すると、同じバイナリで Taira に対して署名付きのカナリアコマンドを実行できます。これらのコマンドには、フォーセットから資金を得たアカウントと、稼働中のテストネットが利用できることが必要なため、通常の単体テストとは分けてください。

## Rust クライアントクレートを使用する {#using-the-rust-client-crate}

ネットワークが使用する Iroha の Git リビジョンを固定します：

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "a75648058b70af6a961af0570ed8142520aeca8b", package = "iroha" }
eyre = "0.6"
```

ローカルのチェックアウトを使う場合は、`iroha = { path = "/path/to/iroha/crates/iroha" }` を指定します。

以下の例では、`iroha::blocking` のブロッキングクライアントを使用します。非同期アプリケーションでは、`iroha::client::Client::builder(config).build()?` を使用し、ネットワーク呼び出しに `.await` を付けてください。ブロッキングクライアントは、非同期ランタイム内で呼び出すとエラーを返します。

### 接続する {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

設定ファイルには、Torii URL、ネットワーク ID、アカウントとその秘密鍵を指定します。クライアントは、すべてのトランザクションにこの鍵で署名します。

新しい鍵のアカウント ID を作成するには：

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` は ML-DSA-65 の鍵を作成します。

### 読み取り {#read}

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

`list` は、ループが次のページに達した時点でそのページをリクエストします。`list_page` は 1 ページを読み取ります。`Collection` は、`Domains`、`Accounts`、`AssetDefinitions`、`Nfts`、`Transactions` など、すべての一覧の名前を定義しています。

### 送信と確認 {#submit-and-confirm}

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

手数料の引数は、署名アカウントが支払うことを示します。`submit` は、トランザクションを構築し、正確な手数料を Torii に問い合わせ、返された上限を追加して署名し、送信して、トランザクションが `Applied` になるまで待ちます。`submit_all` は、複数の命令を 1 つのトランザクションにまとめます。

送信前にハッシュを保存するには、同じステップを自分で実行します：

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

### イベントをストリーミングする {#stream-events}

::: warning
トランザクションを送信する前にストリームを開いてください。ライブ配信のみで、再接続も過去のイベントのリプレイも行いません。中断した後は、トランザクションのステータスを読み取ってください。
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

`account.blocks().subscribe(height)` は、ブロック全体をストリーミングします。アカウントには `CanReadAllLedgerData` 権限が必要です。

### エラーを処理する {#handle-errors}

読み取りとストリームは `iroha::Error` を返します：

| バリアント | 意味 |
| --- | --- |
| `Api` | Torii がリクエストを拒否しました。`code()` はエラーコードを返します。 |
| `InvalidListQuery` | クエリが無効です。SDK は送信していません。 |
| `Http` | レスポンスがエラーステータスで、構造化されたエラーが含まれていません。 |
| `Transport`, `Timeout` | リクエストが失敗したか、時間がかかりすぎました。 |
| `StreamClosed`, `StreamProtocol` | イベントストリームがエラーで終了しました。 |

`submit` は `eyre::Report` を返します。原因を調べるには、これをダウンキャストしてください。`TransactionRejectionReason` には拒否の理由が入っています。`TransactionDispatchOutcomeUnknownError` は、トランザクションがまだ成功する可能性があることを意味します。ハッシュを確認し、新しいトランザクションを送信しないでください。

## その他の例を探す {#find-more-examples}

Rust のインターフェースが実際にどう使われているかを確認するには、次を参照してください：

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

このクレートは、プライベート決済、永続性のある支払い操作、支払い用 QR コード、Musubi のパッケージクエリ、[Kaigi 通話](/ja/guide/tutorials/kaigi.md)にも対応しています。

台帳が管理するエスクローのワークフローについては、[ネイティブ資産エスクロー](/ja/blockchain/escrow.md#rust-sdk)を参照してください。マーケットプレイスのエスクロー、汎用の資産ロック、匿名エスクロー、クエリ、イベントに対する型付きの対応は、現在、Rust のデータモデルが最も充実しています。

CLI の完全なリファレンスをファイルに書き出すには、次を実行します：

```bash
cargo run --release -p iroha_cli --bin iroha -- tools markdown-help > iroha-cli.md
```
