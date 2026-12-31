---
translation_locale: dz
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: gpt-6.3-astra+claude-opus-5-6+human-reviewed+claude-opus-5-5
---

# འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

## གྲུབ་འབྲས {#outcome}

སར་བར་གྱིས་གཏང་མི་འབྱུང་རྐྱེན་ (SSE) ཐོག་ལས་ Taira ལཱ་གི་རྒྱུན་རིམ་གྱི་འབྱུང་རྐྱེན་ཐད་ཀར་ལེན་ ཚད་བཀག་ནང་འཁོད་བསྒུག་ཡུན་ཡར་སེང་འབད་དེ་ལོག་མཐུད་ རྒྱུན་སྤེལ་ཚབ་མ་ཁ་ཕྱེ་ཞིནམ་ལས་གཏན་འཇགས་གནས་སྟངས་གསར་བཞག་འབད། ལཱ་གི་རྒྱུན་རིམ་གྱི་འབྱུང་རྐྱེན་ཚུ་གིས་ཚོང་འབྲེལ་དང་སྡེབ་ཚན་ཚུ་ལུ་ག་ཅི་འབྱུངམ་ཨིན་ན་སྙན་ཞུ་འབདཝ་ཨིན། མཐུད་ས་ལུ་ལོག་གཏང་ནིའི་འོད་རྟགས་མེདཔ་ལས་ འབྱུང་རྐྱེན་ཚུ་ལོ་རྒྱུས་ཆ་ཚང་སྦེ་མ་བརྩི་བར་བརྡ་བསྐུལ་སྦེ་བརྩི།

## སྔོན་དགོས {#prerequisites}

- མི་མང་གི་གཞི་རྩའི་ལཱ་འབད་ཐངས་བརྟག་དཔྱད་ལུ་ `curl`།
- JavaScript གི་རྒྱུན་སྤེལ་ལེན་མི་ལུ་ Node.js 24།
- མིང་རྟགས་བཀོད་མི་མི་དགོ། `https://taira.sora.org/v1/events/sse` དེ་མི་མང་གིས་ལྷག་ནི་རྐྱངམ་ཅིག་གི་རྒྱུན་སྤེལ་ཨིན། ལག་ལེན་དཔེ་མཚོན་འདི་གིས་ Minamoto ཡང་ན་ Taira གུ་ག་ནི་ཡང་མི་འབྲི། མིང་མ་བཀོད་པར་འབྱུང་རྐྱེན་ཐོབ་ནིའི་ཐོ་བཀོད་འབད་མི་གིས་མི་མང་གནད་སྡུད་ས་ཁོངས་ཚུ་ལས་འབྱུང་རྐྱེན་མཐོང་ཚུགས།

དེ་གི་ཚབ་ལུ་ས་གནས་ཡོངས་འབྲེལ་ལུ་རྗེས་འདེད་འབད་ནི་ལུ་ `http://127.0.0.1:8080` ལག་ལེན་འཐབ།

## རིམ་པ་ཚུ {#steps}

### 1. SSE ལན་གསལ་ངེས་གཏན་བཟོ། {#_1-confirm-the-sse-response}

བྱུང་ལས་རྒྱུན་ལམ་འདི་ JSON ཚབ་ལམ་དང་གཅིག་ཁར་ ཞུ། Torii གིས་ `text/event-stream` རྒྱུན་ལམ་སྦེ་ གཏངམ་ཨིནམ་དང་ ནུས་མེད་ཚགས་མ་ཅིག་བཟུམ་གྱི་ བཀག་ཆ་འབད་ཡོད་པའི་ ཞུ་བ་ཅིག་ JSON འཛོལ་བ་སྦེ་ སྙན་ཞུ་འབདཝ་ཨིན། curl གི་ གནས་སྐབས་གསོག་འཇོག་ ལྕོགས་མིན་བཟོ། བཀའ་རྒྱ་འདི་ སྐར་ཆ་ 20 གི་ཤུལ་ལས་ མཇུག་བསྡུཝ་ཨིན། Torii གིས་ ལཱ་མེད་པའི་ སྐར་ཆ་ 15 གི་ཤུལ་ལས་ སྙིང་འཕར་མཆན་ཅིག་ གཏངམ་ཨིན། དེ་འབདཝ་ལས་ ཁུ་སིམ་སིམ་གི་ དུས་ཡུན་ནང་ སྙིང་འཕར་མཆན་རྐྱངམ་ཅིག་ ཐོབ་མི་འདི་ ཆ་གནས་ཅན་ཨིན།

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` མ་གཏང་། Torii གི་ SSE མཐུད་ས་འདི་ལེན་མི་ལེ་ཤ་ལུ་འཕྲལ་འཕྲལ་རང་གཏང་མི་རྒྱུན་སྤེལ་ཨིན། ལོག་གཏང་ནིའི་དྲན་ཐོ་མེནམ་ལས་ ལོག་གཏང་ནིའི་ཞུ་བ་ངོས་ལེན་མི་འབད།

`data` གྲལ་ཐིག་རེ་ JSON དངོས་པོ་རེ་ཨིན། `category` དེ་ `Pipeline`, `Data` ཡང་ན་ `Other` ཨིནམ་དང་ `event` གིས་རིགས་ཀྱི་མིང་སྟོནམ་ཨིན།

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

ཉུང་སུ་ལེན་ནི་ལུ་ `filter` ཁ་སྐོང་རྐྱབ། དེ་གིས་ [བསྡུ་གསོག་འདྲི་དཔྱད](./query-ledger-state.md) དང་ཡི་གུའི་བརྡ་སྤྲོད་གཅིག་པ་ལག་ལེན་འཐབ་ཨིན།

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| ཚགས་མའི་ས་སྒོ | གནས་གོང་ཚུ |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | ཚོང་འབྲེལ་ སྡེབ་ཚན་ ལམ་ཕྲན་ཡང་ན་གནད་སྡུད་ས་ཁོངས་གཅིག |
| `block_height` | སྡེབ་ཚན་ཨང་ |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | བདེན་ཁུངས་ཞིབ་དཔྱད་ཀྱི་འབྱུང་རྐྱེན་ཚུ |

`=` དང་ `in [...]` གཉིས་ `and` དང་ `or` གིས་སྦྲེལ་ཏེ་ལག་ལེན་འཐབ། `not` འདི་ `tx_status = ...` ཡང་ན་ `block_status = ...` དང་གཅིག་ཁར་རྐྱངམ་ཅིག་ལཱ་འབདཝ་ཨིནམ་དང་ `is null` འདི་ `tx_block_height` དང་གཅིག་ཁར་རྐྱངམ་ཅིག་ལཱ་འབདཝ་ཨིན། གཞན་ག་ཅི་བཙུགས་རུང་མ་འགྲུབ་པར་ `invalid_filter` འཐོནམ་ཨིན།

### 2. ཚགས་མ་ཅན་གྱི་ JavaScript རྒྱུན་སྤེལ་ལེན་མི་ཅིག་ཁ་སྐོང་རྐྱབ། {#_2-add-a-filtered-javascript-consumer}

འོག་གི་ཀོཌི་ `stream-taira.mjs` སྦེ་ཉར་བཞག། འདི་གིས་ Fetch ཐད་ཀར་ལག་ལེན་འཐབ་ནི་དེ་གིས་རྟེན་ཆས་མེད། ཚགས་མ་གིས་ཆ་འཇོག་གྲུབ་མི་ཚོང་འབྲེལ་གྱི་འབྱུང་རྐྱེན་ཚུ་གདམ་ཨིནམ་དང་ དབྱེ་དཔྱད་ཆས་ཀྱིས་ལོག་གཏང་ནིའི་འོད་རྟགས་མེད་པར་ SSE གཞི་ཁྲམ་ཚུ་ལེནམ་ཨིན།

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

Taira གུ་ཉུང་མཐའ་ཚོང་འབྲེལ་གཅིག་ `Approved` ལུ་མ་ལྷོད་ཚུན་གཡོག་བཀོལ:

```bash
node ./stream-taira.mjs
```

SSE གི་འཕར་བརྡའི་བསམ་བཀོད་ཚུ་གིས་ ལཱ་མེད་པའི་མཐུད་ལམ་མ་ཆདཔ་སྦེ་བཞགཔ་ཨིན་རུང་ རྩིས་དེབ་ཀྱི་གོ་རིམ་གཏན་འཁེལ་མི་བཟོ། གོ་རིམ་ཡང་ན་ཆ་ཚང་ཡོད་མེད་ཁག་ཆེཝ་ད་ སྡེབ་ཚན་གྱི་མཐོ་ཚད་ ཚོང་འབྲེལ་གྱི་ཧེཤ་དང་རྩིས་དེབ་ཀྱི་འདྲི་དཔྱད་ལག་ལེན་འཐབ།

འཚོལ་ཞིབ་ཆས་ལུ་གསར་ཤོས་ 25 ཞུ་མི་འདི་མི་མང་གི་སྐྱོན་བརྟག་ཐབས་རྐྱངམ་ཅིག་ཨིན། ལག་ལེན་ངོ་མའི་རྒྱུན་སྤེལ་ལེན་མི་གིས་ གློག་རིམ་གྱི་གཏན་གནས་ཐོན་ཁུངས་ཚུ་ལུ་འདྲི་དཔྱད་དང་ ཞིབ་དཔྱད་མཚམས་ཚུན་ལང་པའི་སླར་གསོའི་ཁྱབ་ཚད་ལག་ལེན་འཐབ་སྟེ་ `reconcile()` ཚབ་བཙུགས་ཡང་ན་རྒྱ་སྐྱེད་གཏང་དགོ། ཚད་བཟོ་མི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་རྐྱངམ་ཅིག་གིས་ འབྱུང་རྐྱེན་གཅིག་ཡང་མ་ཆད་པའི་བདེན་ཁུངས་སྟོན་མི་ཚུགས།

### 3. ཞབས་ཏོག་ལེན་མིའི་དཔེ་མཛོད་ཡང་ན་ CLI ལག་ལེན་འཐབ་ནི {#_3-use-a-client-library-or-the-cli}

JavaScript SDK གིས་ཁྱོད་ཀྱི་ཚབ་ལུ་གཞི་ཁྲམ་ཚུ་དབྱེ་དཔྱད་འབདཝ་ཨིན། `stream_error` སེལ་ནི་དང་ལོག་མཐུད་ནི་དེ་ད་རུང་ཁྱོད་ཀྱི་ཀོཌི་གིས་འབད་དགོ།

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

CLI གིས་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ག་ཅི་ཐོག་ལས་ཡང་འབྱུང་རྐྱེན་དེ་ཚུ་ར་རྗེས་འདེད་འབདཝ་ཨིན།

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

དེ་གིས་འབྱུང་རྐྱེན་རེ་རེ་ Norito ཨེན་ཀོཌི་ཡོད་པའི་ Base64 ཡི་གུ་སྦེ་བཏོནམ་ལས་ Norito ཌི་ཀོཌི་འབད་མི་ལག་ཆས་ཚུ་ལུ་འོས་འབབ་ཡོད། འབྱུང་རྐྱེན་ཚུ་ JSON སྦེ་ལྷག་ནི་ཨིན་པ་ཅིན་ SSE ལམ་ལག་ལེན་འཐབ།

## བདེན་དཔྱད་འབད་ནི {#verify}

ཊར་མི་ནལ་ཅིག་ནང་ JavaScript རྒྱུན་སྤེལ་ལེན་མི་གཡོག་བཀོལ། གཞན་མི་ཅིག་ནང་མི་མང་ཚོང་འབྲེལ་གྱི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ལྷག:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

ཁྱོད་ལུ་དགོ་པའི་ཚོང་འབྲེལ་འབྱུང་རྐྱེན་རེ་རེའི་ཧེཤ་ དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ནང་འཚོལ་ ཡང་ན་ཐད་ཀར་འདྲི་དཔྱད་འབད། ཚད་བཟོ་མི་ཤོག་ལེབ་ནང་ཚོང་འབྲེལ་རྙིངམ་ཚུ་མི་ཚུད་སྲིད། དེ་ལས་རྒྱུན་སྤེལ་ལེན་མི་བཀག་སྟེ་ལོག་འགོ་བཙུགས། འདི་གིས་འབྱུང་རྐྱེན་གྱི་ ID མ་བྱིན་པར་ལོག་མཐུད་དེ་ ཚབ་ཀྱི་རྒྱུན་སྤེལ་ཁ་ཕྱེ་ཞིནམ་ལས་སྐྱོན་བརྟག་གྲུབ་འབྲས་གསརཔ་སྟོན་དགོ།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- འཕར་བརྡའི་བསམ་བཀོད་ཡོད་རུང་གནད་སྡུད་འབྱུང་རྐྱེན་མེད་མི་མཐུད་ལམ་ལུ་སྐྱོན་མེད། གདམ་མི་ལཱ་གི་རྒྱུན་རིམ་གྱི་གནས་ཚད་ལུ་འགྱུར་བ་མ་བྱུངམ་འོང་།
- `400` དང་གཅིག་ཁར་ `invalid_filter` འཐོན་མི་འདི་ཚགས་མ་ནང་འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་གྱིས་རྒྱབ་སྐྱོར་མ་འབད་མི་ས་སྒོ་དང་གནས་གོང་ཡང་ན་རྩིས་རྟགས་བཀོད་ཡོདཔ་ཨིན།
- `400` དང་གཅིག་ཁར་ `stream_resume_unsupported` འཐོན་མི་འདི་ཞབས་ཏོག་ལེན་མི་གིས་ `Last-Event-ID` བཏང་ཡོདཔ་ཨིན། བརྡ་འཚོལ་གྱི་ `EventSource` དབྱེ་རིགས་ཀྱིས་སར་བར་གྱིས་འབྱུང་རྐྱེན་གྱི་ ID གཏངམ་ད་རྐྱངམ་ཅིག་དེ་སྦེ་འབདཝ་ཨིན། Torii གིས་དེ་ཚུ་མི་གཏང་།
- `stream_error` བྱུང་ལས་ཅིག་གིས་ ཞབས་ཏོག་སྤྲོད་མི་གིས་ འགྱངས་ཆགས་ ཡང་ན་ རྒྱུན་ལམ་མཇུག་བསྡུ་དགོ་པའི་ གནས་སྟངས་གཞན་ཅིག་ ཤེས་རྟོགས་བྱུང་ཡོདཔ་སྦེ་ སྟོནམ་ཨིན། Torii གིས་ བྱུང་ལས་དེ་ ཚར་གཅིག་ གཏང་ཞིནམ་ལས་ རྒྱུན་ལམ་འདི་ ཁ་བསྡམསཔ་ཨིན། ཚབ་ཀྱི་རྒྱུན་ལམ་ཅིག་ ཁ་ཕྱེ་ཞིནམ་ལས་ མཐུན་སྒྲིག་འབད།
- Torii གིས་གནས་སྐབས་གསོག་འཇོག་མ་འབད་རུང་ཚབ་སར་བར་གྱིས་ SSE གནས་སྐབས་གསོག་འཇོག་འབད་སྲིད། ཚབ་སར་བར་ནང་ལན་གསལ་གནས་སྐབས་གསོག་འཇོག་དང་ཨེབ་བསྡུ་འབད་ནི་བཀག་སྟེ་ སྐྱོན་བརྟག་ནང་ `curl -N` བཞག།
- མཐུད་ལམ་ཆད་མིའི་བར་སྟོང་བསུབ་ནི་ལུ་ འབྱུང་རྐྱེན་ཤུལ་མམ་དེ་ཧེ་མམ་གྱི་འཕྲོ་ལས་འོངམ་སྦེ་རྩ་ལས་མ་བརྩི། མཐུད་ས་ལུ་ལོག་གཏང་ནིའི་འོད་རྟགས་མེདཔ་ལས་ རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་འདྲི་དཔྱད་འབད།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ JavaScript རྒྱུན་སྤེལ་གྱི་ལག་ལེན་དཔེ་མཚོན](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ SSE མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ Torii ཚགས་མའི་ ཡིག་ཐོག་བརྡ་སྤྲོད་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་རྒྱུན་སྤེལ་གྱི་ཁྱད་ཚད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Torii འབྱུང་རྐྱེན་གྱི་བགྲོད་ལམ་གཏན་འབེབས](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [འབྱུང་རྐྱེན་ཚུ](/dz/blockchain/events.md)
- [Torii མཐུད་ས་ཚུ](/dz/reference/torii-endpoints.md)
- [རྩིས་དེབ་ཀྱི་གནས་སྟངས་འདྲི་དཔྱད་འབད་ནི](./query-ledger-state.md)
