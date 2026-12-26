---
translation_locale: es
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ejemplo de disparador de eventos {#event-trigger-example}

Este ejemplo planifica paso a paso un disparador de datos. Un disparador de datos ejecuta una acción cuando cambia un objeto del libro mayor. Los ID de cuenta del ejemplo no contienen un dominio.

Supongamos que una red tiene:

- una cuenta canónica controlada por la clave de Alice
- una cuenta canónica controlada por la clave de Mad Hatter
- una definición de activo proyectada como `tea` bajo `wonderland.universal`
- un saldo de ese activo en cada una de las cuentas

El objetivo es registrar un disparador que observe el saldo de té de Alice y transfiera té desde la cuenta de Mad Hatter cuando se emita el evento de datos que coincide.

## 1. Preparar cuentas y activos {#_1-prepare-accounts-and-assets}

Registra primero las cuentas participantes y la definición de activo. Un ID de cuenta procede del controlador de la cuenta, como su clave. Los dominios usan la forma `domain.dataspace`:

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

La definición de activo sigue teniendo una dirección opaca canónica. Guarda o consulta esa dirección después del registro y úsala en la acción del disparador.

## 2. Elegir la autoridad del disparador {#_2-choose-the-trigger-authority}

La autoridad del disparador es la cuenta con la que se ejecuta el disparador. En un disparador de datos, la autoridad también determina qué puede observar el disparador. Debe ser propietaria del objeto exacto que indica el filtro.

Para observar el saldo de té de Alice, la autoridad puede ser:

- la cuenta de Alice, porque tiene el saldo
- la cuenta propietaria de la definición `tea`

Ninguna otra cuenta, como una cuenta técnica específica, puede observar este saldo. La excepción es una autoridad a la que el Parlamento haya concedido `CanRegisterGlobalDataTrigger`. Consulta [Ámbito de los disparadores de datos](/es/blockchain/triggers.md#data-trigger-scope-and-capacity).

Este ejemplo usa la cuenta propietaria de la definición `tea`. Esa cuenta no tiene el té de Mad Hatter, así que necesita un permiso para moverlo. Mad Hatter concede a la autoridad `CanTransferAsset` para ese saldo exacto.

## 3. Definir el ejecutable {#_3-define-the-executable}

El ejecutable es la secuencia de instrucciones que envía el disparador cuando coincide el filtro de eventos. En este ejemplo contiene una sola transferencia:

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

Usa los constructores tipados del SDK para la carga útil final de la transacción. Analiza o consulta los ID canónicos antes de construir el ejecutable.

## 4. Definir el filtro de eventos {#_4-define-the-event-filter}

Usa un filtro de eventos de datos que limite los eventos al objeto que te interesa:

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

Haz que el filtro coincida solo con el evento que necesitas, como activos añadidos o retirados. Esta transferencia también cambia el saldo de Alice. Si el filtro coincide también con ese cambio, el disparador se activa una y otra vez hasta que alcanza el límite de profundidad, y toda la transacción falla. Aquí, haz que coincida solo con los activos retirados, de modo que la transferencia que añade té no coincida.

Un filtro que coincide con todos los eventos de datos necesita `CanRegisterGlobalDataTrigger`.

## 5. Registrar el disparador {#_5-register-the-trigger}

Registra el disparador con:

- un `TriggerId` estable
- la secuencia de instrucciones ejecutable
- `Repeats::Indefinitely` o `Repeats::Exactly(n)`
- la autoridad del disparador
- el filtro de eventos
- metadatos opcionales

El registro de un disparador es en sí una transacción normal. Puede firmarla la autoridad del disparador. Cualquier otra cuenta necesita `CanRegisterTrigger` para esa autoridad.

## Orden de ejecución {#execution-order}

Un disparador de datos se ejecuta dentro de la transacción que causó el evento:

1. Las instrucciones de la transacción se ejecutan y emiten eventos de datos.
2. Cada evento se compara con los disparadores de datos registrados.
3. Un disparador que coincide se ejecuta de inmediato. Sus instrucciones pueden emitir más eventos, que pueden activar más disparadores. De forma predeterminada, esta cadena puede tener una profundidad de tres disparadores.
4. La transacción y todos los disparadores se completan juntos o fallan juntos. Si a Mad Hatter no le queda té, el disparador falla, y la transacción que cambió el saldo de Alice también falla.

Si un disparador usa `Repeats::Exactly(n)`, Iroha lo elimina después de la última ejecución. Acuña más repeticiones antes de eso o registra de nuevo el disparador.
