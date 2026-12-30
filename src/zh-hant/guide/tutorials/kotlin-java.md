---
translation_locale: zh-hant
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin,Android 和Java {#kotlin-android-and-java}

Kotlin SDK 是 JVM 和 Android 應用程式的預設客戶端堆.它在 Iroha 儲存庫中存在於 `kotlin/` 下,並按平臺分開,因此便攜程式碼不會獲得 Android 依賴性.

## 模組 {#modules}

|藝術品|型別|使用|
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm`|JAR|純 Kotlin/JVM Norito,資料模型,加密貨幣,交易, Torii 和協議程式碼 |
|`org.hyperledger.iroha.sdk:client-android`|AAR|Android 關鍵儲存,裝置遠端測量和 JNI 支援的客戶端整合|
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android`|AAR|Android 基於`client-android`的離線錢包運輸和整合|

這些構件還沒有在Maven Central上釋出. 從注入的 Iroha 來源修改中構建並本地釋出:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

然後只選擇應用程式所需的成品：

```kotlin
repositories {
    mavenLocal()
}

dependencies {
    implementation("org.hyperledger.iroha.sdk:core-jvm:0.1.0")
    // Android client features:
    // implementation("org.hyperledger.iroha.sdk:client-android:0.1.0")
    // Android offline-wallet features:
    // implementation("org.hyperledger.iroha.sdk:kagemusha-wallet-android:0.1.0")
}
```

`core-jvm`不包含 Android 的依賴性.在 `client-android`中儲存 Android 客戶端和金鑰儲存程式碼,並且僅使用`kagemusha-wallet-android`用於 Android 的離線錢包和 JNI 流.

## Kotlin 和Java相容性 {#kotlin-and-java-compatibility}

公開 API 以 Kotlin 為優先，是面向 Java 呼叫方的標準實作；`core-jvm` 中的 Java 原始碼使用端測試會直接驗證它。`java/` 目錄樹中保存的是重複的實作，這些實作正逐步併入 Kotlin 模組並淘汰。新的 Android 整合應從上述 Kotlin 構件開始。

所有的 Kotlin 模組執行 JDK 8 API 編譯時與 `-Xjdk-release=8`, 儘管構建工具鏈本身使用 JDK 21. 不要使用 JDK 9+ APIs 在 SDK 這個程式碼.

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
        String filter = "{\"op\":\"eq\",\"args\":[\"block_status\",\"Applied\"]}";
        ToriiEventStreamOptions options = ToriiEventStreamOptions.builder()
            .putQueryParameter("filter", filter).build();
        return client.openSseStream("/v1/events/sse", options, new ToriiEventStreamListener() {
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

如需接收完整區塊，請透過 `setWebSocketConnector` 設定已通過身分驗證的連接器，並確認帳戶具有 `CanReadAllLedgerData` 權限。提供採用標準 Norito 編碼且未壓縮的 `BlockSubscriptionRequest`，起始高度必須是正數。逐一複製分段，直到 `last` 為真，再用自己的編解碼器解碼 `BlockMessage`。使用完畢後關閉工作階段。

```java
import java.nio.ByteBuffer;
import java.util.function.BiConsumer;
import java.util.function.Consumer;
import org.hyperledger.iroha.sdk.client.websocket.*;

final class Blocks {
    static ToriiWebSocketSession open(ToriiWebSocketClient client, byte[] request,
            BiConsumer<ByteBuffer, Boolean> onChunk, Consumer<Throwable> onFailure) {
        return client.connect("/v1/blocks/stream", null, new ToriiWebSocketListener() {
            @Override public void onOpen(ToriiWebSocketSession session) {
                session.sendBinary(ByteBuffer.wrap(request), true).whenComplete((unused, error) -> {
                    if (error != null) {
                        session.close();
                        onFailure.accept(error);
                    }
                });
            }

            @Override public void onBinary(ToriiWebSocketSession session, ByteBuffer data, boolean last) {
                onChunk.accept(data, last);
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

## 建立和測試 {#build-and-test}

依照 Kotlin SDK README 中的說明，在 `IROHA_NATIVE_LIBRARY_PATH` 中指定同源建置的 `connect_norito_bridge` 程式庫，在 `IROHA_KOTLIN_FIXTURE_GEN_BIN` 中指定 `kotlin-fixture-gen`，然後執行 JVM 測試；若缺少它們，依賴原生程式庫的測試會失敗：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

建造 Android 的構件:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## 目前覆蓋範圍 {#current-coverage}

在 Kotlin SDK 中包括:

- Norito 編碼和解碼
- 規範帳戶和資產地址處理
- 交易構建,簽署和離線封裝
- Torii HTTP,WebSocket 和 SSE 的客戶
- 多簽名,訂閱, SoraFS, SORA Nexus 和連線型號
- Android 鍵儲存和裝置遠端測量整合
- Android 離線運輸 QR,附近運輸和 NFC

檢視[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)對模組特定的 APIs 和精確的構建命令.
