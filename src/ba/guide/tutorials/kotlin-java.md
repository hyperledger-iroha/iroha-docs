---
translation_locale: ba
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 020b3197706491e2021149eb6c81c35880b759c2f0bfa9954b21785c59cbc84d
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Kotlin, Android һәм Java {#kotlin-android-and-java}

Kotlin SDK - JVM һәм Android программалары өсөн алдан билдәләнгән клиент стегы. Ул Iroha һаҡлағысында `kotlin/` аҫтында йәшәй һәм платформаға бүленгән, шуға күрә портатив код Android бәйлелектәре ала алмай.

## Модулдар {#modules}

|Артефакт |Тип |Ҡулланыу |
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm` |JAR |Таҙа Kotlin/JVM Norito, мәғлүмәт моделе, крипто, транзакция, Torii һәм протокол коды |
|`org.hyperledger.iroha.sdk:client-android` |AAR |Android клавиатура һаҡлау, ҡоролмалар телеметрияһы һәм JNI ярҙамында клиент интеграциялары |
|`org.hyperledger.iroha.sdk:offline-wallet-android` |AAR |Android `client-android` нигеҙендә төҙөлгән офлайн-бумаҡса транспорты һәм интеграцияһы |

Артефакттар әлегә Maven Central-ҡа баҫтырылмаған. уларҙы урындарҙа ҡуйылған Iroha сығанаҡ үҙгәртеп ҡороуҙан төҙөп баҫтырығыҙ:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Унан һуң ҡулланма өсөн кәрәкле артефактты ғына һайлағыҙ:

```kotlin
repositories {
    mavenLocal()
}

dependencies {
    implementation("org.hyperledger.iroha.sdk:core-jvm:0.1.0")
    // Android client features:
    // implementation("org.hyperledger.iroha.sdk:client-android:0.1.0")
    // Android offline-wallet features:
    // implementation("org.hyperledger.iroha.sdk:offline-wallet-android:0.1.0")
}
```

`core-jvm` бер ниндәй ҙә Android бәйләнештәрен үҙ эсенә алмай. Android клиент һәм клавиатура кодын `client-android` эсендә һаҡлағыҙ, һәм Android-ҡа ғына офлайн-бумаҡса һәм JNI ағымдары өсөн `offline-wallet-android` ҡулланығыҙ.

## Kotlin һәм Java буйынса яраҡлаштырыу {#kotlin-and-java-compatibility}

Йәмәғәтселек API булып тора Kotlin- беренсе һәм Java интероп бирә, унда JVM саҡырыусыларға кәрәк. тигеҙ үҙгәрештәр тейешле `java/` ғәмәлгә ашырыу. Android интеграциялар менән башланырға тейеш Kotlin Юғарылағы артефакттар.

Бөтәһе лә Kotlin модулдәр үтәү JDK 8 API компиляция ваҡытында совместимость `-Xjdk-release=8`, төҙөлөш ҡорамалдар селтәренең үҙендә ҡуллана JDK 21. ҡулланырға ярамай JDK 9+ APIs үҙ эсенә SDK код.

## Java телендә күсереүҙәр һәм блоктар ағымы {#transfers-and-block-streams-in-java}

Java кодында `core-jvm` модулен туранан-тура ҡулланығыҙ. `Ledger.transfer` ысулы `1.25` берәмекте күсерергә әҙерләй. Сығанаҡ активтың идентификаторын һәм алыусының `I105` адресын бирегеҙ. Һөҙөмтәне транзакцияға индерегеҙ, уға ҡул ҡуйығыҙ һәм ебәрегеҙ.

`Ledger.watch` ысулы `Applied` ваҡиғаларын реаль ваҡытта JSON форматында еткерә. `StreamingTransportExecutor` булған клиентты ҡулланығыҙ һәм эш бөткәс ағымды ябығыҙ.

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

Тулы блоктарҙы алыу өсөн `setWebSocketConnector` ысулын раҫланған тоташтырғыс һәм `CanReadAllLedgerData` рөхсәте менән ҡулланығыҙ. Башланғыс бейеклеге ыңғай булған `BlockSubscriptionRequest` һорауын ҡыҫылмаған каноник Norito форматында бирегеҙ. `last` ҡиммәте дөрөҫ булғанға тиклем өлөштәрҙе күсерегеҙ, шунан `BlockMessage` хәбәрен үҙ кодегығыҙ менән декодлағыҙ. Эш бөткәс сеансты ябығыҙ.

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

Android системаһында (API 26 һәм унан юғары) `android.permission.INTERNET` рөхсәтен иғлан итегеҙ һәм өс абстракт ысулды тормошҡа ашырығыҙ. Быуындар иҫәпләгесе алдағы сеанстың кире саҡырыуҙарына экранды яңыртырға ирек бирмәй.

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

## Төҙөү һәм һынау {#build-and-test}

JVM һынауҙарын үтәү:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android артефакттарҙы төҙөү:

```bash
./gradlew :client-android:assembleRelease \
  :offline-wallet-android:assembleRelease --quiet
```

## Хәҙерге яҡтыртыу {#current-coverage}

Kotlin SDK үҙ эсенә:

- Norito кодлау һәм декодлау
- Канон иҫәбенә һәм актив адрестары менән идара итеү
- транзакция төҙөү, ҡул ҡуйыу һәм офлайн конверттар
- Torii HTTP, WebSocket һәм SSE клиенттары
- Күп ҡултамғалар, яҙылыу, SoraFS, Nexus һәм Connect моделе
- Android клавиатура һәм ҡоролмалар телеметрияһы интеграциялары
- Android офлайн QR, Яҡын һәм NFC транспорты

[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/kotlin/README.md) өсөн модуль-специфик APIs һәм аныҡ төҙөү командалары ҡарағыҙ.
