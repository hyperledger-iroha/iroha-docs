---
translation_locale: zh-hant
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 篩選條件 {#filters}

篩選器會縮小事件串流與觸發條件的範圍。訂閱者使用篩選器，只接收所需的事件。觸發器則使用篩選器說明由什麼啟動。頂層的事件篩選器是 `EventFilterBox`，可以比對下列事件系列：

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

使用符合工作流程需求的最窄篩選條件。`DataEventFilter::Any` 之類的廣泛篩選器適合用於診斷，但會讓每個事件都付出觸發器或訂閱者比對的成本。

## 資料事件篩選器 {#data-event-filters}

`DataEventFilter` 會比對帳本資料事件。它有下列變體：

| 變體 | 事件系列 |
| --- | --- |
| `Any` | 任何資料事件 |
| `Peer` | 對等節點生命週期事件 |
| `Domain` | 網域生命週期與中繼資料事件 |
| `Account` | 帳戶生命週期、中繼資料、別名與身分事件 |
| `Asset` | 資產餘額與中繼資料事件 |
| `AssetDefinition` | 資產定義的生命週期、政策與中繼資料事件 |
| `Nft` | NFT 生命週期與中繼資料事件 |
| `Rwa` | 現實世界資產生命週期事件 |
| `Trigger` | 觸發器生命週期與中繼資料事件 |
| `Role` | 角色生命週期事件 |
| `Configuration` | 鏈上設定事件 |
| `Executor` | 執行階段執行器事件 |
| `Proof` | 證明驗證的生命週期事件 |
| `VerifyingKey` | 驗證金鑰登錄庫事件 |
| `RuntimeUpgrade` | 執行階段升級事件 |
| `Soradns` | 解析器目錄治理事件 |
| `Sorafs` | SoraFS 閘道合規事件 |
| `Musubi` | 合約套件登錄庫事件 |
| `SpaceDirectory` | 空間目錄資訊清單生命週期事件 |
| `Escrow` | 透明的原生資產託管生命週期事件 |
| `Oracle` | 預言機資料饋送事件 |
| `Social` | 病毒式推廣獎勵事件 |
| `Bridge` | 跨鏈橋事件 |
| `Governance` | 治理事件 |
| `GameSession` | 遊戲工作階段事件，適用於單一或所有工作階段 |
| `Sccp` | 跨鏈訊息事件 |
| `KagemushaLoadCommitted` | 已提交的離線現金儲值，適用於單一或所有收據 |
| `Bond` | 債券生命週期事件，適用於單一或所有債券 |

智慧合約生命週期事件沒有專屬的篩選器。只有 `Any` 會比對到它們。

大多數具體的篩選器還允許使用選用的 ID 比對器與事件集遮罩。例如，資產篩選器可以比對單一資產或某一類資產事件，而觸發器篩選器可以比對觸發器 ID 與觸發器事件集。

此篩選器會比對將某一資產存入某一帳戶的每筆付款：

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## 管線篩選器 {#pipeline-filters}

管線篩選器會比對處理事件：交易、區塊與見證事件。可用於維運訂閱、區塊處理儀表板，以及對管線狀態（而非帳本資料物件）做出反應的觸發器。

| 篩選器 | 選用條件 |
| ------------- | ------------------------------------------------------ |
| `Transaction` | 雜湊、區塊高度、通道 ID、資料空間 ID 與狀態 |
| `Block` | 高度與狀態 |
| `Witness` | 區塊雜湊、高度與視圖 |

此篩選器會追蹤單筆交易：

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## 觸發器篩選器 {#trigger-filters}

觸發器將其條件儲存為 `EventFilterBox`。觸發器動作還會儲存：

- 可執行內容
- 重複政策
- 授權主體帳戶
- 選用的時間觸發器重試政策
- 中繼資料

每個驗證節點都必須看到相同的觸發條件，因此觸發器只能使用在每個對等節點上都相同的事件。觸發器中的管線篩選器必須選擇交易狀態 `Approved` 或 `Rejected`，或區塊狀態 `Approved`。觸發器不能使用 `TriggerCompleted` 篩選器。訂閱則沒有這些限制。

觸發器的授權主體必須具有可執行內容所需的權限。對於長期存在的觸發器，建議使用專用的技術帳戶。

## 查詢篩選條件 {#query-filters}

查詢篩選條件與事件篩選器是分開的。可迭代查詢可以提供述詞與選取器支援。請使用 SDK 中專屬於該查詢的具型別篩選器，讓篩選器輸入與查詢輸出型別相符。

另請參閱：

- [事件](/zh-hant/blockchain/events.md)
- [原生資產託管](/zh-hant/blockchain/escrow.md#queries-and-events)
- [觸發器](/zh-hant/blockchain/triggers.md)
- [查詢](/zh-hant/blockchain/queries.md)
- [查詢參考](/zh-hant/reference/queries.md)
