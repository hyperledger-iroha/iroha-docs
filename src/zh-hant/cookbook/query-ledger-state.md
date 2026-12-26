---
translation_locale: zh-hant
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 查詢帳本狀態 {#query-ledger-state}

## 成果 {#outcome}

使用篩選、排序、欄位選取與分頁，讀取網域、帳戶、資產、NFT 與交易。您將透過 HTTP、CLI 與 Rust 使用相同的查詢語言，並以已簽署的查詢讀取單一記錄。

## 先決條件 {#prerequisites}

- `curl`、`jq`、Node.js 24，以及目前的 `iroha` CLI。
- 唯讀的 Taira 存取。
- CLI 與 Rust 範例需要適用於 Taira 或所產生[本機網路](/zh-hant/get-started/launch-iroha.md)的用戶端設定。
- Rust 範例需要一個固定於與目標網路相同 Iroha 原始碼修訂版的專案。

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

### 2. 使用 CLI 篩選與批次處理 {#_2-filter-and-batch-with-the-cli}

CLI 的 `list` 命令以選項形式接受相同的控制項：

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

篩選條件支援 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in [...]`、`exists(...)` 與 `is null`，並可用 `and`、`or` 與 `not` 組合。字串使用雙引號。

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

### 5. 使用已簽署的查詢讀取單一記錄 {#_5-read-one-record-with-a-signed-query}

`account get` 與 `ledger asset get` 等命令會針對單一記錄傳送已簽署的查詢。`ledger query stdin` 會以 JSON 傳送任何受支援的查詢，例如網路參數：

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

有了簽章，網路就可以回傳只有您的帳戶才能讀取的資料。[查詢參考](/zh-hant/reference/queries.md)列出各種查詢類型。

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
- `signed_query_shape_not_admitted` 表示已簽署的查詢要求取得清單。請改用集合命令。已簽署的查詢接受單一記錄類型與少數完整的 ID 清單。
- `query_scan_limit_exceeded` 表示查詢讀取的資料列過多。加入 `id` 篩選條件，或移除 `include_total`。
- 對於未簽署的請求，公開節點只會回傳公開資料。缺少某個資料列可能是可見性規則所致，而不是物件不存在。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的集合查詢規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [固定提交中的已簽署查詢 JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [固定提交中的 Rust 集合查詢範例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [查詢](/zh-hant/blockchain/queries.md)
- [查詢參考](/zh-hant/reference/queries.md)
- [JavaScript 與 TypeScript](/zh-hant/guide/tutorials/javascript.md)
