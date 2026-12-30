---
translation_locale: zh-hant
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# 建立一個應用程式 {#build-an-application}

使用 Node.js 24 運行六個小應用程式。每個應用程式都從本地範例資料開始並檢查其結果。然後按照連結的操作指南將範例資料替換為帳本操作。在新的本地網路上開始每個寫入練習。

[啟動本地網絡](/zh-hant/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">下載範例</a>

## 忠誠度積分 {#loyalty-points}

執行下載目錄中的第一個範例。發行100積分，獎勵25給客戶並兌換10。發行者保留75，客戶持有15。剩餘供應量為90。

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[註冊並鑄造積分資產](/zh-hant/cookbook/fungible-assets.md)

使用單獨的客戶帳戶。獲獎後，讓客戶授權兌換。比較銷毀後的餘額和總供應量。檢查誰可以使用缺乏鑄幣許可的第二個帳戶發放積分。

[授予範圍權限](/zh-hant/cookbook/permissions-and-roles.md)

## 數位門票 {#digital-tickets}

發行編號票並將其轉讓給客人。門口查一下現在的主人，並記錄一次入場狀況。第二次掃描必定失敗。

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[登記並轉讓門票](/zh-hant/cookbook/nfts.md)

將准入決策保留在單一原子操作中。在一個閘上串列掃描或在多個閘的合約中強制執行規則。等待入場記錄後再開門。

[建置並測試合約](/zh-hant/cookbook/smart-contracts.md)

## 市場 {#marketplace}

為訂單預留 12 個代幣。交貨後將其釋放給賣方，或在取消時退還給買方。嘗試兩個分支並驗證託管機構不能支付兩次。

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[開啟並檢查託管](/zh-hant/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

使用託管識別碼儲存訂單參考。發布後，驗證最終狀態和賣家餘額。結算後退款是與原始收據相關的單獨付款。

[發出退款](/zh-hant/blockchain/payments.md)

## 多簽資金審批 {#treasury-approvals}

創建三個簽署者，權重分別為1、1和2。總共需要3。前兩個不能單獨授權付款。重複簽名不會增加任何重量。

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[註冊政策並批准提案](/zh-hant/cookbook/multisig.md)

為國庫提供資金，用轉帳替換範例元資料指令，並在批准之前審查確切的指令哈希。達到閾值後檢查收件人餘額。

## 錢包付款 {#wallet-checkout}

將錢包與付款會話配對。顯示金額和目的地。拒絕付款必須使訂單未付款。批准後，將交易哈希與訂單一起儲存。

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[連接瀏覽器和錢包](/zh-hant/cookbook/wallet-connect.md)

先嘗試拒絕。然後提交一筆已批准的付款，並將其收據與請求的金額和目的地進行比較，然後再履行訂單。

## 支付監控 {#payment-monitor}

觀看兩次付款。第一個之後斷開連接，重播副本並從儲存的記錄中恢復第二個。每筆成功付款計算一次。

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[訂閱現場活動](/zh-hant/cookbook/stream-events.md)

提交前打開流。保留最後處理的區塊和交易哈希。重新連接後，協調每個遺失的區塊並忽略重複的雜湊值。在記入訂單之前確認結果。

[檢查儲存的交易](/zh-hant/cookbook/submit-and-verify-transactions.md)
