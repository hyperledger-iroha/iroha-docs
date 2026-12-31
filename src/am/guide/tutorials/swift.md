---
translation_locale: am
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# Swift እና iOS {#swift-and-ios}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

ከዋናው የኮድ ማከማቻ የሚቀርበው የSwift SDK በ`IrohaSwift/` ሥር ያለው `IrohaSwift` የተባለው የSwift ጥቅል ነው። የጥቅሉ ገላጭ ፋይል `IrohaSwift`፣ `IrohaSwiftMobileTransports` እና `IrohaSwiftTransferUI` የተባሉ ሦስት የላይብረሪ ምርቶችን ይገልጻል። በSwift መሣሪያዎች ስሪት 5.9 ለiOS 15+ እና ለmacOS 12+ እንዲገነቡም ይወስናል።

ከiPhone፣ iPad ወይም Mac መተግበሪያ የመዝገቡን ሁኔታ ለማንበብ፣ ግብይቶችን ለመገንባትና ለመፈረም፣ የመጨረሻ ውሳኔ እስኪያገኙ ለመጠበቅ፣ ክስተቶችን በዥረት ለመቀበልና ከኪስ ቦርሳ ጋር ለመገናኘት ይጠቀሙበት።

ጥቅሉ ለሥርዓቱ በተዘጋጀው የ`NoritoBridge` ሁለትዮሽ የግንባታ ዒላማ ላይ ይመረኮዛል። ለግንባታው የሚያስፈልጉት ጥቅሎች ሲለዩ ግንባታው ከመጀመሩ በፊት `NoritoBridge.xcframework` ትክክል መሆኑ ይረጋገጣል። የሥርዓቱ ምልክቶች ካልተጫኑ የግብይት ወይም የConnect ምስጠራ ኮድ ድልድዩ እንደማይገኝ የሚገልጹ ስህተቶችን ያስነሳል።

## Swift የጥቅል አስተዳዳሪ {#swift-package-manager}

ከተወረደ የሥራ ቦታ ቅጂ ጋር ሲያበለጽጉ፣ SwiftPMን ወደ አካባቢያዊው `IrohaSwift/` የጥቅል ማውጫ ይጠቁሙ። `Package.swift` የሚጠቀመው የጥቅል መለያ `IrohaSwift` ነው፦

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

ዱካውን እንደ መተግበሪያዎ ያስተካክሉ። ጥቅሉ በ`vendor/nearby` እና `vendor/boringssl-swiftpm` ውስጥ ያሉትን የምንጭ ኮድ ጥቅሎች ስለሚጠቀም በማከማቻው የሥራ ቅጂ ውስጥ ያቆዩት።

### ለሥርዓቱ በቀጥታ የተገነባውን ድልድይ መገንባት {#build-the-native-bridge}

ሙሉው Xcode፣ Python 3.12 እና Rust 1.99.1 ከApple የግንባታ ዒላማዎቹ ጋር ያስፈልግዎታል። ግንባታው ከመረብ ውጭ ስለሚካሄድ ለRust የሚያስፈልጉትን ጥቅሎች አስቀድመው ያውርዱ፦

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

ሁለቱ የ`MOBILE_SDK_WALLET_RUNTIME` እሴቶች መተግበሪያው የሚቀበላቸውን የKagemusha የኪስ ቦርሳ ፋይሎች ማን እንደሚፈርም ይወስናሉ። አንዱ እሴት የፈራሚው አካል ስም ሲሆን ሌላው ይፋዊ የEd25519 ቁልፉ ነው። ቁልፉ በ64 ሄክሳዴሲማል አሃዞች ይጻፋል፣ ፊደሎቹም ትናንሽ ናቸው።

ስክሪፕቱ `NoritoBridge.xcframework` ለmacOS፣ ለiOS መሣሪያዎችና ለiOS አስመሳይ ይገነባል። ውጤቱ በራስዎ ኮምፒውተር ላይ መተግበሪያ ለማዘጋጀት ያገለግላል። ከመጠቀምዎ በፊት [Swiftን በአካባቢው የሥራ ቅጂ ውስጥ ማዋሃድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) ላይ ያሉትን የማረጋገጫ ደረጃዎች ያጠናቅቁ። ይኸው ሰነድ ለሕዝብ የሚለቀቅ መተግበሪያ እንዴት እንደሚገነባም ይገልጻል።

Xcode ወይም `swift build` በሚነሳበት አካባቢ የ`MOBILE_SDK_APPLE_ARTIFACT_DIR` እሴት ይወስኑ። ካልወሰኑ ጥቅሉ በኮድ ማከማቻው ውስጥ `dist/NoritoBridge.xcframework` ይፈልጋል።

በምትኩ የታተመ ድልድይ ለመጠቀም፣ SwiftPM ጥቅሉን ከመፍታቱ በፊት ተዛማጁን የ`NoritoBridge` ማህደር በተጠቃሚው አረጋጋጭ ይጫኑ። የሚያመርተውን ኮሚት ወይም ትክክለኛውን ሜካኒካዊ የፒን ልጅ ኮሚት ንጹህ ቅጂ፣ የዚያን ቅጂ `Cargo.lock` ውጫዊ ተነባቢ-ብቻ ቅጂ፣ Python 3.10+ እና የApple የትዕዛዝ መስመር መሣሪያዎችን ይፈልጋል፤ የአምራቹን የRust መሣሪያ ሰንሰለት ግን አይፈልግም። የማህደሩን SHA-256 እና ሙሉውን የሚያመርተውን ኮሚት ከማውረዱ ራሱ ሳይሆን ለብቻው ትክክለኛነቱ ከተረጋገጠ የልቀት ማስረጃ ይውሰዱ፦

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

`IrohaSwift/VERSION` የጥቅሉን እና የማህደሩን ስሪት ያዘጋጃል። የመጀመሪያው የተፈረመ ይፋዊ ልቀት ገና አልተዋወቀም። [የNoritoBridge የተጠቃሚ ጭነት](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation)ን ይመልከቱ።

## ፈጣን መነሻ {#quickstart}

Swift SDK የተፈረሙ ጥያቄዎችን በHTTPS ብቻ ይልካል። `http://127.0.0.1`ን ጨምሮ በማንኛውም የ`http://` አድራሻ ላይ የመለያ ማረጋገጫ መረጃን አያያይዝም። ስለዚህ ምሳሌዎቹ [ገንዘብ የተቀመጠበት መለያ](/am/cookbook/connect-to-taira.md) የሚያስፈልግዎትን ይፋዊ የTaira የሙከራ መረብ ይጠቀማሉ። የአካባቢ አውታረ መረብ ለመጠቀም በTorii ወደቡ ፊት የTLS ተኪ ያስቀምጡ።

### መገናኘት {#connect}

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

`networkIdLiteral` የመረቡ የጀነሲስ ብሎክ ሃሽ ነው። በ`hash:` ይጀምራል። `networkPrefix` የአድራሻው ቅድመ ቅጥያ ነው። በTaira ላይ 369 ሲሆን ነባሪው 753 ነው። `Keypair.generate()` አዲስ የEd25519 ቁልፍ ይፈጥራል።

### ማንበብ {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

ድግግሞሹ ቀጣዩ ገጽ ላይ ሲደርስ `items` ገጹን ይጠይቃል። `page` አንድ ገጽ ያነብና `items`፣ `nextCursor` እና `total` ይመልሳል። `domains`፣ `accounts`፣ `assetDefinitions`፣ `nfts`፣ `rwas`፣ `transactions`፣ `accountTransactions(of:)` እና `assetHolders(of:)` በተመሳሳይ መንገድ ይሠራሉ።

## በTaira ላይ በንባብ ብቻ ይሞክሩ {#try-taira-read-only}

መሣሪያው ወይም አስመሳዩ ይፋዊውን የTaira የግንኙነት ነጥብ ማግኘት እንደሚችል ለማረጋገጥ በቀላል የHTTP ፍተሻ ይጀምሩ፦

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

UI እና እንደገና የመሞከር አሠራሩን በሚገነቡበት ጊዜ ለ`https://taira.sora.org/v1/assets/definitions?limit=5` ያንኑ የ`URLSession` ፍተሻ ይጠቀሙ። ወደ `IrohaSDK` የግብይት ማስገቢያ አጋዥ ተግባራት የሚሸጋገሩት መተግበሪያው የፈራሚውን ውሂብ ከደህንነቱ የተጠበቀ ማከማቻ ከጫነና በTaira ላይ ወዳለው መለያ ገንዘብ ከገባ በኋላ ብቻ ይሁን።

## ማስገባትና ማረጋገጥ {#submit-and-confirm}

ግብይት ለመገንባትና ለማስገባት የ`IrohaSDK` አጋዥ ተግባራትን ይጠቀሙ። እነዚህ ተግባራት በሥርዓቱ ድልድይ የሚታገዘውን የግብይት ኮድ ማድረጊያ ይጠራሉ፦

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

በረቂቁ የተገለጸውን የአገልግሎት ክፍያ የሚከፍለው ፈራሚው መለያ ነው። `quotedPayload` ግብይቱን ይገነባል፣ የአገልግሎት ክፍያውን ትክክለኛ መጠን Toriiን ይጠይቅና በተመለሱት ገደቦች ግብይቱን እንደገና ይገነባል። ከዚያ ይዘቱን ፈርመው ይላካሉ። መረቡ ከተፈረመባቸው ገደቦች በላይ ፈጽሞ አያስከፍልም። ይህ አጋዥ ተግባር የEd25519 ቁልፍ ይፈልጋል።

`submitAndWait` ግብይቱ `Applied` ሲሆን ይመለሳል።

አስተማማኝ የሆነውን ከፍተኛ የአገልግሎት ክፍያ አስቀድመው ካወቁ በጥያቄው ውስጥ እንደ ክፍያ ገደብ ያስገቡትና አጭሩን ቅጽ ይጠቀሙ። የተፈረመ ጥያቄ አያስፈልገውም፦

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

`TransferRequest`፣ `MintRequest` እና `BurnRequest` ከመፈረም በፊት መደበኛ የመለያ ID እና ቅድመ ቅጥያ የሌላቸው መደበኛ የBase58 የንብረት ዓይነት መግለጫ ID ትክክል መሆናቸውን ያረጋግጣሉ።

## ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
`streamEvents(filter:)` በ`ToriiEventFields` ውስጥ ባሉት መስኮች ላይ የሚሠራ ማጣሪያ ይቀበላል። ዥረቶቹ ክስተቶችን በሚከሰቱበት ጊዜ ብቻ ያስተላልፋሉ፣ ያለፉትንም እንደገና አይልኩም። ግብይቱን ከማስገባትዎ በፊት አንድ ዥረት ይክፈቱ። ዳግም ከተገናኙ በኋላ የግብይቱን ሁኔታ ያንብቡ።
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## ስህተቶችን ማስተናገድ {#handle-errors}

| ስህተት | ትርጉም |
| --- | --- |
| `ToriiClientError.api` | Torii ጥያቄውን ውድቅ አድርጓል። የስህተቱ እሴት `code`፣ `message` እና `details` ይዟል። |
| `ToriiClientError.invalidQuery` | የንባብ ጥያቄው ልክ አይደለም። SDK አልላከውም። |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK እና ኖዱ ከተለያዩ የኮድ ክለሳዎች የተገኙ ናቸው። |
| `PipelineStatusError.failure` | ግብይቱ በ`Rejected` ወይም በ`Expired` ሁኔታ ተጠናቋል። |
| `PipelineStatusError.timeout` | ውጤቱ አይታወቅም። ሃሹን ይፈትሹ፣ አዲስ ግብይት አይላኩ። |

## አብሮገነብ ኤስክሮ {#native-escrow}

Swift የገበያ ቦታ escrow መመሪያዎችን እንደ Norito JSON ጭነቶች `NativeEscrowInstructionBuilders` ወይም ተመጣጣኝ `IrohaSDK.build*Escrow*` ረዳቶችን በመጠቀም ይገነባል። ለምሳሌዎች እና ለክርክር ፈቺ ፍቃድ ቶከን [ቤተኛ ንብረት Escrow](/am/blockchain/escrow.md#swift-and-ios)ን ይመልከቱ።

## መፈረም {#signing}

`Keypair` የEd25519 አጠቃቀምን የሚያቀል API ነው። ለሌሎች ስልተ ቀመሮች በ`IrohaSDK` ላይ `generateSigningKey()` ወይም `signingKey(fromSeed:)` ይጠቀሙ። `IrohaSDK` ሲገነቡ ሌላ `defaultSigningAlgorithm` ካላስተላለፉ በስተቀር የሚፈጥሩት የML-DSA-65 ቁልፍ ነው፦

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

ቁልፉን ለ`sdk.buildSignedTransfer(transfer:signingKey:)` ያስተላልፉ፣ ከዚያም የተመለሰውን የመልእክት መያዣ ያስገቡ።

የ`SigningAlgorithm` ዝርዝር ዓይነት Ed25519፣ secp256k1፣ መደበኛና አነስተኛ የBLS ዓይነቶችን፣ ML-DSA-65፣ ML-DSA-87፣ የGOST R 34.10-2012 ግቤት ስብስቦችን፣ SM2 እና Aigis-sig2 ከSM3 ጋር ያካትታል። ከቀላሉ የEd25519 አጠቃቀም ውጭ ለሌሎቹ የሥርዓቱ ድልድይ ድጋፍ ያስፈልጋል።

## Connect {#connect-1}

የConnect ደንበኛው በSwift ምንጭ ኮድ የተጻፈ ሲሆን ምስጠራውና የፍሬም ኮዴኮቹ በ`NoritoBridge` ይታገዛሉ፦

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

የመተግበሪያው ቁልፎች ለዚህ ክፍለ ጊዜ አዲስ የተፈጠሩ የML-KEM-768 ቁልፎች ናቸው። የመለያ ቁልፎች አይደሉም።

`ConnectSession` የመክፈቻና የመዝጊያ መቆጣጠሪያዎችን፣ የተመሰጠሩ የመልእክት መያዣዎችን ማንበብን፣ ለየፍሰቱ አቅጣጫ የተለዩ ቁልፎችን፣ የፍሰት ቁጥጥርን፣ የክስተት ዥረቶችን፣ የቀሪ ሒሳብ ዥረቶችንና የምርመራ መዝገቦችን ያስተዳድራል።

## አሁን የሚሸፈኑ ባህሪያት {#current-coverage}

የSwift ምንጭ ኮድ በአሁኑ ጊዜ የሚከተሉትን ያካትታል፦

- ለመለያዎች፣ ለንብረቶች፣ ለተለዋጭ ስሞች፣ ለመዝገብ አሳሽ ገጾች፣ ለRWA፣ ለውሎች፣ ለባለብዙ ፊርማ፣ ለአስተዳደር፣ ለደንበኝነት ምዝገባዎች፣ ለውሂብ ተገኝነት፣ ለሚስጥራዊ ንብረቶች፣ ለኖድና ለራንታይም ሁኔታ፣ ለሥርዓቱ ጤንነት፣ ለመለኪያዎችና ለSSE ዥረቶች የሚያገለግሉ የ`ToriiClient` HTTP አጋዥ ተግባራት
- ለማስተላለፍ፣ አዲስ ዩኒቶችን ለመፍጠር፣ ዩኒቶችን ከስርጭት ለማስወጣት፣ ለZK ንብረት ምዝገባ፣ ለሜታዳታ፣ መታወቂያ ለመጠየቅ፣ ለባለብዙ ፊርማ ምዝገባ፣ ውል ለማሰማራትና ለአስተዳደር የድምፅ መስጫዎች የሚያገለግሉ የ`IrohaSDK` ግብይት መገንቢያዎች፣ ግብይት ለማስገባትና ሁኔታውን በየጊዜው ለመጠየቅ የሚረዱ አጋዥ ተግባራት
- በ`PendingTransactionQueue` እና በ`FilePendingTransactionQueue` አማካይነት በመጠባበቅ ላይ ላሉ ግብይቶች የወረፋ ድጋፍ
- በ`AccountAddress` እና በ`AccountId` በኩል የሚገኙ የመለያ አድራሻና የI105 አጋዥ ተግባራት
- በEd25519፣ secp256k1፣ ML-DSA፣ BLS፣ GOST እና SM2 ለመፈረም የሚያስችሉ በይነገጾች፣ አስፈላጊ ሲሆንም የሥርዓቱ ድልድይ ድጋፍ
- ለገበያ ቦታ ኤስክሮና የንብረት መቆለፊያን ለመሰረዝ የሚያገለግሉ አብሮገነብ የኤስክሮ ትእዛዝ ይዘት መገንቢያዎች
- ለConnect WebSocket፣ ለፍሬሞች፣ ለምስጠራ፣ ለክፍለ ጊዜዎች፣ ለወረፋ፣ መልእክቶችን እንደገና ለመላክና ለምርመራ የሚያገለግሉ አጋዥ ተግባራት
- የKagemusha የኪስ ቦርሳ V1 መልእክቶች፣ ምዝገባና በiPhone ላይ የቁልፍ ማከማቻ፣ እንዲሁም መልእክቶቹን የሚያስተላልፉ የQR፣ Nearby እና NFC ዘዴዎች
- የKaigi ጥሪ ትእዛዞችና የግል ጥሪ ማስረጃዎች። [የKaigi ፈቃድ አሰጣጥ](/am/guide/tutorials/kaigi.md) ይመልከቱ
- ለSoraFS፣ ለውሂብ ተገኝነትና ማስረጃ ለማያያዝ የሚያገለግሉ አጋዥ ተግባራት

## የAPI ምሳሌዎች {#api-examples}

ይፋዊውን የትግበራ ኮድ ለማግኘት `IrohaSwift/Sources/IrohaSwift`ን፣ ከዚያው የምንጭ ኮድ ክለሳ የተገኙና የተፈተሹ የአጠቃቀም ምሳሌዎችን ለማየት ደግሞ `IrohaSwift/Tests/IrohaSwiftTests`ን ይጠቀሙ።

## የምንጭ ኮድ ማጣቀሻዎች {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
