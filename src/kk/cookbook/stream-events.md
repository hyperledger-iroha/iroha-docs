---
translation_locale: kk
translation_source: /cookbook/stream-events.md
translation_source_hash: 1a510d660f266d830b8586c83cfa37573fb65ae3e39188f8bc6cbdda0119561e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Оқиғаларды ағынмен алу {#stream-events}

## Нәтиже {#outcome}

Taira өңдеу тізбегінің нақты уақыттағы оқиғаларын сервер жіберетін оқиғалар (SSE) арқылы алыңыз, шектеулі кідіріспен қайта қосылыңыз және алмастырушы ағын ашылғаннан кейін тұрақты күйді жаңартыңыз. Өңдеу тізбегінің оқиғалары транзакциялар мен блоктарға не болғанын хабарлайды. Соңғы нүктеде қайта жіберу курсоры жоқ болғандықтан, оқиғаларды толық тарих емес, хабарландыру деп қабылдаңыз.

## Алғышарттар {#prerequisites}

- Жалпыға ашық қысқа тексеру үшін `curl`.
- JavaScript тұтынушысы үшін Node.js 24.
- Қол қоюшы қажет емес. `https://taira.sora.org/v1/events/sse` — жалпыға ашық, тек оқуға арналған ағын; бұл мысал Minamoto немесе Taira желісіне ештеңе жазбайды. Анонимді жазылушы жалпыға ашық деректер кеңістіктерінің оқиғаларын көреді.

Оның орнына жергілікті желіні қадағалау үшін `http://127.0.0.1:8080` мекенжайын пайдаланыңыз.

## Қадамдар {#steps}

### 1. SSE жауабын растау {#_1-confirm-the-sse-response}

Оқиға ағынын сұраңыз, ал қате жауаптары үшін қосымша нұсқа ретінде JSON көрсетіңіз. curl буферлеуін өшіріңіз. Пәрмен 15 секундтан кейін аяқталады; тыныш кезеңде тек байланысты тексеретін түсініктемелердің келуі қалыпты.

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` тақырыбын жібермеңіз. Torii жүйесінің SSE соңғы нүктесі — қайта жіберуге арналған лог емес, нақты уақытта таратылатын ағын, сондықтан ол қайта жіберу сұраныстарын қабылдамайды.

Әрбір `data` жолы — бір JSON нысаны. `category` мәні — `Pipeline`, `Data` немесе `Other`, ал `event` оқиға түрін атайды:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Азырақ дерек алу үшін `filter` қосыңыз. Ол [жинақ сұрауларымен](./query-ledger-state.md) бірдей мәтіндік грамматиканы пайдаланады:

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Сүзгі өрісі | Мәндері |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Бір транзакция, блок, жолақ немесе деректер кеңістігі |
| `block_height` | Блок нөмірі |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Дәлелдемені тексеру оқиғалары |

`=` және `in [...]` операторларын пайдаланып, оларды `and` және `or` арқылы біріктіріңіз. Кез келген басқа өріс немесе оператор `invalid_filter` қатесін береді.

### 2. Сүзгісі бар JavaScript тұтынушысын қосу {#_2-add-a-filtered-javascript-consumer}

Мына кодты `stream-taira.mjs` атауымен сақтаңыз. Ол Fetch интерфейсін тікелей пайдаланады, сондықтан тәуелділіктері жоқ. Сүзгі мақұлданған транзакция оқиғаларын таңдайды, ал талдауыш SSE кадрларын қайта жіберу курсорынсыз қабылдайды.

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

Оны Taira желісінде кемінде бір транзакция `Approved` мәртебесіне жеткенше іске қосып қойыңыз:

```bash
node ./stream-taira.mjs
```

Байланысты тексеретін SSE түсініктемелері бос тұрған қосылымдарды сақтап тұрады, бірақ тізілімдегі ретті белгілемейді. Рет немесе толықтық маңызды болса, блок биіктіктерін, транзакция хэштерін және тізілім сұрауларын пайдаланыңыз.

Шолғышқа жіберілетін соңғы 25 транзакция туралы сұраныс — тек жалпыға ашық диагностика. Өндірістік тұтынушы `reconcile()` функциясын өзінің тұрақты қолданба ресурстарына арналған сұраулармен және бақылау нүктесіне жеткілікті қалпына келтіру шегімен алмастыруы немесе толықтыруы тиіс. Шектеулі снапшоттың өзі ешбір оқиға жіберіп алынбағанын дәлелдей алмайды.

### 3. Клиент кітапханасын немесе CLI құралын пайдалану {#_3-use-a-client-library-or-the-cli}

JavaScript SDK кадрларды сіздің орныңызға талдайды. `stream_error` жағдайын және қайта қосылуды бәрібір өз кодыңыз өңдейді:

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

CLI кез келген клиент конфигурациясымен дәл сол оқиғаларды қадағалайды:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Ол әр оқиғаны Norito кодталуын қамтитын Base64 мәтіні түрінде шығарады, сондықтан Norito декодтайтын құралдарға ыңғайлы. Оқиғаларды JSON түрінде оқығыңыз келсе, SSE маршрутын пайдаланыңыз.

## Тексеру {#verify}

Бір терминалда JavaScript тұтынушысын іске қосыңыз. Екіншісінде транзакциялардың жалпыға ашық снапшотын оқыңыз:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Өзіңізге маңызды әр транзакция оқиғасы үшін оның хэшін снапшоттан табыңыз немесе тікелей сұраңыз. Шектеулі бетте ескірек транзакциялар болмауы мүмкін. Содан кейін тұтынушыны тоқтатып, қайта іске қосыңыз: ол оқиға ID-ін бермей қайта қосылуы және алмастырушы ағын ашылғаннан кейін жаңа диагностиканы шығаруы тиіс.

## Ақауларды жою {#troubleshooting}

- Байланысты тексеретін түсініктемелер келіп, бірақ деректер оқиғалары жоқ қосылым қалыпты; таңдалған өңдеу тізбегі мәртебесі бойынша жай ғана оқиға болмауы мүмкін.
- `invalid_filter` бар `400` жауабы сүзгі оқиға ағындары қолдамайтын өрісті, мәнді немесе операторды атағанын білдіреді.
- `stream_resume_unsupported` бар `400` жауабы клиент `Last-Event-ID` жібергенін білдіреді. Браузердің `EventSource` класы мұны тек сервер оқиға ID мәндерін жібергенде ғана істейді, ал Torii оларды жібермейді.
- `stream_error` оқиғасы сервер кідірісті немесе ағынды аяқтайтын басқа жағдайды анықтағанын білдіреді. Torii бұл оқиғаны бір рет жіберіп, ағынды жабады; қайта қосылмас бұрын деректерді салыстырып тексеріңіз.
- Torii SSE ағынын буферлемесе де, прокси оны буферлеуі мүмкін. Проксиде жауапты буферлеуді және сығуды өшіріңіз, ал диагностикада `curl -N` опциясын сақтаңыз.
- Байланыс үзілгендегі олқылықты келесі оқиға алдыңғысының жалғасы деп болжап толтырмаңыз. Соңғы нүктеде қайта жіберу курсоры жоқ; оның орнына тізілімнің ағымдағы күйін сұраңыз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі JavaScript ағын мысалы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes/streaming.mjs)
- [Бекітілген коммиттегі SSE интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/events/sse_smoke.rs)
- [Бекітілген коммиттегі Torii сүзгі талдауышы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii/src/filter.rs)
- [Бекітілген коммиттегі ағынмен беру спецификациясы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/streaming.md)
- [Бекітілген коммиттегі Torii оқиғаларын бағыттау](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii/src/routing.rs)
- [Оқиғалар](/kk/blockchain/events.md)
- [Torii соңғы нүктелері](/kk/reference/torii-endpoints.md)
- [Тізілім күйін сұрау](./query-ledger-state.md)
