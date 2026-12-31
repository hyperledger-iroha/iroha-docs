---
translation_locale: ja
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift と iOS {#swift-and-ios}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

上流のワークスペースで提供される Swift SDK は、`IrohaSwift/` にある Swift パッケージ `IrohaSwift` です。パッケージマニフェストは、`IrohaSwift`、`IrohaSwiftMobileTransports`、`IrohaSwiftTransferUI` の 3 つのライブラリ製品を定義しており、Swift ツール 5.9 を使用して iOS 15 以降と macOS 12 以降を対象としています。

iPhone、iPad、または Mac のアプリケーションから、台帳の状態の読み取り、トランザクションの構築と署名、ファイナリティの待機、イベントのストリーミング、ウォレットへの接続に使用できます。

このパッケージは、ネイティブの `NoritoBridge` バイナリターゲットに依存します。パッケージの解決時には、ビルド前に `NoritoBridge.xcframework` アーティファクトが検証されます。ネイティブシンボルが読み込まれていない場合、トランザクションまたは Connect の暗号処理は、ブリッジが利用できないことを示すエラーをスローします。

## Swift パッケージマネージャー {#swift-package-manager}

チェックアウトしたワークスペースを使って開発する場合は、SwiftPM の参照先をローカルの `IrohaSwift/` パッケージディレクトリにします。`Package.swift` で使用するパッケージ ID は `IrohaSwift` です：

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

パスはアプリに合わせて調整してください。このパッケージは `vendor/nearby` と `vendor/boringssl-swiftpm` のソースパッケージを使用するため、リポジトリのチェックアウト内に置いておく必要があります。

### ネイティブブリッジをビルドする {#build-the-native-bridge}

完全版の Xcode、Python 3.12、および Apple 向けターゲットを追加した Rust 1.99.1 が必要です。ビルドはオフラインで実行されるため、先に Rust の依存関係を取得してください：

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

2 つの `MOBILE_SDK_WALLET_RUNTIME` の値は、アプリが受け入れる Kagemusha ウォレットファイルの署名元を指定します。1 つは署名主体の名前、もう 1 つはその Ed25519 公開鍵を表す 64 桁の小文字の 16 進数です。

このスクリプトは、macOS、iOS デバイス、iOS シミュレーター向けに `NoritoBridge.xcframework` をビルドします。生成物は、自分のマシンでの開発用です。使用する前に、[チェックアウト内での Swift 統合](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration)に記載された検証手順を完了してください。同じドキュメントで、リリースするアプリ向けのビルドについても説明しています。

`MOBILE_SDK_APPLE_ARTIFACT_DIR` は、Xcode または `swift build` を起動する環境で設定してください。設定しない場合、パッケージはリポジトリ内の `dist/NoritoBridge.xcframework` を探します。

代わりに公開済みのブリッジを利用する場合は、SwiftPM がパッケージを解決する前に、対応する `NoritoBridge` アーカイブをコンシューマー検証ツールでインストールします。これには、生成元コミットまたはその正確な機械的ピン子コミットのクリーンなチェックアウト、そのチェックアウトの `Cargo.lock` の外部読み取り専用コピー、Python 3.10 以降、Apple のコマンドラインツールが必要ですが、生成側の Rust ツールチェーンは不要です。アーカイブの SHA-256 と生成元コミットの完全な値は、ダウンロード自体からではなく、独立して認証されたリリースの証拠から取得してください:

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

`IrohaSwift/VERSION` はパッケージとアーカイブのバージョンを設定します。最初の署名付き公開リリースはまだ昇格されていません。[NoritoBridge のコンシューマー向けインストール](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation)を参照してください。

## クイックスタート {#quickstart}

Swift SDK は、署名済みリクエストを HTTPS でのみ送信します。`http://127.0.0.1` を含む `http://` のアドレスには、アカウントの認証情報を付けて送信することを拒否します。そのため、これらの例では公開 Taira テストネットを使用しており、[資金のあるアカウント](/ja/cookbook/connect-to-taira.md)が必要です。ローカルネットワークを使用するには、その Torii ポートの前段に TLS プロキシを配置してください。

### 接続する {#connect}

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

`networkIdLiteral` は、ネットワークのジェネシスブロックのハッシュで、`hash:` で始まります。`networkPrefix` はアドレスプレフィックスで、Taira では 369、既定では 753 です。`Keypair.generate()` は新しい Ed25519 の鍵を作成します。

### 読み取り {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` は、ループが次のページに達した時点でそのページをリクエストします。`page` は 1 ページを読み取り、`items`、`nextCursor`、`total` を返します。`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`accountTransactions(of:)`、`assetHolders(of:)` も同じように動作します。

## Taira を読み取り専用で試す {#try-taira-read-only}

まず単純な HTTP プローブを実行し、デバイスまたはシミュレーターが公開 Taira エンドポイントに到達できることを確認します：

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

UI と再試行の動作を構築している間は、`https://taira.sora.org/v1/assets/definitions?limit=5` に対して同じ `URLSession` による確認を使用してください。`IrohaSDK` の送信ヘルパーに切り替えるのは、アプリが安全なストレージから署名者の鍵素材を読み込めるようになり、Taira 上のアカウントに資金が入ってからにしてください。

## 送信と確認 {#submit-and-confirm}

トランザクションを構築して送信するには、`IrohaSDK` のヘルパーを使用します。これらは、ネイティブブリッジを利用するトランザクションエンコーダーを呼び出します：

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

下書きの手数料は、署名アカウントが支払うことを示します。`quotedPayload` は、トランザクションを構築し、正確な手数料を Torii に問い合わせ、返された上限を使って構築し直します。その後、そのペイロードに署名して送信します。ネットワークが、署名された上限を超えて請求することはありません。このヘルパーには Ed25519 の鍵が必要です。

`submitAndWait` は、トランザクションが `Applied` になると戻ります。

安全な手数料の最大額がすでにわかっている場合は、それを請求上限としてリクエストに設定し、短い形式を使用できます。この形式では、署名済みリクエストは必要ありません：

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

`TransferRequest`、`MintRequest`、`BurnRequest` は、署名する前に、正規のアカウント ID と、プレフィックスのない正規の Base58 資産定義 ID を検証します。

## イベントをストリーミングする {#stream-events}

::: warning
`streamEvents(filter:)` は、`ToriiEventFields` のフィールドに対するフィルターを受け取ります。ストリームはライブ配信のみで、過去のイベントはリプレイされません。送信する前にストリームを開き、再接続後はトランザクションのステータスを読み取ってください。
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## エラーを処理する {#handle-errors}

| エラー | 意味 |
| --- | --- |
| `ToriiClientError.api` | Torii がリクエストを拒否しました。値には `code`、`message`、`details` が含まれます。 |
| `ToriiClientError.invalidQuery` | クエリが無効です。SDK は送信していません。 |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK とノードのリビジョンが異なります。 |
| `PipelineStatusError.failure` | トランザクションが `Rejected` または `Expired` で終了しました。 |
| `PipelineStatusError.timeout` | 結果は不明です。ハッシュを確認し、新しいトランザクションを送信しないでください。 |

## ネイティブエスクロー {#native-escrow}

Swift は、`NativeEscrowInstructionBuilders` または同等の `IrohaSDK.build*Escrow*` ヘルパーを通じて、Norito JSON ペイロードとしてマーケットプレイスエスクローの指示を構築します。例と紛争解決者の権限トークンについては [ネイティブ資産エスクロー](/ja/blockchain/escrow.md#swift-and-ios) を参照してください。

## 署名 {#signing}

`Keypair` は、Ed25519 用の簡易 API です。その他のアルゴリズムには、`IrohaSDK` の `generateSigningKey()` または `signingKey(fromSeed:)` を使用します。`IrohaSDK` の構築時に別の `defaultSigningAlgorithm` を渡さない限り、ML-DSA-65 の鍵が作成されます：

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

鍵を `sdk.buildSignedTransfer(transfer:signingKey:)` に渡し、返されたエンベロープを送信します。

`SigningAlgorithm` 列挙型には、Ed25519、secp256k1、BLS の normal と small のバリアント、ML-DSA-65、ML-DSA-87、GOST R 34.10-2012 のパラメーターセット、SM2、SM3 を使用する Aigis-sig2 が含まれます。Ed25519 用の簡易な手段以外では、ネイティブブリッジの対応が必要です。

## Connect {#connect-1}

Connect クライアントは Swift のソースで実装されており、暗号とフレームのコーデックには `NoritoBridge` を利用します：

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

アプリの鍵は、このセッション用に新しく作成された ML-KEM-768 の鍵であり、アカウントの鍵ではありません。

`ConnectSession` は、開始と終了の制御、暗号化されたエンベロープの読み取り、通信方向ごとの鍵、フロー制御、イベントストリーム、残高ストリーム、診断ジャーナルを処理します。

## 現在の対応範囲 {#current-coverage}

現在の Swift のソースには、次の機能が含まれています：

- `ToriiClient` の HTTP ヘルパー：アカウント、資産、エイリアス、エクスプローラーのページ、RWA、コントラクト、マルチシグ、ガバナンス、サブスクリプション、データ可用性、秘匿資産、ノードとランタイムのステータス、健全性、メトリクス、SSE ストリーム
- `IrohaSDK` のトランザクションビルダーと送信／ポーリング用ヘルパー：移転、ミント、バーン、ZK 資産の登録、メタデータ、識別子クレーム、マルチシグの登録、コントラクトのデプロイ、ガバナンス投票
- `PendingTransactionQueue` と `FilePendingTransactionQueue` による、保留中のトランザクションのキュー
- `AccountAddress` と `AccountId` による、アカウントアドレスと I105 のヘルパー
- Ed25519、secp256k1、ML-DSA、BLS、GOST、SM2 の署名インターフェース（必要な場合はネイティブブリッジを利用）
- マーケットプレイスエスクローと資産ロックのキャンセルに使う、ネイティブエスクロー命令ペイロードのビルダー
- Connect の WebSocket、フレーム、暗号、セッション、キュー、リプレイ、診断のヘルパー
- Kagemusha ウォレット V1 のメッセージ、登録、iPhone の鍵ストレージ、およびそれらを伝送する QR、Nearby、NFC トランスポート
- Kaigi 通話の命令とプライベート通話の証明。[Kaigi の認可](/ja/guide/tutorials/kaigi.md)を参照してください。
- SoraFS、データ可用性、証明の添付のヘルパー

## API の例 {#api-examples}

公開実装については `IrohaSwift/Sources/IrohaSwift` を、同じソースリビジョンでテスト済みの使用例については `IrohaSwift/Tests/IrohaSwiftTests` を使用してください。

## ソースの参照先 {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
