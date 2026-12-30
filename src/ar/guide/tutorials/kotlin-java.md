---
translation_locale: ar
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin، Android، وجافا {#kotlin-android-and-java}

Kotlin SDK هو الكومة الافتراضية للعميل لتطبيقات JVM و Android. يقع تحت `kotlin/` في مستودع Iroha ويتم تقسيمه حسب النظام الأساسي بحيث لا يكتسب الكود القابل للنقل تبعيات Android.

## الوحدات {#modules}

|تحفة أثرية|اكتب|استخدم|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |النقي Kotlin/JVM Norito، نموذج البيانات، التشفير، المعاملة، Torii، وكود البروتوكول|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android مخزن المفاتيح، قياس بيانات الجهاز، ودمج العملاء المدعوم بـ JNI|
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android محفظة غير متصلة بالنقل والتكامل مبنية على `client-android` |

لم يتم نشر القطع الأثرية بعد على Maven Central. قم ببنائها ونشرها محليًا من نسخة المصدر المثبتة Iroha:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

ثم اختر الأداة التي يحتاجها تطبيقك فقط:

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

`core-jvm` لا يحتوي على أي تبعيات لـ Android. احتفظ برمز العميل ومخزن المفاتيح Android في `client-android`، واستخدم `kagemusha-wallet-android` لتدفقات المحفظة غير المتصلة والعمليات الخاصة بـ Android-only و JNI.

## Kotlin والتوافق مع جافا {#kotlin-and-java-compatibility}

واجهة API العامة تضع Kotlin أولًا، وهي التنفيذ القياسي للمستدعين من Java؛ وتختبرها مباشرةً اختباراتُ المستهلكين المكتوبة بمصدر Java في `core-jvm`. وتحتوي شجرة `java/` على تنفيذات مكررة يجري سحبها لصالح وحدات Kotlin. يجب أن تبدأ التكاملات الجديدة لـ Android بعناصر Kotlin المذكورة أعلاه.

جميع وحدات Kotlin تفرض توافق JDK 8 API في وقت التجميع مع `-Xjdk-release=8`، على الرغم من أن سلسلة أدوات البناء نفسها تستخدم JDK 21. لا تستخدم JDK 9+ APIs في كود SDK.

## التحويلات وتدفقات الكتل في Java {#transfers-and-block-streams-in-java}

استخدم `core-jvm` مباشرة من Java. تجهز الدالة `Ledger.transfer` تحويلاً بمقدار `1.25` وحدة. مرّر معرّف الأصل المصدر وعنوان المستلم بصيغة `I105`. أدرج النتيجة في معاملة ثم وقّعها وأرسلها.

ترسل `Ledger.watch` أحداث `Applied` مباشرة بصيغة JSON. استخدم عميلاً مزودًا بـ `StreamingTransportExecutor` وأغلق التدفق عند الانتهاء.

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

لتلقّي الكتل الكاملة، استخدم `setWebSocketConnector` مع موصّل موثّق وإذن `CanReadAllLedgerData`. قدّم طلب `BlockSubscriptionRequest` بترميز Norito القياسي غير المضغوط مع ارتفاع بداية موجب. انسخ الأجزاء حتى تصبح قيمة `last` صحيحة، ثم فكّ ترميز `BlockMessage` باستخدام برنامج الترميز الخاص بك. أغلق الجلسة عند الانتهاء.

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

على Android (مستوى API ‏26 فأعلى)، أعلن الإذن `android.permission.INTERNET` ونفّذ الأساليب المجردة الثلاثة. يمنع عدّاد الأجيال استدعاءات الجلسة السابقة من تحديث الشاشة.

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

## بناء واختبار {#build-and-test}

شغّل اختبارات JVM باستخدام مكتبة `connect_norito_bridge` المبنية من المصدر نفسه في `IROHA_NATIVE_LIBRARY_PATH` و`kotlin-fixture-gen` في `IROHA_KOTLIN_FIXTURE_GEN_BIN`، كما هو موضح في README الخاص بـ Kotlin SDK؛ فبدونهما تفشل الاختبارات المعتمدة على المكونات الأصلية:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

قم ببناء القطع الأثرية Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## التغطية الحالية {#current-coverage}

يشمل Kotlin SDK:

- Norito الترميز وفك الترميز
- المعالجة القياسية للحساب والعناوين الأصلية للأصول
- بناء المعاملة، التوقيع، وحاويات البيانات غير المتصلة بالإنترنت
- عملاء Torii HTTP، WebSocket، و SSE
- نماذج التوقيع المتعدد، الاشتراك، SoraFS، SORA Nexus، وConnect
- Android تكاملات مخزن المفاتيح وتليمتري الجهاز
- Android غير متصل QR، بالقرب من، و NFC وسائل النقل

انظر إلى [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) للحصول على APIs الخاص بالوحدة وأوامر البناء الدقيقة.
