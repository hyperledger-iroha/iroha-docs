---
translation_locale: fr
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift et iOS {#swift-and-ios}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

Le SDK Swift fourni par l’espace de travail en amont est le paquet Swift `IrohaSwift`, sous `IrohaSwift/`. Son manifeste de paquet définit trois produits de bibliothèque, `IrohaSwift`, `IrohaSwiftMobileTransports` et `IrohaSwiftTransferUI`, et cible iOS 15+ et macOS 12+ avec les outils Swift 5.9.

Utilisez-le pour lire l’état du registre, construire et signer des transactions, attendre la finalité, suivre les événements en continu et vous connecter à un portefeuille depuis une application iPhone, iPad ou Mac.

Le paquet dépend de la cible binaire native `NoritoBridge`. La résolution du paquet valide l’artefact `NoritoBridge.xcframework` avant la compilation, et les chemins de code des transactions ou de la cryptographie Connect lèvent des erreurs de pont indisponible lorsque les symboles natifs ne sont pas chargés.

## Gestionnaire de paquets Swift {#swift-package-manager}

Lorsque vous développez avec une copie de travail de l’espace de travail, indiquez à SwiftPM le répertoire local du paquet `IrohaSwift/`. L’identité de paquet utilisée par `Package.swift` est `IrohaSwift` :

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

Adaptez le chemin à votre application. Gardez le paquet dans la copie de travail du dépôt : il utilise les paquets sources de `vendor/nearby` et `vendor/boringssl-swiftpm`.

### Compiler le pont natif {#build-the-native-bridge}

Vous avez besoin de Xcode complet, de Python 3.12 et de Rust 1.99.1 avec ses cibles Apple. Récupérez d’abord les dépendances Rust, car la compilation s’exécute hors ligne :

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

Les deux valeurs `MOBILE_SDK_WALLET_RUNTIME` déterminent qui signe les fichiers du portefeuille Kagemusha que l’application accepte : un nom d’autorité et sa clé publique Ed25519, sous la forme de 64 chiffres hexadécimaux minuscules.

Le script compile `NoritoBridge.xcframework` pour macOS, les appareils iOS et le simulateur iOS. Le résultat est destiné au développement sur votre propre machine. Avant de l’utiliser, suivez les étapes de validation de [Intégration Swift locale à la copie de travail](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). Le même document décrit la compilation pour une application publiée.

Définissez `MOBILE_SDK_APPLE_ARTIFACT_DIR` dans l’environnement qui lance Xcode ou `swift build`. Sans cette variable, le paquet cherche `dist/NoritoBridge.xcframework` dans le dépôt.

Pour consommer plutôt un pont publié, installez l'archive `NoritoBridge` correspondante avec le vérificateur consommateur avant que SwiftPM ne résolve le paquet. Il nécessite une extraction propre du commit producteur ou de son enfant exact d'épinglage mécanique, une copie externe en lecture seule du `Cargo.lock` de cette extraction, Python 3.10+ et les outils en ligne de commande Apple, mais pas la chaîne d'outils Rust du producteur. Prenez le SHA-256 de l'archive et le commit producteur complet dans des preuves de publication authentifiées de manière indépendante, et non dans le téléchargement lui-même :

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

`IrohaSwift/VERSION` définit la version du paquet et de l'archive. La première version publique signée n'a pas encore été promue. Consultez [Installation de NoritoBridge côté consommateur](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## Démarrage rapide {#quickstart}

Le SDK Swift n’envoie de requêtes signées qu’en HTTPS. Il refuse de joindre les identifiants d’accès d’un compte à une adresse `http://`, y compris `http://127.0.0.1`. Les exemples utilisent donc le réseau de test public Taira, où vous avez besoin d’un [compte approvisionné](/fr/cookbook/connect-to-taira.md). Pour utiliser un réseau local, placez un proxy TLS devant son port Torii.

### Se connecter {#connect}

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

`networkIdLiteral` est le hash du bloc de genèse du réseau. Il commence par `hash:`. `networkPrefix` est le préfixe d’adresse : 369 sur Taira et 753 par défaut. `Keypair.generate()` crée une nouvelle clé Ed25519.

### Lire {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` demande la page suivante lorsque la boucle l’atteint. `page` lit une page et renvoie `items`, `nextCursor` et `total`. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` et `assetHolders(of:)` fonctionnent de la même manière.

## Essayer Taira en lecture seule {#try-taira-read-only}

Commencez par une simple sonde HTTP pour confirmer que l’appareil ou le simulateur peut joindre le point de terminaison public de Taira :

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

Utilisez la même vérification `URLSession` pour `https://taira.sora.org/v1/assets/definitions?limit=5` pendant que vous construisez l’UI et le comportement des nouvelles tentatives. Ne passez aux fonctions de soumission de `IrohaSDK` qu’une fois que l’application charge les clés du signataire depuis un stockage sécurisé et que le compte est approvisionné sur Taira.

## Soumettre et confirmer {#submit-and-confirm}

Pour construire et soumettre une transaction, utilisez les fonctions utilitaires de `IrohaSDK`. Elles appellent l’encodeur de transactions fondé sur le pont natif :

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

Le brouillon de frais indique que le compte signataire paie. `quotedPayload` construit la transaction, demande ses frais exacts à Torii et la reconstruit avec les limites renvoyées. Vous signez et envoyez ensuite cette charge utile. Le réseau ne prélève jamais plus que les limites signées. Cette fonction utilitaire nécessite une clé Ed25519.

`submitAndWait` rend la main lorsque la transaction est `Applied`.

Si vous connaissez déjà un montant maximal sûr pour les frais, placez-le dans la requête comme limite de prélèvement et utilisez la forme courte. Elle n’exige pas de requête signée :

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

`TransferRequest`, `MintRequest` et `BurnRequest` valident avant la signature les ID de compte canoniques et les ID de définition d’actif canoniques en Base58 sans préfixe.

## Suivre les événements en continu {#stream-events}

::: warning
`streamEvents(filter:)` accepte un filtre sur les champs de `ToriiEventFields`. Les flux sont uniquement en direct et ne rejouent pas les événements passés. Ouvrez-en un avant de soumettre, et lisez le statut de la transaction après une reconnexion.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Gérer les erreurs {#handle-errors}

| Erreur | Signification |
| --- | --- |
| `ToriiClientError.api` | Torii a rejeté la requête. Sa valeur contient `code`, `message` et `details`. |
| `ToriiClientError.invalidQuery` | La requête est invalide. Le SDK ne l’a pas envoyée. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | Le SDK et le nœud proviennent de révisions différentes. |
| `PipelineStatusError.failure` | La transaction s’est terminée avec le statut `Rejected` ou `Expired`. |
| `PipelineStatusError.timeout` | Le résultat est inconnu. Vérifier le hash ; ne pas envoyer de nouvelle transaction. |

## Séquestre natif {#native-escrow}

Swift construit des instructions de séquestre de place de marché sous forme de charges utiles Norito JSON via `NativeEscrowInstructionBuilders` ou les assistants équivalents `IrohaSDK.build*Escrow*`. Voir [Compte séquestre d'actifs natifs](/fr/blockchain/escrow.md#swift-and-ios) pour des exemples et le jeton de permission du résolveur de litiges.

## Signature {#signing}

`Keypair` est l’API simplifiée pour Ed25519. Pour d’autres algorithmes, utilisez `generateSigningKey()` ou `signingKey(fromSeed:)` sur `IrohaSDK`. Ces méthodes créent une clé ML-DSA-65, sauf si vous passez un autre `defaultSigningAlgorithm` lorsque vous construisez l’`IrohaSDK` :

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Passez la clé à `sdk.buildSignedTransfer(transfer:signingKey:)`, puis soumettez l’enveloppe renvoyée.

L’énumération `SigningAlgorithm` comprend Ed25519, secp256k1, les variantes normale et courte de BLS, ML-DSA-65, ML-DSA-87, les jeux de paramètres GOST R 34.10-2012, SM2 et Aigis-sig2 avec SM3. La prise en charge du pont natif est nécessaire en dehors des fonctions simplifiées pour Ed25519.

## Connect {#connect-1}

Le client Connect est écrit en Swift, avec une cryptographie et des codecs de trames qui reposent sur `NoritoBridge` :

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

Les clés de l’application sont des clés ML-KEM-768 nouvellement créées pour cette session, et non des clés de compte.

`ConnectSession` gère les contrôles d’ouverture et de fermeture, la lecture des enveloppes chiffrées, les clés de direction, le contrôle de flux, les flux d’événements, les flux de soldes et les journaux de diagnostic.

## Couverture actuelle {#current-coverage}

Le code source Swift comprend actuellement :

- les fonctions HTTP de `ToriiClient` pour les comptes, les actifs, les alias, les pages de l’explorateur, les RWA, les contrats, la multisignature, la gouvernance, les abonnements, la disponibilité des données, les actifs confidentiels, le statut du nœud et de l’environnement d’exécution, l’état de santé, les métriques et les flux SSE
- constructeurs de transactions `IrohaSDK` et utilitaires de soumission et d’interrogation du statut pour le transfert, l’émission, la destruction, l’enregistrement d’actifs ZK, les métadonnées, les revendications d’identifiant, l’enregistrement multisignature, le déploiement de contrats et les bulletins de vote de gouvernance
- la prise en charge d’une file d’attente de transactions en attente avec `PendingTransactionQueue` et `FilePendingTransactionQueue`
- des fonctions utilitaires pour les adresses de compte et I105 avec `AccountAddress` et `AccountId`
- des interfaces de signature Ed25519, secp256k1, ML-DSA, BLS, GOST et SM2, avec prise en charge du pont natif lorsqu’il est nécessaire
- constructeurs natifs de charges utiles d’instructions pour le séquestre de place de marché et l’annulation de verrou d’actif
- des fonctions utilitaires Connect pour WebSocket, les trames, la cryptographie, les sessions, les files d’attente, le rejeu et le diagnostic
- messages V1 du portefeuille Kagemusha, inscription et stockage des clés sur iPhone, ainsi que les transports par code QR, Nearby et NFC qui les acheminent
- instructions d’appel Kaigi et preuves d’appel privé ; voir [Autorisation Kaigi](/fr/guide/tutorials/kaigi.md)
- des fonctions utilitaires pour SoraFS, la disponibilité des données et les preuves jointes

## Exemples d’API {#api-examples}

Utilisez `IrohaSwift/Sources/IrohaSwift` pour l’implémentation publique et `IrohaSwift/Tests/IrohaSwiftTests` pour des exemples d’utilisation testés, issus de la même révision des sources.

## Fichiers sources de référence {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
