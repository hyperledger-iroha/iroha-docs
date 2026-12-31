---
translation_locale: hy
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift և iOS {#swift-and-ios}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

Հիմնական պահոցի աշխատանքային տարածքի տրամադրած Swift SDK-ն `IrohaSwift` Swift փաթեթն է՝ `IrohaSwift/` գրացուցակում։ Փաթեթի մանիֆեստը սահմանում է գրադարանային երեք արտադրանք՝ `IrohaSwift`, `IrohaSwiftMobileTransports` և `IrohaSwiftTransferUI`, և նախատեսված է iOS 15+ և macOS 12+ հարթակների համար՝ Swift tools 5.9-ով։

Օգտագործեք այն՝ iPhone, iPad կամ Mac հավելվածից մատյանի վիճակը կարդալու, գործարքներ կառուցելու և ստորագրելու, վերջնականության սպասելու, իրադարձությունների հոսքը ստանալու և դրամապանակին միանալու համար։

Փաթեթը կախված է `NoritoBridge` նատիվ երկուական թիրախից։ Փաթեթի կախվածությունների լուծման ժամանակ մինչև կառուցումը ստուգվում է `NoritoBridge.xcframework` ֆայլը, իսկ եթե նատիվ սիմվոլները բեռնված չեն, գործարքների կամ Connect-ի կրիպտոգրաֆիկ գործողությունները առաջացնում են կամրջի անհասանելիության սխալներ։

## Տեղադրում Swift Package Manager-ով {#swift-package-manager}

Աշխատանքային տարածքի տեղային պատճենով մշակելիս SwiftPM-ին նշեք տեղային `IrohaSwift/` փաթեթի գրացուցակը։ `Package.swift`-ում օգտագործվող փաթեթի ինքնությունը `IrohaSwift` է՝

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

Ուղին հարմարեցրեք ձեր հավելվածին։ Փաթեթը պահեք պահոցի տեղային պատճենի ներսում. այն օգտագործում է `vendor/nearby`-ի և `vendor/boringssl-swiftpm`-ի սկզբնական կոդի փաթեթները։

### Նատիվ կամրջի կառուցում {#build-the-native-bridge}

Անհրաժեշտ են ամբողջական Xcode-ը, Python 3.12-ը և Rust 1.99.1-ը՝ Apple-ի իր թիրախներով։ Նախ ներբեռնեք Rust-ի կախվածությունները, քանի որ կառուցումը կատարվում է անցանց՝

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME`-ի երկու արժեքները որոշում են, թե ով է ստորագրում հավելվածի ընդունած Kagemusha դրամապանակի ֆայլերը. դրանք են լիազորողի անունը և նրա հանրային Ed25519 բանալին՝ 64 փոքրատառ տասնվեցական նիշով։

Սկրիպտը կառուցում է `NoritoBridge.xcframework`-ը macOS-ի, iOS սարքերի և iOS սիմուլյատորի համար։ Արդյունքը նախատեսված է միայն ձեր համակարգչում մշակման համար։ Օգտագործելուց առաջ կատարեք [Swift-ի ինտեգրումը տեղային պատճենից](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) փաստաթղթի ստուգման քայլերը։ Նույն փաստաթուղթը նկարագրում է նաև թողարկվող հավելվածի կառուցումը։

`MOBILE_SDK_APPLE_ARTIFACT_DIR`-ը սահմանեք այն միջավայրում, որը գործարկում է Xcode-ը կամ `swift build`-ը։ Առանց դրա փաթեթը պահոցում փնտրում է `dist/NoritoBridge.xcframework`-ը։

Փոխարենը հրապարակված կամուրջն օգտագործելու համար տեղադրեք համապատասխան `NoritoBridge` արխիվը սպառողի ստուգիչով՝ նախքան SwiftPM-ի կողմից փաթեթի լուծումը։ Դրա համար անհրաժեշտ են արտադրող commit-ի կամ դրա ճշգրիտ մեխանիկական ամրագրման զավակ commit-ի մաքուր աշխատանքային պատճենը, այդ պատճենի `Cargo.lock`-ի արտաքին՝ միայն ընթերցման պատճենը, Python 3.10+ և Apple-ի հրամանային տողի գործիքները, բայց ոչ արտադրողի Rust գործիքակազմը։ Արխիվի SHA-256-ը և արտադրող commit-ի ամբողջական հեշը վերցրեք անկախ նույնականացված թողարկման ապացույցներից, այլ ոչ թե բուն ներբեռնումից․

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

`IrohaSwift/VERSION`-ը սահմանում է փաթեթի և արխիվի տարբերակը։ Առաջին ստորագրված հանրային թողարկումը դեռ չի հրապարակվել։ Տե՛ս [NoritoBridge-ի տեղադրումը սպառողի համար](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation)։

## Արագ մեկնարկ {#quickstart}

Swift SDK-ն ստորագրված հարցումներն ուղարկում է միայն HTTPS-ով։ Այն հրաժարվում է հաշվի մուտքի տվյալները կցել `http://` հասցեին, այդ թվում՝ `http://127.0.0.1`-ին։ Այդ պատճառով օրինակներն օգտագործում են Taira հանրային փորձարկման ցանցը, որտեղ ձեզ անհրաժեշտ է [միջոցներ ունեցող հաշիվ](/hy/cookbook/connect-to-taira.md)։ Տեղային ցանց օգտագործելու համար դրա Torii պորտի առջև տեղադրեք TLS պրոքսի։

### Միացում {#connect}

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

`networkIdLiteral`-ը ցանցի գենեզիսի բլոկի հեշն է։ Այն սկսվում է `hash:`-ով։ `networkPrefix`-ը հասցեի նախածանցն է՝ 369 Taira-ում և 753 լռելյայն։ `Keypair.generate()`-ը ստեղծում է նոր Ed25519 բանալի։

### Ընթերցում {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items`-ը հաջորդ էջի հարցումն ուղարկում է, երբ ցիկլը հասնում է դրան։ `page`-ը կարդում է մեկ էջ և վերադարձնում `items`, `nextCursor` և `total`։ Նույն կերպ են աշխատում `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` և `assetHolders(of:)` մեթոդները։

## Taira-ի փորձարկում միայն ընթերցմամբ {#try-taira-read-only}

Սկսեք սովորական HTTP ստուգումից՝ համոզվելու համար, որ սարքը կամ սիմուլյատորը կարող է հասնել Taira-ի հանրային վերջնակետին՝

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

UI-ի և կրկնափորձերի վարքագիծը մշակելիս կիրառեք `URLSession`-ի նույն ստուգումը `https://taira.sora.org/v1/assets/definitions?limit=5`-ի համար։ `IrohaSDK`-ի ուղարկող օժանդակ մեթոդներին անցեք միայն այն բանից հետո, երբ հավելվածը ստորագրողի նյութերը բեռնում է անվտանգ պահոցից, և հաշիվը ֆինանսավորված է Taira-ում։

## Ուղարկում և հաստատում {#submit-and-confirm}

Գործարք կառուցելու և ուղարկելու համար օգտագործեք `IrohaSDK`-ի օժանդակ մեթոդները։ Դրանք կանչում են գործարքների կոդավորիչը, որը հիմնված է նատիվ կամրջի վրա՝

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

Սևագրի միջնորդավճարի կարգավորումը նշում է, որ վճարում է ստորագրող հաշիվը։ `quotedPayload`-ը կառուցում է գործարքը, Torii-ից ստանում դրա ճշգրիտ միջնորդավճարը և գործարքը նորից կառուցում վերադարձված սահմանաչափերով։ Այնուհետև դուք ստորագրում և ուղարկում եք այդ բովանդակությունը։ Ցանցը երբեք ստորագրված սահմանաչափերից ավելին չի գանձում։ Այս օժանդակ մեթոդին անհրաժեշտ է Ed25519 բանալի։

`submitAndWait`-ը վերադառնում է, երբ գործարքը դառնում է `Applied`։

Եթե արդեն գիտեք ապահով առավելագույն միջնորդավճարը, նշեք այն հարցման մեջ որպես գանձման սահմանաչափ և օգտագործեք ավելի կարճ ձևը։ Դրա համար ստորագրված հարցում պետք չէ՝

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

`TransferRequest`-ը, `MintRequest`-ը և `BurnRequest`-ը ստորագրումից առաջ ստուգում են հաշիվների կանոնիկ ID-ները և ակտիվների սահմանումների՝ առանց նախածանցի կանոնիկ Base58 ID-ները։

## Իրադարձությունների հոսքի ստացում {#stream-events}

::: warning
`streamEvents(filter:)`-ը ընդունում է ֆիլտր՝ ըստ `ToriiEventFields`-ի դաշտերի։ Հոսքերը փոխանցում են միայն ընթացիկ իրադարձությունները և անցյալ իրադարձությունները կրկին չեն ուղարկում։ Հոսքը բացեք ուղարկելուց առաջ, իսկ վերամիանալուց հետո կարդացեք գործարքի կարգավիճակը։
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Սխալների մշակում {#handle-errors}

| Սխալ | Նշանակություն |
| --- | --- |
| `ToriiClientError.api` | Torii-ն մերժել է հարցումը։ Դրա արժեքը պարունակում է `code`, `message` և `details`։ |
| `ToriiClientError.invalidQuery` | Հարցումն անվավեր է։ SDK-ն այն չի ուղարկել։ |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK-ն և հանգույցը տարբեր վերանայումներից են։ |
| `PipelineStatusError.failure` | Գործարքն ավարտվել է `Rejected` կամ `Expired` կարգավիճակով։ |
| `PipelineStatusError.timeout` | Արդյունքն անհայտ է։ Ստուգեք հեշը. նոր գործարք մի ուղարկեք։ |

## Ներկառուցված էսքրոու {#native-escrow}

Swift-ը շուկայական էսկրոուի հրահանգները կառուցում է որպես Norito JSON օգտակար բեռներ՝ `NativeEscrowInstructionBuilders`-ի կամ համարժեք `IrohaSDK.build*Escrow*` օգնականների միջոցով։ Օրինակների և վեճը լուծողի թույլտվության տոկենի համար տես [Ակտիվների բնիկ էսկրոու](/hy/blockchain/escrow.md#swift-and-ios)։

## Ստորագրում {#signing}

`Keypair`-ը Ed25519-ի հետ աշխատանքը հեշտացնող API է։ Այլ ալգորիթմների համար օգտագործեք `IrohaSDK`-ի `generateSigningKey()` կամ `signingKey(fromSeed:)` մեթոդները։ Դրանք ստեղծում են ML-DSA-65 բանալի, եթե `IrohaSDK`-ն կառուցելիս այլ `defaultSigningAlgorithm` չեք փոխանցում՝

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Բանալին փոխանցեք `sdk.buildSignedTransfer(transfer:signingKey:)`-ին, ապա ուղարկեք վերադարձված ծրարը։

`SigningAlgorithm` enum-ը ներառում է Ed25519-ը, secp256k1-ը, BLS-ի սովորական և փոքր տարբերակները, ML-DSA-65-ը, ML-DSA-87-ը, GOST R 34.10-2012-ի պարամետրերի հավաքածուները, SM2-ը և Aigis-sig2-ը՝ SM3-ով։ Ed25519-ի հեշտացված ուղուց դուրս պահանջվում է նատիվ կամրջի աջակցություն։

## Connect {#connect-1}

Connect կլիենտն իրականացված է Swift-ի սկզբնական կոդով, իսկ կրիպտոգրաֆիան և կադրերի կոդեկներն ապահովում է `NoritoBridge`-ը՝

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

Հավելվածի բանալիները հենց այս աշխատաշրջանի համար ստեղծված նոր ML-KEM-768 բանալիներ են, ոչ թե հաշվի բանալիներ։

`ConnectSession`-ը մշակում է բացման և փակման կառավարումը, գաղտնագրված ծրարների ընթերցումը, ուղղությունների բանալիները, հոսքի կառավարումը, իրադարձությունների հոսքերը, մնացորդների հոսքերը և ախտորոշման գրանցամատյանները։

## Ներկայիս ընդգրկումը {#current-coverage}

Swift-ի սկզբնական կոդը ներկայումս ներառում է՝

- `ToriiClient`-ի HTTP օժանդակ մեթոդներ հաշիվների, ակտիվների, այլանունների, էքսփլորերի էջերի, RWA-ի, պայմանագրերի, բազմաստորագրության, կառավարման, բաժանորդագրությունների, տվյալների հասանելիության, կոնֆիդենցիալ ակտիվների, հանգույցի և կատարման միջավայրի կարգավիճակի, վիճակի ստուգումների, մետրիկաների և SSE հոսքերի համար
- `IrohaSDK`-ի՝ գործարքներ կառուցող մեթոդներ, ինչպես նաև ուղարկման և կարգավիճակի հարցման օժանդակ մեթոդներ փոխանցման, թողարկման, ոչնչացման, ZK ակտիվի գրանցման, մետատվյալների, նույնացուցիչների հավակնությունների, բազմաստորագրային հաշվի գրանցման, պայմանագրի տեղակայման և կառավարման քվեաթերթիկների համար
- սպասող գործարքների հերթի աջակցություն `PendingTransactionQueue`-ի և `FilePendingTransactionQueue`-ի միջոցով
- հաշիվների հասցեների և I105-ի օժանդակ մեթոդներ `AccountAddress`-ի և `AccountId`-ի միջոցով
- Ed25519-ի, secp256k1-ի, ML-DSA-ի, BLS-ի, GOST-ի և SM2-ի ստորագրման ինտերֆեյսներ, անհրաժեշտության դեպքում՝ նատիվ կամրջի աջակցությամբ
- առևտրային հարթակի էսքրոուի և ակտիվի արգելափակման չեղարկման համար ներկառուցված էսքրոուի հրահանգների բովանդակություն կառուցող մեթոդներ
- Connect-ի WebSocket-ի, կադրերի, կրիպտոգրաֆիայի, աշխատաշրջանների, հերթի, կրկին ուղարկման և ախտորոշման օժանդակ մեթոդներ
- Kagemusha դրամապանակի V1 հաղորդագրություններ, ընդգրկում և բանալիների պահպանում iPhone-ում, ինչպես նաև դրանք փոխանցող QR, Nearby և NFC տրանսպորտներ
- Kaigi զանգերի հրահանգներ և գաղտնի զանգերի ապացույցներ. տե՛ս [Kaigi-ի լիազորումը](/hy/guide/tutorials/kaigi.md)
- SoraFS-ի, տվյալների հասանելիության և ապացույցների կցման օժանդակ մեթոդներ

## API-ի օրինակներ {#api-examples}

Հանրային իրականացման համար օգտագործեք `IrohaSwift/Sources/IrohaSwift`-ը, իսկ սկզբնական կոդի նույն վերանայման փորձարկված օրինակների համար՝ `IrohaSwift/Tests/IrohaSwiftTests`-ը։

## Հղումներ սկզբնական կոդին {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
