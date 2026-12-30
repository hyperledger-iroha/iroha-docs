---
translation_locale: es
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Disparadores {#triggers}

## Resultado {#outcome}

Almacena un pequeño programa en el libro mayor y ejecútalo más adelante. Registrarás un disparador que puede ejecutarse tres veces, lo ejecutarás una vez, esperarás la finalidad Applied y confirmarás en el historial de bloques confirmados que se completó correctamente.

## Requisitos previos {#prerequisites}

- Una red local generada de [Iniciar Iroha](/es/get-started/launch-iroha.md), con `./localnet/client.toml`, y la CLI `iroha` actual.
- La clave de operador de la red, para el historial de finalización. La red generada la guarda en `./localnet/runtime/operator-signer.key`.

Una cuenta puede registrar, ejecutar y eliminar sus propios disparadores sin un permiso especial. Para ejecutar la receta en Taira, usa `taira.client.toml` y lee la finalización como se describe en el paso 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Pasos {#steps}

### 1. Registrar un disparador respaldado por instrucciones {#_1-register-an-instruction-backed-trigger}

Un disparador tiene una acción, un filtro que indica cuándo se ejecuta, un número de repeticiones y una autoridad. `--emit-instructions` muestra las instrucciones de un comando en lugar de enviarlas, así que puedes usar cualquier escritura de la CLI como acción. Un mensaje de registro mantiene pequeño este ejemplo:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` crea un disparador que solo se ejecuta cuando alguien lo llama. Los otros filtros son `time`, para una hora de inicio y un período opcional, y `data`, para eventos del libro mayor como un cambio en una cuenta o un activo.

La autoridad del disparador autoriza las instrucciones de la acción. Es el firmante, salvo que pases `--authority`.

### 2. Examinar la declaración antes de la ejecución {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Confirme el principal de autorización I105, el filtro de ejecución, las repeticiones restantes y la única instrucción codificada en `executable` antes de gastar otra tarifa.

### 3. Ejecutar y esperar a las dos capas {#_3-execute-and-wait-for-both-layers}

La transacción y la acción del disparador tienen resultados separados. `--wait` espera hasta que la transacción esté en Applied. `--trace` también lee la finalización del disparador en el historial de bloques, para lo que se necesita la clave de operador:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

En una red en la que no seas operador, omite la clave y `--trace`. Inicia este comando en una segunda terminal antes de ejecutar el disparador:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Los clientes de Rust construyen las mismas dos instrucciones tipadas. Aquí `client` es un `iroha::blocking::Client` que firma como el `AccountId` de `authority`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Verificar {#verify}

Lee la finalización en el historial de bloques confirmados y comprueba que el número de repeticiones ha disminuido:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Al menos una finalización debe informar de éxito. El disparador debe seguir activo con dos ejecuciones restantes. Un envío correcto sin una finalización correcta del disparador no es una verificación suficiente.

Elimina el disparador cuando termines:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Solución de problemas {#troubleshooting}

- `Can't register trigger owned by another account` significa que `--authority` nombra una cuenta distinta del firmante. Para eso se necesita `CanRegisterTrigger` para la cuenta nombrada. Otra cuenta necesita `CanExecuteTrigger` para ejecutar tu disparador y `CanUnregisterTrigger` para eliminarlo.
- Una transacción puede alcanzar Applied aunque la acción del disparador informe de un fallo. Lee el resultado y el error de la finalización; después comprueba los permisos de la autoridad del disparador para cada instrucción incluida.
- Si no se encuentra un disparador, significa que el registro se rechazó o que usas una red distinta.
- Un error sobre la autoridad de operador significa que falta el archivo de clave, que su ruta no es absoluta o que el nodo no acepta la clave.
- Cuando las repeticiones llegan a cero, la red elimina el disparador. Añade más antes de eso con `trigger mint --id "$TRIGGER_ID" --repetitions 3`, o vuelve a registrar el disparador.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Pruebas de integración de disparadores por llamada en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Pruebas de integración de eventos y disparadores en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Ejecución de instrucciones de disparadores en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Disparadores](/es/blockchain/triggers.md)
- [Ejemplos de disparadores](/es/blockchain/trigger-examples.md)
- [Eventos](./stream-events.md)
