---
translation_locale: zh-hans
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift 与 iOS {#swift-and-ios}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

上游工作区随附的 Swift SDK 是位于 `IrohaSwift/` 下的 `IrohaSwift` Swift 软件包。其软件包清单定义了三个库产品，即 `IrohaSwift`、`IrohaSwiftMobileTransports` 和 `IrohaSwiftTransferUI`，并以 iOS 15+ 和 macOS 12+ 为目标平台，使用 Swift 工具 5.9。

使用它从 iPhone、iPad 或 Mac 应用程序读取账本状态、构建并签名交易、等待最终性、流式接收事件，以及连接钱包。

该软件包依赖原生的 `NoritoBridge` 二进制目标。软件包解析过程会在构建之前验证 `NoritoBridge.xcframework` 构件；如果原生符号未加载，交易或 Connect 的加密代码路径会抛出桥接不可用错误。

## 使用 Swift Package Manager {#swift-package-manager}

针对已检出的工作区进行开发时，将 SwiftPM 指向本地的 `IrohaSwift/` 软件包目录。`Package.swift` 使用的软件包标识是 `IrohaSwift`：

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

根据你的应用调整路径。将该软件包保留在仓库的检出目录中：它使用 `vendor/nearby` 和 `vendor/boringssl-swiftpm` 中的源代码包。

### 构建原生桥接库 {#build-the-native-bridge}

你需要完整的 Xcode、Python 3.12，以及带有 Apple 构建目标的 Rust 1.99.1。由于构建在离线状态下运行，应先获取 Rust 依赖项：

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

两个 `MOBILE_SDK_WALLET_RUNTIME` 值选择由谁对应用所接受的 Kagemusha 钱包文件签名：一个签发方名称，以及该签发方的 Ed25519 公钥（64 位小写十六进制数字）。

该脚本为 macOS、iOS 设备和 iOS 模拟器构建 `NoritoBridge.xcframework`。构建结果供你在自己的机器上开发使用。使用之前，完成[检出目录本地 Swift 集成](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration)中的验证步骤。同一文档还介绍了用于已发布应用的构建。

在启动 Xcode 或 `swift build` 的环境中设置 `MOBILE_SDK_APPLE_ARTIFACT_DIR`。如果没有设置，软件包会在仓库中查找 `dist/NoritoBridge.xcframework`。

如需改为使用已发布的桥接，请在 SwiftPM 解析该包之前，使用消费方验证器安装匹配的 `NoritoBridge` 归档。这需要生成该归档的提交或其确切机械固定子提交的干净检出、该检出中 `Cargo.lock` 的外部只读副本、Python 3.10+ 以及 Apple 命令行工具，但不需要生产方的 Rust 工具链。请从经过独立认证的发布证据中获取归档的 SHA-256 和完整的生成提交，而不是从下载内容本身获取：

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

`IrohaSwift/VERSION` 设置包和归档的版本。首个已签名的公开发布尚未推出。请参阅 [NoritoBridge 消费方安装](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation)。

## 快速入门 {#quickstart}

Swift SDK 只通过 HTTPS 发送已签名的请求。它拒绝向 `http://` 地址附加账户凭据，包括 `http://127.0.0.1`。因此，示例使用公共 Taira 测试网，你需要在该网络上拥有[已注资的账户](/zh-hans/cookbook/connect-to-taira.md)。要使用本地网络，在其 Torii 端口前放置一个 TLS 代理。

### 连接 {#connect}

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

`networkIdLiteral` 是该网络创世区块的哈希值。它以 `hash:` 开头。`networkPrefix` 是地址前缀：在 Taira 上为 369，默认为 753。`Keypair.generate()` 创建新的 Ed25519 密钥。

### 读取 {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

循环到达下一页时，`items` 会请求该页。`page` 读取一页，并返回 `items`、`nextCursor` 和 `total`。`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`accountTransactions(of:)` 和 `assetHolders(of:)` 的用法相同。

## 以只读方式试用 Taira {#try-taira-read-only}

首先使用普通的 HTTP 探测，确认设备或模拟器可以访问公共 Taira 端点：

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

在构建 UI 和重试行为期间，对 `https://taira.sora.org/v1/assets/definitions?limit=5` 使用相同的 `URLSession` 检查。只有当应用从安全存储中加载签名者材料，并且账户在 Taira 上已注资之后，才改用 `IrohaSDK` 提交辅助函数。

## 提交并确认 {#submit-and-confirm}

要构建并提交交易，使用 `IrohaSDK` 辅助函数。它们会调用由原生桥接库支持的交易编码器：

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

草稿费用表示由签名账户付费。`quotedPayload` 构建交易，向 Torii 请求其确切费用，并使用返回的限额再次构建交易。随后由你对该载荷签名并发送。网络收取的费用绝不会超过已签名的限额。此辅助函数需要 Ed25519 密钥。

`submitAndWait` 在交易变为 `Applied` 时返回。

如果你已知道安全的最高费用，将其作为收费限额放入请求，并使用较短的形式。这种形式不需要已签名的请求：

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

`TransferRequest`、`MintRequest` 和 `BurnRequest` 在签名之前验证规范账户 ID 和规范的无前缀 Base58 资产定义 ID。

## 流式接收事件 {#stream-events}

::: warning
`streamEvents(filter:)` 接受针对 `ToriiEventFields` 中字段的过滤器。这些流只提供实时数据，不会重放过去的事件。在提交之前打开流，并在重新连接后读取交易状态。
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## 处理错误 {#handle-errors}

| 错误 | 含义 |
| --- | --- |
| `ToriiClientError.api` | Torii 拒绝了请求。其值包含 `code`、`message` 和 `details`。 |
| `ToriiClientError.invalidQuery` | 查询无效。SDK 没有发送该查询。 |
| `ToriiClientError.dataModelMismatch`、`.transactionSchemaMismatch` | SDK 和节点来自不同的修订版本。 |
| `PipelineStatusError.failure` | 交易以 `Rejected` 或 `Expired` 状态结束。 |
| `PipelineStatusError.timeout` | 结果未知。检查哈希值；不要发送新交易。 |

## 原生托管 {#native-escrow}

Swift 通过 `NativeEscrowInstructionBuilders` 或等效的 `IrohaSDK.build*Escrow*` 辅助程序，将市场托管指令构建为 Norito JSON 负载。有关示例和争议解决者权限令牌，请参阅[原生资产托管](/zh-hans/blockchain/escrow.md#swift-and-ios)。

## 签名 {#signing}

`Keypair` 是 Ed25519 便捷 API。对于其他算法，使用 `IrohaSDK` 的 `generateSigningKey()` 或 `signingKey(fromSeed:)`。除非在构造 `IrohaSDK` 时传入其他 `defaultSigningAlgorithm`，否则它们会创建 ML-DSA-65 密钥：

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

将该密钥传给 `sdk.buildSignedTransfer(transfer:signingKey:)`，然后提交返回的封装。

`SigningAlgorithm` 枚举包括 Ed25519、secp256k1、BLS 的 normal 和 small 变体、ML-DSA-65、ML-DSA-87、GOST R 34.10-2012 参数集、SM2，以及采用 SM3 的 Aigis-sig2。在 Ed25519 便捷路径之外，都需要原生桥接库支持。

## Connect {#connect-1}

Connect 客户端以 Swift 源代码实现，其加密代码和帧编解码器由 `NoritoBridge` 支持：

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

应用密钥是为本次会话新生成的 ML-KEM-768 密钥，不是账户密钥。

`ConnectSession` 处理打开和关闭控制消息、加密封装的读取、方向密钥、流量控制、事件流、余额流和诊断日志文件。

## 当前覆盖范围 {#current-coverage}

Swift 源代码目前包括：

- `ToriiClient` HTTP 辅助函数，用于账户、资产、别名、区块浏览器页面、RWA、合约、多签、治理、订阅、数据可用性、机密资产、节点/运行时状态、健康状况、指标和 SSE 流
- `IrohaSDK` 交易构建器和提交/轮询辅助函数，用于转移、铸造、销毁、ZK 资产注册、元数据、标识符认领、多签注册、合约部署和治理选票
- 通过 `PendingTransactionQueue` 和 `FilePendingTransactionQueue` 支持待处理交易队列
- 通过 `AccountAddress` 和 `AccountId` 提供的账户地址辅助函数和 I105 辅助函数
- Ed25519、secp256k1、ML-DSA、BLS、GOST 和 SM2 签名接口，并在需要时提供原生桥接库支持
- 原生托管指令载荷构建器，用于市场托管和资产锁定取消
- Connect 的 WebSocket、帧、加密、会话、队列、重放和诊断辅助函数
- Kagemusha 钱包 V1 消息、登记和 iPhone 密钥存储，以及承载它们的 QR、Nearby 和 NFC 传输
- Kaigi 通话指令和私密通话证明；参见 [Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)
- SoraFS、数据可用性和证明附件辅助函数

## API 示例 {#api-examples}

公开实现参见 `IrohaSwift/Sources/IrohaSwift`；来自同一源代码修订版本且经过测试的用法示例参见 `IrohaSwift/Tests/IrohaSwiftTests`。

## 源码参考 {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
