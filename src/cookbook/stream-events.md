# Stream Events

## Outcome

Consume live Taira pipeline events over server-sent events (SSE), reconnect with bounded backoff, and refresh durable state after the replacement stream is open. Pipeline events report what happens to transactions and blocks. Because the endpoint has no replay cursor, treat events as notifications rather than a complete history.

## Prerequisites

- `curl` for a public smoke test.
- Node.js 24 for the JavaScript consumer.
- No signer is required. `https://taira.sora.org/v1/events/sse` is a public, read-only stream; this recipe performs no Minamoto or Taira writes. An anonymous subscriber sees events from public data spaces.

To follow a local network instead, use `http://127.0.0.1:8080`.

## Steps

### 1. Confirm the SSE response

Request the event stream with a JSON fallback: Torii streams `text/event-stream` and reports a rejected request, such as an invalid filter, as a JSON error. Disable curl buffering. The command ends after 20 seconds. Torii sends a heartbeat comment after 15 idle seconds, so receiving only heartbeat comments during a quiet period is valid.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Do not send `Last-Event-ID`. Torii's SSE endpoint is a live fan-out stream, not a replay log, and rejects replay requests.

Each `data` line is one JSON object. `category` is `Pipeline`, `Data`, or `Other`, and `event` names the kind:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Add a `filter` to receive less. It uses the same text grammar as [collection queries](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Filter field | Values |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | One transaction, block, lane, or data space |
| `block_height` | A block number |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Proof verification events |

Use `=` and `in [...]`, joined with `and` and `or`. `not` works only with `tx_status = ...` or `block_status = ...`, and `is null` only with `tx_block_height`. Anything else fails with `invalid_filter`.

### 2. Add a filtered JavaScript consumer

Save the following as `stream-taira.mjs`. It uses Fetch directly, so it has no dependencies. The filter selects approved transaction events, and the parser consumes SSE frames without a replay cursor.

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

Run it until at least one transaction reaches `Approved` on Taira:

```bash
node ./stream-taira.mjs
```

SSE heartbeat comments keep idle connections alive but do not establish ledger ordering. Use block heights, transaction hashes, and ledger queries when order or completeness matters.

The latest-25 explorer request is only a public diagnostic. A production consumer must replace or extend `reconcile()` with queries for its durable application resources and a recovery bound large enough for its checkpoint. The bounded snapshot alone cannot prove that no events were missed.

### 3. Use a client library or the CLI

The JavaScript SDK parses the frames for you. Your code still handles `stream_error` and reconnection:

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

The CLI follows the same events with any client configuration:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

It prints each event as Base64 text that holds the Norito encoding, so it suits tools that decode Norito. Use the SSE route when you want to read events as JSON.

## Verify

In one terminal, run the JavaScript consumer. In another, read the public transaction snapshot:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

For each transaction event you care about, locate its hash in the snapshot or query it directly. The bounded page can omit older transactions. Then stop and restart the consumer: it must reconnect without supplying an event ID and must print a fresh diagnostic after the replacement stream opens.

## Troubleshooting

- A connection with heartbeat comments but no data events is healthy; the selected pipeline status may simply be quiet.
- `400` with `invalid_filter` means that the filter names a field, value, or operator that event streams do not support.
- `400` with `stream_resume_unsupported` means that the client sent `Last-Event-ID`. The browser `EventSource` class does this only when a server sends event IDs, which Torii does not.
- A `stream_error` event indicates that the server detected lag or another terminal stream condition. Torii sends that event once and closes the stream; open a replacement stream, then reconcile.
- A proxy can buffer SSE even when Torii does not. Disable response buffering and compression in the proxy, and keep `curl -N` in diagnostics.
- Never fill a disconnect gap by assuming the next event follows the previous one. The endpoint has no replay cursor; query current ledger state instead.

## Source and related docs

- [JavaScript streaming recipe at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [SSE integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Torii filter text grammar at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Streaming specification at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Torii event routing at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Events](/blockchain/events.md)
- [Torii endpoints](/reference/torii-endpoints.md)
- [Query ledger state](./query-ledger-state.md)
