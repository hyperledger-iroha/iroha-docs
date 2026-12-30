---
translation_locale: ur
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# ایونٹس اسٹریم کریں {#stream-events}

## نتیجہ {#outcome}

Taira کی پائپ لائن کے لائیو ایونٹس سرور سے بھیجے گئے ایونٹس (SSE) کے ذریعے حاصل کریں، ایک حد تک بڑھتے ہوئے وقفوں کے ساتھ دوبارہ جڑیں، اور نئی اسٹریم کھلنے کے بعد مستقل حالت تازہ کریں۔ پائپ لائن ایونٹس بتاتے ہیں کہ ٹرانزیکشنز اور بلاکس کے ساتھ کیا ہوتا ہے۔ چونکہ اس اینڈ پوائنٹ میں ری پلے کرسر نہیں، اس لیے ایونٹس کو مکمل تاریخچہ نہیں بلکہ اطلاعات سمجھیں۔

## پیشگی ضروریات {#prerequisites}

- عوامی ابتدائی جانچ کے لیے `curl`۔
- JavaScript کنزیومر کے لیے Node.js 24۔
- دستخط کنندہ درکار نہیں۔ `https://taira.sora.org/v1/events/sse` ایک عوامی، صرف پڑھنے والی اسٹریم ہے؛ یہ عملی مثال Minamoto یا Taira پر کچھ نہیں لکھتی۔ گمنام سبسکرائبر عوامی ڈیٹا اسپیسز کے ایونٹس دیکھتا ہے۔

اس کے بجائے مقامی نیٹ ورک کے ایونٹس دیکھنے کے لیے `http://127.0.0.1:8080` استعمال کریں۔

## مراحل {#steps}

### 1. SSE جواب کی تصدیق کریں {#_1-confirm-the-sse-response}

JSON فال بیک کے ساتھ ایونٹ اسٹریم کی درخواست کریں: Torii `text/event-stream` اسٹریم کرتا ہے اور مسترد شدہ درخواست، جیسے غلط فلٹر، کو JSON خرابی کے طور پر رپورٹ کرتا ہے۔ curl بفرنگ کو غیر فعال کریں۔ کمانڈ 20 سیکنڈ کے بعد ختم ہوجاتی ہے۔ Torii غیر فعالیت کے 15 سیکنڈ بعد دل کی دھڑکن کا تبصرہ بھیجتا ہے، اس لیے خاموش مدت کے دوران صرف دل کی دھڑکن کے تبصرے موصول ہونا درست ہے۔

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` نہ بھیجیں۔ Torii کا SSE اینڈ پوائنٹ ایک لائیو اسٹریم ہے جو سب سبسکرائبرز کو ایک ساتھ بھیجی جاتی ہے، ری پلے لاگ نہیں، اور وہ پچھلے ایونٹس دوبارہ بھیجنے کی درخواستیں رد کر دیتا ہے۔

ہر `data` سطر ایک JSON آبجیکٹ ہے۔ `category` کی قدر `Pipeline`، `Data` یا `Other` ہوتی ہے، اور `event` قسم کا نام بتاتا ہے:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

کم ایونٹس وصول کرنے کے لیے `filter` شامل کریں۔ اس کی متنی گرامر وہی ہے جو [مجموعوں کی کوئریز](./query-ledger-state.md) کی ہے:

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| فلٹر فیلڈ | قدریں |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | ایک ٹرانزیکشن، بلاک، لین یا ڈیٹا اسپیس |
| `block_height` | بلاک نمبر |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | ثبوتوں کی تصدیق کے ایونٹس |

`=` اور `in [...]` استعمال کریں، جنہیں `and` اور `or` سے ملایا جا سکتا ہے۔ `not` صرف `tx_status = ...` یا `block_status = ...` کے ساتھ کام کرتا ہے، اور `is null` صرف `tx_block_height` کے ساتھ۔ اس کے علاوہ ہر چیز `invalid_filter` کے ساتھ ناکام ہو جاتی ہے۔

### 2. فلٹر والا JavaScript کنزیومر شامل کریں {#_2-add-a-filtered-javascript-consumer}

نیچے دیا گیا کوڈ `stream-taira.mjs` کے نام سے محفوظ کریں۔ یہ Fetch براہِ راست استعمال کرتا ہے، اس لیے اس کی کوئی ڈیپنڈنسی نہیں۔ فلٹر منظور شدہ ٹرانزیکشنز کے ایونٹس منتخب کرتا ہے، اور پارسر ری پلے کرسر کے بغیر SSE فریمز پڑھتا ہے۔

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

اسے اس وقت تک چلائیں جب تک Taira پر کم از کم ایک ٹرانزیکشن `Approved` تک نہ پہنچ جائے:

```bash
node ./stream-taira.mjs
```

SSE کے ہارٹ بیٹ کمنٹس غیر فعال کنکشنز کو زندہ رکھتے ہیں مگر لیجر کی ترتیب ثابت نہیں کرتے۔ جب ترتیب یا مکمل ہونا اہم ہو تو بلاک کی اونچائیاں، ٹرانزیکشن ہیشز اور لیجر کی کوئریز استعمال کریں۔

ایکسپلورر سے تازہ ترین 25 ٹرانزیکشنز کی درخواست صرف ایک عوامی تشخیص ہے۔ پروڈکشن کنزیومر کو `reconcile()` کی جگہ یا اس کے ساتھ اپنی ایپلیکیشن کے پائیدار وسائل کی کوئریز، اور اپنے چیک پوائنٹ کے لیے کافی بڑی بازیابی کی حد شامل کرنی چاہیے۔ محدود اسنیپ شاٹ اکیلا ثابت نہیں کر سکتا کہ کوئی ایونٹ نہیں چھوٹا۔

### 3. کلائنٹ لائبریری یا CLI استعمال کریں {#_3-use-a-client-library-or-the-cli}

JavaScript SDK فریمز کو آپ کے لیے پارس کرتا ہے۔ `stream_error` اور دوبارہ جڑنے کو پھر بھی آپ کا کوڈ سنبھالتا ہے:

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

CLI کسی بھی کلائنٹ کنفیگریشن کے ساتھ یہی ایونٹس دکھاتا ہے:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

یہ ہر ایونٹ کو Base64 متن کی شکل میں دکھاتا ہے جس میں Norito انکوڈنگ ہوتی ہے، اس لیے یہ ان ٹولز کے لیے موزوں ہے جو Norito ڈیکوڈ کرتے ہیں۔ جب آپ ایونٹس JSON میں پڑھنا چاہیں تو SSE روٹ استعمال کریں۔

## تصدیق کریں {#verify}

ایک ٹرمینل میں JavaScript کنزیومر چلائیں۔ دوسرے میں ٹرانزیکشنز کا عوامی اسنیپ شاٹ پڑھیں:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

جس ٹرانزیکشن ایونٹ سے آپ کو سروکار ہو، اس کا ہیش اسنیپ شاٹ میں تلاش کریں یا اس کی براہِ راست کوئری کریں۔ محدود صفحے میں پرانی ٹرانزیکشنز رہ سکتی ہیں۔ پھر کنزیومر کو بند کر کے دوبارہ شروع کریں: اسے ایونٹ آئی ڈی دیے بغیر دوبارہ جڑنا چاہیے اور متبادل اسٹریم کھلنے کے بعد نئی تشخیص دکھانی چاہیے۔

## مسائل کا حل {#troubleshooting}

- ہارٹ بیٹ کمنٹس والا مگر ڈیٹا ایونٹس کے بغیر کنکشن درست حالت میں ہے؛ ممکن ہے کہ پائپ لائن کے منتخب کردہ اسٹیٹس کے ایونٹس ابھی نہ آ رہے ہوں۔
- `invalid_filter` کے ساتھ `400` کا مطلب ہے کہ فلٹر میں ایسا فیلڈ، قدر یا آپریٹر ہے جسے ایونٹ اسٹریمز سپورٹ نہیں کرتیں۔
- `stream_resume_unsupported` کے ساتھ `400` کا مطلب ہے کہ کلائنٹ نے `Last-Event-ID` بھیجا۔ براؤزر کی `EventSource` کلاس یہ صرف اس وقت کرتی ہے جب سرور ایونٹ آئی ڈیز بھیجے، جو Torii نہیں بھیجتا۔
- `stream_error` واقعہ اس بات کی نشاندہی کرتا ہے کہ سرور نے تاخیر یا کسی اور اختتامی اسٹریم حالت کا پتہ لگایا۔ Torii اس واقعے کو ایک بار بھیجتا ہے اور سٹریم بند کر دیتا ہے؛ ایک متبادل سٹریم کھولیں، پھر مطابقت پذیر کریں۔
- پراکسی SSE کو بفر کر سکتی ہے چاہے Torii ایسا نہ کرے۔ پراکسی میں جواب کی بفرنگ اور کمپریشن بند کریں، اور تشخیص میں `curl -N` استعمال کرتے رہیں۔
- کنکشن ٹوٹنے کے وقفے کو یہ فرض کر کے کبھی پُر نہ کریں کہ اگلا ایونٹ پچھلے کے فوراً بعد آیا ہے۔ اینڈ پوائنٹ میں ری پلے کرسر نہیں ہے؛ اس کے بجائے لیجر کی موجودہ حالت کی کوئری کریں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر JavaScript اسٹریمنگ کی عملی مثال](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [پن شدہ کمٹ پر SSE کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [مقررہ commit پر Torii فلٹر کی متنی گرامر](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [پن شدہ کمٹ پر اسٹریمنگ کی تصریح](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [پن شدہ کمٹ پر Torii میں ایونٹ روٹنگ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [ایونٹس](/ur/blockchain/events.md)
- [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md)
- [لیجر کی حالت کی کوئری کریں](./query-ledger-state.md)
