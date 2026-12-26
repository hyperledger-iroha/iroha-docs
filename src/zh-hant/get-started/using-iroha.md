---
translation_locale: zh-hant
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# 使用Iroha {#using-iroha}

Iroha 記錄誰擁有資產以及哪些資產轉移成功。錢包可讓您查看請求並使用您的帳戶對其進行授權。您可以在這裡練習，無需建立帳戶或轉移資金。

## 選擇網路 {#choose-a-network}

使用 Taira 進行測試 XOR 的練習。 Minamoto 使用真實的 XOR。每個網路都有單獨的餘額。在發送任何內容之前，請檢查兩個錢包中的網路。

在支援 Taira 的錢包中建立獨立的測試帳戶。如果錢包提供水龍頭功能，可透過它申請測試用 XOR。簽署前請確認網路和金額，然後等待餘額更新。

[申領測試網 XOR · CLI](/zh-hant/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## 收到付款 {#receive-a-payment}

在您的錢包中開啟接收帳戶並共享其公共 I105 位址。準確複製整個地址，包括大寫字母和日文。切勿共享私鑰或恢復短語。

別名是帳戶的可讀名稱。請寄件者將他們的錢包解析的地址與您的地址進行比較。

<AddressInspector />

顏色分隔網路前綴、帳戶識別碼和校驗和。該圖僅顯示了部分。使用您的錢包驗證地址並單獨確認收件人。

## 連接錢包並發送 {#connect-a-wallet-and-send}

1. 打開受信任的應用程式。在接受連線之前檢查其名稱和請求的權限。
2. 選擇資產和金額。將錢包中的完整收件人地址和網路與預期目的地進行比較。
3. 檢查誰支付費用以及最高費用。拒絕任何意外的請求。批准連接和批准付款是不同的決定。
4. 批准一次並保存交易哈希。完成後斷開應用程式的連線。

處理請求需要支付手續費。若您轉出 1 XOR 並支付 0.01 XOR 的手續費，總支出為 1.01 XOR，收款人會收到 1 XOR。

## 練習轉移 {#practice-a-transfer}

選擇一個結果並完成一個測試代幣的模擬轉移。餘額和費用只是範例。沒有請求離開此頁面。

<PaymentPractice />

## 我的付款到了嗎？ {#did-my-payment-arrive}

在正確的網路上尋找原始哈希值。查看交易結果以及收款帳戶中具體資產的餘額。如果錢包失去連接，請在再次發送之前檢查相同的哈希值。

[檢查測試交易](/zh-hant/get-started/explore.md#read-a-block)

[取得有關付款失敗的協助](/zh-hant/help/overview.md)

[了解帳戶和別名的工作原理](/zh-hant/blockchain/accounts.md)
