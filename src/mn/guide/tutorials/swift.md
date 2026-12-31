---
translation_locale: mn
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift ба iOS {#swift-and-ios}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

Эх нэгдсэн төсөлд (workspace) багтсан Swift SDK нь `IrohaSwift/` дор байрлах `IrohaSwift` Swift багц юм. Багцын манифест нь `IrohaSwift`, `IrohaSwiftMobileTransports`, `IrohaSwiftTransferUI` гэсэн сангийн гурван бүтээгдэхүүн тодорхойлдог бөгөөд Swift tools 5.9-тэй iOS 15+ ба macOS 12+-д зориулагдсан.

iPhone, iPad, Mac аппликейшнээс бүртгэлийн төлөвийг унших, гүйлгээ бүтээж гарын үсэг зурах, эцэслэлтийг хүлээх, үйл явдлыг урсгалаар авах, хэтэвчтэй холбогдоход ашиглана уу.

Багц нь нэйтив `NoritoBridge` хоёртын зорилтоос хамаарна. Багцыг тогтоох үед `NoritoBridge.xcframework` артефактыг бүтээхээс өмнө шалгадаг бөгөөд нэйтив тэмдэгтүүд ачаалагдаагүй бол гүйлгээний болон Connect-ийн криптограф үйлдлүүд гүүр боломжгүй гэсэн алдаа шиднэ.

## Swift Package Manager ашиглах {#swift-package-manager}

Татаж авсан нэгдсэн төсөл дээр хөгжүүлж байгаа бол SwiftPM-ийг дотоод `IrohaSwift/` багцын хавтас руу заана уу. `Package.swift`-ийн ашигладаг багцын танигч нь `IrohaSwift` юм:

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

Замыг аппликейшндээ тохируулна уу. Багцыг репозиторын хуулбар дотор байлгана уу: энэ нь `vendor/nearby` ба `vendor/boringssl-swiftpm` дахь эх кодын багцуудыг ашигладаг.

### Нэйтив гүүрийг бүтээх {#build-the-native-bridge}

Бүрэн Xcode, Python 3.12, Apple-ийн зорилтуудтай Rust 1.99.1 хэрэгтэй. Билд офлайн явагддаг тул эхлээд Rust-ийн хамаарлуудыг татна уу:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME`-ийн хоёр утга аппликейшний хүлээн авах Kagemusha хэтэвчийн файлуудад хэн гарын үсэг зурахыг сонгоно: гарын үсэг зурах эрхтэй талын нэр, мөн түүний Ed25519 нийтийн түлхүүр, арван зургаатын 64 жижиг тэмдэгтээр.

Скрипт `NoritoBridge.xcframework`-ийг macOS, iOS төхөөрөмж, iOS симуляторт зориулж бүтээнэ. Үр дүн нь зөвхөн өөрийн машин дээрх хөгжүүлэлтэд зориулагдсан. Ашиглахаас өмнө [Дотоод хуулбарын Swift интеграц](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) дахь шалгалтын алхмуудыг гүйцэтгэнэ үү. Мөн тэр баримт бичиг гаргасан аппликейшнд зориулсан билдийг тайлбарласан.

Xcode эсвэл `swift build`-ийг эхлүүлдэг орчинд `MOBILE_SDK_APPLE_ARTIFACT_DIR`-ийг тохируулна уу. Үүнгүй бол багц репозитороос `dist/NoritoBridge.xcframework`-ийг хайна.

Оронд нь нийтлэгдсэн гүүрийг ашиглахын тулд SwiftPM багцыг шийдэхээс өмнө тохирох `NoritoBridge` архивыг хэрэглэгчийн шалгагчаар суулгана. Үүнд үүсгэсэн commit эсвэл түүний яг механик бэхэлгээний залгамжлагчийн цэвэр хуулбар, тухайн хуулбарын `Cargo.lock`-ийн гадаад, зөвхөн унших хуулбар, Python 3.10+ болон Apple-ийн командын мөрийн хэрэгслүүд шаардлагатай боловч үүсгэгчийн Rust хэрэгслийн багц хэрэггүй. Архивын SHA-256 болон үүсгэсэн commit-ын бүтэн дугаарыг татаж авсан файлаас биш, бие даан баталгаажуулсан хувилбарын нотолгооноос авна:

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

`IrohaSwift/VERSION` нь багц болон архивын хувилбарыг тогтооно. Анхны гарын үсэгтэй нийтийн хувилбарыг хараахан дэвшүүлээгүй байна. [NoritoBridge хэрэглэгчийн суулгалт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation)-ыг үзнэ үү.

## Түргэн эхлэл {#quickstart}

Swift SDK гарын үсэгтэй хүсэлтийг зөвхөн HTTPS-ээр илгээдэг. `http://127.0.0.1`-ийг оролцуулаад `http://` хаягт дансны танилтын мэдээлэл хавсаргахаас татгалзана. Иймээс жишээнүүд нийтийн Taira туршилтын сүлжээг ашиглах бөгөөд тэнд [санхүүжүүлсэн данс](/mn/cookbook/connect-to-taira.md) хэрэгтэй. Дотоод сүлжээ ашиглах бол түүний Torii портын өмнө TLS прокси байрлуулна уу.

### Холбогдох {#connect}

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

`networkIdLiteral` нь сүлжээний генезис блокийн хэш бөгөөд `hash:`-аар эхэлнэ. `networkPrefix` нь хаягийн угтвар: Taira дээр 369, анхдагчаар 753. `Keypair.generate()` шинэ Ed25519 түлхүүр үүсгэнэ.

### Унших {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

Давталт дараагийн хуудсанд хүрэхэд `items` түүнийг хүснэ. `page` нэг хуудас уншиж, `items`, `nextCursor`, `total`-ыг буцаана. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)`, `assetHolders(of:)` ижил байдлаар ажиллана.

## Taira дээр зөвхөн унших хүсэлт туршиж үзэх {#try-taira-read-only}

Төхөөрөмж эсвэл симулятор нийтийн Taira төгсгөлийн цэгт хүрч чадаж байгааг батлахын тулд энгийн HTTP шалгалтаас эхэлнэ үү:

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

UI болон дахин оролдох ажиллагааг бүтээж байх үедээ `https://taira.sora.org/v1/assets/definitions?limit=5`-д ижил `URLSession` шалгалтыг ашиглана уу. Аппликейшн гарын үсэг зурагчийн материалыг аюулгүй хадгалах сангаас ачаалж, данс Taira дээр санхүүжсэний дараа л `IrohaSDK`-ийн илгээх туслах функцүүдэд шилжинэ үү.

## Илгээж, баталгаажуулах {#submit-and-confirm}

Гүйлгээ бүтээж илгээхдээ `IrohaSDK` туслах функцүүдийг ашиглана уу. Тэдгээр нь нэйтив гүүрт суурилсан гүйлгээний кодлогчийг дууддаг:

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

Ноорог хураамж нь гарын үсэг зурж буй данс төлөхийг заана. `quotedPayload` гүйлгээг бүтээж, Torii-оос яг хураамжийг нь асуугаад, буцаж ирсэн хязгаараар дахин бүтээнэ. Үүний дараа тэр агуулгад гарын үсэг зурж, илгээнэ. Сүлжээ гарын үсэг зурсан хязгаараас илүү хураамж хэзээ ч авахгүй. Энэ туслах функцэд Ed25519 түлхүүр хэрэгтэй.

`submitAndWait` гүйлгээ `Applied` болоход буцна.

Аюулгүй дээд хураамжийг аль хэдийн мэдэж байгаа бол түүнийг хүсэлтэд хураамжийн хязгаар болгон оруулж, богино хэлбэрийг ашиглана уу. Үүнд гарын үсэгтэй хүсэлт хэрэггүй:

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

`TransferRequest`, `MintRequest`, `BurnRequest` гарын үсэг зурахаас өмнө дансны каноник ID болон хөрөнгийн тодорхойлолтын каноник, угтваргүй Base58 ID-г шалгана.

## Үйл явдлыг урсгалаар авах {#stream-events}

::: warning
`streamEvents(filter:)` нь `ToriiEventFields` дахь талбарууд дээрх шүүлтүүр авна. Урсгалууд зөвхөн шууд горимтой бөгөөд өнгөрсөн үйл явдлыг дахин илгээдэггүй. Илгээхээсээ өмнө нэгийг нээж, дахин холбогдсоны дараа гүйлгээний статусыг уншина уу.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Алдаа боловсруулах {#handle-errors}

| Алдаа | Утга учир |
| --- | --- |
| `ToriiClientError.api` | Torii хүсэлтээс татгалзсан. Түүний утга `code`, `message`, `details`-тэй. |
| `ToriiClientError.invalidQuery` | Лавлах хүсэлт хүчингүй. SDK түүнийг илгээгээгүй. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK болон зангилаа өөр өөр хувилбараас гарсан. |
| `PipelineStatusError.failure` | Гүйлгээ `Rejected` эсвэл `Expired` болж дууссан. |
| `PipelineStatusError.timeout` | Үр дүн тодорхойгүй. Хэшийг шалгана уу; шинэ гүйлгээ бүү илгээ. |

## Нэйтив эскроу {#native-escrow}

Swift нь зах зээлийн эскроугийн зааврыг `NativeEscrowInstructionBuilders` эсвэл түүнтэй адил `IrohaSDK.build*Escrow*` туслах функцүүдээр дамжуулан Norito JSON payload хэлбэрээр бүтээдэг. Жишээнүүд болон маргаан шийдвэрлэгчийн зөвшөөрлийн токеныг [Уугуул хөрөнгийн эскроу](/mn/blockchain/escrow.md#swift-and-ios)-гаас үзнэ үү.

## Гарын үсэг зурах {#signing}

`Keypair` нь Ed25519-д зориулсан хялбаршуулсан API юм. Бусад алгоритмд `IrohaSDK` дээрх `generateSigningKey()` эсвэл `signingKey(fromSeed:)`-ийг ашиглана уу. `IrohaSDK`-г үүсгэхдээ өөр `defaultSigningAlgorithm` дамжуулаагүй бол тэдгээр нь ML-DSA-65 түлхүүр үүсгэнэ:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Түлхүүрийг `sdk.buildSignedTransfer(transfer:signingKey:)`-д дамжуулж, буцаж ирсэн бүрхүүлийг илгээнэ үү.

`SigningAlgorithm` enum нь Ed25519, secp256k1, BLS-ийн normal ба small хувилбар, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 параметрийн багцууд, SM2, SM3-тай Aigis-sig2-ийг агуулна. Ed25519-ийн хялбаршуулсан замаас бусад тохиолдолд нэйтив гүүрийн дэмжлэг шаардлагатай.

## Холбогдох {#connect-1}

Connect клиент Swift эх кодоор хэрэгжсэн бөгөөд криптограф ба фреймийн кодекийг `NoritoBridge` хангадаг:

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

Аппликейшний түлхүүрүүд нь дансны түлхүүр биш, энэ сессэд зориулсан шинэ ML-KEM-768 түлхүүрүүд юм.

`ConnectSession` нээх ба хаах удирдлага, шифрлэсэн бүрхүүл унших, чиглэл бүрийн түлхүүр, урсгалын хяналт, үйл явдлын урсгал, үлдэгдлийн урсгал, оношилгооны журналыг хариуцдаг.

## Одоогоор хамарсан боломж {#current-coverage}

Swift эх код одоогоор дараахыг агуулна:

- данс, хөрөнгө, алиас, эксплорерын хуудас, RWA, гэрээ, олон гарын үсэг, засаглал, захиалга, өгөгдлийн хүртээмж, нууцлалтай хөрөнгө, зангилаа/рантаймын статус, эрүүл байдал, хэмжүүр, SSE урсгалд зориулсан `ToriiClient`-ийн HTTP туслах функцүүд
- шилжүүлэх, шинээр гаргах, эргэлтээс устгах, ZK хөрөнгө бүртгэх, метадата, танигчийн нэхэмжлэл, олон гарын үсгийн бүртгэл, гэрээ байршуулалт, засаглалын саналын хуудсанд зориулсан `IrohaSDK` гүйлгээ бүтээгчид болон илгээх/давтан шалгах туслах функцүүд
- `PendingTransactionQueue` ба `FilePendingTransactionQueue`-ээр хүлээгдэж буй гүйлгээний дарааллын дэмжлэг
- `AccountAddress` ба `AccountId`-ээр дансны хаяг, I105-ын туслах функцүүд
- Ed25519, secp256k1, ML-DSA, BLS, GOST, SM2-ийн гарын үсгийн интерфейсүүд, шаардлагатай газарт нэйтив гүүрийн дэмжлэгтэй
- худалдааны талбарын эскроу болон хөрөнгийн түгжээг цуцлахад зориулсан нэйтив эскроугийн зааврын агуулга бүтээгчид
- Connect-ийн WebSocket, фрейм, криптограф, сесс, дараалал, дахин илгээлт, оношилгооны туслах функцүүд
- Kagemusha хэтэвчийн V1 мессеж, элсүүлэлт, iPhone-ийн түлхүүр хадгалалт, мөн тэдгээрийг дамжуулдаг QR, Nearby, NFC дамжуулалт
- Kaigi дуудлагын заавар ба нууцлалтай дуудлагын нотолгоо; [Kaigi-ийн эрх олголт](/mn/guide/tutorials/kaigi.md)-ыг үзнэ үү
- SoraFS, өгөгдлийн хүртээмж, нотолгооны хавсралтын туслах функцүүд

## API жишээнүүд {#api-examples}

Нийтийн хэрэгжүүлэлтийг `IrohaSwift/Sources/IrohaSwift`-ээс, эх кодын ижил хувилбарын туршсан хэрэглээний жишээг `IrohaSwift/Tests/IrohaSwiftTests`-ээс үзнэ үү.

## Эх кодын лавлагаа {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
