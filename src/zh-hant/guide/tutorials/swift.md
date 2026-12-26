---
translation_locale: zh-hant
translation_source: /guide/tutorials/swift.md
translation_source_hash: a2aac90377f040f9b5ff25d7cd65e8206af9a2660500de23b57c585f56500f38
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Swift 和iOS {#swift-and-ios}

上游工作空間提供的 Swift SDK 是 `IrohaSwift/` 下的 `IrohaSwift` Swift 套件。其套件 manifest 定義三個函式庫產品：`IrohaSwift`、`IrohaSwiftMobileTransports` 和 `IrohaSwiftTransferUI`，並以 Swift 5.9 工具支援 iOS 15+ 與 macOS 12+。

此套件依賴原生的 `NoritoBridge` 二進位目標.套件解析在構建之前驗證`../dist/NoritoBridge.xcframework`,當本地符號不載入時,交易或連線加密路徑會丟擲橋式不可用的錯誤.

## Swift 包裝經理 {#swift-package-manager}

在使用已注入的工作空間時,在本地 `IrohaSwift/`包目錄中點 SwiftPM. `Package.swift`所使用的包身份是`IrohaSwift`:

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

請依您的應用程式調整路徑。`examples/ios/ConnectMinimalApp/Package.swift` 以相對路徑 `../../../IrohaSwift` 示範了相同的相依項目。

在解析套件之前，請先建置目前的原生橋接程式庫。若用於本機開發與測試，請在工作區根目錄執行：

```bash
cd /path/to/iroha
python3.12 scripts/test_swift_local.py
```

發布建置透過 `make bridge-xcframework` 產生 `dist/NoritoBridge.xcframework`，該命令需要 `SOURCE_DATE_EPOCH`、`NORITO_BRIDGE_OUT_DIR`、`NORITO_BRIDGE_BUILD_DIR`、`NORITO_BRIDGE_ARCHIVE_OUTPUT` 和 `MOBILE_SDK_CARGO_LOCKFILE`。`IrohaSwift/Package.swift` 以 `../dist/NoritoBridge.xcframework` 參照該橋接程式庫。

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

`IrohaSwift/VERSION` 設定套件和歸檔的版本。首個已簽名的公開發布尚未推出。請參閱 [NoritoBridge 消費方安裝](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/norito_bridge_release.md#consumer-installation)。

## 快速開始 {#quickstart}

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

## 試看 Taira 只閱讀 {#try-taira-read-only}

開始一個簡單的 HTTP 探測器,以確認裝置或模擬器可以達到公眾的 Taira 端點:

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

在構建 UI 時,使用相同的 `URLSession` 檢查對 `https://taira.sora.org/v1/assets/definitions?limit=5` 和重新嘗試行為. 切換到 `IrohaSDK` 僅在應用程式從安全儲存中載入簽名材料後提交輔助員,並且帳戶在 Taira 上獲得資金.

為了構建和提交交易,使用 `IrohaSDK`輔助員. 這些稱為本地橋接支援的交易編碼器:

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

`TransferRequest`、`MintRequest` 和 `BurnRequest` 會在簽署前驗證規範帳戶 IDs 和規範且無前置詞的 Base58 資產定義 IDs。

## 產業保險 {#native-escrow}

Swift 透過 `NativeEscrowInstructionBuilders` 或等效的 `IrohaSDK.build*Escrow*` 輔助程式，將市場託管指令建置為 Norito JSON 負載。有關範例和爭議解決者權限權杖，請參閱[原生資產託管](/zh-hant/blockchain/escrow.md#swift-and-ios)。

## 簽字 {#signing}

`Keypair`是Ed25519方便性 API.對於其他演算法來說,用 `defaultSigningAlgorithm`構建一個 `IrohaSDK`,並使用 `generateSigningKey()`或 `signingKey(fromSeed:)`:

```swift
let pqSdk = IrohaSDK(
    baseURL: torii.baseURL,
    defaultSigningAlgorithm: .mlDsa
)
let signingKey = try pqSdk.generateSigningKey()
```

目前`SigningAlgorithm` enum包括Ed25519, secp256k1, BLS 正常和小型變體, ML-DSA, GOST R 34.10-2012引數組,以及 SM2.在Ed25519便利路徑之外,需要原生橋樑支援.

## 連線 {#connect}

連線客戶端在 Swift 源中實現,加密和框架程式碼由 `NoritoBridge`支援:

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

`ConnectSession`處理開啟和關閉控制,加密封裝閱讀,方向鍵,流量控制,事件流,餘額流和診斷日誌.

## 目前覆蓋範圍 {#current-coverage}

目前 Swift 來源包括:

- `ToriiClient` HTTP 對帳戶,資產,別名,探索者頁面, RWA,合同,多簽證,管理,訂閱,資料可用性,機密資產,節點/執行階段狀態,健康,指標和 SSE 流的輔助員
- `IrohaSDK` 的交易建構器與提交/輪詢輔助函式，適用於轉帳、鑄造、銷毀、ZK 資產註冊、中繼資料、識別碼申領、多重簽章註冊、合約部署與治理投票
- 透過 `PendingTransactionQueue`和 `FilePendingTransactionQueue`等待的交易佇列支援
- 透過 `AccountAddress`和 `AccountId`的帳戶地址和 I105 助手.
- Ed25519, secp256k1, ML-DSA, BLS,GOST 和 SM2 的簽字表面,在需要時具有原生橋樑支
- 用於市場型和匿名託管的原生託管指令承載資料建構器
- 連線 WebSocket,框架,加密,會議,排隊,重播和診斷輔助器
- KAGEMUSHA V1 傳輸格式輔助工具，以及供原生錢包 Advance 提供者、註冊、復原與已准入交換呼叫使用的 iPhone 平台介面
- SoraFS,資料可用性和驗證附件輔助器

## API 舉例 {#api-examples}

用 `IrohaSwift/Sources/IrohaSwift`用於公開實施和`IrohaSwift/Tests/IrohaSwiftTests`用於相同來源修訂的測試使用示例.

## 來源引用 {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
