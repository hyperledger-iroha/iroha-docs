---
translation_locale: uz
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android, va Java {#kotlin-android-and-java}

Kotlin SDK JVM va Android ilovalari uchun standart mijoz steki hisoblanadi. U Iroha repozitoriyasidagi `kotlin/` ostida joylashgan va platforma bo‘yicha ajratilgan, shuning uchun ko‘chma kod Android bog‘liqliklarini olmaydi.

## Modullar {#modules}

|Artefakt|Tur|Foydalanish|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |Pure Kotlin/JVM Norito, ma'lumot modeli, kripto, tranzaksiya, Torii, va protokol kodi|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android kalitlar ombori, qurilma telemetriyasi va JNI-qo‘llab-quvvatlangan mijoz integratsiyalari|
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android offline hamyon tashish va `client-android` asosida qurilgan integratsiya|

Artefaktlar hali Maven Central-ga e'lon qilinmagan. Ularni mahalliy ravishda pinned Iroha manba revizionidan tuzing va e'lon qiling:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

So‘ngra faqat ilovangizga kerak bo‘lgan artefaktni tanlang:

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

`core-jvm` hech qanday Android bog‘liqliklarini o‘z ichiga olmaydi. Android mijoz va kalit saqlash kodini `client-android`da saqlang, va `kagemusha-wallet-android`ni faqat Android-offline hamyon va JNI oqimlari uchun ishlating.

## Kotlin va Java mosligi {#kotlin-and-java-compatibility}

Ochiq API avvalo Kotlin uchun mo‘ljallangan va Java chaqiruvchilari uchun kanonik amalga oshirish hisoblanadi; `core-jvm` dagi Java manba kodli iste’molchi testlari uni bevosita tekshiradi. `java/` daraxtida Kotlin modullariga ko‘chirilib, iste’moldan chiqarilayotgan takroriy amalga oshirishlar joylashgan. Yangi Android integratsiyalari yuqoridagi Kotlin artefaktlaridan boshlanishi kerak.

Barcha Kotlin modullar kompilyatsiya vaqtida `-Xjdk-release=8` bilan JDK 8 API mosligini ta’minlaydi, garchi qurilish vositalari o‘zi JDK 21 ni ishlatsa ham. SDK kodida JDK 9+ APIs dan foydalanmang.

## Java orqali oʻtkazmalar va bloklar oqimi {#transfers-and-block-streams-in-java}

Java kodida `core-jvm` modulidan bevosita foydalaning. `Ledger.transfer` usuli `1.25` birlikni oʻtkazishga tayyorlaydi. Manba aktivining identifikatori va oluvchining `I105` manzilini bering. Natijani tranzaksiyaga qoʻshing, soʻng uni imzolab yuboring.

`Ledger.watch` usuli `Applied` hodisalarini real vaqtda JSON formatida yetkazadi. `StreamingTransportExecutor` bilan jihozlangan mijozdan foydalaning va ish tugagach oqimni yoping.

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

Toʻliq bloklarni olish uchun `setWebSocketConnector` usulidan autentifikatsiyadan oʻtgan ulagich va `CanReadAllLedgerData` ruxsati bilan foydalaning. Boshlangʻich balandligi musbat boʻlgan `BlockSubscriptionRequest` soʻrovini siqilmagan kanonik Norito formatida bering. `last` rost boʻlguncha boʻlaklarni nusxalang, keyin `BlockMessage` xabarini oʻz kodekingiz bilan dekodlang. Ish tugagach seansni yoping.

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

Android tizimida (API 26 yoki yuqori) `android.permission.INTERNET` ruxsatini eʼlon qiling va uchta mavhum usulni amalga oshiring. Avlod hisoblagichi oldingi seansga tegishli qayta chaqiruvlarning ekranni yangilashiga yoʻl qoʻymaydi.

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

## Qurish va Sinash {#build-and-test}

JVM testlarini Kotlin SDK README da tavsiflanganidek, `IROHA_NATIVE_LIBRARY_PATH` da shu manbadan yig‘ilgan `connect_norito_bridge` kutubxonasi va `IROHA_KOTLIN_FIXTURE_GEN_BIN` da `kotlin-fixture-gen` bilan ishga tushiring; ularsiz nativ kodga bog‘liq testlar muvaffaqiyatsiz tugaydi:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android artifaktlarni yarating:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Joriy qamrov {#current-coverage}

Kotlin SDK quyidagilarni o'z ichiga oladi:

- Norito kodlash va dekodlash
- kanonik hisob va aktiv manzilini boshqarish
- operatsiya qurilishi, imzolash va oflayn ma’lumot konteynerlari
- Torii HTTP, WebSocket, va SSE mijozlar
- ko‘p imzo, obuna, SoraFS, SORA Nexus, va Connect modellari
- Android keystore va qurilma telemetriya integratsiyalari
- Android oflayn QR, Yaqinida, va NFC transportlar

Modulga xos APIs va aniq qurilish buyruqlari uchun [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)ni ko'ring.
