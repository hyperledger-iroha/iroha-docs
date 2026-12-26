---
translation_locale: zh-hant
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: e7e51d6292ef6dc7d5f99d08c0a55235c62b2de3f3b726fa08792a36486e4c7a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Kotlin、Android 與 Java {#kotlin-android-and-java}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK 是 JVM 與 Android 應用程式的預設用戶端堆疊。它位於 Iroha 儲存庫的 `kotlin/` 之下，並依平台拆分，讓可攜式程式碼不會引入 Android 相依套件。

您可以用它在伺服器或 Android 應用程式中讀取帳本狀態、建構與簽署交易、等待最終性，以及串流事件。

## 模組 {#modules}

| 構件 | 類型 | 用途 |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | 純 Kotlin/JVM 的 Norito、資料模型、密碼學、交易、Torii 與協定程式碼 |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android 金鑰儲存區、裝置遙測與以 JNI 支援的用戶端整合 |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | 適用於 Kagemusha 離線錢包的 Android 金鑰儲存與備份規則 |

這些構件尚未發布至 Maven Central。請從固定的 Iroha 原始碼修訂版在本機建置並發布。建置需要 JDK 21。若為 JVM 應用程式，只需發布可攜式模組：

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android 模組還需要 Android SDK，以及[建置與測試](#build-and-test)中的原生程式庫。備妥這些項目後，發布所有模組：

```bash
./gradlew publishToMavenLocal
```

然後只選取應用程式所需的構件：

```kotlin
repositories {
    mavenLocal()
    mavenCentral()
}

dependencies {
    implementation("org.hyperledger.iroha.sdk:core-jvm:0.1.0")
    // Android client features:
    // implementation("org.hyperledger.iroha.sdk:client-android:0.1.0")
    // Android Kagemusha wallet key storage:
    // implementation("org.hyperledger.iroha.sdk:kagemusha-wallet-android:0.1.0")
}
```

`core-jvm` 不包含任何 Android 相依性。將 Android 用戶端與金鑰儲存區的程式碼放在 `client-android` 中，並且只在持有 Kagemusha 錢包的應用程式中使用 `kagemusha-wallet-android`。

`client-android` 需要 Android API 層級 24 或更新版本。`kagemusha-wallet-android` 需要 API 層級 26 或更新版本。

### 原生程式庫 {#native-library}

從公鑰建立帳戶 ID、ML-DSA 簽署與機密證明，都會呼叫原生的 `connect_norito_bridge` 程式庫。Android 構件已包含該程式庫。在 JVM 上，請在儲存庫根目錄中以固定版本的 Rust 工具鏈建置，並以絕對路徑傳入其目錄：

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

如果沒有該程式庫，這些呼叫會失敗並顯示 `ERR_NATIVE_BRIDGE_UNAVAILABLE`。

## 快速入門 {#quickstart}

這些範例會讀取[準備本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)中的環境變數。它們使用標準 Java API 載入 Ed25519 金鑰，這需要 Java 15 或更新版本。

### 連線 {#connect}

```kotlin
import java.net.URI
import java.security.KeyFactory
import java.security.spec.PKCS8EncodedKeySpec
import java.security.spec.X509EncodedKeySpec
import org.hyperledger.iroha.sdk.address.AccountAddress
import org.hyperledger.iroha.sdk.client.ClientConfig
import org.hyperledger.iroha.sdk.client.HttpClientTransport
import org.hyperledger.iroha.sdk.client.LocalSigningContext
import org.hyperledger.iroha.sdk.core.model.NetworkId
import org.hyperledger.iroha.sdk.crypto.Ed25519Signer

fun env(name: String): String = System.getenv(name) ?: error("Set $name")

fun hex(text: String): ByteArray =
    text.chunked(2).map { it.toInt(16).toByte() }.toByteArray()

// The prefixes wrap the raw keys in the PKCS#8 and X.509 formats that Java reads.
val keys = KeyFactory.getInstance("Ed25519")
val privateKey = keys.generatePrivate(
    PKCS8EncodedKeySpec(
        hex("302e020100300506032b657004220420") + hex(env("IROHA_PRIVATE_KEY_HEX")),
    ),
)
val publicKey = keys.generatePublic(
    X509EncodedKeySpec(hex("302a300506032b6570032100") + hex(env("IROHA_PUBLIC_KEY_HEX"))),
)

val signer = Ed25519Signer(privateKey, publicKey)
val networkId = NetworkId.parse(env("IROHA_NETWORK_ID"))
val chainDiscriminant = 753
val accountId = AccountAddress
    .fromAccount(signer.publicKey(), "ed25519")
    .toI105(chainDiscriminant)

val client = HttpClientTransport.createDefault(
    ClientConfig.builder()
        .setBaseUri(URI(env("IROHA_TORII_URL")))
        .setLocalSigningContext(LocalSigningContext(networkId))
        .setAllowLocalDevelopmentHttp(true) // Only for http:// on a local network.
        .build(),
)
```

`chainDiscriminant` 是網路的位址前綴：預設為 753，在 Taira 上為 369。`HttpClientTransport` 實作了 `AutoCloseable`；應用程式停止時應將其關閉。

在 Android 上，改由 `IrohaKeyManager` 建立並持有金鑰。`signerForAlias` 會針對 Android Keystore 中的金鑰回傳 `Signer`。

### 讀取 {#read}

```kotlin
import org.hyperledger.iroha.sdk.query.field
import org.hyperledger.iroha.sdk.query.listQuery

client.accountAssets(accountId).iterate().use { balances ->
    for (balance in balances) println("${balance.asset} ${balance.quantity}")
}

val page = client.accountAssets(accountId).page(
    listQuery {
        filter(field("asset") eq env("IROHA_ASSET_DEFINITION"))
        limit(10)
    },
).join()
println(page.items.firstOrNull()?.quantity)
```

`page` 會讀取一頁。`iterate` 會依循游標繼續讀取，而 `close()` 會取消進行中的請求。數量是精確的 `BigDecimal` 值。`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`accountTransactions(id)` 與其他集合的運作方式相同。

### 送出與確認 {#submit-and-confirm}

```kotlin
import org.hyperledger.iroha.sdk.client.PipelineStatusOptions
import org.hyperledger.iroha.sdk.core.model.Executable
import org.hyperledger.iroha.sdk.core.model.FeeChargeKind
import org.hyperledger.iroha.sdk.core.model.FeeChargeLimit
import org.hyperledger.iroha.sdk.core.model.FeePaymentIntent
import org.hyperledger.iroha.sdk.core.model.TransactionPayload
import org.hyperledger.iroha.sdk.core.model.instructions.TransferWirePayloadEncoder
import org.hyperledger.iroha.sdk.tx.SignedTransactionHasher
import org.hyperledger.iroha.sdk.tx.TransactionBuilder
import org.hyperledger.iroha.sdk.tx.norito.NoritoJavaCodecAdapter

val definition = env("IROHA_ASSET_DEFINITION")
val transfer = TransferWirePayloadEncoder.encodeAssetTransfer(
    "$definition#$accountId",
    "1",
    env("IROHA_RECIPIENT"),
)

val payload = TransactionPayload(
    networkId = networkId,
    authority = accountId,
    executable = Executable.instructions(listOf(transfer)),
    // Pay at most 1 XOR. The network charges only the computed fee.
    feePayment = FeePaymentIntent.authority(
        listOf(FeeChargeLimit(FeeChargeKind.NEXUS, "6TEAJqbb8oEPmLncoNiMRbLEK6tw", "1")),
    ),
)

val signed = TransactionBuilder(NoritoJavaCodecAdapter(chainDiscriminant))
    .encodeAndSign(payload, signer)
val hash = SignedTransactionHasher.hashHex(signed)
println("Submitting $hash")

client.submitTransaction(signed).join()
val status = client.waitForTransactionStatus(
    hash,
    PipelineStatusOptions(intervalMillis = 1_000, timeoutMillis = 60_000),
).join()
println(status)
```

`submitTransaction` 會在 Torii 接受交易時完成。`waitForTransactionStatus` 會在交易成為 `Applied` 時完成。

費用限額是已簽署交易的一部分。此範例手動設定上限。若要改為簽署確切的費用，請以 JSON 形式的酬載呼叫 `HttpClientTransport.quoteFees`，並在簽署之前將回傳的 `intent` 放入酬載。SDK 不會為您將 `TransactionPayload` 轉換為該 JSON 形式。

`SetKeyValueInstruction` 等公開指令類別只描述指令，但交易需要的是以傳輸格式編碼的指令。針對您要傳送的指令，請使用相應的編碼器，例如 `TransferWirePayloadEncoder`。

### 串流事件 {#stream-events}

::: warning
呼叫 `stream.close()` 即可停止。此串流僅提供即時資料，不會重放過去的事件。應在送出之前開啟串流，並在重新連線後讀取交易狀態。
:::

```kotlin
import org.hyperledger.iroha.sdk.client.stream.EventFields
import org.hyperledger.iroha.sdk.client.stream.ToriiEvent
import org.hyperledger.iroha.sdk.client.stream.ToriiEventListener

val stream = client.newEventStreamClient().subscribe(
    (EventFields.TX_HASH eq hash) and EventFields.TX_STATUS.isIn("Approved", "Rejected"),
    object : ToriiEventListener {
        override fun onEvent(event: ToriiEvent) {
            if (event is ToriiEvent.Transaction) {
                println("${event.hash} ${event.status} ${event.rejectionCode}")
            }
        }
    },
)
```

### 處理錯誤 {#handle-errors}

失敗的 future 會擲回 `CompletionException`。其 `cause` 會說明發生了什麼情況：

| 例外狀況 | 意義 |
| --- | --- |
| `ToriiApiException` | Torii 拒絕了請求。讀取 `status`、`code`、`message` 與 `rejectCode`。 |
| `ListQueryException` | 查詢無效。SDK 並未傳送該查詢。 |
| `TransactionStatusException` | 交易以 `Rejected` 或 `Expired` 結束。 |
| `AmbiguousTransactionSubmissionException`、`TransactionTimeoutException` | 結果未知。檢查 `hashHex`；不要傳送新的交易。 |

## Kotlin 與 Java 相容性 {#kotlin-and-java-compatibility}

公開 API 以 Kotlin 為優先，並在 JVM 呼叫者需要時提供 Java 互通性。Java 應用程式使用相同的構件，例如 `Filter.field("asset").eq(id)` 與 `ListQuery.builder().filter(filter).limit(10).build()`。新的 Android 整合應從上述 Kotlin 構件開始。

即使建置工具鏈本身使用 JDK 21，所有 Kotlin 模組仍會在編譯時透過 `-Xjdk-release=8` 強制符合 JDK 8 API 相容性。不要在 SDK 程式碼中使用 JDK 9+ API。

## 建置與測試 {#build-and-test}

執行可攜式 JVM 測試：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

其中部分測試需要 `IROHA_NATIVE_LIBRARY_PATH` 中的原生程式庫。

Android 建置會為 `arm64-v8a`、`armeabi-v7a` 與 `x86_64` 編譯原生程式庫。安裝 Rust 編譯目標、`cargo-ndk` 與 Android NDK 30.0.16248370，然後設定下列變數：

```bash
rustup target add --toolchain 1.99.1 \
  aarch64-linux-android armv7-linux-androideabi x86_64-linux-android
cargo install cargo-ndk --version 4.1.2 --locked

export ANDROID_NDK_HOME=/absolute/path/to/android-ndk/30.0.16248370
export MOBILE_SDK_ANDROID_ARTIFACT_DIR=/absolute/path/outside/the/repository
export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY='<authority>'
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
mkdir -p "$MOBILE_SDK_ANDROID_ARTIFACT_DIR"
```

最後兩個值用來選擇應用程式所接受的 Kagemusha 錢包檔案由誰簽署：一個授權主體名稱，以及以 64 個小寫十六進位數字表示的 Ed25519 公鑰。每次 Android 原生建置都需要這兩個值，即使應用程式沒有錢包也一樣。若為您自己的應用程式，請使用名稱 `application-release-v1`。

建置 Android 構件：

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## 目前涵蓋範圍 {#current-coverage}

Kotlin SDK 包含：

- Norito 編碼與解碼
- 規範的帳戶與資產位址處理
- 交易建構、簽署與離線封套
- Torii HTTP、WebSocket 與 SSE 用戶端
- 多重簽章、訂閱、SoraFS、Nexus 與 Connect 模型
- Android 金鑰儲存區與裝置遙測整合
- 離線 QR、Nearby 與 NFC 傳輸，並為 Nearby 與 NFC 提供 Android 轉接器
- Kagemusha 錢包訊息與加入資格記錄
- Kaigi 通話指令；請參閱 [Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)

各模組專屬的 API 與確切的建置命令，請參閱 [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/kotlin/README.md)。
