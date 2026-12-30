---
translation_locale: zh-hans
translation_source: /blockchain/queries.md
translation_source_hash: 401de330cd8ea2eab9e68322ec2528db106707651f92058c21ac49920efb786f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 查询 {#queries}

事件订阅者和过滤器可以跟踪区块链状态的变化。如果需要直接查看当前状态，使用查询。

查询是类似指令的小型对象。将查询发送到 Iroha 对等节点，即可从其当前的世界状态视图获取详细信息。

读取方式有两种：

| 方式 | 用途 | 工作原理 |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| 集合路由 | 应用程序、仪表板和脚本中的列表 | 通过 `/v1/...` 路由返回 JSON，支持过滤器、排序和分页游标 |
| 签名的账本查询 | 一个确切的对象，或者在 Rust 或智能合约中获得带类型的结果 | `FindAccountById` 等带类型的查询，由账户签名 |

两者都读取某个对等节点在其最新已应用区块之后的状态。查询从不更改账本，也不收取费用。

网络可能会公开其他信息。但只有可查询的世界状态信息才保证在每个 Iroha 网络上都可用。

每个 Iroha 部署都可能提供其他信息。例如，是否提供遥测数据取决于网络管理员。是否要分配处理能力来跟踪工作，而不是将其用于实际工作，完全由他们决定。相比之下，某些功能始终是必需的，例如能够访问自己的账户余额。

集合路由可以在一次请求中，在对等节点一侧对结果进行[过滤](#filters)、[排序](#sorting)和[分页](#pagination)。

查询返回的内容取决于为其签名的账户。每个已注册的账户都可以读取自己的数据。有些查询会列出整个账本，需要 `CanReadAllLedgerData` 权限。[查询参考](/zh-hans/reference/queries.md)说明了每个查询的访问规则。

## 在 Taira 上试用 {#try-it-on-taira}

Taira 通过 JSON 为常见资源提供只读的查询辅助接口。在接入 SDK 之前，使用它们练习分页和响应处理：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

对于应用诊断，将这些冒烟检查与已签名交易的测试分开。只读查询失败时，通常应先检查端点可用性、网络可达性或路由兼容性，然后再检查签名者的设置。

## 创建查询 {#create-a-query}

要读取列表，用 `ListQuery` 描述它，并指定集合。本示例读取客户端账户所拥有的资产定义：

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

要读取一个对象，或获取带类型的 Rust 值，则发送账本查询。*单值*查询返回一个值，*可迭代*查询返回多个值：

```rust
let parameters = client.client().query_single(FindParameters)?;

for trigger in client.client().query(FindActiveTriggerIds).execute()? {
    println!("{}", trigger?);
}
```

对于应用中的列表，请使用 [Torii 集合查询](/zh-hans/cookbook/query-ledger-state.md)，它们提供筛选、排序、字段选择、聚合和游标分页。已签名的 `POST /v1/query` 接受单项查询以及十种可迭代查询的起始请求。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1` 和 `FindAssetEscrowsByAssetDefinitionV1` 要求使用临时游标模式，该模式只返回第一批结果，不提供续接。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1` 和 `FindAssetFiLinkV1` 还接受存储游标。这十种查询都要求使用全匹配谓词、有界计数和零偏移量，且不按元数据排序。对于其他任何可迭代查询形式，Torii 都会以 HTTP 400 `query_validation_failed` 拒绝，并返回一条以 `signed_query_shape_not_admitted` 开头的消息，其中会指明该查询并列出集合端点。下方目录还涵盖链上执行所使用的查询；某个查询出现在此处，并不意味着已签名的 `/v1/query` 接受它。

其他 SDK 提供相同的集合读取功能；参见[语言指南](/zh-hans/guide/tutorials/index.md)。在命令行中，使用 `list` 和 `get` 子命令，例如 `iroha ledger asset list`。

## 分页 {#pagination}

集合路由每次返回一页。`limit` 设置每页大小。如果还有更多行，响应中会包含 `next_cursor`。使用相同的过滤器和排序顺序，将其原样发回，即可获取下一页。仅当 `next_cursor` 不存在时才停止：即使后面还有更多行，某一页也可能不满，甚至为空。在 Rust 中，`client.list(...)` 会替你跟随游标，而 `client.list_page(...)` 返回单独一页。

除非你通过 `include_total` 请求，否则响应不包含总数。计数需要读取每个匹配的行，因此对于大型集合应避免使用。

签名的可迭代查询以批次形式返回结果，默认每批 100 项。迭代器在需要时请求下一批。使用 `with_fetch_size` 更改批次大小（最大 10,000）。签名的可迭代查询不接受过滤器、排序顺序或偏移量。

## 过滤器 {#filters}

创建查询时，可以使用过滤器，只返回与指定过滤器匹配的结果。

集合过滤器对字段进行比较，并使用 `and`、`or` 和 `not` 组合这些比较。其文本形式与 SQL 的 `WHERE` 子句类似，可用于路由的 `filter` 参数和 CLI 的 `--filter` 选项：

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| 文本 | Rust | 匹配内容 |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`、`a != 1` | `field("a").eq(1)`、`.ne(1)` | 等于、不等于 |
| `a < 1`、`a <= 1`、`a > 1`、`a >= 1` | `.lt(1)`、`.lte(1)`、`.gt(1)`、`.gte(1)` | 更小或更大的值 |
| `a in [1, 2]`、`a not in [1, 2]` | `.is_in([1, 2])`、`.not_in([1, 2])` | 多个值中的一个，或都不是 |
| `a is null`、`a is not null` | `.is_null()`、`.is_not_null()` | 不存在或存在的值 |
| `exists(a)` | `.exists()` | 具有该字段的对象 |

使用 `metadata.<key>` 按[元数据](/zh-hans/blockchain/metadata.md)值进行过滤。

## 排序 {#sorting}

集合路由按其支持的字段排序。添加多个键可以在值相同时进一步排序，在键前加上 `-` 表示降序，例如 `sort=-quantity,id`。交易等历史集合始终先返回最新的行，并且不接受排序顺序。

## 参考 {#reference}

有关现有查询的详细信息，参见[现有查询列表](/zh-hans/reference/queries.md)。
