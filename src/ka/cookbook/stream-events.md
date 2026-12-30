---
translation_locale: ka
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# მოვლენების ნაკადის მიღება {#stream-events}

## შედეგი {#outcome}

მიიღეთ Taira-ს კონვეიერის მიმდინარე მოვლენები სერვერის მიერ გაგზავნილი მოვლენებით (SSE), გაწყვეტისას ხელახლა დაუკავშირდით შეზღუდული მზარდი დაყოვნებით და მუდმივი მდგომარეობა ახალი ნაკადის გახსნის შემდეგ განაახლეთ. კონვეიერის მოვლენები გაცნობებთ, რა ემართება ტრანზაქციებსა და ბლოკებს. რადგან ენდპოინტს ხელახლა გადაცემის კურსორი არ აქვს, მოვლენები შეტყობინებებად აღიქვით და არა სრულ ისტორიად.

## წინაპირობები {#prerequisites}

- `curl` საჯარო საბაზო შემოწმებისთვის.
- Node.js 24 JavaScript მომხმარებელი პროგრამისთვის.
- ხელმომწერი საჭირო არ არის. `https://taira.sora.org/v1/events/sse` საჯარო ნაკადია, რომელიც მხოლოდ წაკითხვისთვისაა; ეს მაგალითი არც Minamoto-ზე და არც Taira-ზე ჩაწერას არ ასრულებს. ანონიმური გამომწერი საჯარო მონაცემთა სივრცეების მოვლენებს ხედავს.

თუ ამის ნაცვლად ლოკალურ ქსელს ადევნებთ თვალს, გამოიყენეთ `http://127.0.0.1:8080`.

## ნაბიჯები {#steps}

### 1. SSE პასუხის შემოწმება {#_1-confirm-the-sse-response}

მოითხოვეთ მოვლენების ნაკადი JSON სარეზერვო ვარიანტით: Torii ნაკადს `text/event-stream` ფორმატში გადასცემს, ხოლო უარყოფილ მოთხოვნას, მაგალითად არასწორ ფილტრს, JSON შეცდომის სახით აცნობებს. გამორთეთ curl-ის ბუფერიზაცია. ბრძანება 20 წამის შემდეგ სრულდება. Torii 15 წამიანი უმოქმედობის შემდეგ heartbeat კომენტარს აგზავნის, ამიტომ მშვიდ პერიოდში მხოლოდ heartbeat კომენტარების მიღება ნორმალურია.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` არ გაგზავნოთ. Torii-ს SSE ენდპოინტი მოვლენებს მიმდინარე რეჟიმში ყველა მიმღებს უგზავნის; ის არ არის ჟურნალი, საიდანაც წარსული მოვლენების ხელახლა მიღება შეიძლება, და ასეთ მოთხოვნებს უარყოფს.

ყოველი `data` ხაზი ერთი JSON ობიექტია. `category` არის `Pipeline`, `Data` ან `Other`, `event` კი სახეობას ასახელებს:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

ნაკლები მოვლენის მისაღებად დაამატეთ `filter`. ის იმავე ტექსტურ გრამატიკას იყენებს, რასაც [კოლექციების მოთხოვნები](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| ფილტრის ველი | მნიშვნელობები |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | ერთი ტრანზაქცია, ბლოკი, ზოლი ან მონაცემთა სივრცე |
| `block_height` | ბლოკის ნომერი |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | მტკიცებულების შემოწმების მოვლენები |

გამოიყენეთ `=` და `in [...]`, შეერთებული `and`-ითა და `or`-ით. `not` მხოლოდ `tx_status = ...`-თან ან `block_status = ...`-თან მუშაობს, `is null` კი — მხოლოდ `tx_block_height`-თან. ყველაფერი დანარჩენი შეცდომას `invalid_filter` იწვევს.

### 2. JavaScript მიმღების დამატება ფილტრით {#_2-add-a-filtered-javascript-consumer}

შემდეგი კოდი `stream-taira.mjs`-ის სახელით შეინახეთ. ის პირდაპირ Fetch-ს იყენებს, ამიტომ დამოკიდებულებები არ აქვს. ფილტრი დამტკიცებული ტრანზაქციების მოვლენებს ირჩევს, პარსერი კი SSE კადრებს ხელახლა გადაცემის კურსორის გარეშე ამუშავებს.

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

დატოვეთ ის გაშვებული, სანამ Taira-ზე ერთი ტრანზაქცია მაინც `Approved`-ს მიაღწევს:

```bash
node ./stream-taira.mjs
```

SSE-ის კავშირის შემანარჩუნებელი კომენტარები უმოქმედო კავშირებს ინარჩუნებს, მაგრამ რეესტრში თანმიმდევრობას არ ადგენს. როცა თანმიმდევრობა ან სისრულე მნიშვნელოვანია, ბლოკების სიმაღლეები, ტრანზაქციების ჰეშები და რეესტრის მოთხოვნები გამოიყენეთ.

ექსპლორერის მოთხოვნა ბოლო 25 ჩანაწერზე მხოლოდ საჯარო დიაგნოსტიკაა. საწარმოო მომხმარებელმა პროგრამამ `reconcile()` უნდა შეცვალოს ან გააფართოოს მოთხოვნებით თავისი აპლიკაციის მუდმივი რესურსებისთვის და აღდგენის ისეთი ზღვრით, რომელიც მის საკონტროლო წერტილს ეყოფა. მხოლოდ შეზღუდული სნეპშოტი ვერ დაამტკიცებს, რომ მოვლენები არ გამორჩენილა.

### 3. კლიენტის ბიბლიოთეკის ან CLI-ს გამოყენება {#_3-use-a-client-library-or-the-cli}

JavaScript SDK კადრებს თქვენ ნაცვლად აანალიზებს. `stream_error`-ისა და ხელახლა დაკავშირების დამუშავება კვლავ თქვენს კოდს ევალება:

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

CLI იმავე მოვლენებს კლიენტის ნებისმიერი კონფიგურაციით ადევნებს თვალს:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

ის ყოველ მოვლენას Base64 ტექსტად ბეჭდავს, რომელიც Norito კოდირებას შეიცავს, ამიტომ მოსახერხებელია ინსტრუმენტებისთვის, რომლებიც Norito-ს დეკოდირებს. თუ მოვლენების JSON-ის სახით წაკითხვა გსურთ, SSE მარშრუტი გამოიყენეთ.

## შემოწმება {#verify}

ერთ ტერმინალში JavaScript მომხმარებელი პროგრამა გაუშვით. მეორეში ტრანზაქციების საჯარო სნეპშოტი წაიკითხეთ:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

ყოველი ტრანზაქციის მოვლენისთვის, რომელიც გაინტერესებთ, მისი ჰეში სნეპშოტში იპოვეთ ან პირდაპირ მოითხოვეთ. შეზღუდულ გვერდზე უფრო ძველი ტრანზაქციები შეიძლება არ იყოს. შემდეგ მომხმარებელი პროგრამა გააჩერეთ და ხელახლა გაუშვით: ის მოვლენის ID-ის მითითების გარეშე უნდა დაუკავშირდეს და ახალი ნაკადის გახსნის შემდეგ ახალი დიაგნოსტიკა დაბეჭდოს.

## პრობლემების აღმოფხვრა {#troubleshooting}

- კავშირი, რომელზეც შემანარჩუნებელი კომენტარები მოდის, მონაცემთა მოვლენები კი არა, გამართულია; შესაძლოა, კონვეიერის არჩეულ სტატუსზე უბრალოდ აქტივობა არ არის.
- `400` შეცდომით `invalid_filter` ნიშნავს, რომ ფილტრი ასახელებს ველს, მნიშვნელობას ან ოპერატორს, რომელსაც მოვლენების ნაკადები მხარს არ უჭერს.
- `400` შეცდომით `stream_resume_unsupported` ნიშნავს, რომ კლიენტმა `Last-Event-ID` გამოგზავნა. ბრაუზერის კლასი `EventSource` ამას მხოლოდ მაშინ აკეთებს, როცა სერვერი მოვლენების ID-ებს აგზავნის, Torii კი მათ არ აგზავნის.
- `stream_error` მოვლენა მიუთითებს, რომ სერვერმა აღმოაჩინა ჩამორჩენა ან ნაკადის სხვა დამასრულებელი მდგომარეობა. Torii ამ მოვლენას ერთხელ აგზავნის და ნაკადს ხურავს; გახსენით შემცვლელი ნაკადი, შემდეგ კი შეაჯერეთ მდგომარეობა.
- პროქსიმ შეიძლება SSE მაშინაც დააგროვოს ბუფერში, როცა Torii ამას არ აკეთებს. პროქსიში გამორთეთ პასუხების ბუფერიზაცია და შეკუმშვა, დიაგნოსტიკისას კი `curl -N` შეინარჩუნეთ.
- გაწყვეტისას გაჩენილი შუალედი არასოდეს შეავსოთ ვარაუდით, რომ შემდეგი მოვლენა წინას უშუალოდ მოსდევს. ენდპოინტს ხელახლა გადაცემის კურსორი არ აქვს; ამის ნაცვლად რეესტრის მიმდინარე მდგომარეობა მოითხოვეთ.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [JavaScript-ის ნაკადების მაგალითი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [SSE-ის ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Torii-ის ფილტრის ტექსტური გრამატიკა დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [ნაკადური გადაცემის სპეციფიკაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [მოვლენების მარშრუტიზაცია Torii-ში დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [მოვლენები](/ka/blockchain/events.md)
- [Torii-ს ენდპოინტები](/ka/reference/torii-endpoints.md)
- [რეესტრის მდგომარეობის მოთხოვნა](./query-ledger-state.md)
