---
translation_locale: ja
translation_source: /blockchain/queries.md
translation_source_hash: 401de330cd8ea2eab9e68322ec2528db106707651f92058c21ac49920efb786f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# クエリ {#queries}

イベントの購読者とフィルターを使うと、ブロックチェーンの状態の変化を追跡できます。現在の状態を直接見る必要がある場合は、クエリを使ってください。

クエリは、命令に似た小さなオブジェクトです。Iroha のピアにクエリを送ると、そのピアの現在のワールドステートのビューから詳細を受け取れます。

読み取りには 2 つの方法があります：

| 方法 | 用途 | 仕組み |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| コレクションルート | アプリケーション、ダッシュボード、スクリプトでの一覧表示 | `/v1/...` ルートでの JSON。フィルター、並べ替え、ページカーソルに対応 |
| 署名付きの台帳クエリ | 特定の 1 つのオブジェクト、または Rust やスマートコントラクトでの型付きの結果 | `FindAccountById` などの型付きクエリ。アカウントが署名する |

どちらも、1 つのピアが最後に適用したブロックの時点の状態を読み取ります。クエリが台帳を変更することはなく、手数料もかかりません。

ネットワークは、その他の情報を公開することもあります。すべての Iroha ネットワークで利用できることが保証されているのは、照会可能なワールドステートの情報だけです。

Iroha のデプロイ環境によっては、その他の情報も利用できる場合があります。たとえば、テレメトリデータを利用できるかどうかは、ネットワーク管理者次第です。処理能力を、実際の処理ではなく処理の追跡に割り当てるかどうかは、すべて管理者が決めます。一方、自分のアカウントの残高を確認する機能のように、常に必要な機能もあります。

コレクションルートでは、1 回のリクエストで、結果の[フィルタリング](#filters)、[並べ替え](#sorting)、[ページネーション](#pagination)をピア側で行えます。

クエリが返す内容は、署名するアカウントによって異なります。登録済みのアカウントは、どれも自身のデータを読み取れます。台帳全体を一覧表示するクエリもあり、それらには `CanReadAllLedgerData` 権限が必要です。各クエリのアクセスルールは、[クエリリファレンス](/ja/reference/queries.md)に記載されています。

## Taira で試す {#try-it-on-taira}

Taira は、一般的なリソース向けに、JSON を使う読み取り専用のクエリヘルパーを公開しています。SDK を組み込む前に、ページネーションとレスポンス処理を練習するために使ってください：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

アプリの診断では、これらのスモークチェックを、署名済みトランザクションのテストとは分けてください。読み取り専用クエリの失敗は、通常、署名者の設定よりも先に、エンドポイントの可用性、ネットワークの到達可能性、ルートの互換性に原因があることを示します。

## クエリを作成する {#create-a-query}

一覧を読み取るには、`ListQuery` で条件を記述し、コレクションを指定します。この例では、クライアントのアカウントが所有する資産定義を読み取ります：

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

1 つのオブジェクトを読み取る場合や、型付きの Rust の値を取得する場合は、台帳クエリを送信します。**単一**クエリは 1 つの値を返し、**反復可能**クエリは多数の値を返します：

```rust
let parameters = client.client().query_single(FindParameters)?;

for trigger in client.client().query(FindActiveTriggerIds).execute()? {
    println!("{}", trigger?);
}
```

アプリケーションの一覧表示には、フィルタリング、ソート、フィールド選択、集計、カーソルによるページングを提供する [Torii コレクションクエリ](/ja/cookbook/query-ledger-state.md)を使用してください。署名付きの `POST /v1/query` が受け付けるのは、単一のクエリと十種類のイテラブルクエリの開始だけです。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1`、`FindAssetEscrowsByAssetDefinitionV1` には一時カーソルモードが必要で、最初のバッチを継続なしで返します。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1`、`FindAssetFiLinkV1` は保存カーソルも受け付けます。十種類すべてで、全件一致の述語、上限付きのカウント、ゼロのオフセットが必要で、メタデータによるソートは使えません。Torii はそれ以外のイテラブルな形をすべて、HTTP 400 の `query_validation_failed` で拒否します。そのメッセージは `signed_query_shape_not_admitted` で始まり、クエリ名とコレクションエンドポイントの一覧を示します。以下のカタログにはオンチェーン実行で使われるクエリも含まれます。ここに掲載されていても、署名付きの `/v1/query` がそのクエリを受け付けるとは限りません。

他の SDK にも、同じコレクションの読み取り機能があります。[言語別ガイド](/ja/guide/tutorials/index.md)を参照してください。コマンドラインでは、`iroha ledger asset list` のように、`list` と `get` のサブコマンドを使います。

## ページネーション {#pagination}

コレクションルートは、一度に 1 ページを返します。`limit` でページサイズを設定します。まだ行がある場合、レスポンスに `next_cursor` が含まれます。次のページを取得するには、同じフィルターと並べ替え順で、これを変更せずに送り返してください。`next_cursor` がなくなったときにだけ停止してください。後続の行があっても、ページが短かったり、空だったりすることがあります。Rust では、`client.list(...)` が自動的にカーソルをたどり、`client.list_page(...)` が 1 ページだけを返します。

`include_total` を指定しない限り、レスポンスに合計件数は含まれません。件数を数えるには一致するすべての行を読み取るため、大きなコレクションでは避けてください。

署名付きの反復可能なクエリは、結果をバッチで返します。既定では、1 バッチにつき 100 件です。イテレーターは、必要になったときに次のバッチをリクエストします。バッチサイズを最大 10,000 まで変更するには `with_fetch_size` を使います。署名付きの反復可能なクエリは、フィルター、並べ替え順、オフセットを受け付けません。

## フィルター {#filters}

クエリを作成するときにフィルターを使うと、指定したフィルターに一致する結果だけを返すことができます。

コレクションフィルターは、フィールドを比較し、その比較を `and`、`or`、`not` で組み合わせます。テキスト形式は SQL の `WHERE` 句のように読め、ルートの `filter` パラメーターと、CLI の `--filter` オプションで使えます：

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| テキスト | Rust | 一致する対象 |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`、`a != 1` | `field("a").eq(1)`、`.ne(1)` | 等しい値、等しくない値 |
| `a < 1`、`a <= 1`、`a > 1`、`a >= 1` | `.lt(1)`、`.lte(1)`、`.gt(1)`、`.gte(1)` | より小さい値、より大きい値 |
| `a in [1, 2]`、`a not in [1, 2]` | `.is_in([1, 2])`、`.not_in([1, 2])` | 複数の値のいずれか、またはどれでもない |
| `a is null`、`a is not null` | `.is_null()`、`.is_not_null()` | 存在しない値、存在する値 |
| `exists(a)` | `.exists()` | そのフィールドを持つオブジェクト |

[メタデータ](/ja/blockchain/metadata.md)の値でフィルタリングするには、`metadata.<key>` を使います。

## 並べ替え {#sorting}

コレクションルートは、対応しているフィールドで並べ替えます。同順位の並びを決めるには複数のキーを追加し、降順にするには、`sort=-quantity,id` のようにキーの前に `-` を付けます。トランザクションなどの履歴コレクションは、常に最も新しい行を先頭に返し、並べ替え順を受け付けません。

## リファレンス {#reference}

各クエリの詳細については、[既存のクエリの一覧](/ja/reference/queries.md)を参照してください。
