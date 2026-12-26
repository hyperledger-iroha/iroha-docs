---
translation_locale: zh-hant
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 發布準備 {#release-readiness}

在將 Iroha 應用程式或網路變更推進到正式環境之前，先在能夠暴露相關風險的最小環境中驗證行為，再審慎地依序通過共用測試網與正式環境的關卡。

## 本機網路關卡 {#localnet-gate}

- 使用相同的 Iroha 版本系列與最接近實際的驗證節點數量，啟動可隨時捨棄的本機網路。
- 針對交易建構器、查詢剖析、拒絕處理與設定載入執行單元測試。
- 使用應用程式日後會採用的相同 SDK 或 CLI 形式，執行最小的成功讀取與寫入路徑。
- 在測試構件中擷取預期的交易雜湊、狀態、事件與狀態讀取結果。

請參閱[啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md) 與 [SDK 教學](/zh-hant/guide/tutorials/)。

## 共用測試網關卡 {#shared-testnet-gate}

- 使用 Taira 或其他共用測試網，測試端點行為、費用、帳戶注資與延遲，並進行維運演練。
- 讓實際的測試網寫入只在明確啟用時執行，使一般測試不依賴網路可用性，也不花費測試網資金。
- 在送出每筆實際的測試交易之前，驗證簽署者的資金、費用資產的中繼資料、授權主體的權限與預期狀態。
- 等待終結狀態，然後使用唯讀查詢驗證產生的狀態。

請參閱[在 SORA 3 上開發：Taira 與 Minamoto](/zh-hant/get-started/sora-nexus-dataspaces.md)。

## 主網或正式環境關卡 {#mainnet-or-production-gate}

- 正式環境應使用獨立的簽署者、資金、網域與設定路徑。不要將測試網金鑰或對水龍頭的假設帶入正式環境。
- 使用[相容性矩陣](/zh-hant/reference/compatibility-matrix.md)確認所需的跨 SDK 情境。另外，請固定並測試部署所使用的確切 CLI、對等節點二進位檔、設定與網路發行版本。
- 在發布時段之前，審查權限、費用贊助、速率限制、監控、備份狀態與回復條件。
- 高影響的寫入應要求提出書面的交易或遷移計畫。

## 回滾與復原 {#rollback-and-recovery}

- 明確定義哪些變更可以透過部署程式碼回復、哪些需要鏈上交易，以及哪些無法直接復原。
- 對於鏈上資料變更，請在正式環境的第一次寫入之前，準備好補償交易或遷移指令碼。
- 對於網路變更，請在發布期間保留先前的二進位檔、設定檔案包、已簽署的創世區塊與操作手冊，以便隨時取用。
- 升級節點之前，先停止節點，並以 `--check-config`、`--check-storage` 與 `--check-replay` 執行新的二進位檔。這些檢查不會變更已儲存的帳本。
- 根據拒絕率、佇列增長、延遲或對等節點健康狀態等客觀訊號，設定決定是否中止推出的時間點。

## 最終檢查清單 {#final-checklist}

- 設定專屬於各環境，且不包含僅供測試使用的機密資訊。
- 交易重試行為是冪等的，或有明確的上限。
- 應用程式能夠區分拒絕、到期、逾時與端點可用性故障。
- 監控涵蓋輸送量、延遲、佇列深度、拒絕、視圖變更與相關的業務事件。
- 維運人員備有針對預期故障模式的操作手冊。
- 安全性審查已涵蓋金鑰保管、權限、網路公開範圍與自動化的授權。
