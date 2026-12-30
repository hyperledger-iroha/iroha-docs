---
translation_locale: dz
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# Swift དང་ iOS {#swift-and-ios}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

འབྱུང་ཁུངས་ངོ་མའི་ལཱ་གི་ས་སྒོ་ལས་བཀྲམ་སྤེལ་འབད་མི་ Swift SDK འདི་ `IrohaSwift/` འོག་གི་ `IrohaSwift` ཟེར་མི་ Swift ཐུམ་སྒྲིལ་ཨིན། དེའི་ཐུམ་སྒྲིལ་ཁ་གསལ་ཡིག་སྣོད་ནང་དཔེ་མཛོད་ཐོན་སྐྱེད་ `IrohaSwift` དང་ `IrohaSwiftMobileTransports` དེ་ལས་ `IrohaSwiftTransferUI` གསུམ་ངེས་འཛིན་འབད་ཡོདཔ་དང་ Swift ལག་ཆས་ 5.9 དང་གཅིག་ཁར་ iOS 15+ དང་ macOS 12+ ལུ་དམིགས་ཡོད།

iPhone, iPad ཡང་ན་ Mac གློག་རིམ་ནང་ལས་ རྩིས་དེབ་ཀྱི་གནས་སྟངས་ལྷག་ནི་ ཚོང་འབྲེལ་བཟོ་སྟེ་མིང་རྟགས་བཀོད་ནི་ མཐའ་བཅད་ཚུན་བསྒུག་ནི་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི་དང་དངུལ་ཁུག་མཐུད་ནི་ལུ་འདི་ལག་ལེན་འཐབ།

ཐུམ་སྒྲིལ་དེ་རང་ལུགས་བཱའི་ན་རི་དམིགས་ཡུལ་ `NoritoBridge` ལུ་བརྟེནམ་ཨིན། ཐུམ་སྒྲིལ་གྱི་རྟེན་ཆས་གཏན་འཁེལ་བཟོཝ་ད་ བཟོ་སྐྲུན་མ་འབད་བའི་ཧེ་མ་ `NoritoBridge.xcframework` གྲུབ་ཆས་བདེན་དཔྱད་འབདཝ་ཨིན། རང་ལུགས་བརྡ་རྟགས་ཚུ་མངོན་གསལ་མ་འབད་བ་ཅིན་ ཚོང་འབྲེལ་ཡང་ན་ Connect གསང་ཡིག་རིག་པའི་ལམ་ཚུ་ནང་ཟམ་མི་ཐོབ་པའི་འཛོལ་བ་འཐོནམ་ཨིན།

## Swift Package Manager ལག་ལེན་འཐབ་ནི {#swift-package-manager}

ལཱ་གི་ས་སྒོའི་འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ཐོག་ལུ་གོང་འཕེལ་གཏངམ་ད་ SwiftPM དེ་ས་གནས་ཀྱི་ `IrohaSwift/` ཐུམ་སྒྲིལ་སྣོད་ཐོ་ལུ་གཏད། `Package.swift` གིས་སྤྱོད་མི་ཐུམ་སྒྲིལ་གྱི་ངོ་རྟགས་འདི་ `IrohaSwift` ཨིན:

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

རང་གི་གློག་རིམ་དང་བསྟུན་ཏེ་འགྲུལ་ལམ་བཅོ། ཐུམ་སྒྲིལ་གྱིས་ `vendor/nearby` དང་ `vendor/boringssl-swiftpm` ནང་གི་འབྱུང་ཁུངས་ཐུམ་སྒྲིལ་ཚུ་ལག་ལེན་འཐབ་ནི་དེ་གིས་ དེ་ཀོཌི་མཛོད་ཀྱི་འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ནང་བཞག།

### རང་ལུགས་ཟམ་བཟོ་སྐྲུན་འབད་ནི {#build-the-native-bridge}

Xcode ཆ་ཚང་དང་ Python 3.12 དེ་ལས་ Apple དམིགས་ཡུལ་ཚུ་དང་བཅས་པའི་ Rust 1.99.1 དགོ། བཟོ་སྐྲུན་དེ་ཡོངས་འབྲེལ་མ་མཐུད་པར་འབདཝ་ལས་ ཧེ་མ་ Rust རྟེན་ཆས་ཚུ་ལེན།

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME` གནས་གོང་གཉིས་ཀྱིས་གློག་རིམ་གྱིས་ངོས་ལེན་འབད་མི་ Kagemusha དངུལ་ཁུག་གི་ཡིག་སྣོད་ཚུ་ལུ་མིང་རྟགས་ག་གིས་བཀོད་ནི་ཨིན་ན་གདམ་ཨིན། དེ་གཉིས་དབང་ཆ་འཆང་མིའི་མིང་དང་ ཡིག་ཆུང་གི་བཅུ་དྲུག་གཞི་ཅན་ཨང་ཡིག་ 64 སྦེ་བཀོད་མི་དེ་གི་ Ed25519 མི་མང་ལྡེ་མིག་ཨིན།

ཡིག་ཚུགས་ཀྱིས་ macOS དང་ iOS ཐབས་འཕྲུལ་ཚུ་ དེ་ལས་ iOS དཔེ་བཟོ་འཕྲུལ་ཆས་ལུ་ `NoritoBridge.xcframework` བཟོ་སྐྲུན་འབདཝ་ཨིན། གྲུབ་འབྲས་དེ་རང་གི་གློག་རིག་གུ་གསར་བཟོ་འབད་ནི་ལུ་ཨིན། ལག་ལེན་མ་འཐབ་པའི་ཧེ་མ་ [འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ནང་ Swift མཉམ་སྦྲགས་འབད་ནི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) ནང་གི་བདེན་དཔྱད་རིམ་པ་ཚུ་མཇུག་བསྡུ། ཡིག་ཆ་དེ་ནང་ར་གསར་བཏོན་གློག་རིམ་བཟོ་སྐྲུན་འབད་ཐངས་བཤད་ཡོད།

Xcode ཡང་ན་ `swift build` འགོ་བཙུགས་མི་མཐའ་འཁོར་ནང་ `MOBILE_SDK_APPLE_ARTIFACT_DIR` གི་གནས་གོང་བཀོད། དེ་མེད་པ་ཅིན་ཐུམ་སྒྲིལ་གྱིས་ཀོཌི་མཛོད་ནང་ `dist/NoritoBridge.xcframework` འཚོལཝ་ཨིན།

དེའི་ཚབ་ལུ་ དཔར་བསྐྲུན་འབད་ཡོད་པའི་ ཟམ་པ་ཅིག་ ལག་ལེན་འཐབ་ནིའི་དོན་ལུ་ SwiftPM གིས་ ཐུམ་སྒྲིལ་འདི་ མ་སེལ་བའི་ཧེ་མ་ མཐུན་སྒྲིག་ཅན་གྱི་ `NoritoBridge` ཡིག་མཛོད་འདི་ ལག་ལེན་པའི་ བདེན་དཔྱད་ལག་ཆས་ལག་ལེན་འཐབ་སྟེ་ གཞི་བཙུགས་འབད། དེ་ལུ་ ཡིག་མཛོད་བཟོ་བཏོན་འབད་སའི་ཀོ་མིཊ་ ཡང་ན་ གཏན་སྦྱར་གྱི་བསྒྱུར་བ་རྐྱངམ་ཅིག་འབད་ཡོད་པའི་ དེའི་ཐད་ཀར་གྱི་བུ་ཀོ་མིཊ་དེའི་ འདྲ་བཤུས་གཙང་མ་ཅིག་ འདྲ་བཤུས་དེའི་ `Cargo.lock` གི་ ཕྱི་ཁའི་ ལྷག་ནི་རྐྱངམ་ཅིག་གི་ འདྲ་བཤུས་ Python 3.10+ དེ་ལས་ Apple བཀའ་རྒྱ་གྲལ་ཐིག་ལག་ཆས་ཚུ་ དགོཔ་ཨིན་རུང་ བཟོ་བཏོན་པའི་ Rust ལག་ཆས་རིམ་པ་ མི་དགོ། ཡིག་མཛོད་ཀྱི་ SHA-256 དང་ ཡིག་མཛོད་བཟོ་བཏོན་འབད་སའི་ཀོ་མིཊ་གི་ངོ་རྟགས་ཆ་ཚང་འདི་ ཕབ་ལེན་རང་ལས་མེན་པར་ སོ་སོ་སྦེ་ བདེན་དཔྱད་འབད་ཡོད་པའི་ གསར་བཏོན་སྒྲུབ་བྱེད་ལས་ ལེན་:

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

`IrohaSwift/VERSION` གིས་ ཐུམ་སྒྲིལ་དང་ ཡིག་མཛོད་ཀྱི་ ཐོན་རིམ་ གཞི་སྒྲིག་འབདཝ་ཨིན། མིང་རྟགས་བཀོད་ཡོད་པའི་ མི་མང་གསར་བཏོན་དང་པ་འདི་ ད་ལྟོ་ཚུན་ མི་མང་ལུ་སྤེལ་ནིའི་གནས་རིམ་ལུ་ མ་ལྷོད་པས། [NoritoBridge ལག་ལེན་པའི་ གཞི་བཙུགས་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) ལུ་བལྟ།

## མགྱོགས་པར་འགོ་བཙུགས་ནི {#quickstart}

Swift SDK གིས་མིང་རྟགས་ཅན་གྱི་ཞུ་བ་ཚུ་ HTTPS ཐོག་ལས་རྐྱངམ་ཅིག་གཏངམ་ཨིན། `http://127.0.0.1` རྩིས་ཏེ་ `http://` ཁ་བྱང་ག་ལུ་ཡང་རྩིས་ཐོའི་ངོ་སྤྲོད་གནད་སྡུད་སྦྲགས་མི་བཏུབ། དེ་འབདཝ་ལས་དཔེ་ཚུ་ནང་མི་མང་ Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་ལག་ལེན་འཐབ་ཨིནམ་དང་ དེ་ཁར་ [དངུལ་བཙུགས་ཡོད་པའི་རྩིས་ཐོ](/dz/cookbook/connect-to-taira.md) དགོ། ས་གནས་ཡོངས་འབྲེལ་ལག་ལེན་འཐབ་ནི་ལུ་དེ་གི་ Torii པོརཊི་གི་གདོང་ཁར་ TLS ཚབ་སར་བར་བཙུགས།

### མཐུད་ནི {#connect}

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

`networkIdLiteral` དེ་ཡོངས་འབྲེལ་གྱི་འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཧེཤ་ཨིན། དེ་ `hash:` ལས་འགོ་བཙུགསཔ་ཨིན། `networkPrefix` དེ་ཁ་བྱང་སྔོན་རྟགས་ཨིནམ་དང་ Taira ལུ་ 369 དང་སྔོན་སྒྲིག་ལུ་ 753 ཨིན། `Keypair.generate()` གིས་ Ed25519 ལྡེ་མིག་གསརཔ་བཟོཝ་ཨིན།

### ལྷག་ནི {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

འཁོར་རིམ་དེ་ཤོག་ལེབ་ཤུལ་མམ་གུ་ལྷོདཔ་ད་ `items` གིས་ཤོག་ལེབ་དེ་ཞུཝ་ཨིན། `page` གིས་ཤོག་ལེབ་གཅིག་ལྷག་སྟེ་ `items` དང་ `nextCursor` དེ་ལས་ `total` སླར་ལོག་བྱིནམ་ཨིན། `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` དང་ `assetHolders(of:)` གིས་ཡང་དེ་སྦེ་ར་ལཱ་འབདཝ་ཨིན།

## Taira ལྷག་ནི་རྐྱངམ་ཅིག་སྦེ་ཚོད་བལྟ {#try-taira-read-only}

ཐབས་འཕྲུལ་ཡང་ན་མཚུངས་བཟོ་ཆས་ཀྱིས་མི་མང་ Taira མཐུད་ས་ལུ་ལྷོད་ཚུགསཔ་ངེས་གཏན་བཟོ་ནི་ལུ་ འགོ་དང་པ་ར་ HTTP ཞུ་བ་འཇམ་སམ་ཅིག་བཏང་སྟེ་བལྟ:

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

UI དང་ལོག་འབད་རྩོལ་བསྐྱེད་ཐངས་བཟོ་བའི་སྐབས་ལུ་ `https://taira.sora.org/v1/assets/definitions?limit=5` ལུ་ `URLSession` ཞིབ་དཔྱད་དེ་རང་ལག་ལེན་འཐབ། གློག་རིམ་གྱིས་ཉེན་སྲུང་ཅན་གྱི་གསོག་འཇོག་ལས་མིང་རྟགས་བཀོད་མིའི་གནད་སྡུད་ནང་ལེན་འབད་ཡོདཔ་དང་ Taira གུ་རྩིས་ཐོ་ནང་དངུལ་བཙུགས་ཚར་ཞིནམ་ལས་རྐྱངམ་ཅིག་ `IrohaSDK` གི་ཕུལ་ནིའི་གྲོགས་རམ་ལུ་སོར།

## ཕུལ་ཏེ་ངེས་གཏན་བཟོ་ནི {#submit-and-confirm}

ཚོང་འབྲེལ་ཅིག་བཟོ་སྟེ་ཕུལ་ནི་ལུ་ `IrohaSDK` གྲོགས་རམ་ཚུ་ལག་ལེན་འཐབ། དེ་ཚུ་གིས་རང་ལུགས་ཟམ་ལུ་བརྟེན་མི་ཚོང་འབྲེལ་ཨེན་ཀོཌི་འབད་མི་དེ་འབོདཔ་ཨིན:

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

འཐུས་ཀྱི་ཟིན་བྲིས་ནང་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོདཔ་ཨིནམ་སྟོནམ་ཨིན། `quotedPayload` གིས་ཚོང་འབྲེལ་བཟོ་ Torii ལས་དེ་གི་འཐུས་ཏག་ཏག་ཞུ་སྟེ་ ལོག་ཐོབ་མི་ཚད་བཀག་དང་གཅིག་ཁར་ཚོང་འབྲེལ་ལོག་བཟོཝ་ཨིན། དེ་ལས་ཁྱོད་ཀྱིས་ནང་དོན་གནད་སྡུད་དེ་ལུ་མིང་རྟགས་བཀོད་དེ་གཏང་། ཡོངས་འབྲེལ་གྱིས་མིང་རྟགས་བཀོད་པའི་ཚད་བཀག་ལས་ལྷག་སྟེ་ནམ་ཡང་མི་ལེན། གྲོགས་རམ་འདི་ལུ་ Ed25519 ལྡེ་མིག་དགོ།

ཚོང་འབྲེལ་ `Applied` འགྱོཝ་ད་ `submitAndWait` ལས་ལན་ཐོབ་ཨིན།

ཉེན་ཁ་མེད་པའི་འཐུས་མཐོ་ཤོས་ཧེ་མ་ལས་ཤེས་པ་ཅིན་ ཞུ་བ་ནང་འཐུས་ལེན་ནིའི་ཚད་བཀག་སྦེ་བཙུགས་ཏེ་རྣམ་པ་ཐུང་ཀུ་དེ་ལག་ལེན་འཐབ། དེ་ལུ་མིང་རྟགས་ཅན་གྱི་ཞུ་བ་མི་དགོ།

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

`TransferRequest` དང་ `MintRequest` དེ་ལས་ `BurnRequest` གིས་མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ ཚད་ལྡན་རྩིས་ཐོའི་ ID དང་སྔོན་རྟགས་མེད་པའི་ཚད་ལྡན་ Base58 རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ ID བདེན་དཔྱད་འབདཝ་ཨིན།

## འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

::: warning
`streamEvents(filter:)` གིས་ `ToriiEventFields` ནང་གི་ས་སྒོ་ཚུ་ལུ་ཚགས་མ་ཅིག་ལེནམ་ཨིན། རྒྱུན་སྤེལ་ཚུ་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིནམ་དང་ཧེ་མའི་འབྱུང་རྐྱེན་ཚུ་ལོག་མི་གཏང་། མ་ཕུལ་བའི་ཧེ་མ་རྒྱུན་སྤེལ་ཅིག་ཁ་ཕྱེ་སྟེ་ ལོག་མཐུད་ཞིནམ་ལས་ཚོང་འབྲེལ་གྱི་གནས་ཚད་ལྷག།
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## འཛོལ་བ་སེལ་ནི {#handle-errors}

| འཛོལ་བ | གོ་དོན |
| --- | --- |
| `ToriiClientError.api` | Torii གིས་ཞུ་བ་ངོས་ལེན་མ་འབད། དེ་གི་གནས་གོང་ནང་ `code` དང་ `message` དེ་ལས་ `details` ཡོད། |
| `ToriiClientError.invalidQuery` | འདྲི་དཔྱད་ནུས་མེད་ཨིན། SDK གིས་མ་བཏང་། |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK དང་མཐུད་མཚམས་གཉིས་བསྐྱར་བཅོས་སོ་སོ་ལས་ཨིན། |
| `PipelineStatusError.failure` | ཚོང་འབྲེལ་ `Rejected` ཡང་ན་ `Expired` སྦེ་མཇུག་བསྡུ་ཡི། |
| `PipelineStatusError.timeout` | ཚོང་འབྲེལ་གྱི་གྲུབ་འབྲས་ག་ཅི་ཨིན་ན་མ་ཤེས། ཧེཤ་ཞིབ་དཔྱད་འབད། ཚོང་འབྲེལ་གསརཔ་མ་གཏང་། |

## རང་ལུགས་བར་གཏོགས་བདག་ཉར {#native-escrow}

Swift གིས་ ཚོང་རའི་བར་གཏོགས་བདག་ཉར་གྱི་བཀོད་རྒྱ་ཚུ་ `NativeEscrowInstructionBuilders` ཡང་ན་ དེ་དང་འདྲ་མཉམ་གྱི་ `IrohaSDK.build*Escrow*` ཆ་རོགས་ཚུ་གི་ཐོག་ལས་ Norito JSON ནང་དོན་གནད་སྡུད་ཚུ་སྦེ་ བཟོཝ་ཨིན། དཔེ་ཚུ་དང་ རྩོད་གཞི་སེལ་མིའི་གནང་བའི་ཊོ་ཀེན་གྱི་དོན་ལུ་ [རང་སའི་རྒྱུ་དངོས་བཅོལ་ཉར](/dz/blockchain/escrow.md#swift-and-ios) ལུ་བལྟ།

## མིང་རྟགས་བཀོད་ནི {#signing}

`Keypair` དེ་ Ed25519 ལག་ལེན་འཇམ་ནིའི་ API ཨིན། ཨཱལ་གོ་རི་དམ་གཞན་ཚུ་ལུ་ `IrohaSDK` གུ་ `generateSigningKey()` ཡང་ན་ `signingKey(fromSeed:)` ལག་ལེན་འཐབ། `IrohaSDK` བཟོཝ་ད་ `defaultSigningAlgorithm` གཞན་ཅིག་མ་སྤྲོད་པ་ཅིན་དེ་ཚུ་གིས་ ML-DSA-65 ལྡེ་མིག་བཟོཝ་ཨིན།

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

ལྡེ་མིག་དེ་ `sdk.buildSignedTransfer(transfer:signingKey:)` ལུ་སྤྲོད་དེ་ ལོག་ཐོབ་མི་མིང་རྟགས་ཅན་གྱི་ཐུམ་སྒྲིལ་ཕུལ།

`SigningAlgorithm` གི་ཐོ་བཀོད་རིགས་ནང་ Ed25519, secp256k1, BLS རྣམ་གྲངས་སྤྱིར་བཏང་དང་ཆུང་ཀུ་ ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 ཚད་བཟུང་ཚོགས་ཚུ་ SM2 དང་ SM3 དང་བཅས་པའི་ Aigis-sig2 ཚུདཔ་ཨིན། Ed25519 ལག་ལེན་འཇམ་པའི་ལམ་མ་གཏོགས་ གཞན་ལུ་རང་ལུགས་ཟམ་གྱི་རྒྱབ་སྐྱོར་དགོ།

## Connect {#connect-1}

Connect ཞབས་ཏོག་ལེན་མི་འདི་ Swift འབྱུང་ཁུངས་ཀོཌི་ནང་བཟོ་ཡོདཔ་དང་གསང་རྩིས་དང་གཞི་ཁྲམ་གྱི་ཀོ་ཌེཀ་ཚུ་ `NoritoBridge` ལུ་བརྟེནམ་ཨིན:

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

གློག་རིམ་གྱི་ལྡེ་མིག་ཚུ་ལཱ་ཡུན་འདི་ལུ་གསརཔ་བཟོ་མི་ ML-KEM-768 ལྡེ་མིག་ཨིན། རྩིས་ཐོའི་ལྡེ་མིག་མེན།

`ConnectSession` གིས་ཁ་ཕྱེ་ནི་དང་བསྡམ་ནིའི་ཚད་འཛིན་ གསང་བཟོ་འབད་ཡོད་པའི་ཐུམ་སྒྲིལ་ལྷག་ནི་ ཁ་ཕྱོགས་རེ་རེའི་ལྡེ་མིག་དང་རྒྱུན་འགྲོས་ཚད་འཛིན་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་དང་ལྷག་ལུས་རྒྱུན་སྤེལ་ སྐྱོན་བརྟག་ཉིན་ཐོ་ཚུ་འཛིན་སྐྱོང་འཐབ་ཨིན།

## ད་ལྟོ་ཚུད་ཡོད་མི་ཚུ {#current-coverage}

ད་ལྟོ་ Swift འབྱུང་ཁུངས་ཀོཌི་ནང་གཤམ་གསལ་ཚུ་ཚུདཔ་ཨིན:

- རྩིས་ཐོ་དང་རྒྱུ་དངོས་ མིང་གཞན་དང་འཚོལ་ཞིབ་ཆས་ཀྱི་ཤོག་ལེབ་ RWA དང་གན་རྒྱ་ མིང་རྟགས་སྣ་མང་དང་གཞུང་སྐྱོང་ མཁོ་མངགས་དང་གནད་སྡུད་ཐོབ་ཚུགས་ནི་ གསང་བའི་རྒྱུ་དངོས་ མཐུད་མཚམས་དང་གཡོག་བཀོལ་མ་ལག་གི་གནས་ཚད་ ལཱ་ལེགས་ཤོམ་འབད་མི་འབད་ ཚད་འཇལ་གྲངས་ཐོ་དང་ SSE རྒྱུན་སྤེལ་ཚུ་ལུ་ `ToriiClient` HTTP གྲོགས་རམ་ཚུ
- སྤོ་སོར་འབད་ནི་ གསར་བཏོན་འབད་ནི་ རྩ་མེད་གཏང་ནི་ ZK རྒྱུ་དངོས་ཐོ་བཀོད་ མེ་ཊ་ཌེ་ཊ་ ངོ་རྟགས་ཐོབ་བརྗོད་ མིང་རྟགས་སྣ་མང་ཐོ་བཀོད་ གན་རྒྱ་བཀྲམ་སྤེལ་དང་གཞུང་སྐྱོང་རྒྱན་ཤོག་ཚུ་ལུ་ `IrohaSDK` ཚོང་འབྲེལ་བཟོ་ཆས་དང་ཕུལ་ནི་/ཡང་བསྐྱར་འདྲི་ནིའི་གྲོགས་རམ་ཚུ
- `PendingTransactionQueue` དང་ `FilePendingTransactionQueue` བརྒྱུད་དེ་བསྒུག་སྡོད་མི་ཚོང་འབྲེལ་གྱི་གྱལ་རིམ་ལུ་རྒྱབ་སྐྱོར
- `AccountAddress` དང་ `AccountId` བརྒྱུད་དེ་རྩིས་ཐོའི་ཁ་བྱང་དང་ I105 གྲོགས་རམ་ཚུ
- Ed25519 དང་ secp256k1 དང་ ML-DSA དང་ BLS དང་ GOST དེ་ལས་ SM2 མིང་རྟགས་བཀོད་ནིའི་འབྲེལ་མཐུད་ཚུ་དང་དགོ་སར་རང་ལུགས་ཟམ་གྱི་རྒྱབ་སྐྱོར
- ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་དང་རྒྱུ་དངོས་བཀག་སྡོམ་འབད་མི་ཆ་མེད་གཏང་ནི་ལུ་ རང་ལུགས་བར་གཏོགས་བདག་ཉར་བཀོད་རྒྱའི་ནང་དོན་གནད་སྡུད་བཟོ་ཆས་ཚུ
- Connect WebSocket དང་གཞི་ཁྲམ་ གསང་རྩིས་དང་ལཱ་ཡུན་ གྱལ་རིམ་དང་འཕྲིན་དོན་ལོག་གཏང་ནི་ སྐྱོན་བརྟག་གི་གྲོགས་རམ་ཚུ
- Kagemusha དངུལ་ཁུག་གི་ V1 འཕྲིན་དོན་དང་ཐོ་བཀོད་ iPhone ལྡེ་མིག་གསོག་འཇོག་ དེ་ལས་དེ་ཚུ་བརྒྱུད་གཏང་མི་ QR, Nearby དང་ NFC ཚུ
- Kaigi ཁ་པར་གྱི་བཀོད་རྒྱ་དང་གསང་བའི་ཁ་པར་གྱི་བདེན་ཁུངས་ཚུ་ [Kaigi དབང་ཆ་སྤྲོད་ནི](/dz/guide/tutorials/kaigi.md) བལྟ།
- SoraFS དང་གནད་སྡུད་ཐོབ་ཚུགས་ནི་ བདེན་ཁུངས་སྦྲགས་ནིའི་གྲོགས་རམ་ཚུ

## API དཔེ་ཚུ {#api-examples}

མི་མང་ལུ་ཕྱེ་མི་ལག་བསྟར་ཀོཌི་ལུ་ `IrohaSwift/Sources/IrohaSwift` དང་ འབྱུང་ཁུངས་ཀོཌི་གི་བསྐྱར་བཅོས་དེ་རང་ལས་བརྟག་དཔྱད་འབད་ཚར་མི་ལག་ལེན་དཔེ་ཚུ་ལུ་ `IrohaSwift/Tests/IrohaSwiftTests` ལག་ལེན་འཐབ།

## འབྱུང་ཁུངས་གཞི་བསྟུན་ཚུ {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
