---
translation_locale: es
translation_source: /blockchain/triggers.md
translation_source_hash: 5c38d563f11e5b4845ac3e004b598f197372fa77b280d4cff0fa85b82703d5f8
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Disparadores {#triggers}

Los disparadores vinculan un filtro de eventos con una acción ejecutable. Cuando un evento coincide con el filtro del disparador, Iroha evalúa la acción del disparador como parte de la ejecución del bloque.

<FlowScene name="trigger">

1. Una transacción cambia el libro mayor, y el cambio produce un evento.
2. Iroha compara el evento con el filtro de cada disparador.
3. El disparador que coincide inicia su acción con su propia autoridad.
4. La acción cambia el estado mundial como parte del mismo bloque.

</FlowScene>

## Estructura {#structure}

Un `Trigger` registrado contiene:

- `id`: un `TriggerId` que envuelve un `Name`
- `action`: el ejecutable, la autoridad, el filtro, la política de repetición, la política de reintentos y los metadatos

La acción contiene:

- `executable`: `Instructions`, `ContractCall`, `Ivm` o `Batch`
- `repeats`: `Indefinitely` o `Exactly(n)`
- `authority`: la cuenta que invoca el ejecutable
- `filter`: un `EventFilterBox`
- `retry_policy`: comportamiento de reintento opcional para disparadores de tiempo programados
- `metadata`: metadatos arbitrarios del disparador

`Batch` es una lista ordenada de instrucciones y llamadas a contratos que se completan o fallan juntas. Una `ContractCall` no puede llevar argumentos fijos: el punto de entrada llamado los toma del evento que activó el disparador. El modelo de datos también define `IvmProved`, pero el registro de disparadores lo rechaza.

## Filtros de eventos {#event-filters}

Las condiciones de los disparadores usan el mismo modelo de filtros de eventos que las suscripciones. El filtro de eventos determina el tipo de disparador:

| Tipo de disparador | Filtro | Cuándo se ejecuta |
| --- | --- | --- |
| De datos | `Data` | Dentro de la transacción que cambia un objeto del libro mayor que coincide. |
| Por llamada | `ExecuteTrigger` | Dentro de la transacción que envía una instrucción [`ExecuteTrigger`](/es/blockchain/instructions.md#executetrigger). |
| De tiempo | `Time` | Una vez en cada bloque (`PreCommit`) o según una programación. |
| De procesamiento | `Pipeline` | Cuando se aprueba o se rechaza una transacción, o cuando se aprueba un bloque. |

Puedes suscribirte a los eventos de finalización de disparadores, pero un disparador no puede usarlos como filtro. Los disparadores de tiempo y de procesamiento no reaccionan al bloque que los registra.

Prefiere el filtro más específico que corresponda al flujo de trabajo. Los filtros amplios son útiles para diagnósticos, pero aumentan el trabajo durante la ejecución del bloque.

Consulta [Filtros](/es/blockchain/filters.md) para conocer las familias de filtros.

## Disparadores de tiempo {#time-triggers}

Los disparadores de tiempo usan un filtro de eventos de tiempo. Cuando la vista del estado mundial alcanza una condición de tiempo que coincide, Iroha ejecuta la acción del disparador con la autoridad del disparador. Una programación tiene una hora de inicio y un período opcional. Sin período, el disparador se ejecuta una vez. Los disparadores de tiempo programados pueden usar la política de reintentos que se describe más abajo.

### Programaciones en una red inactiva {#schedules-on-an-idle-network}

Iroha no produce bloques cuando no hay trabajo. Por eso, de forma predeterminada, un disparador programado se ejecuta en el primer bloque posterior a su hora prevista, y una red inactiva puede retrasarlo.

Para que los validadores produzcan un bloque para una programación que ya debe ejecutarse, establece la clave de metadatos `native_progress_attempts` al registrar el disparador. Su valor es un entero de 1 a 1024:

- Cada ejecución consume un intento, tanto si la acción se completa como si falla.
- Al llegar a cero, el disparador sigue registrado, pero vuelve a esperar a que haya otro trabajo.
- No puedes cambiar ni reponer el valor más tarde. Registra de nuevo el disparador para obtener más intentos.
- La acción de un disparador no puede registrar un disparador con esta clave.

Una red conserva como máximo 4096 disparadores de tiempo.

## Repetición {#repetition}

`Repeats::Indefinitely` mantiene activo un disparador hasta que se da de baja.

`Repeats::Exactly(n)` permite que el disparador se active un número fijo de veces. Iroha elimina el disparador después de la última ejecución. Hasta entonces, la autoridad del disparador, o una cuenta con `CanModifyTrigger`, puede añadir o quitar repeticiones con [`Mint` y `Burn`](/es/blockchain/instructions.md#mint-burn). Después, registra de nuevo el disparador si todavía lo necesitas.

## Pausar un disparador {#pausing-a-trigger}

Establece la clave de metadatos `__enabled` en `false` para detener un disparador sin eliminarlo. Establécela en `true`, o elimínala, para reanudarlo. La CLI tiene un comando para cada caso:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## Autoridad y permisos {#authority-and-permissions}

La autoridad del disparador es la cuenta que se usa para invocar el ejecutable. Usa una cuenta técnica específica para los disparadores de tiempo, de procesamiento y por llamada de larga duración, de modo que los permisos necesarios sean explícitos y estén aislados de la cuenta personal de un operador. La autoridad de un disparador de datos debe ser propietaria del objeto que observa el disparador.

La autoridad necesita los permisos que exigen las instrucciones ejecutables o la llamada a contrato. Una cuenta puede registrar disparadores para su propia autoridad. Para registrar uno para otra autoridad, necesita `CanRegisterTrigger`. Solo la autoridad del disparador, o una cuenta con `CanExecuteTrigger`, puede ejecutar un disparador por llamada.

### Ámbito y capacidad de los disparadores de datos {#data-trigger-scope-and-capacity}

Un disparador de datos ordinario debe vincular su filtro a un sujeto exacto que sea propiedad de la autoridad del disparador. Los filtros de cuentas deben indicar esa cuenta exacta. Del mismo modo, los filtros de definiciones de activos, dominios, NFT, RWA y disparadores deben indicar una entidad exacta que sea propiedad de la autoridad. En un filtro de bonos, la autoridad debe ser la propietaria de la definición de activo del bono. En un filtro de activos, debe ser la cuenta que tiene el saldo o la propietaria de su definición de activo. `Any`, un comparador sin vincular, un sujeto ajeno y las familias de eventos del sistema o de gobernanza no son disparadores ordinarios limitados a una cuenta.

Solo el Parlamento puede conceder `CanRegisterGlobalDataTrigger`. La concesión se guarda directamente en una cuenta exacta, indica esa misma cuenta como autoridad exacta del disparador y se puede revocar mediante el mismo ciclo de vida del Parlamento. No se hereda mediante un rol ni exime de `CanRegisterTrigger` cuando una cuenta registra un disparador para otra autoridad.

El consenso admite como máximo 64 disparadores de datos para una autoridad y 4096 disparadores de datos en total. Los índices exactos de sujeto y de familia de eventos seleccionan los candidatos en el orden canónico de los identificadores. Una transacción de origen puede causar como máximo 256 activaciones de disparadores de datos, incluidas las cascadas. Una cadena de disparadores puede ser tan profunda como indique el parámetro `smart_contract.execution_depth`, que es 3 de forma predeterminada. Cada comprobación de un filtro indexado, cada activación, cada instrucción nativa y cada instrucción de la VM consumen el mismo presupuesto de gas del bloque.

La ejecución de un disparador es atómica con la transacción que emitió el evento coincidente. Si un disparador autorizado falla, supera su límite de activaciones o de profundidad de ejecución, o agota el gas, Iroha revierte tanto los efectos del disparador como la transacción de origen.

## Política de reintentos {#retry-policy}

Los disparadores de tiempo pueden adoptar una política de reintentos. Una política de reintentos define:

- `max_retries`: cuántos reintentos se permiten después de una primera activación fallida
- `retry_after_ms`: cuánto espera Iroha antes de que se pueda realizar un reintento

Solo los disparadores de tiempo programados aceptan una política de reintentos. Cuando se agota el presupuesto de reintentos, el disparador se da de baja.

## Consultas {#queries}

Usa las consultas de disparadores para examinar su estado:

- [`FindTriggers`](/es/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/es/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/es/reference/queries.md#triggers-contracts-transactions-and-blocks)

Consulta también:

- [Ejemplo de disparador de eventos](/es/blockchain/trigger-examples.md)
- [Eventos](/es/blockchain/events.md)
- [Instrucciones](/es/blockchain/instructions.md)
- [Permisos](/es/blockchain/permissions.md)
