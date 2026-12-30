---
translation_locale: my
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-6+claude-opus-5-5
---

# ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

## ရရှိမည့်ရလဒ် {#outcome}

ဆာဗာမှ ပေးပို့သည့် ဖြစ်ရပ်များ (SSE) မှတစ်ဆင့် Taira ၏ အဆင့်ဆင့် လုပ်ဆောင်သည့် လုပ်ငန်းစဉ်မှ လက်ရှိဖြစ်ရပ်များကို လက်ခံရယူပါ။ ချိတ်ဆက်မှု ပြတ်သွားလျှင် သတ်မှတ်ကန့်သတ်ချက်အထိ စောင့်ချိန်တိုး၍ ပြန်ချိတ်ပါ။ အစားထိုးဒေတာစီးကြောင်း ဖွင့်ပြီးနောက် ရေရှည်သိမ်းထားသည့် အခြေအနေကို ပြန်ဖတ်၍ မွမ်းမံပါ။ လုပ်ငန်းစဉ်၏ ဖြစ်ရပ်များက ထရန်ဇက်ရှင်များနှင့် ဘလောက်များတွင် ဖြစ်ပျက်သမျှကို ဖော်ပြသည်။ ဆက်သွယ်ရာလိပ်စာ၌ ယခင်ဖြစ်ရပ်များကို ပြန်ရယူရန် နေရာညွှန်တန်ဖိုး မရှိသဖြင့် ဖြစ်ရပ်များကို မှတ်တမ်းအပြည့်အစုံအဖြစ် မယူဆဘဲ အသိပေးချက်များအဖြစ် သုံးပါ။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- အများသုံးကွန်ရက်တွင် အခြေခံလုပ်ဆောင်ချက်များ စမ်းသပ်ရန် `curl`။
- JavaScript ဖြင့် ဖြစ်ရပ်လက်ခံသည့် ပရိုဂရမ်အတွက် Node.js 24။
- လက်မှတ်ထိုးသူ မလိုပါ။ `https://taira.sora.org/v1/events/sse` သည် အများသုံး ဖတ်ရန်သီးသန့် ဒေတာစီးကြောင်းဖြစ်သည်။ ဤလက်တွေ့နမူနာက Minamoto သို့မဟုတ် Taira တွင် ဒေတာမရေးသွင်းပါ။ အမည်မဖော်ဘဲ လက်ခံရယူရန် စာရင်းသွင်းသူသည် အများသုံးဒေတာနေရာများမှ ဖြစ်ရပ်များကို မြင်ရသည်။

စက်တွင်းကွန်ရက်ကို ပြောင်း၍ စောင့်ကြည့်လိုလျှင် `http://127.0.0.1:8080` ကို သုံးပါ။

## အဆင့်များ {#steps}

### 1. SSE တုံ့ပြန်ချက်ကို စစ်ဆေးအတည်ပြုခြင်း {#_1-confirm-the-sse-response}

JSON fallback ပါဝင်သော event stream ကို တောင်းဆိုပါ- Torii သည် `text/event-stream` ကို stream လုပ်ပေးပြီး မမှန်ကန်သော filter ကဲ့သို့ ငြင်းပယ်ခံရသော request ကို JSON error အဖြစ် အစီရင်ခံသည်။ curl buffering ကို ပိတ်ပါ။ command သည် 20 စက္ကန့်အကြာတွင် ပြီးဆုံးသည်။ Torii သည် idle အခြေအနေ 15 စက္ကန့်ကြာပြီးနောက် heartbeat comment တစ်ခု ပေးပို့သောကြောင့် ငြိမ်သက်နေသော ကာလအတွင်း heartbeat comment များကိုသာ လက်ခံရရှိခြင်းသည် မှန်ကန်သည်။

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` မပို့ပါနှင့်။ Torii ၏ SSE ဆက်သွယ်ရာလိပ်စာသည် လက်ရှိဖြစ်ရပ်များကို လက်ခံသူများစွာထံ ဖြန့်ပို့သည့် ဒေတာစီးကြောင်းဖြစ်သည်။ ယခင်ဖြစ်ရပ်များကို ပြန်ပို့ရန် သိမ်းထားသည့် မှတ်တမ်းမဟုတ်သဖြင့် ပြန်ပို့ရန် တောင်းဆိုချက်များကို ငြင်းပယ်သည်။

`data` စာကြောင်းတစ်ကြောင်းစီသည် JSON အော့ဘ်ဂျက်တစ်ခု ဖြစ်သည်။ `category` သည် `Pipeline`၊ `Data` သို့မဟုတ် `Other` ဖြစ်ပြီး `event` က ဖြစ်ရပ်အမျိုးအစားကို ဖော်ပြသည်။

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

ရယူမည့် ဖြစ်ရပ်အရေအတွက် လျှော့ရန် `filter` ထည့်ပါ။ [ဒေတာစုများမှ ဒေတာဖတ်ရန် တောင်းဆိုချက်များ](./query-ledger-state.md) နှင့် ရေးထုံးတူသည်။

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| စစ်ထုတ်ကိန်း အကွက် | တန်ဖိုးများ |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`၊ `tx_block_height`၊ `tx_lane_id`၊ `tx_dataspace_id` | ထရန်ဇက်ရှင်၊ ဘလောက်၊ လုပ်ဆောင်မှုလမ်းကြောင်း သို့မဟုတ် ဒေတာနေရာ တစ်ခု |
| `block_height` | ဘလောက်နံပါတ်တစ်ခု |
| `proof_backend`၊ `proof_call_hash`၊ `proof_envelope_hash` | သက်သေစစ်ဆေးအတည်ပြုမှု ဖြစ်ရပ်များ |

`=` နှင့် `in [...]` ကို `and`၊ `or` တို့ဖြင့် ဆက်၍ သုံးပါ။ `not` ကို `tx_status = ...` သို့မဟုတ် `block_status = ...` နှင့်သာ သုံးနိုင်ပြီး `is null` ကို `tx_block_height` နှင့်သာ သုံးနိုင်သည်။ အခြားအရာတစ်ခုခု သုံးလျှင် `invalid_filter` အမှားဖြင့် မအောင်မြင်ပါ။

### 2. စစ်ထုတ်ကိန်းပါသော JavaScript လက်ခံပရိုဂရမ် ထည့်ခြင်း {#_2-add-a-filtered-javascript-consumer}

အောက်ပါကုဒ်ကို `stream-taira.mjs` အဖြစ် သိမ်းပါ။ Fetch ကို တိုက်ရိုက်သုံးသဖြင့် အခြားပက်ကေ့ချ်များအပေါ် မမှီခိုပါ။ စစ်ထုတ်ကိန်းက အတည်ပြုထားသည့် ထရန်ဇက်ရှင်ဖြစ်ရပ်များကို ရွေးပြီး ဖတ်ခွဲသည့်ပရိုဂရမ်က ယခင်ဖြစ်ရပ်များကို ပြန်ရယူရန် နေရာညွှန်တန်ဖိုး မသုံးဘဲ SSE ဖရိမ်များကို လက်ခံဖတ်သည်။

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

Taira တွင် အနည်းဆုံး ထရန်ဇက်ရှင်တစ်ခု `Approved` အခြေအနေသို့ ရောက်သည်အထိ ၎င်းကို လည်ပတ်စေပါ:

```bash
node ./stream-taira.mjs
```

SSE တွင် ချိတ်ဆက်မှု ရှိနေသေးကြောင်း အခါအားလျော်စွာ ပို့သည့် မှတ်ချက်များက ဒေတာအဝင်အထွက်မရှိချိန်၌ ချိတ်ဆက်မှု မပြတ်စေရန် ထိန်းပေးသည်။ လယ်ဂျာပေါ်ရှိ အစဉ်ကိုမူ ထိုမှတ်ချက်များဖြင့် မသတ်မှတ်နိုင်ပါ။ အစဉ်မှန်ရန် သို့မဟုတ် အချက်အလက်ပြည့်စုံရန် အရေးကြီးလျှင် ဘလောက်အမြင့်များ၊ ထရန်ဇက်ရှင်ဟက်ရှ်များနှင့် လယ်ဂျာမှ ဒေတာဖတ်ရန် တောင်းဆိုချက်များကို သုံးပါ။

ရှာဖွေကြည့်ရှုသည့် ကိရိယာမှ နောက်ဆုံး 25 ခုကို တောင်းယူခြင်းသည် အများသုံးဒေတာဖြင့် ပြဿနာရှာဖွေရန်သာ ဖြစ်သည်။ လက်တွေ့သုံး ဖြစ်ရပ်လက်ခံပရိုဂရမ်တွင် အက်ပ်က အမြဲသိမ်းထားသည့် အရင်းအမြစ်များမှ ဒေတာဖတ်ရန် တောင်းဆိုချက်များဖြင့် `reconcile()` ကို အစားထိုးရမည် သို့မဟုတ် တိုးချဲ့ရမည်။ ပြန်လည်ရယူနိုင်သည့် အတိုင်းအတာကိုလည်း ပြန်စနိုင်ရန် မှတ်သားထားသည့်နေရာအထိ လွှမ်းခြုံနိုင်အောင် သတ်မှတ်ရမည်။ အကန့်အသတ်ဖြင့် ရယူထားသည့် အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူ တစ်ခုတည်းဖြင့် မည်သည့်ဖြစ်ရပ်မျှ မလွတ်ခဲ့ကြောင်း သက်သေမပြနိုင်ပါ။

### 3. ကလိုင်းယင့်လိုက်ဘရီ သို့မဟုတ် CLI ကို သုံးခြင်း {#_3-use-a-client-library-or-the-cli}

JavaScript SDK က ဖရိမ်များကို ဖတ်ခွဲပေးသည်။ `stream_error` နှင့် ပြန်လည်ချိတ်ဆက်ခြင်းကို သင့်ကုဒ်က ကိုင်တွယ်ရဆဲဖြစ်သည်။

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

CLI ဖြင့် မည်သည့်ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်ကိုမဆို သုံး၍ အလားတူ ဖြစ်ရပ်များကို စောင့်ကြည့်နိုင်သည်။

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

ဖြစ်ရပ်တစ်ခုစီကို Norito ဖြင့် ကုဒ်သွင်းထားသည့် ဒေတာပါသော Base64 စာသားအဖြစ် ရေးထုတ်သဖြင့် Norito ကုဒ်ဖြည်သည့် ကိရိယာများနှင့် သင့်တော်သည်။ ဖြစ်ရပ်များကို JSON အဖြစ် ဖတ်လိုလျှင် SSE လမ်းကြောင်းကို သုံးပါ။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

တာမီနယ်တစ်ခုတွင် JavaScript ဖြစ်ရပ်လက်ခံပရိုဂရမ်ကို လည်ပတ်စေပါ။ အခြားတာမီနယ်တစ်ခုတွင် အများကြည့်နိုင်သည့် ထရန်ဇက်ရှင်များ၏ အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူကို ဖတ်ပါ:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

သင်စောင့်ကြည့်သည့် ထရန်ဇက်ရှင်ဖြစ်ရပ်တစ်ခုစီ၏ ဟက်ရှ်ကို အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူထဲတွင် ရှာပါ သို့မဟုတ် ထိုဟက်ရှ်ဖြင့် ဒေတာဖတ်ရန် တိုက်ရိုက်တောင်းဆိုပါ။ စာမျက်နှာတွင် ဖော်ပြနိုင်သည့် အရေအတွက် ကန့်သတ်ထားသဖြင့် အစောပိုင်း ထရန်ဇက်ရှင်များ မပါဘဲ နေနိုင်သည်။ ထို့နောက် ဖြစ်ရပ်လက်ခံပရိုဂရမ်ကို ရပ်ပြီး ပြန်စပါ။ ပရိုဂရမ်သည် ဖြစ်ရပ် ID မပေးဘဲ ပြန်လည်ချိတ်ဆက်ရမည်။ ဒေတာစီးကြောင်းအသစ် ဖွင့်ပြီးနောက် ပြဿနာရှာဖွေရေး အချက်အလက်အသစ်ကို ရေးထုတ်ရမည်။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- ဒေတာဖြစ်ရပ်များ မရသော်လည်း ချိတ်ဆက်မှု ရှိနေသေးကြောင်း မှတ်ချက်များ ရနေလျှင် ချိတ်ဆက်မှု ပုံမှန်ဖြစ်သည်။ အဆင့်ဆင့် လုပ်ဆောင်သည့် လုပ်ငန်းစဉ်တွင် သင်ရွေးထားသော အခြေအနေအတွက် ဖြစ်ရပ်အသစ် မရှိသေးခြင်းသာ ဖြစ်နိုင်သည်။
- `400` နှင့်အတူ `invalid_filter` ရလျှင် စစ်ထုတ်ကိန်းတွင် ဖြစ်ရပ်ဒေတာစီးကြောင်းများက မပံ့ပိုးသည့် အကွက်၊ တန်ဖိုး သို့မဟုတ် လုပ်ဆောင်သင်္ကေတ ပါနေသည်။
- `400` နှင့်အတူ `stream_resume_unsupported` ရလျှင် ကလိုင်းယင့်က `Last-Event-ID` ပို့ခဲ့သည်။ ဘရောက်ဇာ၏ `EventSource` ကလတ်စ်သည် ဆာဗာက ဖြစ်ရပ် ID များ ပို့မှသာ ထိုသို့ လုပ်ဆောင်သည်။ Torii က ၎င်းတို့ကို မပို့ပါ။
- `stream_error` ဖြစ်ရပ်သည် server က နောက်ကျမှု (lag) သို့မဟုတ် အခြား terminal stream အခြေအနေတစ်ခုကို တွေ့ရှိကြောင်း ညွှန်ပြသည်။ Torii သည် ထိုဖြစ်ရပ်ကို တစ်ကြိမ် ပေးပို့ပြီး stream ကို ပိတ်သည်။ အစားထိုး stream တစ်ခုကို ဖွင့်ပြီးနောက် ပြန်လည်ညှိနှိုင်းပါ။
- Torii က SSE ကို ကြားခံမှတ်ဉာဏ်တွင် ခေတ္တစုထားခြင်း မရှိသော်လည်း ပရောက်စီက ထိုသို့ စုထားနိုင်သည်။ ပရောက်စီတွင် တုံ့ပြန်ချက်များကို ခေတ္တစုထားခြင်းနှင့် ချုံ့ခြင်းကို ပိတ်ပါ။ ပြဿနာရှာဖွေရာတွင် `curl -N` ကို ဆက်သုံးပါ။
- ချိတ်ဆက်မှု ပြတ်တောက်စဉ် လွတ်သွားသည့် ဖြစ်ရပ်များကို ဖြည့်ရန် နောက်ရသည့်ဖြစ်ရပ်နှင့် ယခင်ဖြစ်ရပ် ဆက်တိုက်ဖြစ်သည်ဟု မည်သည့်အခါမျှ မယူဆပါနှင့်။ ဆက်သွယ်ရာလိပ်စာတွင် ယခင်ဖြစ်ရပ်များကို ပြန်ရယူရန် နေရာညွှန်တန်ဖိုး မရှိသဖြင့် လယ်ဂျာ၏ လက်ရှိအခြေအနေကို ဖတ်ပါ။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ JavaScript ဖြင့် ဒေတာဆက်တိုက်ရယူသည့် လက်တွေ့နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ SSE ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ Torii filter စာသားသဒ္ဒါ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဒေတာဆက်တိုက်ရယူခြင်းဆိုင်ရာ သတ်မှတ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Torii ဖြစ်ရပ်များ ပို့ဆောင်ရာလမ်းကြောင်း သတ်မှတ်ခြင်း](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [ဖြစ်ရပ်များ](/my/blockchain/events.md)
- [Torii ဆက်သွယ်ရာလိပ်စာများ](/my/reference/torii-endpoints.md)
- [လယ်ဂျာအခြေအနေ ဖတ်ခြင်း](./query-ledger-state.md)
