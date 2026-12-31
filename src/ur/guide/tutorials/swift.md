---
translation_locale: ur
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift اور iOS {#swift-and-ios}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

اپ اسٹریم ورک اسپیس کے ساتھ آنے والا Swift SDK `IrohaSwift/` کے تحت موجود `IrohaSwift` Swift پیکج ہے۔ اس کا پیکج مینی فیسٹ تین لائبریری پروڈکٹس متعین کرتا ہے: `IrohaSwift`، `IrohaSwiftMobileTransports` اور `IrohaSwiftTransferUI`۔ اس کا ہدف iOS 15+ اور macOS 12+ ہیں، Swift ٹولز 5.9 کے ساتھ۔

iPhone، iPad یا Mac ایپلیکیشن سے لیجر کی حالت پڑھنے، ٹرانزیکشنز بنانے اور ان پر دستخط کرنے، حتمیت کا انتظار کرنے، ایونٹس اسٹریم کرنے اور والیٹ سے جڑنے کے لیے اسے استعمال کریں۔

یہ پیکج نیٹو `NoritoBridge` بائنری ٹارگٹ پر منحصر ہے۔ پیکج ریزولوشن بلڈ سے پہلے `NoritoBridge.xcframework` آرٹیفیکٹ کی جانچ کرتا ہے، اور جب نیٹو سمبلز لوڈ نہ ہوں تو ٹرانزیکشن یا Connect کے کرپٹو فنکشنز برج دستیاب نہ ہونے کی خرابی پھینکتے ہیں۔

## Swift پیکج منیجر {#swift-package-manager}

جب چیک آؤٹ کیے گئے ورک اسپیس کے ساتھ ڈیولپمنٹ کر رہے ہوں تو SwiftPM کو مقامی `IrohaSwift/` پیکج ڈائریکٹری کی طرف اشارہ دیں۔ `Package.swift` میں پیکج کی شناخت `IrohaSwift` ہے:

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

پاتھ اپنی ایپ کے مطابق بدلیں۔ پیکج کو ریپوزٹری کے چیک آؤٹ کے اندر ہی رکھیں: یہ `vendor/nearby` اور `vendor/boringssl-swiftpm` کے سورس پیکجز استعمال کرتا ہے۔

### نیٹو برج بلڈ کریں {#build-the-native-bridge}

آپ کو مکمل Xcode، Python 3.12، اور Apple ٹارگٹس سمیت Rust 1.99.1 درکار ہے۔ پہلے Rust کی ڈیپنڈنسیز حاصل کریں، کیونکہ بلڈ آف لائن چلتا ہے:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME` کی دو قدریں طے کرتی ہیں کہ ایپ کی قبول کردہ Kagemusha والیٹ فائلوں پر کون دستخط کرتا ہے: ایک مجاز دستخط کنندہ کا نام، اور اس کی عوامی Ed25519 کلید 64 چھوٹے ہیکسا ڈیسیمل ہندسوں کی شکل میں۔

اسکرپٹ macOS، iOS ڈیوائسز اور iOS سمیولیٹر کے لیے `NoritoBridge.xcframework` بلڈ کرتا ہے۔ نتیجہ آپ کی اپنی مشین پر ڈیولپمنٹ کے لیے ہے۔ اسے استعمال کرنے سے پہلے [مقامی چیک آؤٹ میں Swift انٹیگریشن](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) میں دیے گئے جانچ کے مراحل مکمل کریں۔ اسی دستاویز میں ریلیز ہونے والی ایپ کے لیے بلڈ بھی بیان ہے۔

`MOBILE_SDK_APPLE_ARTIFACT_DIR` کو اس ماحول میں سیٹ کریں جو Xcode یا `swift build` شروع کرتا ہے۔ اس کے بغیر پیکج ریپوزٹری میں `dist/NoritoBridge.xcframework` تلاش کرتا ہے۔

اس کے بجائے شائع شدہ برج استعمال کرنے کے لیے، SwiftPM کے پیکیج حل کرنے سے پہلے مطابقت رکھنے والا `NoritoBridge` آرکائیو صارف کے تصدیقی آلے کے ساتھ انسٹال کریں۔ اس کے لیے تیار کرنے والے کمٹ یا اس کے عین میکانکی پن چائلڈ کا صاف چیک آؤٹ، اس چیک آؤٹ کی `Cargo.lock` کی ایک بیرونی صرف پڑھنے کے قابل نقل، Python 3.10+ اور Apple کمانڈ لائن ٹولز درکار ہیں، لیکن تیار کنندہ کی Rust ٹول چین نہیں۔ آرکائیو کا SHA-256 اور مکمل تیار کرنے والا کمٹ آزادانہ طور پر تصدیق شدہ ریلیز کے ثبوت سے لیں، خود ڈاؤن لوڈ سے نہیں:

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

`IrohaSwift/VERSION` پیکیج اور آرکائیو کا ورژن مقرر کرتا ہے۔ پہلی دستخط شدہ عوامی ریلیز ابھی آگے نہیں بڑھائی گئی۔ [NoritoBridge صارف کی تنصیب](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) دیکھیں۔

## فوری آغاز {#quickstart}

Swift SDK دستخط شدہ درخواستیں صرف HTTPS پر بھیجتا ہے۔ یہ `http://` ایڈریس کے ساتھ اکاؤنٹ کی اسناد منسلک کرنے سے انکار کر دیتا ہے، `http://127.0.0.1` کے ساتھ بھی۔ اسی لیے مثالیں عوامی Taira ٹیسٹ نیٹ استعمال کرتی ہیں، جہاں آپ کو [رقم والا اکاؤنٹ](/ur/cookbook/connect-to-taira.md) درکار ہے۔ مقامی نیٹ ورک استعمال کرنے کے لیے اس کی Torii پورٹ کے آگے TLS پراکسی لگائیں۔

### جڑیں {#connect}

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

`networkIdLiteral` نیٹ ورک کے جینیسس بلاک کا ہیش ہے۔ یہ `hash:` سے شروع ہوتا ہے۔ `networkPrefix` ایڈریس پریفکس ہے: Taira پر 369 اور ڈیفالٹ طور پر 753۔ `Keypair.generate()` ایک نئی Ed25519 کلید بناتا ہے۔

### پڑھیں {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` اگلا صفحہ اس وقت مانگتا ہے جب لوپ اس تک پہنچتا ہے۔ `page` ایک صفحہ پڑھتا ہے اور `items`، `nextCursor` اور `total` واپس کرتا ہے۔ `domains`، `accounts`، `assetDefinitions`، `nfts`، `rwas`، `transactions`، `accountTransactions(of:)` اور `assetHolders(of:)` اسی طرح کام کرتے ہیں۔

## Taira کو صرف پڑھنے کے لیے آزمائیں {#try-taira-read-only}

ایک سادہ HTTP جانچ سے شروع کریں تاکہ تصدیق ہو جائے کہ ڈیوائس یا سیمولیٹر عوامی Taira اینڈ پوائنٹ تک پہنچ سکتا ہے:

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

جب آپ UI اور دوبارہ کوشش کا رویہ بنا رہے ہوں تو `https://taira.sora.org/v1/assets/definitions?limit=5` کے لیے `URLSession` کی یہی جانچ استعمال کریں۔ `IrohaSDK` کے جمع کرانے والے معاون فنکشنز پر صرف تب جائیں جب ایپ دستخط کنندہ کا مواد محفوظ اسٹوریج سے لوڈ کر لے اور Taira پر اکاؤنٹ میں رقم موجود ہو۔

## جمع کرائیں اور تصدیق کریں {#submit-and-confirm}

ٹرانزیکشن بنانے اور جمع کرانے کے لیے `IrohaSDK` کے معاون فنکشنز استعمال کریں۔ یہ نیٹو برج پر مبنی ٹرانزیکشن انکوڈر کو کال کرتے ہیں:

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

مسودے کی فیس بتاتی ہے کہ ادائیگی دستخط کرنے والا اکاؤنٹ کرتا ہے۔ `quotedPayload` ٹرانزیکشن بناتا ہے، Torii سے اس کی عین فیس پوچھتا ہے، اور اسے واپس آنے والی حدود کے ساتھ دوبارہ بناتا ہے۔ پھر آپ اس پے لوڈ پر دستخط کر کے اسے بھیجتے ہیں۔ نیٹ ورک دستخط شدہ حدود سے زیادہ کبھی وصول نہیں کرتا۔ اس معاون فنکشن کے لیے Ed25519 کلید درکار ہے۔

`submitAndWait` اس وقت واپس آتا ہے جب ٹرانزیکشن `Applied` ہو جائے۔

اگر آپ کو زیادہ سے زیادہ فیس کی محفوظ حد پہلے سے معلوم ہو تو اسے درخواست میں فیس کی حد کے طور پر رکھیں اور مختصر شکل استعمال کریں۔ اس کے لیے دستخط شدہ درخواست درکار نہیں:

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

`TransferRequest`، `MintRequest` اور `BurnRequest` دستخط سے پہلے جانچتے ہیں کہ اکاؤنٹ آئی ڈیز کینونیکل ہیں اور اثاثوں کی تعریفوں کی Base58 آئی ڈیز کینونیکل اور بغیر پریفکس کے ہیں۔

## ایونٹس اسٹریم کریں {#stream-events}

::: warning
`streamEvents(filter:)` ان فیلڈز پر فلٹر لیتا ہے جو `ToriiEventFields` میں ہیں۔ اسٹریمز صرف لائیو ہوتی ہیں اور گزشتہ ایونٹس دوبارہ نہیں بھیجتیں۔ جمع کرانے سے پہلے اسٹریم کھولیں، اور دوبارہ جڑنے کے بعد ٹرانزیکشن کا اسٹیٹس پڑھیں۔
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## خرابیوں سے نمٹیں {#handle-errors}

| خرابی | مطلب |
| --- | --- |
| `ToriiClientError.api` | Torii نے درخواست رد کر دی۔ اس کی قدر میں `code`، `message` اور `details` ہوتے ہیں۔ |
| `ToriiClientError.invalidQuery` | کوئری غلط ہے۔ SDK نے اسے نہیں بھیجا۔ |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK اور نوڈ مختلف ریویژنز کے ہیں۔ |
| `PipelineStatusError.failure` | ٹرانزیکشن `Rejected` یا `Expired` پر ختم ہوئی۔ |
| `PipelineStatusError.timeout` | نتیجہ معلوم نہیں۔ ہیش جانچیں؛ نئی ٹرانزیکشن نہ بھیجیں۔ |

## بلٹ اِن ایسکرو {#native-escrow}

Swift، `NativeEscrowInstructionBuilders` یا مساوی `IrohaSDK.build*Escrow*` معاونین کے ذریعے مارکیٹ پلیس ایسکرو ہدایات کو Norito JSON پے لوڈز کے طور پر بناتا ہے۔ مثالوں اور تنازعہ حل کرنے والے کی اجازت کے ٹوکن کے لیے [مقامی اثاثہ ایسکرو](/ur/blockchain/escrow.md#swift-and-ios) دیکھیں۔

## دستخط کرنا {#signing}

`Keypair` سہولت کے لیے بنایا گیا Ed25519 API ہے۔ دوسرے الگورتھمز کے لیے `IrohaSDK` پر `generateSigningKey()` یا `signingKey(fromSeed:)` استعمال کریں۔ یہ ML-DSA-65 کلید بناتے ہیں، سوائے اس کے کہ آپ `IrohaSDK` بناتے وقت کوئی اور `defaultSigningAlgorithm` دیں:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

کلید `sdk.buildSignedTransfer(transfer:signingKey:)` کو دیں، پھر واپس آنے والا اینویلپ جمع کرائیں۔

`SigningAlgorithm` اینم میں Ed25519، secp256k1، BLS کی normal اور small قسمیں، ML-DSA-65، ML-DSA-87، GOST R 34.10-2012 کے پیرامیٹر سیٹس، SM2، اور SM3 کے ساتھ Aigis-sig2 شامل ہیں۔ Ed25519 والے آسان طریقے کے سوا ہر صورت میں نیٹو برج کی سپورٹ درکار ہے۔

## Connect {#connect-1}

Connect کلائنٹ Swift سورس میں امپلیمنٹ کیا گیا ہے، اور اس کی کرپٹوگرافی اور فریم کوڈیکس `NoritoBridge` پر مبنی ہیں:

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

ایپ کی کلیدیں اس سیشن کے لیے نئی ML-KEM-768 کلیدیں ہیں، اکاؤنٹ کی کلیدیں نہیں۔

`ConnectSession` کھولنے اور بند کرنے کے کنٹرولز، انکرپٹ شدہ اینویلپ پڑھنا، ہر سمت کی کلیدیں، فلو کنٹرول، ایونٹ اسٹریمز، بیلنس اسٹریمز اور تشخیصی جرنلز سنبھالتا ہے۔

## موجودہ سپورٹ {#current-coverage}

Swift سورس میں فی الحال یہ شامل ہیں:

- اکاؤنٹس، اثاثوں، عرفی ناموں، ایکسپلورر کے صفحات، RWA، کنٹریکٹس، ملٹی سگ، گورننس، سبسکرپشنز، ڈیٹا کی دستیابی، رازدارانہ اثاثوں، نوڈ/رن ٹائم کے اسٹیٹس، صحت، میٹرکس اور SSE اسٹریمز کے لیے `ToriiClient` کے HTTP معاون فنکشنز
- `IrohaSDK` کے ٹرانزیکشن بلڈرز اور جمع کرانے اور اسٹیٹس پوچھنے کے معاون فنکشنز، جو منتقلی، اجرا، تلفی، ZK اثاثوں کی رجسٹریشن، میٹا ڈیٹا، آئیڈینٹیفائر کے کلیمز، ملٹی سگ رجسٹریشن، کنٹریکٹ کی ڈیپلائمنٹ اور گورننس بیلٹس کے لیے ہیں
- `PendingTransactionQueue` اور `FilePendingTransactionQueue` کے ذریعے زیرِ التوا ٹرانزیکشنز کی قطار کی سپورٹ
- `AccountAddress` اور `AccountId` کے ذریعے اکاؤنٹ ایڈریس اور I105 کے معاون فنکشنز
- Ed25519، secp256k1، ML-DSA، BLS، GOST اور SM2 سے دستخط کے انٹرفیس، اور جہاں ضرورت ہو وہاں نیٹو برج کی سپورٹ
- مارکیٹ پلیس ایسکرو اور اثاثے کے لاک کی منسوخی کے لیے بلٹ اِن ایسکرو انسٹرکشن کے پے لوڈ بلڈرز
- Connect کے WebSocket، فریم، کرپٹوگرافی، سیشن، قطار، ری پلے اور تشخیص کے معاون فنکشنز
- Kagemusha والیٹ V1 کے پیغامات، اندراج، اور iPhone پر کلیدوں کی اسٹوریج، اور انہیں لے جانے والے QR، Nearby اور NFC ٹرانسپورٹس
- Kaigi کال کی انسٹرکشنز اور نجی کال کے ثبوت؛ [Kaigi کی اجازت دہی](/ur/guide/tutorials/kaigi.md) دیکھیں
- SoraFS، ڈیٹا کی دستیابی اور ثبوت منسلک کرنے کے معاون فنکشنز

## API کی مثالیں {#api-examples}

عوامی امپلیمنٹیشن کے لیے `IrohaSwift/Sources/IrohaSwift` اور اسی سورس ریویژن سے استعمال کی ٹیسٹ شدہ مثالوں کے لیے `IrohaSwift/Tests/IrohaSwiftTests` استعمال کریں۔

## سورس کے حوالہ جات {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
