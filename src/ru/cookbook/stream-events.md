---
translation_locale: ru
translation_source: /cookbook/stream-events.md
translation_source_hash: 1a510d660f266d830b8586c83cfa37573fb65ae3e39188f8bc6cbdda0119561e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Потоковое получение событий {#stream-events}

## Результат {#outcome}

Получайте текущие события конвейера Taira через события, отправляемые сервером (SSE), подключайтесь повторно с ограниченной задержкой между попытками и обновляйте постоянное состояние после открытия нового потока. События конвейера сообщают, что происходит с транзакциями и блоками. У конечной точки нет курсора для воспроизведения, поэтому считайте события уведомлениями, а не полной историей.

## Предварительные требования {#prerequisites}

- `curl` для быстрой проверки публичной сети.
- Node.js 24 для потребителя на JavaScript.
- Подписант не нужен. `https://taira.sora.org/v1/events/sse` — публичный поток только для чтения; этот рецепт ничего не записывает ни в Minamoto, ни в Taira. Анонимный получатель видит события из публичных пространств данных.

Чтобы следить за локальной сетью, используйте вместо этого адрес `http://127.0.0.1:8080`.

## Шаги {#steps}

### 1. Проверьте ответ SSE {#_1-confirm-the-sse-response}

Запросите поток событий, указав JSON как резервный вариант для ответов с ошибкой. Отключите буферизацию curl. Команда завершается через 15 секунд; если в спокойный период приходят только комментарии для поддержания соединения, это нормально.

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Не отправляйте `Last-Event-ID`. Конечная точка SSE Torii — это активный поток с рассылкой, а не журнал воспроизведения, поэтому она отклоняет запросы на воспроизведение.

Каждая строка `data` — это один объект JSON. `category` принимает значения `Pipeline`, `Data` или `Other`, а `event` указывает вид события:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Чтобы получать меньше данных, добавьте `filter`. Он использует ту же текстовую грамматику, что и [запросы к коллекциям](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Поле фильтра | Значения |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Одна транзакция, блок, полоса или пространство данных |
| `block_height` | Номер блока |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | События проверки доказательств |

Используйте `=` и `in [...]`, соединяя их с помощью `and` и `or`. Любое другое поле или оператор вызывает ошибку `invalid_filter`.

### 2. Добавьте потребителя на JavaScript с фильтром {#_2-add-a-filtered-javascript-consumer}

Сохраните следующий код как `stream-taira.mjs`. Он напрямую использует Fetch, поэтому зависимостей у него нет. Фильтр выбирает события одобренных транзакций, а анализатор читает кадры SSE без курсора для воспроизведения.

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

Не останавливайте его, пока хотя бы одна транзакция в Taira не получит статус `Approved`:

```bash
node ./stream-taira.mjs
```

Служебные комментарии SSE поддерживают неактивные соединения, но не задают порядок событий в реестре. Если важны порядок или полнота, используйте высоты блоков, хеши транзакций и запросы к реестру.

Запрос последних 25 транзакций к обозревателю — это только публичная диагностика. В промышленной эксплуатации потребитель должен заменить или дополнить `reconcile()` запросами к постоянным ресурсам своего приложения и задать достаточно большую границу восстановления для своей контрольной точки. Один ограниченный снимок не доказывает, что ни одно событие не пропущено.

### 3. Используйте клиентскую библиотеку или CLI {#_3-use-a-client-library-or-the-cli}

JavaScript SDK разбирает кадры за вас. Обработка `stream_error` и повторное подключение остаются задачей вашего кода:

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

CLI следит за теми же событиями с любой конфигурацией клиента:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Каждое событие выводится как текст Base64, содержащий кодировку Norito, поэтому такой вывод подходит инструментам, которые декодируют Norito. Если вы хотите читать события в формате JSON, используйте маршрут SSE.

## Проверка {#verify}

В одном терминале запустите потребитель на JavaScript. В другом прочитайте публичный снимок транзакций:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Для каждого интересующего вас события транзакции найдите её хеш в снимке или запросите её напрямую. Более старые транзакции могут не попасть на ограниченную страницу. Затем остановите и снова запустите потребитель: он должен подключиться повторно, не передавая ID события, и вывести новую диагностику после открытия нового потока.

## Устранение неполадок {#troubleshooting}

- Соединение, по которому приходят служебные комментарии, но не приходят события данных, работает нормально: возможно, событий с выбранным статусом конвейера сейчас просто нет.
- Ответ `400` с `invalid_filter` означает, что в фильтре указаны поле, значение или оператор, которые потоки событий не поддерживают.
- Ответ `400` с `stream_resume_unsupported` означает, что клиент отправил `Last-Event-ID`. Браузерный класс `EventSource` делает это, только если сервер передаёт ID событий, а Torii их не передаёт.
- Событие `stream_error` означает, что сервер обнаружил отставание или другое состояние, завершающее поток. Torii отправляет это событие один раз и закрывает поток; перед повторным подключением сверьте данные.
- Прокси-сервер может буферизовать SSE, даже если Torii этого не делает. Отключите буферизацию и сжатие ответов на прокси-сервере, а при диагностике используйте `curl -N`.
- Никогда не восполняйте пропуск после разрыва соединения предположением, что следующее событие идёт сразу за предыдущим. У конечной точки нет курсора для воспроизведения; запросите вместо этого текущее состояние реестра.

## Исходный код и связанные документы {#source-and-related-docs}

- [Рецепт потоковой передачи на JavaScript на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes/streaming.mjs)
- [Интеграционные тесты SSE на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/events/sse_smoke.rs)
- [Анализатор фильтров Torii на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii/src/filter.rs)
- [Спецификация потоковой передачи на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/streaming.md)
- [Маршрутизация событий Torii на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii/src/routing.rs)
- [События](/ru/blockchain/events.md)
- [Конечные точки Torii](/ru/reference/torii-endpoints.md)
- [Запрос состояния реестра](./query-ledger-state.md)
