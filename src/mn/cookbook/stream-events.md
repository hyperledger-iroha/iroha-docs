---
translation_locale: mn
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Үйл явдлыг урсгалаар авах {#stream-events}

## Үр дүн {#outcome}

Taira-ийн дамжлагын шууд үйл явдлыг серверээс илгээх үйл явдлаар (SSE) хүлээн авч, хязгаартай хүлээлтээр дахин холбогдож, шинэ урсгал нээгдсэний дараа тогтвортой төлөвийг шинэчилнэ үү. Дамжлагын үйл явдал гүйлгээ, блокт юу болж байгааг мэдээлдэг. Төгсгөлийн цэгт дахин авах курсор байхгүй тул үйл явдлыг бүрэн түүх биш, мэдэгдэл гэж үзнэ үү.

## Урьдчилсан шаардлага {#prerequisites}

- Нийтийн хурдан шалгалтад `curl`.
- JavaScript хүлээн авагч программд Node.js 24.
- Гарын үсэг зурагч шаардлагагүй. `https://taira.sora.org/v1/events/sse` нь нийтэд нээлттэй, зөвхөн унших урсгал; энэ жор Minamoto, Taira-ийн алинд нь ч бичилт хийдэггүй. Нэргүй хүлээн авагч нийтэд нээлттэй өгөгдлийн орон зайн үйл явдлыг харна.

Оронд нь дотоод сүлжээг ажиглах бол `http://127.0.0.1:8080`-г ашиглана уу.

## Алхмууд {#steps}

### 1. SSE хариуг шалгах {#_1-confirm-the-sse-response}

Үйл явдлын урсгалыг JSON нөөц хувилбартайгаар хүс: Torii `text/event-stream`-ээр урсгал дамжуулж, хүчингүй шүүлтүүр зэрэг татгалзсан хүсэлтийг JSON алдаа болгон мэдээлдэг. curl-ийн буфержуулалтыг идэвхгүй болго. Команд 20 секундын дараа дуусна. Torii 15 секунд сул зогссоны дараа heartbeat тайлбар илгээдэг тул нам гүм үед зөвхөн heartbeat тайлбарууд хүлээн авах нь хүчинтэй.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` бүү илгээ. Torii-ийн SSE төгсгөлийн цэг нь бүх бүртгүүлэгчид зэрэг түгээдэг шууд урсгал болохоос өнгөрсөн үйл явдлыг дахин илгээдэг лог биш бөгөөд дахин илгээх хүсэлтээс татгалздаг.

`data` мөр бүр нэг JSON объект юм. `category` нь `Pipeline`, `Data` эсвэл `Other` байх ба `event` төрлийг нэрлэнэ:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Бага үйл явдал хүлээн авахын тулд `filter` нэмнэ үү. Энэ нь [цуглуулгын лавлах хүсэлттэй](./query-ledger-state.md) ижил текст дүрэм ашигладаг:

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Шүүлтүүрийн талбар | Утга |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Нэг гүйлгээ, блок, эгнээ эсвэл өгөгдлийн орон зай |
| `block_height` | Блокийн дугаар |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Нотолгоо шалгалтын үйл явдлууд |

`=` ба `in [...]`-ийг `and`, `or`-оор холбож ашиглана уу. `not` зөвхөн `tx_status = ...` эсвэл `block_status = ...`-тэй, `is null` зөвхөн `tx_block_height`-тэй ажиллана. Бусад бүх зүйл `invalid_filter` алдаа өгнө.

### 2. Шүүлтүүртэй JavaScript хүлээн авагч нэмэх {#_2-add-a-filtered-javascript-consumer}

Дараахыг `stream-taira.mjs` нэрээр хадгална уу. Энэ нь Fetch-ийг шууд ашигладаг тул хамааралгүй. Шүүлтүүр зөвшөөрөгдсөн гүйлгээний үйл явдлыг сонгож, задлагч SSE фреймүүдийг дахин авах курсоргүйгээр уншина.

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

Taira дээр дор хаяж нэг гүйлгээ `Approved` болтол үүнийг ажиллуулна уу:

```bash
node ./stream-taira.mjs
```

SSE-ийн heartbeat тайлбарууд сул зогссон холболтыг амьд байлгадаг боловч бүртгэлийн дарааллыг тогтоодоггүй. Дараалал эсвэл бүрэн байдал чухал үед блокийн өндөр, гүйлгээний хэш, бүртгэлийг лавлах хүсэлтийг ашиглана уу.

Эксплорероос сүүлийн 25 гүйлгээг авах хүсэлт нь зөвхөн нийтийн оношилгоо юм. Бодит ашиглалтын хүлээн авагч программ `reconcile()`-ийг өөрийн удаан хадгалагдах аппликейшний нөөцийг лавлах хүсэлтээр, мөн хяналтын цэгтээ хүрэлцэхүйц том сэргээлтийн хязгаараар солих эсвэл өргөтгөх ёстой. Хязгаартай агшны хуулбар дангаараа ямар ч үйл явдал алдагдаагүйг нотолж чадахгүй.

### 3. Клиент сан эсвэл CLI ашиглах {#_3-use-a-client-library-or-the-cli}

JavaScript SDK фреймүүдийг автоматаар задална. `stream_error` болон дахин холболтыг код тань өөрөө боловсруулна:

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

CLI ижил үйл явдлуудыг аль ч клиентийн тохиргоогоор дагана:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Энэ нь үйл явдал бүрийг Norito кодчилол агуулсан Base64 текстээр хэвлэдэг тул Norito декодолдог хэрэгсэлд тохиромжтой. Үйл явдлыг JSON хэлбэрээр унших бол SSE маршрутыг ашиглана уу.

## Шалгах {#verify}

Нэг терминалд JavaScript хүлээн авагч программыг ажиллуулна уу. Нөгөөд нь гүйлгээний нийтэд нээлттэй агшны хуулбарыг уншина уу:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Сонирхож буй гүйлгээний үйл явдал бүрийн хэшийг агшны хуулбараас олох эсвэл шууд лавлана уу. Хязгаартай хуудас хуучин гүйлгээг орхиж болно. Дараа нь хүлээн авагч программыг зогсоож, дахин эхлүүлнэ үү: тэр үйл явдлын ID өгөхгүйгээр дахин холбогдож, орлох урсгал нээгдсэний дараа шинэ оношилгоо хэвлэх ёстой.

## Асуудал шийдвэрлэх {#troubleshooting}

- Heartbeat тайлбартай боловч өгөгдлийн үйл явдалгүй холболт хэвийн; сонгосон дамжлагын статус зүгээр л чимээгүй байж магадгүй.
- `invalid_filter`-тэй `400` нь шүүлтүүр үйл явдлын урсгалд дэмжигддэггүй талбар, утга эсвэл оператор нэрлэснийг илтгэнэ.
- `stream_resume_unsupported`-той `400` нь клиент `Last-Event-ID` илгээснийг илтгэнэ. Хөтчийн `EventSource` класс үүнийг зөвхөн сервер үйл явдлын ID илгээсэн үед хийдэг бөгөөд Torii тийм ID илгээдэггүй.
- `stream_error` үйл явдал нь сервер хоцрогдол эсвэл урсгалыг дуусгах өөр нөхцөл илрүүлснийг илтгэнэ. Torii тэр үйл явдлыг нэг удаа илгээгээд урсгалыг хаадаг; орлох шинэ урсгал нээгээд, дараа нь тулгалт хий.
- Torii буферлэдэггүй байсан ч прокси SSE-г буферлэж болно. Проксид хариуг буферлэх, шахахыг унтрааж, оношилгоонд `curl -N`-ыг хэвээр ашиглана уу.
- Тасалдлын завсрыг дараагийн үйл явдал өмнөхийн залгаа гэж таамаглан хэзээ ч бүү нөх. Төгсгөлийн цэгт дахин авах курсор байхгүй; оронд нь бүртгэлийн одоогийн төлөвийг лавлана уу.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь JavaScript урсгалын жор](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Бэхэлсэн коммит дахь SSE-ийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Тогтоосон commit дахь Torii-ийн шүүлтүүрийн текст дүрэм зүй](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Бэхэлсэн коммит дахь урсгалын тодорхойлолт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Бэхэлсэн коммит дахь Torii-ийн үйл явдлын чиглүүлэлт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Үйл явдал](/mn/blockchain/events.md)
- [Torii-ийн төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md)
- [Бүртгэлийн төлөвийг лавлах](./query-ledger-state.md)
