---
translation_locale: zh-hant
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 的運作方式 {#iroha-explained}

Iroha 3 是首個發行版本的 Hyperledger Iroha 平台。相同的核心同時支援自行架設的網路，以及 SORA Nexus 用於資料空間與多通道路由的執行模型。

Iroha 維護一份由帳戶、資產與其他物件組成的共享帳本。用戶端以已簽署的交易變更帳本，並由一組驗證節點對每項變更達成一致。本頁介紹主要組成部分，追蹤一筆交易在其中經過的流程，並說明帳本如何劃分為資料空間。

## 核心組成元件 {#core-building-blocks}

- **`iroha3d`** 執行對等節點
- **Torii** 是用戶端與維運人員的閘道
- **Sumeragi** 負責共識
- **Norito** 是[規範的二進位格式](/zh-hant/reference/norito.md)
- **IVM** 執行可攜式智慧合約與位元組碼
- **Kotodama** 將高階的 `.ko` 合約編譯為 IVM `.to` 位元組碼
- **Kagami** 準備金鑰、創世區塊、設定檔與本機網路
- **SORA Nexus 服務平面**加入 Soracloud、Inrou、SoraNet、SoraFS 與 SoraDNS，提供應用程式代管、隱私傳輸、儲存與命名功能

## 執行模型 {#execution-model}

世界狀態的每項變更都透過交易進行。交易承載指令、合約呼叫或 IVM 位元組碼，而 Torii 是用戶端送出交易或觀察其效果的主要途徑。

<FlowScene name="transaction">

1. 用戶端簽署交易，並將其傳送至任一對等節點上的 Torii。
2. 該對等節點檢查交易，將其放入佇列，並與其他對等節點共享。
3. 目前的 Sumeragi 領導者將交易放入區塊，並將區塊傳送給其他驗證節點。每個驗證節點都會執行該區塊，並對自己計算出的結果投票。
4. 達到法定人數同意時，區塊即最終確認。每個對等節點都會將其儲存在 Kura 中，並更新自己的世界狀態。
5. 用戶端從交易狀態或事件得知結果。

</FlowScene>

交易不是完整套用，就是完全不套用。如果其中一個指令失敗，交易就會遭到拒絕，且其中所有指令都不會生效。

- 資料空間在單一帳本模型內區隔名稱、餘額與政策
- 在全域鏈執行交易之前，各通道會平行認證交易
- 路由機制決定由哪個通道與資料空間處理交易

## 多資料空間架構 {#multi-dataspace-architecture}

資料空間是擁有自身名稱、餘額、權限與政策的 SORA Nexus 環境。大多數資料空間位於全域鏈之內：它們共用一個 `World`，並由每個全域驗證節點執行其交易。資料空間也可以具有本地最終性，並擁有自己的已簽署創世區塊、驗證節點與世界狀態。它仍然接入 SORA Nexus：其創世區塊指名全域鏈為父鏈。[通道與資料空間](/zh-hant/blockchain/lanes-and-dataspaces.md)比較了這兩種形式。

在執行時，資料空間以數值 `DataSpaceId` 和目錄中繼資料表示。`DataSpaceId::UNIVERSAL` 保留為 `0`；預設目錄包含 `universal` 資料空間。每個已設定的資料空間都有：

- 唯一的數字 ID
- 唯一別名，例如 `universal` 或明確登記的機構名稱
- 供維運人員介面使用的選用說明
- 非零的 `fault_tolerance` 值，用來決定資料空間委員會與中繼委員會的規模

`DataSpaceCatalog` 定義資料空間，`LaneCatalog` 則定義通道。每個通道透過 `dataspace_id` 恰好參照一個資料空間；一個資料空間可包含多個通道。`DataSpaceId` 與 `LaneId` 是不同的身分，而通道別名不會建立另一個資料空間。

節點設定中也有一份通道目錄。通道項目包含 `LaneId`、其所服務的 `DataSpaceId`、別名、可見性（`public` 或 `restricted`）、儲存設定檔（`full_replica`、`commitment_only` 或 `split_replica`）、證明方案，以及選用的治理、結算與排程器中繼資料。目錄項目為某一類工作設定政策，並不會啟動獨立的認證通道：這需要鏈上參數 `sumeragi_lane_policy`。

路由路徑如下：

1. 設定會建構出經過驗證的 `DataSpaceCatalog`、`LaneCatalog` 與 `LaneRoutingPolicy`。
2. 交易佇列向作用中的通道路由器請求 `RoutingDecision`，其中包含通道 ID 與資料空間 ID。
3. 在全域執行中，完整控制平面批次及跨資料空間協調者使用通道 `0`。具體的非通用指令目標或合約位址目標，會先選取已准入且資料空間與委員會相符的固定通道，再考慮帳戶或指令標籤規則。其他工作遵循已提交的明確規則及預設分片方式；具體的通用目標仍留在通用通道上。
4. 系統會依據兩份目錄檢查解析出的路由。未知的通道、未知的資料空間，以及通道與資料空間不相符，都屬於確定性的路由錯誤。涉及兩個不同資料空間的交易，在進入佇列之前就會遭到拒絕。這種情況請使用[跨資料空間的原子協定](/zh-hant/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces)。
5. 遙測會以通道與資料空間的活動量及積壓量，持續呈現指派結果。

這就是物件識別碼之所以重要的原因。網域的 ID 中包含資料空間別名，例如 `payments.universal`，因此可以為網域範圍的寫入決定路由。帳戶則保持規範形式且不含網域，因此同一個帳戶可以繫結至不同的應用範圍，而不必變更其 `AccountId`。資產定義可以有所屬網域或主資料空間，讓資產操作能夠沿用正確的資料空間路由。

預設情況下，節點在 `universal` 中使用一個通道。以 `iroha3d --sora` 選用的內建 SORA 設定檔，會在同一個資料空間（`DataSpaceId::UNIVERSAL == 0`）中定義三個通道：

| 通道 | ID | 通道可見性 | 工作負載 |
| --- | --- | --- | --- |
| `core` | 0 | `public` | 一般帳本流量與預設路由。 |
| `governance` | 1 | `public` | 治理指令。 |
| `zk` | 2 | `public` | 零知識附件與合約部署。 |

`DataSpaceId::UNIVERSAL == 0` 是保留的基準值。上述 `governance` 與 `zk` 名稱識別的是通道，而不是單獨的資料空間。不同機構邊界需要明確的資料空間項目；自行執行交易的資料空間還需要自己的已簽署根，並接入 SORA Nexus。

同一資料空間的所有通道都具有相同的可見性，而 `universal` 一律為公開。`restricted` 資料空間的交易只會與獲准接收的對等節點共享。單憑可見性並不能使資料具有機密性。

這些關係由固定版本的[設定檔建構器](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs)、[通道實作](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs)及[獨立根規範](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md)所確定。

Sumeragi 一律使用資料可用性機制。它是 Iroha 3 共識協定的一部分，無法透過部署設定檔停用。

執行階段行為取決於設定檔與鏈上參數。環境變數並不是正式環境的功能開關。

## 延伸閱讀 {#read-next}

- [共識](/zh-hant/blockchain/consensus.md)
- [通道與資料空間](/zh-hant/blockchain/lanes-and-dataspaces.md)
- [SORA Nexus 服務](/zh-hant/blockchain/sora-nexus-services.md)
- [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md)
- [世界狀態、WSV 與 Kura 儲存](/zh-hant/blockchain/world.md)
- [創世區塊參考](/zh-hant/reference/genesis.md)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
