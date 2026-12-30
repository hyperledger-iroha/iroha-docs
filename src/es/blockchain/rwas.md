---
translation_locale: es
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Activos del mundo real {#real-world-assets}

Los activos del mundo real (RWA) modelan activos externos a la cadena cuya propiedad o control se registra en la cadena. En Iroha, un RWA es un lote registrado en el libro mayor con un identificador generado, una cuenta propietaria, una cantidad, metadatos comerciales, procedencia y controles opcionales del ciclo de vida.

::: warning

El ejecutor predeterminado rechaza todas las instrucciones de RWA, también en el bloque génesis. En una red que lo use puedes leer datos de RWA, pero las consultas no devuelven nada porque nadie puede registrar un lote. Para usar RWA, una red debe instalar un [ejecutor](/es/blockchain/permissions.md#runtime-validators) que admita `RwaInstructionBox`. En el resto de esta página se describe lo que hacen las instrucciones en una red así.

:::

Para representar un activo externo a la cadena en una red con el ejecutor predeterminado, usa un [activo numérico](/es/blockchain/assets.md) para una cantidad divisible, un [NFT](/es/blockchain/nfts.md) para un elemento único o un [bono](/es/blockchain/financial-instruments.md#bonds) para deuda.

Los RWA son distintos de los saldos de activos numéricos:

- un activo numérico es un saldo fungible que pertenece a una cuenta
- un NFT es un registro único en la cadena con un solo propietario
- un RWA es un lote que puede incluir metadatos comerciales, cantidad, retenciones, congelaciones, estado de canje, procedencia y política de controladores

Usa RWA cuando el libro mayor deba representar un lote concreto externo a la cadena y no solo un saldo fungible.

## Lote de RWA {#rwa-lot}

Un lote de RWA contiene:

- `id`: el identificador canónico generado del RWA, que se muestra como `<hash>$<domain>`
- `owned_by`: la cuenta que es propietaria del lote actualmente
- `quantity`: la cantidad pendiente que representa el lote
- `spec`: especificación de la cantidad, como la escala decimal
- `primary_reference`: la referencia principal externa a la cadena: recibo, certificado, factura o registro
- `status`: texto opcional del estado comercial
- `metadata`: campos JSON compactos que se usan para el contexto comercial y la indexación
- `parents`: lotes de origen de los que se deriva este lote
- `controls`: cuentas controladoras, roles controladores y operaciones de controlador habilitadas
- `is_frozen` y `held_quantity`: estado del ciclo de vida que aplica el entorno de ejecución

Mantén compacta la carga útil en la cadena. Guarda fuera de la WSV los documentos legales grandes, los informes de inspección y los paquetes de auditoría, y pon en los metadatos del RWA un resumen criptográfico, una URI, una ruta de SoraFS o una referencia a un manifiesto.

## Identificadores {#identifiers}

`RegisterRwa` no acepta un `id` elegido por quien hace la llamada ni un campo `owner`. La autoridad de la transacción pasa a ser la cuenta `owned_by` inicial, y el entorno de ejecución genera el `RwaId` en el dominio de destino.

La forma de texto de un ID de RWA es:

```text
<generated-hash>$<domain>
```

Por ejemplo:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Las aplicaciones deberían guardar su identificador comercial en `primary_reference` o en `metadata`, y obtener después el `RwaId` generado a partir de `RwaEvent::Created`, `FindRwas`, `/v1/rwas` o el conjunto de rutas del explorador, una vez confirmada la transacción.

## Ciclo de vida {#lifecycle}

Entre los flujos de trabajo habituales con RWA están:

| Operación | Comportamiento |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Crea en un dominio un lote con ID generado; la autoridad de la transacción pasa a ser `owned_by`. |
| `TransferRwa` | Mueve una cantidad a otra cuenta. Una transferencia completa puede cambiar `owned_by`. Una transferencia parcial crea un lote hijo independiente con un ID generado. |
| `HoldRwa` | Reserva una cantidad. Requiere un controlador configurado y `hold_enabled`. |
| `ReleaseRwa` | Libera la cantidad retenida. Requiere un controlador configurado y `hold_enabled`. |
| `FreezeRwa` | Bloquea las operaciones ordinarias del propietario. Requiere un controlador configurado y `freeze_enabled`. |
| `UnfreezeRwa` | Vuelve a habilitar las operaciones ordinarias del propietario. Requiere un controlador configurado y `freeze_enabled`. |
| `RedeemRwa` | Resta de forma permanente una cantidad de la circulación. Pueden enviarla el propietario o un controlador cuando `redeem_enabled` es verdadero. |
| `MergeRwas` | Combina cantidades de lotes padre con el mismo dominio y la misma especificación en un lote hijo generado. El hijo no tiene controles. |
| `ForceTransferRwa` | Mueve una cantidad mediante un flujo de controlador. Requiere un controlador configurado y `force_transfer_enabled`. |
| `SetRwaControls` | Sustituye la política de control del lote. Requiere ser el propietario o un controlador. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Actualiza los metadatos del lote. Requiere ser el propietario o un controlador; los lotes congelados requieren un controlador. |

La cantidad retenida no se puede transferir, combinar, canjear ni transferir de forma forzosa. Mientras un lote está congelado, solo un controlador puede transferirlo, combinarlo o canjearlo.

No existe una instrucción `UnregisterRwa`. Retira un lote externo a la cadena con `RedeemRwa` cuando la cantidad representada se entregue, se consuma, se liquide o salga de circulación de otra manera.

## Metadatos y controles {#metadata-and-controls}

Usa los metadatos para datos compactos que ayuden a las aplicaciones a identificar y verificar el lote:

- clase de activo, emisor, custodio o referencia de registro
- identificadores de almacén, cámara de custodia, ISIN, factura o certificado
- hashes de contenido de atestaciones y documentos legales
- rutas de SoraFS o referencias a manifiestos para paquetes de evidencia más grandes
- vencimiento, jurisdicción o etiquetas de cumplimiento que usan los servicios externos a la cadena

`RwaControlPolicy` tiene estos campos:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

Las cuentas y los roles controladores solo pueden realizar las operaciones que habilitan los indicadores booleanos correspondientes. La política no tiene una lista de permitidos para las transferencias.

## Consultas, eventos y API {#queries-events-and-apis}

Usa [`FindRwas`](/es/reference/queries.md#assets-nfts-and-rwas) para enumerar los lotes de RWA registrados. Las aplicaciones que necesiten actualizaciones en vivo pueden suscribirse a los [eventos de datos `Rwa`](/es/blockchain/filters.md#data-event-filters) de creación, cambio de propietario, división, combinación, canje, congelación, descongelación, retención, liberación, transferencia forzosa, cambio de controles y metadatos.

Torii expone rutas del estado de la cadena, como `/v1/rwas` y `/v1/rwas/query`, y rutas del explorador, como `/v1/explorer/rwas` y `/v1/explorer/rwas/{rwa_id}`, cuando esa familia de rutas está habilitada. Es preferible que los clientes generados usen el documento [`/openapi.json`](/es/reference/torii-endpoints.md#common-endpoints) en vivo para conocer la forma exacta de las respuestas que expone un nodo.

### Pruébalo en Taira {#try-it-on-taira}

Comprueba si la red pública Taira tiene lotes de RWA registrados actualmente:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Muestra las rutas de RWA que expone el documento OpenAPI en vivo de Taira:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Es normal que `items` aparezca vacío cuando la red no tiene lotes. El registro, la transferencia, la retención, la congelación y el canje son transacciones firmadas.

## Pruébalo {#try-it}

Los ejemplos siguientes usan los elementos del SDK de Python de [Configuración compartida](/es/guide/tutorials/python.md#shared-setup). Sustituye los ID de cuenta, las claves privadas y los ID de lote generados por valores de tu propia red antes de enviar una transacción. Los ejemplos que cambian el libro mayor solo funcionan en una red cuyo ejecutor admita instrucciones de RWA.

Comparten dos elementos auxiliares. `NETWORK_ID` y `CHAIN_DISCRIMINANT` identifican tu red, y `authority_fee_payment` hace que la cuenta firmante pague la comisión:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### Descubrir las rutas de la API de RWA {#discover-rwa-api-routes}

Este ejemplo de solo lectura pregunta a un nodo de Torii en ejecución qué rutas de RWA para aplicaciones están habilitadas:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Si la lista está vacía, es posible que el nodo admita instrucciones y consultas de RWA mediante otras API de Torii, pero no expone la familia opcional de rutas JSON.

### Registrar un recibo de almacén {#register-a-warehouse-receipt}

Usa un borrador cuando una acción comercial deba convertirse en una única transacción firmada. El número de recibo comercial va en `primary_reference`; el ID del libro mayor se genera después de que se confirme la transacción.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Después de que se confirme la transacción, enumera los lotes que son propiedad de la cuenta para encontrar el ID del RWA generado:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Los nodos que habilitan las rutas del explorador también pueden devolver la referencia comercial:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Verificar una inspección y repartir las comisiones {#verify-an-inspection-and-split-fees}

Usa un recibo nuevo y un nodo con el explorador habilitado. En una sola transacción, Alice paga dos unidades de `ROSE_ASSET` al creador y una al intermediario y transfiere las 100 unidades del lote a Bob. Reserva fondos aparte para las tarifas de red.

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

El ejemplo simula al inspector. Para una entrega real, guarda el informe y la declaración firmada fuera de la cadena y obtén la clave pública del inspector por un canal independiente. El cliente verifica la firma. El registro conserva el resumen criptográfico.

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

Tras `Applied`, comprueba el propietario, el resumen y ambos abonos de la transacción. Si se agota el tiempo, consulta el hash mostrado antes de reintentar.

### Transferir con una retención temporal {#transfer-with-a-temporary-hold}

Usa el ID de RWA generado que devuelve la cadena. Este ejemplo supone que `alice` es la propietaria y que también está configurada como controladora con `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

Envía `ReleaseRwa` cuando el proceso externo a la cadena termine correctamente:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Añadir controles y metadatos de auditoría {#add-controls-and-audit-metadata}

Los controles y los metadatos son independientes. Usa los controles para la política de controladores, y los metadatos para los datos que las aplicaciones o los auditores necesiten mostrar:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### Canjear o dar de baja una cantidad {#redeem-or-retire-quantity}

Envía `RedeemRwa` cuando el activo externo representado se entregue, se consuma, se retire o salga de circulación de otra manera. Esta instrucción resta del lote, de forma permanente, la cantidad enviada. El lote debe tener `redeem_enabled`. El firmante debe ser el propietario o un controlador.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Congelar durante una revisión de cumplimiento {#freeze-during-compliance-review}

Envía `FreezeRwa` cuando una revisión externa a la cadena deba bloquear las operaciones ordinarias del propietario. El firmante debe ser un controlador. El lote debe tener `freeze_enabled`.

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

Envía `UnfreezeRwa` cuando se supere la revisión:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### Factura por cobrar {#invoice-receivable}

Representa una factura como un lote de RWA guardando el número de factura en `primary_reference` y en los metadatos. Después del registro, usa el ID generado para la transferencia y el canje.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Cuando la cuenta por cobrar se financie o se pague, usa el ID generado del lote de la factura:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Canjea el importe representado después de la liquidación fuera de la cadena:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Retiro de créditos de carbono {#carbon-credit-retirement}

Envía `RedeemRwa` para retirar de la circulación los créditos de carbono reclamados. Guarda en los metadatos el certificado externo o la prueba del registro:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### Fusionar dos lotes {#merge-two-lots}

Combina lotes cuando se consoliden dos posiciones externas a la cadena. Los lotes padre deben estar en el mismo dominio y usar la misma especificación de cantidad. El entorno de ejecución genera el ID del lote hijo.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

Para ver el ejemplo completo de transacciones en Python, consulta [Activos del mundo real](/es/guide/tutorials/python.md#real-world-assets).

## Documentos relacionados {#related-docs}

- [Activos](/es/blockchain/assets.md)
- [Metadatos](/es/blockchain/metadata.md)
- [Instrucciones especiales de Iroha](/es/blockchain/instructions.md)
- [Consultas](/es/reference/queries.md#assets-nfts-and-rwas)
- [Endpoints de Torii](/es/reference/torii-endpoints.md#app-and-sora-route-families)
