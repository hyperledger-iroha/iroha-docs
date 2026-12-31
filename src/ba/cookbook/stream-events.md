---
translation_locale: ba
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-6+claude-opus-5-5
---

# Ваҡиғаларҙы ағым аша алыу {#stream-events}

## Һөҙөмтә {#outcome}

Taira эшкәртеү конвейеры ваҡиғаларын сервер ебәргән ваҡиғалар ағымы (SSE) аша реаль ваҡытта ҡабул итегеҙ. Яңынан тоташҡанда көтөү ваҡытын билдәле бер сиккә тиклем арттыра барығыҙ, ә яңы ағым асылғас, даими һаҡланған торошто яңыртығыҙ. Эшкәртеү конвейеры ваҡиғалары транзакциялар һәм блоктар менән нимә булғанын хәбәр итә. Мөрәжәғәт нөктәһендә ҡабат ебәреү курсоры юҡ, шуға күрә ваҡиғаларҙы хәбәр итеү сараһы итеп кенә ҡулланығыҙ, улар тулы тарихты сағылдырмай.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- Асыҡ хеҙмәттең эшләү-эшләмәүен тиҙ генә тикшереү өсөн `curl`.
- JavaScript телендәге ҡабул иткес өсөн Node.js 24.
- Ҡул ҡуйыусы талап ителмәй. `https://taira.sora.org/v1/events/sse` — уҡыу өсөн генә тәғәйенләнгән асыҡ ағым. Был практик миҫалда Minamoto-ға ла, Taira-ға ла бер нәмә лә яҙылмай. Аноним яҙылыусы асыҡ мәғлүмәт киңлектәрендәге ваҡиғаларҙы күрә.

Локаль селтәрҙәге ваҡиғаларҙы күҙәтеү өсөн `http://127.0.0.1:8080` адресын ҡулланығыҙ.

## Аҙымдар {#steps}

### 1. SSE яуабын тикшереү {#_1-confirm-the-sse-response}

Ваҡиғалар ағымын JSON запас варианты менән һорағыҙ: Torii `text/event-stream` ағымын ебәрә, ә кире ҡағылған һорауҙы, мәҫәлән, дөрөҫ булмаған фильтрҙы, JSON хатаһы итеп хәбәр итә. curl буферлауын һүндерегеҙ. Команда 20 секундтан һуң тамамлана. Torii 15 секунд эшһеҙ торғандан һуң йөрәк тибеше комментарийын ебәрә, шуға күрә тын осорҙа тик йөрәк тибеше комментарийҙарын ғына алыу — дөрөҫ һөҙөмтә.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` ебәрмәгеҙ. Torii-ҙың SSE мөрәжәғәт нөктәһе ваҡиғаларҙы реаль ваҡытта бер юлы күп ҡабул иткескә тарата. Ул ваҡиғаларҙы ҡабат ебәреү өсөн журнал алып бармай һәм ҡабат ебәреү һорауҙарын кире ҡаға.

Һәр `data` юлы — бер JSON объекты. `category` ҡиммәте `Pipeline`, `Data` йәки `Other` була, ә `event` ваҡиғаның төрөн күрһәтә:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Аҙыраҡ ваҡиға алыу өсөн `filter` өҫтәгеҙ. Унда [коллекцияларҙы уҡыу һорауҙарындағы](./query-ledger-state.md) кеүек үк текст яҙыу ҡағиҙәләре ҡулланыла:

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Фильтр ҡыры | Ҡиммәттәр |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Бер транзакция, блок, һыҙат йәки мәғлүмәт киңлеге |
| `block_height` | Блок номеры |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Иҫбатлауҙы тикшереү ваҡиғалары |

`=` һәм `in [...]` операторҙарын ҡулланығыҙ, уларҙы `and` һәм `or` менән берләштерегеҙ. `not` операторы `tx_status = ...` йәки `block_status = ...` менән генә, ә `is null` операторы `tx_block_height` менән генә эшләй. Ҡалған бөтә осраҡта `invalid_filter` хатаһы ҡайтарыла.

### 2. JavaScript телендә фильтрлы ҡабул итеүсене өҫтәү {#_2-add-a-filtered-javascript-consumer}

Түбәндәге кодты `stream-taira.mjs` исеме менән һаҡлағыҙ. Ул Fetch-ты туранан-тура ҡуллана, шуға күрә тышҡы бәйлелектәре юҡ. Фильтр хупланған транзакцияларҙың ваҡиғаларын һайлай, ә анализатор SSE кадрҙарын ҡабат ебәреү курсорыһыҙ эшкәртә.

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

Программаны эшләтеп ебәрегеҙ һәм Taira-ла кәм тигәндә бер транзакция `Approved` статусын алғансы туҡтатмағыҙ:

```bash
node ./stream-taira.mjs
```

Бәйләнештең өҙөлмәгәнен белдергән SSE аңлатмалары мәғлүмәт тапшырылмаған арала тоташыуҙы һаҡлай, әммә реестрҙағы тәртипте билдәләмәй. Эҙмә-эҙлелек йәки тулылыҡ мөһим булғанда блок бейеклектәрен, транзакция хештарын һәм реестрҙы уҡыу һорауҙарын ҡулланығыҙ.

Күҙәткестән һуңғы 25 транзакцияны һорау асыҡ мәғлүмәттәр буйынса диагностика өсөн генә тәғәйенләнгән. Эш мөхитендә ҡабул иткестең `reconcile()` функцияһын алмаштырырға йәки тулыландырырға кәрәк. Ул ҡушымтаның даими һаҡланған ресурстарын һорарға, ә тергеҙеү өсөн һайланған арауыҡ контроль нөктәгә тиклемге мәғлүмәттәрҙе үҙ эсенә алырлыҡ булырға тейеш. Күләме сикләнгән торош күсермәһенән генә бер ваҡиғаның да төшөп ҡалмағанын иҫбатлап булмай.

### 3. Клиент китапханаһын йәки CLI ҡулланыу {#_3-use-a-client-library-or-the-cli}

JavaScript SDK кадрҙарҙы һеҙҙең урынға анализлай. `stream_error` хатаһын эшкәртеү һәм яңынан тоташыу һаман да һеҙҙең кодҡа йөкмәтелә:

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

CLI теләһә ниндәй клиент конфигурацияһы менән шул уҡ ваҡиғаларҙы күҙәтә:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Ул һәр ваҡиғаны Norito кодировкаһындағы мәғлүмәтте үҙ эсенә алған Base64 тексы рәүешендә сығара, шуға күрә Norito-ны декодлаған ҡоралдар өсөн уңайлы. Ваҡиғаларҙы JSON форматында уҡырға теләһәгеҙ, SSE маршрутын ҡулланығыҙ.

## Тикшереү {#verify}

Бер терминалда JavaScript телендәге ҡабул иткесте эшләтеп ебәрегеҙ. Икенсеһендә транзакциялар торошоноң асыҡ күсермәһен уҡығыҙ:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Һеҙҙе ҡыҙыҡһындырған һәр ваҡиға өсөн тейешле транзакцияның хешын торош күсермәһенән табығыҙ йәки транзакцияны туранан-тура һорағыҙ. Күләме сикләнгән биткә иҫкерәк транзакциялар инмәүе мөмкин. Шунан ҡабул иткесте туҡтатығыҙ һәм яңынан эшләтеп ебәрегеҙ. Ул ваҡиғаның ID-һын күрһәтмәйенсә яңынан тоташырға һәм элеккеһе урынына яңы ағым асылғас, диагностика һөҙөмтәләрен яңынан сығарырға тейеш.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Бәйләнештең өҙөлмәгәнен белдергән аңлатмалар килеп торһа, мәғлүмәтле ваҡиғалар булмаһа ла, тоташыу төҙөк. Эшкәртеү конвейерында һайланған статусҡа бәйле ваҡиғалар әлегә булмауы мөмкин.
- `400` яуабы менән `invalid_filter` килһә, фильтрҙа ваҡиғалар ағымы хупламаған ҡыр, ҡиммәт йәки оператор күрһәтелгән.
- `400` яуабы менән `stream_resume_unsupported` килһә, клиент `Last-Event-ID` ебәргән. Браузерҙың `EventSource` класы быны сервер ваҡиғаларҙың ID ҡиммәттәрен ебәргәндә генә эшләй. Torii уларҙы ебәрмәй.
- `stream_error` ваҡиғаһы серверҙың артта ҡалыуҙы йәки ағымдың башҡа аҙаҡҡы торошон асыҡлағанын күрһәтә. Torii был ваҡиғаны бер тапҡыр ебәрә һәм ағымды яба; алмашҡа яңы ағым асығыҙ, һуңынан тикшереп килештерегеҙ.
- Torii буферламаған осраҡта ла прокси SSE ағымын буферлай ала. Проксиҙа яуаптарҙы буферлауҙы һәм ҡыҫыуҙы һүндерегеҙ, ә диагностика өсөн `curl -N` ҡулланыуҙы дауам итегеҙ.
- Бәйләнеш өҙөлгәндән һуң килгән тәүге ваҡиға алдағыһының туранан-тура дауамы тип бер ҡасан да фараз итмәгеҙ. Мөрәжәғәт нөктәһендә ҡабат ебәреү курсоры юҡ, шуға күрә реестрҙың ағымдағы торошон һорағыҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта JavaScript телендә ағым менән эшләүҙең практик миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Беркетелгән коммитта SSE өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Ҡуйылған commit-тағы Torii фильтрының текст грамматикаһы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Беркетелгән коммиттағы ағым аша тапшырыу спецификацияһы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Беркетелгән коммитта Torii ваҡиғаларын маршрутлаштырыу](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Ваҡиғалар](/ba/blockchain/events.md)
- [Torii мөрәжәғәт нөктәләре](/ba/reference/torii-endpoints.md)
- [Реестр торошон уҡыу](./query-ledger-state.md)
