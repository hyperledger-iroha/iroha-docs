---
translation_locale: am
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin፣ Android እና ጃቫ {#kotlin-android-and-java}

የ Kotlin SDK ለ JVM እና Android መተግበሪያዎች ነባሪ የደንበኛ ቁልል ነው። በ`kotlin/` በ Iroha ማከማቻ ውስጥ ይኖራል እና ተንቀሳቃሽ ኮድ Android ጥገኞችን እንዳያገኝ በመድረክ የተከፈለ ነው።

## ሞጁሎች {#modules}

|አርቲፊኬሽን|ዓይነት|ጥቅም|
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm`|JAR|ንፁህ Kotlin/JVM Norito፣ የውሂብ ሞዴል፣ crypto፣ ግብይት፣ Torii እና የፕሮቶኮል ኮድ|
|`org.hyperledger.iroha.sdk:client-android`|AAR|Android የቁልፍ ማከማቻ፣ የመሣሪያ ቴሌሜትሪ እና JNI የሚደገፉ የደንበኛ ውህደቶች|
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android`|AAR|Android ከመስመር ውጭ የኪስ ቦርሳ መጓጓዣዎች እና ውህደት በ `client-android` ላይ የተገነባ|

አርቲፋክቶቹ ገና ወደ Maven Central አልታተሙም። ከተሰካው Iroha ምንጭ ክለሳ በአገር ውስጥ ይገንቡ እና ያትሙ -

```bash
cd kotlin
./gradlew publishToMavenLocal
```

ከዚያ መተግበሪያዎ የሚፈልገውን አርቲፋክት ብቻ ይምረጡ -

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

`core-jvm` ምንም Android ጥገኞች አልያዘም። የ Android ደንበኛ እና የቁልፍ ማከማቻ ኮድ በ`client-android` ውስጥ ያስቀምጡ እና `kagemusha-wallet-android`ን ለ Android ብቻ ከመስመር ውጭ የኪስ ቦርሳ እና JNI ፍሰቶች ይጠቀሙ።

## Kotlin እና የጃቫ ተኳኋኝነት {#kotlin-and-java-compatibility}

ይፋዊው API Kotlin-ቀዳሚ ሲሆን ለJava ጠሪዎች ቀኖናዊ ትግበራ ነው፤ በ`core-jvm` ውስጥ ያሉ የJava-ምንጭ ተጠቃሚ ሙከራዎች በቀጥታ ይፈትኑታል። የ`java/` ዛፍ ወደ Kotlin ሞጁሎች እየተዋሃዱ የሚቋረጡ የተባዙ ትግበራዎችን ይዟል። አዲስ Android ውህደቶች ከላይ ባሉት Kotlin አርቲፋክቶች መጀመር አለባቸው።

ሁሉም የ Kotlin ሞጁሎች JDK 8 API ተኳሃኝነትን ከ `-Xjdk-release=8` ጋር በማጠናቀር ጊዜ ያስፈጽማሉ፣ ምንም እንኳን የግንባታ መሳሪያው ራሱ JDK 21 ቢጠቀምም። በ SDK ኮድ ውስጥ JDK 9+ APIs አይጠቀሙ።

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

ሙሉ ብሎኮችን ለማግኘት `setWebSocketConnector` ከማንነቱ ከተረጋገጠ ማገናኛና ከ`CanReadAllLedgerData` ፈቃድ ጋር ይጠቀሙ። ከዜሮ በላይ በሆነ ቁመት የሚጀምር `BlockSubscriptionRequest` በመደበኛው ያልታመቀ የNorito ቅርጽ ያቅርቡ። `last` እውነት እስኪሆን ድረስ ክፍሎቹን ይቅዱ፣ ከዚያ የ`BlockMessage` መልዕክቱን በራስዎ ኮዴክ ይፍቱ። ሲጨርሱ ግንኙነቱን ይዝጉ።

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

## ይገንቡ እና ይፈትሹ {#build-and-test}

በKotlin SDK README ውስጥ እንደተገለጸው፣ ከተመሳሳይ ምንጭ የተገነባውን `connect_norito_bridge` ላይብረሪ በ`IROHA_NATIVE_LIBRARY_PATH` እና `kotlin-fixture-gen`ን በ`IROHA_KOTLIN_FIXTURE_GEN_BIN` ውስጥ በማድረግ የJVM ሙከራዎችን ያሂዱ፤ እነዚህ ከሌሉ በቤተኛ ላይ የተመሰረቱ ሙከራዎች ይወድቃሉ፦

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

የ Android አርቲፋክቶችን ይገንቡ -

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## የአሁኑ ሽፋን {#current-coverage}

Kotlin SDK የሚከተሉትን ያጠቃልላል

- Norito ኢንኮዲንግ እና ዲኮዲንግ
- ነጠላ ፕሮቶኮል-መደበኛ መለያ እና የንብረት አድራሻ አያያዝ
- የግብይት ግንባታ፣ መፈረም እና ከመስመር ውጭ የውሂብ መያዣዎች
- Torii HTTP፣ WebSocket እና SSE ደንበኞች
- ባለብዙ ፊርማ፣ የደንበኝነት ምዝገባ፣ SoraFS፣ SORA Nexus እና ሞዴሎችን ያገናኙ
- Android የቁልፍ መደብር እና የመሣሪያ ቴሌሜትሪ ውህደቶች
- Android ከመስመር ውጭ QR፣ በአቅራቢያ እና NFC ማጓጓዣዎች

ለሞጁል-ተኮር APIs እና ትክክለኛ የግንባታ ትዕዛዞችን [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) ይመልከቱ።
