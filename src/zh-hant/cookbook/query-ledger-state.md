---
translation_locale: zh-hant
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 查詢帳本狀態 {#query-ledger-state}

## 成果 {#outcome}

使用篩選、排序、欄位選取與分頁，讀取網域、帳戶、資產、NFT 與交易。您將透過 HTTP、CLI 與 Rust 使用相同的查詢語言，並以已簽署的查詢讀取單一記錄。

## 先決條件 {#prerequisites}

- `curl`、`jq`、Node.js 24，以及目前的 `iroha` CLI。
- 唯讀的 Taira 存取。
- CLI 與 Rust 範例需要適用於 Taira 或所產生[本機網路](/zh-hant/get-started/launch-iroha.md)的用戶端設定。
- Rust 範例需要一個固定於與目標網路相同 Iroha 原始碼修訂版的專案。
- 對於 SDK 範例，需要該修訂版本的 `@iroha/iroha-js` 或 `iroha_python`。

## 步驟 {#steps}

### 1. 分頁瀏覽公開的 Taira 資源 {#_1-page-through-a-public-taira-resource}

每個集合都接受相同的控制項：

| 控制項 | 範例 | 意義 |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | 要保留的資料列，寫法類似 SQL 的 `WHERE` 子句 |
| `sort` | `-quantity,id` | 排序鍵；`-` 表示遞減排序 |
| `select` | `id,name` | 要回傳的欄位 |
| `limit` | `50` | 每頁的資料列數；預設為 100，而節點預設最多允許 500 |
| `cursor` | 前一個 `next_cursor` | 從某一頁之後繼續 |
| `include_total` | `true` | 同時回傳相符資料列的確切數量 |

一頁包含 `items` 與 `next_cursor`。持續讀取頁面，直到 `next_cursor` 為 `null`。頁面可能不足一頁，甚至是空的，但仍帶有游標。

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

計算總數需要完整掃描，因此只有在要顯示總數時才應要求取得。

較長的篩選條件更適合放在 `POST` 本文中。`POST` 也可以將資料列分組，並計算每組的總計。下列範例會計算每個擁有者的網域數量：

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

可用函式包括 `count`、`sum`、`min`、`max`、`avg` 和 `distinct_count`。一個聚合最多接受 8 個 `group_by` 欄位和 16 個指標。聚合和 `include_total` 會掃描完整的匹配集，因此僅在需要時才請求它們。`total` 和 `count` 是精確的；`avg` 會按六位小數或總和的小數位數（取較大者）向零舍入。

`POST …/query` 以 JSON 物件的形式接受相同的控制參數。其 `filter` 也可以使用由程式構造的 JSON 形式：帶有 `op`（`and`、`or`、`not`、`eq`、`ne`、`lt`、`lte`、`gt`、`gte`、`in`、`nin`、`exists` 或 `is_null`）和 `args` 的節點。JSON 形式中的小數是精確的字串，例如 `"10.5"`。

### 2. 使用 CLI 篩選與批次處理 {#_2-filter-and-batch-with-the-cli}

CLI 的 `list` 命令以選項形式接受相同的控制項：

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

比較運算子包括 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]` 和 `not in [...]`；`exists(field)`、`field is null` 和 `field is not null` 用於測試欄位是否存在。可以使用 `and`、`or`、`not` 和括號將它們組合起來。`metadata.<key>` 表示單個中繼資料條目；對於不是識別碼的路徑段（例如 `display-name`），請用反引號括起來。小數是精確的，因此 `10.5` 和 `"10.5"` 是相同的字面值。`!=` 和 `not in` 也會匹配缺少該欄位的行。

`--all` 會依循所有游標。搭配 `-o jsonl` 時，它會在頁面到達時，以每列一行的方式印出：

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. 依中繼資料篩選並選取欄位 {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` 指向一個中繼資料項目。您可以依該項目篩選、排序，或將其回傳。若鍵不是單純的識別碼，應以反引號括住：

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

集合排序鍵接受已宣告的欄位和 `metadata.<key>`；在鍵前加上 `-` 表示降冪排序。在升冪排序中，沒有該鍵的資料列會排在最前面，且值相同時依資料列身分排序，因此請使用在整個集合中一致填入的鍵。

### 4. 使用 Rust 分頁 {#_4-page-from-rust}

Rust 用戶端以具型別的元件建構相同的查詢。`list_page` 會讀取一頁，而 `list` 會回傳一個迭代器，在需要時擷取後續頁面：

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

`next_cursor` 是一個不透明的鍵集位置，與其集合、路徑、過濾條件、排序和聚合繫結。切勿解析或自行合成它，也不要搭配不同的過濾條件或排序重複使用它；Torii 會以 `invalid_cursor` 拒絕這種情況。`limit`、`select` 和 `include_total` 可以在各頁之間變化。在各頁之間插入或刪除行，絕不會導致後續頁面重複或跳過無關的行。

### 5. 使用已簽署的查詢讀取單一記錄 {#_5-read-one-record-with-a-signed-query}

`account get` 與 `ledger asset get` 等命令會針對單一記錄傳送已簽署的查詢。`ledger query stdin` 會以 JSON 傳送任何受支援的查詢，例如網路參數：

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

有了簽章，網路就可以回傳只有您的帳戶才能讀取的資料。[查詢參考](/zh-hant/reference/queries.md)列出各種查詢類型。

### 6. 分頁瀏覽交易歷史 {#_6-page-through-transaction-history}

交易（`POST /v1/transactions/query`）、帳戶交易（`/v1/accounts/{account_id}/transactions`）、帳戶變動（`/v1/accounts/{account_id}/history`）、合約活動（`/v1/contracts/activity`）和合約事件（`/v1/contracts/events`）都是歷史集合。行按從新到舊排列，游標儲存區塊座標，因此在分頁期間提交的交易絕不會導致後續頁面發生偏移。歷史集合拒絕自訂排序、`include_total=true` 和聚合。在過濾條件頂層的 `and` 中為 `block_height` 設定下界，可以提前結束掃描：

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

每一頁都有有限的掃描預算，因此選擇性高的過濾條件可能會回傳較短或空白的頁面，並附帶 `next_cursor`；請持續跟隨它，直到它為 `null`。如果掃描在能夠發出安全的續接之前耗盡預算，請求會以 `query_scan_limit_exceeded` 失敗。

交易行帶有 `block_height` 和 `block_index`。只要清單欄位中的任一元素匹配，該欄位即視為匹配，因此 `asset_definition_ids = "<DEFINITION_ID>"` 會保留其顯式指令（包括多重簽名提案內的指令）引用了該定義的交易。合約呼叫產生的資產影響不會出現在此欄位中。帳戶變動增加了 `movement_index`，因此同一筆交易的多項變動可以獨立分頁，並帶有用於過濾的 `asset_id` 和 `asset_definition_id`。合約事件按 `block_height`、`output_index` 和 `emission_index` 排序。

### 7. 讀取 Explorer 資料來源 {#_7-read-explorer-feeds}

Explorer 資料來源使用 `GET /v1/explorer/{collection}` 和 `POST /v1/explorer/{collection}/query`，並支援 `filter`、`select`、`limit` 和 `cursor`。可用的資料來源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。它們保持固定的伺服器端順序，拒絕自訂排序、`include_total=true` 和聚合，預設每頁 25 行，最多 100 行，`blocks` 則最多 1,000 行。經過過濾的頁面可能為空但附帶續接，且游標繫結完整的過濾條件和呼叫方的可見性。

成員選擇器（例如帳戶上的 `domain`）僅用於過濾，並且只能在外層合取中使用一個字串相等比較：

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[端點參考](/zh-hant/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors)列出了每個資料來源的成員選擇器。

### 8. 從 SDK 讀取權限、訂閱和清單 {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

有效權限行包含 `name` 和 `payload`，其中也包括從角色繼承的授權。訂閱計劃包含 `id`、`provider`、`billing` 和 `pricing`；訂閱是扁平的行，包含 `id`、`owned_by`、小寫的 `status`、狀態欄位、`invoice` 和 `plan`。UAID 清單記錄位於 `items` 中，其作用域由路徑中的 UAID 限定。JavaScript、Python、Swift、Kotlin 和 C# SDKs 為集合提供相同的查詢控制、分頁和游標迭代器。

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

## 驗證 {#verify}

精確的網域篩選條件應只回傳 `universal.universal`。應驗證結果，而不要只以 CLI 成功結束作為依據：

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

若為應用程式的分頁查詢，還應測試 ID 不會在不同頁面重複出現，並確認程式碼會在 `next_cursor` 為 `null` 時停止。

## 疑難排解 {#troubleshooting}

- `400 invalid_query` 會列出可接受的參數名稱。每個控制項只能出現一次。
- `400 invalid_filter` 會指出語法錯誤位於第幾個字元；如果欄位未知，則會提供最接近的欄位名稱。在 shell 中，應以單引號括住整個篩選條件。
- `400 invalid_cursor` 表示篩選條件、排序或路徑在各頁之間有所變更。請從第一頁重新開始。`limit` 與 `select` 可以變更。
- `--filter` 和 HTTP `filter` 參數採用 Torii 的文字語法，例如 `id = "universal.universal"` 或 `exists(metadata.tier)`。JSON 謂詞物件不是過濾文字，會以無效的 `filter` 失敗；只有 `POST …/query` 請求主體接受 JSON 形式。
- `signed_query_shape_not_admitted` 表示已簽署的查詢要求取得清單。請改用集合命令。已簽署的查詢接受單一記錄類型與少數完整的 ID 清單。
- `query_scan_limit_exceeded` 涵蓋行數、分組數和不同值數量的限制，以及無法產生安全續接的歷史掃描。請縮小過濾範圍，例如在歷史集合上設定 `block_height` 邊界。`query_capacity_exceeded` 可能表示讀取超出了其獲准的位元組預算；請使用更小的分頁或選擇性更高的查詢。
- 行可能會增加欄位；請忽略用戶端不認識的欄位。
- 對於未簽署的請求，公開節點只會回傳公開資料。缺少某個資料列可能是可見性規則所致，而不是物件不存在。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的集合查詢規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [固定提交中的已簽署查詢 JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [固定提交中的共享查詢語言](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [固定提交中的 CLI 集合旗標](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [固定提交中的 Rust 集合讀取與游標迭代器](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [固定提交中的 Rust 集合查詢範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [查詢](/zh-hant/blockchain/queries.md)
- [查詢參考](/zh-hant/reference/queries.md)
- [Torii 集合端點](/zh-hant/reference/torii-endpoints.md#collection-queries)
- [事件流](/zh-hant/cookbook/stream-events.md)
- [JavaScript 與 TypeScript](/zh-hant/guide/tutorials/javascript.md)
