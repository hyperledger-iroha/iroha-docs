---
translation_locale: az
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android və Java {#kotlin-android-and-java}

Kotlin SDK JVM və Android tətbiqləri üçün standart müştəri yığınıdır. O, Iroha deposunda `kotlin/` altında yerləşir və platformaya görə ayrılıb, beləliklə daşıya bilən kod Android asılılıqlarını əldə etmir.

## Modullar {#modules}

|Əşya|Növ|İstifadə et|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |Təmiz Kotlin/JVM Norito, məlumat modeli, kripto, əməliyyat, Torii, və protokol kodu|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android açar deposu, cihaz telemetrikası və JNI-dəstəklənən müştəri inteqrasiyaları |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android oflayn-ödəmə üsulu daşınması və `client-android` əsasında inteqrasiya|

Artefaktlar hələ Maven Central-a yayımlanmamışdır. Onları yerli olaraq pin edilmiş Iroha mənbə reviziyasından yaradıb yayımlayın:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Sonra yalnız tətbiqinizin ehtiyacı olan əsəri seçin:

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

`core-jvm` heç bir Android asılılıq ehtiva etmir. Android müştəri və keystore kodunu `client-android`-də saxlayın və Android-yalnız offline-çəkmə və JNI axınları üçün `kagemusha-wallet-android`-dən istifadə edin.

## Kotlin və Java Uyğunluğu {#kotlin-and-java-compatibility}

İctimai API Kotlin-birinci yanaşmaya əsaslanır və Java çağıranları üçün kanonik reallaşdırmadır; `core-jvm` daxilindəki Java mənbəli istehlakçı testləri onu birbaşa yoxlayır. `java/` ağacında Kotlin modullarına köçürülərək istifadədən çıxarılan təkrarlanan reallaşdırmalar saxlanılır. Yeni Android inteqrasiyalara yuxarıdakı Kotlin artefaktlarla başlamaq lazımdır.

Bütün Kotlin modulları tərtib zamanı `-Xjdk-release=8` ilə JDK 8 API uyğunluğunu təmin edir, baxmayaraq ki, quruluş alət zənciri özü JDK 21-dən istifadə edir. SDK kodunda JDK 9+ APIs-dan istifadə etməyin.

## Java ilə köçürmələr və blok axınları {#transfers-and-block-streams-in-java}

Java kodunda `core-jvm` modulundan birbaşa istifadə edin. `Ledger.transfer` metodu `1.25` vahidin köçürülməsini hazırlayır. Mənbə aktivinin identifikatorunu və alıcının `I105` ünvanını ötürün. Nəticəni əməliyyata daxil edin, sonra onu imzalayıb göndərin.

`Ledger.watch` metodu `Applied` hadisələrini real vaxtda JSON formatında çatdırır. `StreamingTransportExecutor` olan müştəridən istifadə edin və iş bitəndə axını bağlayın.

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

Tam blokları almaq üçün `setWebSocketConnector` metodunu kimliyi təsdiqlənmiş birləşdirici və `CanReadAllLedgerData` icazəsi ilə istifadə edin. Başlanğıc hündürlüyü müsbət olan `BlockSubscriptionRequest` sorğusunu sıxılmamış kanonik Norito formatında ötürün. `last` doğru olana qədər hissələri köçürün, sonra `BlockMessage` mesajını öz kodekinizlə dekodlaşdırın. İş bitəndə sessiyanı bağlayın.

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

Android-də (API 26 və yuxarı) `android.permission.INTERNET` icazəsini elan edin və üç mücərrəd metodu həyata keçirin. Nəsil sayğacı əvvəlki sessiyadan gələn geri çağırışların ekranı yeniləməsinə mane olur.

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

## Yarat və Test et {#build-and-test}

Kotlin SDK README faylında təsvir edildiyi kimi, JVM testlərini `IROHA_NATIVE_LIBRARY_PATH` içində eyni mənbədən yığılmış `connect_norito_bridge` kitabxanası və `IROHA_KOTLIN_FIXTURE_GEN_BIN` içində `kotlin-fixture-gen` ilə işə salın; onlar olmadan yerli koddan asılı testlər uğursuz olur:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android artefaktlarını qurun:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Cari Əhatə {#current-coverage}

Kotlin SDK daxil edir:

- Norito kodlaşdırma və dekodlaşdırma
- tək protokol-standart hesab və aktiv ünvanlarının idarə olunması
- əməliyyatın yaradılması, imzalanması və oflayn məlumat konteynerləri
- Torii HTTP, WebSocket və SSE müştərilər
- çox imzalı, abunəlik, SoraFS, SORA Nexus və Connect modelləri
- Android keystore və cihaz telemetriya inteqrasiyaları
- Android oflayn QR, Yaxınlıqda və NFC daşımalar

Modul-əlaqəli APIs və dəqiq qurulum əmrləri üçün [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)-a baxın.
