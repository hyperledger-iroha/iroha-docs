---
translation_locale: es
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Patrocinar las comisiones de un espacio de datos privado {#sponsor-fees-for-a-private-dataspace}

El patrocinio de comisiones permite que los usuarios envíen transacciones sin tener XOR. El usuario sigue firmando la transacción. La sección de comisión firmada indica un programa de patrocinio, y el libro mayor cobra la comisión del saldo que el patrocinador depositó en ese programa.

Un programa de patrocinio es un registro en la cadena que pertenece a una sola cuenta. Tiene:

1. una revisión, que es un conjunto fijo de reglas y límites de gasto
2. una bóveda, que es un saldo reservado solo para este programa
3. usuarios inscritos, que pueden cargarle comisiones

El cliente selecciona un programa y una revisión exactos:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Si el patrocinador no puede pagar, la transacción se rechaza. El libro mayor nunca cobra al usuario en su lugar.

En esta página se muestran dos patrones habituales:

- **Escrituras gratuitas para el usuario**: el patrocinador paga XOR y el usuario no paga nada.
- **Comisiones en un token local**: el usuario paga al patrocinador en un token de la aplicación y el patrocinador paga a la red en XOR.

::: warning El patrocinio solo funciona en el libro mayor global
Un espacio de datos privado que ejecuta su propia raíz de libro mayor sigue vinculado a SORA Nexus, pero define su propia moneda de comisiones, que existe solo dentro de ese espacio de datos, y rechaza los programas de patrocinio. Sus usuarios deben tener esa moneda.
:::

Ensaya primero el patrocinio en Taira o en una red de pruebas privada. Un nuevo espacio de datos privado es un cambio de los operadores y de la gobernanza en SORA Nexus; no se crea con la configuración del cliente.

## Valores de ejemplo {#example-values}

Los comandos siguientes usan estos marcadores de posición:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Usa ID de cuenta I105 canónicos, salvo que tu despliegue tenga alias de cuenta activos para las mismas cuentas.

## 1. Preparar el espacio de datos {#_1-prepare-the-dataspace}

Parte del trabajo de catálogo y enrutamiento de espacios de datos privados que se describe en [Conectarse a los espacios de datos de SORA Nexus](/es/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). Un fragmento para operadores tiene este aspecto:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

Un carril es `public` o `restricted`. El ID del espacio de datos se deriva de `manifest_hash`. Una regla de enrutamiento coincide con una cuenta exacta, con un nombre de instrucción o con ambos.

Una entrada del catálogo de espacios de datos no crea una raíz firmada de forma independiente. Un espacio de datos con su propia raíz sigue vinculado a SORA Nexus, pero tiene su propia moneda de comisiones y política confirmadas en el estado; las bóvedas de patrocinio públicas no pueden autorizar las comisiones de esa raíz privada. Determine la raíz de ejecución antes de diseñar el patrocinio.

Antes de pasar a las transacciones de usuario, comprueba que:

- el carril privado aparece en la respuesta `/status` del nodo
- tu flujo privado de incorporación admite las cuentas de usuario
- la cuenta patrocinadora existe
- la política de comisiones de la red designa una cuenta de custodia de patrocinadores (paso 5)

## 2. Registrar activos en el espacio de datos {#_2-register-assets-in-the-dataspace}

Registra las definiciones de activos que los usuarios tendrán dentro del espacio de datos privado antes de integrarlas en la lógica de la aplicación. Para el patrón de comisiones en un token local, el tutorial usa `usage#billing.team`:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Configura primero el dominio y el arrendamiento de SNS a los que pertenece el espacio de nombres del activo. Crea una intención `AliasSetupPlanRequestV1` sin secretos para `$BILLING_DOMAIN`, que incluya el ID numérico del espacio de datos `team`, el propietario canónico, el plazo del arrendamiento y la protección de la cotización actual:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Después registra la definición de activo. El valor canónico de `--id` es el ID de la definición de activo en toda la red. El alias es lo que los desarrolladores y los usuarios finales deberían usar en el código del espacio de datos:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Acuña el token local para un usuario, o transfiéreselo, durante la incorporación:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Comprueba el saldo del usuario:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Usa el mismo patrón para los activos de aplicación del espacio de datos. Registra una definición de activo por token, asigna a cada una un alias del espacio de datos y usa ese alias en el código del SDK en lugar de escribir en él los ID canónicos de las definiciones de activos.

## 3. Registrar alias de usuario {#_3-register-user-aliases}

Las cuentas siguen siendo ID de cuenta I105 canónicos. Los nombres visibles para los usuarios son alias de cuenta, y los alias deben ser nombres no sensibles, como `alice@team` o `alice@members.team`. No uses números de teléfono ni direcciones de correo electrónico como alias. Esos datos corresponden al flujo de identificadores privados de la sección siguiente.

La configuración de alias usa el mismo planificador declarativo que la configuración de dominios. Haz que el SDK o el servicio de incorporación cree una intención `AliasSetupPlanRequestV1` sin secretos cuya entrada de alias de cuenta apunte a `$USER`, seleccione el rol principal, fije el ID numérico del espacio de datos e incluya la protección de la cotización actual del arrendamiento. Después planifícala y aplícala como una única transacción atómica:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Si el usuario no debe pagar XOR, usa el servicio de incorporación aprobado y compatible con patrocinio para construir y enviar la transacción de configuración. No separes la adquisición del arrendamiento y la vinculación del alias en transacciones de aplicación independientes.

Cuando el alias esté vinculado, verifícalo desde la CLI:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Para crear cuentas nuevas, es preferible un servicio de incorporación que construya `NewAccount` con un `uaid` estable y, si hace falta, un `label` inicial. El comando sencillo `account register --id` solo registra el ID de cuenta canónico.

## 4. Mantener privados los números de teléfono y las direcciones de correo electrónico {#_4-keep-phone-numbers-and-email-addresses-private}

Un alias de cuenta es un identificador público y no debe contener un número de teléfono ni una dirección de correo electrónico privados. No incluyas datos de contacto privados en los metadatos de las transacciones, los registros ni el estado mundial.

Si es necesario encontrar a los usuarios por su número de teléfono o su correo electrónico, usa una [reclamación de identificador RAM-LFE](/es/blockchain/ram-lfe.md#claim-an-identifier). Guarda solo un identificador opaco en el libro mayor, pero el propietario de la política y el nodo que atiende la solicitud ven el valor original. Las reclamaciones sobre datos de entrada cifrados no están disponibles. El patrocinio de comisiones no depende de este paso.

## 5. Comprobar la política de comisiones {#_5-check-the-fee-policy}

Las comisiones forman parte del estado de la cadena, no de la configuración del nodo. El génesis define un parámetro personalizado llamado `root_fees_v1`:

| Campo | Significado |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Moneda de las comisiones. En el libro mayor global es el XOR de la red |
| `fee_sink_account_id` | Cuenta que recibe las comisiones que se transfieren en lugar de quemarse |
| `sponsor_vault_custody_account_id` | Cuenta que guarda los saldos de todos los programas de patrocinio |
| `successful_claim_fee_exempt_authorities` | Cuentas que no pagan comisión por una reclamación pública de XOR completada |
| `base_fee` | Cargo por cada transacción ordinaria |
| `per_byte_fee` | Cargo por cada byte de la transacción firmada |
| `per_instruction_fee` | Cargo por cada instrucción nativa |
| `per_gas_unit_fee` | Cargo por cada unidad medida de gas de ejecución |

La plantilla de génesis de SORA Nexus fija `per_instruction_fee` en `0.001`, `per_gas_unit_fee` en `0.00005` y las otras dos tasas en `0`. La gobernanza puede cambiar las tasas y la cuenta receptora; el cambio se aplica a partir del bloque siguiente. La moneda y la cuenta de custodia de patrocinadores no pueden cambiar después del génesis.

La comisión de red se quema. Una transacción correcta paga por el trabajo que hizo, y nunca más que el límite que firmó. Una transacción que se rechaza durante su ejecución también paga por su trabajo. Una transacción rechazada en la admisión no paga nada.

## 6. Crear y financiar el patrocinador {#_6-create-and-fund-the-sponsor}

Genera un par de claves para el patrocinador si hace falta:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Convierte la clave pública al formato de cuenta de tu red:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Registra la cuenta patrocinadora mediante tu flujo privado de incorporación:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Envía XOR al patrocinador desde una tesorería, una cuenta de reclamación u otra cuenta con fondos:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Los activos de la bóveda del patrocinador deben utilizar la política de saldo `Global`. Ingresar fondos únicamente en la cuenta ordinaria del patrocinador no dota de fondos a la bóveda aislada del programa, y un programa no puede consumir el saldo de otro.

Para los ensayos en Taira, usa el faucet público como se muestra en [Obtener XOR de la red de pruebas en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### Escribir la revisión {#write-the-revision}

Guarda las reglas y los límites en `revision.json`. Esta revisión paga las transferencias del token de la aplicación y los mensajes de registro, y solo para los usuarios inscritos:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- Una regla enumera operaciones exactas. No hay comodines, y una regla de denegación que coincida prevalece sobre una regla de autorización. Los selectores también pueden indicar un contrato desplegado con el hash de su código y sus puntos de entrada, el hash exacto de un programa IVM u operaciones multifirma.
- `per_transaction` es lo máximo que puede costar una transacción. Los demás límites se aplican a un bloque, a todo el programa y a un usuario en una época de `epoch_length_blocks`. Los cuatro deben ser mayores que cero.
- `reserve_floor` es el saldo que el patrocinio no puede usar.
- Una revisión no se puede editar. Para cambiar una regla o un límite, prepara la revisión 2.

### Crear, financiar y activar el programa {#create-fund-and-activate-the-program}

El patrocinador firma estas cinco instrucciones, en este orden. La CLI no tiene un comando específico para ellas, así que este ejemplo usa el SDK de Python:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` es la única cuenta que puede recibir un retiro de la bóveda. Debe estar registrada y no se puede cambiar después. `activate_at_height` es el primer bloque en el que la revisión puede entrar en vigor. La activación se rechaza a menos que el programa tenga al menos un usuario inscrito o sea el predeterminado de un espacio de datos, y que su bóveda contenga al menos `reserve_floor` más `per_transaction`.

Un patrocinador puede delegar este trabajo. `CanManageFeeSponsorProgram` permite que otra cuenta administre todos los programas de un patrocinador. `CanEnrollFeeSponsorProgram` permite que una cuenta inscriba y dé de baja a usuarios en un programa. Solo el propio patrocinador puede retirar fondos.

## 7. Inscribir a un usuario {#_7-enroll-a-user}

Inscribe en el programa cada cuenta de usuario adicional, por ejemplo desde tu servicio de incorporación:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Puedes inscribir un ID de cuenta antes de que la cuenta exista. Su primera transacción patrocinada puede entonces registrarla, si una regla permite esa instrucción. La inscripción no concede permiso para ejecutar ninguna instrucción.

Para cubrir a todos aquellos cuyas transacciones se enrutan a tu espacio de datos, define el modo de elegibilidad de la revisión como `enrolled_or_route_default` y pide a los operadores que indiquen el programa en el catálogo de espacios de datos:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Una regla de denegación prevalece sobre una de autorización. El `fee_sponsor_program_id` de un espacio de datos otorga elegibilidad predeterminada de ruta solo si la revisión activa lo permite; la transacción debe seguir indicando el programa y la revisión exactos. La activación puede posponerse hasta que caduquen las asignaciones pendientes de la revisión anterior.

En los servicios de incorporación, registra:

- cuenta del usuario
- programa de patrocinio y revisión
- espacio de datos o aplicación
- tíquet de aprobación o decisión de gobernanza

## 8. Enviar una transacción patrocinada {#_8-submit-a-sponsored-transaction}

Selecciona el programa con las opciones globales de comisión:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Todos los envíos siguen la misma secuencia. La CLI y las utilidades de los SDK lo hacen por ti:

1. Construye la transacción exacta sin firmar con el programa y la revisión.
2. Firma `POST /v1/fees/quote` con la clave del usuario. El nodo responde con los importes que se cobrarán, la capacidad restante del programa y un máximo para cada importe.
3. Incluye esos máximos en la transacción, fírmala y envíala.

Una cotización no reserva dinero. El nodo vuelve a comprobarlo todo cuando admite la transacción, y entonces reserva el máximo firmado hasta que el bloque es definitivo.

| SDK | Seleccionar el patrocinador | Cotizar y firmar | Leer el programa |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

No pongas ajustes de comisión en los metadatos de la transacción. Las claves `fee_sponsor`, `gas_asset_id` y `gas_limit` se rechazan.

## Patrón 1: los usuarios no pagan comisiones {#pattern-1-users-pay-no-fees}

Usa este patrón cuando la aplicación o el operador asuma todas las comisiones de red.

Lista de comprobación para desarrolladores:

1. Mantén sin cambios la carga útil normal de la transacción del usuario.
2. Selecciona el programa de patrocinio y la revisión como pagador de la comisión.
3. Solicita la cotización y después firma como el usuario.
4. Envía la transacción por la ruta del espacio de datos privado.

La cuenta del usuario no necesita saldo de XOR. La bóveda del programa debe mantener suficiente XOR por encima de `reserve_floor` para cubrir las comisiones.

## Patrón 2: los usuarios pagan con un token local {#pattern-2-users-pay-a-local-token}

Usa este patrón cuando los usuarios no deban tener XOR, pero el espacio de datos quiera igualmente una comisión interna de la aplicación, un gasto de créditos o un token de cuota.

En este patrón, el token local es un pago de la aplicación. No es el activo de la comisión de red. El patrocinador sigue pagando la comisión de red en XOR.

Por ejemplo, usa un token local en el espacio de datos privado:

```text
usage#billing.team
```

Proporciona `usage#billing.team` a los usuarios durante la incorporación, la renovación de la suscripción o la asignación de cuotas. Después haz que la transacción del usuario sea atómica:

1. transfiere tokens locales del usuario al patrocinador
2. ejecuta la operación de la aplicación solicitada
3. selecciona el programa de patrocinio para que el patrocinador pague el XOR

Una prueba rápida mínima con la CLI es solo la transferencia del token local patrocinada con XOR:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

En una aplicación real, no envíes el pago en tokens locales como una transacción independiente sin garantía de éxito. Construye una única transacción firmada que contenga tanto el pago como la instrucción de negocio, o expón un punto de entrada de contrato que cobre el token local antes de aplicar la operación de negocio.

Mantén la política de conversión en tu aplicación o contrato:

- cuántas unidades del token local cuesta cada operación
- cómo se traducen las entradas de tokens locales en recargas de XOR del patrocinador
- qué ocurre cuando el saldo del usuario es demasiado bajo
- qué ocurre cuando se agota la bóveda o el presupuesto del programa

Cada instrucción de la transacción, incluida la transferencia del token, debe coincidir con una regla de autorización de la revisión del programa.

## Depurar transacciones patrocinadas fallidas {#debug-failed-sponsored-transactions}

Un rechazo incluye un código estable, si puede servir un reintento, la altura del libro mayor, y el programa y la revisión:

| Código | Qué comprobar |
| --- | --- |
| `program_not_found`, `revision_not_found` | El ID del programa o el número de revisión de la solicitud. |
| `program_not_active`, `revision_not_active` | El programa está en preparación, en pausa o cerrándose, o hay otra revisión activa. |
| `beneficiary_not_eligible` | El usuario no está inscrito y la ruta no tiene un programa predeterminado que coincida. |
| `operation_not_allowed`, `operation_denied` | Ninguna regla de autorización coincide con una instrucción, o coincide una regla de denegación. |
| `fee_asset_not_covered` | La revisión no tiene presupuesto para la moneda de las comisiones. |
| `program_transaction_limit_exceeded` | La comisión supera `per_transaction`. |
| `program_block_budget_exhausted` | Espera al bloque siguiente. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Espera a la época siguiente o activa una revisión con un límite más alto. |
| `vault_insufficient` | Añade fondos al programa. El saldo debe mantenerse por encima de `reserve_floor`. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Límite de gas y máximos firmados frente a una cotización reciente. |
| `invalid_program_configuration` | El espacio de datos ejecuta su propia raíz de libro mayor, o el registro del programa no es válido. |

Conserve el hash original de la transacción y los detalles del rechazo de comisiones al investigar un envío ambiguo. Confirme su estado antes de preparar una transacción de reemplazo.

Al depurar el patrón 2, comprueba también el XOR disponible del patrocinador, con el que recargas la bóveda, y el saldo de tokens del usuario:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Operar el patrocinador {#operate-the-sponsor}

Trata al patrocinador como una cuenta de tesorería:

- mantén claves de patrocinador separadas para la red de pruebas, el entorno de preproducción y la red principal
- emite una alerta antes de que el saldo de la bóveda llegue a `reserve_floor`
- define límites que correspondan al tráfico medido, con un `per_beneficiary_epoch` bajo
- limita la frecuencia de las escrituras patrocinadas en tu aplicación o puerta de enlace
- da de baja a los usuarios cuando abandonen el espacio de datos
- concilia los hashes de las transacciones de los usuarios, los pagos en tokens locales y el recibo de la comisión en el resultado de cada transacción

Detén a un usuario con `UnenrollFeeSponsorBeneficiary`. Detén todo el programa con `PauseFeeSponsorProgram`:

| Instrucción | Efecto |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Rechaza nuevos patrocinios. La bóveda se puede retirar |
| `BeginCloseFeeSponsorProgram` | Empieza a cerrar un programa en pausa |
| `WithdrawFeeSponsorProgram` | Envía saldo de la bóveda a la cuenta de cobro de un programa en pausa o en proceso de cierre |
| `CloseFeeSponsorProgram` | Cierra el programa de forma permanente. Su nombre no se puede volver a usar |

El SDK de Python tiene un constructor para cada una, como `Instruction.pause_fee_sponsor_program`.

## Páginas relacionadas {#related-pages}

- [Conectarse a los espacios de datos de SORA Nexus](/es/get-started/sora-nexus-dataspaces.md)
- [Operar Iroha 3 con la CLI](/es/get-started/operate-iroha-via-cli.md)
- [Activos](/es/blockchain/assets.md)
- [Permisos](/es/blockchain/permissions.md)
- [Tokens de permiso](/es/reference/permissions.md)
- [Política de comisiones, ciclo de vida del programa y protocolo de cotización](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Instrucciones tipadas de los programas de patrocinio](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
