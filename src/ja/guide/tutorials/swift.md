---
translation_locale: ja
translation_source: /guide/tutorials/swift.md
translation_source_hash: a2aac90377f040f9b5ff25d7cd65e8206af9a2660500de23b57c585f56500f38
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Swift と iOS {#swift-and-ios}

上流ワークスペースから出荷された Swift SDK は、`IrohaSwift/`の下にある`IrohaSwift` Swift パッケージです。そのパッケージの技術マニフェストは、`IrohaSwift`、`IrohaSwiftMobileTransports`、`IrohaSwiftTransferUI`の3つのライブラリ製品を定義しており、Swift ツール5.9でiOS 15+およびmacOS 12+をターゲットにしています。

このパッケージはネイティブの `NoritoBridge` バイナリターゲットに依存しています。パッケージ解決はビルド前に `../dist/NoritoBridge.xcframework` を検証し、ネイティブシンボルがロードされていない場合、トランザクションや Connect の暗号パスは bridge-unavailable エラーを投げます。

## Swift パッケージマネージャー {#swift-package-manager}

チェックアウトされたワークスペースで開発する場合、SwiftPM をローカルの `IrohaSwift/` パッケージディレクトリに向けます。`Package.swift` が使用するパッケージの識別子は `IrohaSwift` です:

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

アプリに合わせてパスを調整してください。`examples/ios/ConnectMinimalApp/Package.swift` は、相対パス `../../../IrohaSwift` で同じ依存関係を示しています。

パッケージを解決する前に、現在のネイティブブリッジをビルドしてください。ローカル開発とテストでは、ワークスペースのルートから次を実行します：

```bash
cd /path/to/iroha
python3.12 scripts/test_swift_local.py
```

リリースビルドでは、`make bridge-xcframework` で `dist/NoritoBridge.xcframework` を生成します。これには `SOURCE_DATE_EPOCH`、`NORITO_BRIDGE_OUT_DIR`、`NORITO_BRIDGE_BUILD_DIR`、`NORITO_BRIDGE_ARCHIVE_OUTPUT`、`MOBILE_SDK_CARGO_LOCKFILE` が必要です。`IrohaSwift/Package.swift` はブリッジを `../dist/NoritoBridge.xcframework` として参照します。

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

`IrohaSwift/VERSION` はパッケージとアーカイブのバージョンを設定します。最初の署名付き公開リリースはまだ昇格されていません。[NoritoBridge のコンシューマー向けインストール](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/norito_bridge_release.md#consumer-installation)を参照してください。

## クイックスタート {#quickstart}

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

## 試す Taira 読み取り専用 {#try-taira-read-only}

まず単純な HTTP リクエストで、端末やシミュレーターから公開 Taira のエンドポイントに到達できることを確認します。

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

UI と再試行動作を構築している間、`https://taira.sora.org/v1/assets/definitions?limit=5` に対しても同じ `URLSession` チェックを使用してください。Taira 上でアカウントに資金が入金され、安全なストレージから暗号署名者のマテリアルがアプリに読み込まれた後にのみ、`IrohaSDK` 送信ヘルパーに切り替えてください。

トランザクションを構築して送信するには、`IrohaSDK` ヘルパーを使用します。これらはネイティブブリッジ対応のトランザクションエンコーダーを呼び出します。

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

`TransferRequest`、`MintRequest`、および `BurnRequest` は、署名前に標準的なアカウントIDおよび標準的な接頭辞なしのBase58資産定義IDを検証します。

## ネイティブエスクロー {#native-escrow}

Swift は、`NativeEscrowInstructionBuilders` または同等の `IrohaSDK.build*Escrow*` ヘルパーを通じて、Norito JSON ペイロードとしてマーケットプレイスエスクローの指示を構築します。例と紛争解決者の権限トークンについては [ネイティブ資産エスクロー](/ja/blockchain/escrow.md#swift-and-ios) を参照してください。

## 署名 {#signing}

`Keypair` は Ed25519 の便利な API です。他のアルゴリズムの場合は、`defaultSigningAlgorithm` を使って `IrohaSDK` を構築し、`generateSigningKey()` または `signingKey(fromSeed:)` を使用してください:

```swift
let pqSdk = IrohaSDK(
    baseURL: torii.baseURL,
    defaultSigningAlgorithm: .mlDsa
)
let signingKey = try pqSdk.generateSigningKey()
```

`SigningAlgorithm` 列挙型には現在、Ed25519、secp256k1、BLS の標準および小型バリアント、ML-DSA、GOST R 34.10-2012 パラメータセット、および SM2 が含まれています。Ed25519 の簡易パス以外では、ネイティブブリッジのサポートが必要です。

## 接続 {#connect}

Connectクライアントは Swift ソースで実装されており、暗号化およびフレームコーデックは`NoritoBridge`によってサポートされています。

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

`ConnectSession` は、開閉操作、暗号化データコンテナの読み取り、方向キー、フロー制御、イベントストリーム、残高ストリーム、および診断ジャーナルを処理します。

## 現在のカバレッジ {#current-coverage}

現在、Swift ソースには以下が含まれています:

- `ToriiClient` HTTP アカウント、資産、エイリアス、エクスプローラページ、RWA、コントラクト、マルチシグ、ガバナンス、サブスクリプション、データ可用性、機密資産、ノード/ランタイムのステータス、ヘルス、メトリクス、そして SSE ストリーム用のヘルパー
- `IrohaSDK` の、転送、発行、焼却、ZK 資産登録、メタデータ、識別子クレーム、マルチシグ登録、コントラクトのデプロイ、ガバナンス投票のためのトランザクションビルダーおよび送信／ポーリングヘルパー
- `PendingTransactionQueue`および`FilePendingTransactionQueue`を通じた保留中のトランザクションキューのサポート
- account-address と I105 ヘルパーを `AccountAddress` と `AccountId` を通して
- Ed25519、secp256k1、ML-DSA、BLS、GOST、および SM2 の署名面で、必要に応じてネイティブブリッジサポート付き
- マーケットプレイスおよび匿名エスクロー用のネイティブエスクロー指示ペイロードビルダー
- WebSocket、フレーム、暗号、セッション、キュー、リプレイ、および診断ヘルパーを接続する
- KAGEMUSHA V1 のワイヤー形式を扱うヘルパーと、ネイティブウォレットの Advance プロバイダー、登録、復旧、受け入れ済み交換呼び出しに対応する iPhone プラットフォームアダプター
- SoraFS、データ利用可能性、および証明添付ヘルパー

## API 例 {#api-examples}

同じソース改訂からの公開実装には`IrohaSwift/Sources/IrohaSwift`を使用し、テスト済みの使用例には`IrohaSwift/Tests/IrohaSwiftTests`を使用してください。

## 参考文献 {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
