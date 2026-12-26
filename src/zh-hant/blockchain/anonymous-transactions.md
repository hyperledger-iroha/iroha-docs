---
translation_locale: zh-hant
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 匿名交易 {#anonymous-transactions}

Iroha 可以利用隱私池，讓付款細節不出現在公開帳本上。池中持有的是加密票據，而不是帳戶餘額，且每筆移轉都帶有零知識證明，以證明隱藏的票據收支平衡。您可以透過本頁了解有哪些池、每種池隱藏哪些內容，以及哪些內容仍是公開的。

::: warning 尚不具備正式環境資格
只有在網路的治理程序建立池之後，該網路上才會有這個池。下列協定已在節點中實作，但某個建置版本提供這些協定，並不代表已通過安全稽核，也不表示該部署已準備就緒。請勿以此為依據將其用於真實價值。
:::

## 隱私池 {#private-pools}

錢包在本機證明移轉，並以 `SubmitPrivacyProofV1` 送出。節點會為指定的協定選擇已編譯的驗證器，套用治理程序已提交至鏈上的所有限制，檢查證明，然後更新池：記錄已花費票據的作廢符，並附加新票據的承諾。作廢符是一次性標記，可防止票據被重複花費，同時不會顯示花費的是哪一張票據。

| 協定識別碼 | 價值如何進出 | 設計上隱藏的內容 |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | 透過池的儲備公開存入與提領 | 池內的金額、傳送者與接收者 |
| `iroha-ivm-private-note-stark-v1` | 透過池的儲備公開存入與提領 | 池內的金額、傳送者與接收者 |
| `monero-fcmp-plus-plus-v1` | 無。治理程序在建立時設定票據 | 傳送者 |
| `pq-masp-stark-v1` | 無。治理程序在建立時設定票據 | 金額、傳送者與接收者 |
| `anonymous-pgc-k-out-of-n-v1` | 無。治理程序在建立時設定加密帳戶 | 已公布帳戶集合中的傳送者與接收者 |

`ironwood-halo2-actions-v1` 是另一種 Orchard 類型的池。它使用自己的指令 `SubmitPrivacyIronwoodProofV1`，並且在所有驗證節點都支援的受治理執行階段升級將其啟用之前，不會生效。

具有儲備的池以三種方式移動價值：

1. **存入**：送出交易的帳戶將一定金額的一般資產存入儲備，並收到隱私票據。金額是公開的。
2. **隱私移轉**：在池內花費並建立票據。不會公布任何金額。
3. **提領**：花費票據後，由儲備付款給送出交易的帳戶。金額是公開的。

儲備一開始是空的，因此池能支付的總額絕不會超過存入的總額。

建立池需要 `CanEnactGovernance` 權限。相應的指令為 `BootstrapPrivacyOrchardPoolV1`、`BootstrapPrivacyIronwoodPoolV1`、`BootstrapPrivacyPgcAccountsV1`，以及用於其他三種協定的 `BootstrapPrivacyProofManagedPoolV1`。

`SubmitPrivacyProofV1` 還可帶有不改變任何餘額的證明：範圍證明、多項式承諾，以及匿名憑證出示。

### 仍然公開的內容 {#what-stays-public}

對於每筆隱私池交易，帳本上都會有以下事實：

- 簽署並送出交易的帳戶，以及其網路費用
- 協定、池與資產定義
- 交易時間，以及證明所依據的池根
- 輸入與輸出的數量，以及在協定使用它們的情況下，還包括作廢符、新票據的承諾與加密票據
- 存入或提領的金額與方向，以及儲備餘額

有些協定會公布更多內容：

- 隱私票據、FCMP++ 與 PQ-MASP 池會隨每張加密票據公布一把接收者金鑰。接收者若重複使用金鑰，便會讓這些付款能夠互相關聯。
- PQ-MASP 會公布授權金鑰的摘要。重複使用該金鑰，會讓以其進行的各筆花費能夠互相關聯。
- PGC 會公布完整的候選帳戶集合與接收者數量。傳送者與接收者只是隱藏在這些帳戶之中。

所有能讀取帳本的人都能看到這些事實，包括驗證節點與稽核者。從同一個帳戶送出多筆交易會讓這些交易互相關聯，相符的存入與提領金額也是如此。這些協定不會隱藏網路流量：接受請求的節點仍然可以觀察到請求的來源。

### 檢查節點支援的功能 {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` 會回傳執行中建置版本所含的確切協定，並標示每個協定可用或不可用及其原因。該請求必須由帳戶簽署。`Available` 描述的是已編譯的驗證器。它不表示池已存在，也不表示協定已通過稽核。

SDK 方法：

| SDK | 方法 |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

若要在資料空間之間進行隱私結算，請參閱[原子隱私結算](/zh-hant/get-started/atomic-private-settlement)。

## 錢包證明 {#wallet-proofs}

各 SDK 還包含另一個用於機密票據的本機證明器。資料模型沒有 `Shield`、`ZkTransfer` 或 `Unshield` 指令，因此這些證明不會授權任何帳本變更。資產定義可以帶有機密政策模式（`TransparentOnly`、`Convertible` 或 `ShieldedOnly`），但沒有任何指令會依此模式建立或花費票據。

以具型別的 `NetworkId`、`AssetDefinitionId` 與自有的 `Zeroizing<[u8; 32]>` 花費金鑰建立 `iroha_core_zk::confidential::ConfidentialProver`。將一個或兩個真實票據的開啟值移入 `prove_transfer` 或 `prove_unshield`。

使用 `ConfidentialTree::Paths` 時，請提供已驗證真實性的根，並為每個實際輸入恰好提供一條成員路徑。不需要虛設的票據或路徑。路徑方向必須與輸入的葉節點索引相符。

對於 `prove_unshield`，`None` 表示全額贖回；`Some(change)` 則提供精確的私密剩餘金額。證明器會選取規範的電路與金鑰，並在本機驗證證明。花費金鑰與自有的開啟值會在釋放（drop）時清除。請透過 `ConfidentialProverError` 處理失敗情況。

對於 JavaScript，請參閱 [SDK 錢包範例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge)，其中使用 `ConfidentialProver`、`proveTransfer()` 與 `proveRedemption()` 建立本機證明。

對於 Python，請參閱[錢包範例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py)：`ConfidentialProver` 提供 `prove_transfer` 與 `prove_unshield`，可建立本機證明而不送出交易。

在產生證明之前，請安全地儲存私密找零的開啟值。驗證其新葉節點索引的真實性之後，重建所儲存的開啟值，並使用下列其中一個輔助函式：`ConfidentialUnshieldOutputV3::into_input`（Rust）、`ConfidentialChange.to_input`（Python）、`ConfidentialChange.asInput`（Swift）、`ConfidentialChangeNote.toInput`（Kotlin）、`ConfidentialChangeNote.ToInput`（[C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)）、`confidentialChangeToInput`（JavaScript）。這些函式使用錢包的預設多樣化參數（diversifier），它可能與所耗用輸入的多樣化參數不同。

## 本機範例 {#local-example}

從實作儲存庫執行此範例。它使用作業系統的隨機性，並建立本機證明而不送出交易：

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## 隱私限制 {#privacy-limits}

本節適用於本機錢包證明。輸入承諾是公開的，會將花費與其耗用的票據關聯起來。證明會隱藏票據金額、nonces、花費金鑰與 Merkle 路徑；公開贖回金額仍然可見。這些證明不提供交易不可關聯性、帳戶匿名性或網路匿名性。

應用程式必須使用已實作且由協定擁有的帳本操作，而該操作具有自己的授權與狀態檢查。僅憑在本機驗證過的證明，並不能核准花費或建立帳本項目。
