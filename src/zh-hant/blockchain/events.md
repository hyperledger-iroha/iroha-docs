---
translation_locale: zh-hant
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 事件 {#events}

當區塊鏈中發生特定事情時會發出事件，例如建立新帳戶或提交區塊。應用程式訂閱事件，無須輪詢即可得知變更，而[觸發器](./triggers.md)則利用事件在鏈上啟動工作。事件有不同的類型：

- 管線事件
- 資料事件
- 時間事件
- 觸發器執行事件

## 管線事件 {#pipeline-events}

管線事件回報交易或區塊在網路中的進展。每當狀態改變時，對等節點都會傳送一個事件：

| 實體 | 狀態 | 意義 |
| ----------- | ----------- | ------------------------------------------------------------ |
| 交易 | `Queued` | 對等節點已接受該交易，交易正在等待進入區塊 |
| 交易 | `Expired` | 交易等待過久，將不會執行 |
| 交易 | `Approved` | 交易已在區塊中成功執行 |
| 交易 | `Rejected` | 交易已執行但失敗；事件會附上原因 |
| 區塊 | `Created` | 此對等節點以領導者身分建立了該區塊 |
| 區塊 | `Approved` | 對等節點檢查了該區塊並認定其有效 |
| 區塊 | `Rejected` | 對等節點認定該區塊無效；事件會附上原因 |
| 區塊 | `Committed` | 已有法定人數就該區塊達成共識；區塊已最終確認 |
| 區塊 | `Applied` | 對等節點已更新其世界狀態；查詢可以看到結果 |

交易事件還帶有交易雜湊、區塊高度（一旦確定），以及通道與資料空間 ID。若要確認付款已最終確認且可供查詢，請等待其所在區塊的 `Applied` 事件。

另外還有兩種供工具使用的事件：`Warning` 回報區塊執行時發現的異常，`Witness` 則帶有區塊的執行見證。

### 在 Taira 上試用 {#try-it-on-taira}

檢查公開的管線事件串流是否已掛載：

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

若要取得無需保持串流開啟即可檢視的快照，請讀取區塊瀏覽器中的最近交易：

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

需要即時事件時，請在終端機中開啟 SSE 路由：

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

如果串流開啟期間沒有送出任何交易，即使路由運作正常，命令也可能沒有任何輸出。

### 訂閱方式 {#ways-to-subscribe}

| 介面 | 用途 |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | 供瀏覽器與指令碼使用的伺服器傳送事件。`filter` 參數可縮小範圍 |
| `/v1/events/ws` | 具型別事件的 WebSocket 串流，可使用任何[事件篩選器](./filters.md) |
| `/v1/blocks/stream` | 從您選擇的高度開始的完整區塊 WebSocket 串流 |
| `GET /v1/contracts/events/sse` | 智慧合約發出的事件 |
| `GET /v1/accounts/{account_id}/history/sse` | 與單一帳戶有關的變更 |
| `iroha ledger events <kind>` | CLI，例如 `transaction`、`block` 或 `state` |

SSE `filter` 是針對 `tx_status`、`tx_hash`、`tx_lane_id`、`block_status` 與 `block_height` 等欄位的 JSON 運算式。此範例只顯示已核准的交易：

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

事件串流沒有歷史記錄。連線中斷之後，請先以查詢讀取目前的狀態，再繼續處理。區塊串流可以從較早的高度開始，因此在不能遺漏任何內容時請使用區塊串流。[事件串流範例](/zh-hant/cookbook/stream-events.md)示範了這兩個步驟。

## 資料事件 {#data-events}

當與帳本資料有關的內容發生變更時，就會發出資料事件，例如對等節點、網域、帳戶、資產、資產定義、NFT、RWA、觸發器、角色、鏈上設定、執行器狀態、證明、託管、跨鏈橋，或 SORA Nexus 專用物件。這些類型的事件用於[資料事件篩選器](./filters.md#data-event-filters)。

遭到拒絕的交易不會套用其任何指令，因此也不會發出這些指令的資料事件。資料事件可以啟動[資料觸發器](./triggers.md)，而觸發器自身的變更又會在同一個區塊中發出更多資料事件。

## 時間事件 {#time-events}

每個區塊都會產生一個時間事件。它涵蓋從前一個區塊的時間到此區塊時間的區間，並啟動排定於該區間內執行的[時間觸發器](./triggers.md#time-triggers)。

時間觸發器可以在每個區塊中執行（`PreCommit`），也可以依具有開始時間與選用週期的排程執行。時間取自區塊，而不是對等節點的時鐘。

::: info 閒置網路上的排程

Iroha 不會建立空區塊，因此排定的觸發器會等待下一個區塊。如果觸發器必須在閒置網路上準時執行，請在註冊時加上中繼資料鍵 `native_progress_attempts`，其值為 1 至 1,024 的數字。到了觸發器的排定時間，網路就會為其建立區塊，最多建立該數目的次數。

:::

## 觸發器執行事件 {#trigger-execution-events}

執行 [`ExecuteTrigger`](./instructions.md#executetrigger) 指令時，會發出觸發器執行事件。這些事件帶有觸發器 ID、呼叫帳戶與引數。觸發器動作結束後，會發出觸發器完成事件。這些事件帶有結果：成功，或一則失敗訊息。
