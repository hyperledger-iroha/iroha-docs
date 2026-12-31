---
translation_locale: es
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Depósito en garantía nativo de activos {#native-asset-escrow}

## Resultado {#outcome}

Elige entre un depósito en garantía para mercados y un bloqueo de activos vinculado a un destino, ejecuta el ciclo de vida tipado actual con Rust o Python, vincula cada reintento sobre un bloqueo al importe restante que hayas observado realmente y compila la interfaz nativa de depósito en garantía de Kotodama desde JavaScript.

## Requisitos previos {#prerequisites}

- Una definición de activo numérica y una cuenta que abra el depósito o venda y que tenga cantidad suficiente.
- Una cuenta I105 de clave única con fondos para cada parte que envíe un paso. Cada parte paga la comisión de red de sus propias transacciones.
- El SDK actual de Rust o Python del commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` de Iroha.
- Para el ejemplo del compilador de JavaScript, Node.js 24, un paquete `@iroha/iroha-js` compilado en local y su `iroha_js_host` nativo; sigue la [preparación del SDK de JavaScript desde el código fuente](/es/guide/tutorials/javascript.md#build-from-source). Las compilaciones para navegador deben proporcionar `compilerUrl` en lugar de cargar el host nativo.
- Una red local generada de [Iniciar Iroha](/es/get-started/launch-iroha.md), u otra red en la que las partes tengan el activo. Los propietarios de activos pueden usar el ciclo de vida ordinario cuando la política de su activo lo permita. Resolver una disputa requiere el permiso global `CanResolveEscrowDispute`.

El depósito en garantía para mercados modela el vendedor, el comprador, el pago fuera de la cadena y la liberación. Los bloqueos genéricos indican un destino y, de forma opcional, una autoridad de liberación distinta; admiten disposiciones parciales, cancelación y vencimiento.

## Pasos {#steps}

### 1. Completar un depósito en garantía de mercado con Rust {#_1-complete-a-marketplace-escrow-with-rust}

Esta función recibe ID tipados y clientes reales. Abre el depósito en garantía por 40 unidades, permite que el comprador acepte y marque el pago fuera de la cadena, y después permite que el vendedor libere la custodia. Cada envío indica mediante `FeePaymentIntent` que la autoridad paga la comisión, y `submit` devuelve el control cuando la transacción está en Applied.

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` deriva un ID de depósito en garantía de un nombre. El libro mayor administra la cuenta de custodia. Conceder un token normal de transferencia de activos no permite vaciar la custodia activa fuera del ciclo de vida del depósito en garantía.

### 2. Crear un bloqueo genérico y disponer de una parte con Python {#_2-open-and-partially-draw-a-generic-lock-with-python}

La autoridad de liberación consulta el registro nativo firmado antes de disponer de los fondos. Pasar ese `remaining_amount` exacto proporciona concurrencia optimista: una solicitud paralela obsoleta se rechaza en lugar de descontar dos veces de la custodia.

Crea el cliente para una red exacta, como en el [tutorial de Python](/es/guide/tutorials/python.md):

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

La función recibe ese cliente, los ID de cuenta de las partes y los bytes sin procesar de sus claves privadas. El SDK deriva el ID del depósito en garantía en el libro mayor calculando el hash del texto de `escrow_id`.

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

La cuenta firmante paga la comisión salvo que pases un `fee_payment`.

El SDK de Python puede hacer la consulta de forma automática cuando se omite `expected_remaining_amount`, pero pasar el valor observado hace visible en el código de la aplicación la condición económica previa que se firma.

En los flujos de bloqueo de Rust, los constructores actuales también exigen el importe observado:

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` recibe tres valores; `CancelAssetLock::new` recibe dos. Ambas rechazan la solicitud cuando el bloqueo contiene un importe distinto.

### 3. Compilar la interfaz de depósito en garantía de Kotodama desde JavaScript {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript no necesita inventar instrucciones nativas no tipadas. El compilador actual expone las funciones incorporadas de custodia del libro mayor de la blockchain a Kotodama; el despliegue sigue luego [Construir y desplegar un contrato inteligente](./smart-contracts.md). El punto de entrada `open_offer` es `authorize(Admin)`, por lo que el ejecutor exige que quien lo invoque tenga `CanUseContractPermission` para la dirección desplegada y `permission: "Admin"`.

Guarda esto como `native_escrow.ko`:

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

Guarda lo siguiente como `compile-native-escrow.mjs` y úsalo para compilar ese mismo código fuente desde Node.js:

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

Ejecútalo desde el entorno del paquete compilado desde el código fuente que se describe en los requisitos previos:

```bash
node ./compile-native-escrow.mjs
```

## Verificar {#verify}

En un depósito en garantía para mercados, consulta `FindAssetEscrowById` y las tenencias de activos de ambas partes después de la liberación. El registro debe estar en `Released`, indicar el comprador que aceptó y no mostrar custodia restante. En el bloqueo de Python anterior, conserva el ID devuelto y repite la consulta firmada:

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

Consulta también la tenencia de activos del destino y confirma que ha aumentado en cuatro unidades. Un recibo de transacción sin el registro del depósito en garantía y sin el estado posterior del destino es una verificación incompleta.

## Solución de problemas {#troubleshooting}

- `Not permitted` al abrir suele significar que la autoridad no puede transferir el activo seleccionado a la custodia. La resolución de disputas tiene su propio control global, `CanResolveEscrowDispute`.
- `asset lock remaining amount changed since the drawdown was prepared` (o `...since the cancellation was prepared`) es un conflicto de concurrencia optimista. Vuelva a consultar el registro, decida si la otra retirada/cancelación fue intencionada, y firme una nueva instrucción únicamente si el nuevo estado es aceptable.
- Solo la autoridad de liberación configurada puede disponer de un bloqueo de confianza. El destino no puede liberarlo por el mero hecho de que vaya a recibir los fondos.
- La liberación en un mercado solo es válida después de la aceptación y del estado de pago enviado; la cancelación se limita a los estados anteriores del ciclo de vida.
- El vencimiento usa la hora autoritativa del libro mayor. No tomes el fin de un tiempo de espera del reloj local como prueba de que `ExpireAssetLock` funcionará.
- Un fallo de comisión corresponde a la parte que envía ese paso del ciclo de vida. Añade fondos por separado al comprador, al vendedor o a la cuenta que abrió el depósito, y a la autoridad de liberación.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Modelo de instrucciones del depósito en garantía nativo en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Pruebas de integración del depósito en garantía nativo en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Métodos de depósito en garantía del cliente de Python en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Ejemplo de depósito en garantía nativo de Kotodama en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Depósito en garantía nativo de activos](/es/blockchain/escrow.md)
- [Activos fungibles](./fungible-assets.md)
- [Permisos y roles](./permissions-and-roles.md)
