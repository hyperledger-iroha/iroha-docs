---
translation_locale: es
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift e iOS {#swift-and-ios}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

El SDK de Swift que se publica con el espacio de trabajo original es el paquete Swift `IrohaSwift`, en `IrohaSwift/`. Su manifiesto define tres productos de biblioteca (`IrohaSwift`, `IrohaSwiftMobileTransports` e `IrohaSwiftTransferUI`) y tiene como destino iOS 15+ y macOS 12+ con Swift tools 5.9.

Úsalo para leer el estado del libro mayor, construir y firmar transacciones, esperar la finalidad, recibir eventos en tiempo real y conectarte a una billetera desde una aplicación para iPhone, iPad o Mac.

El paquete depende del destino binario nativo `NoritoBridge`. La resolución de paquetes valida el artefacto `NoritoBridge.xcframework` antes de compilar, y las rutas criptográficas de transacciones o de Connect lanzan errores de puente no disponible cuando los símbolos nativos no están cargados.

## Gestor de paquetes de Swift {#swift-package-manager}

Cuando desarrolles con una copia de trabajo del espacio de trabajo, indica a SwiftPM el directorio local del paquete `IrohaSwift/`. La identidad del paquete que usa `Package.swift` es `IrohaSwift`:

```swift
dependencies: [
    .package(name: "IrohaSwift", path: "/path/to/iroha/IrohaSwift")
],
targets: [
    .target(
        name: "YourApp",
        dependencies: [
            .product(name: "IrohaSwift", package: "IrohaSwift")
        ]
    )
]
```

Ajusta la ruta para tu aplicación. Mantén el paquete dentro de la copia de trabajo del repositorio: usa los paquetes de código fuente de `vendor/nearby` y `vendor/boringssl-swiftpm`.

### Compilar el puente nativo {#build-the-native-bridge}

Necesitas la versión completa de Xcode, Python 3.12 y Rust 1.99.1 con sus destinos para Apple. Descarga primero las dependencias de Rust, porque la compilación se ejecuta sin conexión:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

Los dos valores `MOBILE_SDK_WALLET_RUNTIME` seleccionan quién firma los archivos de billetera Kagemusha que acepta la aplicación: un nombre de autoridad y su clave pública Ed25519 como 64 dígitos hexadecimales en minúsculas.

El script compila `NoritoBridge.xcframework` para macOS, dispositivos iOS y el simulador de iOS. El resultado es para desarrollo en tu propia máquina. Antes de usarlo, completa los pasos de validación de [Integración de Swift local en la copia de trabajo](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). El mismo documento describe la compilación para una aplicación publicada.

Define `MOBILE_SDK_APPLE_ARTIFACT_DIR` en el entorno desde el que se inicia Xcode o `swift build`. Sin esa variable, el paquete busca `dist/NoritoBridge.xcframework` en el repositorio.

Para consumir en su lugar un puente publicado, instala el archivo `NoritoBridge` correspondiente con el verificador de consumidor antes de que SwiftPM resuelva el paquete. Necesita una copia de trabajo limpia del commit productor o de su hijo exacto de fijación mecánica, una copia externa de solo lectura del `Cargo.lock` de esa copia de trabajo, Python 3.10+ y las herramientas de línea de comandos de Apple, pero no la cadena de herramientas de Rust del productor. Toma el SHA-256 del archivo y el commit productor completo de evidencias de versión autenticadas de forma independiente, no de la propia descarga:

```bash
python3 -I -S -B scripts/validate_norito_bridge_archive.py \
  --consumer \
  --root /absolute/path/to/clean-release-checkout \
  --archive /absolute/path/to/NoritoBridge-v0.1.0.xcframework.zip \
  --expected-sha256 "$TRUSTED_NORITO_ARCHIVE_SHA256" \
  --expected-source-commit "$TRUSTED_NORITO_SOURCE_COMMIT" \
  --lockfile-path /absolute/read-only-release-input/Cargo.lock \
  --install-dir /absolute/path/to/clean-release-checkout/dist
```

`IrohaSwift/VERSION` establece la versión del paquete y del archivo. La primera versión pública firmada aún no se ha promovido. Consulta [Instalación para consumidores de NoritoBridge](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## Inicio rápido {#quickstart}

El SDK de Swift envía solicitudes firmadas solo por HTTPS. Se niega a adjuntar credenciales de cuenta a una dirección `http://`, incluida `http://127.0.0.1`. Por eso los ejemplos usan la red de pruebas pública Taira, donde necesitas una [cuenta con fondos](/es/cookbook/connect-to-taira.md). Para usar una red local, coloca un proxy TLS delante de su puerto de Torii.

### Conectarse {#connect}

```swift
import Foundation
import IrohaSwift

// Read these from your app's configuration and secure storage.
let networkId = try NetworkId(literal: networkIdLiteral)
let keypair = try Keypair(privateKeyBytes: privateKeyData)

let networkPrefix = TairaTestnetProfile.i105Discriminant
let accountId = try keypair.accountId(networkPrefix: networkPrefix)
let auth = ToriiCanonicalRequestAuth(
    accountId: accountId,
    privateKey: keypair.privateKeyBytes
)

let torii = ToriiClient(
    baseURL: TairaTestnetProfile.toriiBaseURL,
    localSigningContext: ToriiLocalSigningContext(networkId: networkId),
    canonicalRequestAuth: auth
)
let sdk = IrohaSDK(toriiClient: torii)
```

`networkIdLiteral` es el hash del bloque génesis de la red. Empieza por `hash:`. `networkPrefix` es el prefijo de dirección: 369 en Taira y 753 de forma predeterminada. `Keypair.generate()` crea una clave Ed25519 nueva.

### Leer {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` solicita la página siguiente cuando el bucle llega a ella. `page` lee una página y devuelve `items`, `nextCursor` y `total`. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` y `assetHolders(of:)` funcionan igual.

## Probar Taira en modo de solo lectura {#try-taira-read-only}

Empieza con un sondeo HTTP sencillo para confirmar que el dispositivo o el simulador puede acceder al endpoint público de Taira:

```swift
import Foundation

if #available(iOS 15.0, macOS 12.0, *) {
    let url = URL(string: "https://taira.sora.org/status")!
    var request = URLRequest(url: url)
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    let (data, response) = try await URLSession.shared.data(for: request)

    if let http = response as? HTTPURLResponse {
        print("status:", http.statusCode)
    }
    print(String(decoding: data, as: UTF8.self))
}
```

Usa la misma comprobación con `URLSession` para `https://taira.sora.org/v1/assets/definitions?limit=5` mientras desarrollas la UI y el comportamiento de los reintentos. Pasa a las utilidades de envío de `IrohaSDK` solo cuando la aplicación cargue el material del firmante desde un almacenamiento seguro y la cuenta tenga fondos en Taira.

## Enviar y confirmar {#submit-and-confirm}

Para construir y enviar una transacción, usa las utilidades de `IrohaSDK`. Estas llaman al codificador de transacciones que se apoya en el puente nativo:

```swift
let createdAt = torii.recommendedCreationTimeMs()

let quoted = try await InstructionTransactionV1.quotedPayload(
    draftFeePayment: .authority(chargeLimits: [], gasLimit: nil),
    client: torii,
    transactionKey: keypair,
    canonicalAuth: auth,
    chainDiscriminant: networkPrefix
) { feePayment in
    try IrohaSDK.buildTransferPayload(
        transfer: TransferRequest(
            networkId: networkId,
            authority: accountId,
            assetDefinitionId: TairaTestnetProfile.xorAssetDefinitionId,
            quantity: "1",
            destination: recipientId,
            feePayment: feePayment
        ),
        creationTimeMs: createdAt
    )
}

let message = InstructionTransactionV1.signingMessage(payload: quoted.payload)
let envelope = try InstructionTransactionV1.envelope(
    payload: quoted.payload,
    signature: try keypair.sign(message),
    ed25519PublicKey: keypair.publicKey
)
print("Submitting", envelope.hashHex)

let result = try await sdk.submitAndWait(
    envelope: envelope,
    pollOptions: PipelineStatusPollOptions(timeout: 60)
)
print(result.status.kind, result.status.blockHeight ?? 0)
```

La comisión del borrador indica que paga la cuenta firmante. `quotedPayload` construye la transacción, pide a Torii su comisión exacta y vuelve a construirla con los límites devueltos. Después, tú firmas y envías esa carga útil. La red nunca cobra más que los límites firmados. Esta utilidad necesita una clave Ed25519.

`submitAndWait` devuelve el control cuando la transacción está en `Applied`.

Si ya conoces una comisión máxima segura, inclúyela en la solicitud como límite de cobro y usa la forma más corta. No necesita ninguna solicitud firmada:

```swift
let maximumFee = try FeeChargeLimit(
    kind: .nexus,
    assetDefinitionId: TairaTestnetProfile.xorAssetDefinitionId,
    maxAmount: "1"
)
let transfer = TransferRequest(
    networkId: networkId,
    authority: accountId,
    assetDefinitionId: TairaTestnetProfile.xorAssetDefinitionId,
    quantity: "1",
    destination: recipientId,
    feePayment: .authority(chargeLimits: [maximumFee], gasLimit: nil)
)
let applied = try await sdk.submitAndWait(transfer: transfer, keypair: keypair)
```

`TransferRequest`, `MintRequest` y `BurnRequest` validan los ID de cuenta canónicos y los ID de definición de activo canónicos en Base58 sin prefijo antes de firmar.

## Recibir eventos en tiempo real {#stream-events}

::: warning
`streamEvents(filter:)` recibe un filtro sobre los campos de `ToriiEventFields`. Los flujos son solo en vivo y no reproducen eventos pasados. Abre uno antes de enviar y lee el estado de la transacción después de reconectarte.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Gestionar errores {#handle-errors}

| Error | Significado |
| --- | --- |
| `ToriiClientError.api` | Torii rechazó la solicitud. Su valor tiene `code`, `message` y `details`. |
| `ToriiClientError.invalidQuery` | La consulta no es válida. El SDK no la envió. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | El SDK y el nodo proceden de revisiones distintas. |
| `PipelineStatusError.failure` | La transacción terminó como `Rejected` o `Expired`. |
| `PipelineStatusError.timeout` | El resultado se desconoce. Comprueba el hash; no envíes una transacción nueva. |

## Depósito en garantía nativo {#native-escrow}

Swift construye instrucciones de depósito en garantía de mercado como cargas Norito JSON a través de `NativeEscrowInstructionBuilders` o los ayudantes equivalentes `IrohaSDK.build*Escrow*`. Vea [Custodia de Activos Nativos](/es/blockchain/escrow.md#swift-and-ios) para ver ejemplos y el token de permiso del resolutor de disputas.

## Firma {#signing}

`Keypair` es la API simplificada para Ed25519. Para otros algoritmos, usa `generateSigningKey()` o `signingKey(fromSeed:)` en `IrohaSDK`. Crean una clave ML-DSA-65 salvo que pases otro `defaultSigningAlgorithm` al construir el `IrohaSDK`:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Pasa la clave a `sdk.buildSignedTransfer(transfer:signingKey:)` y después envía el sobre devuelto.

La enumeración `SigningAlgorithm` incluye Ed25519, secp256k1, las variantes normal y small de BLS, ML-DSA-65, ML-DSA-87, los conjuntos de parámetros de GOST R 34.10-2012, SM2 y Aigis-sig2 con SM3. Salvo en la vía simplificada de Ed25519, se necesita la compatibilidad del puente nativo.

## Connect {#connect-1}

El cliente de Connect está implementado en código fuente Swift, con criptografía y códecs de tramas basados en `NoritoBridge`:

```swift
let appKeys = try ConnectCrypto.generateKeyPair()
let created = try await torii.createConnectSession(
    networkID: networkId,
    appPublicKey: appKeys.publicKey,
    nonce: nonce // 16 random bytes
)
let request = try ConnectClient.makeWebSocketRequest(
    baseURL: torii.baseURL,
    sid: created.sid,
    role: .app,
    token: created.tokenApp
)

let connect = ConnectClient(request: request)
let session = try ConnectSession(
    networkID: networkId,
    appKeyPair: appKeys,
    nonce: nonce,
    relayToken: created.tokenRelay,
    client: connect
)
await connect.start()

try await session.sendOpen(open: ConnectOpen(
    appPublicKey: appKeys.publicKey,
    appMetadata: ConnectAppMetadata(name: "Demo app", iconURL: nil, description: nil),
    constraints: ConnectConstraints(networkID: networkId),
    permissions: ConnectPermissions(methods: ["SIGN_REQUEST_TX"])
))
for try await event in session.eventStream() {
    print("connect event:", event)
}
```

Las claves de la aplicación son claves ML-KEM-768 nuevas para esta sesión, no claves de cuenta.

`ConnectSession` se encarga de los controles de apertura y cierre, la lectura de sobres cifrados, las claves de dirección, el control de flujo, los flujos de eventos, los flujos de saldos y los diarios de diagnóstico.

## Cobertura actual {#current-coverage}

El código fuente de Swift incluye actualmente:

- utilidades HTTP de `ToriiClient` para cuentas, activos, alias, páginas del explorador, RWA, contratos, multifirma, gobernanza, suscripciones, disponibilidad de datos, activos confidenciales, estado del nodo y del entorno de ejecución, estado de salud, métricas y flujos SSE
- constructores de transacciones de `IrohaSDK` y utilidades de envío y consulta periódica para transferencias, acuñación, quema, registro de activos ZK, metadatos, reclamaciones de identificadores, registro de cuentas multifirma, despliegue de contratos y papeletas de gobernanza
- cola de transacciones pendientes mediante `PendingTransactionQueue` y `FilePendingTransactionQueue`
- utilidades de direcciones de cuenta e I105 mediante `AccountAddress` y `AccountId`
- interfaces de firma Ed25519, secp256k1, ML-DSA, BLS, GOST y SM2, con soporte del puente nativo cuando se requiere
- constructores de cargas útiles de instrucciones de depósito en garantía nativo para el depósito en garantía de mercado y la cancelación de bloqueos de activos
- utilidades de Connect para WebSocket, tramas, criptografía, sesiones, colas, reenvío y diagnóstico
- mensajes V1 de la billetera Kagemusha, inscripción y almacenamiento de claves en iPhone, además de los transportes QR, Nearby y NFC que los llevan
- instrucciones de llamadas de Kaigi y pruebas de llamadas privadas; consulta [Autorización de Kaigi](/es/guide/tutorials/kaigi.md)
- utilidades de SoraFS, disponibilidad de datos y pruebas adjuntas

## Ejemplos de la API {#api-examples}

Usa `IrohaSwift/Sources/IrohaSwift` para ver la implementación pública e `IrohaSwift/Tests/IrohaSwiftTests` para ver ejemplos de uso probados de la misma revisión del código fuente.

## Referencias del código fuente {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
