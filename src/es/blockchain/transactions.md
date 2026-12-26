---
translation_locale: es
translation_source: /blockchain/transactions.md
translation_source_hash: 7381d8d8b210157ea5e9e4689570f44a5a83682dfd5f7768fe8c8a632ba559e4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Transacciones {#transactions}

Una **transacción** es una solicitud firmada para ejecutar trabajo en la blockchain. La carga útil ejecutable adopta una de estas formas:

| Variante de `Executable` | Contenido |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | Una secuencia ordenada de [instrucciones](./instructions.md) |
| `ContractCall` | Una llamada a un punto de entrada de un contrato desplegado |
| `Batch` | Una combinación ordenada de instrucciones y llamadas a contratos |
| `Ivm` | Bytecode de IVM que se ejecuta una vez y no se despliega |
| `IvmProved` | Bytecode de IVM con una prueba de su ejecución. La red no lo acepta: la cola rechaza todas las transacciones de este tipo |

Consulta [Contratos inteligentes](./smart-contracts.md) para conocer el modelo actual de ejecución de contratos.

Una transacción es atómica. Todas sus instrucciones y llamadas a contratos surten efecto juntas, en orden, o no lo hace ninguna.

Las transacciones realizan trabajo ejecutable o que cambia el estado. La inspección de solo lectura usa consultas firmadas o endpoints públicos de lectura y no crea una transacción.

Una transacción admitida en un bloque confirmado se almacena con el resultado de su ejecución, incluido un rechazo durante la ejecución. Las solicitudes rechazadas antes de la admisión en un bloque, como un sobre no válido o una transacción que la cola rechaza, no se almacenan en ningún bloque.

## Qué contiene una transacción {#what-a-transaction-contains}

El remitente firma todos estos campos, así que nadie puede cambiarlos por el camino:

| Campo | Significado |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | El `NetworkId`, derivado del bloque génesis. Una transacción firmada para una red no es válida en ninguna otra, aunque ambas usen el mismo ID de cadena |
| `authority` | La cuenta que envía la transacción y cuyos permisos se aplican |
| `creation_time_ms` | Cuándo creó el cliente la transacción |
| `time_to_live_ms` | Cuánto tiempo puede esperar la transacción. Después vence. Obligatorio, y de un día como máximo de forma predeterminada |
| `nonce` | Un número opcional que diferencia dos transacciones que, sin él, serían iguales |
| `instructions` | La carga útil ejecutable |
| `fee_payment` | Quién paga las comisiones y el máximo que acepta pagar |
| `metadata` | [Metadatos](./metadata.md) opcionales |
| `attachments` | Pruebas opcionales que usan las instrucciones |

`fee_payment` indica la autoridad o un programa de patrocinio del libro mayor. Puede fijar un cobro máximo para cada tipo de comisión y contiene el límite de gas, que es obligatorio cuando la transacción ejecuta un contrato o bytecode de IVM. La firma cubre este límite, así que una transacción nunca puede costar más de lo que aceptó su remitente. Las claves de metadatos `fee_sponsor`, `gas_limit` y `gas_asset_id` se rechazan.

Una cuenta controlada por una sola clave firma una vez. Una cuenta con una política multifirma lleva las firmas de suficientes miembros para cumplir la política.

La red limita el tamaño de cada transacción. Los valores predeterminados son parámetros en la cadena que la gobernanza puede cambiar:

| Parámetro | Valor predeterminado |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 día |

## Qué le ocurre a una transacción {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. Un nodo acepta la transacción y la pone en cola.
2. Un validador la toma de la cola y la incluye en un bloque.
3. Si se completan todas las instrucciones, la transacción se aprueba.
4. Si falla una instrucción, la transacción se rechaza y no cambia nada, salvo por la comisión que corresponda.
5. Si espera más que su tiempo de vida, vence y nunca se ejecuta.

</FlowScene>

| Estado | Significado |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | Un nodo aceptó la transacción, que espera un bloque |
| `Expired` | Esperó más que su tiempo de vida y no se ejecutará |
| `Approved` | Se ejecutó correctamente en un bloque |
| `Rejected` | Se ejecutó en un bloque y falló. No cambió nada, salvo por la comisión que corresponda, y el motivo queda almacenado |

Una transacción es definitiva cuando se confirma su bloque, y las consultas ven sus efectos cuando el bloque se aplica. Tanto `submit_transaction_and_wait` del cliente de Rust como `iroha tx status --wait` esperan a ese momento. Una solicitud HTTP aceptada solo significa que un nodo puso la transacción en cola.

Para mover activos preservando la privacidad, consulta [Transacciones anónimas](./anonymous-transactions.md). Las transacciones anónimas usan notas de activos blindados, compromisos criptográficos, anuladores y pruebas de conocimiento cero en lugar de cambios públicos de saldo entre cuentas.

Para obtener evidencia de prueba sobre determinados efectos de ejecución transparentes, consulta [FastPQ](./fastpq.md). FastPQ consume los testigos de ejecución después de la ejecución normal de las transacciones y construye lotes de pruebas deterministas para las transiciones de estado admitidas.

## Pruébalo en Taira {#try-it-on-taira}

Usa las rutas del explorador para inspeccionar bloques y estados de transacciones recientes de la red pública Taira sin una cuenta firmante:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

El explorador escribe un hash como `hash:<HEX>#<CHECKSUM>`. La ruta de detalle acepta solo la parte hexadecimal, que también es lo que muestran la CLI y los SDK:

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Esto sigue siendo de solo lectura. Para enviar una transacción se necesita un sobre Norito firmado para la red Taira, el pago de una comisión y una cuenta de Taira con fondos del faucet.

Para los ejemplos en Taira que pagan comisiones, guarda la utilidad del faucet de [Obtener XOR de la red de pruebas en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) como `taira_faucet_claim.py` y proporciona primero fondos al firmante mediante el faucet público:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

curl -fsS https://taira.sora.org/v1/accounts/faucet/puzzle | jq .
python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

Si la ruta del problema de prueba de trabajo o la de reclamación del faucet devuelve `502`, espera y vuelve a intentarlo antes de depurar la propia transacción.

Después, envía una transacción pequeña. `--fee-payer authority` indica que la cuenta firmante paga la comisión. La CLI pide una cotización al nodo, firma la transacción y espera hasta que se aplica:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

Consulta [Enviar y verificar transacciones](/es/cookbook/submit-and-verify-transactions.md) para ver la receta completa.

## Transacciones sin conexión {#offline-transactions}

Iroha tiene dos flujos de trabajo para transacciones sin conexión:

- La **firma sin conexión** crea una transacción firmada normal mientras el dispositivo que firma está desconectado. La transacción no se procesa hasta que un cliente en línea envía el sobre firmado a Torii, así que sigue necesitando el ID de red, la autoridad, los permisos, las comisiones y la duración de la transacción correctos.
- El **efectivo sin conexión de Kagemusha** carga dinero en una billetera mientras está en línea, permite que dos billeteras se paguen entre sí mientras ambas están desconectadas y devuelve más tarde el dinero al libro mayor. El libro mayor no puede ver un pago sin conexión hasta que una billetera vuelve a conectarse. Este flujo de trabajo está implementado, pero todavía no está cualificado para dinero real. Consulta [Pagar sin conexión](/es/blockchain/payments.md#pay-offline).

## Crear una transacción {#create-a-transaction}

Este es un ejemplo de creación de una transacción nueva con la instrucción `Grant`. En esta transacción, Mouse concede a Alice el rol indicado (`role_id`). Consulta [el ejemplo completo](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` procede de la configuración del cliente. En una aplicación, usa el cliente del [tutorial de Rust](/es/guide/tutorials/rust.md), que también cotiza la comisión y envía la transacción.
