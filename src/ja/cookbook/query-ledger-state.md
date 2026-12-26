---
translation_locale: ja
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 台帳の状態を照会する {#query-ledger-state}

## 達成できること {#outcome}

フィルター、並べ替え、フィールドの選択、ページングを使って、ドメイン、アカウント、資産、NFT、トランザクションを読み取ります。HTTP、CLI、Rust で同じクエリ言語を使用し、署名済みクエリで単一のレコードを読み取ります。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24、および現在の `iroha` CLI。
- Taira への読み取り専用アクセス。
- CLI と Rust の例では、Taira または生成された[ローカルネットワーク](/ja/get-started/launch-iroha.md)のクライアント設定。
- Rust の例では、対象ネットワークと同じ Iroha のソースリビジョンに固定されたプロジェクト。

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

### 2. CLI でフィルターとバッチ取得を行う {#_2-filter-and-batch-with-the-cli}

CLI の `list` コマンドでは、同じ制御をオプションとして指定できます：

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

フィルターでは、`=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]`、`exists(...)`、`is null` を使用でき、`and`、`or`、`not` で組み合わせられます。文字列はダブルクォートで囲みます。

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

### 5. 署名済みクエリで 1 つのレコードを読み取る {#_5-read-one-record-with-a-signed-query}

`account get` や `ledger asset get` などのコマンドは、1 つのレコードに対する署名済みクエリを送信します。`ledger query stdin` は、対応している任意のクエリを JSON として送信します。次はネットワークパラメーターの例です：

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

署名があることで、ネットワークは自分のアカウントだけが読み取れるデータを返せます。クエリ型の一覧は[クエリリファレンス](/ja/reference/queries.md)を参照してください。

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
- `signed_query_shape_not_admitted` は、署名済みクエリで一覧を要求したことを意味します。代わりにコレクションのコマンドを使用してください。署名済みクエリで使用できるのは、単一レコードの型と、いくつかの完全な ID 一覧です。
- `query_scan_limit_exceeded` は、クエリが読み取る行が多すぎることを意味します。`id` フィルターを追加するか、`include_total` を削除してください。
- 公開ノードは、署名のないリクエストには公開データだけを返します。行が見つからない場合、オブジェクトが存在しないのではなく、可視性のルールによる可能性があります。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるコレクションクエリの仕様](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [固定されたコミットにおける署名済みクエリの JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [固定されたコミットにおける Rust のコレクションクエリの例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [クエリ](/ja/blockchain/queries.md)
- [クエリリファレンス](/ja/reference/queries.md)
- [JavaScript と TypeScript](/ja/guide/tutorials/javascript.md)
