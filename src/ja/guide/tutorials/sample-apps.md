---
translation_locale: ja
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# サンプルとレシピ {#samples-and-recipes}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

Iroha のソースリポジトリには、ノードと同じリビジョンに追随する SDK のレシピとテストスイートがあります。

## Rust の例 {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) には 2 つのプログラムがあります。`tutorial.rs` は、アカウントと資産定義を登録し、その資産をミントしてバーンします。`nexus_app_transfer.rs` は、アプリケーションがウォレットに移転への署名を求める方法を示します。ウォレットとノードはシミュレーションされたものを使用します。

## JavaScript のレシピ {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) 決定論的なトランザクションバッチ処理のための具体的な例を含んでいます、 SORA Nexus アプリの転送 NFT およびアカウントの反復、 ISO 橋が流れ、そして Torii ストリーミング。各レシピは、オフラインで実行できるか、ライブが必要かを記録します Torii API エンドポイント。

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) は静的な Web ページです。ブラウザーでセッション鍵を作成し、スポンサーが JavaScript SDK で署名して送信するトランザクションを準備します。

## Swift と iOS {#swift-and-ios}

現在の Swift SDK で検証済みの例については、`IrohaSwift/Tests/IrohaSwiftTests` を使用してください。パッケージとブリッジの設定については、[Swift と iOS](/ja/guide/tutorials/swift.md)を参照してください。

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) にはサンプルアプリケーションがあります。`ConnectMinimalApp` はウォレット接続を準備するもので、`NoritoDemo` と `NoritoDemoXcode` は SwiftUI アプリケーションです。

## Android {#android}

新しい Android 開発では、[Kotlin、Android、Java](/ja/guide/tutorials/kotlin-java.md) で説明している、Kotlin を優先した `core-jvm`、`client-android`、`kagemusha-wallet-android` の各モジュールを使用してください。Kotlin SDK は、Android 開発者にとっての正規の出発点です。

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) には、Kotlin SDK を使用する 2 つのアプリケーションがあります。運用者用コンソールと、オフラインの署名済みトランザクションを扱う小売用ウォレットです。

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) には 2 つのコンソールプログラムがあります。1 つは、ノードから読み取りを行い、手数料を見積もった移転に署名します。もう 1 つは、秘匿ノートを償還します。セットアップについては [C# と .NET](/ja/guide/tutorials/csharp.md) を参照してください。

## Kotodama コントラクト {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) は完全な [Musubi](/ja/guide/tutorials/musubi.md) パッケージで、報酬ポイントを計算するコントラクトと 4 つのテストが含まれています。隣にある `hello`、`map`、`nft`、`transfer` の各ディレクトリには、短いコントラクトが 1 つずつと、そのコンパイル済みバイトコードが入っています。
