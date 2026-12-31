---
translation_locale: es
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Recibir eventos en tiempo real {#stream-events}

## Resultado {#outcome}

Consume eventos de procesamiento en vivo de Taira mediante eventos enviados por el servidor (SSE), reconéctate con una espera progresiva acotada y actualiza el estado duradero una vez abierto el flujo de reemplazo. Los eventos de procesamiento informan de lo que ocurre con las transacciones y los bloques. Como el endpoint no tiene cursor de reproducción, trata los eventos como notificaciones y no como un historial completo.

## Requisitos previos {#prerequisites}

- `curl` para una comprobación rápida pública.
- Node.js 24 para el consumidor de JavaScript.
- No se necesita ningún firmante. `https://taira.sora.org/v1/events/sse` es un flujo público de solo lectura; esta receta no realiza ninguna escritura en Minamoto ni en Taira. Un suscriptor anónimo ve los eventos de los espacios de datos públicos.

Para seguir en su lugar una red local, usa `http://127.0.0.1:8080`.

## Pasos {#steps}

### 1. Comprobar la respuesta SSE {#_1-confirm-the-sse-response}

Solicite el flujo de eventos con un respaldo JSON: Torii transmite `text/event-stream` y comunica una solicitud rechazada, como un filtro no válido, en forma de error JSON. Desactive el almacenamiento en búfer curl. El comando termina después de 20 segundos. Torii envía un comentario de latido tras 15 segundos de inactividad, por lo que recibir solo comentarios de latido durante un período de inactividad es válido.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

No envíes `Last-Event-ID`. El endpoint SSE de Torii es un flujo de difusión en vivo, no un registro de reproducción, y rechaza las solicitudes de reproducción.

Cada línea `data` es un objeto JSON. `category` es `Pipeline`, `Data` u `Other`, y `event` indica el tipo:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Añade un `filter` para recibir menos eventos. Usa la misma gramática de texto que las [consultas de colecciones](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Campo del filtro | Valores |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Una transacción, un bloque, un carril o un espacio de datos |
| `block_height` | Un número de bloque |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Eventos de verificación de pruebas |

Usa `=` e `in [...]`, unidos con `and` y `or`. `not` solo funciona con `tx_status = ...` o `block_status = ...`, e `is null` solo con `tx_block_height`. Cualquier otra cosa falla con `invalid_filter`.

### 2. Añadir un consumidor de JavaScript con filtro {#_2-add-a-filtered-javascript-consumer}

Guarda lo siguiente como `stream-taira.mjs`. Usa Fetch directamente, así que no tiene dependencias. El filtro selecciona los eventos de transacciones aprobadas, y el analizador consume tramas SSE sin cursor de reproducción.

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

Ejecútalo hasta que al menos una transacción alcance `Approved` en Taira:

```bash
node ./stream-taira.mjs
```

Los comentarios de latido de SSE mantienen activas las conexiones sin tráfico, pero no establecen el orden del libro mayor. Usa las alturas de bloque, los hashes de transacción y las consultas al libro mayor cuando importe el orden o la integridad.

La solicitud al explorador de las 25 transacciones más recientes es solo un diagnóstico público. Un consumidor de producción debe sustituir o ampliar `reconcile()` con consultas de los recursos duraderos de su aplicación y un límite de recuperación lo bastante grande para su punto de control. La instantánea limitada no puede probar por sí sola que no se haya perdido ningún evento.

### 3. Usar una biblioteca de cliente o la CLI {#_3-use-a-client-library-or-the-cli}

El SDK de JavaScript analiza las tramas por ti. Tu código sigue encargándose de `stream_error` y de la reconexión:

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

La CLI sigue los mismos eventos con cualquier configuración del cliente:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Muestra cada evento como texto Base64 que contiene la codificación Norito, por lo que es adecuada para herramientas que decodifican Norito. Usa la ruta SSE cuando quieras leer los eventos como JSON.

## Verificar {#verify}

En una terminal, ejecuta el consumidor de JavaScript. En otra, lee la instantánea pública de transacciones:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Para cada evento de transacción que te interese, localiza su hash en la instantánea o consúltalo directamente. La página limitada puede omitir transacciones más antiguas. Después detén y reinicia el consumidor: debe volver a conectarse sin proporcionar un ID de evento y mostrar un diagnóstico nuevo cuando se abra el flujo de reemplazo.

## Solución de problemas {#troubleshooting}

- Una conexión con comentarios de latido pero sin eventos de datos funciona correctamente; puede que simplemente no haya actividad en el estado de procesamiento seleccionado.
- `400` con `invalid_filter` significa que el filtro nombra un campo, un valor o un operador que los flujos de eventos no admiten.
- `400` con `stream_resume_unsupported` significa que el cliente envió `Last-Event-ID`. La clase `EventSource` del navegador solo lo hace cuando un servidor envía ID de evento, algo que Torii no hace.
- Un evento `stream_error` indica que el servidor detectó retraso u otra condición de flujo terminal. Torii envía ese evento una vez y cierra el flujo; abra un flujo de reemplazo y luego concilie.
- Un proxy puede almacenar SSE en búfer aunque Torii no lo haga. Desactiva el almacenamiento en búfer y la compresión de las respuestas en el proxy, y mantén `curl -N` en los diagnósticos.
- No rellenes nunca el hueco de una desconexión suponiendo que el evento siguiente va justo después del anterior. El endpoint no tiene cursor de reproducción; consulta en su lugar el estado actual del libro mayor.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Receta de streaming en JavaScript en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Pruebas de integración de SSE en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Gramática de texto de los filtros de Torii en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Especificación del streaming en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Enrutamiento de eventos de Torii en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Eventos](/es/blockchain/events.md)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Consultar el estado del libro mayor](./query-ledger-state.md)
