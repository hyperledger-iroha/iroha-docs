---
translation_locale: zh-hant
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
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

## 在 Java 中轉帳和接收區塊串流 {#transfers-and-block-streams-in-java}

在 Java 中直接使用 `core-jvm`。`Ledger.transfer` 會準備一筆數量為 `1.25` 的轉帳。傳入來源資產 ID 和收款人的 `I105` 位址，將回傳值放入交易，然後簽署並提交。

`Ledger.watch` 以 JSON 格式即時傳遞 `Applied` 事件。請使用配備 `StreamingTransportExecutor` 的用戶端，使用完畢後關閉事件串流。

```java
import java.util.Collections;
import java.util.function.Consumer;
import org.hyperledger.iroha.sdk.client.stream.*;
import org.hyperledger.iroha.sdk.core.model.Executable;
import org.hyperledger.iroha.sdk.core.model.InstructionBox;
import org.hyperledger.iroha.sdk.core.model.instructions.TransferWirePayloadEncoder;

final class Ledger {
    static Executable transfer(String sourceAssetId, String recipientI105) {
        InstructionBox transfer = TransferWirePayloadEncoder.encodeAssetTransfer(
            sourceAssetId, "1.25", recipientI105);
        return Executable.instructions(Collections.singletonList(transfer));
    }

    static ToriiEventStream watch(ToriiEventStreamClient client,
                                  Consumer<String> onBlock, Consumer<Throwable> onFailure) {
        return client.openEventStream(EventFields.BLOCK_STATUS.eq("Applied"), new ToriiEventStreamListener() {
            @Override public void onEvent(ServerSentEvent frame) {
                ToriiStreamException error = frame.terminalStreamError();
                if (error != null) throw error;
                onBlock.accept(frame.data);
            }

            @Override public void onError(Throwable error) {
                onFailure.accept(error);
            }
        });
    }
}
```

如需接收完整區塊，請透過 `setWebSocketConnector` 設定已通過身分驗證的連接器，並確認帳戶具有 `CanReadAllLedgerData` 權限。提供採用標準 Norito 編碼且未壓縮的 `BlockSubscriptionRequest`，起始高度必須是正數。每則二進位訊息都是一個完整的 `BlockMessage`；請用自己的編解碼器解碼。使用完畢後關閉工作階段。

```java
import java.nio.ByteBuffer;
import java.util.Collections;
import java.util.function.Consumer;
import org.hyperledger.iroha.sdk.client.websocket.*;

final class Blocks {
    static ToriiWebSocketSession open(ToriiWebSocketClient client, byte[] request,
            Consumer<ByteBuffer> onBlock, Consumer<Throwable> onFailure) {
        ToriiWebSocketOptions options = new ToriiWebSocketOptions(
            Collections.emptyMap(), Collections.emptyMap(),
            Collections.singletonList("iroha-norito-v1"), null);
        return client.connect("/v1/blocks/stream", options, new ToriiWebSocketListener() {
            @Override public void onOpen(ToriiWebSocketSession session) {
                session.sendBinary(ByteBuffer.wrap(request)).whenComplete((unused, error) -> {
                    if (error != null) {
                        session.close();
                        onFailure.accept(error);
                    }
                });
            }

            @Override public void onBinary(ToriiWebSocketSession session, ByteBuffer data) {
                onBlock.accept(data);
            }

            @Override public void onClose(ToriiWebSocketSession session, int statusCode, String reason) {
                if (statusCode != ToriiWebSocketSession.NORMAL_CLOSURE) {
                    onFailure.accept(new IllegalStateException(statusCode + " " + reason));
                }
            }

            @Override public void onError(ToriiWebSocketSession session, Throwable error) {
                onFailure.accept(error);
            }
        });
    }
}
```

在 Android（API 26 以上版本）中，宣告 `android.permission.INTERNET` 權限並實作三個抽象方法。世代計數器可防止上一次工作階段的回呼更新目前的畫面。

```java
import android.app.Activity;
import org.hyperledger.iroha.sdk.client.stream.ToriiEventStream;
import org.hyperledger.iroha.sdk.client.stream.ToriiEventStreamClient;

abstract class BlockActivity extends Activity {
    private ToriiEventStream stream;
    private int generation;

    protected abstract ToriiEventStreamClient client();
    protected abstract void showBlock(String json);
    protected abstract void showError(Throwable error);

    @Override protected void onStart() {
        super.onStart();
        int active = ++generation;
        stream = Ledger.watch(client(),
            json -> runOnUiThread(() -> { if (generation == active) showBlock(json); }),
            error -> runOnUiThread(() -> { if (generation == active) showError(error); }));
    }

    @Override protected void onStop() {
        ++generation;
        if (stream != null) stream.close();
        stream = null;
        super.onStop();
    }
}
```

## 建置與測試 {#build-and-test}

依照 Kotlin SDK README 中的說明，在 `IROHA_NATIVE_LIBRARY_PATH` 中指定同源建置的 `connect_norito_bridge` 程式庫，在 `IROHA_KOTLIN_FIXTURE_GEN_BIN` 中指定 `kotlin-fixture-gen`，然後執行 JVM 測試；若缺少它們，依賴原生程式庫的測試會失敗：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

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
- 多簽名,訂閱, SoraFS, SORA Nexus 和連線型號
- Android 金鑰儲存區與裝置遙測整合
- 離線 QR、Nearby 與 NFC 傳輸，並為 Nearby 與 NFC 提供 Android 轉接器
- Kagemusha 錢包訊息與加入資格記錄
- Kaigi 通話指令；請參閱 [Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)

各模組專屬的 API 與確切的建置命令，請參閱 [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md)。
