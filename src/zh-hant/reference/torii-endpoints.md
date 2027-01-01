---
translation_locale: zh-hant
translation_source: /reference/torii-endpoints.md
translation_source_hash: 6334158abe5942cb2e173f44738a330c268b0572bf731a6a4477ac5f1b645366
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Torii 端點 {#torii-endpoints}

Torii 是 Iroha 3 的 HTTP、SSE 與 WebSocket 閘道。它同時提供面向帳本的 API 與維運人員端點。

目前的協定規則如下：

- 規範的二進位格式是 **Norito**
- 同時提供兩種表示形式的端點，在請求沒有 `Accept` 標頭，或只包含品質值非零的 `*/*` 或 `application/*` 範圍時，以 JSON 回應；如需 Norito，請傳送 `Accept: application/x-norito`
- 指標以 Prometheus 格式公開

使用本頁尋找某項工作所屬的路由系列、其所需的認證資訊，以及所有路由共用的規則。[Torii API 主控台](/zh-hant/reference/torii-api-console.md)列出每項已記載於文件的操作，以及其參數與結構描述。

格式細節、內容協商、配置旗標、結構描述雜湊與 Norito RPC 指引，請參閱 [Norito 參考](/zh-hant/reference/norito.md)。

## 常用端點 {#common-endpoints}

| 端點 | 格式 | 用途 |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito 或 JSON | 送出已簽署的交易；`202` 表示已准入，而非已執行 |
| `GET /v1/pipeline/transactions/status` | Norito 或 JSON | 讀取單一交易雜湊的管線狀態 |
| `POST /v1/pipeline/transactions/batch` | Norito | 在單一請求中送出多筆獨立的已簽署交易 |
| `POST /v1/pipeline/transactions/details` | Norito 或 JSON | 以已簽署的查詢讀取單一交易的完整記錄 |
| `POST /v1/fees/quote` | JSON | 為未簽署交易的費用意圖取得報價 |
| `POST /v1/query` | Norito 或 JSON | 送出已簽署的查詢 |
| `GET /v1/events/ws` | WebSocket | 訂閱事件串流 |
| `GET /v1/events/sse` | SSE | 透過 SSE 訂閱事件串流 |
| `GET /v1/blocks/stream` | WebSocket | 串流已提交的區塊 |
| `GET /v1/peers` | Norito 或 JSON | 線上的對等節點；需要維運人員簽章 |
| `GET /livez` | 文字 | 僅表示處理程序存活；不代表協定已就緒 |
| `GET /readyz` | 文字 | 當共識准入與信標保管可用時即為就緒；在緊急 Fast 啟動期間，或已設定的 ISO 20022 橋接無法持久儲存稽核記錄時回傳 `503` |
| `GET /health` | 文字 | 確認 Torii 會回應請求；不測試就緒狀態 |
|`GET /v1/api/version`|文字|標準簽署區塊的傳輸格式版本；創世之前回傳 `503`|
| `GET /status` | Norito 或 JSON | 高層級診斷狀態 |
| `GET /metrics` | Prometheus | Prometheus 抓取端點 |
| `GET /v1/schema` | JSON | 各類資料模型型別的數量，並附 64 個範例型別名稱 |
| `GET /openapi.json` | JSON | 目前啟用之 Torii HTTP 路由的 OpenAPI 文件 |
| `GET /v1/parameters` | JSON | 節點參數快照 |
| `GET /v1/node/capabilities` | JSON | 節點能力與資料模型的中繼資料 |
| `GET /v1/accounts/capabilities` | JSON | 網路身分與簽署演算法，無須帳戶即可讀取 |
| `GET /v1/time/now` | JSON | 網路時間快照，包含偏移量與信賴度 |
| `GET /v1/time/status` | JSON | 時間同步診斷資料；需要維運人員簽章 |

共識准入可用時，`/readyz` 會回傳 `Ready`。當共識驅動程式不存在或已停止、節點以緊急 Fast 模式執行，或已啟用的 ISO 20022 橋接服務無法持久保存其稽核記錄時，則會回傳 `503`。請使用 `/readyz` 控管流量，並使用 `/livez` 決定是否重新啟動。

SSE 路由會回應 `Accept: text/event-stream`：

```http
Accept: text/event-stream
```

只接受其他媒體類型的請求會遭到拒絕，並回傳 `406`。如果無法開啟串流，例如因為身分驗證失敗，Torii 會回傳一般的 JSON 錯誤封套及其自身的狀態碼。事件串流與區塊串流不會為 `Last-Event-ID` 保留重放日誌：`/v1/events/sse` 與 `/v1/events/ws` 只傳遞訂閱之後發生的事件，而 `/v1/blocks/stream` 會從其訂閱請求中指定的區塊高度繼續。WebSocket 用戶端會提出子協定 `iroha-norito-v1`。完整的用戶端請參閱[串流事件範例](/zh-hant/cookbook/stream-events.md)。

`/openapi.json` 是為結構描述中的路由產生的規格，而不是完整的路由清單。節點會省略其建置版本未包含的操作，而且部分已掛載的路由（例如公開的 SoraFS 閘道與代管應用程式閘道）並未列於此文件中。請從執行中節點的文件產生路由用戶端。使用 [Torii API 主控台](/zh-hant/reference/torii-api-console.md)可載入該即時文件、測試 JSON 路由、複製 curl 請求，並依目前的結構描述產生用戶端程式碼。

每個以目錄為依據的 OpenAPI 操作都包含 `x-iroha-route-auth` 物件。以目錄為依據的 MCP 工具則以 `_meta["iroha/routeAuth"]` 公開相同的資訊。兩種投影都帶有 `schemaVersion`、`stableRouteId`、`authentication` 與 `admission`。請將版本 `1` 視為精確的格式：遇到不支援的 `schemaVersion` 時應予以拒絕，而不要猜測應如何解讀其身分驗證或准入標籤。路由中繼資料描述的是請求邊界，並不能取代該邊界所需的認證資訊。

## 身分驗證一覽 {#authentication-at-a-glance}

`authentication` 標籤說明路由預期的認證資訊：

| `authentication` | 呼叫者傳送的內容 |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | 不需要任何路由專屬內容 |
| `torii_default` | 預設不需要任何內容；當節點設定 `torii.require_api_token` 時，則為 `x-api-token` 標頭 |
| `canonical_account_signature` | 已註冊帳戶的[應用程式帳戶標頭](#app-account-request-protocol) |
| `optional_canonical_account_signature` | 公開資料空間不需要任何內容；若要包含帳戶可以讀取的受限資料空間，則為應用程式帳戶標頭 |
| `canonical_signed_body` | 本身已簽署的本文，例如交易或已簽署的查詢 |
| `operator_signature` | 允許清單中某把金鑰的[維運人員標頭](#operator-request-protocol) |
| `operator_credential_exchange` | 用於維運人員工作階段路由的 WebAuthn 註冊或登入資料 |
| `onboarding_token` | `x-iroha-onboarding-token` 中的專用權杖，用於受贊助的帳戶開通 |
| `identity_bound_signature` | 由特定驗證節點或受治理的稽核者金鑰產生的維運人員式簽章 |
| `protocol_handshake` | 由協定定義的認證資訊，例如 Connect 工作階段權杖或 SoraFS 串流權杖 |
| `manifest_conditional_content` | 公開的內容檔案包不需要任何內容；受角色或贊助者限制的檔案包則需要應用程式帳戶標頭 |
| `nested_route_authentication` | MCP 工具呼叫所選路由的認證資訊，以工具引數傳入 |

API 權杖是全節點的控制措施。啟用後，除了表中的認證資訊之外，還會另外套用。具有本地最終性的私有資料空間一律需要 API 權杖。

## 試用線上 Taira 路由 {#try-live-taira-routes}

公開的 Taira 測試網提供與應用程式用戶端相同的 Torii JSON 介面，可用於唯讀探索。這些命令不需要金鑰：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

嘗試針對目前的世界狀態讀取資源：

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

如果公開測試網路由回傳 `502`、逾時或回報佇列飽和，請將其視為端點可用性問題，稍後重試，然後再對您的用戶端程式碼進行偵錯。

## 共識與執行階段端點 {#consensus-and-runtime-endpoints}

下列每個 Sumeragi 路由都需要維運人員請求簽章。除了佐證資料路由之外，所有這些路由還需要啟用遙測的建置版本，以及會公開這些路由的[遙測設定檔](#telemetry-profiles)。

| 端點 | 格式 | 用途 |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito 或 JSON | 由狀態縮減器維護、作為依據的共識狀態 |
| `GET /v1/sumeragi/diagnostics` | JSON | 僅供參考的管線、佇列與通道診斷資料 |
| `GET /v1/sumeragi/status/sse` | SSE | 作為依據的共識狀態的連續串流 |
| `GET /v1/sumeragi/lanes` | Norito 或 JSON | 已提交的通道，以及此節點對每條通道的執行個體 |
| `GET /v1/sumeragi/consensus-keys` | JSON | 有效的共識金鑰 |
| `GET /v1/sumeragi/bls-keys` | JSON | 有效的 BLS 共識金鑰 |
| `GET /v1/sumeragi/params` | JSON | 目前鏈上的 Sumeragi 參數 |
| `GET /v1/sumeragi/evidence` | JSON | 佐證資料記錄，可選擇以查詢字串篩選 |
| `GET /v1/sumeragi/evidence/count` | JSON | 佐證資料記錄的數量 |

目前的回合、領導者、鎖定與已提交高度，都是狀態快照的欄位。若要從驗證節點集合之外驗證最終性，請使用 `/v1/bridge/finality/*` 證明，而不是維運人員診斷資料。

執行階段升級是受治理的變更集。下列路由絕不會啟用變更集：它們只草擬提案與鑑證供本機簽署，而網路會在已核准變更集的生效高度套用該變更集。

| 端點 | 身分驗證 | 用途 |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | 帳戶簽章 | 目前啟用的 IVM ABI 版本 |
| `GET /v1/runtime/abi/hash` | 無 | 目前啟用的 IVM ABI 雜湊 |
| `GET /v1/runtime/metrics` | 帳戶簽章 | 執行階段指標快照 |
| `GET /v1/runtime/release` | 維運人員簽章 | 此節點的發行版本，以及它能否執行目前與已排定的選用內容 |
| `GET /v1/runtime/upgrades` | 維運人員簽章 | 已提交的執行階段選用內容，以及每個已記錄的變更集 |
| `POST /v1/runtime/upgrades/draft` | 維運人員簽章 | 草擬變更集，以啟用此發行版本隨附的新增項目 |
| `POST /v1/runtime/upgrades/propose` | 維運人員簽章 | 草擬用於排定變更集的 SORA 議會提案 |
| `POST /v1/runtime/upgrades/attest/{id}` | 維運人員簽章 | 草擬此驗證節點的聲明，表明其發行版本支援已排定的變更集 |
| `POST /v1/runtime/upgrades/cancel/{id}` | 維運人員簽章 | 草擬用於撤回已排定變更集的提案 |
| `POST /v1/runtime/migrations/draft` | 維運人員簽章 | 草擬儲存遷移的一個步驟 |
| `GET /v1/runtime/containments` | 維運人員簽章 | 緊急圍堵及其狀態 |
| `GET /v1/runtime/boundaries` | 維運人員簽章 | 歷史邊界：採用錨點、啟動下限與檢查點 |
| `GET /v1/runtime/checkpoint/package` | 維運人員簽章 | 此節點提供給新節點之檢查點套件的描述元 |

## 應用程式與 SORA Nexus 路由族 {#app-and-sora-route-families}

當 Torii 以面向應用程式的功能組合建置時，會公開更多 JSON 路由系列，供區塊瀏覽器、SORA 服務、跨鏈橋流程、證明與儲存使用。標準節點建置版本包含該功能組合，但只有在網路具備相應的狀態或服務時，各系列才會提供有用的回應。

`/openapi.json` 描述已在產生的應用程式 API 目錄中註冊的路由；對於其中所含的項目，它具有權威性，但並不涵蓋處理程序所掛載的每個路由。特別是，公開的本機 SoraFS CID 與 well-known 路由掛載於該份產生的文件之外，必須直接探測。

下列各表依工作將所有系列分組。「帳戶」表示[應用程式帳戶標頭](#app-account-request-protocol)，「選用帳戶」表示未簽署的請求只能看到公開資料空間，「維運人員」表示[維運人員標頭](#operator-request-protocol)，而「無」表示只套用全節點的 API 權杖。[API 主控台](/zh-hant/reference/torii-api-console.md)列出每個系列的其餘路由。

名稱包含 `draft`、`prepare`、`plan`、`propose` 或 `instructions` 的路由，會回傳未簽署的指令或交易，供呼叫者在本機檢查並簽署。Torii 絕不接受私鑰。

### 帳戶、名稱與身分 {#accounts-names-and-identity}

| 路由系列 | 身分驗證 | 用途與主要路由 |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | 選用帳戶 | 列出帳戶，並讀取單一帳戶的資產、歷史、交易、角色與權限；`/v1/accounts/{uaid}/portfolio` 會合計單一通用帳戶 ID 之下所有帳戶的持有量 |
| `/v1/accounts/{account_id}/signing-key` | 無 | 讀取帳戶所註冊的鏈外簽署金鑰（如有） |
| `/v1/accounts/onboard/*` | 開通權杖 | 建立由贊助者支付費用的帳戶；`/v1/accounts/onboarding/readiness` 會回報該服務是否已就緒 |
| `/v1/accounts/faucet/*` | 工作量證明謎題 | 在設有水龍頭的網路上請求測試資金；從 `/v1/accounts/faucet/puzzle` 開始 |
| `/v1/accounts/recovery/*` | 帳戶 | 設定守護人，並提議、核准、取消或最終確認更換遺失的控制者 |
| `/v1/aliases/*` | 帳戶；`resolve` 與 `by-account` 為選用帳戶 | 解析帳戶別名，並規劃別名的設定、續租與自動續租 |
| `/v1/sns/*` | 無 | 讀取 SORA Name Service 的名稱與後綴政策 |
| `/v1/identifiers/*`、`/v1/identifier-policies` | 解析時為帳戶；政策與收據為無 | 依已發布的政策，將加密的識別碼（例如電話號碼）解析為帳戶 |
| `/v1/multisig/*` | 帳戶 | 提議、核准、取消及查詢多重簽章提案 |
| `/v1/roles` | 選用帳戶 | 列出角色及其權限 |
| `/v1/space-directory/*` | 讀取時為選用帳戶；草擬時為帳戶 | 讀取或草擬將通用帳戶 ID 繫結至資料空間的資訊清單 |

### 資產與支付 {#assets-and-payments}

| 路由系列 | 身分驗證 | 用途與主要路由 |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | 選用帳戶 | 列出與查詢網域 |
| `/v1/assets/*` | 選用帳戶；`transfer` 為帳戶 | 讀取資產定義、持有者與異動，解析資產別名，以及準備或送出移轉 |
| `/v1/nfts`、`/v1/rwas` | 選用帳戶 | 列出與查詢 NFT 及現實世界資產批次 |
| `/v1/nft-offers/*` | 無 | 讀取一次性的 NFT 出售要約，以及原生 NFT 市場是否可用 |
| `/v1/bonds/*` | 無 | 讀取債券及其持有者的權益 |
| `/v1/confidential/assets/{definition_id}/transitions` | 無 | 讀取機密資產的政策轉換 |
| `/v1/controls/asset-transfer/query` | 帳戶 | 讀取適用於資產移轉的凍結與限額控制 |
| `/v1/repo/agreements` | 清單為無；查詢時為帳戶 | 列出附買回協議 |
| `/v1/subscriptions/*` | 讀取時為無；變更時為帳戶 | 讀取方案與訂閱，記錄使用量，以及收費、暫停、恢復或取消 |
| `/v1/retail/recipients/*` | 帳戶 | 透過維運人員設定的銀行路由查找收款人 |
| `/v1/fees/quote`、`/v1/fee-sponsor-programs/by-id`、`/v1/fee-sponsor-enrollments/by-id` | 帳戶 | 為交易的費用意圖取得報價，並讀取費用贊助方案與加入資格 |
| `/v1/validation-fee/*` | 帳戶 | 取得驗證費報價，並讀取帳戶的每月狀態、對帳單、收據與治理提案 |
| `/v1/kagemusha/*` | 帳戶 | 為離線現金錢包辦理加入，並復原其儲值收據與帳本最終性 |
| `/v1/iso20022/*` | 維運人員，另需參與者或稽核角色 | 送出並追蹤 [ISO 20022 訊息](#iso-20022-bridge) |

### 交易、歷史與證明 {#transactions-history-and-proofs}

| 路由系列 | 身分驗證 | 用途與主要路由 |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | 送出時為已簽署的本文；`status` 為無；復原與預檢為維運人員 | 送出交易，並追蹤其在管線中的進度 |
| `/v1/transactions/query` | 選用帳戶 | 查詢已提交的交易，由新到舊排列 |
| `/v1/explorer/*` | 選用帳戶；`metrics` 為帳戶 | 帳戶、資產、網域、區塊、交易與指令的[區塊瀏覽器檢視](#ledger-visibility-and-explorer-cursors)，並提供 SSE 串流 |
| `/v1/ledger/*` | `headers`、`state` 與 `state-proof` 為無；區塊與區塊證明為帳戶 | 讀取區塊標頭、狀態根，以及證明某項目屬於某區塊的證明 |
| `/v1/bridge/finality/*` | 無 | 讀取可由驗證節點集合之外的用戶端驗證的最終性證明與證明組合 |
| `/v1/proofs/*` | 單一證明為無；查詢時為已簽署的本文；`retention` 為維運人員 | 讀取已驗證證明的記錄 |
| `/v1/zk/*` | 金鑰、證明與標籤為無；其餘為帳戶 | 讀取驗證金鑰與證明記錄、儲存證明附件，以及驗證一批證明 |
| `/v1/privacy/*` | `capabilities` 為帳戶；核發時為發行者認證資訊 | 讀取隱私協定的能力，並在部署已設定發行者時核發匿名認證資訊 |
| `/v1/triggers/*` | `completed` 為維運人員；生命週期證明為無 | 讀取已完成的觸發器執行記錄與觸發器生命週期見證資料 |
| `/v1/amx/debit-approval/{height}` | 持有 `CanReadAllLedgerData` 的帳戶 | 證明某個高度上一筆原子跨資料空間交易的扣款核准 |

### 合約、治理與應用程式 {#contracts-governance-and-applications}

| 路由系列 | 身分驗證 | 用途與主要路由 |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | 活動、事件與彙總資料為選用帳戶；`state` 為無；其餘為帳戶 | 呼叫、模擬、檢視及檢查[智慧合約](/zh-hant/blockchain/smart-contracts.md) |
| `/v1/gov/*` | 大多數路由為帳戶；匿名選票為無 | 讀取公投、鎖定與計票結果，草擬議會提案與轉換，以及投票；`/v1/gov/stream` 會串流更新 |
| `/v1/ministry/agenda/proposals/*` | 帳戶 | 草擬與讀取資訊部的議程提案 |
| `/v1/musubi/*` | 帳戶 | 在 `queries/` 之下查詢 Musubi 套件登錄庫，並在 `instructions/` 之下建構其指令 |
| `/v1/games/*` | 無 | 讀取支援的遊戲設定檔、工作階段與工作階段證明 |
| `/v1/ram-lfe/*` | 政策為無；執行時為帳戶 | 執行[隱藏函式程式](/zh-hant/blockchain/ram-lfe.md#torii-routes)並驗證其收據 |
| `/v1/soracles/*` | 無 | 讀取預言機資料饋送、其歷史，以及最新的 DeFi 鑑證 |
| `/v1/connect/*` | Connect 工作階段權杖 | 在應用程式與錢包之間建立 [Iroha Connect](/zh-hant/cookbook/wallet-connect.md) 工作階段，並中繼其 WebSocket 訊框 |
| `/v1/kaigi/*` | 請參閱 [Kaigi 工作階段](#kaigi-sessions) | 讀取會議記錄、信令中繼資料與中繼狀態 |
| `/v1/notify/devices` | 帳戶 | 註冊或移除接收推播通知的裝置 |
| `/v1/webhooks/*` | 維運人員 | 註冊、列出或刪除 webhook |
| `/v1/mcp` | 所選工具之路由的身分驗證 | 將 Torii 路由提供為 Model Context Protocol 工具；預設設定檔為 `read_only`，並會隱藏維運人員路由 |

### SORA Nexus、跨鏈橋與儲存 {#nexus-bridges-and-storage}

| 路由系列 | 身分驗證 | 用途與主要路由 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | 生命週期、質押與公開通道為無；隱私結算為帳戶或身分繫結簽章 | 讀取資料空間生命週期、驗證節點、質押量與待領獎勵；準備質押；執行隱私結算與隱私兌換 |
| `/v1/sccp/*` | 無 | 讀取 SCCP 的輕量用戶端、委員會、訊息、證明、控制措施與治理就緒狀態 |
| `/v1/da/*` | 資訊清單、承諾與政策為無；匯入或證明時為帳戶 | 匯入[資料可用性](/zh-hant/blockchain/sora-nexus-services.md)酬載，並證明或驗證其承諾 |
| `/v1/sorafs/*` | 依工作而定 | 釘選、發布、修復及稽核已儲存的內容；探索提供者；追蹤申訴、內容審核、計費與透明度報告 |
| `/routing/v1/*` | 無 | 尋找某個內容 ID 的提供者，或某個對等節點的位址 |
| `/sorafs/cid/{cid}`、`/.well-known/sorafs/manifest` | 無 | 由此節點提供 SoraFS 內容 |
| `/v1/evidence/*` | 獲指派之陪審員、稽核者或審查者的帳戶 | 在限時工作階段、法務保留與存取日誌的控管下，檢視 SoraFS 內容審核的佐證資料 |
| `/v1/soracloud/*` | 帳戶；公開探索為無 | 部署與運作 SoraCloud 服務、應用程式、代理程式、模型與訓練工作 |
| `/v1/content/{bundle}/{path}` | 依檔案包的資訊清單而定 | 提供鏈上內容檔案包中的檔案 |
| `/api/*`、`/v1/app-api/*`、`/v1/api/cid/*` | 由代管服務設定 | 將請求路由至在 SoraCloud 上代管的應用程式 |
| `/v1/soradns/directory/*` | 無 | 讀取最新的 SoraDNS 解析器目錄及其事件 |
| `/v1/vpn/*` | 帳戶；`profile` 為無 | 取得報價並開啟 SoraNet VPN 工作階段，以及讀取其收據 |
| `/v1/soranet/privacy/*` | 維運人員 | 收集保護隱私的中繼遙測資料 |

SCCP 是 SORA 跨鏈協定。其路由只讀取已提交的狀態；移轉需要由議會啟用的路由，而且此協定尚不具備正式環境資格。

### 節點運作 {#node-operation}

| 路由系列 | 身分驗證 | 用途與主要路由 |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | `capabilities` 為無；投影為維運人員或帳戶 | 讀取節點的 ABI 版本、資料模型版本與查詢能力 |
| `/v1/configuration`、`/v1/policy` | 維運人員 | 讀取目前使用中的節點設定與准入政策 |
| `/v1/operator/auth/*` | WebAuthn；管理認證資訊時為維運人員 | 註冊維運人員安全金鑰，並開啟[維運人員工作階段](#operator-request-protocol) |
| `/v1/telemetry/*` | 無 | 讀取最新的對等節點遙測快照，或串流即時網路遙測資料 |
| `/v1/sumeragi/*`、`/v1/runtime/*` | 請參閱[共識與執行階段](#consensus-and-runtime-endpoints) | 觀察共識並準備執行階段升級 |
| `/v1/debug/*`、`/debug/pprof/profile` | 維運人員 | 檢查跨資料空間的證明快取；CPU 分析需要具有 `profiling-endpoint` 功能的建置版本 |

### 管線狀態讀取限制 {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` 可能會因資源限制而拒絕讀取：

- **413、`history_read_exceeds_request_budget`**：必要的歷史項目超出請求預算。`details.field` 指出資源，`details.actual` 是所需數量，而 `details.expected` 是限制。回應不含重試提示；以相同預算重複相同的請求，無法解決此限制。
- **429**：本機讀取容量不足，無法完成請求。請依照 `Retry-After` 與相符的 `details.retry_after_seconds` 提示等待，然後再重試。

這兩種拒絕都不能證明交易不存在，也不能確定最終的執行結果。

## 集合查詢 {#collection-queries}

列出集合的路由，例如 `/v1/accounts`、`/v1/assets/definitions`、`/v1/nfts`、`/v1/transactions/query` 與 `/v1/subscriptions`，共用同一種查詢語言。請將控制項作為查詢參數傳送至 `GET` 路由，或作為 JSON 成員傳送至對應的 `POST .../query` 路由。

| 控制項 | 意義 |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | 針對資料列欄位的條件，最多 32 KiB |
| `sort` | 最多 8 個以逗號分隔的欄位；開頭加上 `-` 表示遞減排序 |
| `select` | 最多 64 個要回傳的欄位 |
| `limit` | 每頁的資料列數；除非維運人員變更，否則預設值為 100，上限為 500 |
| `cursor` | 上一頁的 `next_cursor` 值 |
| `include_total` | 計算所有相符的資料列，並以 `total` 回傳數量 |
| `aggregate` | 僅限 `POST`：將資料列分組，並計算 `count`、`sum`、`min`、`max`、`avg` 或 `distinct_count` |

篩選條件以 `=`、`!=`、`<`、`<=`、`>`、`>=`、`in`、`not in`、`is null` 或 `exists()` 比較欄位，並以 `and`、`or` 與 `not` 組合條件。回應一律具有相同的形狀：

```json
{ "items": [], "next_cursor": null }
```

請持續讀取，直到 `next_cursor` 為 `null`。某一頁可能筆數不足或為空，但仍有下一頁。歷史集合（例如交易、帳戶歷史、資產異動與合約事件）會先回傳最新的資料列，並拒絕 `sort`、`include_total` 與 `aggregate`。

Torii 不會默默忽略任何內容：未知的參數、集合未公開的欄位或格式錯誤的值，都會回傳 `400`，並附上指明控制項的代碼，例如 `invalid_filter` 或 `invalid_cursor`。檢查過多資料列的查詢會失敗並回傳 `query_scan_limit_exceeded`，此時請縮小篩選條件的範圍。[集合查詢規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)列出每個集合的欄位。

這些集合共享同一種查詢語言和分頁封裝。在兩種方法都存在的情況下，`GET` 和 `POST …/query` 共享相同的查詢語義，且只有 `POST` 接受 `aggregate`。對於回購協議，`POST` 需要規範帳戶簽名，而 `GET` 允許未簽名讀取：

| 集合 | 列表 | 查詢 |
| --- | --- | --- |
| 域 | `GET /v1/domains` | `POST /v1/domains/query` |
| 帳戶 | `GET /v1/accounts` | `POST /v1/accounts/query` |
| 資產定義 | `GET /v1/assets/definitions` | `POST /v1/assets/definitions/query` |
| NFTs | `GET /v1/nfts` | `POST /v1/nfts/query` |
| RWA 批次 | `GET /v1/rwas` | `POST /v1/rwas/query` |
| 帳戶餘額 | `GET /v1/accounts/{account_id}/assets` | `POST /v1/accounts/{account_id}/assets/query` |
| 資產持有人 | `GET /v1/assets/{definition_id}/holders` | `POST /v1/assets/{definition_id}/holders/query` |
| 資產變動 | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
| 交易 | — | `POST /v1/transactions/query` |
| 帳戶交易 | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
| 回購協議 | `GET /v1/repo/agreements` | `POST /v1/repo/agreements/query` |
| 帳戶權限 | `GET /v1/accounts/{account_id}/permissions` | `POST /v1/accounts/{account_id}/permissions/query` |
| 訂閱計劃 | `GET /v1/subscriptions/plans` | `POST /v1/subscriptions/plans/query` |
| 訂閱 | `GET /v1/subscriptions` | `POST /v1/subscriptions/query` |
| UAID 清單 | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
| 帳戶變動 | `GET /v1/accounts/{account_id}/history` | `POST /v1/accounts/{account_id}/history/query` |
| 合約活動 | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| 合約事件 | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| 債券 | `GET /v1/bonds` | — |
| 債券權益 | `GET /v1/bonds/{bond_id}/entitlements` | — |

權限行包含 `name` 和 `payload`，其中包括直接授予和從角色繼承的授權。訂閱計劃包含 `id`、`provider`、`billing` 和 `pricing`。訂閱是扁平的行，包含 `id`、`owned_by`、小寫的 `status`、其狀態欄位、`invoice` 和 `plan`。UAID 清單記錄位於 `items` 中；UAID 限定路徑和游標的作用域。

## 帳戶身分驗證、可見性與區塊瀏覽器游標 {#account-authentication-visibility-and-explorer-cursors}

### 應用程式帳戶請求協定 {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. 用戶端為單一網路建構請求位元組並加以簽署。
2. 請求帶有帳戶、公鑰、簽章、時間與 nonce。
3. Torii 會檢查金鑰是否屬於該帳戶、簽章是否有效，以及請求是否為近期的新請求。
4. Torii 只讀取此帳戶可以查看的資料空間。
5. 用戶端收到結果。

</FlowScene>

面向應用程式的路由接受下列其中一種：不帶任何身分驗證標頭、一份直接的單一金鑰證明，或一份多重簽章見證資料。每個身分驗證標頭最多只能出現一次。

若要直接證明，請同時傳送全部五個標頭：

- `X-Iroha-Account`：確切的規範小寫 `0x` 帳戶位址十六進位形式，或有效的規範 ASCII 帳戶別名。I105 文字用作 HTTP 欄位值並不安全；請使用該帳戶的規範十六進位寫法。
- `X-Iroha-Public-Key`：簽署者的規範公鑰位元組，不含演算法標記，採用嚴格且帶填補的 base64。帳戶 ID 是對控制者的承諾，不包含金鑰，因此請求必須提供該金鑰。
- `X-Iroha-Signature`：採用嚴格且帶填補之 base64 的簽章酬載。
- `X-Iroha-Timestamp-Ms`：規範的無號十進位 Unix 時間戳記，以毫秒為單位，且位於所設定的時鐘差異容許範圍內。
- `X-Iroha-Nonce`：1 至 256 個可列印的 ASCII 位元組（`0x21` 至 `0x7e`），在重放時間範圍內必須唯一。

已註冊的單一金鑰控制者會簽署下列確切位元組：

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

建構規範查詢時，會將原始查詢剖析為 `application/x-www-form-urlencoded`（`+` 表示空格），對各鍵值對進行百分比解碼，依 `(key, value)` 排序，然後再次進行表單編碼。此協定最多准入 64 個解碼後的鍵值對與 64 KiB 的原始查詢文字。請依照實際傳輸的內容，對本文位元組計算雜湊。不要在固定的 32 位元組網路 ID 與大寫的方法之間插入分隔符號。

V1 驗證器還會在剖析之前，將方法權杖限制為 32 位元組、將百分比編碼的請求路徑限制為 64 KiB，並將直接帳戶身分限制為 36 KiB。帳戶別名有更嚴格的結構限制：三個名稱區段加上其分隔符號。超出任何界限時，會在驗證簽章或依來源大小配置記憶體之前，就使身分驗證失敗。

網路啟用新增項目 `iroha.account.signing_key.v1` 之後，帳戶可以註冊獨立的鏈外簽署金鑰。這類帳戶只能以該金鑰驗證 Torii 請求：由其控制者簽署的請求與多重簽章見證資料都會遭到拒絕。此時，簽章涵蓋的是包覆請求且繫結特定用途的封套，而不只是請求位元組。請從 `GET /v1/accounts/{account_id}/signing-key` 讀取已註冊的金鑰及其世代編號，封套的說明則請參閱[簽署金鑰規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)。

多重簽章控制者則必須改為傳送 `X-Iroha-Witness`，其內容為採用嚴格且帶填補之 base64 的規範 Norito，並省略 `X-Iroha-Public-Key`、`X-Iroha-Signature`、`X-Iroha-Timestamp-Ms` 與 `X-Iroha-Nonce`。在此形式中，`X-Iroha-Account` 為選用；若有提供，則必須等於見證資料的 `subject_account`。`CanonicalRequestWitnessV1` 包含 `schema_version`、`subject_account`、`timestamp_ms`、`nonce`、一個 Iroha `Hash`、最多 64 個成員簽章，以及帳戶的多重簽章政策。該雜湊涵蓋特定網路的確切請求位元組，直到本文摘要為止，但不含時效性欄位。每個簽章以索引指明其成員，並依遞增順序排列。每位成員都簽署同一份酬載的規範 Norito 編碼，但不含簽章與政策。Torii 會檢查政策是否與帳戶承諾相符，且經過驗證的成員必須滿足該政策。編碼後的見證資料上限為 1 MiB。

不提供任何身分驗證標頭，表示選擇匿名存取。提供任何不完整、混用、重複、格式錯誤、過時或重放的證明，都會使身分驗證失敗；絕不會退而採用匿名可見範圍。

### 維運人員請求協定 {#operator-request-protocol}

標示為需要維運人員身分驗證的路由，要求以下四個標頭全部存在，且各出現一次：

- `x-iroha-operator-public-key`：規範的 Iroha multihash 公鑰。
- `x-iroha-operator-timestamp-ms`：以毫秒為單位的規範無號十進位 Unix 時間戳記。
- `x-iroha-operator-nonce`：1 至 256 個可列印的 ASCII 位元組，在重放時間範圍內對該金鑰必須唯一。
- `x-iroha-operator-signature`：採用嚴格且帶填補之 base64 的簽章酬載。

標頭值的前後不得有空白字元。維運人員金鑰會簽署：

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

路徑、查詢、本文、時間戳記與 nonce 的規則，與應用程式協定所使用的規範規則相同。該金鑰還必須獲得 `[torii.operator_signatures]` 准入：將它列入 `allowed_public_keys`，或在使用節點金鑰時明確啟用 `allow_node_key`。重放快取飽和時一律拒絕，並回傳 `503 Service Unavailable`。

確切的請求簽章一律為必填。當 `[torii.operator_auth].enabled = true` 時，每個一般的維運人員路由還需要有效的 `x-iroha-operator-session`；當 `require_mtls = true` 時，則另外需要來自受信任入口的 `x-forwarded-client-cert`。這兩項因素都不能取代請求簽章。

WebAuthn 註冊與登入使用以下四個 JSON 端點：

| 方法與端點 | 用途 |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | 開始 WebAuthn 認證資訊的註冊 |
| `POST /v1/operator/auth/registration/verify` | 驗證並持久保存認證資訊 |
| `POST /v1/operator/auth/login/options` | 開始 WebAuthn 身分驗證 |
| `POST /v1/operator/auth/login/verify` | 驗證聲明並核發工作階段 |

將 `torii.operator_auth.tokens` 設為專用的啟動值。在尚無任何認證資訊之前，請以 `x-iroha-operator-token` 傳送其中一個值，以開始第一次註冊。該權杖絕不會授權一般的維運人員路由，而接聽程式的 `x-api-token` 值也絕不會重複用於此流程。一旦已有認證資訊，若要再註冊其他認證資訊，就需要經過身分驗證的工作階段。登入驗證會回傳工作階段權杖，您須將其與每個針對確切網路新產生的維運人員請求簽章一併傳送。認證資訊會持久保存在 `<torii.data_dir>/operator_auth/operator_webauthn.json` 之下。維運人員可以使用 `GET /v1/operator/auth/credentials` 列出認證資訊，並使用 `DELETE /v1/operator/auth/credentials/{credential_id}` 移除其中一項。

ISO 20022 路由會套用兩項獨立的檢查。請求必須先通過此維運人員允許清單與簽章協定；接著，ISO 處理常式會要求同一把金鑰具有下述確切的參與者角色或稽核角色。

### 帳本可見性與區塊瀏覽器游標 {#ledger-visibility-and-explorer-cursors}

面向應用程式的帳本讀取，使用上述選用的應用程式帳戶權限邊界。未簽署的請求只能取得設定為公開的資料空間。有效的簽署請求還可取得綁定至呼叫者目前 UAID 的資料空間，以及由確切 `CanReadRestrictedDataspace { dataspace }` 權限指定的各個受限資料空間；若帳戶持有 `CanReadAllLedgerData`，則可取得所有路由。

使用與呼叫者授權相符的路由：

| 方法與端點 | 身分驗證與可見範圍 |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | 選用帳戶簽章；套用呼叫者的可見範圍 |
| `POST /v1/pipeline/transactions/details` | 已簽署的查詢本文；讀取單一交易的完整內容 |
| `GET /v1/triggers/completed` | 維運人員請求簽章；從已提交的執行結果讀取觸發器完成記錄 |

同一個可見範圍物件會篩選帳戶、網域、資產定義、資產、NFT、RWA、持有者與區塊瀏覽器（Explorer）讀取。不存在的物件與位於呼叫者可見路由之外的物件，刻意設計為無法區分。只有在為交易記錄的每個路由分支都可見時，才會顯示已提交的交易與指令歷史。因此，即使只有一個參與分支超出呼叫者的範圍，也會隱藏混合資料空間的交易；遺失、過時或格式錯誤的路由情境，只有全域讀取者才能看見。

在 SSE、WebSocket、合約事件與重放路徑上，Torii 會先套用此範圍，再套用使用者篩選條件、分頁、計數或投影。長時間運作的串流會隨帳本權限變更重新評估相同的授權，並在存取權遭撤銷後，以通用的授權失敗終止。

區塊瀏覽器集合接受[集合查詢](#collection-queries)的 `filter`、`select`、`limit` 與 `cursor` 控制項，並拒絕 `sort`、`include_total` 與 `aggregate`。以世界狀態為後端的集合（帳戶、網域、資產定義、資產、NFT 與 RWA）使用不透明的規範 base64url 鍵集游標。預設的每頁上限為 25，最大值為 100，而單一頁面最多檢查 512 個候選鍵。每個游標都與其集合、篩選條件、規範的最後一個鍵，以及呼叫者可見路由集合的摘要繫結，因此無法在其他查詢中重放，也無法在呼叫者的可見範圍變更之後重放。

可用的資料來源包括 `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions` 和 `instructions/latest`。使用 `GET /v1/explorer/{collection}` 或 `POST /v1/explorer/{collection}/query` 讀取其中一個資料來源。`blocks` 頁面最多可包含 1,000 行。成員過濾器在外層合取中接受一個字串相等比較：帳戶可用 `domain` 和 `with_asset`，NFTs 和 RWAs 可用 `domain`，交易可用 `asset_id`，指令可用 `account` 或 `asset_id`。

區塊、交易、最新交易、指令與最新指令的歷史游標，還會固定已提交快照的高度與區塊雜湊。每個回應都包含 `items` 與 `next_cursor`。如果游標屬於其他路由或篩選條件組合、可見範圍摘要已變更，或節點無法再驗證快照，則一律拒絕。在阻塞式背景工作執行期間，歷史掃描仍受 Torii 的查詢准入許可約束。

Explorer SSE 串流會發出經過篩選的摘要，並隨著帳本權限變化重新計算可見性：失去准入時持有的存取權限會關閉該資料來源，而撤銷之後才獲得的資料空間授權會縮小後續輸出。諸如 `GET /v1/events/sse` 之類的事件串流，一旦讀取方失去該串流已觀察到的任何資料空間範圍，就會結束。原生 `GET /v1/blocks/stream` 路由有所不同：它會發出完整的已簽名區塊，在握手期間要求 `CanReadAllLedgerData`，並在該權限後來被撤銷時關閉。不要將原生串流用於限定在資料空間範圍內的 Explorer。

即時的 `GET /v1/sumeragi/status/sse` 共識診斷串流，同樣不是匿名的資料空間資料來源。每次嘗試連線時，它都需要完整的四個維運人員簽章標頭。用戶端會為確切的串流 URI 產生新的簽章，且不會跟隨重新導向，也不會透過自動傳輸重試再次傳送已簽署的嘗試。

## ISO 20022 橋接服務 {#iso-20022-bridge}

Torii 在每個建置中都會將 ISO 20022 橋接掛載於 `/v1/iso20022/*` 下；只有設定 `torii.iso_bridge.enabled` 時，它才會處理提交。此橋接的範圍是刻意限定的：它不是通用的 ISO 20022 清算閘道，而是一個受支援的子集，用於將選定的支付訊息轉換為 Iroha 上已簽署的原子結算，並追蹤其帳本狀態。

在准入任何送出之前，請設定持久的本機 `torii.iso_bridge.store_dir`。此設定欄位之所以為選用，只是為了讓節點能夠啟動以供唯讀或診斷使用：每次經過身分驗證的 ISO 送出都需要該目錄；當持久保存功能不存在，或重放刪除標記或完整記錄寫入失敗時，會回傳可重試的 `503 Service Unavailable`。

### Torii ISO 20022 端點 {#torii-iso-20022-endpoints}

| 方法與端點 | 用途 |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | 送出金融機構間（FI-to-FI）的客戶匯款，並建構對應的原子結算 |
| `POST /v1/iso20022/pacs009` | 送出金融機構之間（FI 對 FI）的貸記轉帳，用於 PvP 或與證券相關的現金撥付 |
| `POST /v1/iso20022/pacs002` | 送出由交易對手負責的付款狀態回報；結算需要已提交交易的佐證資料 |
| `POST /v1/iso20022/pacs004` | 送出由交易對手負責的付款退匯 |
| `POST /v1/iso20022/camt056` | 送出由發起方負責的付款取消請求 |
| `POST /v1/iso20022/sese023` | 送出證券結算指示 |
| `POST /v1/iso20022/sese024` | 送出由交易對手負責的證券結算狀態訊息 |
| `POST /v1/iso20022/sese025` | 送出由交易對手負責的證券結算確認 |
| `POST /v1/iso20022/colr012` | 送出擔保品替換訊息 |
| `GET /v1/iso20022/messages/{msg_id}` | 讀取單一訊息的規範橋接記錄 |
| `GET /v1/iso20022/audit/messages` | 讀取可察覺竄改的訊息稽核資訊清單 |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | 將目前的付款狀態呈現為 `pacs.002` XML |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | 將目前的付款退匯呈現為 `pacs.004` XML |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | 將目前的取消處理結果呈現為 `camt.029` XML |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | 將目前的結算狀態呈現為 `sese.024` XML |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | 將目前的結算確認呈現為 `sese.025` XML |

送出 `pacs.008` 時，必須提供訊息 ID、UETR、銀行間結算金額、貨幣、結算日期、付款人與收款人的 IBAN，以及付款人與收款人的 BIC。若已設定參考資料，在產生的交易進入管線之前，橋接服務還會檢查 BIC、IBAN 與 ISO 4217 貨幣的對照關係。

送出 `pacs.009` 時，必須提供業務訊息 ID、訊息定義 ID、建立時間、UETR、銀行間結算金額、貨幣、結算日期、指示代理機構與受指示代理機構的 BIC，以及付款人與收款人的 IBAN。如果訊息包含 `Purp`，橋接服務只接受證券用途的資金撥付：`Purp=SECU`。

兩個端點都只接受 XML ISO 封套。每則訊息還必須在 `SplmtryData/Envlp` 內帶有一個 `NexusSettlement` 元素，其命名空間為 `urn:iroha:iso20022:nexus:v1`。該元素陳述傳送者的結算意圖，且每個欄位都是必要的：

| 欄位 | 意義 |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | 必須執行結算的網路 |
| `ExpiresAtHeight` | 已提交的區塊高度超過此值後，即不得執行結算 |
| `SourceAccountId` | 付款人 IBAN 所對應的帳戶 |
| `TargetAccountId` | 收款人 IBAN 所對應的帳戶 |
| `AssetDefinitionId` | 貨幣所對應的資產 |

這些值必須等於閘道維運人員為該訊息設定的帳戶與資產；若不相符，橋接服務會予以拒絕，而不會自行選擇其中一方。每種已設定的貨幣也有金額上限。接著，橋接服務會送出一個 `SettleAtomic` 指令，因此結算要麼全部完成，要麼不變更任何內容。

回應為 `202 Accepted`，並附有 `message_id`、`transaction_hash`、`status`、`pacs002_code`，以及解析後的帳本、帳戶與資產情境。接受並不等於結算：請輪詢訊息記錄或其 `pacs.002` 文件，直到交易提交為止。

### 參與者授權與生命週期擁有權 {#participant-authorization-and-lifecycle-ownership}

每個已啟用的橋接服務都有參與者目錄。每個參與者項目都有唯一的參與者 ID、一把或多把維運人員公鑰、一個或多個金融識別碼、允許的設定檔集合，以及 `originator` 角色、`counterparty` 角色或兩者兼具。維運人員金鑰與金融識別碼不能屬於多個參與者。請另外設定 `audit_admin_keys`；稽核管理金鑰不能同時是參與者的變更金鑰。

所有 ISO 路由都需要新的維運人員簽章。對於初始的 `pacs.008`、`pacs.009`、`sese.023` 或 `colr.012` 送出，經過身分驗證的維運人員必須屬於應用程式標頭 `From` 金融身分所識別的參與者。`To` 身分必須解析為具有 `counterparty` 角色的已設定參與者，且所選的設定檔必須允許雙方使用。持久准入會記錄發起方、交易對手、執行准入的參與者與維運人員金鑰，以及原始設定檔與內嵌簽章政策。

生命週期授權衍生自該不可變記錄，而不是由呼叫者選擇的值：

| 生命週期訊息 | 所需的參與者 |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`、`pacs.004`、`sese.024`、`sese.025` | 具有 `counterparty` 角色的原始交易對手 |
| `camt.056` | 具有 `originator` 角色的原始發起方 |

原始設定檔與簽章政策在整個生命週期中保持固定，因此呼叫者無法為更新選擇較弱的設定檔。只有當 Torii 具有已提交的佐證資料，證實交易成功時，代表結算的 `pacs.002` 代碼（`ACSC`、`ACCP`、`SETT` 或 `SETTLED`）才會將原始記錄變更為已結算。在此之前，請求會回傳 `503` 與代碼 `iso_settlement_outcome_pending`。

原始交易的任一方都可以讀取其訊息記錄及產生的寄件匣文件。稽核端點只會傳回已驗證參與者為發起方或交易對手方的記錄。另行設定的稽核管理員可取得全域唯讀稽核檢視，但不能提交或變更訊息。系統不會揭露未知參與者或不相關訊息識別碼是否存在。

### 持久重放識別與已簽署的寄件匣文件 {#durable-replay-identity-and-signed-outbox-documents}

重放刪除標記是嚴格的准入邊界。如果刪除標記無法讀取、過大、格式錯誤、名稱錯誤、互相衝突或明確不相容，Torii 會中止啟動。如果完整記錄的結構描述版本明確不相容，目前的設定中缺少該記錄的參與者、設定檔或簽章政策，或者其有效的刪除標記遺失或不相符，同樣會中止啟動。

其他完整記錄的損壞有不同的處理方式：無法讀取或過大的檔案、無效的 JSON、無效的目前結構描述記錄、非規範檔名與互相衝突的重放身分，都會記入日誌或略過。無法讀取或無效的目前版本稽核索引，會從保留的記錄重新產生；只有明確不相容的稽核索引版本會中止啟動。請監控啟動日誌，並核對重新產生的稽核資訊清單，而不要假設每個損毀的完整記錄檔案都會阻止節點提供服務。

每筆保留的完整記錄都會保存不可變的參與者來源資訊。即使完整記錄的細節已清除，另一個持久的刪除標記仍會在整個去重 TTL 期間保存訊息 ID、酬載雜湊、業務訊息 ID 與 UETR。

Torii 會先持久保存重放准入，再簽署或處理生命週期訊息。它絕不會逐出未到期的重放身分。如果所設定的容量已全部由受保護的記錄或未到期的重放身分占用，送出操作會收到可重試的 `503 Service Unavailable`，且不會變更生命週期或會計狀態。

每份產生的 `pacs.002`、`pacs.004`、`camt.029`、`sese.024` 或 `sese.025` 文件都會以 `application/xml` 回傳，並附有下列回應標頭：

| 標頭 | 意義 |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | 一律為 `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | 所設定橋接簽署者的規範公鑰 |
| `X-Iroha-Iso-Signature` | 對加上用途標記的 XML 位元組所做的 Base64 簽章 |

請對下列內容驗證簽章：UTF-8 位元組序列 `iroha.iso20022.outbound.v2`、一個零位元組，以及確切的回應本文。驗證之前，不要重新格式化或正規化 XML。

### 其他剖析器與對應支援 {#additional-parser-and-mapping-support}

IVM ISO 輔助工具還會驗證並具體化下列訊息系列，用於封套驗證、結算對應或下游核對。它們沒有獨立的 Torii 路由。

| 訊息系列 | 目前的支援 |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | ISO 封套的業務應用程式標頭驗證，包括 `BizMsgIdr`、`MsgDefIdr`、建立時間，以及選用的傳送方與接收方 BIC 欄位 |
| `pacs.007`、`pacs.028`、`pacs.029` | 付款沖正、狀態請求，以及調查處理結果與狀態的剖析 |
| `pain.001`、`pain.002` | 客戶付款發起與付款狀態回報的驗證 |
| `camt.052`、`camt.053`、`camt.054` | 帳戶報告、對帳單與通知的驗證 |

## Kaigi 工作階段 {#kaigi-sessions}

Kaigi 會在 Iroha 上記錄會議的建立、成員資格變更、中繼資訊清單、用量與結束狀態。媒體與信令傳輸由應用程式負責。私密動作會針對確切且已驗證真實性的帳本情境，證明知道承諾的開啟值；簽署者、原始參與者帳戶、持續時間與計費的 gas，在帳本上仍然可見。

生命週期由 `CreateKaigi`、`JoinKaigi`、`LeaveKaigi`、`RecordKaigiUsage` 與 `EndKaigi` 組成。在 `ZkRosterV1` 模式中，建立、加入、離開與結束各自都需要完整的承諾、作廢符、目前的名冊根與授權證明。私密用量需要其專屬的用量證明。僅憑主持人的簽章，無法取代主持人的建立或結束授權。

Torii 公開下列面向應用程式的讀取：

| 路由 | 身分驗證 | 用途 |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | 無 | 目前的通話記錄 |
|`/v1/kaigi/calls/{call_id}/participation`|標準的精確網路帳戶請求|已簽署呼叫者自身的參與狀態|
| `/v1/kaigi/calls/{call_id}/signals` | 限定於確切網路的規範帳戶請求 | 已提交信令中繼資料的分頁清單 |
| `/v1/kaigi/calls/{call_id}/events` | 限定於確切網路的規範帳戶請求 | 通話生命週期串流 |
| `/v1/kaigi/relays` | 列於允許清單的維運人員請求 | 中繼摘要 |
| `/v1/kaigi/relays/{relay_id}` | 列於允許清單的維運人員請求 | 單一中繼的註冊與健康狀態細節 |
| `/v1/kaigi/relays/health` | 列於允許清單的維運人員請求 | 中繼健康狀態彙總 |
| `/v1/kaigi/relays/events` | 限定於確切網路的規範帳戶請求 | 中繼註冊與健康狀態事件串流 |

面向應用程式的檢視是一種投影，而不是完整且可作為依據的參與帳本。準備證明時，請從經過驗證的保留狀態取得原始身分與參與序號。

通話路由 `participation` 與 `events` 不在 `/openapi.json` 中。

中繼路由也取決於部署的應用程式 API 與遙測設定。Kaigi 網域事件包括 `KaigiRosterSummary`、`KaigiRelayManifestUpdated`、`KaigiRelayHealthUpdated` 與 `KaigiUsageSummary`。僅憑路由可以連線，並不能確立證明、媒體、中繼傳輸或部署已具備資格。

### CLI 冒煙測試 {#cli-smoke-test}

快速入門命令會建立透明通話，並印出其識別碼與連線提示。所設定的帳戶必須對所選的現有完整限定網域具有權限。每個送出交易的命令都需要明確指定費用支付者：`--fee-payer authority` 會向送出交易的帳戶收費。

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

若要使用明確的透明生命週期，請分別使用已註冊的主持人帳戶與參與者帳戶。主持人動作使用主持人的用戶端設定執行，參與者動作則使用參與者的設定執行。

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

預設的已驗證會議室每次加入都需要一份主持人邀請。選擇 `--room-policy public` 即可讓任何帳戶加入。

對於私密通話，最簡單的選擇是 `--secret-file`：CLI 會將呼叫者的秘密值保存在該僅限擁有者存取的檔案中，並在本機為每個動作產生證明。若要改用外部證明程式，請使用 `create --privacy-mode zk-roster-v1`，並搭配 `--commitment-hex`、`--nullifier-hex`、`--roster-root-hex` 與 `--proof-hex`；之後的每個私密生命週期動作也需要其完整的證明構件。純量引數是規範的 32 位元組小端序 Pasta 值，而不是帶有標記的帳本雜湊。節點必須具有由 `zk.kaigi_authorization_vk` 與 `zk.kaigi_usage_vk` 選取的有效受治理金鑰。若證明或政策失敗，所請求的私密動作會遭到拒絕。

目前的證明產生器、保留狀態的工作流程與資格限制，請參閱 [JavaScript 中的 Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)。

## 狀態與指標 {#status-and-metrics}

狀態與指標端點是最先應接入儀表板的項目：

- `/status` 公開最上層的對等節點、區塊、佇列與共識欄位
- `/metrics` 公開 Prometheus 計數器、量測值與直方圖

節點忙於更新帳本時，`/status` 會回應 `503` 與代碼 `status_state_busy`。請稍候再重試；`/status/blocks` 與 `/health` 是較輕量的檢查。

SORA Nexus 路由是必要機制。狀態輸出包含已設定的資料空間與通道；其目錄及已提交的路由狀態決定所回報的拓撲。

## JSON 與 Norito 的比較 {#json-vs-norito}

同時提供兩種表示形式的端點（例如 `/status` 和 `/v1/sumeragi/status`），在請求沒有 `Accept` 標頭，或只包含品質值非零的 `*/*` 或 `application/*` 範圍時，以 JSON 回應。請顯式請求 Norito：

```http
Accept: application/x-norito
```

只產生一種表示形式的端點，會以 `406` 拒絕排除該表示形式的 `Accept` 值。當端點直接接受帶型別的 Norito 時，請使用 `application/x-norito` 作為請求內容型別。傳輸細節請參閱 [Norito](/zh-hant/reference/norito.md#torii-and-norito-rpc)。

## 遙測設定檔 {#telemetry-profiles}

端點可見性取決於節點根層級的 `telemetry_profile` 設定。目前設定提供五個設定檔層級：

| 設定檔 | `/status` | `/metrics` | 開發人員路由 |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | 否 | 否 | 否 |
| `operator` | 是 | 否 | 否 |
| `extended` | 是 | 是 | 否 |
| `developer` | 是 | 否 | 是 |
| `full` | 是 | 是 | 是 |

預設設定檔為 `operator`。開發人員路由為 `/v1/sumeragi/params`、`/v1/sumeragi/bls-keys` 與 `/v1/debug/axt/cache`。共識串流 `/v1/sumeragi/status/sse` 需要 `extended`、`developer` 或 `full`。其他共識與遙測路由可在 `disabled` 以外的所有設定檔中使用。

## CLI 捷徑 {#cli-shortcuts}

`iroha` CLI 已封裝其中許多端點：

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` 僅適用於[遙測設定檔](#telemetry-profiles)為 `developer` 或 `full` 的節點。

## 上游參考資料 {#upstream-references}

- [README API 與可觀測性概覽](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [ISO 20022 橋接服務實作](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [效能與指標](/zh-hant/guide/advanced/metrics.md)
