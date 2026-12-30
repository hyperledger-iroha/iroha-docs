---
translation_locale: ka
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android და ჯავა {#kotlin-android-and-java}

Kotlin SDK არის ჩვეულებრივი კლიენტის სტეიკი JVM და Android პროგრამებისთვის. იგი ცხოვრობს `kotlin/` ქვეშ Iroha საცავში და განკუთვნილია პლატფორმაზე, ასე რომ პორტაბილური კოდი არ იღებს დამოკიდებულებებს Android.

## მოდულები {#modules}

|არტეფაქტი |ტიპი |გამოყენება |
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm` |JAR |წმინდა Kotlin/JVM Norito, მონაცემთა მოდელი, კრიპტო, ტრანზაქცია, Torii და პროტოკოლის კოდი |
|`org.hyperledger.iroha.sdk:client-android` |AAR |Android საკვანძო შენახვის, მოწყობილობის ტელემეტრიისა და JNI მხარდაჭერილი კლიენტთა ინტეგრაციის |
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android` |AAR |Android ოფლაინ საფულის ტრანსპორტირება და ინტეგრაცია, რომელიც აგებულია `client-android`|

არტეფაქტები ჯერ არ არის გამოქვეყნებული Maven ცენტრალური. ააშენეთ და გამოაქვეყნეთ ისინი ადგილობრივად ჩაკეტილი Iroha წყარო რევიზიონიდან:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

შემდეგ აირჩიეთ მხოლოდ ის არტეფაქტი, რომელიც თქვენს განაცხადშია საჭირო:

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

`core-jvm` არ შეიცავს Android დამოკიდებულებებს. შეინახეთ Android კლიენტის კოდი და საკვანძო შენახვის კოდი `client-android` და გამოიყენეთ `kagemusha-wallet-android` მხოლოდ Android-ის ოფლაინ ქაღალდისთვის და JNI ნაკადებისთვის.

## Kotlin და Java-ს თავსებადობა {#kotlin-and-java-compatibility}

საჯარო API არის Kotlin-ზე ორიენტირებული და Java-დან გამომძახებლებისთვის კანონიკურ იმპლემენტაციას წარმოადგენს; `core-jvm`-ში Java-ის წყაროზე დაფუძნებული მომხმარებლის ტესტები მას პირდაპირ ამოწმებს. `java/` ხე შეიცავს დუბლირებულ იმპლემენტაციებს, რომლებიც ეტაპობრივად Kotlin-ის მოდულებში გადაიტანება და გაუქმდება. ახალი Android ინტეგრაციები ზემოთ მოცემული Kotlin არტეფაქტებით უნდა დაიწყოს.

ყველა Kotlin მოდულები აღსრულება JDK 8 API კომპილიტაციის დროს თავსებადობა `-Xjdk-release=8`, მიუხედავად იმისა, რომ მშენებლობის ინსტრუმენტების ჯაჭვი თავად იყენებს JDK 21. არ გამოიყენოთ JDK 9+ APIs დაწვრილებით SDK კოდი.

## გადარიცხვები და ბლოკების ნაკადები Java-ში {#transfers-and-block-streams-in-java}

Java-დან პირდაპირ გამოიყენეთ `core-jvm`. მეთოდი `Ledger.transfer` ამზადებს `1.25` ერთეულის გადარიცხვას. გადაეცით საწყისი აქტივის იდენტიფიკატორი და მიმღების `I105` მისამართი. შედეგი ჩართეთ ტრანზაქციაში, ხელი მოაწერეთ და გაგზავნეთ.

მეთოდი `Ledger.watch` რეალურ დროში გადმოსცემს `Applied` მოვლენებს JSON ფორმატში. გამოიყენეთ კლიენტი `StreamingTransportExecutor` კომპონენტით და დასრულებისას დახურეთ ნაკადი.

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

სრული ბლოკების მისაღებად გამოიყენეთ `setWebSocketConnector` ავთენტიფიცირებული კონექტორითა და `CanReadAllLedgerData` ნებართვით. მიუთითეთ დადებითი საწყისი სიმაღლე და გადაეცით `BlockSubscriptionRequest` შეუკუმშავი, კანონიკური Norito ფორმატით. დააკოპირეთ ფრაგმენტები, სანამ `last` ჭეშმარიტი გახდება, შემდეგ საკუთარი კოდეკით გაშიფრეთ `BlockMessage`. დასრულებისას დახურეთ სესია.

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

Android-ზე (API 26 ან უფრო ახალი) გამოაცხადეთ `android.permission.INTERNET` და განახორციელეთ სამივე აბსტრაქტული მეთოდი. თაობების მრიცხველი წინა სესიის უკუგამოძახებებს ეკრანის განახლების საშუალებას არ აძლევს.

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

## ააშენეთ და შეამოწმეთ {#build-and-test}

გაუშვით JVM ტესტები იმავე წყაროდან აგებული `connect_norito_bridge` ბიბლიოთეკით `IROHA_NATIVE_LIBRARY_PATH`-ში და `kotlin-fixture-gen`-ით `IROHA_KOTLIN_FIXTURE_GEN_BIN`-ში, როგორც ეს Kotlin SDK-ის README-შია აღწერილი; მათ გარეშე ნატიურ კომპონენტებზე დამოკიდებული ტესტები ვერ გაივლის:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

შექმნა Android არტეფაქტები:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## ამჟამინდელი მოცულობა {#current-coverage}

Kotlin SDK მოიცავს:

- Norito კოდირება და დეკოდირება
- კანონიკური ანგარიშის და აქტივების მისამართების მართვა
- ტრანზაქციების შექმნა, ხელმოწერა და ოფლაინ მონაცემთა კონტეინერები
- Torii HTTP, WebSocket და SSE კლიენტები
- მულტიხელმოწერით, აბონენტობით, SoraFS, SORA Nexus და Connect-ის მოდელებით
- Android საკვანძო შენახვისა და მოწყობილობის ტელემეტრიის ინტეგრაციები
- Android ოფლაინ QR, ახლომდებარე და NFC ტრანსპორტები

იხილეთ [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) მოდულის სპეციფიკური APIs და ზუსტი მშენებლობის ბრძანებებისათვის.
