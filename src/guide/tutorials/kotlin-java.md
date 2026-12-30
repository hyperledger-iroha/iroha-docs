# Kotlin, Android, and Java

[Run the transfer](/guide/tutorials/index.md#run-the-transfer)

The Kotlin SDK is the default client stack for JVM and Android applications. It lives under `kotlin/` in the Iroha repository and is split by platform so portable code does not acquire Android dependencies.

Use it to read ledger state, build and sign transactions, wait for finality, and stream events from a server or an Android app.

## Modules

| Artifact | Type | Use |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Pure Kotlin/JVM Norito, data model, crypto, transaction, Torii, and protocol code |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android keystore, device telemetry, and JNI-backed client integrations |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android key storage and backup rules for the Kagemusha offline wallet |

The artifacts are not yet published to Maven Central. Build and publish them locally from the pinned Iroha source revision. The build needs JDK 21. For a JVM application, publish only the portable module:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

The Android modules also need the Android SDK and the native libraries from [Build and Test](#build-and-test). With those in place, publish all modules:

```bash
./gradlew publishToMavenLocal
```

Then select only the artifact your application needs:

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

`core-jvm` contains no Android dependencies. Keep Android client and keystore code in `client-android`, and use `kagemusha-wallet-android` only in an app that holds a Kagemusha wallet.

`client-android` needs Android API level 24 or later. `kagemusha-wallet-android` needs API level 26 or later.

### Native Library

Creating an account ID from a public key, ML-DSA signing, and confidential proofs call the native `connect_norito_bridge` library. The Android artifact contains it. On a JVM, build it with the pinned Rust toolchain from the root of the repository, and pass its directory as an absolute path:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Without the library, these calls fail with `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## Quickstart

The examples read the environment variables from [Prepare a Local Network](/guide/tutorials/index.md#prepare-a-local-network). They load an Ed25519 key with the standard Java API, which needs Java 15 or later.

### Connect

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

`chainDiscriminant` is the address prefix of the network: 753 by default and 369 on Taira. `HttpClientTransport` implements `AutoCloseable`; close it when the application stops.

On Android, let `IrohaKeyManager` create and hold the key instead. `signerForAlias` returns a `Signer` for a key in the Android Keystore.

### Read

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

`page` reads one page. `iterate` follows the cursor, and `close()` cancels the request in flight. Quantities are exact `BigDecimal` values. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)`, and the other collections work the same way.

### Submit and Confirm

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

`submitTransaction` completes when Torii accepts the transaction. `waitForTransactionStatus` completes when it is `Applied`.

The fee limit is part of the signed transaction. This example sets a maximum by hand. To sign the exact fee instead, call `HttpClientTransport.quoteFees` with the payload in its JSON form, and put the returned `intent` into the payload before you sign. The SDK does not convert a `TransactionPayload` to that JSON form for you.

The public instruction classes such as `SetKeyValueInstruction` describe an instruction, but a transaction needs wire-encoded instructions. Use an encoder, such as `TransferWirePayloadEncoder`, for the instruction you want to send.

### Stream Events

::: warning
Call `stream.close()` to stop. The stream is live only and does not replay past events. Open it before you submit, and read the transaction status after a reconnect.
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

### Handle Errors

A failed future throws a `CompletionException`. Its `cause` tells you what happened:

| Exception | Meaning |
| --- | --- |
| `ToriiApiException` | Torii rejected the request. Read `status`, `code`, `message`, and `rejectCode`. |
| `ListQueryException` | The query is invalid. The SDK did not send it. |
| `TransactionStatusException` | The transaction ended as `Rejected` or `Expired`. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | The outcome is unknown. Check `hashHex`; do not send a new transaction. |

## Kotlin and Java Compatibility

The public API is Kotlin-first and provides Java interop where JVM callers need it. Java applications use the same artifacts: for example, `Filter.field("asset").eq(id)` and `ListQuery.builder().filter(filter).limit(10).build()`. New Android integrations should start with the Kotlin artifacts above.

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

For complete blocks, use `setWebSocketConnector` with an authenticated connector and the `CanReadAllLedgerData` permission. Supply a canonical uncompressed Norito `BlockSubscriptionRequest` with a positive starting height. Each binary message is one complete `BlockMessage`; decode it with your own codec. Close the session when finished.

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

Run the JVM tests with the same-source `connect_norito_bridge` library in `IROHA_NATIVE_LIBRARY_PATH` and `kotlin-fixture-gen` in `IROHA_KOTLIN_FIXTURE_GEN_BIN`, as described in the Kotlin SDK README; without them the native-dependent tests fail:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

The Android build compiles the native library for `arm64-v8a`, `armeabi-v7a`, and `x86_64`. Install the Rust targets, `cargo-ndk`, and Android NDK 30.0.16248370, then set these variables:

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

The last two values select who signs the Kagemusha wallet files that the app accepts: an authority name, and its public Ed25519 key as 64 lowercase hexadecimal digits. Every Android native build requires both, even for an app without a wallet. For your own application, use the name `application-release-v1`.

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
- offline QR, Nearby, and NFC transports, with Android adapters for Nearby and NFC
- Kagemusha wallet messages and enrollment records
- Kaigi call instructions; see [Kaigi authorization](/guide/tutorials/kaigi.md)

See the [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) for module-specific APIs and exact build commands.
