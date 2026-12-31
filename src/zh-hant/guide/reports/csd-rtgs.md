---
translation_locale: zh-hant
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# CSD 與 RTGS 結算 {#csd-and-rtgs-settlement}

中央證券存管機構（CSD）記錄證券的擁有者。即時總額清算（RTGS）系統則移轉用來支付該證券的款項。如果這兩個系統在不同時間執行，其中一方就要承擔風險：可能交付了證券卻沒有收到款項，或付了款卻沒有收到證券。

Iroha 在單一步驟中移轉雙方的標的，藉此消除該風險。這種做法曾在與亞洲開發銀行及 Fujitsu 合作的概念驗證中試行，將 CSD 與 RTGS 系統連結起來。本頁說明如何使用 Iroha 3 建置這樣的連結。

## 為兩個系統建立模型 {#model-the-two-systems}

| 市場中的角色 | 在帳本上 |
| --- | --- |
| 證券 | 由存管機構擁有的資產定義。如果帳本還必須支付票息，請使用[債券](/zh-hant/blockchain/financial-instruments.md#bonds)。 |
| 款項 | 由中央銀行或其代理人擁有的資產定義 |
| 參與者 | 同時持有兩種資產的帳戶 |
| 識別碼，例如 ISIN | 證券資產定義上的中繼資料 |
| 規定誰可以持有或傳送的規則 | [權限](/zh-hant/blockchain/permissions.md)與[移轉控制](/zh-hant/blockchain/financial-instruments.md#asset-transfer-controls) |

## 結算一筆買賣 {#settle-a-trade}

款券對付（DvP）使用一個 `DvpIsi` 指令，其中包含兩個結算分支：

<FlowScene name="settlement">

1. 買方與賣方就條款達成一致。雙方都從這些條款計算出相同的雜湊。
2. 買方針對該雜湊授予 `CanExecuteSettlement`。
3. 賣方簽署並送出結算。
4. 證券與現金在同一個步驟中轉手。如果其中一個結算分支失敗，兩者都不會移動。

</FlowScene>

完整的 Rust 範例請參閱[結算](/zh-hant/blockchain/financial-instruments.md#settlement)。賣方可在命令列中使用下列命令結算：

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

結算 ID 以 `$` 連接您的參考編號與擁有者的帳戶。它只能成功一次，因此重複送出不會使同一筆買賣結算兩次。最後兩個選項會為使用 ISO 20022 訊息的系統寫入該結算的 `sese.023` 預覽。這些選項不會改變帳本的行為。

若要兌換兩種貨幣，請以 `iroha app settlement pvp` 使用款對款同步收付（PvP）。

## 讓兩個系統保持分離 {#keep-the-two-systems-apart}

存管機構與中央銀行往往無法共用同一個帳本。讓它們在 SORA Nexus 上各自擁有自己的[資料空間](/zh-hant/blockchain/lanes-and-dataspaces.md)，並具有各自的規則與餘額。一筆結算仍可涵蓋兩者：

- [原子隱私結算](/zh-hant/get-started/atomic-private-settlement.md)可結算位於不同私有資料空間的結算分支，並對金額保密。
- [通道與資料空間](/zh-hant/blockchain/lanes-and-dataspaces.md)說明一筆交易如何同時變更多個資料空間。

## 連接現有系統 {#connect-existing-systems}

Torii 提供 ISO 20022 橋接服務，並具有 `securities-csd` 設定檔。它接受下列證券訊息：

| 訊息 | 用途 |
| --- | --- |
| `sese.023` | 結算指示 |
| `sese.024` | 結算狀態 |
| `sese.025` | 結算確認 |
| `colr.012` | 擔保品替換 |

橋接服務會依據維運人員提供的參考資料檢查每則訊息，例如金融工具、交易場所與結算帳戶。它會記錄訊息及其狀態，但不會自行連線至 CSD 或 RTGS 網路。該連線必須由維運人員負責運作。請參閱 [ISO 20022 橋接服務](/zh-hant/reference/torii-endpoints.md#iso-20022-bridge)。

## 上線之前 {#before-you-go-live}

- 測試付款分支失敗的情況，並檢查證券是否確實沒有移轉。
- 測試缺少同意與金額變更的情況。兩者都必須使結算失敗。
- 將兩種資產與 CSD 及 RTGS 系統的記錄進行核對。
- 決定誰可以封鎖帳戶，並測試該項控制。
- 完成[發布準備](/zh-hant/guide/best-practices/release-readiness.md)。
