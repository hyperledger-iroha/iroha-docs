---
translation_locale: es
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Pagos {#payments}

Iroha puede mover dinero en un solo paso atómico, probar a ambas partes que se movió y devolverlo más tarde con referencia al pago original. Esta página trata la instrucción de pago nativa, los recibos, las devoluciones, las comisiones, los códigos QR de pago, el puente ISO 20022 y las billeteras sin conexión.

Elige la herramienta adecuada para cada tarea:

| Quieres | Usa |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Mover un activo una vez, sin una factura que controlar | Una instrucción [`Transfer`](/es/blockchain/instructions.md) |
| Pagar una factura exactamente una vez y conservar un recibo | `SettleAtomic` con un movimiento |
| Pagar a muchas personas o intercambiar activos, todo o nada | `SettleAtomic` con varios movimientos |
| Retener el dinero hasta que se cumpla una condición | `SettleAtomic` con un tramo de depósito en garantía, o un [depósito en garantía nativo](/es/blockchain/escrow.md) |
| Ocultar las partes y los importes | [Liquidación privada atómica](/es/get-started/atomic-private-settlement.md) |
| Conectar un sistema bancario que usa ISO 20022 | El [puente ISO 20022](#accept-iso-20022-messages) |
| Pagar de teléfono a teléfono sin una red | [Billeteras sin conexión](#pay-offline), no cualificadas para producción |

Los pagos con `SettleAtomic` son públicos. Cualquiera que pueda leer el espacio de datos ve el pagador, el destinatario, el activo, el importe y la referencia comercial.

## Pagar con SettleAtomic {#pay-with-settleatomic}

`SettleAtomic` es una sola instrucción que contiene una orden de pago completa:

| Campo | Significado |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | La red que debe ejecutar el pago |
| `settlement_id` | La identidad comercial: una cuenta `owner` y una `reference` |
| `movements` | Hasta 255 movimientos, cada uno con un saldo de origen, un destinatario y un importe |
| `escrows` | Hasta 16 importes que se bloquean hasta que se cumplan sus condiciones |
| `expires_at_height` | La última altura de bloque a la que puede ejecutarse el pago |
| `metadata` | Datos adicionales que cubre la firma |

Una orden necesita al menos un movimiento o un depósito en garantía. El libro mayor comprueba todos los tramos antes de cambiar cualquier saldo, así que o se aplican todos o no se aplica ninguno. De ahí se derivan tres reglas:

- Cada origen debe poder financiar sus pagos con el saldo que tenía antes de la orden. El dinero recibido en la misma orden no puede pagar otro movimiento.
- Todas las cuentas destinatarias deben existir ya.
- Los movimientos deben estar ordenados por origen y destinatario, sin duplicados. El constructor de JavaScript los ordena por ti.

Este ejemplo de JavaScript construye un pago de 12.5 unidades para una factura:

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### Dar a cada pago una identidad comercial {#give-each-payment-a-business-identity}

`settlement_id` designa el hecho comercial, como una factura o un pedido. Su `owner` debe ser una cuenta que pague en esta orden; en un pago único, es el pagador. Dos pagadores pueden usar la misma `reference` sin conflicto.

Un pago satisfactorio consume su identidad de forma permanente. Esto es lo que hace seguro un reintento:

- Si envías otra vez el mismo pago, el libro mayor rechaza la copia como `AlreadySettled` e indica el bloque del original.
- Si reutilizas la identidad con un importe, un destinatario o un vencimiento distintos, se rechaza como `ConflictingIntent`.

Una copia rechazada no mueve dinero. En un pago con un solo movimiento y sin depósito en garantía, firmado por el pagador, la copia tampoco cuesta comisión.

No construyas la referencia a partir del importe ni del destinatario. Si lo haces, un pedido modificado obtendría una identidad nueva y el cliente podría pagar dos veces.

### Pagar desde más de una cuenta {#pay-from-more-than-one-account}

El firmante solo puede debitar sus propios saldos. Los demás pagadores deben dar antes su consentimiento: cada uno concede al firmante un permiso `CanExecuteSettlement`. El permiso indica el saldo exacto, la identidad de la liquidación y un hash de la orden completa. Si cambia cualquier condición, el hash cambia y el permiso no se aplica. Un pagador puede revocarlo hasta que se ejecute la orden.

En JavaScript, `settleAtomicIntentHash` devuelve el hash que hay que aprobar.

### Bloquear dinero hasta que se cumpla una condición {#lock-money-until-a-condition-is-met}

Un tramo de depósito en garantía debita un origen y retiene el importe bajo la custodia del libro mayor. El beneficiario lo recibe cuando los atestadores designados confirman las condiciones. Si no las confirman antes de `expires_at_ms`, el libro mayor devuelve el importe al origen. El depósito se comporta entonces como cualquier [depósito en garantía condicional](/es/blockchain/escrow.md).

## Obtener y verificar un recibo {#get-and-verify-a-receipt}

Una orden satisfactoria escribe un `SettlementReceipt` permanente con los movimientos resueltos, el hash de la orden y los depósitos en garantía que abrió. Una orden fallida no escribe ninguno. Lee un recibo con la consulta `FindSettlementReceiptById`. Puede leerlo el propietario que figura en la identidad de la liquidación. Cualquier otra cuenta necesita `CanReadAccountData` para esa cuenta, o `CanReadAllLedgerData`.

La respuesta a una consulta es el informe de un solo nodo. Antes de enviar mercancías o abonar fondos a un cliente, verifica el pago por tu cuenta. Los clientes de pago del SDK comprueban los certificados de bloque desde tu génesis de confianza hasta el pago, y después la transacción firmada, su resultado y su comisión. Solo una comprobación satisfactoria devuelve un `VerifiedPaymentReceipt`.

`NativePaymentSession` gestiona este flujo en Rust, JavaScript para Node.js, Swift, Kotlin y Java. Funciona para un solo movimiento de un saldo global, firmado por su pagador. Mantiene un diario cifrado en el disco, así que un fallo no pierde ni repite un pago:

| Operación | Qué hace |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | Busca un pago satisfactorio anterior. Si no lo hay, firma y envía como máximo una transacción nueva |
| `resume` | Continúa con la transacción que ya se firmó. Nunca firma una nueva |
| `recover` | Solo comprueba el resultado. No firma ni envía nada |

Después de agotarse un tiempo de espera, llama a `resume` o `recover`, no a un pago nuevo. La CLI ofrece las mismas operaciones:

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

La [referencia de la CLI](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments) describe los archivos de entrada y los comandos `workflow-id`, `resume`, `recover` y `credit`.

### Abonar a un cliente una sola vez {#credit-a-customer-once}

Un banco o una tienda que recibe pagos de muchos clientes puede pasar un recibo verificado a `PaymentInbox`. Este almacena un único abono por identidad de pago, aunque las mismas evidencias lleguen varias veces o el servicio se reinicie. Considera que ese registro almacenado es el abono. No aumentes además un saldo independiente.

## Devolver un pago {#refund-a-payment}

El receptor firma una devolución. Es un nuevo pago con `SettleAtomic` en la dirección contraria, vinculado al original por sus metadatos:

| Tipo | Clave de metadatos | Importe |
| ------- | ------------------------------- | ------------------------------------------------------- |
| Total | `native_payment_full_return` | Todo el importe original |
| Parcial | `native_payment_partial_return` | Menos que el original, con un número de parte que asignas tú |

El libro mayor lleva la cuenta de cuánto del original se puede devolver todavía. La suma de todas las devoluciones vinculadas nunca puede superarlo, ni siquiera cuando varias llegan al mismo bloque. Cada devolución obtiene su propio recibo, y el recibo original no cambia.

Solo puede tener devoluciones vinculadas un pago de un único saldo global que el pagador haya firmado directamente. Los lotes, los depósitos en garantía y los pagos desde contratos inteligentes no pueden tenerlas. Una transferencia normal de vuelta al pagador funciona, pero el libro mayor no la vincula al original.

JavaScript, Swift, Kotlin y Java construyen devoluciones totales con `fullReturn`. El SDK de Rust construye ambos tipos, con `NativePaymentFullReturnRequest` y `NativePaymentPartialReturnRequest`.

## Pagar las comisiones {#pay-the-fees}

Una red puede cobrar una comisión por cada transacción. El firmante indica quién paga y el máximo que se puede cobrar:

1. Envía la transacción sin firmar a `POST /v1/fees/quote`. El nodo devuelve la comisión de cada concepto.
2. Copia la cotización en la transacción como máximos firmados. El libro mayor nunca cobra más de lo que firmaste.
3. Firma y envía. La comisión real aparece en el resultado de la transacción.

El pagador es el firmante o un patrocinador. Un patrocinador aporta fondos a una bóveda con un presupuesto y unas reglas, y así los usuarios inscritos no pagan comisiones. Consulta [Patrocinar las comisiones de un espacio de datos privado](/es/get-started/private-dataspace-fee-sponsor.md).

Una red también puede cobrar una comisión de validación aparte por los pagos en un activo minorista. Antes, el [Parlamento de SORA](/es/blockchain/governance.md) debe promulgar su política. La política define cuántos pagos puede hacer gratis al mes cada billetera inscrita, el precio de cada pago adicional y una cuota mensual de mantenimiento que depende del saldo medio. Obtén la comisión exacta de `POST /v1/validation-fee/quote`.

## Solicitar un pago con un código QR {#request-a-payment-with-a-qr-code}

Un código QR de solicitud de pago contiene el destinatario, la red y, de forma opcional, un activo, un importe y una breve descripción. Los SDK de Rust, JavaScript, Kotlin y Swift leen y escriben el mismo formato. En JavaScript, las funciones son `encodePaymentQrV1` y `decodePaymentQrV1`.

Una solicitud no está firmada. No prueba nada sobre quién la hizo. La billetera debe comprobar que la red coincide con la suya, mostrar al usuario el destinatario, el activo, el importe y las comisiones, y tratar la descripción como texto que no es de confianza.

## Aceptar mensajes ISO 20022 {#accept-iso-20022-messages}

ISO 20022 es el formato de mensajes que usan los bancos para los pagos. Un nodo puede ejecutar un puente que convierte dos de esos mensajes en pagos nativos:

| Mensaje | Significado | Resultado en el libro mayor |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | Transferencia de crédito de clientes entre bancos | Un `SettleAtomic` |
| `pacs.009` | Transferencia entre instituciones financieras | Un `SettleAtomic` |
| Otros | Estado, devolución, cancelación, valores, colateral | Se registran, no se mueve dinero |

El puente está desactivado de forma predeterminada. Actívalo en `[torii.iso_bridge]`. El operador asigna los IBAN a cuentas y las monedas a activos, fija un importe máximo por moneda y enumera las instituciones participantes con sus claves de firma. Los perfiles integrados comprueban los mensajes según las reglas de `generic-iso20022`, `swift-cbpr-plus`, `fedwire-funds`, `sepa-sct-inst` o `securities-csd`.

En la práctica, tres puntos son los más importantes:

- **Aceptado no significa pagado.** El puente responde `202 Accepted` cuando ha almacenado el mensaje. Consulta el mensaje periódicamente hasta que se confirme su transacción y verifica el recibo antes de abonar fondos a nadie.
- **El puente no puede tomar dinero sin consentimiento.** Firma con su propia cuenta. Si el deudor es otra cuenta, esa cuenta debe conceder antes `CanExecuteSettlement` para la orden exacta.
- **Una devolución `pacs.004` es solo un informe.** No devuelve el dinero al pagador. Envía también una devolución vinculada.

Un perfil valida mensajes. No conecta el nodo a Swift, Fedwire ni SEPA. Consulta la [referencia de ISO 20022](/es/reference/torii-endpoints.md#iso-20022-bridge) para ver las rutas y los campos obligatorios.

## Liquidar operaciones {#settle-trades}

Estas instrucciones liquidan juntos los dos lados de una operación. Cada una necesita el consentimiento exacto de todas las cuentas que debita:

| Operación | Instrucción | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| Entrega contra pago | `DvpIsi` | `iroha app settlement dvp` |
| Pago contra pago | `PvpIsi` | `iroha app settlement pvp` |
| Cambio de moneda a la tasa de un oráculo | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| Acuerdo de recompra | `RepoIsi`, `ReverseRepoIsi` | `iroha app repo` |
| Cupones y amortización de bonos | `RegisterBond`, `RecordBondCashflow` y otras | Ninguno |

Un cambio de moneda pasa por un corredor: una política sujeta a la gobernanza que indica los dos activos, la fuente de la tasa de cambio, el propietario de la reserva y los límites por pago y por ventana de tiempo. Una cuenta necesita `CanSetFxCorridorPolicy` para modificar uno.

Las especificaciones de los [acuerdos de recompra](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md) y de los [bonos](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md) contienen sus reglas completas.

## Pagar sin conexión {#pay-offline}

Kagemusha es un protocolo de billetera para pagar de teléfono a teléfono sin una red. Funciona como el efectivo que se carga desde una cuenta.

::: warning
Kagemusha está implementado en el nodo y en los SDK de Kotlin y Swift, pero no está cualificado para producción. El flujo completo todavía debe cualificarse con pruebas reales en teléfonos físicos, y su sistema de pruebas no ha terminado la revisión independiente. No cargues valor real.
:::

<FlowScene name="offlinePayment">

1. El pagador carga valor desde una cuenta mientras tiene conexión.
2. El teléfono del receptor muestra una solicitud de pago.
3. El teléfono del pagador devuelve un pago con una prueba. El teléfono del receptor la comprueba sin una red.
4. El receptor se conecta más tarde y descarga el valor en una cuenta.

</FlowScene>

1. **Inscribir.** Mientras tiene conexión, el teléfono crea una clave de pago en su hardware seguro. El emisor comprueba la atestación de hardware del fabricante y firma una credencial para la billetera. Un operador habilita este servicio con `torii.kagemusha_enrollment`.
2. **Cargar.** El libro mayor mueve el importe de la cuenta a una reserva y escribe un recibo de carga. La billetera puede gastar entonces ese importe sin conexión.
3. **Pagar.** El teléfono del receptor genera una solicitud para este pagador y este importe. El pagador la aprueba, y su teléfono devuelve un pago con una prueba de conocimiento cero de que el valor procede de cargas auténticas y no se ha gastado antes. El teléfono del receptor comprueba la prueba por sí mismo y responde con un recibo de abono. No participa ningún servidor.
4. **Descargar.** Cualquier titular puede conectarse y convertir de nuevo el valor en saldo de una cuenta. La reserva paga cada descarga una sola vez.

El valor recibido puede volver a gastarse sin conexión después de que el teléfono termine un paso local de generación de pruebas. No hay límite en el número de saltos.

Ten en cuenta estos límites:

- **Un pago es definitivo cuando el teléfono del pagador lo confirma.** No hay cancelación, tiempo de espera ni devolución. Si se corta la conexión, el pagador solo puede reenviar el mismo pago al mismo receptor.
- **La seguridad depende del teléfono.** La protección contra el doble gasto supone un sistema operativo del fabricante sin acceso root ni jailbreak y con un hardware seguro que funciona. La atestación se comprueba en la inscripción. No protege un teléfono del que alguien toma el control más tarde.
- **Cada activo necesita antes una cuenta de reserva.** Esa cuenta se registra a sí misma como reserva y necesita `CanManageKagemushaWallet` para el activo. El registro es permanente.

Las cargas y las descargas son registros ordinarios del libro mayor: la cuenta, el activo y el importe son públicos. Un pago entre teléfonos no se envía al libro mayor, pero no es anónimo. Los teléfonos intercambian los ID de billetera y un hash de cada ID de cuenta, así que cada lado puede reconocer una cuenta que ya conoce.

### Transferir datos entre teléfonos {#move-data-between-phones}

Los teléfonos pueden intercambiar estos mensajes por código QR, NFC o una conexión de proximidad. Petal Stream es una vía más: un código animado de pétalos de cerezo que reproduce una pantalla y lee la cámara de otro teléfono. La cámara puede empezar en cualquier fotograma y saltarse fotogramas, porque el flujo sigue enviando datos de reparación. No se necesita ninguna respuesta del receptor.

Petal Stream transporta cualquier carga útil pequeña, de hasta 65 536 bytes con la configuración predeterminada del receptor. Solo comprueba errores de transmisión. No cifra ni firma, así que cualquiera que grabe la pantalla puede leer la carga útil.

Lo implementan las bibliotecas de Rust, Kotlin, Swift, JavaScript, Python y C#. Pruébalo con la CLI:

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## Páginas relacionadas {#related-pages}

- [Depósito en garantía nativo de activos](/es/blockchain/escrow.md)
- [Liquidación privada atómica](/es/get-started/atomic-private-settlement.md)
- [Interoperabilidad](/es/blockchain/interoperability.md)
- [Supervisión del fraude](/es/guide/security/fraud-monitoring.md)
- [Especificación de la liquidación nativa](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [Especificación del QR de pago](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Especificación de Petal Stream](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
