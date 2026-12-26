---
translation_locale: zh-hant
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: fb3f80c6b9e1cbc036cfa5b8603e697f9af2c911a98b46583e163de7a7640c91
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+reviewed-source-title-amendment+reviewed-delta
---
# 發布準備 {#release-readiness}

在推進 Iroha 應用或網路變更之前，先在能夠暴露相關風險的最小環境中演練該變更。在 Taira 和生產環境中，以四個驗證者進行演練以及執行固定時長的故障測試（例如 24 小時測試）都是可選的。請參閱固定版本的[網路部署規格](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/network_deployment.md)。

部署至 Taira 或生產環境無須執行任何迴歸檢查。Taira 要求使用已簽名的原始碼，並妥善保管建置產物。部署流程仍會執行預檢、經過認證的引導，以及最終性和就緒檢查。請參閱固定版本的 [Taira 發布準備契約](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md)。

## 可選的本地網路診斷 {#optional-localnet-diagnostics}

- 啟動可拋棄的本機網路，使用相同的 Iroha 發行軌道，並採用實務上最接近正式環境的驗證者數量。
- 對交易建構器、查詢解析、拒絕處理與設定載入執行單元測試。
- 透過應用程式日後會使用的相同 SDK 或 CLI 介面，測試最小且可成功完成的讀取與寫入路徑。
- 在測試成品中記錄預期的交易雜湊、狀態、事件與狀態讀取結果。

請參閱[啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md)與 [SDK 教學](/zh-hant/guide/tutorials/)。

## 可選的共享測試網診斷 {#optional-shared-testnet-diagnostics}

- 使用 Taira 或其他共享測試網，驗證端點行為、費用、帳戶資金、延遲，並演練維運程式。
- 即時測試網寫入應保持為選擇啟用，避免一般測試執行依賴網路可用性或耗用測試網資金。
- 提交每筆即時測試交易前，確認簽署者資金、費用資產中繼資料、許可權與預期狀態。
- 等待交易進入最終狀態，再以唯讀查詢驗證產生的狀態。

請參閱[在 SORA Nexus 上建置：Taira 與 Minamoto](/zh-hant/get-started/sora-nexus-dataspaces.md)。

## 主網或生產環境部署 {#mainnet-or-production-deployment}

- 正式環境須使用獨立的簽署者、資金、網域與設定路徑。不得沿用測試網金鑰或水龍頭相關假設。
- 固定部署使用的確切 CLI、對等節點執行檔、設定與已簽署原始碼。使用[相容性矩陣](/zh-hant/reference/compatibility-matrix.md)進行可選的跨 SDK 診斷。
- 在發布時段前審查許可權、費用贊助、速率限制、監控、備份狀態與回滾條件。
- 高影響寫入必須具備書面的交易或移轉計畫。

## 回滾與復原 {#rollback-and-recovery}

- 定義哪些變更可透過程式碼部署回滾、哪些需要鏈上交易，以及哪些無法直接復原。
- 對於鏈上資料變更，請在第一次寫入正式環境之前準備補償交易或移轉指令碼。
- 對於網路變更，發布期間應保留上一版執行檔、設定套件、已簽署的創世區塊資料與維運手冊。
- 依拒絕率、佇列成長、延遲或對等節點健康狀態等客觀訊號，設定中止推出的決策點。

## 最終檢查清單 {#final-checklist}

- 設定依環境區分，且不包含僅供測試使用的機密資訊。
- 交易重試行為具冪等性，或具有明確的次數上限。
- 應用程式能區分拒絕、逾期、逾時與端點不可用等失敗情況。
- 監控涵蓋輸送量、延遲、佇列深度、拒絕、檢視變更與相關業務事件。
- 維運人員備有預期失敗模式的操作手冊。
- 安全審查已涵蓋金鑰保管、許可權、網路暴露範圍與自動化許可權。
