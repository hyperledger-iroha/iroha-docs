---
translation_locale: zh-hant
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# 世界狀態 {#world}

`World` 是包含其他實體的全域實體。查詢可以讀取以及指令可以變更的一切都在其中。本頁說明 `World` 包含什麼、已提交的區塊如何變更它，以及對等節點如何儲存區塊並在重新啟動後重建其狀態。`World` 由下列項目組成：

- 鏈上參數，例如區塊與交易限制
- 已註冊的對等節點與共識排程
- 已註冊的網域
- 已註冊的[帳戶](/zh-hant/blockchain/accounts.md)及其別名
- [資產定義、餘額](/zh-hant/blockchain/assets.md)、[NFT](/zh-hant/blockchain/nfts.md) 與 [RWA](/zh-hant/blockchain/rwas.md)
- 已註冊的[觸發器](/zh-hant/blockchain/triggers.md)
- 已註冊的[角色](/zh-hant/blockchain/permissions.md#permission-groups-roles)
- 已註冊的[權限權杖定義](/zh-hant/blockchain/permissions.md#permission-tokens)
- 所有帳戶的權限權杖
- [目前生效的執行階段執行器](/zh-hant/blockchain/permissions.md#runtime-validators)

註冊或取消註冊網域、對等節點或角色時，`World` 是註冊或取消註冊[指令](/zh-hant/blockchain/instructions.md)的目標。

## 世界狀態檢視（WSV） {#world-state-view-wsv}

世界狀態檢視是目前區塊鏈狀態在記憶體中的表示形式。它包括 `World`、已提交的區塊雜湊、交易索引與目前的驗證節點委員會。完整的區塊酬載由 Kura 提供，而不會複製為可變的 WSV 資料。

WSV 是供查詢讀取，並由區塊執行所變更的狀態。它本身並不是持久的事實依據。持久的歷史記錄儲存在 [Kura](#kura-storage) 中，而 WSV 可以從 Kura 區塊重建，或先從狀態快照載入，再透過重放較新的 Kura 區塊追上進度。

### WSV 追蹤的內容 {#what-the-wsv-tracks}

WSV 的範圍比 `World` 物件更廣。實際上，它包含：

- `World`：參數、對等節點、網域、帳戶、資產、NFT、角色、權限、觸發器、執行器資料，以及其他已註冊的資料模型物件
- 已提交的區塊雜湊與最新的已提交高度
- 供查詢與收據使用的交易至區塊索引
- 共識所使用的目前與前一個提交拓撲
- 衍生自已提交區塊的記憶體內索引，例如資料可用性承諾、收據游標、釘選意圖與查詢投影標記
- 確定性區塊執行所需的執行期設定快照，例如密碼學、治理、處理流程、內容、結算及 SORA Nexus 設定

查詢通常會取得這些結構的唯讀 `StateView`。檢視是供查詢執行使用的一致快照；它不允許直接變更 WSV。

### WSV 的變更方式 {#how-the-wsv-changes}

WSV 變更在提交之前會先暫存。區塊執行會建立區塊範圍的狀態覆疊層，而每筆獲接受的交易會在交易範圍的覆疊層中套用其指令。由這些交易叫用的資料觸發器，會在相同的區塊情境中執行。時間觸發器則會在該區塊的交易效果之後進行評估。

共識提交區塊之後，對等節點會嚴格依高度順序套用區塊：

1. 準備新狀態。通常會重複使用投票前計算出的結果；否則會再次執行該區塊。
2. 將自己的結果與 Commit 憑證中的結果進行比較。
3. 將區塊及其憑證持久寫入 Kura。
4. 在一個步驟中提交暫存的 WSV 變更，因此讀取者絕不會看到只提交了一部分的區塊。

如果對等節點自己的結果與經認證的結果不同，它就會停止，而不會套用該區塊。此時 `iroha ops sumeragi status` 會回報 `apply_diverged`。常見原因是狀態損毀或軟體建置版本不同。

對共識至關重要的規則是：各對等節點從相同的已提交區塊，必須得出相同的 WSV。直接在本機編輯 WSV 資料會繞過指令，並會使對等節點在驗證或重放期間產生分歧。

### 啟動與重放 {#startup-and-replay}

啟動時，Iroha 會先初始化 Kura，並得知已儲存的區塊高度。接著它會嘗試載入狀態快照。如果沒有可用的快照，Iroha 會建立初始狀態，並從 Kura 重放已提交的區塊。如果快照有效但落後於 Kura，則只會重放缺少的高度範圍。

重放會檢查每個已儲存的區塊及其 Commit 憑證、執行該區塊，並將結果與經認證的結果進行比較。這表示 Kura 是 WSV 的復原路徑，而快照則是避免重放整條鏈的最佳化手段。

對等節點預設每 10 分鐘會將一份已簽署的快照寫入 [`snapshot.store_dir`](/zh-hant/reference/peer-config/params.md#param-snapshot-store-dir)。

::: info 快照需要鍵控狀態承諾

只有在透過受治理的執行階段升級採用鍵控狀態承諾 `iroha.keyed-state.radix-blake3.v1` 的網路上，對等節點才能從快照啟動。在其他網路上，對等節點會忽略含有資料的快照，並從創世區塊開始重放整條鏈，因此隨著鏈的成長，重新啟動所需的時間也會變長。

:::

## Kura 儲存 {#kura-storage}

*Kura* 是 Iroha 的持久區塊儲存。它儲存已簽署的區塊與復原中繼資料，但不會儲存 WSV 的第二份可變副本。

Kura 儲存以 [`kura.store_dir`](/zh-hant/reference/peer-config/params.md#param-kura-store-dir) 為根目錄。在該根目錄中，全域鏈與每個認證通道都有自己的檔案：

| 路徑 | 用途 |
| --- | --- |
| `blocks/canonical/blocks.data` | 連續的 Norito 框架已簽署區塊，每個區塊都附有其 Commit 憑證。 |
| `blocks/canonical/blocks.index` | 固定大小的 `(start, length)` 項目，將區塊高度對應至 `blocks.data` 中的位元組。 |
| `blocks/canonical/blocks.hashes` | 依高度排列的區塊雜湊，用於快速查閱與啟動驗證。 |
| `blocks/canonical/blocks.count.norito` | 持久的提交標記，記錄有多少區塊索引項目可以安全使用。 |
| `blocks/canonical/da_blocks/` | 當磁碟預算機制將舊的區塊本體移出熱檔案時，保存在 `blocks.data` 之外的已移出區塊酬載。 |
| `blocks/canonical/pipeline/sidecars.norito` 與 `sidecars.index` | 以區塊高度為鍵的管線復原附屬資料。 |
| `lanes/<instance>/` | 單一[通道](/zh-hant/blockchain/lanes-and-dataspaces.md)世代的已認證區塊，每個通道高度各有一個檔案。 |

有兩個目錄與 Kura 根目錄並列，而不在其內：

| 路徑 | 用途 |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | 對等節點已接受但尚未套用的區塊本體。 |
| `<store_dir>-sumeragi-records/` | 此驗證節點已簽署內容的安全性記錄。請將其排除在備份之外，且絕不要複製；請參閱[視圖變更與復原](/zh-hant/blockchain/consensus.md#view-changes-and-recovery)。 |

Kura 為鏈保留一個精簡的記憶體內向量：每個高度都有區塊雜湊，並可選擇包含區塊本文。創世區塊會一直保留在快取中，而最近的 [`kura.blocks_in_memory`](/zh-hant/reference/peer-config/params.md#param-kura-blocks-in-memory) 個非創世區塊，其本文也會保留在記憶體中。較舊的區塊本文會從記憶體中捨棄，並在需要時從 Kura 檔案重新載入。

在初始化期間，預設的 `strict` 模式會驗證每個已儲存的區塊及其與父區塊的連結。`fast` 模式僅供緊急情況使用：對等節點會從已簽署的快照啟動有限的診斷功能，且不參與共識。之後請切換回 `strict`。請參閱 [`kura.init_mode`](/zh-hant/reference/peer-config/params.md#param-kura-init-mode)。

Kura 透過背景寫入器寫入新區塊。寫入器會附加區塊酬載、雜湊與索引項目，然後依所設定的 fsync 政策推進持久的計數標記：預設為 `batched`，也可以設為 `always`。當磁碟預算機制啟用時，Kura 可以將較舊的區塊本體移出至 `da_blocks/`，同時保留雜湊與索引項目以供驗證與查閱。預設沒有磁碟上限。
