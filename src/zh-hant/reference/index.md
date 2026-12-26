---
translation_locale: zh-hant
translation_source: /reference/index.md
translation_source_hash: 8cd156e18e50733e326f0e3dfb7545e1da5d0267027a29891ebe46c525b7ddff
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 參考 {#reference}

您可以在此查閱 Iroha 3 的確切格式、路由、命令與設定。如需概念說明，請從 [Iroha 的運作方式](/zh-hant/blockchain/iroha-explained.md)開始。如需逐步操作的工作，請參閱[開始使用](/zh-hant/get-started/index.md)與[實作範例](/zh-hant/cookbook/index.md)。

## HTTP API {#http-api}

- [Torii 端點](/zh-hant/reference/torii-endpoints.md)：路由系列、用途與身分驗證
- [Torii API 主控台](/zh-hant/reference/torii-api-console.md)：每項已記載於文件的操作，並附請求表單
- [查詢](/zh-hant/reference/queries.md)：讀取帳本狀態的查詢

## 帳本資料 {#ledger-data}

- [指令](/zh-hant/reference/instructions.md)：變更帳本狀態的操作
- [權限](/zh-hant/reference/permissions.md)：權限權杖及其允許的動作
- [I105 帳戶位址格式](/zh-hant/reference/i105.md)
- [命名慣例](/zh-hant/reference/naming.md)：名稱與別名的規則
- [資料模型結構描述](/zh-hant/reference/data-model-schema.md)：以 JSON 呈現的所有型別
- [Norito](/zh-hant/reference/norito.md)：用於交易與儲存的二進位格式

## 節點運作 {#node-operation}

- [使用 Iroha 二進位檔](/zh-hant/reference/binaries.md)：各程式及其建置方式
- [`iroha3d` 命令列](/zh-hant/reference/iroha3d-cli.md)：節點常駐程式的選項
- [節點設定](/zh-hant/reference/peer-config/index.md)及其[參數](/zh-hant/reference/peer-config/params.md)
- [創世區塊參考](/zh-hant/reference/genesis.md)：網路的第一個區塊

## SDK {#sdks}

- [相容性矩陣](/zh-hant/reference/compatibility-matrix.md)：各 SDK 包含的內容
- [外部函式介面](/zh-hant/reference/ffi.md)：SDK 背後的原生程式庫

## 術語 {#terms}

- [詞彙表](/zh-hant/reference/glossary.md)

實作原始碼與緊鄰程式碼的規格，請參閱 [Iroha 儲存庫](https://github.com/hyperledger-iroha/iroha)。
