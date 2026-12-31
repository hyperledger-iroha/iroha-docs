---
translation_locale: ja
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# トリガー {#triggers}

## 達成できること {#outcome}

小さなプログラムを台帳に保存し、後で実行します。3 回まで実行できるトリガーを登録し、1 回実行して、Applied になりファイナリティに達するまで待ち、正常に完了したことをコミット済みのブロック履歴で確認します。

## 前提条件 {#prerequisites}

- [Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワークとその `./localnet/client.toml`、および最新の `iroha` CLI。
- 完了履歴の確認に使う、ネットワークの運用者鍵。生成されたネットワークでは `./localnet/runtime/operator-signer.key` に保存されています。

アカウントは、特別な権限なしで自分のトリガーを登録、実行、削除できます。このレシピを Taira で実行するには、`taira.client.toml` を使用し、ステップ 3 の説明に従って完了を読み取ります。

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## 手順 {#steps}

### 1. 命令に基づくトリガーを登録する {#_1-register-an-instruction-backed-trigger}

トリガーは、アクション、実行のタイミングを指定するフィルター、繰り返し回数、認可主体を持ちます。`--emit-instructions` は、コマンドの命令を送信せずに出力するため、CLI の任意の書き込みをアクションとして使用できます。この例では、ログメッセージを使って内容を小さくしています：

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` は、誰かが呼び出したときにだけ実行されるトリガーを作成します。その他のフィルターには、開始時刻と任意の周期を指定する `time` と、アカウントや資産の変更などの台帳イベントを対象とする `data` があります。

トリガーの認可主体は、アクションに含まれる命令を認可します。`--authority` を渡さない限り、認可主体は署名者です。

### 2. 実行前に宣言を確認する {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

別の料金を支払う前に、I105 承認の主体、実行フィルター、残りの繰り返し回数、および `executable` 内のエンコードされた単一の指示を確認してください。

### 3. 実行して両方のレイヤーを待つ {#_3-execute-and-wait-for-both-layers}

トランザクションの結果とトリガーのアクションの結果は別々のものです。`--wait` は、トランザクションが Applied になるまで待ちます。`--trace` は、さらにトリガーの完了をブロック履歴から読み取ります。これには運用者鍵が必要です：

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

自分が運用者ではないネットワークでは、鍵と `--trace` を省略してください。トリガーを実行する前に、2 つ目のターミナルで次のコマンドを起動します：

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust クライアントは、同じ 2 つの型付き命令を構築します。ここで、`client` は、`authority` の `AccountId` として署名する `iroha::blocking::Client` です：

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## 確認する {#verify}

コミット済みのブロック履歴から完了を読み取り、減少した残り実行回数を確認します：

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

少なくとも 1 回の完了が成功を報告している必要があります。トリガーは有効なままで、残り実行回数が 2 回でなければなりません。送信が成功しても、トリガーが正常に完了していなければ、検証としては不十分です。

終了したら、トリガーを削除します：

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## トラブルシューティング {#troubleshooting}

- `Can't register trigger owned by another account` は、`--authority` に署名者以外のアカウントが指定されていることを意味します。これには、指定したアカウントに対する `CanRegisterTrigger` が必要です。別のアカウントが自分のトリガーを実行するには `CanExecuteTrigger` が、削除するには `CanUnregisterTrigger` が必要です。
- トリガーのアクションが失敗を報告していても、トランザクションが Applied に達することがあります。完了の結果とエラーを読み取り、次に、埋め込まれたすべての命令について、トリガーの認可主体の権限を確認してください。
- トリガーが見つからない場合、登録が拒否されたか、別のネットワークを使用していることを意味します。
- 運用者の権限に関するエラーは、鍵ファイルがないか、パスが絶対パスでないか、ノードがその鍵を受け付けないことを意味します。
- 残り実行回数がゼロになると、ネットワークはトリガーを削除します。その前に `trigger mint --id "$TRIGGER_ID" --repetitions 3` で回数を追加するか、トリガーを再登録してください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける呼び出しトリガーの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [固定されたコミットにおけるイベントとトリガーの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [固定されたコミットにおけるトリガーの命令の実行](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [トリガー](/ja/blockchain/triggers.md)
- [トリガーの例](/ja/blockchain/trigger-examples.md)
- [イベント](./stream-events.md)
