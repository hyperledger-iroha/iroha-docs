---
translation_locale: zh-hans
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# 查询账本状态 {#query-ledger-state}

## 结果 {#outcome}

读取并投影 Taira JSON 资源，然后通过 HTTP、CLI 和 SDKs 使用 Torii 集合查询，搭配过滤、排序、服务器端投影、聚合、分页上限，以及不透明的 `next_cursor` 续接。您还将分页浏览交易历史和 Explorer 数据源，并避免使用已签名的带类型查询来生成列表，因为这类查询不会对列表进行过滤、排序或投影。

## 预先条件 {#prerequisites}

- `curl`,`jq`, Node.js 24,以及电流 `iroha` CLI.
- 仅可读的 Taira 访问.
- 对于 CLI 示例，需要 Taira 或生成的本地网络的客户端配置。
- 在 Rust 例子中,一个项目与目标网络相同的 Iroha 来源修改.
- 对于 SDK 示例，需要该修订版本的 `@iroha/iroha-js` 或 `iroha_python`。

## 步骤 {#steps}

### 1. 页面通过一个公共资源 Taira {#_1-page-through-a-public-taira-resource}

资源路线对于仪表板和烟雾检查是有用的.请 JSON,链接每个页面,并在检查响应后仅投影应用程序需要的字段.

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

这个 HTTP 接口以 `limit` 和不透明的 `next_cursor` 进行分页；请将其原封不动地作为 `cursor` 传回，直到它为 `null`。只有在您请求 `include_total=true` 时才会出现 `total`，而这需要付出全量扫描的代价。

### 2. 使用 CLI 过滤集合 {#_2-filter-a-collection-with-the-cli}

CLI 会将过滤条件、投影和分页大小发送到集合端点，并打印一页 `{items, next_cursor}`。加上 `--all` 即可持续跟随 `next_cursor`，直到它为 `null`。

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

过滤发生在分页之前。每个集合只接受自己的字段；未知的字段会返回 `invalid_filter`，而不是不匹配任何内容。

过滤表达式的写法类似 SQL 的 `WHERE` 子句：

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

比较运算符包括 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]` 和 `not in [...]`；`exists(field)`、`field is null` 和 `field is not null` 用于测试字段是否存在。可以使用 `and`、`or`、`not` 和括号将它们组合起来。`metadata.<key>` 表示单个元数据条目；对于不是标识符的路径段（例如 `display-name`），请用反引号括起来。小数是精确的，因此 `10.5` 和 `"10.5"` 是相同的字面量。`!=` 和 `not in` 也会匹配缺少该字段的行。

每个集合 `list` 命令（包括 `ledger asset list`、`tx list` 和 `explorer` 命令）都接受相同的标志：`--filter`（别名 `--where`）、`--sort`、`--select`、`--limit`、`--cursor`、`--all` 和 `--include-total`。使用 `-o jsonl` 时，`--all` 会在每页到达时逐行打印每一行数据：

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. 根据稳定的元数据密钥进行排序 {#_3-sort-by-a-stable-metadata-key}

集合排序键接受已声明的字段和 `metadata.<key>`；在键前加上 `-` 表示降序排序。在升序排序中，没有该键的行会排在最前面，且值相同时按行标识排序，因此请使用在整个集合中一致填充的键。

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` 是服务器端投影：`--select id,metadata` 只返回这些字段，而未知的字段会返回 `invalid_select`。每个选定字段都保留其在完整行中的 JSON 路径，因此在资产定义上使用 `select=id,alias_binding.status` 会得到 `{"id": …, "alias_binding": {"status": …}}`，行中缺少的字段则为 `null`。已签名的带类型查询总是返回完整的条目，因此请如上所示，使用 `jq` 或 JavaScript 在客户端投影其结果。

### 4. 让 Rust 回复器遵循不透明的线索. {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` 设置分页大小。`list` 返回的迭代器只会在当前页面被读取完毕后，才使用服务器的 `next_cursor` 请求下一页，而 `take` 会限制逻辑结果的数量。这里的 `client` 是一个 `iroha::blocking::Client`。

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` 返回一页结果及其 `next_cursor`。`iroha::collections` 重新导出了 Torii 的共享查询语言，因此以 `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` 构造的过滤条件，其渲染和验证方式与 Torii 的解析完全一致。异步的 `iroha::client::Client` 具有相同的方法；其 `list` 返回一个流，可通过 `TryStreamExt::try_next` 读取。

`next_cursor` 是一个不透明的键集位置，与其集合、路径、过滤条件、排序和聚合绑定。切勿解析或自行合成它，也不要搭配不同的过滤条件或排序重复使用它；Torii 会以 `invalid_cursor` 拒绝这种情况。`limit`、`select` 和 `include_total` 可以在各页之间变化。在各页之间插入或删除行，绝不会导致后续页面重复或跳过无关的行。

### 5. 发送 JSON 查询并聚合行 {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` 以 JSON 对象的形式接受相同的控制参数。其 `filter` 也可以使用由程序构造的 JSON 形式：带有 `op`（`and`、`or`、`not`、`eq`、`ne`、`lt`、`lte`、`gt`、`gte`、`in`、`nin`、`exists` 或 `is_null`）和 `args` 的节点。JSON 形式中的小数是精确的字符串，例如 `"10.5"`。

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

只有 `POST` 接受 `aggregate`，它会对过滤后的行进行分组，且不能与 `select` 组合使用。`having` 用于过滤分组，`sort` 可以使用分组字段和指标别名：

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

可用函数包括 `count`、`sum`、`min`、`max`、`avg` 和 `distinct_count`。一个聚合最多接受 8 个 `group_by` 字段和 16 个指标。聚合和 `include_total` 会扫描完整的匹配集，因此仅在需要时才请求它们。`total` 和 `count` 是精确的；`avg` 会按六位小数或总和的小数位数（取较大者）向零舍入。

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

Explorer 数据源使用 `GET /v1/explorer/{collection}` 和 `POST /v1/explorer/{collection}/query`，并支持 `filter`、`select`、`limit` 和 `cursor`。可用的数据源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。它们保持固定的服务器端顺序，拒绝自定义排序、`include_total=true` 和聚合，默认每页 25 行，最多 100 行。经过过滤的页面可能为空但附带续接，且游标绑定完整的过滤条件和调用方的可见性。

成员选择器（例如账户上的 `domain`）仅用于过滤，并且只能在外层合取中使用一个字符串相等比较：

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[端点参考](/zh-hans/reference/torii-endpoints.md#collection-queries)列出了每个数据源的成员选择器。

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

确切域名过滤器应该只返回 `universal.universal`. 验证结果,而不是单独计算成功的 CLI 出口:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

对于分页的应用程序查询，还要测试 ID 不会跨页重复、所请求的逻辑上限从未被超过，以及被拒绝的游标会从有记录的检查点重新开始。

## 解决问题 {#troubleshooting}

- 一个单一查询不接受可重复过滤器,排序,页面化或搜索参数.在需要这些控制时使用相应的列表查询.
- `limit` 是分页大小，而不是结果总数：最小为 1，最大为节点的 `torii.app_api_max_list_limit`（默认 500）；Torii 的默认值是 100。若要读取更多，请跟随 `next_cursor`、使用 `--all` 或 SDK 迭代器。
- `invalid_cursor` 表示游标格式错误，或属于不同的集合、路径、过滤条件、排序或聚合。请重新开始查询；不要尝试修复这个不透明的值。
- 选择性高的过滤条件可能返回较短或空白的页面，并附带非空的 `next_cursor`。请持续跟随它，直到它为 `null`。
- `--filter` 和 HTTP `filter` 参数采用 Torii 的文本语法，例如 `id = "universal.universal"` 或 `exists(metadata.tier)`。JSON 谓词对象不是过滤文本，会以无效的 `filter` 失败；只有 `POST …/query` 请求体接受 JSON 形式。
- 带有位置信息（例如 `(column 17)`）的 `invalid_filter` 指向一个语法错误。请使用 `and`、`or` 和 `not`，而不是 `&&`、`||` 和 `!`；为文本值加上引号，并用反引号括起 `display-name` 之类的路径段。
- 对于未知的集合字段，`details.expected` 会列出可接受的字段；如果存在 `details.hint`，它会建议一个相似的名称或 `metadata.<key>` 路径。对于未知的参数或请求体成员，`invalid_query` 会列出可接受的名称。CLI 会打印这些提示，并在遇到无效标志和 Torii 的 `invalid_*` 拒绝时以状态码 `4` 退出。
- `query_scan_limit_exceeded` 涵盖行数、分组数和不同值数量的限制，以及无法产生安全续接的历史扫描。请缩小过滤范围，例如在历史集合上设置 `block_height` 边界。`query_capacity_exceeded` 可能表示读取超出了其获准的字节预算；请使用更小的分页或选择性更高的查询。
- 行可能会增加字段；请忽略客户端不认识的字段。
- 范围广且无上限的查询会增加对等节点的工作量和客户端内存用量。请设置适合使用方的逻辑上限和分页大小。
- 已签名的 `/v1/query` 不是列表 API。它只接受单一查询和少数不带过滤的可迭代查询起点，并以 `signed_query_shape_not_admitted` 拒绝其他查询，例如 `FindDomains` 或 `FindAssetDefinitions`。集合端点、CLI `list` 命令和 SDK 集合读取器共用同一套过滤、排序和游标语法。

## 来源及相关文件 {#source-and-related-docs}

- [固定提交中的 Torii 集合查询规范](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [固定提交中的共享查询语言](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [固定提交中的 CLI 集合标志](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [固定提交中的 Rust 集合读取与游标迭代器](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [固定提交中的已签名查询准入规则](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [查询](/zh-hans/blockchain/queries.md)
- [查询参考](/zh-hans/reference/queries.md)
- [Torii 集合端点](/zh-hans/reference/torii-endpoints.md#collection-queries)
- [事件流](/zh-hans/cookbook/stream-events.md)
- [JavaScript 和 TypeScript](/zh-hans/guide/tutorials/javascript.md)
