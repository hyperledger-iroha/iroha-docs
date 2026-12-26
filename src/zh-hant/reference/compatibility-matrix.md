---
translation_locale: zh-hant
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 相容性矩陣 {#compatibility-matrix}

本頁說明每個 Iroha SDK 包含哪些功能，以及哪些跨 SDK 情境已有記錄的測試結果。您可以據此為應用程式選擇 SDK。

## 各 SDK 包含的功能 {#what-each-sdk-contains}

此表格描述固定的 [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha) 修訂版中，SDK 原始碼內的公開 API。它並不是測試結果。

| 功能 | Rust | Python | JavaScript / TypeScript | Kotlin 與 Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| I105 帳戶位址 | 是 | 是 | 是 | 是 | 是 | 是 |
| 對 Torii 的已簽署帳戶請求 | 是 | 是 | 是 | 是 | 是 | 是 |
| 建構、簽署與送出交易，然後追蹤狀態 | 是 | 是 | 是 | 是 | 是 | 是 |
| 帳戶、資產與其他記錄的篩選清單 | 是 | 是 | 是 | 是 | 是 | 是 |
| 透過 `POST /v1/query` 的已簽署查詢 | 是 | 是 | 否 | 有限 | 有限 | 是 |
| 即時事件 | 是 | 是 | 是 | 是 | 是 | 是 |
| IrohaConnect 錢包工作階段 | 是 | 是 | 是 | 是 | 是 | 否 |
| Kaigi 通話 | 是 | 是 | 是 | 是 | 是 | 是 |
| Petal Stream 光學傳輸 | 是 | 是 | 是 | 是 | 是 | 是 |
| Kagemusha 離線錢包 | 否 | 否 | 唯讀 | 是 | 是 | 否 |

部分儲存格需要進一步說明：

- **有限**表示 SDK 只將 `POST /v1/query` 用於一個目的：檢查交易是否位於已提交的區塊中。其他讀取請使用篩選清單。
- **唯讀**表示 SDK 可以從 Torii 擷取錢包佐證資料。它無法持有錢包或進行付款。
- Java 應用程式使用 Kotlin 程式庫 `core-jvm` 與 `client-android`。
- Petal Stream 是適用於 Rust（`iroha_petal`）與 Python（`iroha-petal`）的獨立套件。

若要安裝 SDK 並傳送第一筆交易，請參閱 [SDK 教學](/zh-hant/guide/tutorials/index.md)。

## 已記錄的情境結果 {#recorded-scenario-results}

下表會載入固定修訂版的隨附快照。其內容包括：

- 第一欄為**情境**
- 其餘各欄為 **SDK**
- **狀態符號**表示已涵蓋、失敗與缺少資料

只有經更新工作流程驗證的結果，才會回報為已涵蓋或失敗。若情境沒有固定修訂版的佐證資料，會顯示為缺少資料，而不會沿用其他原始碼修訂版的結果。缺少資料並不表示該 SDK 沒有此功能。

<CompatibilityMatrixTable />

::: info
只有在要以相容的即時後端覆寫內建快照時，才設定 `VITE_COMPAT_MATRIX_URL`。沒有設定該變數時，頁面會載入 `src/public/compat-matrix.json`。
:::
