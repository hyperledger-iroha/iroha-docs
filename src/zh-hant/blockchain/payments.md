---
translation_locale: zh-hant
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 支付 {#payments}

Iroha 可以在一個原子步驟中移動資金，向雙方證明資金已移動，並在之後依據原始付款退款。本頁涵蓋原生付款指令、收據、退款、費用、付款 QR 碼、ISO 20022 橋接服務與離線錢包。

選擇符合需求的工具：

| 您想要 | 使用 |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| 移動資產一次，不需追蹤發票 | [`Transfer`](/zh-hant/blockchain/instructions.md) 指令 |
| 支付發票恰好一次，並保留收據 | 含一筆資金移動的 `SettleAtomic` |
| 以全有或全無的方式付款給多人或兌換資產 | 含多筆資金移動的 `SettleAtomic` |
| 保留資金，直到條件成立為止 | 含託管結算分支的 `SettleAtomic`，或[原生託管](/zh-hant/blockchain/escrow.md) |
| 隱藏當事方與金額 | [原子隱私結算](/zh-hant/get-started/atomic-private-settlement.md) |
| 連接使用 ISO 20022 的銀行系統 | [ISO 20022 橋接服務](#accept-iso-20022-messages) |
| 在沒有網路的情況下以手機對手機付款 | [離線錢包](#pay-offline)，不具備正式環境資格 |

`SettleAtomic` 付款是公開的。任何能讀取該資料空間的人都會看到付款方、接收者、資產、金額與業務參考編號。

## 使用 SettleAtomic 付款 {#pay-with-settleatomic}

`SettleAtomic` 是承載完整付款指示的單一指令：

| 欄位 | 意義 |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | 必須執行該付款的網路 |
| `settlement_id` | 業務識別：一個 `owner` 帳戶與一個 `reference` |
| `movements` | 最多 255 筆資金移動，每筆包含來源餘額、接收者與金額 |
| `escrows` | 最多 16 筆在滿足條件之前需鎖定的金額 |
| `expires_at_height` | 可以執行該付款的最後區塊高度 |
| `metadata` | 簽章所涵蓋的額外資料 |

一筆付款指示至少需要一筆資金移動或一筆託管。帳本會在變更任何餘額之前檢查每個結算分支，因此不是全部套用，就是全部不套用。由此產生三項規則：

- 每個來源都必須能夠以執行付款指示之前的餘額支應其付款。在同一筆付款指示中收到的資金，不能用來支付另一筆資金移動。
- 每個接收者帳戶都必須已經存在。
- 資金移動必須依來源與接收者排序，且不得重複。JavaScript 建構器會為您排序。

此 JavaScript 範例為一張發票建構 12.5 單位的付款：

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### 為每筆付款指定業務識別 {#give-each-payment-a-business-identity}

`settlement_id` 指名業務事件，例如發票或訂單。其 `owner` 必須是在此付款指示中付款的帳戶；若為單筆付款，則為付款方。兩個付款方可以使用相同的 `reference` 而不會衝突。

成功的付款會永久用掉其業務識別。這就是可以安全重試的原因：

- 如果再次傳送同一筆付款，帳本會以 `AlreadySettled` 拒絕該副本，並指向原始付款所在的區塊。
- 如果以不同的金額、接收者或到期高度重複使用該業務識別，則會以 `ConflictingIntent` 拒絕。

遭到拒絕的副本不會移動任何資金。對於由付款方簽署、只有一筆資金移動且沒有託管的付款，副本也不會產生費用。

請勿以金額或接收者組成參考編號。否則訂單變更後會取得新的業務識別，客戶就可能付款兩次。

### 從多個帳戶付款 {#pay-from-more-than-one-account}

簽署者只能從自己的餘額扣款。其他每個付款方都必須先授予簽署者 `CanExecuteSettlement` 權限以表示同意。該權限會指明確切的餘額、結算識別，以及完整付款指示的雜湊。如果任何條款變更，雜湊就會改變，該權限也就不適用。在付款指示執行之前，付款方可以撤銷該權限。

在 JavaScript 中，`settleAtomicIntentHash` 會回傳需要核准的雜湊。

### 鎖定資金直到滿足條件 {#lock-money-until-a-condition-is-met}

託管結算分支會從來源扣款，並由帳本保管該金額。指名的鑑證者確認條件後，受益人即可收到款項。如果鑑證者未在 `expires_at_ms` 之前確認，帳本會將款項退還給來源。除此之外，該託管的行為與任何[條件式託管](/zh-hant/blockchain/escrow.md)相同。

## 取得並驗證收據 {#get-and-verify-a-receipt}

成功的付款指示會寫入永久的 `SettlementReceipt`，其中包含解析後的資金移動、付款指示的雜湊，以及所開立的託管。失敗的付款指示則不會寫入收據。使用 `FindSettlementReceiptById` 查詢讀取收據。結算識別中的擁有者可以讀取收據。其他任何人則需要該帳戶的 `CanReadAccountData`，或 `CanReadAllLedgerData`。

查詢的回答只是單一節點的回報。在出貨或為客戶入帳之前，請自行驗證付款。SDK 付款用戶端會從您信任的創世區塊開始，逐一檢查區塊憑證直到該筆付款，然後檢查已簽署的交易、其結果與費用。只有通過檢查時，才會回傳 `VerifiedPaymentReceipt`。

`NativePaymentSession` 會在 Rust、適用於 Node.js 的 JavaScript、Swift、Kotlin 與 Java 中處理此流程。它適用於由付款方簽署的單筆全域餘額移動。它會在磁碟上保留加密的日誌，因此當機不會遺失或重複付款：

| 操作 | 作用 |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | 尋找先前的成功結果。如果沒有，則最多簽署並傳送一筆新交易 |
| `resume` | 以先前已簽署的交易繼續。絕不簽署新的交易 |
| `recover` | 只檢查結果。不簽署也不傳送任何內容 |

逾時之後，請呼叫 `resume` 或 `recover`，而不要發起新的付款。CLI 提供相同的操作：

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

[CLI 參考](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments)說明了輸入檔案，以及 `workflow-id`、`resume`、`recover` 與 `credit` 命令。

### 只為客戶入帳一次 {#credit-a-customer-once}

代多位客戶收款的銀行或商店，可以將經過驗證的收據傳給 `PaymentInbox`。它會為每個付款識別儲存一筆入帳，即使同一份佐證資料多次到達或服務重新啟動也一樣。請將這筆已儲存的記錄視為入帳本身。請勿另外增加某個獨立的餘額。

## 退款 {#refund-a-payment}

由接收者簽署退款。退款是一筆方向相反的新 `SettleAtomic` 付款，並透過其中繼資料與原始付款連結：

| 種類 | 中繼資料鍵 | 金額 |
| ------- | ------------------------------- | ------------------------------------------------------- |
| 全額 | `native_payment_full_return` | 全部原始金額 |
| 部分 | `native_payment_partial_return` | 少於原始金額，並附上由您指定的分次編號 |

帳本會追蹤原始付款中還可以退還多少金額。所有已連結的退款加總絕不能超過該金額，即使多筆退款進入同一個區塊也一樣。每筆退款都有自己的收據，而原始收據不會變更。

只有由付款方直接簽署的單筆全域餘額付款，才能有已連結的退款。批次、託管以及來自智慧合約的付款則不能。將資產以一般移轉退回給付款方是可行的，但帳本不會將其與原始付款連結。

JavaScript、Swift、Kotlin 與 Java 使用 `fullReturn` 建構全額退款。Rust SDK 則可使用 `NativePaymentFullReturnRequest` 與 `NativePaymentPartialReturnRequest` 建構這兩種退款。

## 支付費用 {#pay-the-fees}

網路可以對每筆交易收取費用。簽署者會聲明由誰支付，以及最多可以收取多少：

1. 將未簽署的交易傳送至 `POST /v1/fees/quote`。節點會回傳每項收費的費用。
2. 將報價複製到交易中，作為已簽署的上限。帳本收取的費用絕不會超過您簽署的金額。
3. 簽署並送出。實際費用會出現在交易結果中。

支付者可以是簽署者或贊助者。贊助者會為金庫注資並設定預算與規則，之後已加入的使用者就不需支付費用。請參閱[為私有資料空間贊助費用](/zh-hant/get-started/private-dataspace-fee-sponsor.md)。

網路也可以對某一種零售資產的付款另外收取驗證費。[SORA 議會](/zh-hant/blockchain/governance.md)必須先施行其政策。該政策會設定每個已加入的錢包每月可以免費付款的次數、之後每筆付款的價格，以及取決於平均餘額的每月維護費。從 `POST /v1/validation-fee/quote` 取得確切費用。

## 使用 QR 碼請求付款 {#request-a-payment-with-a-qr-code}

付款請求 QR 碼會包含接收者與網路，並可包含資產、金額與簡短說明中的任意幾項。Rust、JavaScript、Kotlin 與 Swift SDK 都能讀寫相同的格式。在 JavaScript 中，對應的函式為 `encodePaymentQrV1` 與 `decodePaymentQrV1`。

付款請求沒有經過簽署，無法證明是由誰建立的。錢包必須檢查網路是否與自身的網路相符，向使用者顯示接收者、資產、金額與費用，並將說明視為不受信任的文字。

## 接受 ISO 20022 訊息 {#accept-iso-20022-messages}

ISO 20022 是銀行用於付款的訊息格式。節點可以執行橋接服務，將其中兩種訊息轉換為原生付款：

| 訊息 | 意義 | 在帳本上的結果 |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | 銀行之間的客戶貸記轉帳 | 一筆 `SettleAtomic` |
| `pacs.009` | 金融機構之間的轉帳 | 一筆 `SettleAtomic` |
| 其他 | 狀態、退匯、取消、證券、擔保品 | 僅記錄，不移動資金 |

橋接服務預設為關閉。在 `[torii.iso_bridge]` 之下將其開啟。維運人員會將 IBAN 對應至帳戶、將貨幣對應至資產，設定每種貨幣的最高金額，並列出參與機構及其簽署金鑰。內建設定檔會依據 `generic-iso20022`、`swift-cbpr-plus`、`fedwire-funds`、`sepa-sct-inst` 或 `securities-csd` 的規則檢查訊息。

實務上最重要的有以下三點：

- **已接受不等於已付款**。橋接服務在儲存訊息後會回應 `202 Accepted`。請持續輪詢該訊息，直到其交易提交為止，並在為任何人入帳之前驗證收據。
- **橋接服務無法在未經同意的情況下取走資金**。它以自己的帳戶簽署。如果付款債務人是另一個帳戶，該帳戶必須先針對確切的付款指示授予 `CanExecuteSettlement`。
- **`pacs.004` 退匯只是一份回報**。它不會退款給付款方。請另外送出已連結的退款。

設定檔只會驗證訊息，並不會將節點連接至 Swift、Fedwire 或 SEPA。路由與必要欄位請參閱 [ISO 20022 參考](/zh-hant/reference/torii-endpoints.md#iso-20022-bridge)。

## 結算買賣 {#settle-trades}

這些指令會同時結算一筆買賣的雙方。每個指令都需要每個扣款帳戶對確切條款的同意：

| 買賣類型 | 指令 | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| 款券同步交割 | `DvpIsi` | `iroha app settlement dvp` |
| 款對款同步收付 | `PvpIsi` | `iroha app settlement pvp` |
| 依預言機匯率進行貨幣兌換 | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| 附買回協議 | `RepoIsi`、`ReverseRepoIsi` | `iroha app repo` |
| 債券票息與贖回 | `RegisterBond`、`RecordBondCashflow` 等 | 無 |

貨幣兌換會透過支付走廊進行：這是一項受治理的政策，指明兩種資產、匯率來源、儲備擁有者，以及每筆付款與每個時間區間的限額。帳戶需要 `CanSetFxCorridorPolicy` 才能變更支付走廊。

完整規則請參閱[附買回協議](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md)與[債券](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md)的規格。

## 離線付款 {#pay-offline}

Kagemusha 是一種錢包協定，可在沒有網路的情況下以手機對手機付款。其運作方式就像從帳戶儲值的現金。

::: warning
Kagemusha 已在節點以及 Kotlin 與 Swift SDK 中實作，但不具備正式環境資格。完整流程仍需在實體手機上以真實證明通過資格驗證，而且其證明系統尚未完成獨立審查。請勿儲入真實價值。
:::

<FlowScene name="offlinePayment">

1. 付款方在連線時從帳戶儲值。
2. 接收者的手機顯示付款請求。
3. 付款方的手機回傳附有證明的付款。接收者的手機在沒有網路的情況下加以檢查。
4. 接收者之後連線，並將價值轉回帳戶。

</FlowScene>

1. **加入**：手機在連線時於其安全硬體中建立付款金鑰。發行者會檢查廠商的硬體鑑證，並為錢包簽署認證資訊。維運人員以 `torii.kagemusha_enrollment` 啟用此服務。
2. **儲值**：帳本將金額從帳戶移至儲備，並寫入儲值收據。之後錢包即可離線花用該金額。
3. **付款**：接收者的手機針對此付款方與金額建立請求。付款方核准後，其手機會回傳一筆付款，並附上零知識證明，證明該價值來自真實的儲值且先前未曾花用。接收者的手機會自行檢查證明，並以入帳收據回應。過程中沒有任何伺服器參與。
4. **轉回**：任何持有者都可以連線，將價值轉回為帳戶餘額。對於每次轉回，儲備只會支付一次。

手機完成一個本機證明步驟後，收到的價值即可再次離線花用。轉手次數沒有上限。

請了解下列限制：

- **付款方的手機一旦提交付款，付款即為最終確認**。沒有取消、逾時或退款。如果連線中斷，付款方只能將同一筆付款重新傳送給同一位接收者。
- **安全性取決於手機**。防範雙重花用的保護，是以未經 root 或越獄的廠商作業系統以及正常運作的安全硬體為前提。鑑證是在加入時檢查的，無法保護之後遭到入侵控制的手機。
- **每種資產都必須先有儲備帳戶**。該帳戶會將自己註冊為儲備，並需要該資產的 `CanManageKagemushaWallet`。註冊是永久性的。

儲值與轉回都是一般的帳本記錄：帳戶、資產與金額皆為公開。手機之間的付款不會傳送至帳本，但並非匿名。手機會交換錢包 ID 以及每個帳戶 ID 的雜湊，因此每一方都能認出自己已知的帳戶。

### 在手機之間傳輸資料 {#move-data-between-phones}

手機可以透過 QR 碼、NFC 或近距離連線交換這些訊息。Petal Stream 是另一種方式：這是由櫻花花瓣組成的動畫碼，由一個螢幕播放，再由另一支手機的相機讀取。相機可以從任何影格開始並略過影格，因為串流會持續傳送修復資料。接收者不需要回覆。

Petal Stream 可以承載任何小型酬載，在預設的接收端設定下最多為 65,536 位元組。它只檢查傳輸錯誤，不會加密或簽署，因此任何拍攝該螢幕的人都能讀取酬載。

Rust、Kotlin、Swift、JavaScript、Python 與 C# 程式庫都已實作此功能。使用 CLI 試用：

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## 相關頁面 {#related-pages}

- [原生資產託管](/zh-hant/blockchain/escrow.md)
- [原子隱私結算](/zh-hant/get-started/atomic-private-settlement.md)
- [互通性](/zh-hant/blockchain/interoperability.md)
- [詐欺監控](/zh-hant/guide/security/fraud-monitoring.md)
- [原生結算規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [付款 QR 規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Petal Stream 規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
