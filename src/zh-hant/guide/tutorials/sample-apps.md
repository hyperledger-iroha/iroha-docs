---
translation_locale: zh-hant
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 範例程式與實作範例 {#samples-and-recipes}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

Iroha 原始碼儲存庫包含與節點採用相同修訂版的 SDK 範例與測試套件。

## Rust 範例 {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) 包含兩個程式。`tutorial.rs` 會註冊一個帳戶與一個資產定義，然後鑄造並銷毀該資產。`nexus_app_transfer.rs` 示範應用程式如何要求錢包簽署移轉；它使用模擬的錢包與節點。

## JavaScript 實作範例 {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) 包含確定性交易批次處理、SORA Nexus 應用程式轉帳、NFT 和帳戶反覆運算、ISO 橋接流程，以及 Torii 串流的針對性範例。每個範例都會說明它是離線執行，還是需要即時 Torii 端點。

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) 是一個靜態網頁。它會在瀏覽器中建立工作階段金鑰，並準備一筆交易，由贊助者使用 JavaScript SDK 簽署並送出。

## Swift 與 iOS {#swift-and-ios}

使用 `IrohaSwift/Tests/IrohaSwiftTests` 取得已依目前 Swift SDK 驗證的範例。套件與橋接設定請參閱 [Swift 與 iOS](/zh-hant/guide/tutorials/swift.md)。

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) 包含範例應用程式：`ConnectMinimalApp` 會準備錢包連線，而 `NoritoDemo` 與 `NoritoDemoXcode` 是 SwiftUI 應用程式。

## Android {#android}

新的 Android 開發工作，請使用 [Kotlin、Android 與 Java](/zh-hant/guide/tutorials/kotlin-java.md) 中所述以 Kotlin 為優先的 `core-jvm`、`client-android` 與 `kagemusha-wallet-android` 模組。Kotlin SDK 是 Android 使用者的標準起點。

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) 包含兩個使用 Kotlin SDK 的應用程式：一個維運主控台，以及一個可使用離線簽署交易的零售錢包。

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) 包含兩個主控台程式。一個會從節點讀取資料，並簽署已取得報價的移轉。另一個會贖回機密票據。設定方式請參閱 [C# 與 .NET](/zh-hant/guide/tutorials/csharp.md)。

## Kotodama 合約 {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) 是一個完整的 [Musubi](/zh-hant/guide/tutorials/musubi.md) 套件：一個計算獎勵點數的合約，以及四項測試。旁邊的 `hello`、`map`、`nft` 與 `transfer` 目錄各包含一個簡短的合約及其編譯後的位元組碼。
