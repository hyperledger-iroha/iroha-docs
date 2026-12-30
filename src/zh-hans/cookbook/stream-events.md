---
translation_locale: zh-hans
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 流式接收事件 {#stream-events}

## 结果 {#outcome}

通过服务器发送事件（SSE）接收实时的 Taira 流水线事件，使用有上限的退避策略重新连接，并在替换流打开后刷新持久状态。流水线事件报告交易和区块的变化情况。由于该端点没有重放游标，应将事件视为通知，而不是完整的历史记录。

## 前提条件 {#prerequisites}

- 用于公开冒烟测试的 `curl`。
- 用于 JavaScript 消费端的 Node.js 24。
- 不需要签名者。`https://taira.sora.org/v1/events/sse` 是公开的只读流；本示例不执行任何 Minamoto 或 Taira 写入。匿名订阅者可以看到来自公共数据空间的事件。

要改为跟踪本地网络，使用 `http://127.0.0.1:8080`。

## 步骤 {#steps}

### 1. 确认 SSE 响应 {#_1-confirm-the-sse-response}

请求事件流时附带 JSON 回退：Torii 会以 `text/event-stream` 流式传输，并将被拒绝的请求（例如无效的过滤器）以 JSON 错误报告。禁用 curl 缓冲。命令会在 20 秒后结束。Torii 在空闲 15 秒后会发送心跳注释，因此在安静期间只收到心跳注释也是有效的。

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

不要发送 `Last-Event-ID`。Torii 的 SSE 端点是向所有订阅者分发的实时流，而不是重放日志，并且会拒绝重放请求。

每个 `data` 行都是一个 JSON 对象。`category` 为 `Pipeline`、`Data` 或 `Other`，`event` 指明事件种类：

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

添加 `filter` 以减少接收的内容。它使用与[集合查询](./query-ledger-state.md)相同的文本语法：

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| 过滤字段 | 值 |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`、`tx_block_height`、`tx_lane_id`、`tx_dataspace_id` | 一笔交易、一个区块、一个通道或一个数据空间 |
| `block_height` | 区块编号 |
| `proof_backend`、`proof_call_hash`、`proof_envelope_hash` | 证明验证事件 |

使用 `=` 和 `in [...]`，并用 `and` 和 `or` 连接。`not` 只能与 `tx_status = ...` 或 `block_status = ...` 一起使用，`is null` 只能与 `tx_block_height` 一起使用。其他任何写法都会失败，并返回 `invalid_filter`。

### 2. 添加带过滤器的 JavaScript 消费者 {#_2-add-a-filtered-javascript-consumer}

将以下内容保存为 `stream-taira.mjs`。它直接使用 Fetch，因此没有依赖项。过滤器选择已批准的交易事件，解析器在不使用重放游标的情况下处理 SSE 帧。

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

运行它，直到 Taira 上至少有一笔交易达到 `Approved`：

```bash
node ./stream-taira.mjs
```

SSE 心跳注释可以使空闲连接保持活动状态，但不能确定账本顺序。如果顺序或完整性很重要，使用区块高度、交易哈希和账本查询。

对区块浏览器最新 25 笔交易的请求只是公开的诊断手段。生产环境的消费端必须替换或扩展 `reconcile()`，加入对其持久化应用程序资源的查询，并采用对其检查点而言足够大的恢复范围。仅凭有界快照，不能证明没有遗漏事件。

### 3. 使用客户端库或 CLI {#_3-use-a-client-library-or-the-cli}

JavaScript SDK 会为你解析这些帧。你的代码仍要处理 `stream_error` 和重新连接：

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

CLI 可以使用任何客户端配置跟踪相同的事件：

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

它将每个事件输出为包含 Norito 编码的 Base64 文本，因此适合能够解码 Norito 的工具。如果要以 JSON 形式读取事件，使用 SSE 路由。

## 验证 {#verify}

在一个终端中运行 JavaScript 消费端。在另一个终端中读取公开的交易快照：

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

对于你关心的每个交易事件，在快照中查找其哈希值，或直接查询该哈希值。有界的页面可能不包含较早的交易。然后停止并重新启动消费端：它必须在不提供事件 ID 的情况下重新连接，并且必须在替换流打开后输出新的诊断信息。

## 故障排除 {#troubleshooting}

- 有心跳注释但没有数据事件的连接是健康的；所选的流水线状态可能只是暂时没有活动。
- `400` 及 `invalid_filter` 表示过滤器指定了事件流不支持的字段、值或运算符。
- `400` 及 `stream_resume_unsupported` 表示客户端发送了 `Last-Event-ID`。浏览器的 `EventSource` 类仅在服务器发送事件 ID 时才会这样做，而 Torii 不会发送。
- `stream_error` 事件表示服务器检测到延迟或其他终止流的状况。Torii 只会发送该事件一次并关闭流；请打开替代流，然后再进行核对。
- 即使 Torii 没有缓冲，代理也可能对 SSE 进行缓冲。在代理中禁用响应缓冲和压缩，并在诊断时保留 `curl -N`。
- 绝不要通过假定下一个事件紧接在前一个事件之后来填补断开连接造成的缺口。该端点没有重放游标；应改为查询当前的账本状态。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的 JavaScript 流式传输示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [固定提交版本中的 SSE 集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [固定提交中的 Torii 过滤文本语法](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [固定提交版本中的流式传输规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [固定提交版本中的 Torii 事件路由](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [事件](/zh-hans/blockchain/events.md)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [查询账本状态](./query-ledger-state.md)
