---
translation_locale: ja
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# ブロックチェーン台帳の状態を照会する {#query-ledger-state}

## 結果 {#outcome}

Taira の JSON リソースを読み取って投影し、その後、HTTP、CLI、SDKs から、フィルター、ソート、サーバー側の投影、集計、ページ上限、不透明な `next_cursor` による継続を使って Torii のコレクションクエリを実行します。また、トランザクション履歴と Explorer フィードをページングし、一覧の取得には署名付き型付きクエリを使わないようにします。署名付き型付きクエリは一覧のフィルタリング、ソート、投影を行わないためです。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24、そして現在の`iroha` CLI。
- 読み取り専用 Taira アクセス。
- CLI の例については、Taira のクライアント設定または生成されたローカルネットワーク用の設定です。
- 例として Rust の場合、ターゲットネットワークと同じ Iroha ソースリビジョンに固定されたプロジェクト。
- SDK の例では、同じリビジョンの `@iroha/iroha-js` または `iroha_python`。

## ステップ {#steps}

### 1. 公開 Taira のリソースをページングする {#_1-page-through-a-public-taira-resource}

リソースルートは、ダッシュボードやスモークチェックに便利です。JSON を要求し、すべてのページにバインドし、レスポンスを確認した後にアプリケーションが必要とするフィールドだけをプロジェクトしてください。

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

この HTTP サーフェスは `limit` と不透明な `next_cursor` でページングします。値が `null` になるまで、それを変更せずに `cursor` として送り返してください。`total` は `include_total=true` を要求した場合にのみ表示され、その場合はフルスキャンのコストがかかります。

### 2. CLI でコレクションをフィルタリングする {#_2-filter-a-collection-with-the-cli}

CLI はフィルター、投影、ページサイズをコレクションエンドポイントに送信し、1 ページ分の `{items, next_cursor}` を出力します。`next_cursor` が `null` になるまでたどるには `--all` を追加してください。

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

フィルタリングはページングの前に行われます。各コレクションは自身のフィールドのみを受け付けます。不明なフィールドは、何も一致しない結果ではなく `invalid_filter` を返します。

フィルターは SQL の `WHERE` 句のような書き方をします:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

比較演算子は `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]`、`not in [...]` です。`exists(field)`、`field is null`、`field is not null` は値の有無を判定します。これらは `and`、`or`、`not` と括弧で組み合わせます。`metadata.<key>` は一つのメタデータエントリを指します。`display-name` のように識別子ではないパスセグメントはバッククォートで囲みます。10 進数は厳密に扱われるため、`10.5` と `"10.5"` は同じリテラルです。`!=` と `not in` は、そのフィールドを持たない行にも一致します。

`ledger asset list`、`tx list`、`explorer` コマンドを含むすべてのコレクション `list` コマンドは、同じフラグを受け付けます。`--filter`（別名 `--where`）、`--sort`、`--select`、`--limit`、`--cursor`、`--all`、`--include-total` です。`-o jsonl` を指定すると、`--all` はページが届くたびに 1 行に 1 件ずつ出力します:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. 安定したメタデータキーで並べ替える {#_3-sort-by-a-stable-metadata-key}

コレクションのソートキーには、宣言されたフィールドと `metadata.<key>` を指定できます。降順にするにはキーの前に `-` を付けてください。そのキーを持たない行は昇順では先頭に並び、同順位は行の識別子に従うため、コレクション全体で一貫して値が設定されているキーを使用してください。

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` はサーバー側の投影です。`--select id,metadata` はそれらのフィールドだけを返し、不明なフィールドは `invalid_select` を返します。選択した各フィールドは完全な行での JSON パスを保つため、資産定義に `select=id,alias_binding.status` を指定すると `{"id": …, "alias_binding": {"status": …}}` が得られ、行に存在しないフィールドは `null` になります。署名付き型付きクエリは常にアイテム全体を返すため、その結果は上記のように `jq` または JavaScript を使用してクライアント側で投影してください。

### 4. Rust イテレーターを不透明なカーソルに従わせる {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` はページサイズを設定します。`list` が返すイテレータは、現在のページを消費した後にのみ、サーバーの `next_cursor` を使用して次のページを要求します。`take` は論理的な結果を制限します。ここで `client` は `iroha::blocking::Client` です。

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` は 1 ページ分を、その `next_cursor` とともに返します。`iroha::collections` は Torii の共有クエリ言語を再エクスポートしているため、`field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` として組み立てたフィルターは、Torii が解析するのとまったく同じようにレンダリングおよび検証されます。非同期の `iroha::client::Client` にも同じメソッドがあり、その `list` は `TryStreamExt::try_next` で読み取るストリームを返します。

`next_cursor` は、そのコレクション、パス、フィルター、ソート、集計に結び付けられた不透明なキーセット位置です。決して解析したり合成したりせず、異なるフィルターやソートで再利用しないでください。Torii はそれを `invalid_cursor` で拒否します。`limit`、`select`、`include_total` はページ間で変更できます。ページ間で行が挿入または削除されても、後続のページで無関係な行が重複したりスキップされたりすることはありません。

### 5. JSON クエリを送信して行を集計する {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` は同じ制御を JSON オブジェクトとして受け取ります。その `filter` では、プログラムが組み立てる JSON 形式も使用できます。これは `op`（`and`、`or`、`not`、`eq`、`ne`、`lt`、`lte`、`gt`、`gte`、`in`、`nin`、`exists`、`is_null`）と `args` を持つノードです。JSON 形式の 10 進数は `"10.5"` のような厳密な文字列です。

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

`aggregate` を受け付けるのは `POST` だけです。これはフィルター後の行をグループ化し、`select` とは併用できません。`having` はグループを絞り込み、`sort` ではグループのフィールドとメトリクスの別名を使用できます:

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

関数は `count`、`sum`、`min`、`max`、`avg`、`distinct_count` です。一つの集計で指定できるのは最大 8 個の `group_by` フィールドと 16 個のメトリクスです。集計と `include_total` は一致した集合全体をスキャンするため、必要な場合にだけ要求してください。`total` と `count` は厳密な値です。`avg` は、小数点以下六桁と合計値のスケールのうち大きいほうの桁数で、ゼロ方向に丸められます。

### 6. トランザクション履歴をページングする {#_6-page-through-transaction-history}

トランザクション（`POST /v1/transactions/query`）、アカウントのトランザクション（`/v1/accounts/{account_id}/transactions`）、アカウントの入出金履歴（`/v1/accounts/{account_id}/history`）、コントラクトのアクティビティ（`/v1/contracts/activity`）、コントラクトのイベント（`/v1/contracts/events`）は履歴コレクションです。行は新しい順に返され、カーソルはブロック座標を保持するため、ページングの途中でコミットされたトランザクションによって後続のページがずれることはありません。履歴コレクションでは、任意のソート、`include_total=true`、集計は拒否されます。フィルターの最上位の `and` に `block_height` の下限を指定すると、スキャンが早く終了します:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

各ページのスキャン予算には上限があるため、絞り込みの強いフィルターでは、`next_cursor` とともに短いページや空のページが返ることがあります。`null` になるまでたどり続けてください。安全な継続を発行する前にスキャンが予算を使い切った場合、リクエストは `query_scan_limit_exceeded` で失敗します。

トランザクションの行には `block_height` と `block_index` が含まれます。リスト型のフィールドはいずれかの要素が一致すれば一致とみなされるため、`asset_definition_ids = "<DEFINITION_ID>"` は、明示的な命令（マルチシグ提案内の命令を含む）がその定義を参照するトランザクションを残します。コントラクト呼び出しによる資産への影響はこのフィールドには含まれません。アカウントの入出金履歴には `movement_index` が追加されるため、一つのトランザクションの複数の入出金を個別にページングでき、フィルタリング用に `asset_id` と `asset_definition_id` も含まれます。コントラクトのイベントは `block_height`、`output_index`、`emission_index` の順に並びます。

### 7. Explorer フィードを読み取る {#_7-read-explorer-feeds}

Explorer フィードは、`filter`、`select`、`limit`、`cursor` を指定して `GET /v1/explorer/{collection}` と `POST /v1/explorer/{collection}/query` を使用します。フィードは `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions`、`instructions/latest` です。サーバー側の固定順序を保ち、任意のソート、`include_total=true`、集計は拒否します。デフォルトは 1 ページ 25 行、最大 100 行です。絞り込んだページが継続付きで空になることがあり、カーソルはフィルター全体と呼び出し元の可視性に結び付けられます。

アカウントの `domain` のようなメンバーシップセレクターはフィルター専用で、外側の論理積の中で一つの文字列の等値条件を受け取ります:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[エンドポイントリファレンス](/ja/reference/torii-endpoints.md#collection-queries)には、各フィードのメンバーシップセレクターが記載されています。

### 8. SDK から権限、サブスクリプション、マニフェストを読み取る {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

実効的な権限の行には、ロールから継承した付与も含め、`name` と `payload` が含まれます。サブスクリプションプランには `id`、`provider`、`billing`、`pricing` が含まれます。サブスクリプションは、`id`、`owned_by`、小文字の `status`、状態フィールド、`invoice`、`plan` を持つフラットな行です。UAID マニフェストのレコードは `items` に含まれ、パス内の UAID によってスコープされます。JavaScript、Python、Swift、Kotlin、C# の SDKs は、コレクションに対して同じクエリ制御、ページ、カーソルイテレーターを提供します。

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

## 確認する {#verify}

正確なドメインフィルターは、`universal.universal` のみを返すべきです。単に成功した CLI の終了を数えるのではなく、結果を確認してください:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

ページ分割されたアプリケーションのクエリについては、IDがページ間で重複しないこと、要求された論理的上限が決して超えられないこと、そして拒否されたカーソルの場合は文書化されたチェックポイントから再開されることもテストしてください。

## トラブルシューティング {#troubleshooting}

- 単一のクエリは、反復可能なフィルター、ソート、ページネーション、フェッチパラメータを受け付けません。これらの制御が必要な場合は、対応するリストクエリを使用してください。
- `limit` はページサイズであり、合計結果ではありません。値は 1 以上、ノードの `torii.app_api_max_list_limit`（デフォルト 500）以下です。Torii のデフォルトは 100 です。さらに読み取るには、`next_cursor`、`--all`、または SDK イテレータに従ってください。
- `invalid_cursor` は、カーソルの形式が不正であるか、別のコレクション、パス、フィルター、ソート、または集計に属していることを意味します。クエリを最初からやり直し、不透明な値を修復しようとしないでください。
- 選択的なフィルターは、null ではない `next_cursor` とともに、短いページや空のページを返すことがあります。`null` になるまでそれをたどり続けてください。
- `--filter` と HTTP の `filter` パラメーターは、`id = "universal.universal"` や `exists(metadata.tier)` のような Torii のテキスト文法を受け付けます。JSON の述語オブジェクトはフィルターテキストではなく、無効な `filter` として失敗します。JSON 形式を受け付けるのは `POST …/query` の本文だけです。
- `(column 17)` のような位置を伴う `invalid_filter` は、構文エラーの箇所を示します。`&&`、`||`、`!` の代わりに `and`、`or`、`not` を使い、テキスト値はクォーテーションマークで囲み、`display-name` のようなパスセグメントはバッククォートで囲んでください。
- 不明なコレクションフィールドの場合、`details.expected` に受け付けられるフィールドが列挙され、`details.hint` がある場合は類似の名前や `metadata.<key>` パスが提案されます。不明なパラメーターや本文メンバーの場合、`invalid_query` に受け付けられる名前が列挙されます。CLI はこれらのヒントを出力し、無効なフラグや Torii の `invalid_*` による拒否の場合はステータス `4` で終了します。
- `query_scan_limit_exceeded` は、行数、グループ数、異なる値の数の上限と、安全な継続を生成できない履歴スキャンを対象とします。履歴コレクションでは `block_height` の範囲を指定するなどして、フィルターを絞り込んでください。`query_capacity_exceeded` は、読み取りが許可されたバイト予算を超えたことを意味する場合があります。ページを小さくするか、より絞り込んだクエリを使用してください。
- 行にはフィールドが追加されることがあります。クライアントが認識しないフィールドは無視してください。
- 広範で制限のないクエリは、ネットワークのピア作業とクライアントのメモリを増加させます。論理的な制限と、利用者に適したページサイズを設定してください。
- 署名付きの `/v1/query` は一覧取得用の API ではありません。単一のクエリと、フィルターなしの一部のイテラブルクエリの開始のみを受け付け、`FindDomains` や `FindAssetDefinitions` などのその他のクエリは `signed_query_shape_not_admitted` で拒否します。コレクションエンドポイント、CLI の `list` コマンド、および SDK のコレクションリーダーは、1 つのフィルター、ソート、カーソルの文法を共有します。

## ソースおよび関連文書 {#source-and-related-docs}

- [固定されたソースコードのリビジョンでの Torii コレクションクエリの仕様](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [固定コミット時点の共有クエリ言語](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [固定コミット時点の CLI コレクションフラグ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [ピン留めされたソースコードのリビジョンにおける Rust のコレクション読み取りとカーソルイテレータ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [ピン留めされたソースコードのリビジョンにおける署名付きクエリの受け入れ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [クエリ](/ja/blockchain/queries.md)
- [問い合わせ参照](/ja/reference/queries.md)
- [Torii コレクションエンドポイント](/ja/reference/torii-endpoints.md#collection-queries)
- [ストリームイベント](/ja/cookbook/stream-events.md)
- [JavaScript と TypeScript](/ja/guide/tutorials/javascript.md)
