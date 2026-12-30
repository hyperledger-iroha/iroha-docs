---
translation_locale: pt
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Receber eventos em tempo real {#stream-events}

## Resultado {#outcome}

Consuma eventos de pipeline da Taira em tempo real por eventos enviados pelo servidor (SSE), reconecte-se com um intervalo de espera limitado entre as tentativas e atualize o estado durável depois que o stream substituto estiver aberto. Os eventos de pipeline informam o que acontece com transações e blocos. Como o endpoint não tem cursor de reenvio, trate os eventos como notificações, e não como um histórico completo.

## Pré-requisitos {#prerequisites}

- `curl` para um teste rápido público.
- Node.js 24 para o consumidor em JavaScript.
- Nenhum signatário é necessário. `https://taira.sora.org/v1/events/sse` é um stream público somente leitura; esta receita não faz gravações na Minamoto nem na Taira. Um inscrito anônimo vê os eventos dos espaços de dados públicos.

Para acompanhar uma rede local, use `http://127.0.0.1:8080`.

## Passos {#steps}

### 1. Confirmar a resposta SSE {#_1-confirm-the-sse-response}

Solicite o fluxo de eventos com uma alternativa JSON: o Torii transmite `text/event-stream` e informa uma solicitação rejeitada, como um filtro inválido, como um erro JSON. Desative o buffer curl. O comando termina após 20 segundos. O Torii envia um comentário de heartbeat após 15 segundos sem atividade, portanto receber apenas comentários de heartbeat durante um período de inatividade é válido.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Não envie `Last-Event-ID`. O endpoint SSE do Torii é um stream em tempo real distribuído a todos os inscritos, não um log para reenviar eventos passados, e rejeita solicitações de reenvio.

Cada linha `data` é um objeto JSON. `category` é `Pipeline`, `Data` ou `Other`, e `event` indica o tipo:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Adicione um `filter` para receber menos eventos. Ele usa a mesma gramática de texto das [consultas de coleções](./query-ledger-state.md):

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Campo do filtro | Valores |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Uma transação, um bloco, uma pista ou um espaço de dados |
| `block_height` | Um número de bloco |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Eventos de verificação de provas |

Use `=` e `in [...]`, unidos com `and` e `or`. `not` funciona somente com `tx_status = ...` ou `block_status = ...`, e `is null` somente com `tx_block_height`. Qualquer outra coisa falha com `invalid_filter`.

### 2. Adicionar um consumidor JavaScript com filtro {#_2-add-a-filtered-javascript-consumer}

Salve o código a seguir como `stream-taira.mjs`. Ele usa Fetch diretamente; portanto, não tem dependências. O filtro seleciona eventos de transações aprovadas, e o analisador consome frames SSE sem um cursor de reenvio.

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

Execute-o até que pelo menos uma transação atinja `Approved` na Taira:

```bash
node ./stream-taira.mjs
```

Os comentários de heartbeat do SSE mantêm ativas as conexões ociosas, mas não estabelecem a ordem no livro-razão. Use alturas de blocos, hashes de transações e consultas ao livro-razão quando a ordem ou a completude for importante.

A requisição ao explorador que retorna as 25 transações mais recentes é apenas um diagnóstico público. Um consumidor de produção deve substituir ou ampliar `reconcile()` com consultas aos recursos duráveis da sua aplicação e com um limite de recuperação grande o suficiente para o checkpoint dele. O snapshot limitado, por si só, não pode provar que nenhum evento foi perdido.

### 3. Usar uma biblioteca de cliente ou a CLI {#_3-use-a-client-library-or-the-cli}

O SDK para JavaScript analisa os frames para você. Seu código ainda trata `stream_error` e a reconexão:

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

A CLI acompanha os mesmos eventos com qualquer configuração de cliente:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Ela exibe cada evento como texto Base64 que contém a codificação Norito; portanto, é adequada para ferramentas que decodificam Norito. Use a rota SSE quando quiser ler os eventos como JSON.

## Verificar {#verify}

Em um terminal, execute o consumidor em JavaScript. Em outro, leia o snapshot público de transações:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Para cada evento de transação que interessa a você, localize o hash dele no snapshot ou consulte-o diretamente. A página limitada pode omitir transações mais antigas. Em seguida, pare e reinicie o consumidor: ele deve se reconectar sem fornecer um ID de evento e deve exibir um novo diagnóstico depois que o stream substituto for aberto.

## Solução de problemas {#troubleshooting}

- Uma conexão com comentários de heartbeat, mas sem eventos de dados, está íntegra; pode simplesmente não haver atividade no status de pipeline selecionado.
- `400` com `invalid_filter` significa que o filtro indica um campo, um valor ou um operador que os streams de eventos não aceitam.
- `400` com `stream_resume_unsupported` significa que o cliente enviou `Last-Event-ID`. A classe `EventSource` do navegador só faz isso quando um servidor envia IDs de eventos, o que o Torii não faz.
- Um evento `stream_error` indica que o servidor detectou atraso ou outra condição de fluxo terminal. Torii envia esse evento uma vez e fecha o fluxo; abra um fluxo de substituição e depois reconcilie.
- Um proxy pode armazenar o SSE em buffer mesmo quando o Torii não faz isso. Desabilite o buffer e a compactação de respostas no proxy e mantenha `curl -N` nos diagnósticos.
- Nunca preencha uma lacuna de desconexão supondo que o próximo evento sucede ao anterior. O endpoint não tem cursor de reenvio; consulte o estado atual do livro-razão.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Receita de streaming em JavaScript no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Testes de integração de SSE no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Gramática de texto dos filtros do Torii no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Especificação de streaming no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Roteamento de eventos do Torii no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Eventos](/pt/blockchain/events.md)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Consultar o estado do livro-razão](./query-ledger-state.md)
