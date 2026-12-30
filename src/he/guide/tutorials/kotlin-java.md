---
translation_locale: he
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android, וJava {#kotlin-android-and-java}

Kotlin SDK הוא סטק הלקוח המקובל עבור יישומים של JVM ו Android. הוא חי תחת `kotlin/` במחסן של Iroha והוא מחולק על ידי פלטפורמה, כך שקוד נייד לא מקבל תלויות ב Android.

## מודולים {#modules}

|ארטיפקט|סוג |השתמש|
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm` |JAR |טהור Kotlin/JVM Norito, מודל נתונים, קריפטו, עסקאות, Torii וקוד פרוטוקול |
|`org.hyperledger.iroha.sdk:client-android` |AAR |Android אחסון מפתח, טלמטריה של מכשיר ואינטגרציות לקוחות תומכות ב- JNI |
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android` |AAR |Android הניתוחים והאינטגרציה של ארנקים מקוונים המבוססים על `client-android` |

הארטפקטים עדיין לא פורסמו למאוון סנטרל. לבנות ולפרסם אותם מקומו מתוך העדכון המקור Iroha:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

אז בחר רק את הארטפקט שאתה צריך בקשתך:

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

`core-jvm` לא מכיל Android תלויות. Android קוד הלקוח ומחסור המפתח `client-android`, ושימוש `kagemusha-wallet-android` עבור Android-רק ארנק מקוון ו JNI זורמים.

## תאימות Kotlin ו-Java {#kotlin-and-java-compatibility}

ה־API הציבורי מיועד בראש ובראשונה ל־Kotlin, והוא המימוש הקנוני עבור מתקשרים מ־Java; בדיקות צרכנים בקוד מקור Java בתוך `core-jvm` מפעילות אותו ישירות. העץ `java/` מכיל מימושים כפולים שנמצאים בתהליך הוצאה משימוש ושילוב במודולי Kotlin. אינטגרציות Android חדשות צריכות להתחיל בתוצרי Kotlin שלמעלה.

כולם. Kotlin מודולים אימונים JDK 8 API תאימות בזמן הקבלה עם `-Xjdk-release=8`, למרות שרשרת הכלים של הבנייה עצמה משתמשת JDK 21. לא להשתמש JDK 9+ APIs ב SDK קוד.

## העברות וזרמי בלוקים ב־Java {#transfers-and-block-streams-in-java}

אפשר להשתמש ב־`core-jvm` ישירות מתוך Java. הפונקציה `Ledger.transfer` מכינה העברה של `1.25` יחידות. העבירו את מזהה נכס המקור ואת כתובת ה־`I105` של הנמען. שלבו את התוצאה בעסקה, חתמו עליה ושלחו אותה.

הפונקציה `Ledger.watch` מעבירה אירועי `Applied` בזמן אמת בפורמט JSON. השתמשו בלקוח עם `StreamingTransportExecutor` וסגרו את הזרם בסיום.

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

לקבלת בלוקים שלמים, השתמשו ב־`setWebSocketConnector` עם מחבר מאומת והרשאת `CanReadAllLedgerData`. ספקו בקשת `BlockSubscriptionRequest` בפורמט Norito קנוני ללא דחיסה עם גובה התחלתי חיובי. העתיקו את המקטעים עד שערך `last` יהיה אמת, ואז פענחו את `BlockMessage` בעזרת המקודד שלכם. בסיום סגרו את החיבור.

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

ב־Android (רמת API 26 ומעלה), הצהירו על `android.permission.INTERNET` וממשו את שלוש המתודות המופשטות. מונה הדורות מונע מפעולות חוזרות של חיבור קודם לעדכן את המסך.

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

## בנייה וניסוי {#build-and-test}

הריצו את בדיקות ה־JVM עם הספרייה `connect_norito_bridge` שנבנתה מאותו מקור ב־`IROHA_NATIVE_LIBRARY_PATH` ועם `kotlin-fixture-gen` ב־`IROHA_KOTLIN_FIXTURE_GEN_BIN`, כמתואר ב־README של Kotlin SDK; בלעדיהם הבדיקות התלויות ברכיבים מקוריים נכשלות:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

תבנה את האריפקטים Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## הכיסוי הנוכחי {#current-coverage}

ה- Kotlin SDK כולל:

- Norito קוד ודיקודינג
- ניהול חשבונות קנוניים וכתובת נכסים
- בניית עסקאות, חתימה ומעטפות לא מקוונות
- לקוחות Torii HTTP, WebSocket, ו SSE
- דוגמאות של חתימה מרובה, מחתום, SoraFS, SORA Nexus ו- Connect
- Android אינטגרציות טלמטריה של מחסן מפתח ומכשיר
- Android תחבורה מקוונת QR, קרובה NFC

לפרטים על APIs ייעודיים לכל מודול ועל פקודות הבנייה המדויקות, ראו [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md).
