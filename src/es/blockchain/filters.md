---
translation_locale: es
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Filtros {#filters}

Los filtros acotan los flujos de eventos y las condiciones de los disparadores. Un suscriptor usa uno para recibir solo los eventos que necesita. Un disparador usa uno para indicar qué lo inicia. El filtro de eventos de nivel superior es `EventFilterBox`, que puede coincidir con estas familias de eventos:

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

Usa el filtro más específico que corresponda al flujo de trabajo. Los filtros amplios, como `DataEventFilter::Any`, son útiles para diagnósticos, pero hacen que cada evento asuma el coste de la comparación con disparadores o suscriptores.

## Filtros de eventos de datos {#data-event-filters}

`DataEventFilter` coincide con los eventos de datos del libro mayor. Tiene estas variantes:

| Variante | Familia de eventos |
| --- | --- |
| `Any` | Cualquier evento de datos |
| `Peer` | Eventos del ciclo de vida de los nodos |
| `Domain` | Eventos del ciclo de vida y de los metadatos de los dominios |
| `Account` | Eventos del ciclo de vida, los metadatos, los alias y la identidad de las cuentas |
| `Asset` | Eventos de saldo y metadatos de los activos |
| `AssetDefinition` | Eventos del ciclo de vida, la política y los metadatos de las definiciones de activos |
| `Nft` | Eventos del ciclo de vida y de los metadatos de un NFT |
| `Rwa` | Eventos del ciclo de vida de los activos del mundo real |
| `Trigger` | Eventos del ciclo de vida y de los metadatos de los disparadores |
| `Role` | Eventos del ciclo de vida de los roles |
| `Configuration` | Eventos de configuración en la cadena |
| `Executor` | Eventos del ejecutor del entorno de ejecución |
| `Proof` | Eventos del ciclo de vida de la verificación de pruebas |
| `VerifyingKey` | Eventos del registro de claves de verificación |
| `RuntimeUpgrade` | Eventos de actualización del entorno de ejecución |
| `Soradns` | Eventos de gobernanza del directorio de resolutores |
| `Sorafs` | Eventos de cumplimiento de las puertas de enlace de SoraFS |
| `Musubi` | Eventos del registro de paquetes de contratos |
| `SpaceDirectory` | Eventos del ciclo de vida de los manifiestos del directorio de espacios |
| `Escrow` | Eventos del ciclo de vida del depósito en garantía nativo y transparente de activos |
| `Oracle` | Eventos de las fuentes de datos de oráculos |
| `Social` | Eventos de incentivos virales |
| `Bridge` | Eventos de puentes |
| `Governance` | Eventos de gobernanza |
| `GameSession` | Eventos de sesiones de juego, de una sesión o de todas |
| `Sccp` | Eventos de mensajes entre cadenas |
| `KagemushaLoadCommitted` | Cargas confirmadas de efectivo sin conexión, de un recibo o de todos |
| `Bond` | Eventos del ciclo de vida de los bonos, de un bono o de todos |

Los eventos del ciclo de vida de los contratos inteligentes no tienen un filtro propio. Solo `Any` coincide con ellos.

La mayoría de los filtros concretos también admiten un comparador de ID opcional y una máscara de conjunto de eventos. Por ejemplo, un filtro de activos puede coincidir con un activo o con una clase de eventos de activos, mientras que un filtro de disparadores puede coincidir con un ID de disparador y un conjunto de eventos de disparador.

Este filtro coincide con cada pago de un activo que se abona a una cuenta:

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## Filtros de eventos de procesamiento {#pipeline-filters}

Los filtros de procesamiento coinciden con eventos de procesamiento: de transacción, de bloque y de testigo. Úsalos para suscripciones operativas, paneles de procesamiento de bloques y disparadores que reaccionan al estado del procesamiento en lugar de a objetos de datos del libro mayor.

| Filtro | Condiciones opcionales |
| ------------- | ------------------------------------------------------ |
| `Transaction` | Hash, altura del bloque, ID de carril, ID de espacio de datos y estado |
| `Block` | Altura y estado |
| `Witness` | Hash del bloque, altura y vista |

Este filtro sigue una sola transacción:

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## Filtros de disparadores {#trigger-filters}

Los disparadores guardan su condición como un `EventFilterBox`. Una acción de disparador también guarda:

- un ejecutable
- una política de repetición
- una cuenta autoridad
- una política de reintentos opcional para disparadores de tiempo
- metadatos

Todos los validadores deben ver las mismas condiciones de disparo, así que un disparador solo puede usar eventos que sean iguales en todos los nodos. Un filtro de procesamiento en un disparador debe seleccionar el estado de transacción `Approved` o `Rejected`, o el estado de bloque `Approved`. Un disparador no puede usar un filtro `TriggerCompleted`. Las suscripciones no tienen estos límites.

La autoridad del disparador debe tener los permisos que exige el ejecutable. Es preferible usar cuentas técnicas específicas para los disparadores de larga duración.

## Filtros de consulta {#query-filters}

Los filtros de consulta son independientes de los filtros de eventos. Las consultas iterables pueden ofrecer compatibilidad con predicados y selectores. Usa los filtros tipados específicos de cada consulta que proporciona el SDK, para que la entrada del filtro corresponda al tipo de salida de la consulta.

Consulta también:

- [Eventos](/es/blockchain/events.md)
- [Depósito en garantía nativo de activos](/es/blockchain/escrow.md#queries-and-events)
- [Disparadores](/es/blockchain/triggers.md)
- [Consultas](/es/blockchain/queries.md)
- [Referencia de consultas](/es/reference/queries.md)
