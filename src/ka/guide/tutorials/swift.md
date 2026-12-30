---
translation_locale: ka
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift და iOS {#swift-and-ios}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

საწყისი სამუშაო სივრცის Swift SDK არის Swift პაკეტი `IrohaSwift` დირექტორიაში `IrohaSwift/`. მისი მანიფესტი განსაზღვრავს ბიბლიოთეკის სამ პროდუქტს — `IrohaSwift`-ს, `IrohaSwiftMobileTransports`-სა და `IrohaSwiftTransferUI`-ს — და განკუთვნილია iOS 15+-ისა და macOS 12+-ისთვის, Swift-ის ინსტრუმენტების ვერსიით 5.9.

გამოიყენეთ ის iPhone-ის, iPad-ის ან Mac-ის აპლიკაციიდან რეესტრის მდგომარეობის წასაკითხად, ტრანზაქციების ასაგებად და ხელმოსაწერად, ფინალურობის დასალოდებლად, მოვლენების ნაკადის მისაღებად და საფულესთან დასაკავშირებლად.

პაკეტი დამოკიდებულია ნატიურ ბინარულ სამიზნეზე `NoritoBridge`. პაკეტის დამოკიდებულებების დადგენისას არტეფაქტი `NoritoBridge.xcframework` აწყობამდე მოწმდება, ხოლო თუ ნატიური სიმბოლოები ჩატვირთული არ არის, ტრანზაქციებისა და Connect-ის კრიპტოგრაფიული ფუნქციები შეცდომას აბრუნებს, რომ ხიდი მიუწვდომელია.

## Swift Package Manager-ის გამოყენება {#swift-package-manager}

როცა სამუშაო სივრცის ლოკალურ სამუშაო ასლთან მუშაობთ, SwiftPM-ს `IrohaSwift/` პაკეტის ლოკალური დირექტორია მიუთითეთ. პაკეტის იდენტობა, რომელსაც `Package.swift` იყენებს, არის `IrohaSwift`:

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

გზა თქვენს აპლიკაციას მოარგეთ. პაკეტი რეპოზიტორიის სამუშაო ასლის შიგნით დატოვეთ: ის იყენებს საწყისი კოდის პაკეტებს დირექტორიებიდან `vendor/nearby` და `vendor/boringssl-swiftpm`.

### ნატიური ხიდის აწყობა {#build-the-native-bridge}

დაგჭირდებათ სრული Xcode, Python 3.12 და Rust 1.99.1 თავისი Apple სამიზნეებით. ჯერ Rust-ის დამოკიდებულებები ჩამოტვირთეთ, რადგან აწყობა ოფლაინ მიმდინარეობს:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME`-ის ორი მნიშვნელობა განსაზღვრავს, ვინ აწერს ხელს Kagemusha-ს საფულის იმ ფაილებს, რომლებსაც აპლიკაცია იღებს: ხელმომწერი მხარის სახელს და მის საჯარო Ed25519 გასაღებს 64 პატარა თექვსმეტობითი ციფრის სახით.

სკრიპტი `NoritoBridge.xcframework`-ს macOS-ისთვის, iOS მოწყობილობებისთვის და iOS სიმულატორისთვის აწყობს. შედეგი თქვენს კომპიუტერზე შემუშავებისთვისაა განკუთვნილი. გამოყენებამდე შეასრულეთ შემოწმების ნაბიჯები დოკუმენტიდან [Swift-ის ინტეგრაცია სამუშაო ასლიდან](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). იმავე დოკუმენტში აღწერილია აწყობა გამოშვებული აპლიკაციისთვის.

დააყენეთ `MOBILE_SDK_APPLE_ARTIFACT_DIR` იმ გარემოში, რომელიც Xcode-ს ან `swift build`-ს უშვებს. მის გარეშე პაკეტი `dist/NoritoBridge.xcframework`-ს რეპოზიტორიაში ეძებს.

ამის ნაცვლად გამოქვეყნებული ხიდის გამოსაყენებლად SwiftPM-ის მიერ პაკეტის ამოხსნამდე დააინსტალირეთ შესაბამისი `NoritoBridge` არქივი მომხმარებლის ვერიფიკატორით. ამისთვის საჭიროა მწარმოებელი კომიტის ან მისი ზუსტი მექანიკური pin-შვილობილი კომიტის სუფთა checkout, ამ checkout-ის `Cargo.lock`-ის გარე, მხოლოდ წასაკითხი ასლი, Python 3.10+ და Apple-ის ბრძანების ხაზის ხელსაწყოები, მაგრამ არა მწარმოებლის Rust-ის ხელსაწყოთა ნაკრები. არქივის SHA-256 და სრული მწარმოებელი კომიტი აიღეთ დამოუკიდებლად ავთენტიფიცირებული გამოშვების მტკიცებულებიდან და არა თავად ჩამოტვირთული ფაილიდან:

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

`IrohaSwift/VERSION` პაკეტისა და არქივის ვერსიას ადგენს. პირველი ხელმოწერილი საჯარო გამოშვება ჯერ არ არის დაწინაურებული. იხილეთ [NoritoBridge-ის მომხმარებლის მხარეს ინსტალაცია](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## სწრაფი დაწყება {#quickstart}

Swift SDK ხელმოწერილ მოთხოვნებს მხოლოდ HTTPS-ით აგზავნის. ის უარს ამბობს ანგარიშის ავტორიზაციის მონაცემების დართვაზე `http://` მისამართისთვის, მათ შორის `http://127.0.0.1`-ისთვის. ამიტომ მაგალითები საჯარო სატესტო ქსელს Taira-ს იყენებს, სადაც [დაფინანსებული ანგარიში](/ka/cookbook/connect-to-taira.md) გჭირდებათ. ლოკალური ქსელის გამოსაყენებლად მისი Torii პორტის წინ TLS პროქსი დააყენეთ.

### დაკავშირება {#connect}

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

`networkIdLiteral` ქსელის გენეზისის ბლოკის ჰეშია. ის `hash:`-ით იწყება. `networkPrefix` მისამართის პრეფიქსია: 369 Taira-ზე და 753 ნაგულისხმევად. `Keypair.generate()` ახალ Ed25519 გასაღებს ქმნის.

### წაკითხვა {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` შემდეგ გვერდს მაშინ ითხოვს, როცა ციკლი მას მიაღწევს. `page` ერთ გვერდს კითხულობს და აბრუნებს ველებს `items`, `nextCursor` და `total`. ასევე მუშაობს `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` და `assetHolders(of:)`.

## Taira-ს მოსინჯვა მხოლოდ წაკითხვით {#try-taira-read-only}

დაიწყეთ მარტივი HTTP შემოწმებით, რათა დარწმუნდეთ, რომ მოწყობილობას ან სიმულატორს Taira-ს საჯარო ენდპოინტთან დაკავშირება შეუძლია:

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

UI-ისა და ხელახალი ცდის ქცევის შემუშავებისას `https://taira.sora.org/v1/assets/definitions?limit=5`-ისთვის იგივე `URLSession` შემოწმება გამოიყენეთ. `IrohaSDK`-ის გაგზავნის დამხმარე ფუნქციებზე მხოლოდ მას შემდეგ გადადით, რაც აპლიკაცია ხელმომწერის მასალას დაცული საცავიდან ჩატვირთავს და ანგარიში Taira-ზე დაფინანსებული იქნება.

## გაგზავნა და დადასტურება {#submit-and-confirm}

ტრანზაქციის ასაგებად და გასაგზავნად გამოიყენეთ `IrohaSDK`-ის დამხმარე ფუნქციები. ისინი ტრანზაქციების კოდირების ნატიურ ხიდზე დაფუძნებულ ფუნქციას იძახებს:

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

მონახაზის საკომისიო მიუთითებს, რომ გადამხდელი ხელმომწერი ანგარიშია. `quotedPayload` აგებს ტრანზაქციას, Torii-ს ზუსტ საკომისიოს ეკითხება და დაბრუნებული ლიმიტებით ტრანზაქციას თავიდან აგებს. შემდეგ თქვენ ამ შიგთავსს ხელს აწერთ და აგზავნით. ქსელი ხელმოწერილ ლიმიტებზე მეტს არასოდეს ჩამოწერს. ამ დამხმარე ფუნქციას Ed25519 გასაღები სჭირდება.

`submitAndWait` შედეგს მაშინ აბრუნებს, როცა ტრანზაქცია `Applied` ხდება.

თუ უსაფრთხო მაქსიმალური საკომისიო უკვე იცით, მოთხოვნაში ის ჩამოწერის ლიმიტად მიუთითეთ და მოკლე ფორმა გამოიყენეთ. მას ხელმოწერილი მოთხოვნა არ სჭირდება:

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

`TransferRequest`, `MintRequest` და `BurnRequest` ხელმოწერამდე ამოწმებს ანგარიშების კანონიკურ ID-ებსა და აქტივის განსაზღვრებების კანონიკურ, უპრეფიქსო Base58 ID-ებს.

## მოვლენების ნაკადის მიღება {#stream-events}

::: warning
`streamEvents(filter:)` იღებს ფილტრს `ToriiEventFields`-ის ველებზე. ნაკადები მხოლოდ მიმდინარე მოვლენებს გადასცემს და წარსულ მოვლენებს აღარ იმეორებს. ნაკადი გაგზავნამდე გახსენით, ხოლო ხელახლა დაკავშირების შემდეგ ტრანზაქციის სტატუსი წაიკითხეთ.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## შეცდომების დამუშავება {#handle-errors}

| შეცდომა | მნიშვნელობა |
| --- | --- |
| `ToriiClientError.api` | Torii-მ მოთხოვნა უარყო. მის მნიშვნელობას აქვს `code`, `message` და `details`. |
| `ToriiClientError.invalidQuery` | მოთხოვნა არასწორია. SDK-ს ის არ გაუგზავნია. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK და კვანძი სხვადასხვა რევიზიიდანაა. |
| `PipelineStatusError.failure` | ტრანზაქცია სტატუსით `Rejected` ან `Expired` დასრულდა. |
| `PipelineStatusError.timeout` | შედეგი უცნობია. შეამოწმეთ ჰეში; ახალი ტრანზაქცია არ გაგზავნოთ. |

## ჩაშენებული ესქროუ {#native-escrow}

Swift მარკეტპლეისის ესქროს ინსტრუქციებს Norito JSON დატვირთვების სახით ქმნის `NativeEscrowInstructionBuilders`-ის ან ეკვივალენტური `IrohaSDK.build*Escrow*` დამხმარეების მეშვეობით. მაგალითებისა და დავის გადამწყვეტის ნებართვის ტოკენისთვის იხილეთ [ადგილობრივი აქტივების ესქრო](/ka/blockchain/escrow.md#swift-and-ios).

## ხელმოწერა {#signing}

`Keypair` Ed25519-ის გამარტივებული API-ია. სხვა ალგორითმებისთვის `IrohaSDK`-ზე გამოიყენეთ `generateSigningKey()` ან `signingKey(fromSeed:)`. ისინი ML-DSA-65 გასაღებს ქმნის, თუ `IrohaSDK`-ის შექმნისას სხვა `defaultSigningAlgorithm`-ს არ გადასცემთ:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

გასაღები გადაეცით `sdk.buildSignedTransfer(transfer:signingKey:)`-ს, შემდეგ კი დაბრუნებული კონტეინერი გაგზავნეთ.

ჩამონათვალი `SigningAlgorithm` მოიცავს შემდეგს: Ed25519, secp256k1, BLS-ის ნორმალური და მცირე ვარიანტები, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012-ის პარამეტრების ნაკრებები, SM2 და Aigis-sig2 SM3-ით. Ed25519-ის გამარტივებული გზის გარდა ყველგან საჭიროა ნატიური ხიდის მხარდაჭერა.

## Connect-ით დაკავშირება {#connect-1}

Connect კლიენტი Swift-ის საწყის კოდშია იმპლემენტირებული, კრიპტოგრაფიისა და კადრების კოდეკებს კი `NoritoBridge` უზრუნველყოფს:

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

აპლიკაციის გასაღებები ამ სესიისთვის შექმნილი ახალი ML-KEM-768 გასაღებებია და არა ანგარიშის გასაღებები.

`ConnectSession` ამუშავებს გახსნისა და დახურვის მართვის შეტყობინებებს, დაშიფრული კონტეინერების წაკითხვას, მიმართულებების გასაღებებს, ნაკადის კონტროლს, მოვლენების ნაკადებს, ბალანსის ნაკადებსა და დიაგნოსტიკის ჟურნალებს.

## მიმდინარე შესაძლებლობები {#current-coverage}

Swift-ის საწყისი კოდი ამჟამად მოიცავს შემდეგს:

- `ToriiClient`-ის HTTP დამხმარე ფუნქციები ანგარიშებისთვის, აქტივებისთვის, ფსევდონიმებისთვის, ექსპლორერის გვერდებისთვის, RWA-სთვის, კონტრაქტებისთვის, მრავალხელმოწერისთვის, მმართველობისთვის, გამოწერებისთვის, მონაცემთა ხელმისაწვდომობისთვის, კონფიდენციალური აქტივებისთვის, კვანძისა და შესრულების გარემოს სტატუსისთვის, გამართულობის შემოწმებისთვის, მეტრიკებისა და SSE ნაკადებისთვის
- `IrohaSDK`-ის ტრანზაქციების ამგებები და გაგზავნისა და სტატუსის შემოწმების დამხმარე ფუნქციები გადარიცხვისთვის, გამოშვებისთვის, განადგურებისთვის, ZK აქტივის რეგისტრაციისთვის, მეტამონაცემებისთვის, იდენტიფიკატორის განაცხადებისთვის, მრავალხელმოწერიანი ანგარიშის რეგისტრაციისთვის, კონტრაქტის განთავსებისთვის და მმართველობის ბიულეტენებისთვის
- მომლოდინე ტრანზაქციების რიგის მხარდაჭერა `PendingTransactionQueue`-ითა და `FilePendingTransactionQueue`-ით
- ანგარიშის მისამართისა და I105-ის დამხმარე ფუნქციები `AccountAddress`-ითა და `AccountId`-ით
- ხელმოწერის ინტერფეისები Ed25519, secp256k1, ML-DSA, BLS, GOST და SM2 ალგორითმებისთვის, საჭიროების შემთხვევაში ნატიური ხიდის მხარდაჭერით
- ჩაშენებული ესქროუს ინსტრუქციების შიგთავსის ამგებები მარკეტპლეისის ესქროუსა და აქტივის ჩაკეტვის გაუქმებისთვის
- Connect-ის დამხმარე ფუნქციები WebSocket-ისთვის, კადრებისთვის, კრიპტოგრაფიისთვის, სესიებისთვის, რიგებისთვის, განმეორებითი გაგზავნისა და დიაგნოსტიკისთვის
- Kagemusha-ს საფულის V1 შეტყობინებები, ჩარიცხვა და გასაღებების შენახვა iPhone-ზე, ასევე QR, Nearby და NFC ტრანსპორტები, რომლებითაც ისინი გადაიცემა
- Kaigi ზარების ინსტრუქციები და კონფიდენციალური ზარების მტკიცებულებები; იხილეთ [Kaigi-ს ავტორიზაცია](/ka/guide/tutorials/kaigi.md)
- SoraFS-ის, მონაცემთა ხელმისაწვდომობისა და მტკიცებულებების დართვის დამხმარე ფუნქციები

## API მაგალითები {#api-examples}

საჯარო იმპლემენტაციისთვის გამოიყენეთ `IrohaSwift/Sources/IrohaSwift`, საწყისი კოდის იმავე რევიზიის დატესტილი მაგალითებისთვის კი — `IrohaSwift/Tests/IrohaSwiftTests`.

## მითითებები საწყის კოდზე {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
