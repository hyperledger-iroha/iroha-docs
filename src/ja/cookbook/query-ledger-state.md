---
translation_locale: ja
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 台帳の状態を照会する {#query-ledger-state}

## 達成できること {#outcome}

フィルター、並べ替え、フィールドの選択、ページングを使って、ドメイン、アカウント、資産、NFT、トランザクションを読み取ります。HTTP、CLI、Rust で同じクエリ言語を使用し、署名済みクエリで単一のレコードを読み取ります。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24、および現在の `iroha` CLI。
- Taira への読み取り専用アクセス。
- CLI と Rust の例では、Taira または生成された[ローカルネットワーク](/ja/get-started/launch-iroha.md)のクライアント設定。
- Rust の例では、対象ネットワークと同じ Iroha のソースリビジョンに固定されたプロジェクト。
- SDK の例では、同じリビジョンの `@iroha/iroha-js` または `iroha_python`。

## 手順 {#steps}

### 1. 公開 Taira のリソースをページ単位で読み取る {#_1-page-through-a-public-taira-resource}

どのコレクションでも、同じ制御を使用できます：

| 制御 | 例 | 意味 |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | 残す行。SQL の `WHERE` 句のように記述する |
| `sort` | `-quantity,id` | 並べ替えキー。`-` は降順を意味する |
| `select` | `id,name` | 返すフィールド |
| `limit` | `50` | 1 ページあたりの行数。既定値は 100 で、ノードは既定で 500 まで許可する |
| `cursor` | 前回の `next_cursor` | ページの続きから読み取る |
| `include_total` | `true` | 一致する行の正確な数も返す |

ページには `items` と `next_cursor` が含まれます。`next_cursor` が `null` になるまでページを読み取ってください。ページの行数が少なかったり、空だったりしても、カーソルが返されることがあります。

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

合計を求めるには全件の走査が必要なので、合計を表示する場合にのみ要求してください。

長いフィルターは `POST` の本文に入れるほうが適しています。`POST` では、行をグループ化し、グループごとの合計を計算することもできます。次の例は、所有者ごとのドメイン数を数えます：

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

関数は `count`、`sum`、`min`、`max`、`avg`、`distinct_count` です。一つの集計で指定できるのは最大 8 個の `group_by` フィールドと 16 個のメトリクスです。集計と `include_total` は一致した集合全体をスキャンするため、必要な場合にだけ要求してください。`total` と `count` は厳密な値です。`avg` は、小数点以下六桁と合計値のスケールのうち大きいほうの桁数で、ゼロ方向に丸められます。

`POST …/query` は同じ制御を JSON オブジェクトとして受け取ります。その `filter` では、プログラムが組み立てる JSON 形式も使用できます。これは `op`（`and`、`or`、`not`、`eq`、`ne`、`lt`、`lte`、`gt`、`gte`、`in`、`nin`、`exists`、`is_null`）と `args` を持つノードです。JSON 形式の 10 進数は `"10.5"` のような厳密な文字列です。

### 2. CLI でフィルターとバッチ取得を行う {#_2-filter-and-batch-with-the-cli}

CLI の `list` コマンドでは、同じ制御をオプションとして指定できます：

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

比較演算子は `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]`、`not in [...]` です。`exists(field)`、`field is null`、`field is not null` は値の有無を判定します。これらは `and`、`or`、`not` と括弧で組み合わせます。`metadata.<key>` は一つのメタデータエントリを指します。`display-name` のように識別子ではないパスセグメントはバッククォートで囲みます。10 進数は厳密に扱われるため、`10.5` と `"10.5"` は同じリテラルです。`!=` と `not in` は、そのフィールドを持たない行にも一致します。

`--all` は、すべてのカーソルをたどります。`-o jsonl` を指定すると、ページが届くたびに 1 行につき 1 レコードを出力します：

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. メタデータでフィルターし、フィールドを選択する {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` は、メタデータの 1 つのエントリを指します。これを使って、フィルター、並べ替え、値の取得ができます。単純な識別子ではないキーは、バッククォートで囲んでください：

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

コレクションのソートキーには、宣言されたフィールドと `metadata.<key>` を指定できます。降順にするにはキーの前に `-` を付けてください。そのキーを持たない行は昇順では先頭に並び、同順位は行の識別子に従うため、コレクション全体で一貫して値が設定されているキーを使用してください。

### 4. Rust でページを読み取る {#_4-page-from-rust}

Rust クライアントは、型付きの部品から同じクエリを構築します。`list_page` は 1 ページを読み取り、`list` は必要に応じて次のページを取得するイテレーターを返します：

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

`next_cursor` は、そのコレクション、パス、フィルター、ソート、集計に結び付けられた不透明なキーセット位置です。決して解析したり合成したりせず、異なるフィルターやソートで再利用しないでください。Torii はそれを `invalid_cursor` で拒否します。`limit`、`select`、`include_total` はページ間で変更できます。ページ間で行が挿入または削除されても、後続のページで無関係な行が重複したりスキップされたりすることはありません。

### 5. 署名済みクエリで 1 つのレコードを読み取る {#_5-read-one-record-with-a-signed-query}

`account get` や `ledger asset get` などのコマンドは、1 つのレコードに対する署名済みクエリを送信します。`ledger query stdin` は、対応している任意のクエリを JSON として送信します。次はネットワークパラメーターの例です：

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

署名があることで、ネットワークは自分のアカウントだけが読み取れるデータを返せます。クエリ型の一覧は[クエリリファレンス](/ja/reference/queries.md)を参照してください。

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

Explorer フィードは、`filter`、`select`、`limit`、`cursor` を指定して `GET /v1/explorer/{collection}` と `POST /v1/explorer/{collection}/query` を使用します。フィードは `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions`、`instructions/latest` です。サーバー側の固定順序を保ち、任意のソート、`include_total=true`、集計は拒否します。デフォルトは 1 ページ 25 行、最大 100 行ですが、`blocks` では最大 1,000 行です。絞り込んだページが継続付きで空になることがあり、カーソルはフィルター全体と呼び出し元の可視性に結び付けられます。

アカウントの `domain` のようなメンバーシップセレクターはフィルター専用で、外側の論理積の中で一つの文字列の等値条件を受け取ります:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[エンドポイントリファレンス](/ja/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors)には、各フィードのメンバーシップセレクターが記載されています。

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

ドメインを厳密に指定したフィルターは、`universal.universal` だけを返すはずです。CLI が正常終了したことだけで判断せず、結果を検証してください：

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

ページ分割を使用するアプリケーションのクエリでは、ページ間で ID が重複しないこと、および `next_cursor` が `null` になったときにコードが停止することもテストしてください。

## トラブルシューティング {#troubleshooting}

- `400 invalid_query` は、受け付けるパラメーター名を一覧表示します。各制御は 1 回しか指定できません。
- `400 invalid_filter` は、構文エラーの列、またはフィールドが不明な場合に最も近いフィールド名を示します。シェルでは、フィルター全体をシングルクォートで囲んでください。
- `400 invalid_cursor` は、ページ間でフィルター、並べ替え、またはパスが変わったことを意味します。最初のページからやり直してください。`limit` と `select` は変更できます。
- `--filter` と HTTP の `filter` パラメーターは、`id = "universal.universal"` や `exists(metadata.tier)` のような Torii のテキスト文法を受け付けます。JSON の述語オブジェクトはフィルターテキストではなく、無効な `filter` として失敗します。JSON 形式を受け付けるのは `POST …/query` の本文だけです。
- `signed_query_shape_not_admitted` は、署名済みクエリで一覧を要求したことを意味します。代わりにコレクションのコマンドを使用してください。署名済みクエリで使用できるのは、単一レコードの型と、いくつかの完全な ID 一覧です。
- `query_scan_limit_exceeded` は、行数、グループ数、異なる値の数の上限と、安全な継続を生成できない履歴スキャンを対象とします。履歴コレクションでは `block_height` の範囲を指定するなどして、フィルターを絞り込んでください。`query_capacity_exceeded` は、読み取りが許可されたバイト予算を超えたことを意味する場合があります。ページを小さくするか、より絞り込んだクエリを使用してください。
- 行にはフィールドが追加されることがあります。クライアントが認識しないフィールドは無視してください。
- 公開ノードは、署名のないリクエストには公開データだけを返します。行が見つからない場合、オブジェクトが存在しないのではなく、可視性のルールによる可能性があります。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるコレクションクエリの仕様](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [固定されたコミットにおける署名済みクエリの JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [固定コミット時点の共有クエリ言語](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [固定コミット時点の CLI コレクションフラグ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [ピン留めされたソースコードのリビジョンにおける Rust のコレクション読み取りとカーソルイテレータ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [固定されたコミットにおける Rust のコレクションクエリの例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [クエリ](/ja/blockchain/queries.md)
- [クエリリファレンス](/ja/reference/queries.md)
- [Torii コレクションエンドポイント](/ja/reference/torii-endpoints.md#collection-queries)
- [ストリームイベント](/ja/cookbook/stream-events.md)
- [JavaScript と TypeScript](/ja/guide/tutorials/javascript.md)
