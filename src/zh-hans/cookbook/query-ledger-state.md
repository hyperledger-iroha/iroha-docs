---
translation_locale: zh-hans
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 查询账本状态 {#query-ledger-state}

## 结果 {#outcome}

使用过滤器、排序、字段选择和分页来读取域、账户、资产、NFT 和交易。你将通过 HTTP、在 CLI 中和在 Rust 中使用相同的查询语言，并使用已签名的查询读取单条记录。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24，以及当前的 `iroha` CLI。
- 对 Taira 的只读访问。
- 对于 CLI 和 Rust 示例，需要用于 Taira 或生成的[本地网络](/zh-hans/get-started/launch-iroha.md)的客户端配置。
- 对于 Rust 示例，需要一个固定到与目标网络相同的 Iroha 源代码修订版本的项目。
- 对于 SDK 示例，需要该修订版本的 `@iroha/iroha-js` 或 `iroha_python`。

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

可用函数包括 `count`、`sum`、`min`、`max`、`avg` 和 `distinct_count`。一个聚合最多接受 8 个 `group_by` 字段和 16 个指标。聚合和 `include_total` 会扫描完整的匹配集，因此仅在需要时才请求它们。`total` 和 `count` 是精确的；`avg` 会按六位小数或总和的小数位数（取较大者）向零舍入。

`POST …/query` 以 JSON 对象的形式接受相同的控制参数。其 `filter` 也可以使用由程序构造的 JSON 形式：带有 `op`（`and`、`or`、`not`、`eq`、`ne`、`lt`、`lte`、`gt`、`gte`、`in`、`nin`、`exists` 或 `is_null`）和 `args` 的节点。JSON 形式中的小数是精确的字符串，例如 `"10.5"`。

### 2. 使用 CLI 过滤和批量读取 {#_2-filter-and-batch-with-the-cli}

CLI 的 `list` 命令以选项形式接受相同的控制参数：

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

比较运算符包括 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]` 和 `not in [...]`；`exists(field)`、`field is null` 和 `field is not null` 用于测试字段是否存在。可以使用 `and`、`or`、`not` 和括号将它们组合起来。`metadata.<key>` 表示单个元数据条目；对于不是标识符的路径段（例如 `display-name`），请用反引号括起来。小数是精确的，因此 `10.5` 和 `"10.5"` 是相同的字面量。`!=` 和 `not in` 也会匹配缺少该字段的行。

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

集合排序键接受已声明的字段和 `metadata.<key>`；在键前加上 `-` 表示降序排序。在升序排序中，没有该键的行会排在最前面，且值相同时按行标识排序，因此请使用在整个集合中一致填充的键。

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

`next_cursor` 是一个不透明的键集位置，与其集合、路径、过滤条件、排序和聚合绑定。切勿解析或自行合成它，也不要搭配不同的过滤条件或排序重复使用它；Torii 会以 `invalid_cursor` 拒绝这种情况。`limit`、`select` 和 `include_total` 可以在各页之间变化。在各页之间插入或删除行，绝不会导致后续页面重复或跳过无关的行。

### 5. 使用已签名的查询读取一条记录 {#_5-read-one-record-with-a-signed-query}

`account get` 和 `ledger asset get` 等命令发送已签名的查询来读取一条记录。`ledger query stdin` 以 JSON 形式发送任何受支持的查询，例如网络参数：

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

签名使网络可以返回只有你的账户才能读取的数据。[查询参考](/zh-hans/reference/queries.md)列出了各种查询类型。

### 6. 分页浏览交易历史 {#_6-page-through-transaction-history}

交易（`POST /v1/transactions/query`）、账户交易（`/v1/accounts/{account_id}/transactions`）、账户变动（`/v1/accounts/{account_id}/history`）、合约活动（`/v1/contracts/activity`）和合约事件（`/v1/contracts/events`）都是历史集合。行按从新到旧排列，游标保存区块坐标，因此在分页期间提交的交易绝不会导致后续页面发生偏移。历史集合拒绝自定义排序、`include_total=true` 和聚合。在过滤条件顶层的 `and` 中为 `block_height` 设置下界，可以提前结束扫描：

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

每一页都有有限的扫描预算，因此选择性高的过滤条件可能会返回较短或空白的页面，并附带 `next_cursor`；请持续跟随它，直到它为 `null`。如果扫描在能够发出安全的续接之前耗尽预算，请求会以 `query_scan_limit_exceeded` 失败。

交易行带有 `block_height` 和 `block_index`。只要列表字段中的任一元素匹配，该字段即视为匹配，因此 `asset_definition_ids = "<DEFINITION_ID>"` 会保留其显式指令（包括多重签名提案内的指令）引用了该定义的交易。合约调用产生的资产影响不会出现在此字段中。账户变动增加了 `movement_index`，因此同一笔交易的多项变动可以独立分页，并带有用于过滤的 `asset_id` 和 `asset_definition_id`。合约事件按 `block_height`、`output_index` 和 `emission_index` 排序。

### 7. 读取 Explorer 数据源 {#_7-read-explorer-feeds}

Explorer 数据源使用 `GET /v1/explorer/{collection}` 和 `POST /v1/explorer/{collection}/query`，并支持 `filter`、`select`、`limit` 和 `cursor`。可用的数据源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。它们保持固定的服务器端顺序，拒绝自定义排序、`include_total=true` 和聚合，默认每页 25 行，最多 100 行，`blocks` 则最多 1,000 行。经过过滤的页面可能为空但附带续接，且游标绑定完整的过滤条件和调用方的可见性。

成员选择器（例如账户上的 `domain`）仅用于过滤，并且只能在外层合取中使用一个字符串相等比较：

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[端点参考](/zh-hans/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors)列出了每个数据源的成员选择器。

### 8. 从 SDK 读取权限、订阅和清单 {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

有效权限行包含 `name` 和 `payload`，其中也包括从角色继承的授权。订阅计划包含 `id`、`provider`、`billing` 和 `pricing`；订阅是扁平的行，包含 `id`、`owned_by`、小写的 `status`、状态字段、`invoice` 和 `plan`。UAID 清单记录位于 `items` 中，其作用域由路径中的 UAID 限定。JavaScript、Python、Swift、Kotlin 和 C# SDKs 为集合提供相同的查询控制、分页和游标迭代器。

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
- `--filter` 和 HTTP `filter` 参数采用 Torii 的文本语法，例如 `id = "universal.universal"` 或 `exists(metadata.tier)`。JSON 谓词对象不是过滤文本，会以无效的 `filter` 失败；只有 `POST …/query` 请求体接受 JSON 形式。
- `signed_query_shape_not_admitted` 表示已签名的查询请求了列表。改用集合命令。已签名的查询接受单条记录类型和少数完整的 ID 列表。
- `query_scan_limit_exceeded` 涵盖行数、分组数和不同值数量的限制，以及无法产生安全续接的历史扫描。请缩小过滤范围，例如在历史集合上设置 `block_height` 边界。`query_capacity_exceeded` 可能表示读取超出了其获准的字节预算；请使用更小的分页或选择性更高的查询。
- 行可能会增加字段；请忽略客户端不认识的字段。
- 对于未签名的请求，公共节点只返回公开数据。缺少某一行可能是由于可见性规则，而不是对象不存在。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的集合查询规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [固定提交版本中的已签名查询 JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [固定提交中的共享查询语言](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [固定提交中的 CLI 集合标志](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [固定提交中的 Rust 集合读取与游标迭代器](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [固定提交版本中的 Rust 集合查询示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [查询](/zh-hans/blockchain/queries.md)
- [查询参考](/zh-hans/reference/queries.md)
- [Torii 集合端点](/zh-hans/reference/torii-endpoints.md#collection-queries)
- [事件流](/zh-hans/cookbook/stream-events.md)
- [JavaScript 与 TypeScript](/zh-hans/guide/tutorials/javascript.md)
