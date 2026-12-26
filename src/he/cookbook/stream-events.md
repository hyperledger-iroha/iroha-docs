---
translation_locale: he
translation_source: /cookbook/stream-events.md
translation_source_hash: 1a510d660f266d830b8586c83cfa37573fb65ae3e39188f8bc6cbdda0119561e
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# הזרמת אירועים {#stream-events}

## התוצאה {#outcome}

קלטו אירועי עיבוד חיים מ-Taira דרך אירועים שהשרת שולח (SSE), התחברו מחדש עם השהיה הולכת וגדלה עד גבול קבוע, ורעננו את המצב הקבוע אחרי שהזרם החלופי נפתח. אירועי עיבוד מדווחים מה קורה לעסקאות ולבלוקים. לנקודת הקצה אין סמן לשליחה חוזרת, ולכן התייחסו לאירועים כהודעות ולא כהיסטוריה מלאה.

## דרישות מוקדמות {#prerequisites}

- `curl` לבדיקה ציבורית מהירה.
- Node.js 24 לצרכן ב-JavaScript.
- אין צורך בחותם. `https://taira.sora.org/v1/events/sse` הוא זרם ציבורי לקריאה בלבד; המתכון הזה אינו מבצע כתיבות ל-Minamoto או ל-Taira. מנוי אנונימי רואה אירועים ממרחבי נתונים ציבוריים.

כדי לעקוב במקום זאת אחרי רשת מקומית, השתמשו ב-`http://127.0.0.1:8080`.

## שלבים {#steps}

### 1. בדיקת תגובת SSE {#_1-confirm-the-sse-response}

בקשו זרם אירועים, עם JSON כחלופה לתגובות שגיאה. כבו את האגירה של curl. הפקודה מסתיימת אחרי 15 שניות; בתקופה שקטה תקין לקבל רק הערות פעימה.

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

אל תשלחו `Last-Event-ID`. נקודת הקצה SSE של Torii היא זרם חי שמופץ לכל המאזינים, לא יומן לשליחה חוזרת, והיא דוחה בקשות לשליחה חוזרת.

כל שורת `data` היא אובייקט JSON אחד. `category` הוא `Pipeline`, `Data` או `Other`, ו-`event` נוקב בסוג:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

הוסיפו `filter` כדי לקבל פחות. הוא משתמש באותו תחביר טקסט כמו [שאילתות אוסף](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| שדה המסנן | ערכים |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | עסקה, בלוק, נתיב או מרחב נתונים אחד |
| `block_height` | מספר בלוק |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | אירועים של אימות הוכחות |

השתמשו ב-`=` וב-`in [...]`, בחיבור עם `and` ו-`or`. כל שדה או אופרטור אחר נכשל עם `invalid_filter`.

### 2. הוספת צרכן JavaScript עם סינון {#_2-add-a-filtered-javascript-consumer}

שמרו את הקוד הבא בשם `stream-taira.mjs`. הוא משתמש ישירות ב-Fetch, ולכן אין לו תלויות. המסנן בוחר אירועים של עסקאות שאושרו, והמנתח קולט מסגרות SSE בלי סמן לשליחה חוזרת.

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

הריצו אותו עד שלפחות עסקה אחת מגיעה למצב `Approved` ב-Taira:

```bash
node ./stream-taira.mjs
```

הערות פעימה של SSE שומרות על חיבורים לא פעילים, אבל אינן קובעות את הסדר בספר החשבונות. כשהסדר או השלמות חשובים, השתמשו בגובהי בלוקים, בגיבובי עסקאות ובשאילתות על ספר החשבונות.

הבקשה ל-25 העסקאות האחרונות בסייר היא אבחון ציבורי בלבד. צרכן בסביבת ייצור חייב להחליף או להרחיב את `reconcile()` בשאילתות על המשאבים הקבועים של היישום ובגבול שחזור גדול מספיק לנקודת הביקורת שלו. תמונת המצב המוגבלת לבדה אינה יכולה להוכיח שלא הוחמצו אירועים.

### 3. שימוש בספריית לקוח או ב-CLI {#_3-use-a-client-library-or-the-cli}

ה-SDK של JavaScript מנתח את המסגרות בשבילכם. הקוד שלכם עדיין מטפל ב-`stream_error` ובהתחברות מחדש:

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

ה-CLI עוקב אחרי אותם אירועים עם כל תצורת לקוח:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

הוא מדפיס כל אירוע כטקסט Base64 שמכיל את קידוד Norito, ולכן הוא מתאים לכלים שמפענחים Norito. השתמשו בנקודת הקצה של SSE כשאתם רוצים לקרוא אירועים כ-JSON.

## אימות {#verify}

בחלון מסוף אחד, הריצו את הצרכן ב-JavaScript. באחר, קראו את תמונת המצב הציבורית של העסקאות:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

לכל אירוע עסקה שחשוב לכם, מצאו את הגיבוב שלו בתמונת המצב או הריצו עליו שאילתה ישירה. העמוד המוגבל עלול להשמיט עסקאות ישנות יותר. אחר כך עצרו את הצרכן והפעילו אותו מחדש: הוא חייב להתחבר שוב בלי לספק מזהה אירוע, ולהדפיס אבחון חדש אחרי שהזרם המחליף נפתח.

## פתרון בעיות {#troubleshooting}

- חיבור עם הערות פעימה ובלי אירועי נתונים הוא תקין; ייתכן שפשוט אין כרגע פעילות בסטטוס העיבוד שנבחר.
- `400` עם `invalid_filter` פירושו שהמסנן נוקב בשדה, בערך או באופרטור שזרמי אירועים אינם תומכים בו.
- `400` עם `stream_resume_unsupported` פירושו שהלקוח שלח `Last-Event-ID`. המחלקה `EventSource` של הדפדפן עושה זאת רק כששרת שולח מזהי אירועים, ו-Torii אינו שולח אותם.
- אירוע `stream_error` מציין שהשרת זיהה פיגור או מצב אחר שמסיים את הזרם. Torii שולח את האירוע הזה פעם אחת וסוגר את הזרם; השלימו את הפערים לפני שאתם מתחברים שוב.
- פרוקסי יכול לאגור SSE גם כש-Torii אינו עושה זאת. כבו בפרוקסי את האגירה והדחיסה של התגובות, והשאירו את `curl -N` בפקודות האבחון.
- לעולם אל תשלימו פער של ניתוק בהנחה שהאירוע הבא ממשיך את הקודם. לנקודת הקצה אין סמן לשליחה חוזרת; במקום זאת, הריצו שאילתה על המצב הנוכחי של ספר החשבונות.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [מתכון ההזרמה ב-JavaScript בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes/streaming.mjs)
- [בדיקות אינטגרציה של SSE בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/events/sse_smoke.rs)
- [מנתח המסננים של Torii בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii/src/filter.rs)
- [מפרט ההזרמה בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/streaming.md)
- [ניתוב האירועים של Torii בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii/src/routing.rs)
- [אירועים](/he/blockchain/events.md)
- [נקודות הקצה של Torii](/he/reference/torii-endpoints.md)
- [תשאול מצב ספר החשבונות](./query-ledger-state.md)
