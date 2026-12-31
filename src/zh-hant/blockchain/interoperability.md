---
translation_locale: zh-hant
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 互通性 {#interoperability}

Iroha 可以向其他系統證明其區塊，也可以在自身與其他區塊鏈之間移動價值。這分為兩層：

- **最終性證明**讓任何程式都能檢查 Iroha 區塊是否已最終確認，而不必信任提供該區塊的節點。可用於跨鏈橋、輕量用戶端、交易所與稽核者。
- **SCCP**，即 SORA 跨鏈協定，使用該證明在 SORA Taira 網路與 Ethereum、BNB Smart Chain 及 TON 之間移動資產。沒有任何跨鏈橋維運人員持有資金或簽署移轉。

::: warning
SCCP 已經實作，但尚不具備正式環境資格，且預設不承載任何價值。網路啟動時沒有任何路由。議會必須先註冊路由，任何人才能移轉；而此發行版本並未包含議會為此所需的已核准選票機制。請參閱[治理程序必須啟用的項目](#what-governance-must-activate)。
:::

## 驗證 Iroha 最終性 {#verify-iroha-finality}

當超過三分之二的驗證節點簽署區塊時，該區塊即已最終確認。Iroha 會將這些簽章合併為一份 Commit 憑證。輕量用戶端是一種檢查憑證而不執行節點的程式。

### 取得證明 {#get-a-proof}

| 路由 | 回傳內容 |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | 單一區塊的最終性證明 |
| `GET /v1/bridge/finality/interval/{from}/{to}` | 最多 64 個連續區塊的證明 |
| `GET /v1/bridge/finality/bundle/{height}` | 證明以及網路 ID |
| `GET /v1/bridge/finality/attestation/{height}` | 關於最新區塊的聲明，由此節點簽署 |
| `GET /v1/bridge/finality/attestation/latest` | 同上，適用於當下最新的任何區塊 |

`SumeragiFinalityProof` 包含三個部分：區塊標頭、附有 Commit 憑證與結果的完整已簽署區塊，以及該高度的驗證節點委員會與每個驗證節點的金鑰持有證明。回應預設為 Norito；若以 `Accept` 標頭要求，則為 JSON。

鑑證需要一個全新的 32 位元組挑戰值，以小寫十六進位放在 `X-Iroha-Finality-Challenge` 標頭中。鑑證告訴您某一個節點所看到的內容，並不能取代最終性證明。

::: warning
這些證明包含完整的區塊。在公開網路上，任何人無須帳戶即可讀取，包括屬於受限制資料空間的項目。在無法接受這種情況的節點上，請設定 `torii.require_api_token`。具有本地最終性的私有資料空間一律要求提供其權杖。
:::

### 檢查證明 {#check-the-proof}

證明會指名自己的委員會，因此單憑證明本身並不足夠。請從您信任的內容開始，逐步向前驗證：

1. 從您信任的來源取得已簽署的創世區塊，而不是從您要檢查的節點取得。將其連同鏈 ID 與創世驗證節點一起提供給 `SumeragiFinalityVerifier::new`。
2. 驗證區塊 1 的證明，接著是區塊 2，依此類推。驗證器只接受下一個高度。對於每個區塊，它會檢查與父區塊的連結、父區塊所排定的委員會，以及合併後的簽章。
3. 使用 `verify_committed_transaction` 確認某筆交易及其成功結果位於已驗證的區塊中。

Rust 用戶端可以在一次呼叫中擷取並檢查下一個證明。此處的 `client` 是 `iroha::blocking::Client`，而 `verifier` 是步驟 1 中的 `SumeragiFinalityVerifier`：

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` 只檢查證明的結構，不會驗證委員會的真實性。

若要避免每次都從創世區塊開始，請以 `export_checkpoint` 儲存檢查點，並以 `from_trusted_checkpoint` 載入。檢查點是新的信任起點。只能載入您自行建立或以獨立方式取得的檢查點，絕不要載入來自您要檢查之節點的檢查點。

## 使用 SCCP 移動資產 {#move-assets-with-sccp}

SCCP 將 Taira 連接至下列網路：

| 網路名稱 | 鏈 | 資產 | 該鏈上的代幣 |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum，鏈 ID 1 | XOR | ERC-20，內建跨鏈橋 |
| `bsc-mainnet` | BNB Smart Chain，ID 56 | XOR | BEP-20，內建跨鏈橋 |
| `ton-mainnet` | TON | XOR | Jetton，內建跨鏈橋 |
| `ton-testnet` | TON 測試網 | XOR | Jetton，內建跨鏈橋 |
| `ton-testnet-kusd` | TON 測試網 | KUSD | Jetton，內建跨鏈橋 |

不支援其他任何網路或資產。

SCCP 採用鎖定與鑄造的方式。帳本會將原始資產鎖定在只有協定能夠扣款的託管帳戶中，而另一條鏈上的合約會鑄造相同數量的封裝代幣。反方向時，合約會銷毀代幣，帳本則釋放原始資產。每個合約都有固定的供應量上限，且沒有擁有者或管理員金鑰。

### 從 Taira 傳送至另一條鏈 {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. 傳送者簽署 `RecordSccpMessage`，帳本則鎖定該金額。
2. 區塊提交。其憑證涵蓋所有跨鏈訊息的根。
3. 任何人都可以從 Torii 擷取證明。
4. 擷取者將證明送交另一條鏈上的合約。合約會檢查驗證節點的簽章、訊息路徑、nonce 與期限。
5. 合約向接收者鑄造相同的金額。

</FlowScene>

1. 傳送者簽署 `RecordSccpMessage`，其中包含網路、路由修訂版、金額與接收者位址。帳本會鎖定該金額，並記錄一則帶有唯一 nonce 與期限的訊息。
2. 區塊提交。其憑證涵蓋一個小型標頭，標頭中包含所有跨鏈訊息的根，因此證明立即存在。
3. 任何人都可以從 `GET /v1/sccp/messages/{message_id}/proof` 讀取證明，並將其送交合約。
4. 合約會驗證驗證節點的合併簽章、從訊息到已簽署根的路徑，以及 nonce 尚未使用。接著它會向接收者鑄造。

接收者與金額都是已簽署訊息的一部分，因此送交證明的人無法加以變更。

如果沒有人在期限（預設為 7 天）之前送交證明，合約就無法再依此鑄造。此時任何人都可以在另一條鏈上將該 nonce 作廢，並以 `SubmitSccpOutboundVoidV1` 在 Taira 上證明此次作廢。帳本會退款給傳送者。

已鑄造的移轉無法復原。請仔細檢查接收者位址。

### 將資產移回 Taira {#bring-assets-back-to-taira}

1. 持有者呼叫 Ethereum 或 BNB Smart Chain 合約上的 `transferToTaira`，或在 TON 上銷毀 Jetton，並指明 Taira 接收者。
2. 另一條鏈最終確認該次銷毀。
3. 任何人都可以收集佐證資料，並在 Taira 上送出 `SubmitSccpInboundMessageV1`。
4. 每個 Taira 驗證節點都會依據帳本自身所儲存的另一條鏈的輕量用戶端，檢查佐證資料。如果有效，帳本就會將資產釋放給接收者。

如果路由已暫停，已證明的領取請求會以 `Pending` 狀態等待。之後任何人都可以使用 `SettleSccpV1` 重試，無須新的證明。請儘快送交銷毀的佐證資料：每個輕量用戶端只在有限的時間內接受佐證資料。

沒有 XOR 可支付費用的接收者，也可以自行領取。有效的自行領取不需支付交易費用。帳本會從其釋放的金額中扣除小額費用，預設為 0.01 單位的該資產。

### Taira 如何檢查其他鏈 {#how-taira-checks-the-other-chains}

帳本會為每條來源鏈儲存一個輕量用戶端：

| 鏈 | 輕量用戶端檢查的內容 |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | 同步委員會至少三分之二成員對某個已最終確認區塊的簽章 |
| BNB Smart Chain | 驗證節點集合至少三分之二的快速最終性投票 |
| TON | 超過三分之二驗證節點權重對某個主鏈區塊的簽章 |

從最終區塊出發，有一條 Merkle 路徑通往銷毀事件本身。如果沒有人更新，輕量用戶端就會過時。任何人都可以使用 `AdvanceSccpLightClientV1` 推進輕量用戶端，該指令會攜帶自身的證明。

### 中繼者的作用 {#what-relayers-do}

中繼者是將證明從一條鏈帶到另一條鏈的任何人：傳送者、接收者或某項服務。中繼者不需要權限、質押或特殊金鑰。他們在自己送交證明的鏈上支付費用。中繼者可能緩慢或缺席，但無法偽造、改道或重放移轉。

驗證節點預設也會執行一個維護程式（keeper）。它會更新輕量用戶端，讓閒置的網路持續產生 SCCP 所需的區塊，並監看各合約中是否出現 Taira 從未產生的憑證。它使用其他鏈的公開端點，以及一把不需要資金的金鑰。它不會傳遞您的移轉。在 `[sccp.keeper]` 與 `[sccp.light_client_keeper]` 之下進行設定。

### 您所信任的對象 {#what-you-trust}

- **從 Taira 移出**：合約信任 Taira 的驗證節點。已離開的驗證節點仍持有舊金鑰，因此只要還有任何合約可能接受該金鑰，其質押就會保持鎖定，並可能遭到罰沒。任何人都可以使用 `SubmitSccpForgeryEvidenceV1` 舉報偽造的憑證。每個合約預設信任一個委員會 14 天。如果沒有人及時為其帶來較新的委員會，合約就會停止鑄造，而等待中的移轉可以作廢並退款。
- **移入 Taira**：帳本信任來源鏈的最終性、Taira 自身的驗證節點，以及由議會核准的輕量用戶端起點。
- **治理**：議會控制路由與輕量用戶端。

如果偽造的憑證曾在某個合約上使用，議會可以隔離該路由。此後的領取會以剩餘的資金支付，可能低於其全額價值。

### 治理程序必須啟用的項目 {#what-governance-must-activate}

只有在創世區塊包含 `InitializeSccpV1` 時，SCCP 才會存在於該網路。該指令會設定參數並建立託管帳戶，但不會建立路由。接著，[SORA 議會](/zh-hant/blockchain/governance.md)必須透過 SCCP 路由提案逐一施行下列步驟：

| 步驟 | 動作 |
| -------------------------------- | ---------------------------- |
| 安裝來源鏈的輕量用戶端 | `InitializeLightClient` |
| 註冊已部署的合約 | `RegisterRoute` |
| 開放路由以供移轉 | `ActivateRevision` |

新路由的初始狀態為 `Staged`，在啟用之前無法承載價值。議會也可以暫停路由、替換路由、停止新的轉出移轉、停用路由，或凍結輕量用戶端。較小的公民小組可以迅速暫停網路。該小組不能做其他任何事，而且其暫停會自行結束，預設為 10 天後。

`RegisterRoute` 還有兩項條件：議會需要具備資格的後量子選票機制，以及針對遭隔離路由的合格會計機制。此發行版本不包含這兩者的核准，因此帳本會拒絕在正式環境網路上註冊路由。唯一的例外是創世區塊在 `sccp_test_network_operator` 中指名了維運人員的測試網路。此時該單一帳戶會取代議會，因此這類網路不具備本頁所述的保護。在該處啟用路由，還需要在創世區塊中選用 SCCP 風險會計。

在網路上進行開發之前，先檢查其狀態：

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### 使用 CLI 移轉 {#transfer-with-the-cli}

`iroha sccp` 涵蓋整個流程：`send`、`finalize`、`burn`、`claim`、`void`、`refund` 與 `status`。它會依據您提供的已簽署創世區塊與經認證的帳本狀態副本來檢查網路，而不是依據節點的說法。使用 `iroha sccp export-cut` 儲存該副本。每筆移轉都有一個流程 ID。當機後重複使用該 ID，即可繼續同一筆移轉。

讀取路由位於 `/v1/sccp/*` 之下，不需要帳戶。請參閱 [Torii 端點](/zh-hant/reference/torii-endpoints.md#nexus-bridges-and-storage)。

## 通用跨鏈橋指令 {#generic-bridge-instructions}

資料模型還為其他跨鏈橋設計定義了 `SubmitBridgeProof` 與 `RecordBridgeReceipt`。帳本沒有對應其證明格式的驗證器，並會拒絕每一次送出。請勿以這些指令為基礎進行開發。若要連接另一條鏈，請在跨鏈橋的 Iroha 端使用最終性證明。

## 相關頁面 {#related-pages}

- [共識](/zh-hant/blockchain/consensus.md)
- [治理](/zh-hant/blockchain/governance.md)
- [支付](/zh-hant/blockchain/payments.md)
- [跨鏈橋最終性規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [SCCP 規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [EVM 合約](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
