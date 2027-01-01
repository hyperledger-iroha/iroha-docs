---
translation_locale: zh-hant
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# 詞彙表 <!-- omit in toc --> {#glossary}

本文件所用術語的簡短定義。每個條目都連結到完整說明該術語的頁面。

- [網路與共識](#network-and-consensus)
- [節點元件](#node-components)
- [帳本物件](#ledger-objects)
- [交易與程式](#transactions-and-programs)
- [SORA Nexus 與應用程式](#sora-nexus-and-applications)

## 網路與共識 {#network-and-consensus}

### 區塊鏈帳本 {#blockchain-ledgers}

區塊鏈帳本是由許多電腦共同保存的記錄。交易會分組為區塊，而每個區塊都會指明前一個區塊的雜湊。變更舊區塊會改變其雜湊，因此其他電腦會察覺。

### 對等節點 {#peer}

Iroha 中的對等節點，是指可供其他 Iroha 處理程序與用戶端應用程式連線的 Iroha 處理程序執行個體。其程式為 `iroha3d`。一台機器可以代管多個 Iroha 對等節點。

其他區塊鏈可能會將相同的概念稱為節點。

對等節點可以是其主機系統上的處理程序，也可以包含在 Docker 容器與 Kubernetes pod 中。

### 驗證節點 {#validator}

對區塊進行投票的對等節點。跟隨鏈但不投票的對等節點稱為*觀察者*。請參閱[法定人數與觀察者](/zh-hant/blockchain/consensus.md#quorum-and-observers)。

### 創世區塊 {#genesis-block}

網路的第一個區塊。它會建立最初的帳戶、資產與設定。每個對等節點都需要相同的已簽署創世區塊。請參閱[創世區塊](/zh-hant/guide/configure/genesis.md)。

### 網路 ID {#network-id}

創世區塊的雜湊。已簽署的請求與交易都包含此值，因此針對一個網路的簽章在另一個網路上無效。網路還具有*鏈 ID*，即設定中的標籤；以及*鏈判別值*，即決定其帳戶位址前綴的數字。

### 拜占庭容錯（BFT） {#byzantine-fault-tolerance-bft}

在部分驗證節點故障或有不誠實行為時，仍能正確運作的能力。由 `3f + 1` 個驗證節點組成的委員會可容忍 `f` 個故障的驗證節點：4 個中的 1 個、7 個中的 2 個，或 10 個中的 3 個。

### 法定人數 {#quorum}

一個步驟完成之前必須達成一致的驗證節點數量：`3f + 1` 個中的 `2f + 1` 個。

### 高度 {#height}

區塊在鏈中的位置。創世區塊的高度為 1。

### 視圖 {#view}

在特定高度上，針對區塊達成一致的一次嘗試。

### 視圖變更 {#view-change}

在共識嘗試失敗時進行的程序。順序中的下一個驗證節點會成為下一個視圖的[領導者](#leader)。請參閱[視圖變更與復原](/zh-hant/blockchain/consensus.md#view-changes-and-recovery)。

### 領導者 {#leader}

在一個視圖中建構區塊的驗證節點。每個驗證節點都會根據共用的隨機資料，為每個紀元計算出相同的順序。領導者位置會在每個高度以及每次視圖失敗之後，沿著該順序移動。

### 紀元 {#epoch}

具有固定驗證節點委員會與隨機種子的一段高度範圍。請參閱[紀元與選舉](/zh-hant/blockchain/consensus.md#epochs-and-elections)。

### NPoS {#npos}

提名權益證明。在此模式下，由質押的代幣決定哪些驗證節點加入委員會。在許可制模式下，則由網路的成員決定。請參閱[質押](/zh-hant/blockchain/staking.md)。

## 節點元件 {#node-components}

### Sumeragi（皇帝） {#sumeragi-emperor}

負責[共識](/zh-hant/blockchain/consensus.md)的 Iroha 模組。

### Torii（門） {#torii-gate}

[對等節點](#peer)的 HTTP 伺服器。它接收交易與查詢、串流事件，並提供狀態與維運路由。請參閱 [Torii 端點](./torii-endpoints.md)。

### Kura（倉庫） {#kura-warehouse}

持久的區塊儲存。Kura 會在磁碟上儲存已簽署的區塊、區塊雜湊、高度索引、復原附屬檔案與提交名冊中繼資料。當狀態快照無法使用，或落後於本機區塊儲存區時，[世界狀態檢視](#world-state-view-wsv)會從 Kura 區塊重建。請參閱 [Kura 儲存](/zh-hant/blockchain/world.md#kura-storage)。

### 世界狀態檢視（WSV） {#world-state-view-wsv}

目前區塊鏈狀態在記憶體中的表示。WSV 包含 `World`、已提交的區塊雜湊、交易索引、共識拓撲，以及查詢所使用的衍生索引。它只會透過已提交的區塊更新，並可以從 [Kura](#kura-warehouse) 重建。請參閱[世界狀態檢視](/zh-hant/blockchain/world.md#world-state-view-wsv)。

### Kagami（教師與典範，以及／或鏡子） {#kagami-teacher-and-exemplar-and-or-looking-glass}

維運人員工具。它會建立金鑰、創世區塊與完整的本機網路，並檢視區塊與結構描述。請參閱[使用 Iroha 二進位檔](./binaries.md)。

### Norito {#norito}

用於交易、區塊、儲存與大多數 Torii 本文的二進位格式。請參閱 [Norito](./norito.md)。

### 版本化 {#versioning}

Iroha 3 的首個版本只支援一種規範的區塊線上傳輸格式版本。套用創世資料後，`/v1/api/version` 端點會回報 `SignedBlock::WIRE_VERSION`；在此之前會傳回不可用的回應。這項資訊用於指出所支援的傳輸格式，不會協商不同協定布局之間的相容性，也不會授權網路升級。

### Merkle 樹（雜湊樹） {#merkle-tree-hash-tree}

由雜湊組成的樹。它可以證明某個項目屬於一個大型集合，而不必傳送整個集合。區塊標頭包含其交易的 Merkle 根，因此用戶端可以檢查某筆交易是否位於該區塊中。更多詳細資訊請參閱 [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree)。

## 帳本物件 {#ledger-objects}

### 帳戶 {#account}

擁有資產並簽署交易的身分。它由一把金鑰或一組金鑰控制。請參閱[帳戶](/zh-hant/blockchain/accounts.md)。

### 帳戶 ID 與 I105 {#account-id-and-i105}

帳戶 ID 是一個 50 位元組的值，根據控制該帳戶的規則計算而得。I105 是其文字形式，同時也會指明網路。請參閱 [I105 帳戶位址](./i105.md)。

### 別名 {#alias}

指向帳戶、資產定義或合約的易讀標籤，例如 `alice@wonderland.universal`。請參閱[命名慣例](./naming.md)。

### 網域 {#domain}

一組具名的資產與其他物件，並有一個擁有者。其完整名稱包含資料空間，例如 `wonderland.universal`。請參閱[網域](/zh-hant/blockchain/domains.md)。

### 資產 {#asset}

在區塊鏈的範疇中，資產是有價值的物件在區塊鏈上的表示。

有關資產的更多資訊請參閱[這裡](/zh-hant/blockchain/assets.md)。

### 同質化資產 {#fungible-assets}

這類資產可以互換，因此能輕易與其他同類資產交換。例如，同一種貨幣的所有單位價值都相同。

### 非同質化資產 {#non-fungible-assets}

非同質化資產（NFT）是具有自身內容且只有一位擁有者的獨特物件。請參閱 [NFT](/zh-hant/blockchain/nfts.md)。

### 現實世界資產 {#real-world-assets}

現實世界資產（RWA）記錄代表帳本之外某項事物的數量，例如倉庫中的貨物。請參閱 [RWA](/zh-hant/blockchain/rwas.md)。

### 可鑄造性 {#mintability}

資產定義的一項設定，說明可以多常建立新單位：不限次數、一次、固定次數或永不。請參閱[可鑄造性](/zh-hant/blockchain/assets.md#mintability)。

### 中繼資料 {#metadata}

附加於帳戶、網域、資產定義或其他物件的具名 JSON 值。請參閱[中繼資料](/zh-hant/blockchain/metadata.md)。

### 權限與角色 {#permission-and-role}

權限允許帳戶執行一種動作。角色是一組具名的權限。請參閱[權限](/zh-hant/blockchain/permissions.md)。

## 交易與程式 {#transactions-and-programs}

### 交易 {#transaction}

變更帳本的已簽署請求。其中包含指令或程式。所有變更要麼全部套用，要麼全部不套用。請參閱[交易](/zh-hant/blockchain/transactions.md)。

### Iroha 特殊指令（ISI） {#iroha-special-instructions-isi}

變更帳本狀態的內建操作，例如 `Register`、`Mint` 與 `Transfer`。關於 ISI 的更多資訊，請參閱[此處](/zh-hant/blockchain/instructions.md)。

### 自訂 Iroha 特殊指令 {#custom-iroha-special-instruction}

內容由網路自有的*執行器*定義的指令。執行器是檢查並執行指令的程式，所有對等節點都必須使用相同的執行器。

### Iroha 查詢 {#iroha-query}

讀取世界狀態檢視而不修改該檢視的請求。有關查詢的更多資訊請參閱[這裡](/zh-hant/blockchain/queries.md)。

### 事件 {#event}

關於帳本上發生某件事的通知，例如移轉或已提交的區塊。用戶端可以訂閱事件。請參閱[事件](/zh-hant/blockchain/events.md)。

### 智慧合約 {#smart-contracts}

儲存在帳本上，並在交易或觸發器中執行的程式。請參閱[智慧合約](/zh-hant/blockchain/smart-contracts.md)。

### Kotodama {#kotodama}

用於撰寫 Iroha 智慧合約的語言。編譯器會產生在 Iroha 虛擬機器中執行的 `.to` 檔案。

### IVM {#ivm}

Iroha 虛擬機器。它執行已編譯的合約，並限制其工作量，讓每個驗證節點都得到相同的結果。

### 觸發器 {#triggers}

觸發器會在事件發生時執行指令或合約，這類事件包括帳本資料變更、區塊、時間或直接呼叫。關於觸發器的更多資訊，請參閱[此處](/zh-hant/blockchain/triggers.md)。

### Musubi {#musubi}

Kotodama 原始碼程式庫的套件管理工具。請參閱 [Musubi 套件](/zh-hant/guide/tutorials/musubi.md)。

### Hijiri {#hijiri}

為帳戶指定風險值，並為每個風險範圍定義費用乘數的鏈上記錄。帳本會儲存並檢查這些記錄，但沒有任何費用計算會使用它們。它們不影響對等節點的排名，也不影響共識投票。

## SORA Nexus 與應用程式 {#sora-nexus-and-applications}

### 資料空間 {#data-space}

具有自己的名稱、餘額、權限與政策的環境。請參閱[通道與資料空間](/zh-hant/blockchain/lanes-and-dataspaces.md)。

資料空間是 SORA Nexus 中承載機構或應用的狀態、權限、治理、隱私與存取策略以及應用程式的環境。它由 `DataSpaceId` 標識，並由資料空間目錄（`[[nexus.dataspace_catalog]]`）定義。通道引用資料空間目錄條目，但從不建立這些條目。

資料空間與其[通道](#lane)是不同的概念：多個通道可以服務於同一個資料空間，而新增通道並不會建立資料空間。例如，[預設 SORA Nexus 設定](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml)將 `core`、`governance` 和 `zk` 通道分配給 `universal` 資料空間。

每個資料空間都接入 SORA Nexus，即使其最終性是本地的。具有本地最終性的資料空間擁有自己的根：一個單獨的執行邊界，擁有自己的已簽名創世、狀態和共識實例。創世將全域鏈指定為該根的父鏈。資料空間目錄條目本身並不會建立這樣的根。請參閱[多通道共識](/zh-hant/blockchain/consensus.md#multilane-consensus)。

### 通道 {#lane}

通道是[資料空間](#data-space)的一種路由、分發和認證機制。通道目錄（`[[nexus.lane_catalog]]`）定義通道。在每個通道的 `LaneConfig` 中，`id` 是其 `LaneId`，`dataspace_id` 是其所屬資料空間的 `DataSpaceId`。即使在每個資料空間只有一個通道的部署中，這兩個識別碼也不可互換。

全域鏈直接對通道 `0` 進行排序；其他活躍的公共通道認證有序批次，由全域鏈合併這些批次並針對共享狀態執行。通道證書不會改變狀態，也不構成狀態最終性。請參閱[多通道共識](/zh-hant/blockchain/consensus.md#multilane-consensus)。

`lane_catalog` 項目不會啟動認證通道，鏈上的 `sumeragi_lane_policy` 參數才會。請參閱[設定通道](/zh-hant/blockchain/lanes-and-dataspaces.md#configure-lanes)。

### UAID {#uaid}

通用帳戶 ID，寫成 `uaid:` 加上十六進位雜湊。它將一個身分連結到其在多個資料空間中的帳戶。請參閱 [FHE 與 UAID](/zh-hant/blockchain/sora-nexus-services.md#fhe-and-uaid)。

### Kagemusha {#kagemusha}

離線支付錢包。兩部裝置無須連線至節點，即可交換價值。

### Kaigi {#kaigi}

隱私的語音與視訊通話，其成員資格與付款會記錄在帳本上。請參閱 [Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)。

### SoraFS {#sorafs}

區塊之外的檔案儲存空間。內容依其雜湊尋找，而提供者會證明自己仍持有該內容。請參閱 [SoraFS](/zh-hant/blockchain/sora-nexus-services.md#sorafs)。

### Soracloud {#soracloud}

在 SORA Nexus 節點上代管應用程式的服務。請參閱 [Soracloud](/zh-hant/blockchain/sora-nexus-services.md#soracloud)。

### SoraNet {#soranet}

隱藏哪個用戶端與哪項服務通訊的中繼網路。請參閱 [SoraNet](/zh-hant/blockchain/sora-nexus-services.md#soranet)。
