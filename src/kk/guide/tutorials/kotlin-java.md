---
translation_locale: kk
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android, және Java {#kotlin-android-and-java}

Kotlin SDK JVM және Android қосымшалары үшін әдепкі клиент стекі болып табылады. Ол Iroha репозиторийіндегі `kotlin/` астында орналасқан және платформаға бөлінген, сондықтан портативті код Android тәуелділіктерін алмайды.

## Модульдер {#modules}

|Артефакт|Тип|Пайдалану|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |Таза Kotlin/JVM Norito, деректер моделі, крипто, транзакция, Torii, және протокол коды|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android кілтсақтаушы, құрылғы телеметриясы және JNI-қолдаған клиент интеграциялары |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android офлайн- әмияндарды тасымалдау және `client-android` негізінде интеграция|

Артефакттер әлі Maven Central-да жарияланған жоқ. Оларды жергілікті деңгейде бекітілген Iroha көзі нұсқасынан құрастырып, жариялаңыз:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Содан кейін тек сіздің қосымшаңызға қажет артефактіні таңдаңыз:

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

`core-jvm` ешқандай Android тәуелділіктерді қамтымайды. Android клиент және кілттер қоймасы кодын `client-android`-де сақтаңыз, ал тек Android-үшін офлайн- әмиян және JNI ағымдар үшін `kagemusha-wallet-android`-ны пайдаланыңыз.

## Kotlin және Java үйлесімділігі {#kotlin-and-java-compatibility}

Қоғамдық API Kotlin-бірінші тәсілге негізделген және Java шақырушылары үшін канондық іске асыру болып табылады; `core-jvm` ішіндегі Java бастапқы кодты тұтынушы тесттері оны тікелей тексереді. `java/` ағашында Kotlin модульдеріне ауыстырылып, қолданыстан шығарылып жатқан қайталама іске асырулар сақталады. Жаңа Android интеграциялары жоғарыдағы Kotlin артефактілерінен басталуы керек.

Барлық Kotlin модульдер JDK 8 API үйлесімділігін компиляциялау кезінде `-Xjdk-release=8` қамтамасыз етеді, тіпті құрастыру құралдар тізбегі өзі JDK 21 қолданса да. SDK кодында JDK 9+ APIs қолданбаңыз.

## Java тілінде аударым жасау және блоктар ағынын алу {#transfers-and-block-streams-in-java}

Java кодында `core-jvm` модулін тікелей қолданыңыз. `Ledger.transfer` әдісі `1.25` бірлікті аударуға дайындайды. Бастапқы активтің идентификаторын және алушының `I105` мекенжайын беріңіз. Нәтижені транзакцияға қосып, оған қол қойыңыз да, жіберіңіз.

`Ledger.watch` әдісі `Applied` оқиғаларын нақты уақытта JSON пішімінде жеткізеді. `StreamingTransportExecutor` бар клиентті пайдаланып, жұмыс аяқталған соң ағынды жабыңыз.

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

Толық блоктарды алу үшін `setWebSocketConnector` әдісін түпнұсқалығы расталған қосқышпен және `CanReadAllLedgerData` рұқсатымен қолданыңыз. Бастапқы биіктігі оң болатын `BlockSubscriptionRequest` сұрауын сығылмаған канондық Norito пішімінде беріңіз. `last` мәні ақиқат болғанша бөліктерді көшіріп, `BlockMessage` хабарын өз кодегіңізбен декодтаңыз. Соңында сеансты жабыңыз.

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

Android жүйесінде (API 26 және одан жоғары) `android.permission.INTERNET` рұқсатын жариялап, үш абстрактілі әдісті іске асырыңыз. Буын санауышы алдыңғы сеанстың кері шақыруларына экранды жаңартуға жол бермейді.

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

## Құру және сынау {#build-and-test}

Kotlin SDK README файлында сипатталғандай, JVM тесттерін `IROHA_NATIVE_LIBRARY_PATH` ішіндегі бір бастапқы кодтан құрастырылған `connect_norito_bridge` кітапханасымен және `IROHA_KOTLIN_FIXTURE_GEN_BIN` ішіндегі `kotlin-fixture-gen` құралымен іске қосыңыз; оларсыз нативті кодқа тәуелді тесттер сәтсіз аяқталады:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android артефакттарын құрыңыз:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Ағымдағы қамту {#current-coverage}

Kotlin SDK мыналарды қамтиды:

- Norito кодтау және декодтау
- бір протокол-стандартты есепшот пен актив мекенжайын өңдеу
- операцияны құру, қол қою және офлайн деректер контейнерлері
- Torii HTTP, WebSocket және SSE клиенттер
- көпқолтаңба, жазылым, SoraFS, SORA Nexus, және Connect модельдері
- Android кілт сақтау қоймасы және құрылғы телеметриясын біріктіру
- Android офлайн QR, Жақын жерде және NFC көліктер

Модульге қатысты нақты APIs және құрылысты командаларды білу үшін [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)-ты қараңыз.
