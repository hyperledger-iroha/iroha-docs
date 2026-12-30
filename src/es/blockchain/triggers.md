---
translation_locale: es
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Desencadenantes {#triggers}

Los activadores vinculan un filtro de eventos a una acción ejecutable. Cuando un evento coincide con el filtro del activador, Iroha evalúa la acción del activador como parte de la ejecución del bloque.

## Estructura {#structure}

Un `Trigger` registrado contiene:

- `id`: un `TriggerId` que encapsula un `Name`
- `action`: el ejecutable, principal de autorización, filtro, política de repetición, política de reintento y metadatos

La acción contiene:

- `executable`: `Instructions`, `ContractCall`, `Ivm` o `IvmProved`
- `repeats`: `Indefinitely` o `Exactly(n)`
- `authority`: la cuenta que invoca el ejecutable
- `filter`: un `EventFilterBox`
- `retry_policy`: comportamiento opcional de reintento para activadores de tiempo programado
- `metadata`: metadatos de activación arbitrarios

## Filtros de eventos {#event-filters}

Las condiciones del disparador utilizan el mismo modelo de filtro de eventos que las suscripciones. El filtro de eventos de nivel superior puede coincidir con:

- eventos de la canalización de procesamiento
- eventos de datos
- eventos de tiempo
- desencadenar eventos de ejecución
- activar eventos de finalización

Prefiere el filtro más estrecho que coincida con el flujo de trabajo. Los filtros amplios son útiles para diagnósticos, pero aumentan el trabajo durante la ejecución del bloque.

Vea [Filtros](/es/blockchain/filters.md) para las familias de filtros actuales.

## Disparadores de tiempo {#time-triggers}

Los disparadores de tiempo utilizan un filtro de evento temporal. Cuando la vista del estado del mundo alcanza una condición de tiempo coincidente, Iroha ejecuta la acción del disparador bajo el principal de autorización del disparador. Los disparadores de tiempo son el tipo de disparador que puede usar la política de reintento descrita a continuación.

## Repetición {#repetition}

`Repeats::Indefinitely` mantiene un desencadenador activo hasta que se desregistre.

`Repeats::Exactly(n)` permite que el disparador se active un número fijo de veces. Cuando se agote el conteo, registre un nuevo disparador si se necesita el mismo comportamiento nuevamente.

## autorización principal y permisos {#authority-and-permissions}

El principio de autorización del disparador es la cuenta utilizada para invocar el ejecutable. Utilice una cuenta técnica dedicada para disparadores de larga duración de modo que los permisos requeridos sean explícitos y estén aislados de la cuenta personal de un operario.

El principal de autorización necesita los permisos requeridos por las instrucciones ejecutables o la llamada al contrato. Fuera del génesis, un `Register::trigger` directo para otro principal de autorización requiere `CanRegisterTrigger { authority }`. La activación de un contrato puede registrar un disparador del manifiesto bajo el sujeto registrado propio del contrato.

### El alcance y la capacidad de los disparadores de datos {#data-trigger-scope-and-capacity}

El filtro de un disparador de datos debe limitarse a sujetos que pertenezcan a su principal de autorización:

- un filtro `Account` debe nombrar la cuenta propia del principal de autorización
- un filtro `Domain`, `AssetDefinition`, `Nft` o `Rwa` debe nombrar un dominio, una definición de activo, un NFT o un RWA que pertenezca al principal de autorización
- un filtro `Trigger` debe nombrar un disparador con el mismo principal de autorización
- un filtro `Bond` debe nombrar una definición de activo que pertenezca al principal de autorización
- un filtro `Asset` debe restringir al menos uno de estos elementos: el activo, su definición de activo o la cuenta de origen o de destino de una transferencia, y cada restricción debe pertenecer al principal de autorización: un ID de activo cuya cuenta sea el principal de autorización, una definición de activo de su propiedad o su propia cuenta

Cualquier otro filtro de datos requiere `CanRegisterGlobalDataTrigger { authority }` para el principal de autorización del disparador. Esto abarca `Any`, un filtro sin selector de sujeto, un filtro que nombra un sujeto que no pertenece al principal de autorización y las demás familias de eventos, como `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` y `Governance`. Iroha comprueba este permiso directamente en los permisos propios de la cuenta que registra, por lo que un rol no puede conferirlo. El Parlamento lo concede o revoca para una cuenta mediante una propuesta `ProposeGlobalDataTriggerPermissionGovernance` presentada por un ciudadano con fianza depositada, y el génesis debe concederlo antes de registrar un disparador de ese tipo. Un registro directo para otro principal de autorización sigue requiriendo `CanRegisterTrigger` fuera del génesis.

Iroha vuelve a comprobar el alcance cada vez que el disparador se fuera a activar. Un disparador de alcance propio se omite mientras su principal de autorización ya no sea propietario del sujeto, y un disparador global se omite mientras la cuenta que lo registró carezca del permiso.

Iroha admite como máximo 64 disparadores de datos por principal de autorización de disparador y 4,096 disparadores de datos en total. Para cada evento de datos, busca candidatos en un índice con clave por sujeto exacto y familia de eventos, y los evalúa en orden de ID de disparador; los eventos emitidos por un disparador que se activa se procesan en profundidad antes del siguiente candidato. Una transacción puede activar disparadores de datos como máximo 256 veces, incluidas las cascadas, y el anidamiento está limitado por el parámetro `execution_depth` de contratos inteligentes. Los recorridos de índice, las comprobaciones de filtros, las activaciones y las instrucciones y la ejecución IVM de los cuerpos de los disparadores consumen el presupuesto de gas compartido del bloque.

Una cascada de disparadores de datos es atómica con la transacción, la activación de un disparador de tiempo o la activación de un disparador de canalización que emitió el evento. Si un disparador falla, supera el límite de activaciones o de profundidad, o agota el presupuesto de gas, Iroha revierte la cascada junto con su origen.

## Política de reintento {#retry-policy}

Los desencadenadores de tiempo pueden optar por una política de reintento. Una política de reintento establece:

- `max_retries`: cuántos intentos de reintento están permitidos después de un disparo inicial fallido
- `retry_after_ms`: cuánto tiempo espera Iroha antes de que un reintento sea elegible

Cuando se agota el presupuesto de reintentos, el disparador se da de baja.

## Consultas {#queries}

Utilice las consultas de activación actuales para inspeccionar el estado del activador:

- [`FindTriggers`](/es/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/es/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/es/reference/queries.md#triggers-contracts-transactions-and-blocks)

Véase también:

- [Ejemplo de activador de evento](/es/blockchain/trigger-examples.md)
- [Eventos](/es/blockchain/events.md)
- [Instrucciones](/es/blockchain/instructions.md)
- [Permisos](/es/blockchain/permissions.md)
