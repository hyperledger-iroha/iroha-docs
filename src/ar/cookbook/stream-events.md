---
translation_locale: ar
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# بث الأحداث {#stream-events}

## النتيجة {#outcome}

استهلك أحداث خط المعالجة المباشرة في Taira عبر الأحداث المرسلة من الخادم (SSE)، وأعد الاتصال بفترات تراجع محدودة، وحدّث الحالة الدائمة بعد فتح البث البديل. وتخبر أحداث خط المعالجة بما يحدث للمعاملات والكتل. ولأن نقطة النهاية ليس لها مؤشر لإعادة القراءة، تعامل مع الأحداث بوصفها إشعارات لا سجلًا كاملًا.

## المتطلبات المسبقة {#prerequisites}

- `curl` لإجراء فحص سريع عام.
- Node.js 24 لمستهلك JavaScript.
- لا يلزم موقّع. `https://taira.sora.org/v1/events/sse` بث عام للقراءة فقط؛ ولا تنفّذ هذه الوصفة أي عمليات كتابة على Minamoto أو Taira. ويرى المشترك المجهول الهوية الأحداث من مساحات البيانات العامة.

لمتابعة شبكة محلية بدلًا من ذلك، استخدم `http://127.0.0.1:8080`.

## الخطوات {#steps}

### 1. التأكد من استجابة SSE {#_1-confirm-the-sse-response}

اطلب تدفق الأحداث مع بديل JSON: يبث Torii بصيغة `text/event-stream` ويُبلغ عن الطلب المرفوض، مثل مرشح غير صالح، كخطأ JSON. عطّل التخزين المؤقت في curl. ينتهي الأمر بعد 20 ثانية. يرسل Torii تعليق نبض القلب بعد 15 ثانية من الخمول، لذا فإن استقبال تعليقات نبض القلب فقط خلال فترة هادئة يعتبر صحيحًا.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

لا ترسل `Last-Event-ID`. فنقطة نهاية SSE في Torii بث مباشر موزّع على المشتركين، لا سجل لإعادة القراءة، وهي ترفض طلبات إعادة القراءة.

كل سطر `data` كائن JSON واحد. وقيمة `category` هي `Pipeline` أو `Data` أو `Other`، ويسمّي `event` النوع:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

أضف `filter` لتتلقى عددًا أقل. وهو يستخدم القواعد النحوية النصية نفسها المستخدمة في [استعلامات المجموعات](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| حقل التصفية | القيم |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`، `tx_block_height`، `tx_lane_id`، `tx_dataspace_id` | معاملة واحدة أو كتلة أو مسار أو مساحة بيانات |
| `block_height` | رقم كتلة |
| `proof_backend`، `proof_call_hash`، `proof_envelope_hash` | أحداث التحقق من الإثباتات |

استخدم `=` و`in [...]`، واربط بينها باستخدام `and` و`or`. ولا يعمل `not` إلا مع `tx_status = ...` أو `block_status = ...`، ولا يعمل `is null` إلا مع `tx_block_height`. ويفشل أي شيء آخر بالخطأ `invalid_filter`.

### 2. إضافة مستهلك JavaScript مع تصفية {#_2-add-a-filtered-javascript-consumer}

احفظ ما يلي باسم `stream-taira.mjs`. وهو يستخدم Fetch مباشرة، لذا ليست له تبعيات. ويختار عامل التصفية أحداث المعاملات الموافَق عليها، ويستهلك المحلل إطارات SSE من دون مؤشر لإعادة القراءة.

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

شغّله إلى أن تصل معاملة واحدة على الأقل إلى `Approved` على Taira:

```bash
node ./stream-taira.mjs
```

تُبقي تعليقات نبضات SSE الاتصالات الخاملة مفتوحة، لكنها لا تحدد ترتيب دفتر الأستاذ. استخدم ارتفاعات الكتل وقيم تجزئة المعاملات واستعلامات دفتر الأستاذ عندما يهم الترتيب أو الاكتمال.

طلب أحدث 25 معاملة من المستكشف تشخيص عام فقط. ويجب أن يستبدل مستهلك الإنتاج `reconcile()` أو يوسّعها باستعلامات عن موارد تطبيقه الدائمة وبحد استعادة كبير بما يكفي لتغطية نقطة التحقق لديه. ولا تستطيع اللقطة المحدودة وحدها إثبات أنه لم تفُت أي أحداث.

### 3. استخدام مكتبة عميل أو CLI {#_3-use-a-client-library-or-the-cli}

تحلل حزمة JavaScript SDK الإطارات نيابةً عنك. وتظل شيفرتك مسؤولة عن معالجة `stream_error` وإعادة الاتصال:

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

تتابع CLI الأحداث نفسها بأي إعدادات عميل:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

تطبع كل حدث نصًا بترميز Base64 يحمل ترميز Norito، لذا تناسب الأدوات التي تفك ترميز Norito. استخدم مسار SSE عندما تريد قراءة الأحداث بصيغة JSON.

## التحقق {#verify}

شغّل مستهلك JavaScript في طرفية، واقرأ اللقطة العامة للمعاملات في طرفية أخرى:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

لكل حدث معاملة يهمك، اعثر على قيمة تجزئته في اللقطة أو استعلم عنه مباشرةً. فقد لا تتضمن الصفحة المحدودة المعاملات الأقدم. ثم أوقف المستهلك وأعد تشغيله: يجب أن يعيد الاتصال من دون تقديم معرّف حدث، وأن يطبع تشخيصًا جديدًا بعد فتح البث البديل.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- الاتصال الذي تصل عبره تعليقات النبضات من دون أحداث بيانات اتصال سليم؛ فقد لا يكون هناك نشاط في حالة خط المعالجة المختارة.
- يعني `400` مع `invalid_filter` أن عامل التصفية يذكر حقلًا أو قيمة أو عاملًا لا يدعمه بث الأحداث.
- يعني `400` مع `stream_resume_unsupported` أن العميل أرسل `Last-Event-ID`. ولا يفعل صنف المتصفح `EventSource` ذلك إلا عندما يرسل الخادم معرّفات للأحداث، وهو ما لا يفعله Torii.
- يشير حدث `stream_error` إلى أن الخادم اكتشف تأخراً أو حالة أخرى تُنهي التدفق. يقوم Torii بإرسال هذا الحدث مرة واحدة ويغلق التدفق؛ افتح تدفقًا بديلًا، ثم قم بالتسوية.
- قد يخزّن وكيل ما بث SSE مؤقتًا حتى إن لم يفعل Torii ذلك. عطّل التخزين المؤقت للاستجابات وضغطها في الوكيل، وأبقِ `curl -N` في التشخيص.
- لا تملأ أبدًا فجوة الانقطاع بافتراض أن الحدث التالي يتبع الحدث السابق. فليس لنقطة النهاية مؤشر لإعادة القراءة؛ استعلم بدلًا من ذلك عن الحالة الحالية لدفتر الأستاذ.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [وصفة البث بلغة JavaScript عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [اختبارات تكامل SSE عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [قواعد الصياغة النصية لمرشحات Torii في نسخة رمز المصدر المثبتة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [مواصفة البث عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [توجيه الأحداث في Torii عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [الأحداث](/ar/blockchain/events.md)
- [نقاط نهاية Torii](/ar/reference/torii-endpoints.md)
- [الاستعلام عن حالة دفتر الأستاذ](./query-ledger-state.md)
