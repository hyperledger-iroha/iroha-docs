---
translation_locale: es
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Depósito en garantía nativo de activos {#native-asset-escrow}

El depósito en garantía nativo es un mecanismo de custodia de activos numéricos que administra el libro mayor. En lugar de enviar activos a una cuenta de la aplicación y confiar en que el código de la aplicación proteja esa cuenta, las ISI de depósito en garantía mueven el valor a una cuenta de custodia determinista del protocolo y registran el ciclo de vida del depósito en el estado mundial.

Usa el depósito en garantía nativo para la liquidación en mercados, la coordinación de pagos fuera de la cadena al estilo de Aitai, los bloqueos por hitos y los pagos que se liberan cuando cuentas designadas atestan que se cumplen las condiciones. Todos los registros son estado público del libro mayor.

## Conceptos {#concepts}

| Concepto | Descripción |
| --- | --- |
| `EscrowId` | Identificador elegido por quien hace la llamada, que envuelve un hash. Debe ser único entre todos los depósitos en garantía y bloqueos de la red. |
| `AssetEscrowRecord` | Registro de un depósito en garantía o de un bloqueo. Su tipo es `Marketplace`, `Lock` o `Conditional`. |
| Cuenta de custodia | Cuenta de protocolo determinista derivada del ID de red, el ID del depósito y la definición de activo. Nadie tiene una clave para ella. |
| Hashes de evidencia | Los hashes de evidencia pueden identificar facturas, resoluciones judiciales, mensajes, manifiestos de almacenamiento u otra evidencia fuera de la cadena. La evidencia en sí no se guarda en el registro del depósito en garantía. |

Los registros incluyen el vendedor, el comprador opcional, la definición de activo, el importe total, la cuenta de custodia, el estado del ciclo de vida, el tipo de comportamiento, el importe restante, la autoridad de liberación opcional, la marca de tiempo de vencimiento opcional, los hashes de evidencia, las condiciones, las marcas de tiempo y los detalles de resolución opcionales.

Los importes de un depósito en garantía deben ser cantidades numéricas positivas del activo y ajustarse a la especificación numérica de su definición. Mientras un depósito o un bloqueo está activo, las transferencias genéricas de activos no pueden vaciar la cuenta de custodia; las vías de salida de la custodia son las ISI de depósito en garantía que se describen más abajo. No se puede dar de baja una definición de activo mientras la use un depósito en garantía activo.

## Depósito en garantía de mercado {#marketplace-escrow}

El depósito en garantía para mercados coordina la liberación de un activo en la cadena con un flujo de pago o entrega fuera de la cadena.

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | Quién la envía | Efecto |
| --- | --- | --- |
| `OpenAssetEscrow` | Vendedor | Bloquea el activo numérico del vendedor en la custodia del protocolo y crea un registro de mercado `Open`. |
| `AcceptAssetEscrow` | Comprador | Registra al comprador y pasa de `Open` a `Accepted`. El vendedor no puede aceptar su propio depósito en garantía. |
| `MarkEscrowPaymentSent` | Comprador aceptado | Pasa de `Accepted` a `PaymentSent` después de que el comprador envíe el pago fuera de la cadena. |
| `ReleaseAssetEscrow` | Vendedor | Pasa de `PaymentSent` a `Released` y transfiere al comprador el importe completo del depósito en garantía. |
| `CancelAssetEscrow` | Vendedor | Pasa de `Open` o `Accepted` a `Cancelled` y devuelve los fondos al vendedor antes de que se marque el pago. |
| `OpenEscrowDispute` | Vendedor o comprador aceptado | Pasa de `Accepted` o `PaymentSent` a `Disputed` y añade hashes de evidencia. |
| `ResolveEscrowDispute` | Cuenta con `CanResolveEscrowDispute` | Pasa de `Disputed` a `Resolved` y reparte el importe entre el comprador y el vendedor. |

Los importes de la resolución de una disputa no pueden ser negativos, y `buyer_amount + seller_amount` debe ser igual al importe del depósito en garantía. Se permiten tramos de valor cero, pero el reparto completo debe cubrir todo el saldo bloqueado.

### Ejemplo de Rust {#rust-example}

Este ejemplo supone que las cuentas del vendedor y del comprador ya existen, que la definición de activo está registrada como numérica y que el vendedor tiene saldo suficiente. Cada cuenta paga su propia comisión de transacción. `submit` termina cuando la transacción es definitiva.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

Para leer el resultado, consulta [Consultas y eventos](#queries-and-events).

## Bloqueos genéricos de activos {#generic-asset-locks}

Los bloqueos de activos usan el mismo tipo de registro de custodia, pero no son ofertas entre comprador y vendedor. Bloquean fondos para una cuenta de destino y, de forma opcional, exigen una autoridad de liberación independiente para disponer de los fondos.

| ISI | Quién la envía | Efecto |
| --- | --- | --- |
| `OpenAssetLock` | Cuenta de origen | Bloquea un importe positivo, registra el destino como comprador del registro y fija el estado en `Locked`. |
| `DrawdownAssetLock` | Autoridad de liberación, o el destino si no hay autoridad de liberación definida | Transfiere al destino una parte o la totalidad de la custodia restante. |
| `CancelAssetLock` | Cuenta que creó el bloqueo | Cancela un bloqueo activo y devuelve el importe restante a esa cuenta. |
| `ExpireAssetLock` | Cualquier autoridad de transacción después de la fecha límite | Hace vencer un bloqueo cuando la hora del bloque alcanza `expires_at_ms` y devuelve el importe restante a la cuenta que lo creó. Un bloqueo sin `expires_at_ms` no puede vencer. |

`DrawdownAssetLock` y `CancelAssetLock` incluyen el importe restante que espera el firmante. Si otra transacción cambió antes el bloqueo, los importes difieren y la instrucción falla. Por eso un reintento no puede pagar dos veces.

`DrawdownAssetLock` mantiene el registro en `Locked` mientras quede algún importe. Cuando el importe restante llega a cero, el estado pasa a `DrawnDown` y el registro se cierra.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

Para un bloqueo con fecha límite, pasa `Some(expires_at_ms)` al crearlo. Después de ese momento, cualquier cuenta puede enviar `ExpireAssetLock::new(lock_id)`.

## Depósito en garantía condicional {#conditional-escrow}

Un depósito en garantía condicional bloquea fondos hasta que cuentas designadas, llamadas atestadores, confirman una lista de condiciones. Ninguna parte tiene que liberar los fondos a mano: la última atestación que cumple paga el importe completo al beneficiario.

| ISI | Quién la envía | Efecto |
| --- | --- | --- |
| `OpenConditionalEscrow` | Cuenta de origen | Bloquea un importe positivo y registra el beneficiario, las condiciones y la hora de vencimiento. El estado es `Locked`. |
| `AttestEscrowCondition` | Atestador designado por la condición | Registra un valor para la condición siguiente. La última condición libera el importe completo al beneficiario y establece `Released`. |
| `ExpireConditionalEscrow` | Cualquier autoridad de transacción después de la fecha límite | Devuelve el importe completo a la cuenta que lo abrió y establece `Expired`. |

<FlowScene name="conditionalEscrow">

1. La cuenta que abre el depósito bloquea los fondos en una cuenta de custodia por la que nadie puede firmar.
2. Cada atestador confirma su condición, en orden.
3. La última confirmación paga el importe completo al beneficiario.
4. Si antes se cumple la fecha límite, cualquiera puede activar la devolución a la cuenta que abrió el depósito.

</FlowScene>

Hay dos tipos de condición:

- `Oracle` designa un atestador, un número de secuencia y una comprobación. La comprobación es `Equals`, que compara un valor booleano, de texto o de cantidad, o `QuantityAtMost`, que acepta una cantidad hasta un límite.
- `Within` establece un intervalo de tiempo, contado desde el bloque que abre el depósito. Un depósito en garantía puede tener como máximo una.

Se aplican estas reglas:

- Un depósito en garantía tiene de 1 a 64 condiciones con ID únicos, y al menos una es `Oracle`. Puede incluir hasta 64 hashes de evidencia.
- Los números de secuencia empiezan en 1 y no tienen huecos. Los atestadores deben actuar en ese orden.
- Una atestación con un valor que no supera la comprobación se rechaza y no cambia nada.
- La fecha límite es `expires_at_ms` o el final del intervalo `Within`, lo que ocurra antes. Después de ella se rechazan las atestaciones.
- La cuenta que abre el depósito no puede cancelarlo ni modificarlo.

En este ejemplo, un almacén confirma la entrega y después un inspector informa de una temperatura de 8 grados como máximo:

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

Un depósito en garantía condicional también puede ser un tramo de una liquidación atómica. Consulta [Instrumentos financieros](/es/blockchain/financial-instruments.md#settlement).

## Bloqueos controlados por contratos {#contract-controlled-locks}

Un contrato inteligente puede mantener un bloqueo que solo él puede mover. El pagador firma una llamada al contrato, y el contrato crea el bloqueo en la misma transacción. Después, ni el pagador ni el destino pueden disponer del bloqueo, cancelarlo ni hacerlo vencer directamente: cada cambio debe proceder del mismo contrato desplegado.

Los contratos de Kotodama usan estas funciones:

| Función | Efecto |
| --- | --- |
| `ledger::asset_lock::open` | Bloquea un importe con una clave que elige el contrato. |
| `ledger::asset_lock::drawdown` | Paga al destino una parte o la totalidad del importe restante. |
| `ledger::asset_lock::cancel` | Devuelve el importe restante al pagador. |
| `ledger::asset_lock::expire` | Devuelve el importe restante después de `expires_at_ms`. |

`release_until_ms` fija el último momento en que el contrato puede pagar. `cancel_not_before_ms` fija el primer momento en que puede cancelar. Ambos quedan fijados cuando se crea el bloqueo. Las ISI correspondientes, como `OpenControlledAssetLockV1`, se rechazan cuando una cuenta las envía fuera de una llamada a contrato.

## Disputas {#disputes}

Un depósito en garantía para mercados puede entrar en disputa desde `Accepted` o `PaymentSent`. Solo el vendedor o el comprador registrados pueden abrir la disputa. Para resolverla se necesita `CanResolveEscrowDispute`, concedido directamente a la cuenta que resuelve o heredado mediante un rol.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## Uso de los SDK {#sdk-usage}

Los SDK cubren distintas partes del depósito en garantía nativo. Rust tiene el modelo de datos tipado completo.

| SDK | Interfaz que debes usar | Alcance |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Todas las instrucciones, consultas y eventos de depósitos en garantía y bloqueos. |
| [Python](#python-asset-locks) | Métodos de `TransactionDraft` y utilidades `*_and_wait` del cliente | Bloqueos genéricos de activos y depósito en garantía condicional, además de consultas de registros. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | Funciones `build*Instruction` y `compileKotodamaProgram` de `@iroha/iroha-js/kotodama-compiler` | Depósito en garantía condicional, cancelación de bloqueos de activos y llamadas de depósito en garantía dentro de contratos de Kotodama. |
| [Kotlin / JVM](#kotlin-and-jvm) | Clases `InstructionTemplate` en `org.hyperledger.iroha.sdk.core.model.instructions` | Depósito en garantía de mercado. |
| [Swift / iOS](#swift-and-ios) | Utilidades `NativeEscrowInstructionBuilders` e `IrohaSDK.build*Escrow*` | Depósito en garantía de mercado y cancelación de bloqueos de activos. |

Los ejemplos siguientes se centran en la construcción de instrucciones. La financiación de cuentas, la gestión de firmas y el envío de transacciones siguen el flujo normal de cada SDK.

### Rust SDK {#rust-sdk}

Usa el SDK de Rust cuando necesites cobertura nativa completa o compatibilidad con consultas y eventos. Los ejemplos anteriores muestran la liberación en un mercado, la disposición de un bloqueo genérico, la liberación condicional y la resolución de disputas con `iroha::data_model::isi::escrow`.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` requiere el permiso `CanReadAllLedgerData`. Un vendedor o comprador que no lo tenga puede usar `FindAssetEscrowsBySeller` o `FindAssetEscrowsByBuyer` para sus propios registros.

### Bloqueos de activos en Python {#python-asset-locks}

El SDK de Python ofrece utilidades específicas para los bloqueos genéricos de activos. Úsalas para pagos por hitos, disposiciones por parte de una autoridad de liberación, cancelación por la cuenta que creó el bloqueo y devoluciones por vencimiento. La configuración del cliente selecciona la red, y `fee_payment` define quién paga la comisión.

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

Para un bloqueo entre dos partes, omite `release_authority`; la cuenta de destino puede entonces enviar `drawdown_asset_lock`. Si omites `expected_remaining_amount` en una disposición, el cliente lee primero el registro y usa su valor actual. `cancel_asset_lock_and_wait` siempre exige ese argumento.

Para el depósito en garantía condicional, usa `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` y `expire_conditional_escrow_and_wait`. Construye las condiciones con `OracleCondition` y `DeadlineCondition` de `iroha_python.settlement`.

### Kotodama en JavaScript y TypeScript {#javascript-and-typescript-kotodama}

El SDK de JavaScript construye directamente las instrucciones de depósito en garantía condicional:

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` construye la devolución posterior a la fecha límite, y `buildCancelAssetLockInstruction` cancela un bloqueo genérico de activos.

Para el depósito en garantía de mercado, compila un contrato de Kotodama que llame a `ledger::escrow`:

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

Las demás funciones son `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` y `resolve_dispute`. El [ejemplo de depósito en garantía nativo](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) cubre todo el ciclo de vida en un mercado.

El compilador genera los metadatos de acceso de cada punto de entrada a partir de sus operaciones, por lo que el código fuente no incluye indicaciones de acceso. Cada punto de entrada `kotoage` nombra una política `authorize(...)`. Invocar el punto de entrada no otorga los permisos del libro mayor que necesita cada operación de depósito en garantía; esos permisos se comprueban por separado.

### Kotlin y JVM {#kotlin-and-jvm}

El SDK de Kotlin/JVM modela el depósito en garantía nativo como plantillas de instrucciones personalizadas. Cada plantilla valida los campos obligatorios y expone el mapa canónico de argumentos que usa el constructor de transacciones.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Quienes programan en Java para Android pueden usar los constructores `NativeEscrowInstructions.*` equivalentes del artefacto de Android.

### Swift e iOS {#swift-and-ios}

El SDK de Swift construye las instrucciones de depósito en garantía como cargas útiles JSON de Norito. Usa `NativeEscrowInstructionBuilders` directamente, o llama a la función auxiliar equivalente `IrohaSDK.build*Escrow*` si tu aplicación ya tiene una instancia de `IrohaSDK`.

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` cancela un bloqueo genérico de activos. El token de permiso para resolver disputas está disponible como `NativeEscrowPermissions.canResolveEscrowDispute`.

## Consultas y eventos {#queries-and-events}

Usa las consultas de depósitos en garantía para páginas de estado, tareas de conciliación y herramientas de soporte:

| Consulta | Propósito | Quién puede ejecutarla |
| --- | --- | --- |
| `FindAssetEscrowById` | Leer un depósito en garantía o un bloqueo por `EscrowId`. | Titular de `CanReadAllLedgerData` |
| `FindAssetEscrows` | Listar los registros de depósitos en garantía y bloqueos. | Titular de `CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | Listar registros por `AssetEscrowStatus`. | Titular de `CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | Listar los registros abiertos por un vendedor o por la cuenta que creó un bloqueo. | Ese vendedor |
| `FindAssetEscrowsByBuyer` | Listar los depósitos en garantía de mercado aceptados por un comprador, o los bloqueos y depósitos condicionales que pagan a un destino. | Ese comprador |
| `FindAssetEscrowsByAssetDefinitionV1` | Listar todos los depósitos en garantía que contienen una definición de activo. | Propietario de la definición de activo |

Antes de la primera consulta `FindAssetEscrowsByAssetDefinitionV1`, el propietario envía una vez `InitializeAssetEscrowReadScopeV1` para esa definición de activo.

`EscrowEventFilter` puede suscribirse a eventos de depósitos en garantía y bloqueos por ID de depósito, vendedor, comprador, estado y máscara del conjunto de eventos. La familia de eventos incluye `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` y `Resolved`. Una disposición de un bloqueo emite `Released`.

## Notas operativas {#operational-notes}

- Guarda las facturas grandes, los registros de chat, las resoluciones judiciales o los paquetes de auditoría fuera del registro del depósito en garantía y adjunta sus hashes como evidencia.
- Deriva `EscrowId` de forma estable en las aplicaciones, para que los reintentos no puedan crear depósitos en garantía duplicados para la misma oferta.
- Concede `CanResolveEscrowDispute` solo a las cuentas o los roles que gestionan el proceso de disputas.
- Trata la verificación de los pagos fuera de la cadena como política de la aplicación. Iroha registra la custodia y las transiciones del ciclo de vida; no verifica por sí mismo los sistemas de pago fiduciarios o externos.
