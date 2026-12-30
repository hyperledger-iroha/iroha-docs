---
translation_locale: zh-hant
translation_source: /blockchain/queries.md
translation_source_hash: 401de330cd8ea2eab9e68322ec2528db106707651f92058c21ac49920efb786f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 查詢 {#queries}

事件訂閱者與篩選器可以追蹤區塊鏈狀態的變更。如果需要直接檢視目前的狀態，請使用查詢。

查詢是類似指令的小型物件。將查詢傳送至 Iroha 對等節點，即可從該節點目前的世界狀態檢視取得詳細資料。

有兩種讀取方式：

| 方式 | 用途 | 運作方式 |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| 集合路由 | 應用程式、儀表板與指令碼中的清單 | 透過 `/v1/...` 路由傳輸的 JSON，具有篩選條件、排序與頁面游標 |
| 已簽署的帳本查詢 | 單一確切物件，或在 Rust 或智慧合約中取得具型別的結果 | 由帳戶簽署的具型別查詢，例如 `FindAccountById` |

兩者都會讀取某個對等節點在套用最新區塊之後的狀態。查詢絕不會變更帳本，也不收取費用。

網路可能會公開其他資訊。只有可查詢的世界狀態資訊，才保證能在每個 Iroha 網路上使用。

每個 Iroha 部署都可能提供其他資訊。例如，是否提供遙測資料由網路管理員決定。他們可以完全自行決定，是否要將處理能力用於追蹤工作，而不是用於實際工作。相較之下，某些功能則是一律必備的，例如存取您的帳戶餘額。

集合路由可以在一次請求中，於對等節點端對結果進行[篩選](#filters)、[排序](#sorting)與[分頁](#pagination)。

查詢回傳的內容取決於簽署查詢的帳戶。每個已註冊的帳戶都可以讀取自己的資料。部分查詢會列出整個帳本，需要 `CanReadAllLedgerData` 權限。[查詢參考](/zh-hant/reference/queries.md)列出了每個查詢的存取規則。

## 在 Taira 上試用 {#try-it-on-taira}

Taira 透過 JSON 為常用資源提供唯讀的查詢輔助路由。在接入 SDK 之前，可以先用這些路由練習分頁與回應處理：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

進行應用程式診斷時，請將這些冒煙檢查與已簽署交易的測試分開。唯讀查詢失敗時，通常應先懷疑端點可用性、網路連線能力或路由相容性，然後才是簽署者設定。

## 建立查詢 {#create-a-query}

若要讀取清單，請以 `ListQuery` 描述並指名集合。此範例會讀取用戶端帳戶所擁有的資產定義：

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

若要讀取單一物件，或取得具型別的 Rust 值，請傳送帳本查詢。*單一值*查詢會回傳一個值，*可迭代*查詢則會回傳多個值：

```rust
let parameters = client.client().query_single(FindParameters)?;

for trigger in client.client().query(FindActiveTriggerIds).execute()? {
    println!("{}", trigger?);
}
```

對於應用中的清單，請使用 [Torii 集合查詢](/zh-hant/cookbook/query-ledger-state.md)，它們提供篩選、排序、欄位選擇、聚合和游標分頁。已簽名的 `POST /v1/query` 接受單項查詢以及十種可迭代查詢的起始請求。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1` 和 `FindAssetEscrowsByAssetDefinitionV1` 要求使用臨時游標模式，該模式只回傳第一批結果，不提供續接。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1` 和 `FindAssetFiLinkV1` 還接受儲存游標。這十種查詢都要求使用全匹配謂詞、有界計數和零偏移量，且不按中繼資料排序。對於其他任何可迭代查詢形式，Torii 都會以 HTTP 400 `query_validation_failed` 拒絕，並回傳一條以 `signed_query_shape_not_admitted` 開頭的訊息，其中會指明該查詢並列出集合端點。下方目錄還涵蓋鏈上執行所使用的查詢；某個查詢出現在此處，並不意味著已簽名的 `/v1/query` 接受它。

其他 SDK 也提供相同的集合讀取功能；請參閱[程式語言指南](/zh-hant/guide/tutorials/index.md)。在命令列中，請使用 `list` 與 `get` 子命令，例如 `iroha ledger asset list`。

## 分頁 {#pagination}

集合路由一次回傳一頁。`limit` 設定頁面大小。如果還有更多資料列，回應會包含 `next_cursor`。將其原封不動地傳回，並使用相同的篩選條件與排序方式，即可取得下一頁。只有在沒有 `next_cursor` 時才停止：即使後面還有更多資料列，某一頁也可能較短，甚至是空的。在 Rust 中，`client.list(...)` 會為您跟隨游標，而 `client.list_page(...)` 則回傳單一頁面。

除非您要求 `include_total`，否則回應不包含總數。計數會讀取每一個相符的資料列，因此請避免對大型集合使用。

已簽署的可迭代查詢會分批回傳結果，預設每批 100 個項目。迭代器會在需要時請求下一批。使用 `with_fetch_size` 變更批次大小（最多 10,000）。已簽署的可迭代查詢不接受篩選條件、排序方式或位移。

## 篩選條件 {#filters}

建立查詢時，可以使用篩選條件，只回傳符合所指定條件的結果。

集合篩選條件會比較欄位，並以 `and`、`or` 與 `not` 組合各項比較。其文字形式讀起來就像 SQL 的 `WHERE` 子句，可用於路由的 `filter` 參數與 CLI 的 `--filter` 選項：

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| 文字 | Rust | 相符項目 |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`、`a != 1` | `field("a").eq(1)`、`.ne(1)` | 等於、不等於 |
| `a < 1`、`a <= 1`、`a > 1`、`a >= 1` | `.lt(1)`、`.lte(1)`、`.gt(1)`、`.gte(1)` | 較小或較大的值 |
| `a in [1, 2]`、`a not in [1, 2]` | `.is_in([1, 2])`、`.not_in([1, 2])` | 數個值之一，或皆非 |
| `a is null`、`a is not null` | `.is_null()`、`.is_not_null()` | 不存在或存在的值 |
| `exists(a)` | `.exists()` | 具有該欄位的物件 |

使用 `metadata.<key>` 依[中繼資料](/zh-hant/blockchain/metadata.md)值進行篩選。

## 排序 {#sorting}

集合路由會依其支援的欄位排序。加入多個鍵可決定同值項目的順序；在鍵的前面加上 `-` 則表示遞減順序，例如 `sort=-quantity,id`。交易等歷史集合一律先回傳最新的資料列，且不接受排序方式。

## 參考 {#reference}

如需詳細資訊，請參閱[現有查詢清單](/zh-hant/reference/queries.md)。
