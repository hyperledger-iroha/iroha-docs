---
translation_locale: hy
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# Իրադարձությունների հոսքի ստացում {#stream-events}

## Արդյունք {#outcome}

Ստացեք Taira-ի մշակման շղթայի ընթացիկ իրադարձությունները server-sent events (SSE) հոսքով, վերամիացեք սահմանափակված, աստիճանաբար աճող դադարներով և փոխարինող հոսքը բացելուց հետո թարմացրեք մնայուն վիճակը։ Մշակման շղթայի իրադարձությունները հայտնում են, թե ինչ է կատարվում գործարքների և բլոկների հետ։ Քանի որ վերջնակետը անցյալ իրադարձությունները կրկին ստանալու կուրսոր չունի, իրադարձություններն ընկալեք որպես ծանուցումներ, ոչ թե ամբողջական պատմություն։

## Նախապայմաններ {#prerequisites}

- `curl`՝ հանրային արագ ստուգման համար։
- Node.js 24՝ JavaScript սպառողի համար։
- Ստորագրող չի պահանջվում։ `https://taira.sora.org/v1/events/sse`-ը հանրային, միայն ընթերցման հոսք է. այս օրինակը Minamoto-ում կամ Taira-ում գրելու գործողություններ չի կատարում։ Անանուն բաժանորդը տեսնում է հանրային տվյալների տարածքների իրադարձությունները։

Դրա փոխարեն տեղային ցանցին հետևելու համար օգտագործեք `http://127.0.0.1:8080`։

## Քայլեր {#steps}

### 1. SSE պատասխանի ստուգում {#_1-confirm-the-sse-response}

Պահանջեք իրադարձությունների հոսքը JSON պահուստային տարբերակով: Torii-ն հոսքը փոխանցում է `text/event-stream` ձևաչափով, իսկ մերժված հարցումը, օրինակ՝ անվավեր ֆիլտրը, հայտնում է որպես JSON սխալ։ Անջատեք curl-ի բուֆերացումը։ Հրամանն ավարտվում է 20 վայրկյանից հետո։ Torii-ն 15 վայրկյան անգործությունից հետո ուղարկում է heartbeat մեկնաբանություն, ուստի հանգիստ ժամանակահատվածում միայն heartbeat մեկնաբանություններ ստանալը նորմալ է։

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Մի ուղարկեք `Last-Event-ID`։ Torii-ի SSE վերջնակետը հոսք է, որն ընթացիկ իրադարձություններն ուղարկում է բոլոր միացածներին, ոչ թե անցյալ իրադարձությունները կրկին ուղարկող լոգ, և մերժում է դրանք կրկին ուղարկելու հարցումները։

Յուրաքանչյուր `data` տող մեկ JSON օբյեկտ է։ `category`-ն `Pipeline`, `Data` կամ `Other` է, իսկ `event`-ը նշում է տեսակը՝

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Ավելի քիչ տվյալներ ստանալու համար ավելացրեք `filter`։ Այն օգտագործում է նույն տեքստային քերականությունը, ինչ [հավաքածուների հարցումները](./query-ledger-state.md)՝

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Ֆիլտրի դաշտ | Արժեքներ |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Մեկ գործարք, բլոկ, գոտի կամ տվյալների տարածք |
| `block_height` | Բլոկի համար |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Ապացույցների ստուգման իրադարձություններ |

Օգտագործեք `=` և `in [...]`՝ միացնելով դրանք `and`-ով և `or`-ով։ `not`-ն աշխատում է միայն `tx_status = ...`-ի կամ `block_status = ...`-ի հետ, իսկ `is null`-ը՝ միայն `tx_block_height`-ի հետ։ Մնացած ամեն ինչ ձախողվում է `invalid_filter` սխալով։

### 2. Ֆիլտրով JavaScript սպառողի ավելացում {#_2-add-a-filtered-javascript-consumer}

Հետևյալը պահպանեք որպես `stream-taira.mjs`։ Այն ուղղակիորեն օգտագործում է Fetch-ը, ուստի կախվածություններ չունի։ Ֆիլտրն ընտրում է հաստատված գործարքների իրադարձությունները, իսկ վերլուծիչը մշակում է SSE կադրերն առանց անցյալ իրադարձությունները կրկին ստանալու կուրսորի։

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

Թողեք, որ այն աշխատի, մինչև առնվազն մեկ գործարք Taira-ում հասնի `Approved` վիճակին՝

```bash
node ./stream-taira.mjs
```

SSE-ի կապի ակտիվության (heartbeat) մեկնաբանություններն անգործ միացումները պահում են բաց, բայց չեն որոշում մատյանի հերթականությունը։ Երբ կարևոր է հերթականությունը կամ ամբողջականությունը, օգտագործեք բլոկների բարձրությունները, գործարքների հեշերը և մատյանի հարցումները։

Էքսփլորերից վերջին 25 գործարքի հարցումը միայն հանրային ախտորոշում է։ Արտադրական սպառողը պետք է `reconcile()`-ը փոխարինի կամ ընդլայնի իր հավելվածի մնայուն ռեսուրսների հարցումներով և վերականգնման այնպիսի սահմանով, որը բավարար է իր հսկիչ կետի համար։ Սահմանափակ պատկերն ինքնին չի կարող ապացուցել, որ ոչ մի իրադարձություն բաց չի թողնվել։

### 3. Կլիենտի գրադարանի կամ CLI-ի օգտագործում {#_3-use-a-client-library-or-the-cli}

JavaScript SDK-ն կադրերը վերլուծում է ձեր փոխարեն։ `stream_error`-ը և վերամիացումը այնուամենայնիվ մշակում է ձեր կոդը՝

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

CLI-ն նույն իրադարձություններին հետևում է կլիենտի ցանկացած կազմաձևումով՝

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Այն յուրաքանչյուր իրադարձություն տպում է որպես Base64 տեքստ, որը պարունակում է Norito կոդավորումը, ուստի հարմար է Norito ապակոդավորող գործիքների համար։ Եթե ցանկանում եք իրադարձությունները կարդալ որպես JSON, օգտագործեք SSE երթուղին։

## Ստուգում {#verify}

Մի տերմինալում գործարկեք JavaScript սպառողը։ Մյուսում կարդացեք գործարքների հանրային պատկերը՝

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Ձեզ հետաքրքրող յուրաքանչյուր գործարքի իրադարձության համար գտեք դրա հեշը պատկերում կամ ուղղակի հարցում կատարեք դրանով։ Սահմանափակ էջում կարող են բացակայել ավելի հին գործարքները։ Այնուհետև կանգնեցրեք և վերագործարկեք սպառողը. այն պետք է վերամիանա առանց իրադարձության ID տրամադրելու և պետք է նոր ախտորոշում տպի, երբ բացվի փոխարինող հոսքը։

## Խնդիրների լուծում {#troubleshooting}

- Միացումը, որում կան կապի ակտիվության (heartbeat) մեկնաբանություններ, բայց չկան տվյալների իրադարձություններ, նորմալ է. մշակման շղթայի ընտրված կարգավիճակով պարզապես կարող են այդ պահին իրադարձություններ չլինել։
- `invalid_filter`-ով `400`-ը նշանակում է, որ ֆիլտրում նշված դաշտը, արժեքը կամ օպերատորն իրադարձությունների հոսքերում չի աջակցվում։
- `stream_resume_unsupported`-ով `400`-ը նշանակում է, որ կլիենտն ուղարկել է `Last-Event-ID`։ Դիտարկիչի `EventSource` դասը դա անում է միայն այն դեպքում, երբ սերվերն ուղարկում է իրադարձությունների ID-ներ, իսկ Torii-ն դրանք չի ուղարկում։
- `stream_error` իրադարձությունը ցույց է տալիս, որ սերվերը հայտնաբերել է ուշացում կամ հոսքի այլ վերջնական վիճակ։ Torii-ն այդ իրադարձությունն ուղարկում է մեկ անգամ և փակում հոսքը; բացեք փոխարինող հոսք, ապա կատարեք համաձայնեցում։
- Պրոքսին կարող է բուֆերացնել SSE-ը նույնիսկ այն դեպքում, երբ Torii-ն դա չի անում։ Պրոքսիում անջատեք պատասխանների բուֆերացումն ու սեղմումը, իսկ ախտորոշման ժամանակ պահեք `curl -N`-ը։
- Կապի ընդհատման բացը երբեք մի լրացրեք՝ ենթադրելով, որ հաջորդ իրադարձությունն անմիջապես հաջորդում է նախորդին։ Վերջնակետը չունի անցյալ իրադարձությունները կրկին ստանալու կուրսոր. փոխարենը հարցումով կարդացեք մատյանի ընթացիկ վիճակը։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [JavaScript-ով հոսքի ստացման օրինակը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [SSE-ի ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Torii-ի ֆիլտրի տեքստային քերականությունը ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Հոսքային փոխանցման մասնագիրը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Torii-ի իրադարձությունների ուղղորդումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Իրադարձություններ](/hy/blockchain/events.md)
- [Torii-ի վերջնակետեր](/hy/reference/torii-endpoints.md)
- [Մատյանի վիճակի հարցում](./query-ledger-state.md)
