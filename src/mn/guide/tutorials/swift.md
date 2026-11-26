---
translation_locale: mn
translation_source: /guide/tutorials/swift.md
translation_source_hash: a2aac90377f040f9b5ff25d7cd65e8206af9a2660500de23b57c585f56500f38
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Swift ба iOS {#swift-and-ios}

Дээд түвшний ажлын орчмоор илгээсэн Swift SDK нь `IrohaSwift/`-ны дорх `IrohaSwift` Swift багц юм. Түүний багцын техникийн жагсаалтад гурван сангийн бүтээгдэхүүн тодорхойлогдсон—`IrohaSwift`, `IrohaSwiftMobileTransports`, ба `IrohaSwiftTransferUI`—мөн iOS 15+ ба macOS 12+-ийг Swift хэрэгслээр 5.9 хувилбартай чиглүүлдэг.

Энэ багц нь нутгийн `NoritoBridge` бинар зорилтот зүйл дээр хараат байдаг. Багцыг шийдвэрлэхэд бүтээхээс өмнө `../dist/NoritoBridge.xcframework`-ийг баталгаажуулдаг, мөн гүйлгээ эсвэл Connect крипто замууд нутгийн тэмдгүүд ачаалагдаагүй үед bridge-unavailable алдааг гаргадаг.

## Swift Багц Менежер {#swift-package-manager}

Татаж авсан ажлын орчин дээр хөгжүүлэхдээ SwiftPM-д дотоод `IrohaSwift/` багцын санг заана. `Package.swift`-ийн ашигладаг багцын танигч нь `IrohaSwift`:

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

Аппдаа тохируулан замыг өөрчилнө үү. `examples/ios/ConnectMinimalApp/Package.swift` нь ижил хамаарлыг `../../../IrohaSwift` харьцангуй замаар харуулдаг.

Багцыг шийдвэрлэхээс өмнө одоогийн native гүүрийг бүтээнэ үү. Локал хөгжүүлэлт болон тестийн хувьд үүнийг ажлын орчны үндсэн хавтсаас ажиллуулна уу:

```bash
cd /path/to/iroha
python3.12 scripts/test_swift_local.py
```

Хувилбарын бүтээлтүүд `make bridge-xcframework`-ээр `dist/NoritoBridge.xcframework`-ийг үүсгэх бөгөөд үүнд `SOURCE_DATE_EPOCH`, `NORITO_BRIDGE_OUT_DIR`, `NORITO_BRIDGE_BUILD_DIR`, `NORITO_BRIDGE_ARCHIVE_OUTPUT` болон `MOBILE_SDK_CARGO_LOCKFILE` шаардлагатай. `IrohaSwift/Package.swift` гүүрийг `../dist/NoritoBridge.xcframework` гэж заадаг.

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

`IrohaSwift/VERSION` нь багц болон архивын хувилбарыг тогтооно. Анхны гарын үсэгтэй нийтийн хувилбарыг хараахан дэвшүүлээгүй байна. [NoritoBridge хэрэглэгчийн суулгалт](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/norito_bridge_release.md#consumer-installation)-ыг үзнэ үү.

## Хурдан эхлэлт {#quickstart}

```swift
import Foundation
import IrohaSwift

let torii = ToriiClient(baseURL: URL(string: "http://127.0.0.1:8080")!)
let sdk = IrohaSDK(baseURL: torii.baseURL)

let keypair = try Keypair.generate()
let accountId = try keypair.accountId()

if #available(iOS 15.0, macOS 12.0, *) {
    let balances = try await torii.accountAssets(of: accountId).page()
    print("balances:", balances)
}
```

## Оролдоно уу Taira Зөвхөн унших {#try-taira-read-only}

Төхөөрөмж эсвэл симулятор нийтэд нээлттэй Taira төгсгөлийн цэгт хүрч байгааг батлахын тулд энгийн HTTP шалгалтаас эхэлнэ:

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

Та UI ба дахин оролдлогын үйлдлийг барьж байхдаа `https://taira.sora.org/v1/assets/definitions?limit=5`-д зориулсан ижил `URLSession` шалгалтыг ашиглана уу. Апп нь нууцлалын агуулахнаас криптографийн гарын үсгийн материал ачаалсаны дараа, мөн Taira-д дансанд хөрөнгө орсоны дараа л `IrohaSDK` илгээх туслахууд руу шилжинэ үү.

Гүйлгээг үүсгэж илгээхийн тулд `IrohaSDK` туслахуудыг ашиглана. Эдгээр нь төрөлхийн гүүрийн дэмжлэгтэй гүйлгээний кодлогчийг дуудах болно:

```swift
let transfer = TransferRequest(
    networkId: try NetworkId(literal: "<exact-network-id>"),
    authority: accountId,
    assetDefinitionId: "66owaQmAQMuHxPzxUN3bqZ6FJfDa",
    quantity: "1",
    destination: accountId,
    description: "demo",
    feePayment: .authority(chargeLimits: [], gasLimit: nil)
)

if #available(iOS 15.0, macOS 12.0, *) {
    let status = try await sdk.submitAndWait(
        transfer: transfer,
        keypair: keypair
    )
    print(status.status.kind)
}
```

`TransferRequest`, `MintRequest` болон `BurnRequest` нь гарын үсэг зурахаас өмнө каноник дансны ID болон угтваргүй каноник Base58 хөрөнгийн тодорхойлолтын ID-г шалгана.

## Оршин суугаа хүн болон итгэмжлэгдсэн хадгаламж {#native-escrow}

Swift нь зах зээлийн эскроугийн зааврыг `NativeEscrowInstructionBuilders` эсвэл түүнтэй адил `IrohaSDK.build*Escrow*` туслах функцүүдээр дамжуулан Norito JSON payload хэлбэрээр бүтээдэг. Жишээнүүд болон маргаан шийдвэрлэгчийн зөвшөөрлийн токеныг [Уугуул хөрөнгийн эскроу](/mn/blockchain/escrow.md#swift-and-ios)-гаас үзнэ үү.

## Гарын үсэг зурах {#signing}

`Keypair` нь Ed25519-ний тав тухын API юм. Бусад алгоритмуудын хувьд `defaultSigningAlgorithm`-оор `IrohaSDK` үүсгээд `generateSigningKey()` эсвэл `signingKey(fromSeed:)`-ыг ашигла:

```swift
let pqSdk = IrohaSDK(
    baseURL: torii.baseURL,
    defaultSigningAlgorithm: .mlDsa
)
let signingKey = try pqSdk.generateSigningKey()
```

Одоогийн `SigningAlgorithm` enum-д Ed25519, secp256k1, BLS ердийн ба жижиг хувилбарууд, ML-DSA, GOST R 34.10-2012 параметрийн багцууд, болон SM2 орсон байна. Ed25519 хялбар замын гадуур эх нутгийн гүүрний дэмжлэг шаардлагатай.

## Холбох {#connect}

Connect клиент нь Swift эх кодод хэрэгжсэн бөгөөд крипто болон фрейм кодекуудыг `NoritoBridge` дэмждэг:

```swift
let sessionID = Data(repeating: 0, count: 32) // replace with the session bytes
let sid = "<session-id-from-/v1/connect/session>"
let request = try ConnectClient.makeWebSocketRequest(
    baseURL: URL(string: "https://node.example")!,
    sid: sid,
    role: .app,
    token: "<token>"
)

let client = ConnectClient(request: request)
await client.start()

let keyPair = try ConnectCrypto.generateKeyPair()
let session = try ConnectSession(
    networkID: try NetworkId(literal: "<exact-network-id>"),
    appPublicKey: keyPair.publicKey,
    nonce: nonce,
    relayToken: "<token>",
    client: client
)
```

`ConnectSession` нь нээлт, хаалт удирдлагууд, кодлогдсон өгөгдлийн хадгалах савыг унших, чиглэлийн түлхүүрүүд, урсгалын хяналт, үйл явдлын урсгалууд, тэнцлийн урсгалууд, оношлогооны сэтгүүлүүдийг удирддаг.

## Өнөөгийн хамрах хүрээ {#current-coverage}

Одоогийн байдлаар Swift эх сурвалж нь дараахуудыг агуулж байна:

- `ToriiClient` HTTP данс, хөрөнгө, овог нэр, хайлтын хуудсууд, RWA, гэрээ, олон гарын үсэг, захиргаа, захиалга, өгөгдлийн хүртээмж, нууцлаг хөрөнгө, зангилаа/гэрэгээний төлөв, эрүүл мэнд, хэмжилт, болон SSE урсгалд туслах хэрэгслүүд
- шилжүүлэг, шинээр гаргах, шатаах, ZK хөрөнгийн бүртгэл, метадата, таних тэмдгийн нэхэмжлэл, multisig бүртгэл, гэрээ байршуулах болон засаглалын саналын хуудсанд зориулсан `IrohaSDK` гүйлгээ үүсгэгчид болон илгээх/хүлээн шалгах туслах функцүүд
- `PendingTransactionQueue` ба `FilePendingTransactionQueue` дамжуулан хийгдэж буй гүйлгээний дарааллын дэмжлэг
- account-address ба I105 туслахуудыг `AccountAddress` болон `AccountId`-ийн дамжуулан
- Ed25519, secp256k1, ML-DSA, BLS, GOST, ба SM2 гарын үсгийн гадаргуу, шаардлагатай тохиолдолд уугуул гүүрийн дэмжлэгтэй
- зах зээл ба нэргүй эскроугаар дамжуулан байгалийн эх үүсвэрийн эскроу зааврын өгөгдлийн бүтээгчид
- Холбох WebSocket, хүрээ, крипто, сесс, дараалал, дахин тоглуулах, болон оношилгооны туслахууд
- KAGEMUSHA V1 дамжуулах форматын туслахууд болон платформ дээр шууд ажиллах хэтэвчийн Advance үйлчилгээ, бүртгэл, сэргээх ажиллагаа, зөвшөөрөгдсөн солилцооны дуудлагуудад зориулсан iPhone платформын адаптер
- SoraFS, өгөгдлийн боломжтой байдал, баталгааны хавсралтын тэтгэгчид

## API Жишээ {#api-examples}

Нийтийн хэрэгжилтэнд `IrohaSwift/Sources/IrohaSwift`-ыг, нэг эх үүсвэрийн шинэчлэлтээс туршигдсан хэрэглээний жишээнүүдэд `IrohaSwift/Tests/IrohaSwiftTests`-ыг ашиглана уу.

## Эх үүсвэрийн лавлагаа {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
