---
translation_locale: hy
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android եւ Java {#kotlin-android-and-java}

Գլխավոր էջ Kotlin SDK է ստանդարտ հաճախորդի փաթեթը JVM եւ Android Կենդանակերպի նշաններ `kotlin/` դաշտում Iroha պահեստային եւ բաժանված է հարթակի այնպես, որ պորտալ կոդը չի ձեռք բերել Android կախվածություն:

## Մոդուլներ {#modules}

|Արտֆակտ |Տիպը |Օգտագործել |
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm` |JAR |Pure Kotlin/JVM Norito, տվյալների մոդել, կրիպտո, գործարք, Torii եւ արձանագրության կոդ |
|`org.hyperledger.iroha.sdk:client-android` |AAR |Android ստեղնաշարի, սարքավորումների հեռաչափության եւ JNI աջակցությամբ հաճախորդների ինտեգրման |
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android` |AAR |Android անջատված դրամապանակի տրանսպորտ եւ ինտեգրում, որը կառուցվել է `client-android` |

Գործիքները դեռ չեն հրապարակվել Maven Central- ում: Կառուցեք եւ տեղականորեն հրապարակի՛ր դրանք փակված Iroha աղբյուրի վերանայման միջոցով.

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Այնուհետեւ ընտրեք միայն այն արվեստի գործարքը, որը անհրաժեշտ է ձեր դիմման համար.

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

`core-jvm` պարունակում է ոչ Android կախվածություններ: Android Client եւ keystore կոդը `client-android`, եւ օգտագործումը `kagemusha-wallet-android` համար Android-միայն անջատված դրամապանակի եւ JNI հոսում է:

## Kotlin եւ Java համատեղելիություն {#kotlin-and-java-compatibility}

Հանրային API-ն Kotlin-ին ուղղված է և Java-ից կանչողների համար կանոնական իրականացումն է. `core-jvm`-ում Java սկզբնական կոդով սպառողների թեստերն այն ուղղակիորեն ստուգում են։ `java/` ծառը պարունակում է կրկնօրինակ իրականացումներ, որոնք աստիճանաբար դուրս են բերվում և տեղափոխվում Kotlin մոդուլներ։ Նոր Android ինտեգրումները պետք է սկսվեն վերևում նշված Kotlin արտեֆակտներից։

Բոլորը Kotlin մոդուլների կիրառման JDK 8 API համատեղելիություն կազմման ժամանակ `-Xjdk-release=8`, չնայած կառուցման գործիքների շղթան ինքն է օգտագործում JDK 21. Մի օգտագործեք JDK 9+ APIs մինետ SDK կոդը:

## Փոխանցումներ և բլոկների հոսքեր Java-ում {#transfers-and-block-streams-in-java}

Java-ից անմիջապես օգտագործեք `core-jvm`։ `Ledger.transfer` մեթոդը պատրաստում է `1.25` միավորի փոխանցում։ Փոխանցեք սկզբնական ակտիվի նույնացուցիչը և ստացողի `I105` հասցեն։ Արդյունքը ներառեք գործարքի մեջ, ապա ստորագրեք և ուղարկեք այն։

`Ledger.watch` մեթոդն իրական ժամանակում տրամադրում է `Applied` իրադարձությունները JSON ձևաչափով։ Օգտագործեք `StreamingTransportExecutor` ունեցող հաճախորդ և ավարտելուց հետո փակեք հոսքը։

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

Ամբողջական բլոկների համար օգտագործեք `setWebSocketConnector`՝ իսկորոշված միակցիչով և `CanReadAllLedgerData` թույլտվությամբ։ Տրամադրեք դրական սկզբնական բարձրությամբ `BlockSubscriptionRequest` հարցում՝ Norito կանոնական, չսեղմված ձևաչափով։ Պատճենեք հատվածները, մինչև `last` արժեքը դառնա ճշմարիտ, ապա ձեր կոդեկով վերծանեք `BlockMessage` հաղորդագրությունը։ Ավարտելուց հետո փակեք աշխատաշրջանը։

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

Android-ում (API 26 և ավելի բարձր) հայտարարեք `android.permission.INTERNET` թույլտվությունը և իրականացրեք երեք վերացական մեթոդները։ Սերունդների հաշվիչը կանխում է նախորդ աշխատաշրջանի հետկանչներով էկրանի թարմացումը։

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

## Կառուցեք եւ փորձարկեք {#build-and-test}

Գործարկեք JVM թեստերը նույն սկզբնական կոդից կառուցված `connect_norito_bridge` գրադարանով `IROHA_NATIVE_LIBRARY_PATH`-ում և `kotlin-fixture-gen`-ով `IROHA_KOTLIN_FIXTURE_GEN_BIN`-ում, ինչպես նկարագրված է Kotlin SDK-ի README-ում. առանց դրանց բնիկ բաղադրիչներից կախված թեստերը ձախողվում են.

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Կառուցեք Android արվեստի գործիքները.

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Ներկայիս ծավալը {#current-coverage}

Kotlin SDK-ը ներառում է:

- Norito կոդավորում եւ կոդավորումը
- վարկային հաշիվների եւ ակտիվների հասցեների կառավարումը
- գործարքների կառուցում, ստորագրում եւ անջատված փաթեթներ
- Torii HTTP, WebSocket եւ SSE հաճախորդների
- Multisignature, բաժանորդագրություն, SoraFS, SORA Nexus եւ Connect մոդելներ
- Android առանցքային պահեստի եւ սարքի հեռաչափության ինտեգրումը
- Android անջատված QR, մոտակա եւ NFC տրանսպորտներ

Նայեք [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) մոդուլ-հատուկ APIs եւ ճշգրիտ կառուցման հրամանները:
