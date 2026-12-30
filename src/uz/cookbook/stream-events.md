---
translation_locale: uz
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Hodisalar oqimini o‘qish {#stream-events}

## Natija {#outcome}

Taira konveyerining jonli hodisalarini server yuboradigan hodisalar (SSE) orqali oling, kutish vaqti cheklangan oraliqlar bilan qayta ulaning va yangi oqim ochilgandan keyin doimiy holatni yangilang. Konveyer hodisalari tranzaksiyalar va bloklarda nima yuz berayotganini bildiradi. So‘nggi nuqtada qayta o‘qish kursori yo‘q, shuning uchun hodisalarga to‘liq tarix emas, balki bildirishnoma sifatida qarang.

## Dastlabki talablar {#prerequisites}

- Ommaviy tarmoqdagi tezkor sinov uchun `curl`.
- JavaScript iste’molchisi uchun Node.js 24.
- Imzolovchi kerak emas. `https://taira.sora.org/v1/events/sse` — ommaviy, faqat o‘qish uchun oqim; bu amaliy misol Minamoto yoki Taira tarmog‘iga hech narsa yozmaydi. Anonim obunachi ommaviy ma’lumotlar makonlaridagi hodisalarni ko‘radi.

Mahalliy tarmoqni kuzatish uchun o‘rniga `http://127.0.0.1:8080` dan foydalaning.

## Qadamlar {#steps}

### 1. SSE javobini tekshirish {#_1-confirm-the-sse-response}

Voqealar oqimini JSON zaxira varianti bilan so‘rang: Torii `text/event-stream` oqimini uzatadi, rad etilgan so‘rovni, masalan, yaroqsiz filtrni esa JSON xatosi sifatida bildiradi. curl buferlashini o‘chirib qo‘ying. Buyruq 20 soniyadan so‘ng tugaydi. Torii 15 soniya faoliyatsizlikdan keyin yurak urishi izohini yuboradi, shuning uchun jim davrda faqat yurak urishi izohlarini qabul qilish to‘g‘ri hisoblanadi.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` yubormang. Torii xizmatining SSE so‘nggi nuqtasi — qayta o‘qish jurnali emas, balki obunachilarga jonli tarqatiladigan oqim; u qayta o‘qish so‘rovlarini rad etadi.

Har bir `data` satri — bitta JSON obyekti. `category` qiymati `Pipeline`, `Data` yoki `Other` bo‘ladi, `event` esa turini bildiradi:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Kamroq ma’lumot olish uchun `filter` qo‘shing. U [to‘plam so‘rovlari](./query-ledger-state.md) bilan bir xil matn grammatikasidan foydalanadi:

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Filtr maydoni | Qiymatlari |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Bitta tranzaksiya, blok, yo‘lak yoki ma’lumotlar makoni |
| `block_height` | Blok raqami |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Isbotni tekshirish hodisalari |

`=` va `in [...]` dan foydalaning, ularni `and` va `or` bilan birlashtiring. `not` faqat `tx_status = ...` yoki `block_status = ...` bilan, `is null` esa faqat `tx_block_height` bilan ishlaydi. Boshqa har qanday ifoda `invalid_filter` xatosini beradi.

### 2. Filtrlangan JavaScript iste’molchisini qo‘shish {#_2-add-a-filtered-javascript-consumer}

Quyidagini `stream-taira.mjs` nomida saqlang. U bevosita Fetch interfeysidan foydalanadi, shuning uchun bog‘liqliklari yo‘q. Filtr tasdiqlangan tranzaksiya hodisalarini tanlaydi, tahlilchi esa SSE kadrlarini qayta o‘qish kursorisiz o‘qiydi.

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

Uni Taira tarmog‘ida kamida bitta tranzaksiya `Approved` holatiga yetguncha ishlating:

```bash
node ./stream-taira.mjs
```

SSE faollik izohlari bo‘sh turgan ulanishlarni ochiq saqlaydi, lekin reyestrdagi tartibni belgilamaydi. Tartib yoki to‘liqlik muhim bo‘lsa, blok balandliklari, tranzaksiya xeshlari va reyestr so‘rovlaridan foydalaning.

Eksplorerdan oxirgi 25 ta yozuvni so‘rash faqat ommaviy diagnostika uchun. Ishlab chiqarish iste’molchisi `reconcile()` ni o‘z ilovasining doimiy resurslariga so‘rovlar va nazorat nuqtasi uchun yetarlicha katta tiklash chegarasi bilan almashtirishi yoki kengaytirishi shart. Cheklangan holat nusxasining o‘zi hech bir hodisa o‘tkazib yuborilmaganini isbotlay olmaydi.

### 3. Mijoz kutubxonasi yoki CLI vositasidan foydalanish {#_3-use-a-client-library-or-the-cli}

JavaScript SDK kadrlarni siz uchun tahlil qiladi. `stream_error` va qayta ulanishni baribir kodingiz qayta ishlaydi:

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

CLI xuddi shu hodisalarni istalgan mijoz konfiguratsiyasi bilan kuzatadi:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

U har bir hodisani Norito kodlanishini o‘z ichiga olgan Base64 matni sifatida chiqaradi, shuning uchun Norito ma’lumotlarini dekodlaydigan vositalarga mos keladi. Hodisalarni JSON ko‘rinishida o‘qimoqchi bo‘lsangiz, SSE marshrutidan foydalaning.

## Tekshirish {#verify}

Bitta terminalda JavaScript iste’molchisini ishga tushiring. Boshqasida ommaviy tranzaksiyalar holat nusxasini o‘qing:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Sizga kerakli har bir tranzaksiya hodisasi uchun uning xeshini holat nusxasidan toping yoki uni bevosita so‘rang. Cheklangan sahifaga eskiroq tranzaksiyalar kirmay qolishi mumkin. Keyin iste’molchini to‘xtatib, qayta ishga tushiring: u hodisa identifikatorini yubormasdan qayta ulanishi va yangi oqim ochilgandan keyin yangi diagnostika natijasini chiqarishi shart.

## Muammolarni bartaraf etish {#troubleshooting}

- Faollik izohlari kelib, ma’lumot hodisalari kelmayotgan ulanish sog‘lom; tanlangan konveyer holatida shunchaki sokinlik bo‘lishi mumkin.
- `invalid_filter` bilan kelgan `400` filtrda hodisa oqimlari qo‘llab-quvvatlamaydigan maydon, qiymat yoki operator ko‘rsatilganini bildiradi.
- `stream_resume_unsupported` bilan kelgan `400` mijoz `Last-Event-ID` yuborganini bildiradi. Brauzerdagi `EventSource` sinfi buni faqat server hodisa identifikatorlarini yuborganda qiladi, Torii esa ularni yubormaydi.
- `stream_error` voqeasi server kechikishni yoki oqimni yakunlovchi boshqa holatni aniqlaganini bildiradi. Torii bu voqeani bir marta yuboradi va oqimni yopadi; o‘rniga yangi oqim oching, so‘ng muvofiqlashtiring.
- Torii SSE ma’lumotlarini buferlamasa ham, proksi buni qilishi mumkin. Proksida javobni buferlash va siqishni o‘chiring, diagnostikada esa `curl -N` ni saqlab qoling.
- Uzilishdagi bo‘shliqni keyingi hodisa oldingisidan bevosita keyin keladi, degan taxmin bilan hech qachon to‘ldirmang. So‘nggi nuqtada qayta o‘qish kursori yo‘q; o‘rniga reyestrning joriy holatini so‘rang.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi JavaScript oqim bo‘yicha amaliy misoli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Qat’iy belgilangan kommitdagi SSE integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Mahkamlangan commitdagi Torii filtr matni grammatikasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Qat’iy belgilangan kommitdagi oqim uzatish spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Qat’iy belgilangan kommitdagi Torii hodisalarini marshrutlash](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Hodisalar](/uz/blockchain/events.md)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Reyestr holatini so‘rash](./query-ledger-state.md)
