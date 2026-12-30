---
translation_locale: mn
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android, ба Java {#kotlin-android-and-java}

Kotlin SDK нь JVM ба Android програмуудын анхдагч клиентийн стек юм. Энэ нь Iroha хадгалах сангийн `kotlin/` дор байрладаг ба платформоор хуваагддаг тул зөөвөрлөх боломжтой код нь Android хамаарлыг авахгүй.

## Модулууд {#modules}

|Эрдэнэс|Төрөл| Ашиглах |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |Цэвэр Kotlin/JVM Norito, өгөгдлийн загвар, крипто, гүйлгээ, Torii, ба протоколын код|
| `org.hyperledger.iroha.sdk:client-android` | AAR |Android түлхүүр хадгалах сан, төхөөрөмжийн алсын мэдээлэл, болон JNI-н дэмжлэгтэй клиент интеграцчилал|
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android офлайн-вэлэт тээвэрлэлтийн систем ба `client-android` дээр суурилсан интеграц|

Эдгээр бүтээлүүдийг одоогоор Maven Central-д нийтлээгүй байна. Тэдгээрийг локальноо барьж, Pinned Iroha эх хувилбараас нийтлэнэ үү:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Дараа нь таны програмд хэрэгтэй ганц л бүтээлээс сонгоно уу:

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

`core-jvm` нь Android хамааралгүй. Android клиент болон түлхүүрийн кодыг `client-android`-д хадгалаад, зөвхөн Android-ийн офлайн түрийвч болон JNI урсгалд `kagemusha-wallet-android`-ыг ашигла.

## Kotlin ба Java нийцтэй байдал {#kotlin-and-java-compatibility}

Нийтийн API нь Kotlin-ийг тэргүүлэх бөгөөд Java-аас дуудагчдад зориулсан каноник хэрэгжилт юм; `core-jvm` доторх Java эх кодтой хэрэглэгчийн тестүүд үүнийг шууд шалгадаг. `java/` мод нь Kotlin модулиуд руу шилжүүлэн хасагдаж буй давхардсан хэрэгжилтүүдийг агуулна. Шинэ Android интеграцууд дээрх Kotlin артефактуудаас эхлэх ёстой.

Бүх Kotlin модулууд JDK 8 API нийцтэй байдлыг `-Xjdk-release=8` дээр компайл хийх үеэр шаардана, хэдийгээр барилгын хэрэгслийн бүрэлдэхүүн өөрөө JDK 21-г ашигладаг. SDK кодод JDK 9+ APIs ашиглаж болохгүй.

## Java дээр шилжүүлэг хийх ба блокийн урсгал хүлээн авах {#transfers-and-block-streams-in-java}

Java кодоос `core-jvm` модулийг шууд ашиглана. `Ledger.transfer` арга нь `1.25` нэгжийн шилжүүлгийг бэлтгэнэ. Эх хөрөнгийн таних тэмдэг болон хүлээн авагчийн `I105` хаягийг дамжуулна. Үр дүнг гүйлгээнд оруулж, гарын үсэг зураад илгээнэ.

`Ledger.watch` арга нь `Applied` үйл явдлыг бодит цагт JSON хэлбэрээр дамжуулна. `StreamingTransportExecutor` бүхий клиент ашиглаж, дуусмагц урсгалыг хаана.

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

Блокийг бүтнээр нь хүлээн авахын тулд `setWebSocketConnector` аргыг баталгаажуулсан холбогч болон `CanReadAllLedgerData` эрхтэйгээр ашиглана. Эхлэх өндөр нь эерэг утгатай `BlockSubscriptionRequest` хүсэлтийг шахаагүй, стандарт Norito хэлбэрээр өгнө. `last` үнэн болох хүртэл хэсгүүдийг хуулж, дараа нь `BlockMessage` мэдээг өөрийн кодекоор тайлна. Дуусмагц холболтыг хаана.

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

Android дээр (API 26 ба түүнээс дээш) `android.permission.INTERNET` зөвшөөрлийг зарлаж, гурван хийсвэр аргыг хэрэгжүүлнэ. Үеийн тоолуур нь өмнөх холболтын буцах дуудлага дэлгэцийг шинэчлэхээс сэргийлнэ.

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

## Бариж, Туршиж үзэх {#build-and-test}

Kotlin SDK README-д тайлбарласны дагуу `IROHA_NATIVE_LIBRARY_PATH`-д ижил эх кодоос бүтээсэн `connect_norito_bridge` сан, `IROHA_KOTLIN_FIXTURE_GEN_BIN`-д `kotlin-fixture-gen`-ийг зааж JVM тестүүдийг ажиллуулна уу; тэдгээргүйгээр native-аас хамааралтай тестүүд бүтэлгүйтнэ:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android үйлдвэрлэлийг бүтээгээрэй:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Одоогийн хамрах хүрээ {#current-coverage}

Kotlin SDK нь дараах зүйлийг агуулна:

- Norito кодчилол ба код тайлалт
- нэг протокол-стандарт данс болон хөрөнгийн хаягийн удирдлага
- үйлдлийн барилга, гарын үсэг зурах, оффлайн өгөгдлийн савнууд
- Torii HTTP, WebSocket, болон SSE үйлчлүүлэгчид
- олон гарын үсэг, захиалга, SoraFS, SORA Nexus, болон Холбоос загварууд
- Android түлхүүр хадгалах сан ба төхөөрөмжийн телеметри интеграцчлалууд
- Android офлайн QR, ойрхон, ба NFC тээвэрлэлт

[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)-г харж, модульд онцлогтой APIs болон яг барилгын командуудыг үзнэ үү.
