---
translation_locale: zh-hant
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+reviewed-source-title-amendment
---

# 應用程式開發 {#application-development}

Iroha 應用程式應明確呈現交易行為、限制簽署狀態的範圍，並以便於在正式環境中觀察的方式使用查詢與事件。

## 用戶端設定 {#client-setup}

- 將用戶端設定存放在應用程式原始碼之外。從各環境專屬的設定載入鏈 ID、網路 ID、Torii URL、簽署帳戶與交易設定。
- 為本機網路、Taira、Minamoto 與私有網路分別保存 `client.toml` 檔案。從測試網複製的簽署者絕不應成為主網的簽署者。
- 審慎設定交易存續時間與狀態逾時。過短的存續時間可能在正常的網路抖動下就到期，而過長的存續時間則會讓重複送出的情況更難判斷。
- 只有在重複的交易應具有不同雜湊時，才使用 `nonce = true`。對於冪等的業務操作，請儲存並重複使用應用程式請求 ID，讓重試可以追蹤。

目前的 TOML 欄位請參閱[用戶端設定](/zh-hant/guide/configure/client-configuration.md)。

## 交易 {#transactions}

- 盡可能使用具型別的 SDK 指令建構交易，而不要使用原始 JSON 或以字串拼接的酬載。
- 為每筆交易決定由誰支付費用：授權主體或贊助者。
- 重要的寫入應先以唯讀查詢進行預檢：帳戶是否存在、資產餘額、權限狀態、費用資產是否可用，以及目標物件狀態。
- 在送出之前，記錄交易雜湊、授權主體帳戶、指令摘要與預期的狀態變更。
- 對 `Rejected`、`Expired` 與逾時結果採取不同的處理方式。逾時表示用戶端沒有觀察到最終狀態，並不能證明網路忽略了該交易。
- 寫入成功後，使用與業務操作相符的查詢或事件檢查點，驗證產生的狀態。

交易的運作機制請參閱[交易](/zh-hant/blockchain/transactions.md)。

## 查詢與事件 {#queries-and-events}

- 使用查詢取得目前狀態，使用事件串流取得變更通知。避免以重複的大範圍查詢取代事件處理。
- 對帳戶、資產與區塊清單等大範圍的可迭代查詢進行分頁。
- 訂閱與觸發器優先使用範圍較窄的篩選條件。大範圍的篩選條件有助於診斷，但可能增加不必要的執行與用戶端處理。
- 將唯讀的冒煙檢查與已簽署交易的測試分開，讓端點可用性更容易診斷。

請參閱[查詢](/zh-hant/blockchain/queries.md)、[事件](/zh-hant/blockchain/events.md)與[篩選條件](/zh-hant/blockchain/filters.md)。

## 代理程式輔助開發 {#agent-assisted-development}

- 在要求代理程式撰寫交易程式碼之前，先讓它們檢視文件、SDK 程式碼與唯讀的網路狀態。
- 透過 `TAIRA_LIVE=1` 之類的環境旗標，讓實際網路測試只在明確啟用時執行。
- 不要將私鑰、帳戶復原資料、API 權杖或轉送的身分驗證標頭貼到提示中。
- 在任何代理程式送出實際的測試網交易之前，要求先提出交易計畫。計畫應指明網路、授權主體、指令、費用資產、預檢讀取、預期結果與重試行為。

如需了解 Taira MCP 工作流程，請參閱[在 SORA Nexus 上建置：Taira 與 Minamoto](/zh-hant/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents)。

## SDK 維護要點 {#sdk-hygiene}

- 使用[相容性矩陣](/zh-hant/reference/compatibility-matrix.md)，將 SDK 與二進位檔的版本一併固定。
- 讓產生的用戶端程式碼、程式碼片段與範例，與固定的上游工作區修訂版保持同步。
- 為建構交易的程式碼加入單元測試，並為應用程式所依賴的最小讀取與寫入路徑加入整合測試。
