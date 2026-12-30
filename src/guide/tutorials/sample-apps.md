# Samples and Recipes

[Run the transfer](/guide/tutorials/index.md#run-the-transfer)

The Iroha source repository contains SDK recipes and test suites that track the same revision as the node.

## Rust Examples

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) contains two programs. `tutorial.rs` registers an account and an asset definition, then mints and burns the asset. `nexus_app_transfer.rs` shows how an application asks a wallet to sign a transfer; it uses a simulated wallet and node.

## JavaScript Recipes

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) contains focused examples for deterministic transaction batching, SORA Nexus app transfers, NFT and account iteration, ISO bridge flows, and Torii streaming. Each recipe documents whether it runs offline or needs a live Torii endpoint.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) is a static web page. It creates a session key in the browser and prepares a transaction that a sponsor signs and submits with the JavaScript SDK.

## Swift and iOS

Use `IrohaSwift/Tests/IrohaSwiftTests` for examples verified against the current Swift SDK. See [Swift and iOS](/guide/tutorials/swift.md) for package and bridge setup.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) contains sample applications: `ConnectMinimalApp` prepares a wallet connection, and `NoritoDemo` and `NoritoDemoXcode` are SwiftUI applications.

## Android

For new Android work, use the Kotlin-first `core-jvm`, `client-android`, and `kagemusha-wallet-android` modules described in [Kotlin, Android, and Java](/guide/tutorials/kotlin-java.md). The Kotlin SDK is the canonical starting point for Android consumers.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) contains two applications that use the Kotlin SDK: an operator console, and a retail wallet that works with offline signed transactions.

## C#

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) contains two console programs. One reads from a node and signs a quoted transfer. The other redeems confidential notes. See [C# and .NET](/guide/tutorials/csharp.md) for the setup.

## Kotodama Contracts

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) is a complete [Musubi](/guide/tutorials/musubi.md) package: a contract that calculates reward points, with four tests. The `hello`, `map`, `nft`, and `transfer` directories next to it each hold one short contract and its compiled bytecode.
