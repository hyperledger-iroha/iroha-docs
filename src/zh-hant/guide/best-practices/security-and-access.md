---
translation_locale: zh-hant
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 安全性與存取 {#security-and-access}

Iroha 的安全實務應以範圍較窄的授權、受控的金鑰保管、明確的網路公開範圍與可稽核的變更為基礎。

## 金鑰保管 {#key-custody}

- 以正式環境等級的熵產生正式環境金鑰，並將私鑰存放在儲存庫、議題追蹤系統、提示、聊天記錄與 CI 輸出之外。
- 用戶端、對等節點、創世區塊簽署、驗證節點、費用贊助者與技術帳戶應使用不同的金鑰資料。
- 依照書面流程輪替金鑰，並在實際事故發生之前演練復原。
- 當部署風險有此必要時，高價值的簽署金鑰應使用硬體或作業系統支援的儲存。

請參閱[產生密碼學金鑰](/zh-hant/guide/security/generating-cryptographic-keys.md)與[儲存密碼學金鑰](/zh-hant/guide/security/storing-cryptographic-keys.md)。

## 權限 {#permissions}

- 授予能支援工作流程的最小權限權杖或角色。
- 服務、觸發器、代理程式與自動化應優先使用專用的技術帳戶。避免透過維運人員的個人帳戶執行長期運作的自動化。
- 在創世區塊中決定由誰持有 `CanManagePeers`、`CanManageRoles` 與 `CanUpgradeExecutor`。預設執行器不允許任何人在之後授予這些權限。
- 在生產啟動之前,審查對等節點管理,後設資料突變,鑄造、銷毀,觸發註冊,執行器更改和 SORA Nexus 治理權.
- 在需要暫時性權限的維護時段或遷移結束後，撤銷這些權限。

請參閱[權限](/zh-hant/blockchain/permissions.md)與[權限權杖](/zh-hant/reference/permissions.md)。

## 網路暴露 {#network-exposure}

- 依環境限制點對點、Torii、遙測與維運人員路由。開放公開讀取，並不代表開放公開寫入或維運存取。
- 在適合該部署的地方，使用 VPN、防火牆、反向代理、TLS 終止與速率限制。
- 不要讓基本驗證的認證資訊、代理伺服器權杖與轉送的標頭出現在已提交至儲存庫的設定中。
- 測試未經授權的用戶端是否確實無法連線至受限制的路由。

請參閱[虛擬私人網路](/zh-hant/guide/security/vpn.md)與 [Torii 端點](/zh-hant/reference/torii-endpoints.md)。

## 詐欺與濫用監控 {#fraud-and-abuse-monitoring}

- 監控帳本事件與維運訊號，以發現非預期的資產移動、權限授予、觸發器變更、對等節點變更與重複遭拒的交易。
- 以交易雜湊、區塊高度、事件記錄、日誌與狀態快照保全相關跡證。
- 將警示送交負責受影響資產或工作流程的安全、維運與業務負責人。

請參閱[詐欺監控](/zh-hant/guide/security/fraud-monitoring.md)。

## 代理程式與自動化防護措施 {#agent-and-automation-guardrails}

- 自動化先從唯讀權限開始，只有在工作流程經過審查之後才加入寫入授權。
- 對實際網路的變更應要求明確的人工核准，除非該自動化是刻意部署的正式環境服務。
- 不要在給代理程式的提示中暴露私鑰。請使用本機程式碼，從環境變數、鑰匙圈、硬體簽署裝置或版本控制所忽略的設定檔載入機密資訊。
- 以能夠支援稽核且不洩漏機密資料的方式，記錄自動化的決策。
