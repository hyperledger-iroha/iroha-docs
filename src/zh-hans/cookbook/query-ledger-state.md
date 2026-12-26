---
translation_locale: zh-hans
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 查询账本状态 {#query-ledger-state}

## 结果 {#outcome}

使用过滤器、排序、字段选择和分页来读取域、账户、资产、NFT 和交易。你将通过 HTTP、在 CLI 中和在 Rust 中使用相同的查询语言，并使用已签名的查询读取单条记录。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24，以及当前的 `iroha` CLI。
- 对 Taira 的只读访问。
- 对于 CLI 和 Rust 示例，需要用于 Taira 或生成的[本地网络](/zh-hans/get-started/launch-iroha.md)的客户端配置。
- 对于 Rust 示例，需要一个固定到与目标网络相同的 Iroha 源代码修订版本的项目。

## 步骤 {#steps}

### 1. 分页浏览公共 Taira 资源 {#_1-page-through-a-public-taira-resource}

每个集合都接受相同的控制参数：

| 控制参数 | 示例 | 含义 |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | 要保留的行，写法类似 SQL 的 `WHERE` 子句 |
| `sort` | `-quantity,id` | 排序键；`-` 表示降序 |
| `select` | `id,name` | 要返回的字段 |
| `limit` | `50` | 每页行数；默认为 100，节点默认最多允许 500 |
| `cursor` | 上一个 `next_cursor` | 从某一页之后继续 |
| `include_total` | `true` | 同时返回匹配行的确切数量 |

一页包含 `items` 和 `next_cursor`。持续读取各页，直到 `next_cursor` 为 `null`。一页的行数可能不足，甚至为空，但仍然带有游标。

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

计算总数需要完整扫描，因此只有在要显示总数时才请求它。

较长的过滤器更适合放在 `POST` 正文中。`POST` 还可以对行分组，并计算每组的总计。以下示例统计每个所有者的域数量：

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

### 2. 使用 CLI 过滤和批量读取 {#_2-filter-and-batch-with-the-cli}

CLI 的 `list` 命令以选项形式接受相同的控制参数：

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

过滤器支持 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]`、`exists(...)` 和 `is null`，并可使用 `and`、`or` 和 `not` 组合。字符串使用双引号。

`--all` 会跟随每个游标。使用 `-o jsonl` 时，它会随着各页到达，每行输出一条记录：

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. 按元数据过滤并选择字段 {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` 指向一个元数据条目。可以按它过滤、按它排序，或返回它。如果键不是普通标识符，将其放在反引号中：

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. 在 Rust 中分页 {#_4-page-from-rust}

Rust 客户端使用带类型的组成部分构建相同的查询。`list_page` 读取一页，`list` 返回一个迭代器，在需要时获取后续各页：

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

### 5. 使用已签名的查询读取一条记录 {#_5-read-one-record-with-a-signed-query}

`account get` 和 `ledger asset get` 等命令发送已签名的查询来读取一条记录。`ledger query stdin` 以 JSON 形式发送任何受支持的查询，例如网络参数：

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

签名使网络可以返回只有你的账户才能读取的数据。[查询参考](/zh-hans/reference/queries.md)列出了各种查询类型。

## 验证 {#verify}

精确的域过滤器应只返回 `universal.universal`。要验证结果，而不要仅凭 CLI 成功退出就认定成功：

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

对于应用程序中的分页查询，还要测试 ID 不会跨页重复，并且代码会在 `next_cursor` 为 `null` 时停止。

## 故障排除 {#troubleshooting}

- `400 invalid_query` 列出可接受的参数名称。每个控制参数只能出现一次。
- `400 invalid_filter` 给出语法错误所在的列；如果字段未知，则给出最接近的字段名。在 shell 中，将整个过滤器放在单引号内。
- `400 invalid_cursor` 表示过滤器、排序或路径在各页之间发生了变化。从第一页重新开始。`limit` 和 `select` 可以更改。
- `signed_query_shape_not_admitted` 表示已签名的查询请求了列表。改用集合命令。已签名的查询接受单条记录类型和少数完整的 ID 列表。
- `query_scan_limit_exceeded` 表示查询读取的行过多。添加 `id` 过滤器，或移除 `include_total`。
- 对于未签名的请求，公共节点只返回公开数据。缺少某一行可能是由于可见性规则，而不是对象不存在。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的集合查询规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [固定提交版本中的已签名查询 JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [固定提交版本中的 Rust 集合查询示例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [查询](/zh-hans/blockchain/queries.md)
- [查询参考](/zh-hans/reference/queries.md)
- [JavaScript 与 TypeScript](/zh-hans/guide/tutorials/javascript.md)
