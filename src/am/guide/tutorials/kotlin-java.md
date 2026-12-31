---
translation_locale: am
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin፣ Android እና Java {#kotlin-android-and-java}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

የKotlin SDK ለJVM እና ለAndroid መተግበሪያዎች ነባሪው የደንበኛ ሶፍትዌር ስብስብ ነው። በIroha ኮድ ማከማቻ ውስጥ በ`kotlin/` ሥር ይገኛል። በተለያዩ መድረኮች ላይ የሚሠራው ኮድ በAndroid አካላት ላይ ጥገኛ እንዳይሆን በመድረክ ተከፋፍሏል።

ከአገልጋይ ወይም ከAndroid መተግበሪያ ሆነው የመዝገቡን ሁኔታ ለማንበብ፣ ግብይቶችን ለመገንባትና ለመፈረም፣ የመጨረሻ ውሳኔ እስኪያገኙ ለመጠበቅና ክስተቶችን በዥረት ለመቀበል ይጠቀሙበት።

## ሞጁሎች {#modules}

| የግንባታ ውጤት | ዓይነት | ጥቅም |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | በKotlin/JVM ብቻ የተጻፈ የNorito፣ የውሂብ ሞዴል፣ የምስጠራ፣ የግብይት፣ የTorii እና የፕሮቶኮል ኮድ |
| `org.hyperledger.iroha.sdk:client-android` | AAR | የAndroid ቁልፍ ማከማቻ፣ የመሣሪያ ቴሌሜትሪና በJNI የሚታገዙ የደንበኛ ውህደቶች |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | ከመረብ ውጭ ለሚሠራው የKagemusha የኪስ ቦርሳ የAndroid ቁልፍ ማከማቻና የመጠባበቂያ ቅጂ ደንቦች |

የግንባታ ውጤቶቹ ገና በMaven Central ላይ አልታተሙም። ከተወሰነው የIroha ምንጭ ኮድ ክለሳ በአካባቢዎ ይገንቧቸውና እዚያው ያትሟቸው። ለግንባታው JDK 21 ያስፈልጋል። ለJVM መተግበሪያ በተለያዩ ሥርዓቶች ላይ የሚሠራውን ሞጁል ብቻ ያትሙ፦

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

ለAndroid ሞጁሎች በተጨማሪ የAndroid SDK እና [መገንባትና መፈተሽ](#build-and-test) በሚለው ክፍል የተጠቀሱት ለሥርዓቱ በቀጥታ የተገነቡ ላይብረሪዎች ያስፈልጋሉ። እነዚህ ሲዘጋጁ ሁሉንም ሞጁሎች ያትሙ፦

```bash
./gradlew publishToMavenLocal
```

ከዚያም ለመተግበሪያዎ የሚያስፈልገውን የግንባታ ውጤት ብቻ ይምረጡ፦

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

`core-jvm` በምንም የAndroid አካል ላይ አይመሠረትም። የAndroid ደንበኛና የቁልፍ ማከማቻ ኮድን በ`client-android` ውስጥ ያስቀምጡ። `kagemusha-wallet-android` የሚጠቀሙት የKagemusha የኪስ ቦርሳ በያዘ መተግበሪያ ውስጥ ብቻ ይሁን።

ለ`client-android` የAndroid API ደረጃ 24 ወይም ከዚያ በላይ ያስፈልጋል። ለ`kagemusha-wallet-android` የAPI ደረጃ 26 ወይም ከዚያ በላይ ያስፈልጋል።

### ለሥርዓቱ በቀጥታ የተገነባ ላይብረሪ {#native-library}

ከይፋዊ ቁልፍ የመለያ ID መፍጠር፣ በML-DSA መፈረምና ሚስጥራዊ ማስረጃዎችን ማዘጋጀት ለሥርዓቱ በቀጥታ የተገነባውን `connect_norito_bridge` ላይብረሪ የሚጠሩ ክዋኔዎች ናቸው። የAndroid ግንባታ ውጤት ላይብረሪውን ይዟል። በJVM ላይ ከኮድ ማከማቻው ሥር ማውጫ ሆነው ስሪቱ በተወሰነው የRust መሣሪያዎች ስብስብ ይገንቡት፣ የማውጫውንም ሙሉ ዱካ ያስተላልፉ፦

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

ላይብረሪው ከሌለ እነዚህ ጥሪዎች አይሳኩም፣ `ERR_NATIVE_BRIDGE_UNAVAILABLE` የሚል ስህተትም ይታያል።

## ፈጣን መነሻ {#quickstart}

ምሳሌዎቹ [የአካባቢ አውታረ መረብ ማዘጋጀት](/am/guide/tutorials/index.md#prepare-a-local-network) በሚለው ክፍል የተገለጹትን የአካባቢ ተለዋዋጮች ያነባሉ። የEd25519 ቁልፍ የሚጭኑት በመደበኛው የJava API አማካይነት ነው። ለዚህም Java 15 ወይም ከዚያ በኋላ የወጣ ስሪት ያስፈልጋል።

### መገናኘት {#connect}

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

`chainDiscriminant` የአውታረ መረቡ የአድራሻ ቅድመ ቅጥያ ነው። ነባሪ እሴቱ 753 ሲሆን በTaira ላይ 369 ነው። `HttpClientTransport` የ`AutoCloseable` በይነገጽን ተግባራዊ ያደርጋል። መተግበሪያው ሲቆም ይዝጉት።

በAndroid ላይ ግን ቁልፉን `IrohaKeyManager` እንዲፈጥርና እንዲይዝ ያድርጉ። `signerForAlias` በAndroid Keystore ውስጥ ላለ ቁልፍ `Signer` ይመልሳል።

### ማንበብ {#read}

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

`page` አንድ ገጽ ያነባል። `iterate` ጠቋሚውን ይከተላል፣ `close()` ደግሞ በሂደት ላይ ያለውን ጥያቄ ይሰርዛል። መጠኖች ትክክለኛ የ`BigDecimal` እሴቶች ናቸው። `domains`፣ `accounts`፣ `assetDefinitions`፣ `nfts`፣ `rwas`፣ `transactions`፣ `accountTransactions(id)` እና ሌሎቹ ስብስቦች በተመሳሳይ መንገድ ይሠራሉ።

### ማስገባትና ማረጋገጥ {#submit-and-confirm}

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

`submitTransaction` የሚጠናቀቀው Torii ግብይቱን ሲቀበል ነው። `waitForTransactionStatus` የሚጠናቀቀው ደግሞ የግብይቱ ሁኔታ `Applied` ሲሆን ነው።

የአገልግሎት ክፍያው ገደብ የተፈረመው ግብይት አካል ነው። በዚህ ምሳሌ ከፍተኛው ገደብ በእጅ ይወሰናል። በምትኩ በትክክለኛው የአገልግሎት ክፍያ ላይ ለመፈረም ይዘቱን በJSON ቅርጽ ለ`HttpClientTransport.quoteFees` አስተላልፈው ይጥሩት። ከመፈረምዎ በፊትም የተመለሰውን `intent` በይዘቱ ውስጥ ያስገቡ። SDK የ`TransactionPayload` ኦብጀክትን ወደዚያ የJSON ቅርጽ አይቀይርልዎትም።

እንደ `SetKeyValueInstruction` ያሉ ይፋዊ የትእዛዝ ክላሶች ትእዛዝን ይገልጻሉ። ለግብይት ግን በመረጃ ማስተላለፊያ ቅርጽ ኮድ የተደረጉ ትእዛዞች ያስፈልጋሉ። ለሚልኩት ትእዛዝ እንደ `TransferWirePayloadEncoder` ያለ ኮድ ማድረጊያ ይጠቀሙ።

### ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
ለማቆም `stream.close()` ይጥሩ። ዥረቱ ክስተቶችን የሚያስተላልፈው ሲከሰቱ ብቻ ነው። ያለፉ ክስተቶችን እንደገና አይልክም። ግብይቱን ከማስገባትዎ በፊት ዥረቱን ይክፈቱ። ግንኙነት ከተቋረጠ ዳግም ሲገናኙ የግብይቱን ሁኔታ ያንብቡ።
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

### ስህተቶችን ማስተናገድ {#handle-errors}

ውጤቱ በኋላ የሚገኝ ክዋኔ ሳይሳካ ሲቀር `CompletionException` ያስነሳል። ምን እንደተከሰተ ከ`cause` ባህሪው ማወቅ ይችላሉ፦

| ልዩ ሁኔታ | ትርጉም |
| --- | --- |
| `ToriiApiException` | Torii ጥያቄውን ውድቅ አድርጎታል። `status`፣ `code`፣ `message` እና `rejectCode` ያንብቡ። |
| `ListQueryException` | የንባብ ጥያቄው ትክክለኛ አይደለም። SDK አልላከውም። |
| `TransactionStatusException` | ግብይቱ በ`Rejected` ወይም `Expired` ሁኔታ ተጠናቋል። |
| `AmbiguousTransactionSubmissionException`፣ `TransactionTimeoutException` | ውጤቱ አይታወቅም። `hashHex` ይፈትሹ፣ አዲስ ግብይት አይላኩ። |

## የKotlin እና የJava ተኳኋኝነት {#kotlin-and-java-compatibility}

ይፋዊው API በዋናነት ለKotlin የተዘጋጀ ሲሆን በJVM ላይ ሆነው ለሚጠሩት ፕሮግራሞች እንደ አስፈላጊነቱ ከJava ጋር አብሮ የመሥራት አቅም ይሰጣል። የJava መተግበሪያዎችም እነዚሁን የግንባታ ውጤቶች ይጠቀማሉ። ለምሳሌ `Filter.field("asset").eq(id)` እና `ListQuery.builder().filter(filter).limit(10).build()`። አዲስ የAndroid ውህደት ሲሠሩ ከላይ ከተጠቀሱት የKotlin ግንባታ ውጤቶች መጀመር ይመከራል።

የግንባታ መሣሪያዎቹ ራሳቸው JDK 21 ቢጠቀሙም ሁሉም የKotlin ሞጁሎች ኮዱ በኮምፓይለር ሲቀናበር `-Xjdk-release=8` ተጠቅመው ከJDK 8 API ጋር ተኳኋኝ እንዲሆን ያስገድዳሉ። በSDK ኮድ ውስጥ የJDK 9+ API አይጠቀሙ።

## በJava ማስተላለፍና የብሎክ ፍሰት መቀበል {#transfers-and-block-streams-in-java}

ከJava ውስጥ `core-jvm` በቀጥታ ይጠቀሙ። `Ledger.transfer` የ`1.25` አሃዶችን ዝውውር ያዘጋጃል። የመነሻ ንብረቱን መለያና የተቀባዩን `I105` አድራሻ ይስጡ። ውጤቱን በግብይት ውስጥ ያካትቱ፣ ከዚያም ፈርመው ይላኩ።

`Ledger.watch` የ`Applied` ክስተቶችን በተከሰቱበት ጊዜ በJSON ቅርጽ ያደርሳል። `StreamingTransportExecutor` ያለው ደንበኛ ይጠቀሙ እና ሲጨርሱ ፍሰቱን ይዝጉ።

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

ሙሉ ብሎኮችን ለማግኘት `setWebSocketConnector` ከማንነቱ ከተረጋገጠ ማገናኛና ከ`CanReadAllLedgerData` ፈቃድ ጋር ይጠቀሙ። ከዜሮ በላይ በሆነ ቁመት የሚጀምር `BlockSubscriptionRequest` በመደበኛው ያልታመቀ የNorito ቅርጽ ያቅርቡ። እያንዳንዱ የሁለትዮሽ መልዕክት አንድ ሙሉ `BlockMessage` ነው፤ በራስዎ ኮዴክ ይፍቱት። ሲጨርሱ ግንኙነቱን ይዝጉ።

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

በAndroid (API 26 ወይም በላይ) `android.permission.INTERNET` ፈቃድን ይግለጹ እና ሦስቱን ረቂቅ ዘዴዎች ይተግብሩ። የትውልድ ቆጣሪው ከቀድሞ ግንኙነት የሚመጡ ተመላሽ ጥሪዎች ማያ ገጹን እንዳያዘምኑ ይከላከላል።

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

## መገንባትና መፈተሽ {#build-and-test}

በKotlin SDK README ውስጥ እንደተገለጸው፣ ከተመሳሳይ ምንጭ የተገነባውን `connect_norito_bridge` ላይብረሪ በ`IROHA_NATIVE_LIBRARY_PATH` እና `kotlin-fixture-gen`ን በ`IROHA_KOTLIN_FIXTURE_GEN_BIN` ውስጥ በማድረግ የJVM ሙከራዎችን ያሂዱ፤ እነዚህ ከሌሉ በቤተኛ ላይ የተመሰረቱ ሙከራዎች ይወድቃሉ፦

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

የAndroid ግንባታ ለሥርዓቱ በቀጥታ የሚገነባውን ላይብረሪ ለ`arm64-v8a`፣ `armeabi-v7a` እና `x86_64` በኮምፓይለር ያቀናብራል። የRust ዒላማዎችን፣ `cargo-ndk` እና Android NDK 30.0.16248370 ይጫኑና ለእነዚህ ተለዋዋጮች እሴት ይመድቡ፦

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

የመጨረሻዎቹ ሁለት እሴቶች መተግበሪያው የሚቀበላቸውን የKagemusha የኪስ ቦርሳ ፋይሎች ማን እንደሚፈርም ይወስናሉ። እነሱም ኃላፊነት ያለበት መለያ ስምና የዚያው መለያ የEd25519 ይፋዊ ቁልፍ ናቸው። ቁልፉን በ64 ባለመሠረት 16 አሃዞች ይጻፉ፣ ለፊደሎቹም ትንሹን ቅርጽ ይጠቀሙ። ለAndroid በቀጥታ ለሚከናወን እያንዳንዱ ግንባታ ሁለቱም ያስፈልጋሉ፣ መተግበሪያው የኪስ ቦርሳ ባይኖረው እንኳን። ለራስዎ መተግበሪያ `application-release-v1` የሚለውን ስም ይጠቀሙ።

የAndroid ግንባታ ውጤቶችን ያመንጩ፦

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## አሁን የሚሸፈኑ ባህሪያት {#current-coverage}

የKotlin SDK የሚከተሉትን ያካትታል፦

- በNorito ኮድ ማድረግና ኮዱን መፍታት
- መደበኛ የመለያና የንብረት አድራሻዎች አያያዝ
- ግብይት መገንባት፣ መፈረምና ከመስመር ውጭ የሚያገለግሉ የመልእክት መያዣዎች
- የTorii HTTP፣ WebSocket እና SSE ደንበኞች
- ባለብዙ ፊርማ፣ የደንበኝነት ምዝገባ፣ SoraFS፣ SORA Nexus እና ሞዴሎችን ያገናኙ
- ከAndroid ቁልፍ ማከማቻና ከመሣሪያ ቴሌሜትሪ ጋር ውህደት
- ከመረብ ውጭ የሚሠሩ የQR፣ Nearby እና NFC ማስተላለፊያዎች፣ ለNearby እና NFC ከሚያገለግሉ የAndroid አስማሚዎች ጋር
- የKagemusha የኪስ ቦርሳ መልእክቶችና የምዝገባ መዝገቦች
- የKaigi ጥሪ ትእዛዞች። [የKaigi ፈቃድ አሰጣጥ](/am/guide/tutorials/kaigi.md) ይመልከቱ።

ለእያንዳንዱ ሞጁል የተለዩትን API እና ትክክለኛዎቹን የግንባታ ትእዛዞች ለማወቅ [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) ይመልከቱ።
