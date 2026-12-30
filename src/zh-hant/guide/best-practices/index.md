---
translation_locale: zh-hant
translation_source: /guide/best-practices/index.md
translation_source_hash: b668a6053f9c34cc6c801d29cb627fcd4d5bdd81a99f2374df2f8192f21edf4b
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 最佳實務 {#best-practices}

本節彙整適用於 Iroha 應用程式與網路的正式環境導向指引。內容依您需要做出的決策編排，而不是依恰好實作該決策的功能編排。

在共用測試網演練、正式環境上線或重大用戶端發布之前，請將本節當作檢查清單使用。

## 類別 {#categories}

| 類別 | 重點 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [應用程式開發](./application-development.md) | 用戶端設定、交易送出、重試、事件、查詢與代理程式輔助開發 |
| [資料建模](./data-modeling.md) | 網域、帳戶、資產、NFT、中繼資料、鏈外資料與命名慣例 |
| [網路部署](./network-deployment.md) | 創世區塊、拓撲、對等節點金鑰、Torii 公開範圍、共識設定與環境區隔 |
| [維運](./operations.md) | 可觀測性、操作手冊、備份、變更管理、容量檢查與事故處理 |
| [安全性與存取](./security-and-access.md) | 機密資訊處理、權限、技術帳戶、網路存取與稽核軌跡 |
| [發布準備](./release-readiness.md) | 本機網路、Taira、Minamoto、相容性檢查、實際網路的防護措施與回復規劃 |

## 通用規則 {#cross-cutting-rules}

- 將本機開發、共用測試網與正式環境的設定分開。
- 將創世區塊、對等節點拓撲、執行器政策與金鑰資料視為受控管的部署構件。
- 審慎地為長久保存的帳本狀態建模。不要把中繼資料當作堆放大型、私人或頻繁變動資料的地方。
- 透過能夠處理拒絕、到期、重試與延遲狀態的冪等工作流程送出交易。
- 優先採用範圍較窄的權限、專用的技術帳戶與明確的操作手冊，而不是廣泛的管理員存取權。
- 使用一次性本地網路和共享測試網進行可選診斷。完整的迴歸執行、演練和浸泡測試時長都不是部署前提；已簽名原始碼的保管以及部署工作流自身的檢查仍然適用。

## 相關參考資料 {#related-references}

- [設定與管理](/zh-hant/guide/configure/overview.md)
- [安全性](/zh-hant/guide/security/)
- [效能與指標](/zh-hant/guide/advanced/metrics.md)
- [相容性矩陣](/zh-hant/reference/compatibility-matrix.md)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
- [權限權杖](/zh-hant/reference/permissions.md)
