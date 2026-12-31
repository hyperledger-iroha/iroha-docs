---
translation_locale: zh-hant
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 串流事件 {#stream-events}

## 成果 {#outcome}

透過伺服器傳送事件（SSE）取用 Taira 的即時管線事件，以有上限的退避間隔重新連線，並在替代串流開啟之後重新整理持久狀態。管線事件會回報交易與區塊的處理情況。由於該端點沒有重放游標，應將事件視為通知，而不是完整的歷史記錄。

## 先決條件 {#prerequisites}

- `curl`，用於公開的冒煙測試。
- Node.js 24，用於 JavaScript 取用端。
- 不需要簽署者。`https://taira.sora.org/v1/events/sse` 是公開的唯讀串流；此範例不會對 Minamoto 或 Taira 進行任何寫入。匿名訂閱者可以看到來自公開資料空間的事件。

若要改為追蹤本機網路，請使用 `http://127.0.0.1:8080`。

## 步驟 {#steps}

### 1. 確認 SSE 回應 {#_1-confirm-the-sse-response}

請求事件串流時附帶 JSON 備援：Torii 會以 `text/event-stream` 串流傳送，並將被拒絕的請求（例如無效的篩選器）以 JSON 錯誤回報。停用 curl 緩衝。命令會在 20 秒後結束。Torii 在閒置 15 秒後會傳送心跳註解，因此在安靜期間只收到心跳註解也是有效的。

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

不要傳送 `Last-Event-ID`。Torii 的 SSE 端點是即時分送的串流，而不是可重放的日誌，並會拒絕重放請求。

每一行 `data` 都是一個 JSON 物件。`category` 為 `Pipeline`、`Data` 或 `Other`，而 `event` 指出其種類：

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

加入 `filter` 可減少接收的內容。它使用與[集合查詢](./query-ledger-state.md)相同的文字語法：

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| 篩選欄位 | 值 |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`、`tx_block_height`、`tx_lane_id`、`tx_dataspace_id` | 單一交易、區塊、通道或資料空間 |
| `block_height` | 區塊編號 |
| `proof_backend`、`proof_call_hash`、`proof_envelope_hash` | 證明驗證事件 |

使用 `=` 與 `in [...]`，並以 `and` 與 `or` 連接。`not` 只能搭配 `tx_status = ...` 或 `block_status = ...` 使用，`is null` 則只能搭配 `tx_block_height` 使用。其他任何寫法都會失敗，並回傳 `invalid_filter`。

### 2. 新增含篩選條件的 JavaScript 取用端 {#_2-add-a-filtered-javascript-consumer}

將下列內容儲存為 `stream-taira.mjs`。它直接使用 Fetch，因此沒有任何相依性。篩選條件會選取已核准的交易事件，而剖析器會在沒有重放游標的情況下取用 SSE 訊框。

```js
const baseUrl = 'https://taira.sora.org'
const shutdown = new AbortController()
const filter = 'tx_status = "Approved"'

process.once('SIGINT', () => shutdown.abort())
process.once('SIGTERM', () => shutdown.abort())

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

async function reconcile() {
  const response = await fetch(
    `${baseUrl}/v1/explorer/transactions?limit=25`,
    { headers: { Accept: 'application/json' } },
  )
  if (!response.ok) {
    throw new Error(`reconciliation failed: HTTP ${response.status}`)
  }
  console.log('recent transaction diagnostic', await response.json())
}

async function* streamOnce() {
  const url = new URL('/v1/events/sse', baseUrl)
  url.searchParams.set('filter', filter)
  const response = await fetch(url, {
    headers: { Accept: 'text/event-stream, application/json' },
    signal: shutdown.signal,
  })
  if (!response.ok) {
    throw new Error(
      `SSE request failed: HTTP ${response.status}: ${await response.text()}`,
    )
  }
  if (
    !response.headers.get('content-type')?.startsWith('text/event-stream')
  ) {
    throw new Error('Torii did not return an event stream')
  }
  if (!response.body) throw new Error('SSE response has no body')

  // Establish the replacement stream first. Events that arrive while the
  // durable-state query runs remain buffered on this live response.
  try {
    await reconcile()
  } catch (error) {
    console.error(error)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (!shutdown.signal.aborted) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    for (;;) {
      const boundary = buffer.match(/\r?\n\r?\n/)
      if (!boundary || boundary.index === undefined) break
      const block = buffer.slice(0, boundary.index)
      buffer = buffer.slice(boundary.index + boundary[0].length)

      let event = 'message'
      const dataLines = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith(':')) continue
        if (line.startsWith('event:')) event = line.slice(6).trim()
        if (line.startsWith('data:'))
          dataLines.push(line.slice(5).trimStart())
      }
      if (dataLines.length === 0) continue
      const rawData = dataLines.join('\n')
      let data
      try {
        data = JSON.parse(rawData)
      } catch {
        data = rawData
      }
      yield { event, data }
    }
  }
}

async function follow() {
  let backoffMs = 250

  while (!shutdown.signal.aborted) {
    try {
      for await (const event of streamOnce()) {
        if (event.event === 'stream_error') {
          throw new Error(
            `server closed stream: ${JSON.stringify(event.data)}`,
          )
        }

        console.log(event)
        backoffMs = 250
      }
    } catch (error) {
      if (shutdown.signal.aborted) break
      console.error(error)
    }

    // The disconnected interval cannot be replayed. Back off, then establish
    // a new stream; streamOnce refreshes state after the response is open.
    await delay(backoffMs)
    backoffMs = Math.min(backoffMs * 2, 10_000)
  }
}

await follow()
```

持續執行，直到 Taira 上至少有一筆交易達到 `Approved`：

```bash
node ./stream-taira.mjs
```

SSE 心跳註解會讓閒置的連線保持開啟，但不能確立帳本順序。當順序或完整性很重要時，請使用區塊高度、交易雜湊與帳本查詢。

向區塊瀏覽器取得最近 25 筆的請求，只是公開的診斷。正式環境的取用端必須取代或擴充 `reconcile()`，加入對其持久應用程式資源的查詢，以及足以涵蓋其檢查點的復原界限。僅憑這份有界的快照，無法證明沒有遺漏事件。

### 3. 使用用戶端程式庫或 CLI {#_3-use-a-client-library-or-the-cli}

JavaScript SDK 會為您剖析訊框。您的程式碼仍須處理 `stream_error` 與重新連線：

```js
import { ToriiClient, field } from '@iroha/iroha-js'

const torii = new ToriiClient('https://taira.sora.org')

for await (const event of torii.streamEvents({
  filter: field('tx_status').eq('Approved'),
})) {
  if (event.event === 'stream_error') break
  console.log(event.data.hash, event.data.status)
}
```

CLI 可使用任何用戶端設定追蹤相同的事件：

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

它會將每個事件印成 Base64 文字，其內容為 Norito 編碼，因此適合可解碼 Norito 的工具。如果要以 JSON 讀取事件，請使用 SSE 路由。

## 驗證 {#verify}

在一個終端機中執行 JavaScript 取用端。在另一個終端機中，讀取公開的交易快照：

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

對於您關心的每個交易事件，請在快照中找出其雜湊，或直接查詢該雜湊。有界的頁面可能會略去較舊的交易。然後停止並重新啟動取用端：它必須在不提供事件 ID 的情況下重新連線，並且必須在替代串流開啟之後印出新的診斷資訊。

## 疑難排解 {#troubleshooting}

- 只有心跳註解而沒有資料事件的連線是健康的；可能只是所選的管線狀態目前沒有動靜。
- 帶有 `invalid_filter` 的 `400` 表示篩選條件指定了事件串流不支援的欄位、值或運算子。
- 帶有 `stream_resume_unsupported` 的 `400` 表示用戶端傳送了 `Last-Event-ID`。瀏覽器的 `EventSource` 類別只有在伺服器傳送事件 ID 時才會這樣做，而 Torii 不會傳送。
- `stream_error` 事件表示伺服器偵測到延遲或其他終止串流的狀況。Torii 只會傳送該事件一次並關閉串流；請開啟替代串流，然後再進行核對。
- 即使 Torii 不緩衝 SSE，代理伺服器仍可能加以緩衝。請在代理伺服器中停用回應緩衝與壓縮，並在診斷時保留 `curl -N`。
- 絕不要假設下一個事件緊接在前一個事件之後，藉此填補斷線期間的空缺。此端點沒有重放游標；請改為查詢目前的帳本狀態。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的 JavaScript 串流範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [固定提交中的 SSE 整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [固定提交中的 Torii 篩選文字語法](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [固定提交中的串流規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [固定提交中的 Torii 事件路由](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [事件](/zh-hant/blockchain/events.md)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
- [查詢帳本狀態](./query-ledger-state.md)
