---
translation_locale: es
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript y TypeScript {#javascript-and-typescript}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

El SDK de JavaScript actual es el paquete `@iroha/iroha-js` del árbol de código fuente de Iroha. Úsalo desde Node.js para leer el estado del libro mayor, construir y firmar transacciones, esperar la finalidad, recibir eventos en tiempo real y compilar contratos de Kotodama. Las aplicaciones de navegador usan un conjunto más reducido de sus módulos para leer desde Torii y conectar una billetera.

## Compilar desde el código fuente {#build-from-source}

El paquete no está disponible actualmente en el registro público de npm. Compílalo desde la misma revisión fijada del código fuente de Iroha que el nodo de destino:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd javascript/iroha_js
npm ci --ignore-scripts
export IROHA_ROOT="$(cd ../.. && pwd -P)"
(cd "$IROHA_ROOT" && cargo fetch --locked)

CARGO_BUILD_JOBS=1 CARGO_INCREMENTAL=0 CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$IROHA_ROOT/target" \
IROHA_JS_CARGO_LOCKFILE_PATH="$IROHA_ROOT/Cargo.lock" \
IROHA_JS_CARGO_PATH="$(rustup which --toolchain 1.99.1 cargo)" \
RUSTC="$(rustup which --toolchain 1.99.1 rustc)" \
RUSTDOC="$(rustup which --toolchain 1.99.1 rustdoc)" \
npm run build:native

npm run build:dist
```

Necesitas Node.js 24 y Rust 1.99.1 instalado mediante `rustup`. La compilación nativa se detiene si falta una de estas variables. Deja sin definir `RUSTC_BOOTSTRAP` y todas las variables `CARGO_PROFILE_*`.

La compilación nativa envuelve `cargo build -p iroha_js_host` y registra la suma de comprobación específica de la plataforma que se usa al iniciar el SDK. La compilación desde el código fuente coloca ese host verificado en `native/`. Define `IROHA_JS_NATIVE_DIR` solo cuando proporciones de forma intencionada un host compilado por separado y con la suma de comprobación verificada. El paquete es solo ESM; desde CommonJS, usa `import()` dinámico.

Añade el paquete compilado a tu aplicación por su ruta:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Inicio rápido {#quickstart}

Los ejemplos leen las variables de entorno de [Preparar una red local](/es/guide/tutorials/index.md#prepare-a-local-network).

### Conectarse {#connect}

```js
import {
  AccountAddress,
  LocalSigningContext,
  NetworkId,
  ToriiClient,
  buildTransferAssetInstruction,
  field,
  loadKeyPair,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const networkId = NetworkId.parse(process.env.IROHA_NETWORK_ID);
const chainDiscriminant = 753;

const keys = loadKeyPair(Buffer.from(process.env.IROHA_PRIVATE_KEY_HEX, "hex"), {
  algorithm: "ed25519",
});
const accountId = AccountAddress.fromAccount({
  publicKey: keys.publicKey,
  algorithm: keys.algorithm,
}).toI105(chainDiscriminant);

const torii = new ToriiClient(process.env.IROHA_TORII_URL, {
  localSigningContext: new LocalSigningContext(networkId, chainDiscriminant),
  allowInsecure: true, // Only for http:// on your own machine.
});
```

`chainDiscriminant` es el prefijo de dirección de la red: 753 de forma predeterminada y 369 en Taira. Omite `allowInsecure` cuando el endpoint use HTTPS. Sin esa opción, el cliente se niega a enviar credenciales o solicitudes firmadas por HTTP sin cifrar.

`generateKeyPair()` crea una clave ML-DSA-65 nueva. Pasa `{ algorithm: "ed25519" }` para obtener una clave Ed25519.

### Leer {#read}

```js
const { status } = await torii.getStatusSnapshot();
console.log(status.peers, status.queue_size);

for await (const balance of torii.accountAssets(accountId).iterate({ limit: 100 })) {
  console.log(balance.asset, balance.quantity);
}

const xor = await torii.accountAssets(accountId).list({
  filter: field("asset").eq(process.env.IROHA_ASSET_DEFINITION),
  limit: 10,
});
console.log(xor.items[0]?.quantity);
```

`list` lee una página y devuelve `items`, `nextCursor` y `total`. `iterate` sigue el cursor por ti. Las cantidades son cadenas decimales; no las conviertas en números de JavaScript.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` y `accountPermissions(id)` funcionan igual.

### Enviar y confirmar {#submit-and-confirm}

```js
const definition = process.env.IROHA_ASSET_DEFINITION;

const signed = await quoteAndSignTransaction(
  torii,
  {
    networkId,
    authority: accountId,
    instructions: [
      buildTransferAssetInstruction({
        sourceAssetHoldingId: `${definition}#${accountId}`,
        quantity: "1",
        destinationAccountId: process.env.IROHA_RECIPIENT,
      }),
    ],
    feePayment: { payer: "authority", chargeLimits: [] },
    privateKey: keys.privateKey,
    privateKeyAlgorithm: keys.algorithm,
  },
  { canonicalAuth: { accountId, privateKey: keys.privateKey } },
);
const hash = signed.hash.toString("hex");
console.log("Submitting", hash);

const result = await torii.submitTransactionAndWait(signed.signedTransaction, {
  timeoutMs: 60_000,
});
console.log(result.status.kind, result.status.block_height);
```

`feePayment` indica que la cuenta firmante paga la comisión. La lista vacía es un borrador. `quoteAndSignTransaction` pide a Torii la comisión exacta de esta carga útil, incluye en ella los límites devueltos y firma. La red nunca cobra más que los límites firmados.

`privateKeyAlgorithm` es Ed25519 de forma predeterminada, así que pasa el algoritmo de tu clave. `canonicalAuth` firma la solicitud de cotización y solo acepta una clave Ed25519.

`submitTransactionAndWait` se resuelve cuando la transacción está en `Applied`. Para consultar el estado por separado, llama a `submitTransaction` y después a `waitForTransactionStatus(hash)`.

### Recibir eventos en tiempo real {#stream-events}

::: warning
El flujo es solo en vivo y no reproduce eventos pasados. Ábrelo antes de enviar y lee el estado de la transacción después de reconectarte.
:::

```js
const signal = AbortSignal.timeout(60_000);
const filter = field("tx_hash")
  .eq(hash)
  .and(field("tx_status").in(["Approved", "Rejected"]));

for await (const event of torii.streamEvents({ filter, signal })) {
  if (event.event === "stream_error") throw new Error("event stream ended");
  console.log(event.data.status, event.data.rejection_code);
  break;
}
```

### Gestionar errores {#handle-errors}

| Error | Significado |
| --- | --- |
| `ToriiHttpError` | Torii rechazó la solicitud. Lee `status`, `envelopeCode`, `errorMessage` y `rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | La consulta no es válida. El SDK no la envió. |
| `TransactionStatusError` | La transacción terminó como `Rejected` o `Expired`. |
| `TransactionTimeoutError` | El resultado se desconoce. Comprueba `hashHex`; no envíes una transacción nueva. |

## Probar Taira en modo de solo lectura {#try-taira-read-only}

Usa el `fetch` integrado en Node.js 24 para sondear Taira antes de añadir código de firma y de transacciones Norito:

```js
const root = "https://taira.sora.org";

const status = await fetch(`${root}/status`, {
  headers: { Accept: "application/json" },
}).then((res) => res.json());
console.log({
  blocks: status.blocks,
  queueSize: status.queue_size,
  peers: status.peers,
});

const domains = await fetch(`${root}/v1/domains?limit=5`).then((res) =>
  res.json(),
);
console.log(domains.items.map((domain) => domain.id));

const assets = await fetch(`${root}/v1/assets/definitions?limit=5`).then((res) =>
  res.json(),
);
for (const asset of assets.items) {
  console.log(asset.id, asset.name, asset.mintable);
}
```

Guárdalo como `taira-readonly.mjs` y después ejecútalo:

```bash
node taira-readonly.mjs
```

Pasa a las llamadas firmadas del SDK solo después de que funcionen estas comprobaciones de solo lectura. La red pública Taira puede devolver temporalmente un error de cola saturada o de la puerta de enlace, así que haz que las pruebas en redes activas sean de activación explícita en CI.

Importaciones de subrutas útiles:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Aplicaciones de navegador {#browser-applications}

Para inicializar Connect solo en el navegador, usa `@iroha/iroha-js/connect-browser` en lugar de importar la interfaz `ToriiClient`, pensada ante todo para Node. Para lecturas y flujos de eventos, usa `ToriiBrowserClient` de `@iroha/iroha-js/torii-browser`.

La construcción de cuentas, la decodificación de cuentas sin procesar, el análisis de I105 y la admisión de controladores de clave pública o multifirma requieren el módulo nativo de Rust verificado. Las exportaciones para el navegador conservan los mismos nombres públicos y tipos de TypeScript, pero todos los puntos de entrada de admisión de cuentas lanzan un error que indica que el módulo nativo no está disponible, antes de leer los datos recibidos. Que una dirección esté bien formada no basta para admitirla. Usa un entorno de ejecución de Node.js con el host nativo verificado para construir transacciones que dependen de cuentas, finalizar firmas externas, admitir cuentas de Connect y desplegar. El transporte del navegador, el cálculo del hash de los artefactos y la inicialización de Connect siguen disponibles siempre que no admitan una cuenta.

El paquete independiente `@iroha/connect-widget`, en `javascript/iroha_connect_widget`, añade un botón de billetera como componente web:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Emite `iroha-connect-approved`, con la cuenta de la billetera en `event.detail.accountId`, y `iroha-connect-disconnected`. El nodo Torii debe permitir el origen de tu página: define `torii.cors.enabled = true` y añade el origen a `torii.cors.allowed_origins`. Consulta [Conectar una billetera](/es/cookbook/wallet-connect.md) para ver el flujo completo.

## Depósito en garantía nativo {#native-escrow}

Las aplicaciones de JavaScript y TypeScript pueden usar el depósito en garantía para mercados mediante contratos de Kotodama. Compila las llamadas al host de depósito en garantía con `@iroha/iroha-js/kotodama-compiler`. Consulta [Depósito en garantía nativo de activos](/es/blockchain/escrow.md#javascript-and-typescript-kotodama) para ver el ejemplo de llamada al host.

El depósito en garantía condicional tiene constructores de instrucciones directos: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` y `buildExpireConditionalEscrowInstruction`. Usa `buildCancelAssetLockInstruction` para cancelar un bloqueo de activos.

## Cobertura actual {#current-coverage}

El SDK se centra en:

- utilidades de Torii para HTTP, eventos enviados por el servidor y WebSocket
- constructores de transacciones e instrucciones Norito
- compilación de Kotodama, incluidas las funciones integradas de llamadas al host para depósitos en garantía
- firma y generación de claves con ML-DSA-65 (el predeterminado), Ed25519 y otros algoritmos
- utilidades de paginación y reintentos
- utilidades de inicialización de Connect en el navegador
- llamadas privadas de Kaigi; consulta [Autorización de Kaigi](/es/guide/tutorials/kaigi.md)
- lectura de evidencias de billetera de Kagemusha: carga de los registros de emisión, finalidad y época

## Referencias del repositorio original {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
