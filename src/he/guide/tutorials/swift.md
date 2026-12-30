---
translation_locale: he
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift ו-iOS {#swift-and-ios}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

ה-SDK של Swift שמסופק מה-workspace במאגר המקור הוא חבילת Swift בשם `IrohaSwift` שנמצאת תחת `IrohaSwift/`. מניפסט החבילה שלו מגדיר שלושה מוצרי ספרייה: `IrohaSwift`, `IrohaSwiftMobileTransports` ו-`IrohaSwiftTransferUI`, ומיועד ל-iOS 15+ ול-macOS 12+ עם Swift tools 5.9.

השתמשו בו כדי לקרוא את מצב ספר החשבונות, לבנות עסקאות ולחתום עליהן, להמתין לסופיות, להזרים אירועים ולהתחבר לארנק מיישום ל-iPhone, ל-iPad או ל-Mac.

החבילה תלויה ביעד הבינארי של ה-native, `NoritoBridge`. פתרון התלויות של החבילה מאמת את הארטיפקט `NoritoBridge.xcframework` לפני הבנייה, ומסלולי הקריפטוגרפיה של עסקאות או של Connect זורקים שגיאות על גשר לא זמין כשסמלי ה-native אינם טעונים.

## התקנה עם Swift Package Manager {#swift-package-manager}

כשאתם מפתחים מול עותק של ה-workspace, הפנו את SwiftPM לתיקיית החבילה המקומית `IrohaSwift/`. זהות החבילה ש-`Package.swift` משתמש בה היא `IrohaSwift`:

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

התאימו את נתיב הקובץ ליישום שלכם. השאירו את החבילה בתוך עותק קוד המקור של המאגר: היא משתמשת בחבילות המקור שב-`vendor/nearby` וב-`vendor/boringssl-swiftpm`.

### בניית גשר ה-native {#build-the-native-bridge}

תזדקקו ל-Xcode המלא, ל-Python 3.12 ול-Rust 1.99.1 עם יעדי Apple שלו. הורידו קודם את התלויות של Rust, מפני שהבנייה רצה במצב לא מקוון:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

שני ערכי `MOBILE_SDK_WALLET_RUNTIME` קובעים מי חותם על קובצי ארנק Kagemusha שהיישום מקבל: שם של סמכות, ומפתח Ed25519 הציבורי שלה בתור 64 ספרות הקסדצימליות באותיות קטנות.

הסקריפט בונה את `NoritoBridge.xcframework` ל-macOS, למכשירי iOS ולסימולטור של iOS. התוצאה מיועדת לפיתוח במחשב שלכם. לפני שאתם משתמשים בה, השלימו את שלבי האימות שב[שילוב Swift מעותק מקומי של קוד המקור](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). אותו מסמך מתאר את הבנייה ליישום שמופץ למשתמשים.

הגדירו את `MOBILE_SDK_APPLE_ARTIFACT_DIR` בסביבה שמפעילה את Xcode או את `swift build`. בלעדיו החבילה מחפשת את `dist/NoritoBridge.xcframework` במאגר.

כדי להשתמש במקום זאת בגשר שפורסם, התקינו את ארכיון ה־`NoritoBridge` התואם באמצעות כלי האימות לצרכן לפני ש־SwiftPM פותר את החבילה. נדרשים לשם כך עותק עבודה נקי של ה־commit המפיק או של ה־commit הצאצא המדויק שמקבע אותו באופן מכני, עותק חיצוני לקריאה בלבד של קובץ ה־`Cargo.lock` של אותו עותק עבודה, Python 3.10+ וכלי שורת הפקודה של Apple, אך לא שרשרת הכלים של Rust של המפיק. קחו את ה־SHA-256 של הארכיון ואת ה־commit המפיק המלא מראיות שחרור שאומתו באופן עצמאי, ולא מהקובץ שהורד עצמו:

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

`IrohaSwift/VERSION` קובע את גרסת החבילה והארכיון. השחרור הציבורי החתום הראשון עדיין לא קודם. ראו [התקנת NoritoBridge אצל הצרכן](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## התחלה מהירה {#quickstart}

ה-SDK של Swift שולח בקשות חתומות רק ב-HTTPS. הוא מסרב לצרף פרטי אימות של חשבון לכתובת `http://`, כולל `http://127.0.0.1`. לכן הדוגמאות משתמשות ברשת הבדיקות הציבורית Taira, שבה נחוץ לכם [חשבון שיש בו יתרה](/he/cookbook/connect-to-taira.md). כדי להשתמש ברשת מקומית, הציבו שרת proxy של TLS לפני היציאה של Torii.

### התחברות {#connect}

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

`networkIdLiteral` הוא הגיבוב של בלוק הבראשית של הרשת. הוא מתחיל ב-`hash:`. `networkPrefix` הוא קידומת הכתובת: 369 ב-Taira ו-753 כברירת מחדל. `Keypair.generate()` יוצרת מפתח Ed25519 חדש.

### קריאה {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` מבקש את העמוד הבא כשהלולאה מגיעה אליו. `page` קוראת עמוד אחד ומחזירה `items`, `nextCursor` ו-`total`. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` ו-`assetHolders(of:)` פועלים באותה דרך.

## ניסוי Taira בקריאה בלבד {#try-taira-read-only}

התחילו בבדיקת HTTP פשוטה כדי לוודא שהמכשיר או הסימולטור מגיעים לנקודת הקצה הציבורית של Taira:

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

השתמשו באותה בדיקת `URLSession` עבור `https://taira.sora.org/v1/assets/definitions?limit=5` בזמן שאתם בונים את ה-UI ואת התנהגות הניסיונות החוזרים. עברו לכלי העזר לשליחה של `IrohaSDK` רק אחרי שהיישום טוען את חומר החותם מאחסון מאובטח והופקדו כספים בחשבון ב-Taira.

## שליחה ואישור {#submit-and-confirm}

כדי לבנות עסקה ולשלוח אותה, השתמשו בכלי העזר של `IrohaSDK`. הם קוראים למקודד העסקאות שמבוסס על גשר ה-native:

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

עמלת הטיוטה קובעת שהחשבון החותם משלם. `quotedPayload` בונה את העסקה, מבקשת מ-Torii את העמלה המדויקת שלה ובונה אותה שוב עם המגבלות שהתקבלו. לאחר מכן אתם חותמים על המטען הזה ושולחים אותו. הרשת לעולם אינה גובה יותר מן המגבלות החתומות. כלי העזר הזה דורש מפתח Ed25519.

`submitAndWait` חוזרת כשהעסקה מגיעה למצב `Applied`.

אם אתם כבר יודעים עמלה מרבית בטוחה, הכניסו אותה לבקשה כמגבלת חיוב והשתמשו בצורה הקצרה יותר. היא אינה דורשת בקשה חתומה:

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

`TransferRequest`, `MintRequest` ו-`BurnRequest` מאמתות לפני החתימה מזהי חשבון קנוניים ומזהים קנוניים של הגדרות נכסים ב-Base58 בלי קידומת.

## הזרמת אירועים {#stream-events}

::: warning
`streamEvents(filter:)` מקבלת מסנן על השדות שב-`ToriiEventFields`. הזרמים פועלים בזמן אמת בלבד ואינם שולחים שוב אירועים קודמים. פתחו זרם לפני השליחה, וקראו את סטטוס העסקה אחרי התחברות מחדש.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## טיפול בשגיאות {#handle-errors}

| שגיאה | משמעות |
| --- | --- |
| `ToriiClientError.api` | Torii דחה את הבקשה. הערך שלו כולל `code`, `message` ו-`details`. |
| `ToriiClientError.invalidQuery` | השאילתה אינה תקינה. ה-SDK לא שלח אותה. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | ה-SDK והצומת באים מגרסאות קוד שונות. |
| `PipelineStatusError.failure` | העסקה הסתיימה בתור `Rejected` או `Expired`. |
| `PipelineStatusError.timeout` | התוצאה אינה ידועה. בדקו לפי הגיבוב; אל תשלחו עסקה חדשה. |

## נאמנות מובנית {#native-escrow}

Swift בונה הוראות נאמנות שוק כמטעני Norito JSON באמצעות `NativeEscrowInstructionBuilders` או עזרי `IrohaSDK.build*Escrow*` המקבילים. ראו [נאמנות נכסים מובנית](/he/blockchain/escrow.md#swift-and-ios) לדוגמאות ולאסימון ההרשאה לפתרון מחלוקות.

## חתימה {#signing}

`Keypair` הוא ה-API הנוח ל-Ed25519. לאלגוריתמים אחרים, השתמשו ב-`generateSigningKey()` או ב-`signingKey(fromSeed:)` של `IrohaSDK`. הן יוצרות מפתח ML-DSA-65, אלא אם אתם מעבירים `defaultSigningAlgorithm` אחר כשאתם בונים את ה-`IrohaSDK`:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

העבירו את המפתח ל-`sdk.buildSignedTransfer(transfer:signingKey:)`, ואז שלחו את המעטפת שהוחזרה.

ה-enum `SigningAlgorithm` כולל את Ed25519, את secp256k1, את גרסאות normal ו-small של BLS, את ML-DSA-65, את ML-DSA-87, את ערכות הפרמטרים של GOST R 34.10-2012, את SM2 ואת Aigis-sig2 עם SM3. מחוץ למסלול הנוח של Ed25519 נדרשת תמיכה של גשר ה-native.

## התחברות {#connect-1}

לקוח Connect ממומש בקוד Swift, והקריפטוגרפיה ומקודדי המסגרות שלו מבוססים על `NoritoBridge`:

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

מפתחות היישום הם מפתחות ML-KEM-768 חדשים להפעלה הזאת, לא מפתחות חשבון.

`ConnectSession` מטפל בבקרות הפתיחה והסגירה, בקריאת מעטפות מוצפנות, במפתחות הכיוון, בבקרת הזרימה, בזרמי אירועים, בזרמי יתרות וביומני האבחון.

## הכיסוי הנוכחי {#current-coverage}

קוד ה-Swift כולל כרגע:

- כלי עזר ל-HTTP של `ToriiClient` לחשבונות, נכסים, כינויים, דפי סייר, RWA, חוזים, ריבוי חתימות, ממשל, מינויים, זמינות נתונים, נכסים חסויים, סטטוס הצומת וסביבת הריצה, תקינות, מדדים וזרמי SSE
- פונקציות בנייה לעסקאות של `IrohaSDK` וכלי עזר לשליחה ולבדיקת סטטוס, עבור העברה, הנפקה, שריפה, רישום נכסי ZK, מטא-נתונים, טענות על מזהים, רישום של חשבון מרובה חתימות, פריסת חוזים והצבעות ממשל
- תמיכה בתור של עסקאות ממתינות באמצעות `PendingTransactionQueue` ו-`FilePendingTransactionQueue`
- כלי עזר לכתובות חשבון ול-I105 באמצעות `AccountAddress` ו-`AccountId`
- ממשקי חתימה ל-Ed25519, secp256k1, ML-DSA, BLS, GOST ו-SM2, עם תמיכה של גשר ה-native היכן שנדרש
- פונקציות לבניית מטעני הוראות של נאמנות מובנית, עבור נאמנות לזירת מסחר וביטול נעילת נכס
- כלי עזר של Connect ל-WebSocket, למסגרות, לקריפטוגרפיה, להפעלות, לתורים, לשליחה חוזרת ולאבחון
- הודעות V1, צירוף ואחסון מפתחות ב-iPhone עבור ארנק Kagemusha, וכן אמצעי התעבורה QR, Nearby ו-NFC שנושאים אותם
- הוראות לשיחות Kaigi והוכחות לשיחות פרטיות; ראו [הרשאת פעולות ב-Kaigi](/he/guide/tutorials/kaigi.md)
- כלי עזר ל-SoraFS, לזמינות נתונים ולצירוף הוכחות

## דוגמאות API {#api-examples}

השתמשו ב-`IrohaSwift/Sources/IrohaSwift` למימוש הציבורי וב-`IrohaSwift/Tests/IrohaSwiftTests` לדוגמאות שימוש בדוקות מאותה גרסת קוד.

## הפניות לקוד המקור {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
