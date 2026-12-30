---
translation_locale: am
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6+claude-opus-5-5
---

# ክስተቶችን በዥረት መቀበል {#stream-events}

## ውጤት {#outcome}

የTaira ተከታታይ የሥራ ሂደት ክስተቶችን ሲከሰቱ አገልጋዩ በሚልካቸው ክስተቶች (SSE) አማካይነት ይቀበሉ። ግንኙነት ሲቋረጥ የመጠበቂያ ጊዜውን እስከተወሰነ ገደብ እየጨመሩ ዳግም ይገናኙ። ተተኪው ዥረት ከተከፈተ በኋላ በቋሚነት የተቀመጠውን ሁኔታ ያድሱ። የተከታታይ የሥራ ሂደቱ ክስተቶች በግብይቶችና በብሎኮች ላይ የሚደርሰውን ያሳውቃሉ። የግንኙነት ነጥቡ ያለፉ ክስተቶችን እንደገና ለመላክ የሚያገለግል የቦታ ጠቋሚ ስለሌለው ክስተቶቹን እንደ ማሳወቂያ ይውሰዷቸው። ሙሉ ታሪክ አያሳዩም።

## ቅድመ ሁኔታዎች {#prerequisites}

- ይፋዊው አገልግሎት መሥራቱን በአጭሩ ለመፈተሽ `curl`።
- ለJavaScript ተቀባዩ Node.js 24።
- ፈራሚ አያስፈልግም። `https://taira.sora.org/v1/events/sse` ለንባብ ብቻ የሚያገለግል ይፋዊ ዥረት ነው። ይህ የኮድ ምሳሌ በMinamoto ላይም ሆነ በTaira ላይ ምንም አይጽፍም። ማንነቱን ሳይገልጽ የተመዘገበ ደንበኛ ከይፋዊ የውሂብ ቦታዎች የሚመጡ ክስተቶችን ያያል።

በምትኩ የአካባቢ አውታረ መረብ ለመከታተል `http://127.0.0.1:8080` ይጠቀሙ።

## ደረጃዎች {#steps}

### 1. የSSE ምላሹን ያረጋግጡ {#_1-confirm-the-sse-response}

የክስተት ዥረቱን ከ JSON ተተኪ አማራጭ ጋር ይጠይቁ፦ Torii `text/event-stream`ን በዥረት ያስተላልፋል፣ እና ውድቅ የተደረገ ጥያቄን፣ ለምሳሌ ልክ ያልሆነ ማጣሪያን፣ እንደ JSON ስህተት ሪፖርት ያደርጋል። curl ቋት አጠቃቀምን አሰናክል። ትዕዛዙ ከ20 ሰከንድ በኋላ ያበቃል። Torii ከ15 የስራ-ፈት ሰከንዶች በኋላ የልብ ምት አስተያየት ይልካል፣ ስለዚህ በጸጥታ ጊዜ የልብ ምት አስተያየቶችን ብቻ መቀበል ልክ ነው።

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` አይላኩ። የTorii SSE የግንኙነት ነጥብ ክስተቶችን ሲከሰቱ ለብዙ ተቀባዮች የሚያሰራጭ ዥረት ነው። ያለፉ ክስተቶችን እንደገና ለመላክ የሚያገለግል የክንውን መዝገብ ስላልሆነ እንደገና የመላክ ጥያቄዎችን ውድቅ ያደርጋል።

እያንዳንዱ የ`data` መስመር አንድ የJSON ኦብጀክት ነው። የ`category` እሴት `Pipeline`፣ `Data` ወይም `Other` ሲሆን `event` የክስተቱን ዓይነት ይገልጻል፦

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

የሚቀበሏቸውን ክስተቶች ለመቀነስ `filter` ይጨምሩ። አጻጻፉ ከ[ስብስብ የንባብ ጥያቄዎች](./query-ledger-state.md) ጋር ተመሳሳይ ነው፦

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| የማጣሪያ መስክ | እሴቶች |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`፣ `tx_block_height`፣ `tx_lane_id`፣ `tx_dataspace_id` | አንድ ግብይት፣ ብሎክ፣ መስመር ወይም የውሂብ ቦታ |
| `block_height` | የብሎክ ቁጥር |
| `proof_backend`፣ `proof_call_hash`፣ `proof_envelope_hash` | የማስረጃ ማረጋገጫ ክስተቶች |

`=` እና `in [...]` በ`and` እና `or` አገናኝተው ይጠቀሙ። `not` የሚሠራው ከ`tx_status = ...` ወይም ከ`block_status = ...` ጋር ብቻ ነው፣ `is null` ደግሞ ከ`tx_block_height` ጋር ብቻ። ሌላ ማንኛውም ነገር `invalid_filter` ስህተት ያስከትላል።

### 2. ክስተቶችን አጣርቶ የሚቀበል የJavaScript ፕሮግራም ያክሉ {#_2-add-a-filtered-javascript-consumer}

የሚከተለውን ኮድ በ`stream-taira.mjs` ስም ያስቀምጡ። Fetch በቀጥታ ስለሚጠቀም ተጨማሪ ጥቅሎች አያስፈልጉትም። ማጣሪያው የጸደቁ ግብይቶችን ክስተቶች ይመርጣል። ተንታኙ ያለፉ ክስተቶችን እንደገና ለመቀበል የሚያገለግል የቦታ ጠቋሚ ሳይጠቀም የSSE ፍሬሞችን ያነባል።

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

በTaira ላይ ቢያንስ አንድ ግብይት ወደ `Approved` ሁኔታ እስኪደርስ ድረስ ያስኪዱት፦

```bash
node ./stream-taira.mjs
```

ግንኙነቱ እንደቀጠለ የሚያሳዩ የSSE አስተያየቶች ውሂብ በማይተላለፍበት ጊዜ ግንኙነቱ እንዳይቋረጥ ያደርጋሉ። በመዝገቡ ላይ ያለውን ቅደም ተከተል ግን አያረጋግጡም። ቅደም ተከተሉ ወይም የውሂቡ ሙሉነት አስፈላጊ ሲሆን የብሎክ ከፍታዎችን፣ የግብይት ሃሾችንና የመዝገብ የንባብ ጥያቄዎችን ይጠቀሙ።

የቅርብ ጊዜዎቹን 25 ግብይቶች ለማግኘት ለመዝገብ አሳሹ የሚቀርበው ጥያቄ ለይፋዊ ምርመራ ብቻ ያገለግላል። ለተጨባጭ ሥራ የሚውል ተቀባይ `reconcile()`-ን መተካት ወይም ማስፋት አለበት። ለዚህም በቋሚነት የተከማቹ የመተግበሪያውን ሀብቶች የሚያነቡ ጥያቄዎችንና እስከ ፍተሻ ነጥቡ ድረስ ያለውን ውሂብ መልሶ ለማግኘት የሚበቃ ክልል መጠቀም አለበት። ወሰን ያለው የአንድ ጊዜ ሁኔታ ቅጂ ብቻውን ምንም ክስተት እንዳላመለጠ ሊያረጋግጥ አይችልም።

### 3. የደንበኛ ላይብረሪ ወይም CLI ይጠቀሙ {#_3-use-a-client-library-or-the-cli}

JavaScript SDK ፍሬሞቹን ይተነትንልዎታል። `stream_error`ን የማስተናገድና ዳግም የመገናኘት ሥራ ግን አሁንም የእርስዎ ኮድ ኃላፊነት ነው፦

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

CLI በማንኛውም የደንበኛ ውቅር እነዚሁን ክስተቶች ይከታተላል፦

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

እያንዳንዱን ክስተት የNorito ኮድ በያዘ የBase64 ጽሑፍ መልክ ስለሚያትም የNorito ኮድ ለሚፈቱ መሣሪያዎች ይመቻል። ክስተቶችን በJSON ቅርጽ ለማንበብ ሲፈልጉ የSSE መስመር ይጠቀሙ።

## ማረጋገጥ {#verify}

በአንድ ተርሚናል የJavaScript ተቀባዩን ያስኪዱ። በሌላ ተርሚናል የግብይቶቹን ይፋዊ የአንድ ጊዜ ሁኔታ ቅጂ ያንብቡ፦

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

የሚከታተሉትን የእያንዳንዱን የግብይት ክስተት ሃሽ በአንድ ጊዜ ሁኔታ ቅጂው ውስጥ ይፈልጉ ወይም በቀጥታ የንባብ ጥያቄ ያቅርቡ። የገጹ መጠን የተገደበ ስለሆነ የቆዩ ግብይቶች ላይካተቱ ይችላሉ። ከዚያ ተቀባዩን ያቁሙና እንደገና ያስጀምሩ። የክስተት ID ሳያቀርብ እንደገና መገናኘትና ተተኪው ዥረት ከተከፈተ በኋላ አዲስ የምርመራ ውጤት ማተም አለበት።

## ችግሮችን መፍታት {#troubleshooting}

- ግንኙነቱ እንደቀጠለ የሚያሳዩ አስተያየቶች እየደረሱ የውሂብ ክስተቶች ባይደርሱም ግንኙነቱ ጤናማ ነው። ለተመረጠው የተከታታይ የሥራ ሂደት ሁኔታ ለጊዜው ምንም ክስተት ላይኖር ይችላል።
- `400` ከ`invalid_filter` ጋር ከተመለሰ ማጣሪያው የክስተት ዥረቶች የማይደግፉትን መስክ፣ እሴት ወይም የክዋኔ ምልክት ጠቅሷል።
- `400` ከ`stream_resume_unsupported` ጋር ከተመለሰ ደንበኛው `Last-Event-ID` ልኳል። የአሳሹ `EventSource` ክላስ ይህን የሚያደርገው አገልጋዩ የክስተት ID ሲልክ ብቻ ነው። Torii እነዚህን አይልክም።
- የ`stream_error` ክስተት አገልጋዩ መዘግየት ወይም ዥረቱን የሚያበቃ ሌላ ሁኔታ ማግኘቱን ያሳያል። Torii ያንን ክስተት አንድ ጊዜ ይልካል እና ዥረቱን ይዘጋዋል፤ ተተኪ ዥረት ይክፈቱ፣ ከዚያም ያስታርቁ።
- Torii የSSE ውሂብን ሳያቆይ ቢልክም ተኪ አገልጋይ ለጊዜው አከማችቶ ሊያቆየው ይችላል። በተኪ አገልጋዩ ላይ ምላሾችን አከማችቶ ማቆየትንና ማመቅን ያሰናክሉ፣ ለምርመራም `curl -N` መጠቀምዎን ይቀጥሉ።
- ግንኙነት ከተቋረጠ በኋላ ቀጣዩ ክስተት ከቀደመው ጋር ተከታታይ ነው፣ በመካከላቸውም ምንም አላመለጠኝም ብለው ፈጽሞ አይገምቱ። የግንኙነት ነጥቡ ያለፉ ክስተቶችን እንደገና ለመላክ የሚያገለግል የቦታ ጠቋሚ ስለሌለው ይልቁንስ የመዝገቡን ወቅታዊ ሁኔታ በንባብ ጥያቄ ያግኙ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የJavaScript የዥረት የኮድ ምሳሌ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የSSE የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Torii የማጣሪያ ጽሑፍ ሰዋሰው በተሰካው የምንጭ-ኮድ ክለሳ ላይ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የዥረት ዝርዝር መግለጫ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የTorii ክስተቶችን ወደ መስመሮች የመምራት ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [ክስተቶች](/am/blockchain/events.md)
- [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md)
- [የመዝገቡን ሁኔታ መጠየቅ](./query-ledger-state.md)
