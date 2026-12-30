---
translation_locale: es
translation_source: /blockchain/transactions.md
translation_source_hash: 4a8623105d3a3852421bdfeca9a8cdae90aa1b0668afc5601b63eba4dbd8947b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Transacciones {#transactions}

Una transacción es una solicitud firmada para ejecutar trabajo en la blockchain. La carga ejecutable puede ser una secuencia ordenada de [instrucciones](./instructions.md), una llamada a contrato, IVM bytecode, o una ejecución IVM comprobada. Véase [Contratos Inteligentes](./smart-contracts.md) para el modelo actual de ejecución de contratos.

Las transacciones realizan trabajos ejecutables o que cambian el estado. La inspección de solo lectura utiliza consultas firmadas o puntos finales públicos de lectura API y no crea una transacción.

Una transacción admitida en un bloque comprometido se almacena con su resultado de ejecución, incluida una rechazo de ejecución. Las solicitudes rechazadas antes de la admisión en el bloque, como un contenedor de datos inválido o una transacción rechazada por la cola, no se almacenan en un bloque.

Para el movimiento de activos que preserva la privacidad, vea [Transacciones anónimas](./anonymous-transactions.md). Las transacciones anónimas utilizan notas de activos protegidas, compromisos, anuladores y pruebas de conocimiento cero en lugar de cambios públicos de saldo de cuenta a cuenta.

Para pruebas de evidencia sobre efectos de ejecución transparentes seleccionados, consulte [FastPQ](./fastpq.md). FastPQ consume testigos de ejecución después de la ejecución normal de la transacción y construye lotes de prueba deterministas para transiciones de estado compatibles.

Con tres hojas, el último hash sube sin cambios. El verificador necesita un solo hash hermano y debe autenticar tanto la raíz como el número de hojas. Guardar los hashes intermedios en caché reduce el trabajo en pruebas posteriores. Compruebe por separado el resultado de la ejecución.

En memoria, `MerkleTree` marca los nodos ausentes con `None`. Incluso una posición vacía ocupa memoria. El árbol nunca sustituye un nodo ausente por un hash de ceros. Si faltan ambos hijos, omite el cálculo del hash del nodo padre.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Pruébalo en Taira {#try-it-on-taira}

Usa las rutas del explorador para inspeccionar los bloques públicos recientes Taira y los estados de las transacciones sin una cuenta de firma:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?page=1&per_page=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?page=1&per_page=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

Para seguir una transacción que su aplicación envió anteriormente, copie el `hash` de la lista e inspeccione la ruta de detalle del explorador:

```bash
TX_HASH='<transaction-hash>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Esto sigue siendo de solo lectura. Enviar una transacción requiere un sobre Norito firmado, los identificadores correctos de cadena y de red, un pagador explícito de comisiones y una cuenta de Taira con fondos obtenidos del servicio de fondos de prueba.

Para los ejemplos de Taira que pagan comisiones, asigne fondos al firmante mediante el flujo preparado del servicio de fondos de prueba en [Obtener XOR de testnet en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) y, después, compruebe el saldo del activo de comisiones:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET="$(
  curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
    | jq -er '.asset_definition_id'
)"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

Si una ruta del servicio de fondos de prueba devuelve `502`, espere y vuelva a intentarlo antes de depurar la propia transacción.

Después, seleccione el pagador de comisiones al enviar la transacción. Con `--fee-payer authority`, paga la cuenta firmante, y la CLI indica la comisión exacta en el activo de comisiones de Taira antes de firmar:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

## Transacciones sin conexión {#offline-transactions}

Iroha tiene dos flujos de trabajo de transacciones fuera de línea:

- La firma fuera de línea crea una transacción firmada normal mientras el dispositivo de firma está desconectado. La transacción no se procesa hasta que un cliente en línea envía el contenedor de datos firmado a Torii, por lo que todavía necesita el ID de cadena correcto, el principal de autorización, los permisos y las tarifas, y la duración de la transacción.
- **El efectivo sin conexión de Kagemusha** carga valor en una billetera inscrita y respaldada por hardware mientras está conectada, permite pagos entre billeteras cuando ambas están desconectadas y devuelve el valor restante a una cuenta del libro mayor cuando la billetera vuelve a conectarse.

Torii expone una única ruta de mutación de Kagemusha, `POST /v1/kagemusha/enrollment`. Acepta tramas de inscripción `application/x-norito` autenticadas por la cuenta y devuelve respuestas privadas que no deben almacenarse en caché. Las rutas de lectura del SDK firmadas por la cuenta bajo `/v1/kagemusha/{scheme}/wallets/{wallet}/` devuelven comprobantes de operaciones Load y evidencias de finalidad de las operaciones Load y de los intentos de Activate y Unload del llamador; no figuran en `/openapi.json`. Una respuesta por sí sola no establece la finalidad: el núcleo nativo de la billetera, compartido por los SDKs de Swift y Android, verifica el certificado de confirmación de Sumeragi con su génesis y sus épocas de validadores autenticadas de forma independiente antes de usar una operación Load o confirmar un intento. La parte del ciclo de vida que corresponde al libro mayor utiliza transacciones firmadas ordinarias que contienen una instrucción `KagemushaWalletLedgerV1`:

|Acción|Propósito|
| --- | --- |
| `Activate` | Activar una billetera inscrita; la verificación nativa de inicialización es obligatoria |
| `IssueLoad` | Debitar al pagador y registrar atómicamente la siguiente operación Load de la billetera |
| `Unload` | Pagar una solicitud completa de Unload a su cuenta vinculada como máximo una vez |
| `ClaimFee` | Pagar una solicitud completa de comisiones a su beneficiario fijo |
| `Abandon` | Abandonar una inscripción no utilizada |

El flujo típico es:

1. Inscriba la billetera mediante `/v1/kagemusha/enrollment` utilizando la implementación tipada para Swift o Android y, después, actívela.
2. Envíe una transacción `IssueLoad`. La ejecución comprueba el ordinal esperado de la siguiente operación Load y que el identificador de solicitud no sea cero, por lo que un reintento obsoleto o modificado falla. Si se pierde una respuesta, consulte el comprobante de la operación Load original en vez de firmar otra operación Load.
3. Intercambie y verifique los pagos localmente entre las billeteras mientras estén desconectadas, y guarde de forma persistente el estado de la billetera antes de confirmar cada transferencia.
4. Cuando la billetera vuelva a conectarse, envíe su solicitud de Unload y espere a que alcance finalidad.

Una operación Send confirmada debita al pagador de forma permanente. No hay reembolso, cancelación ni reversión por tiempo de espera; tras perderse un acuse de entrega, el pagador solo puede volver a presentar los mismos bytes de Payment al receptor vinculado. Una operación Receive hace que el valor pase a ser propiedad duradera del receptor, sin conciliación ni liquidación posteriores. El receptor puede volver a gastarlo sin conexión en cuanto su prueba de linaje local alcance el estado actual de su billetera; esa prueba no necesita red ni contraparte. Un Payment canónico ocupa como máximo 10,034 bytes, independientemente del historial de pagos. Los controles regulatorios opcionales, como los límites diarios o mensuales y la caducidad de la atestación, están desactivados de forma predeterminada, y solo un control habilitado puede exigir que una billetera sin conexión vuelva a conectarse.

Estas garantías suponen la aplicación de billetera publicada en un sistema operativo (OS) de teléfono original y no comprometido. Las claves de pago respaldadas por hardware protegen la custodia de las claves de firma, mientras que el estado de software duradero de la aplicación aplica los saldos y la protección contra repeticiones. Consulte el [diseño de Kagemusha](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_single_design_proposal.md) fijado.

Kagemusha no está calificado para su lanzamiento: siguen pendientes la calificación monetaria en vivo, la revisión del argumento compuesto de privacidad de las pruebas, la durabilidad y el comportamiento de restauración del estado en iOS, y el registro, la activación y el pago de teléfonos en dispositivos físicos. Consulte los [objetivos de calificación](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_first_release_goals.md) fijados.

Aquí hay un ejemplo de cómo crear una nueva transacción con la instrucción `Grant`. En esta transacción, Mouse está otorgando a Alice el rol especificado (`role_id`). Consulte [el ejemplo completo](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```
