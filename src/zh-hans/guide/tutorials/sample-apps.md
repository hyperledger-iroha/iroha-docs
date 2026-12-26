---
translation_locale: zh-hans
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 示例程序与实战示例 {#samples-and-recipes}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

Iroha 源代码仓库包含 SDK 实战示例和测试套件，它们与节点使用同一修订版本。

## Rust 示例 {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) 包含两个程序。`tutorial.rs` 注册一个账户和一个资产定义，然后铸造并销毁该资产。`nexus_app_transfer.rs` 展示应用程序如何请求钱包对转移签名；它使用模拟的钱包和节点。

## JavaScript 示例 {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) 包含针对特定主题的示例，涵盖确定性交易批处理、Nexus 应用转移、NFT 和账户迭代、ISO 桥接流程以及 Torii 流式传输。每个示例都说明它是离线运行，还是需要在线的 Torii 端点。

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) 是一个静态网页。它在浏览器中创建会话密钥，并准备一笔交易，由赞助方使用 JavaScript SDK 签名并提交。

## Swift 与 iOS {#swift-and-ios}

经当前 Swift SDK 验证的示例参见 `IrohaSwift/Tests/IrohaSwiftTests`。软件包和桥接库的设置参见 [Swift 与 iOS](/zh-hans/guide/tutorials/swift.md)。

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) 包含示例应用程序：`ConnectMinimalApp` 准备钱包连接，`NoritoDemo` 和 `NoritoDemoXcode` 是 SwiftUI 应用程序。

## Android {#android}

对于新的 Android 工作，使用 [Kotlin、Android 与 Java](/zh-hans/guide/tutorials/kotlin-java.md) 中介绍的以 Kotlin 为主的 `core-jvm`、`client-android` 和 `kagemusha-wallet-android` 模块。Kotlin SDK 是 Android 使用者的规范起点。

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) 包含两个使用 Kotlin SDK 的应用程序：一个运维控制台，以及一个处理离线签名交易的零售钱包。

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) 包含两个控制台程序。一个从节点读取数据，并对已获取报价的转移签名。另一个赎回机密票据。设置方法参见 [C# 与 .NET](/zh-hans/guide/tutorials/csharp.md)。

## Kotodama 合约 {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) 是一个完整的 [Musubi](/zh-hans/guide/tutorials/musubi.md) 软件包：一个计算奖励积分的合约，附带四个测试。与其相邻的 `hello`、`map`、`nft` 和 `transfer` 目录各包含一个简短的合约及其已编译的字节码。
