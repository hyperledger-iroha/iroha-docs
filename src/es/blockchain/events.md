---
translation_locale: es
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Eventos {#events}

Los eventos se emiten cuando ocurren ciertas cosas en la blockchain, por ejemplo cuando se crea una cuenta nueva o se confirma un bloque. Las aplicaciones se suscriben a ellos para conocer los cambios sin sondeos periódicos, y los [disparadores](./triggers.md) los usan para iniciar trabajo en la cadena. Hay distintos tipos de eventos:

- eventos de procesamiento
- eventos de datos
- eventos de tiempo
- eventos de ejecución de disparadores

## Eventos de procesamiento {#pipeline-events}

Los eventos de procesamiento informan de cómo avanza una transacción o un bloque por la red. Un nodo envía un evento cada vez que cambia el estado:

| Entidad | Estado | Significado |
| ----------- | ----------- | ------------------------------------------------------------ |
| Transacción | `Queued` | El nodo aceptó la transacción, que espera un bloque |
| Transacción | `Expired` | La transacción esperó demasiado y no se ejecutará |
| Transacción | `Approved` | La transacción se ejecutó correctamente en un bloque |
| Transacción | `Rejected` | La transacción se ejecutó y falló; el evento incluye el motivo |
| Bloque | `Created` | Este nodo, como líder, construyó el bloque |
| Bloque | `Approved` | El nodo comprobó el bloque y determinó que es válido |
| Bloque | `Rejected` | El nodo determinó que el bloque no es válido; el evento incluye el motivo |
| Bloque | `Committed` | Un quórum acordó el bloque; es definitivo |
| Bloque | `Applied` | El nodo actualizó su estado mundial; las consultas ven el resultado |

Un evento de transacción también incluye el hash de la transacción, la altura del bloque cuando ya existe, y los ID de carril y de espacio de datos. Para saber que un pago es definitivo y visible en las consultas, espera el evento `Applied` de su bloque.

Existen otros dos tipos para herramientas: `Warning` informa de un problema detectado durante la ejecución de un bloque, y `Witness` contiene el testigo de ejecución de un bloque.

### Pruébalo en Taira {#try-it-on-taira}

Comprueba que el flujo público de eventos de procesamiento está disponible:

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

Para obtener una instantánea que puedas inspeccionar sin mantener abierto un flujo, lee las transacciones recientes del explorador:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Abre la ruta SSE en una terminal cuando necesites eventos en vivo:

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

Si no se envía ninguna transacción mientras el flujo está abierto, el comando puede no mostrar nada aunque la ruta funcione correctamente.

### Formas de suscribirse {#ways-to-subscribe}

| Interfaz | Úsala para |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | Eventos enviados por el servidor para navegadores y scripts. El parámetro `filter` los acota |
| `/v1/events/ws` | Un flujo WebSocket de eventos tipados con cualquier [filtro de eventos](./filters.md) |
| `/v1/blocks/stream` | Un flujo WebSocket de bloques completos desde la altura que elijas |
| `GET /v1/contracts/events/sse` | Eventos que emiten los contratos inteligentes |
| `GET /v1/accounts/{account_id}/history/sse` | Cambios que afectan a una cuenta |
| `iroha ledger events <kind>` | La CLI, por ejemplo `transaction`, `block` o `state` |

El parámetro `filter` de SSE es una expresión JSON sobre campos como `tx_status`, `tx_hash`, `tx_lane_id`, `block_status` y `block_height`. Este ejemplo muestra solo las transacciones aprobadas:

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

Un flujo de eventos no tiene historial. Si se corta una conexión, lee el estado actual con una consulta antes de continuar. El flujo de bloques puede empezar desde una altura anterior, así que úsalo cuando no puedas perder nada. La [receta para recibir eventos](/es/cookbook/stream-events.md) muestra ambos pasos.

## Eventos de datos {#data-events}

Los eventos de datos se emiten cuando hay un cambio relacionado con datos del libro mayor, como nodos, dominios, cuentas, activos, definiciones de activos, NFT, RWA, disparadores, roles, configuración en la cadena, estado del ejecutor, pruebas, depósitos en garantía, puentes u objetos específicos de SORA Nexus. Estos tipos de eventos se usan en los [filtros de eventos de datos](./filters.md#data-event-filters).

Una transacción rechazada no aplica ninguna de sus instrucciones, así que no emite ninguno de sus eventos de datos. Un evento de datos puede iniciar un [disparador de datos](./triggers.md), cuyos propios cambios emiten más eventos de datos en el mismo bloque.

## Eventos de tiempo {#time-events}

Cada bloque produce un evento de tiempo. Abarca el intervalo entre la hora del bloque anterior y la de este bloque, e inicia los [disparadores de tiempo](./triggers.md#time-triggers) que corresponden a ese intervalo.

Un disparador de tiempo se ejecuta en cada bloque (`PreCommit`) o según una programación con una hora de inicio y un período opcional. Las horas proceden de los bloques, no del reloj de un nodo.

::: info Programaciones en una red inactiva

Iroha no crea bloques vacíos, así que un disparador programado espera al bloque siguiente. Si el disparador debe ejecutarse a tiempo en una red inactiva, regístralo con la clave de metadatos `native_progress_attempts`, un número de 1 a 1024. La red crea entonces un bloque para él cuando le corresponde, hasta ese número de veces.

:::

## Eventos de ejecución de disparadores {#trigger-execution-events}

Los eventos de ejecución de disparadores se emiten cuando se ejecuta la instrucción [`ExecuteTrigger`](./instructions.md#executetrigger). Incluyen el ID del disparador, la cuenta que hace la llamada y los argumentos. Los eventos de finalización de disparadores se emiten cuando termina la acción de un disparador. Incluyen el resultado: éxito o un mensaje de fallo.
