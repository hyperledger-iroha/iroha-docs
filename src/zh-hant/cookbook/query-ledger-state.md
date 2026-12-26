---
translation_locale: zh-hant
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# 查詢賬本狀態 {#query-ledger-state}

## 結果 {#outcome}

讀取並投影 Taira JSON 資源，然後透過 HTTP、CLI 和 SDKs 使用 Torii 集合查詢，搭配過濾、排序、伺服器端投影、聚合、分頁上限，以及不透明的 `next_cursor` 續接。您還將分頁瀏覽交易歷史和 Explorer 資料來源，並避免使用已簽名的帶型別查詢來生成清單，因為這類查詢不會對清單進行過濾、排序或投影。

## 預先條件 {#prerequisites}

- `curl`,`jq`, Node.js 24,以及電流 `iroha` CLI.
- 僅可讀的 Taira 訪問.
- 對於 CLI 範例，需要 Taira 或生成的本地網路的客戶端設定。
- 在 Rust 例子中,一個專案與目標網路相同的 Iroha 來源修改.
- 對於 SDK 範例，需要該修訂版本的 `@iroha/iroha-js` 或 `iroha_python`。

## 步驟 {#steps}

### 1. 頁面透過一個公共資源 Taira {#_1-page-through-a-public-taira-resource}

資源路線對於儀錶板和煙霧檢查是有用的.請 JSON,連結每個頁面,並在檢查響應後僅投影應用程式需要的欄位.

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

這個 HTTP 介面以 `limit` 和不透明的 `next_cursor` 進行分頁；請將其原封不動地作為 `cursor` 傳回，直到它為 `null`。只有在您請求 `include_total=true` 時才會出現 `total`，而這需要付出完整掃描的成本。

### 2. 使用 CLI 篩選集合 {#_2-filter-a-collection-with-the-cli}

CLI 會將篩選條件、投影和分頁大小傳送到集合端點，並列印一頁 `{items, next_cursor}`。加上 `--all` 即可持續追蹤 `next_cursor`，直到它為 `null`。

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

篩選發生在分頁之前。每個集合只接受自己的欄位；未知的欄位會返回 `invalid_filter`，而不是不匹配任何內容。

過濾表達式的寫法類似 SQL 的 `WHERE` 子句：

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

比較運算子包括 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]` 和 `not in [...]`；`exists(field)`、`field is null` 和 `field is not null` 用於測試欄位是否存在。可以使用 `and`、`or`、`not` 和括號將它們組合起來。`metadata.<key>` 表示單個中繼資料條目；對於不是識別碼的路徑段（例如 `display-name`），請用反引號括起來。小數是精確的，因此 `10.5` 和 `"10.5"` 是相同的字面值。`!=` 和 `not in` 也會匹配缺少該欄位的行。

每個集合 `list` 命令（包括 `ledger asset list`、`tx list` 和 `explorer` 命令）都接受相同的旗標：`--filter`（別名 `--where`）、`--sort`、`--select`、`--limit`、`--cursor`、`--all` 和 `--include-total`。使用 `-o jsonl` 時，`--all` 會在每頁到達時逐行列印每一行資料：

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. 根據穩定的後設資料金鑰進行排序 {#_3-sort-by-a-stable-metadata-key}

集合排序鍵接受已宣告的欄位和 `metadata.<key>`；在鍵前加上 `-` 表示降冪排序。在升冪排序中，沒有該鍵的資料列會排在最前面，且值相同時依資料列身分排序，因此請使用在整個集合中一致填入的鍵。

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` 是伺服器端投影：`--select id,metadata` 只回傳這些欄位，而未知的欄位會回傳 `invalid_select`。每個選定欄位都保留其在完整行中的 JSON 路徑，因此在資產定義上使用 `select=id,alias_binding.status` 會得到 `{"id": …, "alias_binding": {"status": …}}`，行中缺少的欄位則為 `null`。已簽名的帶型別查詢總是回傳完整的條目，因此請如上所示，使用 `jq` 或 JavaScript 在用戶端投影其結果。

### 4. 讓 Rust 回覆器遵循不透明的線索. {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` 設定分頁大小。`list` 返回的迭代器只會在目前頁面被讀取完畢後，才使用伺服器的 `next_cursor` 請求下一頁，而 `take` 會限制邏輯結果的數量。這裡的 `client` 是一個 `iroha::blocking::Client`。

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` 回傳一頁結果及其 `next_cursor`。`iroha::collections` 重新匯出了 Torii 的共享查詢語言，因此以 `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` 構造的過濾條件，其渲染和驗證方式與 Torii 的解析完全一致。非同步的 `iroha::client::Client` 具有相同的方法；其 `list` 回傳一個串流，可透過 `TryStreamExt::try_next` 讀取。

`next_cursor` 是一個不透明的鍵集位置，與其集合、路徑、過濾條件、排序和聚合繫結。切勿解析或自行合成它，也不要搭配不同的過濾條件或排序重複使用它；Torii 會以 `invalid_cursor` 拒絕這種情況。`limit`、`select` 和 `include_total` 可以在各頁之間變化。在各頁之間插入或刪除行，絕不會導致後續頁面重複或跳過無關的行。

### 5. 傳送 JSON 查詢並聚合行 {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` 以 JSON 物件的形式接受相同的控制參數。其 `filter` 也可以使用由程式構造的 JSON 形式：帶有 `op`（`and`、`or`、`not`、`eq`、`ne`、`lt`、`lte`、`gt`、`gte`、`in`、`nin`、`exists` 或 `is_null`）和 `args` 的節點。JSON 形式中的小數是精確的字串，例如 `"10.5"`。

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

只有 `POST` 接受 `aggregate`，它會對過濾後的行進行分組，且不能與 `select` 組合使用。`having` 用於過濾分組，`sort` 可以使用分組欄位和指標別名：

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

可用函式包括 `count`、`sum`、`min`、`max`、`avg` 和 `distinct_count`。一個聚合最多接受 8 個 `group_by` 欄位和 16 個指標。聚合和 `include_total` 會掃描完整的匹配集，因此僅在需要時才請求它們。`total` 和 `count` 是精確的；`avg` 會按六位小數或總和的小數位數（取較大者）向零舍入。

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

Explorer 資料來源使用 `GET /v1/explorer/{collection}` 和 `POST /v1/explorer/{collection}/query`，並支援 `filter`、`select`、`limit` 和 `cursor`。可用的資料來源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。它們保持固定的伺服器端順序，拒絕自訂排序、`include_total=true` 和聚合，預設每頁 25 行，最多 100 行。經過過濾的頁面可能為空但附帶續接，且游標繫結完整的過濾條件和呼叫方的可見性。

成員選擇器（例如帳戶上的 `domain`）僅用於過濾，並且只能在外層合取中使用一個字串相等比較：

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[端點參考](/zh-hant/reference/torii-endpoints.md#collection-queries)列出了每個資料來源的成員選擇器。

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

確切域名過濾器應該只返回 `universal.universal`. 驗證結果,而不是單獨計算成功的 CLI 出口:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

對於分頁的應用程式查詢，還要測試 ID 不會跨頁重複、所請求的邏輯上限從未被超過，以及被拒絕的游標會從有記錄的檢查點重新開始。

## 解決問題 {#troubleshooting}

- 一個單一查詢不接受可重複過濾器,排序,頁面化或搜尋引數.在需要這些控制時使用相應的列表查詢.
- `limit` 是分頁大小，而不是結果總數：最小為 1，最大為節點的 `torii.app_api_max_list_limit`（預設 500）；Torii 的預設值是 100。若要讀取更多，請追蹤 `next_cursor`、使用 `--all` 或 SDK 迭代器。
- `invalid_cursor` 表示游標格式錯誤，或屬於不同的集合、路徑、過濾條件、排序或聚合。請重新開始查詢；不要嘗試修復這個不透明的值。
- 選擇性高的篩選條件可能返回較短或空白的頁面，並附帶非空的 `next_cursor`。請持續追蹤它，直到它為 `null`。
- `--filter` 和 HTTP `filter` 參數採用 Torii 的文字語法，例如 `id = "universal.universal"` 或 `exists(metadata.tier)`。JSON 謂詞物件不是過濾文字，會以無效的 `filter` 失敗；只有 `POST …/query` 請求主體接受 JSON 形式。
- 帶有位置資訊（例如 `(column 17)`）的 `invalid_filter` 指向一個語法錯誤。請使用 `and`、`or` 和 `not`，而不是 `&&`、`||` 和 `!`；為文字值加上引號，並用反引號括起 `display-name` 之類的路徑段。
- 對於未知的集合欄位，`details.expected` 會列出可接受的欄位；如果存在 `details.hint`，它會建議一個相似的名稱或 `metadata.<key>` 路徑。對於未知的參數或請求主體成員，`invalid_query` 會列出可接受的名稱。CLI 會列印這些提示，並在遇到無效旗標和 Torii 的 `invalid_*` 拒絕時以狀態碼 `4` 退出。
- `query_scan_limit_exceeded` 涵蓋行數、分組數和不同值數量的限制，以及無法產生安全續接的歷史掃描。請縮小過濾範圍，例如在歷史集合上設定 `block_height` 邊界。`query_capacity_exceeded` 可能表示讀取超出了其獲准的位元組預算；請使用更小的分頁或選擇性更高的查詢。
- 行可能會增加欄位；請忽略用戶端不認識的欄位。
- 範圍廣且無上限的查詢會增加對等節點的工作量和客戶端記憶體用量。請設定適合使用端的邏輯上限和分頁大小。
- 已簽署的 `/v1/query` 不是列表 API。它只接受單一查詢和少數不帶篩選的可迭代查詢起點，並以 `signed_query_shape_not_admitted` 拒絕其他查詢，例如 `FindDomains` 或 `FindAssetDefinitions`。集合端點、CLI `list` 命令和 SDK 集合讀取器共用同一套篩選、排序和游標語法。

## 來源及相關檔案 {#source-and-related-docs}

- [固定提交中的 Torii 集合查詢規範](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [固定提交中的共享查詢語言](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [固定提交中的 CLI 集合旗標](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [固定提交中的 Rust 集合讀取與游標迭代器](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [固定提交中的已簽署查詢准入規則](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [查詢](/zh-hant/blockchain/queries.md)
- [查詢參考](/zh-hant/reference/queries.md)
- [Torii 集合端點](/zh-hant/reference/torii-endpoints.md#collection-queries)
- [事件流](/zh-hant/cookbook/stream-events.md)
- [JavaScript 和 TypeScript](/zh-hant/guide/tutorials/javascript.md)
