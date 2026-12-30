---
translation_locale: zh-hant
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# 探索Taira {#explore-taira}

從瀏覽器檢查公共測試網路。從離線範例開始或從 Taira 請求快照。您不需要錢包、代幣或安裝。

## 讀取一個區塊 {#read-a-block}

高度以塊為單位。隊列對等待進入區塊的交易進行計數。空閒網路可以保持在相同的高度。

`peers` — 連線到此節點的其他節點數量。

<TairaExplorer />

## 閱讀收據 {#read-a-receipt}

將收據上的雜湊值與錢包中的雜湊值進行匹配。區塊號告訴您交易記錄在哪裡。一個區塊可以包含被拒絕的交易，因此也要檢查單一結果。

- `authority` — 授權這筆交易的帳戶。
- `status` — 記錄在區塊中的交易結果。比較範例區塊中的兩筆交易，只有一筆成功。

尋找僅將公共交易哈希發送到 Taira。切勿輸入私鑰。如果收據遺失，請驗證網路並稍後再次檢查相同的雜湊值。

## 自己嘗試一下 {#try-it-yourself}

[練習錢包支付](/zh-hant/get-started/using-iroha.md)

[用程式碼讀取公共數據](/zh-hant/cookbook/query-ledger-state.md)

[建立測試帳戶並為其提供資金](/zh-hant/cookbook/connect-to-taira.md)
