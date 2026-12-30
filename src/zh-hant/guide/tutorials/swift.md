---
translation_locale: zh-hant
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift 與 iOS {#swift-and-ios}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

上游工作區提供的 Swift SDK，是位於 `IrohaSwift/` 之下的 `IrohaSwift` Swift 套件。其套件資訊清單定義三個程式庫產品：`IrohaSwift`、`IrohaSwiftMobileTransports` 與 `IrohaSwiftTransferUI`，並以 iOS 15+ 與 macOS 12+ 為目標，使用 Swift tools 5.9。

您可以用它在 iPhone、iPad 或 Mac 應用程式中讀取帳本狀態、建構與簽署交易、等待最終性、串流事件，以及連接錢包。

此套件相依於原生的 `NoritoBridge` 二進位目標。套件解析會在建置之前驗證 `NoritoBridge.xcframework` 構件；如果未載入原生符號，交易或 Connect 的密碼學路徑會擲回橋接元件無法使用的錯誤。

## 使用 Swift Package Manager {#swift-package-manager}

針對已簽出的工作區進行開發時，請將 SwiftPM 指向本機的 `IrohaSwift/` 套件目錄。`Package.swift` 使用的套件身分是 `IrohaSwift`：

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

依照您的應用程式調整路徑。將套件保留在儲存庫的簽出目錄中：它會使用 `vendor/nearby` 與 `vendor/boringssl-swiftpm` 中的原始碼套件。

### 建置原生橋接元件 {#build-the-native-bridge}

您需要完整的 Xcode、Python 3.12，以及包含 Apple 編譯目標的 Rust 1.99.1。由於建置會在離線狀態下執行，應先擷取 Rust 相依套件：

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

兩個 `MOBILE_SDK_WALLET_RUNTIME` 值用來選擇應用程式所接受的 Kagemusha 錢包檔案由誰簽署：一個授權主體名稱，以及以 64 個小寫十六進位數字表示的 Ed25519 公鑰。

此指令碼會為 macOS、iOS 裝置與 iOS 模擬器建置 `NoritoBridge.xcframework`。其產出僅供在您自己的電腦上開發使用。使用之前，應先完成[簽出目錄內的 Swift 整合](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration)中的驗證步驟。同一份文件也說明了正式發布的應用程式所用的建置方式。

在啟動 Xcode 或 `swift build` 的環境中設定 `MOBILE_SDK_APPLE_ARTIFACT_DIR`。若未設定，套件會在儲存庫中尋找 `dist/NoritoBridge.xcframework`。

如需改為使用已發布的橋接，請在 SwiftPM 解析該套件之前，使用消費方驗證器安裝匹配的 `NoritoBridge` 歸檔。這需要生成該歸檔的提交或其確切機械固定子提交的乾淨檢出、該檢出中 `Cargo.lock` 的外部唯讀副本、Python 3.10+ 以及 Apple 命令列工具，但不需要生產方的 Rust 工具鏈。請從經過獨立認證的發布證據中取得歸檔的 SHA-256 和完整的生成提交，而不是從下載內容本身取得：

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

`IrohaSwift/VERSION` 設定套件和歸檔的版本。首個已簽名的公開發布尚未推出。請參閱 [NoritoBridge 消費方安裝](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation)。

## 快速入門 {#quickstart}

Swift SDK 只會透過 HTTPS 傳送已簽署的請求。它會拒絕將帳戶認證資訊附加到 `http://` 位址，包括 `http://127.0.0.1`。因此，這些範例使用公開的 Taira 測試網，您需要在該網路上擁有[已注資的帳戶](/zh-hant/cookbook/connect-to-taira.md)。若要使用本機網路，請在其 Torii 連接埠前方設置 TLS 代理伺服器。

### 連線 {#connect}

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

`networkIdLiteral` 是該網路創世區塊的雜湊，以 `hash:` 開頭。`networkPrefix` 是位址前綴：在 Taira 上為 369，預設為 753。`Keypair.generate()` 會建立新的 Ed25519 金鑰。

### 讀取 {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` 會在迴圈執行到下一頁時請求該頁。`page` 會讀取一頁，並回傳 `items`、`nextCursor` 與 `total`。`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`accountTransactions(of:)` 與 `assetHolders(of:)` 的運作方式相同。

## 以唯讀方式試用 Taira {#try-taira-read-only}

先以一般的 HTTP 探測，確認裝置或模擬器可以連線至公開的 Taira 端點：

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

在建置 UI 與重試行為期間，對 `https://taira.sora.org/v1/assets/definitions?limit=5` 使用相同的 `URLSession` 檢查。只有在應用程式從安全儲存空間載入簽署者資料，且帳戶已在 Taira 上注資之後，才改用 `IrohaSDK` 送出輔助函式。

## 送出與確認 {#submit-and-confirm}

若要建構並送出交易，請使用 `IrohaSDK` 輔助函式。它們會呼叫以原生橋接支援的交易編碼器：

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

草稿費用表示由簽署帳戶付款。`quotedPayload` 會建構交易、向 Torii 查詢其確切費用，並以回傳的限額重新建構交易。接著由您簽署並傳送該酬載。網路收取的費用絕不會超過已簽署的限額。此輔助函式需要 Ed25519 金鑰。

`submitAndWait` 會在交易成為 `Applied` 時回傳。

如果您已經知道安全的費用上限，可將其作為收費限額放入請求，並使用較簡短的形式。這種形式不需要已簽署的請求：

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

`TransferRequest`、`MintRequest` 與 `BurnRequest` 會在簽署之前驗證規範帳戶 ID，以及不含前綴的規範 Base58 資產定義 ID。

## 串流事件 {#stream-events}

::: warning
`streamEvents(filter:)` 接受以 `ToriiEventFields` 中的欄位建構的篩選條件。這些串流僅提供即時資料，不會重放過去的事件。應在送出之前開啟串流，並在重新連線後讀取交易狀態。
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## 處理錯誤 {#handle-errors}

| 錯誤 | 意義 |
| --- | --- |
| `ToriiClientError.api` | Torii 拒絕了請求。其值包含 `code`、`message` 與 `details`。 |
| `ToriiClientError.invalidQuery` | 查詢無效。SDK 並未傳送該查詢。 |
| `ToriiClientError.dataModelMismatch`、`.transactionSchemaMismatch` | SDK 與節點來自不同的修訂版。 |
| `PipelineStatusError.failure` | 交易以 `Rejected` 或 `Expired` 結束。 |
| `PipelineStatusError.timeout` | 結果未知。檢查雜湊；不要傳送新的交易。 |

## 原生託管 {#native-escrow}

Swift 透過 `NativeEscrowInstructionBuilders` 或等效的 `IrohaSDK.build*Escrow*` 輔助程式，將市場託管指令建置為 Norito JSON 負載。有關範例和爭議解決者權限權杖，請參閱[原生資產託管](/zh-hant/blockchain/escrow.md#swift-and-ios)。

## 簽署 {#signing}

`Keypair` 是 Ed25519 的便利 API。若要使用其他演算法，請在 `IrohaSDK` 上使用 `generateSigningKey()` 或 `signingKey(fromSeed:)`。除非您在建構 `IrohaSDK` 時傳入其他 `defaultSigningAlgorithm`，否則它們會建立 ML-DSA-65 金鑰：

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

將金鑰傳入 `sdk.buildSignedTransfer(transfer:signingKey:)`，然後送出回傳的封套。

`SigningAlgorithm` 列舉包含 Ed25519、secp256k1、BLS 的 normal 與 small 變體、ML-DSA-65、ML-DSA-87、GOST R 34.10-2012 參數集、SM2，以及搭配 SM3 的 Aigis-sig2。在 Ed25519 便利路徑之外，都需要原生橋接元件的支援。

## 連線 {#connect-1}

Connect 用戶端以 Swift 原始碼實作，其密碼學與訊框編解碼器由 `NoritoBridge` 支援：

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

應用程式金鑰是為此工作階段新產生的 ML-KEM-768 金鑰，而不是帳戶金鑰。

`ConnectSession` 會處理開啟與關閉控制、加密封套讀取、方向金鑰、流量控制、事件串流、餘額串流與診斷日誌。

## 目前涵蓋範圍 {#current-coverage}

Swift 原始碼目前包含：

- `ToriiClient` HTTP 輔助函式，適用於帳戶、資產、別名、區塊瀏覽器頁面、RWA、合約、多重簽章、治理、訂閱、資料可用性、機密資產、節點與執行階段狀態、健康狀態、指標與 SSE 串流
- `IrohaSDK` 交易建構器與送出／輪詢輔助函式，適用於移轉、鑄造、銷毀、ZK 資產註冊、中繼資料、識別碼認領、多重簽章註冊、合約部署與治理選票
- 透過 `PendingTransactionQueue` 與 `FilePendingTransactionQueue` 支援待處理交易佇列
- 透過 `AccountAddress` 與 `AccountId` 提供帳戶位址與 I105 輔助函式
- Ed25519、secp256k1、ML-DSA、BLS、GOST 與 SM2 簽署介面，並在需要時提供原生橋接支援
- 適用於市集託管與取消資產鎖定的原生託管指令酬載建構器
- Connect 的 WebSocket、訊框、密碼學、工作階段、佇列、重放與診斷輔助函式
- Kagemusha 錢包 V1 的訊息、加入程序與 iPhone 金鑰儲存，以及承載這些訊息的 QR、Nearby 與 NFC 傳輸
- Kaigi 通話指令與私密通話證明；請參閱 [Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)
- SoraFS、資料可用性與證明附件輔助函式

## API 範例 {#api-examples}

公開實作請參考 `IrohaSwift/Sources/IrohaSwift`；同一原始碼修訂版中經過測試的用法範例，請參考 `IrohaSwift/Tests/IrohaSwiftTests`。

## 原始碼參考 {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
