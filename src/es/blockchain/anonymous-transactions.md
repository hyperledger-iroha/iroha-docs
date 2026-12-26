---
translation_locale: es
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Transacciones anónimas {#anonymous-transactions}

Iroha puede mantener los detalles de los pagos fuera del libro mayor público mediante pools privados. Un pool contiene notas cifradas en lugar de saldos de cuenta, y cada transferencia incluye una prueba de conocimiento cero de que las notas ocultas cuadran. Consulta esta página para saber qué pools existen, qué oculta cada uno y qué sigue siendo público.

::: warning No apto para producción
Un pool existe en una red solo después de que su gobernanza lo crea. Los protocolos siguientes están implementados en el nodo, pero su disponibilidad en una compilación no equivale a una auditoría de seguridad ni a una declaración de que un despliegue esté listo. No los uses para valor real basándote en eso.
:::

## Pools privados {#private-pools}

Una billetera prueba una transferencia de forma local y la envía con `SubmitPrivacyProofV1`. El nodo elige el verificador compilado para el protocolo indicado, aplica los límites que la gobernanza haya confirmado, comprueba la prueba y después actualiza el pool: registra los anuladores de las notas gastadas y añade los compromisos de las notas nuevas. Un anulador es una etiqueta de un solo uso que impide gastar una nota dos veces sin mostrar de qué nota se trataba.

| Identificador del protocolo | Cómo entra y sale el valor | Diseñado para ocultar |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | Depósito y retiro públicos a través de la reserva del pool | Importe, remitente y receptor dentro del pool |
| `iroha-ivm-private-note-stark-v1` | Depósito y retiro públicos a través de la reserva del pool | Importe, remitente y receptor dentro del pool |
| `monero-fcmp-plus-plus-v1` | De ninguna forma. La gobernanza fija las notas en la creación | Remitente |
| `pq-masp-stark-v1` | De ninguna forma. La gobernanza fija las notas en la creación | Importe, remitente y receptor |
| `anonymous-pgc-k-out-of-n-v1` | De ninguna forma. La gobernanza fija cuentas cifradas en la creación | Remitente y receptor dentro de un conjunto de cuentas publicado |

`ironwood-halo2-actions-v1` es otro pool del tipo Orchard. Usa su propia instrucción, `SubmitPrivacyIronwoodProofV1`, y está inactivo hasta que lo activa una actualización del entorno de ejecución, aprobada por la gobernanza y compatible con todos los validadores.

Un pool con reserva mueve valor de tres maneras:

1. **Depósito**: la cuenta que envía la transacción paga a la reserva un importe de un activo normal y recibe notas privadas. El importe es público.
2. **Transferencia privada**: se gastan y se crean notas dentro del pool. No se publica ningún importe.
3. **Retiro**: se gastan notas y la reserva paga a la cuenta que envía la transacción. El importe es público.

La reserva empieza vacía, así que un pool nunca puede pagar más de lo que se depositó.

Para crear un pool se necesita el permiso `CanEnactGovernance`. Las instrucciones son `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyIronwoodPoolV1`, `BootstrapPrivacyPgcAccountsV1` y, para los otros tres protocolos, `BootstrapPrivacyProofManagedPoolV1`.

`SubmitPrivacyProofV1` también transporta pruebas que no cambian ningún saldo: pruebas de rango, compromisos polinómicos y presentaciones de credenciales anónimas.

### Qué sigue siendo público {#what-stays-public}

Estos datos quedan en el libro mayor en cada transacción de un pool privado:

- la cuenta que firma y envía la transacción, y su comisión de red
- el protocolo, el pool y la definición de activo
- la hora de la transacción y la raíz del pool contra la que se probó
- el número de entradas y salidas y, cuando el protocolo los usa, los anuladores, los compromisos de las notas nuevas y las notas cifradas
- el importe y el sentido de un depósito o un retiro, y el saldo de la reserva

Algunos protocolos publican más:

- Los pools de notas privadas, FCMP++ y PQ-MASP publican una clave de destinatario con cada nota cifrada. Un receptor que reutiliza una clave deja esos pagos vinculados entre sí.
- PQ-MASP publica un resumen criptográfico de la clave de autorización. Reutilizar esa clave vincula los gastos hechos con ella.
- PGC publica el conjunto completo de cuentas candidatas y el número de destinatarios. El remitente y los receptores solo quedan ocultos entre esas cuentas.

Cualquiera que pueda leer el libro mayor ve estos datos, incluidos los validadores y los auditores. Enviar varias transacciones desde una misma cuenta las vincula, y lo mismo ocurre cuando coinciden los importes de un depósito y un retiro. Los protocolos no ocultan el tráfico de red: un nodo que acepta una solicitud puede observar de dónde vino.

### Comprobar qué admite un nodo {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` devuelve los protocolos exactos de la compilación en ejecución y marca cada uno como disponible o no disponible, con un motivo. La solicitud debe estar firmada por una cuenta. `Available` describe el verificador compilado. No demuestra que exista un pool ni que el protocolo se haya auditado.

Métodos de los SDK:

| SDK | Método |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

Para la liquidación privada entre espacios de datos, consulta [liquidación privada atómica](/es/get-started/atomic-private-settlement).

## Pruebas de la billetera {#wallet-proofs}

Los SDK también contienen un probador local independiente para notas confidenciales. El modelo de datos no tiene ninguna instrucción `Shield`, `ZkTransfer` ni `Unshield`, así que estas pruebas no autorizan cambios en el libro mayor. Las definiciones de activos pueden incluir un modo de política confidencial (`TransparentOnly`, `Convertible` o `ShieldedOnly`), pero ninguna instrucción crea ni gasta notas con él.

Crea `iroha_core_zk::confidential::ConfidentialProver` con un `NetworkId` tipado, un `AssetDefinitionId` y una clave de gasto `Zeroizing<[u8; 32]>` de la que seas propietario. Mueve una o dos aperturas de notas reales a `prove_transfer` o `prove_unshield`.

Usa `ConfidentialTree::Paths` con una raíz autenticada y exactamente una ruta de pertenencia por cada entrada real. No hace falta ninguna nota ni ruta ficticia. Las direcciones de la ruta deben corresponder al índice de hoja de la entrada.

En `prove_unshield`, `None` selecciona el canje completo; `Some(change)` proporciona el resto privado exacto. El probador selecciona los circuitos y las claves canónicos y verifica la prueba localmente. La clave de gasto y las aperturas propias se borran al liberarse. Gestiona los fallos mediante `ConfidentialProverError`.

Para JavaScript, consulta el [ejemplo de billetera del SDK](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge), que usa `ConfidentialProver`, `proveTransfer()` y `proveRedemption()` para crear pruebas locales.

Para Python, consulta el [ejemplo de billetera](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py): `ConfidentialProver` proporciona `prove_transfer` y `prove_unshield` para crear pruebas locales sin enviar una transacción.

Guarda de forma segura la apertura privada del cambio antes de generar la prueba. Después de autenticar su nuevo índice de hoja, reconstruye la apertura guardada y usa una de estas funciones auxiliares: `ConfidentialUnshieldOutputV3::into_input` (Rust), `ConfidentialChange.to_input` (Python), `ConfidentialChange.asInput` (Swift), `ConfidentialChangeNote.toInput` (Kotlin), `ConfidentialChangeNote.ToInput` ([C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)), `confidentialChangeToInput` (JavaScript). Usan el diversificador predeterminado de la billetera, que puede ser distinto del diversificador de la entrada consumida.

## Ejemplo local {#local-example}

Ejecuta el ejemplo desde el repositorio de la implementación. Usa la aleatoriedad del sistema operativo y crea una prueba local sin enviar una transacción:

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## Límites de privacidad {#privacy-limits}

Esta sección se aplica a las pruebas locales de la billetera. Los compromisos de entrada son públicos y vinculan un gasto con las notas que consume. Las pruebas ocultan los importes de las notas, los nonces, las claves de gasto y las rutas de Merkle; los importes de los canjes públicos siguen siendo visibles. No impiden vincular transacciones entre sí ni ofrecen anonimato de cuenta o de red.

Una aplicación debe usar una operación del libro mayor ya implementada y propia del protocolo, con sus propias comprobaciones de autorización y de estado. Una prueba verificada localmente no aprueba por sí sola un gasto ni crea una entrada en el libro mayor.
