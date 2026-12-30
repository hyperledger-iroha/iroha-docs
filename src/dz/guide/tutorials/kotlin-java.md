---
translation_locale: dz
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: human-reviewed+reviewed-supplemental-naming-link+reviewed-delta
---
# Kotlin, Android དེ་ལས་ Java {#kotlin-android-and-java}

Kotlin SDK འདི་ སྔོན་སྒྲིག ཞབས་ཏོག་ལེན་མི བང་བསྒྲིག འདི་ JVM དང་ Android གི་ལག་ལེན་ཚུ་གི་དོན་ལུ་ཨིན། འདི་གིས་ Iroha སྒྲིག་མཛོད་ནང་ལུ་ `kotlin/` ཀྱི་འོག་ལུ་སྡོད་དོ་ཡོདཔ་དང་ དེ་ནང་ སྟེགས་བུགིས་བགོ་བཤའ་རྐྱབ་ཡོདཔ་ལས་ འབག་བཏུབ ལས་རིམ་ཨང་རྟགས གིས་ Android བརྟེན་ས མ་ཐོབ་པར་ཡོདཔ་ཨིན།

## ཚད་གཞི་ཚུ་ {#modules}

| དངོས་རྫས་ | དབྱེ་བ་ | ལག་ལེན་ |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | གཙང༌མ༌ Kotlin/JVM Norito, གནད་སྡུད་དཔེ་ཚད་, ཀིརིཔ་ཊོ་, ཚོང་འབྲེལ་, Torii, དང་མཐུན་སྒྲིག་ཨང་རྟགས་ |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android ལྡེ་མིག་མཛོད་ཁང་དང་ ཐབས་འཕྲུལ་གྱི་ བརྡ་འཕྲིན་ཚད་འཇལ་ དེ་ལས་ JNI རྒྱབ་སྐྱོར་འབད་མི་ མཁོ་སྤྲོད་འབད་མི་ མཉམ་བསྡོམས་ཚུ་ |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | `client-android` གུ་བཟོ་བསྐྲུན་འབད་མི་ Android ཨོཕ་ལའིན་-དངུལ་ཁུག་སྐྱེལ་འདྲེན་དང་ མཉམ་བསྡོམས་འབད་ཡོདཔ། |

དངོས་པོ་དེ་དག་ད་དུང་ Maven དབུས་སུ་པར་སྐྲུན་བྱས་མེད། བཙུགས་ཡོད་པའི་ Iroha འབྱུང་ཁུངས་བསྐྱར་ཞིབ་ལས་ ས་གནས་ནང་ བཟོ་བསྐྲུན་འབད་དེ་ དཔར་བསྐྲུན་འབད།

```bash
cd kotlin
./gradlew publishToMavenLocal
```

དེ་ལས་ ཁྱོད་རའི་གློག་རིམ་ལུ་དགོ་པའི་ བརྡ་མཚོན་རྐྱངམ་ཅིག་སེལ་འཐུ་འབད།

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

`core-jvm` ནང་ Android བརྟེན་པ་མེད། Android མཁོ་སྤྲོད་འབད་མི་དང་ལྡེ་མིག་མཛོད་ཁང་གི་ཨང་རྟགས་འདི་ `client-android` ནང་ལུ་བཞག་ཞིནམ་ལས་ Android-རྐྱངམ་ཅིག་ ཨོཕ་ལའིན་-དངུལ་ཁུག་དང་ JNI རྒྱུན་འགྲུལ་གྱི་དོན་ལུ་ `kagemusha-wallet-android` ལག་ལེན་འཐབ།

## Kotlin དང་ Java གི་མཐུན་རྐྱེན་ {#kotlin-and-java-compatibility}

མི་མང་ API འདི་ Kotlin-དང་པ་ཨིནམ་དང་ Java འབོད་མི་ཚུའི་དོན་ལུ་ ཚད་ལྡན་ལག་ལེན་ཨིན། `core-jvm` ནང་གི་ Java-འབྱུང་ཁུངས་ལག་ལེན་པའི་བརྟག་དཔྱད་ཚུ་གིས་ དེ་ཐད་ཀར་དུ་ བརྟག་དཔྱད་འབདཝ་ཨིན། `java/` ཤིང་ནང་ Kotlin ཚད་གཞི་ཆ་ཤས་ཚུ་ནང་ མཉམ་བསྡོམས་འབད་དེ་ ལག་ལེན་ལས་བཏོན་བཞིན་ཡོད་པའི་ ལག་ལེན་འདྲ་བཤུས་ཚུ་ཡོདཔ་ཨིན། Android མཉམ་བསྡོམས་གསརཔ་ཚུ་ གོང་འཁོད་ཀྱི་ Kotlin ཐོན་དངོས་ཚུ་ལས་འགོ་བཙུགས་དགོ།

Kotlin ཚད་གཞི་ཆ་མཉམ་གྱིས་ བཟོ་སྐྲུན་ལག་ཆས་ཀྱིས་ JDK 21 ལག་ལེན་འཐབ་རུང་ བསྡུ་སྒྲིག་སྐབས་ `-Xjdk-release=8` གི་ཐོག་ལས་ JDK 8 API མཐུན་འབྲེལ་བཙན་ཐབས་འབདཝ་ཨིན། SDK ཀོཌ་ནང་ JDK 9+ APIs ཚུ་ལག་ལེན་མ་འཐབ།

## Java ནང་རྒྱུ་དངོས་སྤོ་སོར་དང་བཀག་ཆའི་རྒྱུན་རིམ། {#transfers-and-block-streams-in-java}

Java ནང་ལས་ `core-jvm` ཐད་ཀར་ལག་ལེན་འཐབ། `Ledger.transfer` གིས་ཆ་ཕྲན་ `1.25` སྤོ་སོར་འབད་ནིའི་གྲ་སྒྲིག་འབདཝ་ཨིན། འབྱུང་ཁུངས་རྒྱུ་དངོས་ཀྱི་ངོ་རྟགས་དང་ཐོབ་མིའི་ `I105` ཁ་བྱང་བྱིན། གྲུབ་འབྲས་འདི་སྤྲོད་ལེན་ནང་བཙུགས་ཞིནམ་ལས་མིང་རྟགས་བཀོད་དེ་གཏང་།

`Ledger.watch` གིས་ `Applied` བྱུང་རིམ་ཚུ་འཕྲལ་འཕྲལ་རང་ JSON རྣམ་གཞག་ནང་གཏངམ་ཨིན། `StreamingTransportExecutor` ཡོད་པའི་ཞབས་ལེན་གྱི་མཉེན་ཆས་ལག་ལེན་འཐབ་སྟེ་ཚརཝ་ད་རྒྱུན་རིམ་ཁ་བསྡམས།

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

བཀག་ཆ་ཆ་ཚང་ཐོབ་ནི་ལུ་ `setWebSocketConnector` འདི་བདེན་དཔྱད་འབད་ཡོད་མི་མཐུད་ཆས་དང་ `CanReadAllLedgerData` གནང་བ་དང་གཅིག་ཁར་ལག་ལེན་འཐབ། འགོ་བཙུགས་མཐོ་ཚད་ཀླད་ཀོར་ལས་སྦོམ་མི་ `BlockSubscriptionRequest` འདི་གནས་ཚད་ལྡན་པའི་ Norito རྣམ་གཞག་ནང་བསྡུ་བསྒྲིག་མ་འབད་བར་བྱིན། `last` བདེན་པ་མ་འགྱོ་ཚུན་ཆ་ཤས་ཚུ་འདྲ་བཤུས་བརྐྱབས་ཞིནམ་ལས་རང་གི་ཀོ་ཌེཀ་གིས་ `BlockMessage` ཨང་རྟགས་བཤུབ། ཚརཝ་ད་མཐུད་ལམ་ཁ་བསྡམས།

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

Android (API 26 ཡན་ཆད་) ནང་ `android.permission.INTERNET` གནང་བ་གསལ་བསྒྲགས་འབད་དེ་ཐབས་ལམ་གསུམ་གྱི་ལག་ལེན་འབྲི། རིམ་པ་གྱངས་མི་གིས་ཧེ་མའི་མཐུད་ལམ་ལས་ལོག་འབོ་མི་ཚུ་གིས་གསལ་གཞི་བསྒྱུར་ནི་བཀགཔ་ཨིན།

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

## བཟོ་སྐྲུན་དང་ བརྟག་དཔྱད་ {#build-and-test}

Kotlin SDK README ནང་བཤད་དོ་བཟུམ་སྦེ་ འབྱུང་ཁུངས་གཅིག་ལས་བཟོ་མི་ `connect_norito_bridge` དཔེ་མཛོད་འདི་ `IROHA_NATIVE_LIBRARY_PATH` ནང་དང་ `kotlin-fixture-gen` འདི་ `IROHA_KOTLIN_FIXTURE_GEN_BIN` ནང་བཞག་སྟེ་ JVM བརྟག་དཔྱད་ཚུ་ གཡོག་བཀོལ། དེ་ཚུ་མེད་པ་ཅིན་ ནང་སྐྱེས་ལུ་བརྟེན་པའི་བརྟག་དཔྱད་ཚུ་ འཐུས་ཤོར་འགྱོཝ་ཨིན་:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android བཟོ་ཆས་ཚུ་བཟོ་ནི།

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## ད་ལྟོའི་ཁྱབ་ཚད་ {#current-coverage}

Kotlin SDK འདི་ནང་ལུ་:

- Norito ཨེབ་གཏང་དང་ཨེབ་གཏང་འབད་ཐབས།
- རྩིས་ཐོ་དང་ རྒྱུ་དངོས་ཀྱི་ཁ་བྱང་ལག་ལེན་
- ཚོང་འབྲེལ་སྒྲིང་ཁྱིམ་དང་མིང་རྟགས་ དེ་ལས་ ཡོངས་འབྲེལ་མེད་པའི་ཡིག་ཤུབས་ཚུ།
- Torii HTTP, WebSocket དང་ SSE གྱི་མགྲོན་པ་ཚུ་
- མང་སྡེ་མཚན་རྟགས་དང་ ཐོ་བཀོད་ SoraFS, SORA Nexus དེ་ལས་ མཐུད་སྦྲེལ བཟོ་རྣམ་ཚུ་ཨིན།
- Android ཀི་ཝིན་ཌོ་ར་དང་ སེལ་འཐུ་འབད་ཡོད་པའི་ གློག་ཐག་ར་བ་ཚུ་ གཅིག་སྒྲིལ་འབདཝ་ཨིན།
- Android ཕྱི་ཁ་ལུ་སྐྱེལ་འདྲེན་འབད་ QR, ཉེ་འདབས་ལུ་སྐྱེལ་འདྲེན་འབད་ནི་དང་ NFC

[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)གི་དོན་ལུ་ ཚད་གཞིའི་དམིགས་བསལ་གྱི་ APIs དང་ བཟོ་སྐྲུན་གྱི་བཀའ་རྒྱ་ཚུ་བལྟ་ནི།
