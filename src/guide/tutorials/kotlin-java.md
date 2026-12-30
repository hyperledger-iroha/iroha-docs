# Kotlin, Android, and Java

The Kotlin SDK is the default client stack for JVM and Android applications. It lives under `kotlin/` in the Iroha repository and is split by platform so portable code does not acquire Android dependencies.

## Modules

| Artifact | Type | Use |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Pure Kotlin/JVM Norito, data model, crypto, transaction, Torii, and protocol code |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android keystore, device telemetry, and JNI-backed client integrations |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android offline-wallet transports and integration built on `client-android` |

The artifacts are not yet published to Maven Central. Build and publish them locally from the pinned Iroha source revision:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Then select only the artifact your application needs:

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

`core-jvm` contains no Android dependencies. Keep Android client and keystore code in `client-android`, and use `kagemusha-wallet-android` for Android-only offline-wallet and JNI flows.

## Kotlin and Java Compatibility

The public API is Kotlin-first and is the canonical implementation for Java callers; Java-source consumer tests in `core-jvm` exercise it directly. The `java/` tree holds duplicate implementations that are being retired into the Kotlin modules. New Android integrations should start with the Kotlin artifacts above.

All Kotlin modules enforce JDK 8 API compatibility at compile time with `-Xjdk-release=8`, even though the build toolchain itself uses JDK 21. Do not use JDK 9+ APIs in SDK code.

## Transfers and block streams in Java

Use `core-jvm` directly from Java. `Ledger.transfer` prepares a transfer of `1.25` units. Pass the source asset ID and the recipient’s `I105` address. Include the result in a transaction, then sign and submit it.

`Ledger.watch` delivers live `Applied` events as JSON. Use a client with a `StreamingTransportExecutor` and close the stream when finished.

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

For complete blocks, use `setWebSocketConnector` with an authenticated connector and the `CanReadAllLedgerData` permission. Supply a canonical uncompressed Norito `BlockSubscriptionRequest` with a positive starting height. Copy the fragments until `last` is true, then decode the `BlockMessage` with your own codec. Close the session when finished.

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

On Android (API 26+), declare `android.permission.INTERNET` and implement the three abstract methods. The generation counter prevents callbacks from an earlier session from updating the screen.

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

## Build and Test

Run the JVM tests with the same-source `connect_norito_bridge` library in
`IROHA_NATIVE_LIBRARY_PATH` and `kotlin-fixture-gen` in
`IROHA_KOTLIN_FIXTURE_GEN_BIN`, as described in the Kotlin SDK README; without
them the native-dependent tests fail:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Build the Android artifacts:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Current Coverage

The Kotlin SDK includes:

- Norito encoding and decoding
- canonical account and asset address handling
- transaction building, signing, and offline envelopes
- Torii HTTP, WebSocket, and SSE clients
- multisignature, subscription, SoraFS, SORA Nexus, and Connect models
- Android keystore and device telemetry integrations
- Android offline QR, Nearby, and NFC transports

See the [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) for module-specific APIs and exact build commands.
