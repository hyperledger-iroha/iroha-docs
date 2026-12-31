---
translation_locale: ja
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# フィルター {#filters}

フィルターは、イベントストリームとトリガーの条件を絞り込みます。購読者は、必要なイベントだけを受信するためにフィルターを使用します。トリガーは、何によって起動するかを指定するためにフィルターを使用します。最上位のイベントフィルターは `EventFilterBox` で、次のイベントファミリーに一致させることができます。

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

ワークフローに合う、最も範囲の狭いフィルターを使用してください。`DataEventFilter::Any` のような範囲の広いフィルターは診断に役立ちますが、すべてのイベントに対して、トリガーまたは購読者との照合コストがかかります。

## データイベントフィルター {#data-event-filters}

`DataEventFilter` は、台帳のデータイベントに一致します。次のバリアントがあります。

| バリアント | イベントファミリー |
| --- | --- |
| `Any` | すべてのデータイベント |
| `Peer` | ピアのライフサイクルイベント |
| `Domain` | ドメインのライフサイクルとメタデータのイベント |
| `Account` | アカウントのライフサイクル、メタデータ、エイリアス、アイデンティティのイベント |
| `Asset` | 資産の残高とメタデータのイベント |
| `AssetDefinition` | 資産定義のライフサイクル、ポリシー、メタデータのイベント |
| `Nft` | NFT のライフサイクルとメタデータのイベント |
| `Rwa` | 現実資産のライフサイクルイベント |
| `Trigger` | トリガーのライフサイクルとメタデータのイベント |
| `Role` | ロールのライフサイクルイベント |
| `Configuration` | オンチェーン設定のイベント |
| `Executor` | ランタイムエグゼキューターのイベント |
| `Proof` | 証明の検証に関するライフサイクルイベント |
| `VerifyingKey` | 検証鍵レジストリのイベント |
| `RuntimeUpgrade` | ランタイムアップグレードのイベント |
| `Soradns` | リゾルバーディレクトリのガバナンスイベント |
| `Sorafs` | SoraFS ゲートウェイのコンプライアンスイベント |
| `Musubi` | コントラクトパッケージレジストリのイベント |
| `SpaceDirectory` | スペースディレクトリのマニフェストのライフサイクルイベント |
| `Escrow` | 透明なネイティブ資産エスクローのライフサイクルイベント |
| `Oracle` | オラクルフィードのイベント |
| `Social` | バイラルインセンティブのイベント |
| `Bridge` | ブリッジのイベント |
| `Governance` | ガバナンスのイベント |
| `GameSession` | ゲームセッションのイベント（1 つのセッションまたはすべて） |
| `Sccp` | クロスチェーンメッセージのイベント |
| `KagemushaLoadCommitted` | コミットされたオフライン現金のチャージ（1 つのレシートまたはすべて） |
| `Bond` | 債券のライフサイクルイベント（1 つの債券またはすべて） |

スマートコントラクトのライフサイクルイベントには、専用のフィルターがありません。`Any` だけが一致します。

具体的なフィルターの多くでは、任意の ID マッチャーとイベントセットのマスクも指定できます。たとえば、資産フィルターは 1 つの資産または資産イベントの 1 つの種類に一致させることができ、トリガーフィルターはトリガー ID とトリガーのイベントセットに一致させることができます。

次のフィルターは、1 つのアカウントに入金される、1 つの資産のすべての支払いに一致します。

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## パイプラインフィルター {#pipeline-filters}

パイプラインフィルターは、トランザクション、ブロック、ウィットネスの各イベントという、処理に関するイベントに一致します。運用目的の購読、ブロック処理のダッシュボード、および台帳のデータオブジェクトではなくパイプラインの状態に反応するトリガーに使用してください。

| フィルター | 任意の条件 |
| ------------- | ------------------------------------------------------ |
| `Transaction` | ハッシュ、ブロックの高さ、レーン ID、データスペース ID、ステータス |
| `Block` | 高さとステータス |
| `Witness` | ブロックハッシュ、高さ、ビュー |

次のフィルターは、1 つのトランザクションを追跡します。

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## トリガーフィルター {#trigger-filters}

トリガーは、条件を `EventFilterBox` として保存します。トリガーのアクションには、次のものも保存されます：

- 実行可能ペイロード
- 繰り返しポリシー
- 認可主体のアカウント
- 時間トリガーの再試行ポリシー（任意）
- メタデータ

すべてのバリデーターが同じトリガー条件を確認しなければならないため、トリガーで使用できるのは、すべてのピアで同一になるイベントだけです。トリガー内のパイプラインフィルターでは、トランザクションのステータス `Approved` または `Rejected`、あるいはブロックのステータス `Approved` を選択しなければなりません。トリガーで `TriggerCompleted` フィルターを使用することはできません。購読には、このような制限はありません。

トリガーの認可主体は、実行可能ペイロードに必要な権限を持っていなければなりません。長期間使用するトリガーには、専用のテクニカルアカウントを推奨します。

## クエリフィルター {#query-filters}

クエリフィルターは、イベントフィルターとは別のものです。反復可能クエリは、述語とセレクターに対応している場合があります。フィルターの入力がクエリの出力型と一致するように、SDK が提供するクエリ専用の型付きフィルターを使用してください。

関連項目：

- [イベント](/ja/blockchain/events.md)
- [ネイティブ資産エスクロー](/ja/blockchain/escrow.md#queries-and-events)
- [トリガー](/ja/blockchain/triggers.md)
- [クエリ](/ja/blockchain/queries.md)
- [クエリリファレンス](/ja/reference/queries.md)
