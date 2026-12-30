---
translation_locale: es
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: aprobar una transferencia de activos {#wallet-connect-approve-an-asset-transfer}

## Resultado {#outcome}

Iroha Connect permite que una aplicación pida una firma a una billetera sin tener nunca la clave de la billetera. Abre una sesión de Connect desde Node.js, empareja una billetera, pídele que firme una transferencia de XOR, envía la transacción firmada y espera la finalidad Applied. Después, divide el mismo flujo entre una página del navegador y su servidor.

La aplicación y la billetera intercambian tramas cifradas de extremo a extremo a través de Torii. Torii retransmite las tramas y no puede leer la transacción ni la firma.

<FlowScene name="walletConnect">

1. La aplicación abre una sesión en Torii y muestra un enlace o un código QR.
2. La billetera abre el enlace y se une a la sesión.
3. La aplicación envía la transacción en un mensaje cifrado.
4. La billetera muestra la transacción y el usuario la aprueba. La clave nunca sale de la billetera.
5. La firma vuelve a la aplicación.
6. La aplicación comprueba la firma y envía la transacción.

</FlowScene>

## Requisitos previos {#prerequisites}

- Una red local generada de [Iniciar Iroha](/es/get-started/launch-iroha.md), con `./localnet/client.toml` y Torii en `http://127.0.0.1:8080`. Connect está habilitado de forma predeterminada (`connect.enabled`).
- Node.js 24 y un paquete `@iroha/iroha-js` compilado localmente con su host nativo. Sigue la [preparación para compilar el SDK de JavaScript desde el código fuente](/es/guide/tutorials/javascript.md#build-from-source).
- La copia de trabajo del repositorio de Iroha y una cadena de herramientas de Rust, para ejecutar la billetera de ejemplo.
- Los binarios `iroha` y `kagami`.

## Pasos {#steps}

### 1. Escribir la aplicación {#_1-write-the-application}

`NexusAppClient` gestiona la sesión, la transacción y el envío. Guarda esto como `wallet-transfer.mjs`:

```js
import { NetworkId } from '@iroha/iroha-js'
import { deleteConnectSession } from '@iroha/iroha-js/connect-browser'
import { NexusAppClient } from '@iroha/iroha-js/nexus-app'

const baseUrl = 'http://127.0.0.1:8080'
const xor = '6TEAJqbb8oEPmLncoNiMRbLEK6tw'

const client = new NexusAppClient({
  networkId: NetworkId.parse(process.env.NETWORK_ID),
  chainDiscriminant: 753,
  baseUrl,
  node: baseUrl,
  appMeta: { name: 'Iroha cookbook transfer' },
  permissions: { methods: ['sign_transaction'] },
  allowInsecure: true, // plain HTTP and WebSocket, for a local network only
})

const session = await client.startConnect()
let approval
try {
  console.log('Open in the wallet:\n' + session.walletLaunchUri)

  approval = await client.awaitApproval(session)
  console.log('Paired account:', approval.accountId)

  const receipt = await client.transferWithWallet(approval.session, {
    sourceAssetId: `${xor}#${approval.accountId}`,
    destinationAccountId: process.env.DESTINATION_ACCOUNT,
    quantity: '5',
    feePayment: {
      payer: 'authority',
      chargeLimits: [
        { kind: 'nexus', assetDefinitionId: xor, maxAmount: '0.05' },
      ],
    },
  })
  console.log('Transaction:', receipt.signedTransactionHashHex)
  console.log('Status:', receipt.status.status.kind)
} finally {
  await approval?.session.appSession?.close('request finished')
  await deleteConnectSession(baseUrl, session.sid, {
    tokenManagement: session.tokenManagement,
  })
}
```

`awaitApproval` comprueba que la clave que firmó la aprobación controla la cuenta aprobada. `transferWithWallet` construye la transacción, la envía a la billetera, verifica la firma devuelta, envía la transacción y espera a `Applied`.

`chargeLimits` es lo máximo que la billetera acepta pagar. El límite forma parte de la transacción firmada. Iroha debita solo el importe real y rechaza la transacción cuando ese importe supera el límite.

### 2. Iniciar la sesión {#_2-start-the-session}

Crea una cuenta que reciba la transferencia:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Define las variables e inicia la aplicación:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

El script muestra una URI `iroha://connect` y espera. Una aplicación real muestra esta URI como un código QR, o como un enlace cuando la billetera está en el mismo dispositivo. La URI lleva el token de retransmisión de la billetera, así que no la incluyas en analíticas, registros, cabeceras de referencia (referrer) ni informes de fallos. Una sesión inactiva vence a los cinco minutos.

### 3. Aprobar con la billetera de ejemplo {#_3-approve-with-the-example-wallet}

El código fuente de Iroha incluye una pequeña billetera de línea de comandos. Aprueba todas las solicitudes sin preguntar, así que úsala solo en una red local.

En una segunda terminal, ve a la copia de trabajo del repositorio de Iroha. Define `LOCALNET` con la ruta absoluta de tu red generada y `WALLET_URI` con la URI que se mostró:

```bash
LOCALNET='/absolute/path/to/localnet'
WALLET_URI='iroha://connect?...'

uri_param() {
  node -p 'new URL(process.argv[1]).searchParams.get(process.argv[2])' \
    "$WALLET_URI" "$1"
}
kagami keys --algorithm ed25519 --out-dir ./connect-signing-key

IROHA_CONNECT_ACCOUNT_PRIVATE_KEY="$(awk -F'"' '/^private_key/ {print $2}' "$LOCALNET/client.toml")" \
IROHA_CONNECT_SIGNING_PRIVATE_KEY="$(cat ./connect-signing-key/private.key)" \
IROHA_CONNECT_SIGNING_KEY_GENERATION=1 \
cargo run -p iroha_torii_shared --features connect --example connect_wallet -- \
  --node "$(uri_param node)" \
  --sid "$(uri_param sid)" \
  --network-id "$(uri_param network_id)" \
  --app-pk "$(uri_param app_pk)" \
  --nonce "$(uri_param nonce)" \
  --token "$(uri_param token)" \
  --relay "$(uri_param relay)" \
  --action ok
```

La billetera decodifica la carga útil de la transacción y firma su hash con la cuenta de cliente de la red. Después, la aplicación muestra el hash de la transacción y `Applied`. Para ver qué ocurre con un rechazo, inicia una sesión nueva y pasa `--action reject`. Omite `kagami keys` en las ejecuciones posteriores, porque necesita un directorio nuevo.

La segunda clave es la clave de firma fuera de la cadena de la cuenta. Una billetera la usa para las solicitudes `sign_raw` y nunca para transacciones, de modo que una aplicación no puede obtener una firma de transacción mediante una solicitud de firma sin procesar. Esta receta no envía ninguna solicitud de ese tipo, pero la billetera de ejemplo exige la variable.

### 4. Emparejar desde una página del navegador {#_4-pair-from-a-browser-page}

Un navegador puede mantener la sesión de Connect, pero no puede construir una transferencia de activo: decodificar los ID de cuenta necesita el host nativo. Mantén la transacción en tu servidor y deja que la página se empareje con la billetera:

```js
import {
  createConnectAppSession,
  createConnectSessionPreview,
  deleteConnectSession,
  registerConnectSession,
  toHex,
} from '@iroha/iroha-js/connect-browser'
import { ToriiBrowserClient } from '@iroha/iroha-js/torii-browser'

export async function signWithWallet({
  baseUrl,
  networkId,
  launchLink,
  prepare,
  submit,
}) {
  const torii = new ToriiBrowserClient(baseUrl, { networkId })
  const preview = createConnectSessionPreview({ networkId, node: baseUrl })
  const relay = await registerConnectSession(baseUrl, preview, {
    node: baseUrl,
  })
  const session = createConnectAppSession({
    baseUrl,
    preview,
    session: relay,
    appMeta: { name: 'Iroha cookbook transfer', url: location.origin },
    permissions: { methods: ['sign_transaction'] },
    inspectAccountIdentity: (accountId, options) =>
      torii.inspectAccountIdentity(accountId, options),
  })

  try {
    launchLink.href = relay.wallet_uri
    launchLink.hidden = false

    const approval = await session.waitForApproval()
    const payload = await prepare(approval.accountId)
    const signature = await session.signTransaction(payload)
    return await submit({
      accountId: approval.accountId,
      signingPublicKey: toHex(approval.signingPublicKey),
      signature: toHex(signature),
    })
  } finally {
    await session.close('request finished')
    await deleteConnectSession(baseUrl, relay.sid, {
      tokenManagement: relay.token_management,
    })
  }
}
```

`networkId` es un `NetworkId`, `launchLink` es un elemento de enlace de tu página, y `prepare` y `submit` llaman a dos endpoints de tu propio servidor. `prepare` devuelve la carga útil como un `Uint8Array`. En el servidor, usa el `client` del paso 1:

```js
export function prepareTransfer({ accountId, destination, quantity, feePayment }) {
  return client.buildTransferDraft({
    authority: accountId,
    sourceAssetId: `${xor}#${accountId}`,
    destinationAccountId: destination,
    quantity,
    feePayment,
  })
}

export function submitTransfer(draft, { signingPublicKey, signature }) {
  return client.finalizeAndSubmit(
    draft.signable,
    Buffer.from(signature, 'hex'),
    { signingPublicKey: Buffer.from(signingPublicKey, 'hex') },
  )
}
```

Envía `draft.signable.payloadBytes` a la página y conserva el borrador en el servidor. `finalizeAndSubmit` rechaza una clave que no controle la cuenta y una firma que no corresponda a la carga útil.

Tanto la página como Torii deben usar HTTPS, y Torii debe incluir el origen de la página en `torii.cors.allowed_origins` con `torii.cors.enabled = true`. El árbol de código fuente también contiene un botón y un diálogo de emparejamiento listos para usar, [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Usar los tipos de trama de Rust en la implementación de una billetera {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

La interfaz del protocolo en Rust solo puede sellar una firma después de que la billetera haya decodificado la transacción solicitada, mostrado su intención exacta, aplicado la política y firmado con la clave de cuenta aprobada. Esta función auxiliar acepta esa firma validada; no la fabrica:

```rust
use iroha_crypto::{Algorithm, Signature};
use iroha_torii_shared::{connect as proto, connect_sdk as sdk};

fn seal_wallet_signature(
    wallet_direction_key: &[u8; 32],
    sid: &[u8; 32],
    sequence: u64,
    validated_signature: Signature,
) -> proto::ConnectFrameV1 {
    let payload = proto::ConnectPayloadV1::SignResultOk {
        signature: proto::WalletSignatureV1::new(
            Algorithm::Ed25519,
            validated_signature,
        ),
    };
    sdk::seal_envelope_current(
        wallet_direction_key,
        sid,
        proto::Dir::WalletToApp,
        sequence,
        payload,
    )
}
```

Los ejemplos `connect_app` y `connect_wallet` muestran la secuencia completa de tramas de cada lado. Muestran detalles del protocolo y no preguntan al usuario, así que úsalos para estudiar las tramas y hacer pruebas en local, nunca como billetera para una red pública.

## Verificar {#verify}

Busca la transacción por el hash que se mostró y después lee el saldo de destino:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

La verificación solo es correcta cuando la aplicación informa de `Applied` para el hash enviado y el saldo de destino incluye la transferencia. La aprobación de la billetera o la aceptación HTTP por sí solas no son la finalidad del libro mayor.

## Solución de problemas {#troubleshooting}

- `404` o `503` al crear la sesión significa que este nodo no retransmite sesiones de Connect. Usa un nodo con `connect.enabled = true`; no lleves tú mismo a la billetera los tokens de la aplicación o de administración.
- `Connect WebSocket requires wss://` significa que Torii usa HTTP sin cifrar. Define `allowInsecure` solo para una red local.
- Una aprobación rechazada es decisión del usuario. Trátala como definitiva en lugar de abrir solicitudes de aprobación repetidas.
- `approval_account_mismatch` significa que la clave de firma de la billetera no controla la cuenta que nombró. Cierra la sesión y no pidas una firma.
- Un error de comisión que indica que a la intención firmada le falta un límite de cobro, o que la comisión calculada supera el máximo firmado, significa que `chargeLimits` es demasiado pequeño o nombra otro activo. Construye una transacción nueva; la firma anterior no cubre los límites nuevos.
- Un `NexusAppError` con `submissionState` en `unknown` o `submitted` puede corresponder a una transacción que Torii ya aceptó. Busca `signedTransactionHashHex` antes de empezar de nuevo.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Cliente de aplicaciones de SORA Nexus en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Implementación de Connect para navegador en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Pruebas de Connect para navegador en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Ejemplo en Rust de trama de la aplicación en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Ejemplo en Rust de trama de la billetera en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Claves de firma de las cuentas en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [Servicios de SORA Nexus](/es/blockchain/sora-nexus-services.md)
- [Activos fungibles](./fungible-assets.md)
- [Enviar y verificar transacciones](./submit-and-verify-transactions.md)
