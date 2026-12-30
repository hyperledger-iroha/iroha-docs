# Swift and iOS

[Run the transfer](/guide/tutorials/index.md#run-the-transfer)

The Swift SDK shipped by the upstream workspace is the `IrohaSwift` Swift
package under `IrohaSwift/`. Its package manifest defines three library
products—`IrohaSwift`, `IrohaSwiftMobileTransports`, and
`IrohaSwiftTransferUI`—and targets iOS 15+ and macOS 12+ with Swift tools 5.9.

Use it to read ledger state, build and sign transactions, wait for finality,
stream events, and connect to a wallet from an iPhone, iPad, or Mac application.

The package depends on the native `NoritoBridge` binary target. Package
resolution validates the `NoritoBridge.xcframework` artifact before building,
and transaction or Connect crypto paths throw bridge-unavailable errors when the
native symbols are not loaded.

## Swift Package Manager

When developing against a checked-out workspace, point SwiftPM at the local
`IrohaSwift/` package directory. The package identity used by
`Package.swift` is `IrohaSwift`:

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

Adjust the path for your app. Keep the package inside the repository checkout:
it uses the source packages in `vendor/nearby` and `vendor/boringssl-swiftpm`.

### Build the Native Bridge

You need full Xcode, Python 3.12, and Rust 1.99.1 with its Apple targets. Fetch
the Rust dependencies first, because the build runs offline:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

The two `MOBILE_SDK_WALLET_RUNTIME` values select who signs the Kagemusha wallet
files that the app accepts: an authority name, and its public Ed25519 key as 64
lowercase hexadecimal digits.

The script builds `NoritoBridge.xcframework` for macOS, iOS devices, and the iOS
simulator. The result is for development on your own machine. Before you use it,
complete the validation steps in
[Checkout-local Swift integration](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration).
The same document describes the build for a released app.

Set `MOBILE_SDK_APPLE_ARTIFACT_DIR` in the environment that starts Xcode or
`swift build`. Without it, the package looks for
`dist/NoritoBridge.xcframework` in the repository.

To consume a published bridge instead, install the matching
`NoritoBridge` archive with the consumer verifier before SwiftPM resolves
the package. It needs a clean checkout of the producing commit or its exact
mechanical pin child, an external read-only copy of that checkout's
`Cargo.lock`, Python 3.10+, and Apple command-line tools, but not the
producer's Rust toolchain. Take the archive's
SHA-256 and full producing commit from independently authenticated release
evidence, not from the download itself:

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

`IrohaSwift/VERSION` sets the package and archive version. The first signed
public release has not been promoted yet. See
[NoritoBridge consumer installation](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## Quickstart

The Swift SDK sends signed requests only over HTTPS. It refuses to attach
account credentials to an `http://` address, including `http://127.0.0.1`. The
examples therefore use the public Taira testnet, where you need a
[funded account](/cookbook/connect-to-taira.md). To use a local network, put a
TLS proxy in front of its Torii port.

### Connect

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

`networkIdLiteral` is the hash of the network's genesis block. It starts with
`hash:`. `networkPrefix` is the address prefix: 369 on Taira and 753 by default.
`Keypair.generate()` creates a new Ed25519 key.

### Read

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` requests the next page when the loop reaches it. `page` reads one page
and returns `items`, `nextCursor`, and `total`. `domains`, `accounts`,
`assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)`,
and `assetHolders(of:)` work the same way.

## Try Taira Read-Only

Start with a plain HTTP probe to confirm the device or simulator can reach the
public Taira endpoint:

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

Use the same `URLSession` check for
`https://taira.sora.org/v1/assets/definitions?limit=5` while you are building
UI and retry behavior. Switch to `IrohaSDK` submit helpers only after the
app loads signer material from secure storage and the account is funded on
Taira.

## Submit and Confirm

To build and submit a transaction, use the `IrohaSDK` helpers. These call the
native bridge-backed transaction encoder:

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

The draft fee says that the signing account pays. `quotedPayload` builds the
transaction, asks Torii for its exact fee, and builds it again with the returned
limits. You then sign and send that payload. The network never charges more than
the signed limits. This helper needs an Ed25519 key.

`submitAndWait` returns when the transaction is `Applied`.

If you already know a safe maximum fee, put it in the request as a charge limit
and use the shorter form. It needs no signed request:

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

`TransferRequest`, `MintRequest`, and `BurnRequest` validate canonical account
IDs and canonical unprefixed Base58 asset-definition IDs before signing.

## Stream Events

::: warning
`streamEvents(filter:)` takes a filter over the fields in `ToriiEventFields`. The
streams are live only and do not replay past events. Open one before you submit,
and read the transaction status after a reconnect.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Handle Errors

| Error | Meaning |
| --- | --- |
| `ToriiClientError.api` | Torii rejected the request. Its value has `code`, `message`, and `details`. |
| `ToriiClientError.invalidQuery` | The query is invalid. The SDK did not send it. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | The SDK and the node come from different revisions. |
| `PipelineStatusError.failure` | The transaction ended as `Rejected` or `Expired`. |
| `PipelineStatusError.timeout` | The outcome is unknown. Check the hash; do not send a new transaction. |

## Native Escrow

Swift builds marketplace escrow instructions as Norito JSON
payloads through `NativeEscrowInstructionBuilders` or the equivalent
`IrohaSDK.build*Escrow*` helpers. See
[Native Asset Escrow](/blockchain/escrow.md#swift-and-ios) for examples
and the dispute resolver permission token.

## Signing

`Keypair` is the Ed25519 convenience API. For other algorithms, use
`generateSigningKey()` or `signingKey(fromSeed:)` on `IrohaSDK`. They create an
ML-DSA-65 key unless you pass another `defaultSigningAlgorithm` when you
construct the `IrohaSDK`:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Pass the key to `sdk.buildSignedTransfer(transfer:signingKey:)`, then submit the
returned envelope.

The `SigningAlgorithm` enum includes Ed25519, secp256k1, BLS normal
and small variants, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 parameter sets, SM2,
and Aigis-sig2 with SM3. Native bridge support is required outside the Ed25519
convenience path.

## Connect

The Connect client is implemented in Swift source, with crypto and frame codecs
backed by `NoritoBridge`:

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

The app keys are fresh ML-KEM-768 keys for this session, not account keys.

`ConnectSession` handles open and close controls, encrypted envelope reads,
direction keys, flow control, event streams, balance streams, and diagnostics
journals.

## Current Coverage

The Swift source currently includes:

- `ToriiClient` HTTP helpers for accounts, assets, aliases, explorer pages,
  RWA, contracts, multisig, governance, subscriptions, data availability,
  confidential assets, node/runtime status, health, metrics, and SSE streams
- `IrohaSDK` transaction builders and submit/poll helpers for transfer, mint,
  burn, ZK asset registration, metadata, identifier claims, multisig
  registration, contract deployment, and governance ballots
- pending transaction queue support through `PendingTransactionQueue` and
  `FilePendingTransactionQueue`
- account-address and I105 helpers through `AccountAddress` and `AccountId`
- Ed25519, secp256k1, ML-DSA, BLS, GOST, and SM2 signing surfaces, with native
  bridge support where required
- native escrow instruction payload builders for marketplace escrow and
  asset-lock cancellation
- Connect WebSocket, frame, crypto, session, queue, replay, and diagnostics
  helpers
- Kagemusha wallet V1 messages, enrollment, and iPhone key storage, plus the QR,
  Nearby, and NFC transports that carry them
- Kaigi call instructions and private-call proofs; see
  [Kaigi authorization](/guide/tutorials/kaigi.md)
- SoraFS, data-availability, and proof-attachment helpers

## API Examples

Use `IrohaSwift/Sources/IrohaSwift` for the public implementation and
`IrohaSwift/Tests/IrohaSwiftTests` for tested usage examples from the same
source revision.

## Source References

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
