---
translation_locale: my
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin၊ Android နှင့် Java {#kotlin-android-and-java}

Kotlin SDK သည် JVM နှင့် Android အက်ပ်များအတွက် ပုံမှန် client နည်းပညာအစုဖြစ်သည်။ Iroha သိုလှောင်ရုံ၏ `kotlin/` အောက်တွင် ရှိပြီး အခြားပလက်ဖောင်းသို့ ရွှေ့နိုင်သောကုဒ်ထဲသို့ Android မှီခိုမှုများ မဝင်စေရန် ပလက်ဖောင်းအလိုက် ခွဲထားသည်။

## မော်ဂျူးများ {#modules}

|အနုပညာပစ္စည်း |အမျိုးအစား|အသုံးပြုခြင်း |
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm` |JAR |Pure Kotlin/JVM Norito, data model, crypto, transaction, Torii နဲ့ ပရိုတိုကောဒ် |
|`org.hyperledger.iroha.sdk:client-android` |AAR |Android keystore, device telemetry နဲ့ JNI ထောက်ပံ့ထားတဲ့ client integration တွေကို |
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android` |AAR |Android `client-android` ကို အခြေခံပြီး Offline Wallet သယ်ယူပို့ဆောင်ရေးနှင့် ပေါင်းစပ်ခြင်း |

ဒီလက်ရာတွေကို Maven Central မှာ မထုတ်ဝေသေးပါဘူး။ ပိတ်ထားတဲ့ Iroha အရင်းအမြစ် ပြင်ဆင်ချက်ကနေ ဒေသတွင်းမှာ တည်ဆောက်ပြီး ထုတ်ဝေပါ။

```bash
cd kotlin
./gradlew publishToMavenLocal
```

အဲဒီနောက်မှာ သင့်ရဲ့ လျှောက်လွှာအတွက် လိုအပ်တဲ့ လက်ရာပစ္စည်းကိုသာ ရွေးချယ်ပါ။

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

`core-jvm` မပါပါဘူး။ Android အမှီအခိုကင်းမှုကို ထိန်းထားပါ။ Android client နဲ့ keystore ကိုဒ်ကို `client-android`, အသုံးပြုခြင်း `kagemusha-wallet-android` အတွက် Android- အွန်လိုင်းပိုက်ဆံအိတ်ကိုသာသုံးပြီး JNI စီးဆင်းပါတယ်။

## Kotlin နှင့် Java Compatibility {#kotlin-and-java-compatibility}

အများသုံး API သည် Kotlin ကို ဦးစားပေးပြီး Java ခေါ်ဆိုသူများအတွက် စံ အကောင်အထည်ဖော်မှု ဖြစ်သည်။ `core-jvm` ရှိ Java ရင်းမြစ်ကုဒ်ဖြင့်ရေးထားသော အသုံးပြုသူ စမ်းသပ်မှုများက ၎င်းကို တိုက်ရိုက် စမ်းသပ်သည်။ `java/` tree တွင် Kotlin module များထဲသို့ ပေါင်းထည့်ကာ ရပ်ဆိုင်းနေဆဲဖြစ်သော ထပ်နေသည့် အကောင်အထည်ဖော်မှုများ ရှိသည်။ Android ပေါင်းစည်းမှုအသစ်များသည် အထက်ပါ Kotlin artifact များဖြင့် စတင်သင့်သည်။

အားလုံး Kotlin မော်ဂျူးများအား ထိန်းချုပ် JDK 8 API compile အချိန်မှာ Compatibility ကို `-Xjdk-release=8`, ဆောက်လုပ်ရေး toolchain ကိုကိုယ်၌အသုံးပြုသော်လည်း JDK (၂၁) မသုံးပါ။ JDK 9+ APIs အထဲမှာ SDK ကုဒ်။

## Java ဖြင့် ပိုင်ဆိုင်မှုလွှဲခြင်းနှင့် ဘလောက်များ ဆက်တိုက်လက်ခံခြင်း {#transfers-and-block-streams-in-java}

Java မှ `core-jvm` ကို တိုက်ရိုက်သုံးပါ။ `Ledger.transfer` က ယူနစ် `1.25` လွှဲရန် ပြင်ဆင်ပေးသည်။ မူလပိုင်ဆိုင်မှု၏ အမှတ်အသားနှင့် လက်ခံသူ၏ `I105` လိပ်စာကို ပေးပါ။ ရလဒ်ကို အရောင်းအဝယ်တွင် ထည့်ပြီး လက်မှတ်ထိုးကာ ပို့ပါ။

`Ledger.watch` က `Applied` ဖြစ်ရပ်များကို ဖြစ်ပေါ်ချိန်တွင် JSON ဖြင့် ပေးပို့သည်။ `StreamingTransportExecutor` ပါသည့် ကလိုင်းယင့်ကို သုံးပြီး ပြီးဆုံးပါက ဒေတာစီးကြောင်းကို ပိတ်ပါ။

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

ဘလောက်အပြည့်ရရန် အထောက်အထားစစ်ပြီးသော ချိတ်ဆက်ကိရိယာနှင့် `CanReadAllLedgerData` ခွင့်ပြုချက်ကို အသုံးပြု၍ `setWebSocketConnector` ကို ခေါ်ပါ။ သုညထက်ကြီးသော စတင်အမြင့်ကို သတ်မှတ်ပြီး ချုံ့မထားသော စံ Norito ပုံစံဖြင့် `BlockSubscriptionRequest` ကို ပေးပါ။ `last` မှန်သည်အထိ အပိုင်းများကို ကူးပြီး မိမိ၏ ကုဒ်ဖြည်ကိရိယာဖြင့် `BlockMessage` ကို ကုဒ်ဖြည်ပါ။ ပြီးလျှင် ချိတ်ဆက်မှုကို ပိတ်ပါ။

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

Android (API 26 နှင့်အထက်) တွင် `android.permission.INTERNET` ကို ကြေညာပြီး အကောင်အထည်ဖော်ရန် ကျန်သည့် မက်သဒ်သုံးခုကို ရေးပါ။ အဆက်နံပါတ်က ယခင်ချိတ်ဆက်မှုမှ ပြန်ခေါ်လုပ်ဆောင်ချက်များကြောင့် မျက်နှာပြင် ပြောင်းသွားခြင်းကို တားဆီးသည်။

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

## တည်ဆောက်ခြင်းနှင့် စမ်းသပ်ခြင်း {#build-and-test}

Kotlin SDK README တွင် ဖော်ပြထားသည့်အတိုင်း `IROHA_NATIVE_LIBRARY_PATH` တွင် ရင်းမြစ်တူ `connect_norito_bridge` library နှင့် `IROHA_KOTLIN_FIXTURE_GEN_BIN` တွင် `kotlin-fixture-gen` ကို ထားရှိပြီး JVM စမ်းသပ်မှုများကို လုပ်ဆောင်ပါ။ ၎င်းတို့ မရှိပါက native ကို မှီခိုသော စမ်းသပ်မှုများ ကျရှုံးမည်:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android လက်ရာတွေကို ဆောက်လုပ်ပါ။

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## လက်ရှိအကာအကွယ် {#current-coverage}

Kotlin SDK တွင် အောက်ပါအချက်များပါဝင်သည် -

- Norito ကုဒ်သွင်းခြင်းနှင့် ကုဒ်ဖော်ထုတ်ခြင်း
- Single Protocol Standard Account နဲ့ Asset Address ကို စီမံခန့်ခွဲမှု
- Transaction building၊ signing နဲ့ offline data containers တွေကို
- Torii HTTP၊ WebSocket နှင့် SSE ဝန်ထမ်းများ
- multisignature, subscription, SoraFS, SORA Nexus နှင့် Connect ပုံစံများ
- Android key store နှင့် device telemetry integration များ
- Android အွန်လိုင်း QR၊ နီးစပ်ရာနှင့် NFC သယ်ယူပို့ဆောင်ရေး

မော်ဂျူးအလိုက် APIs နှင့် တည်ဆောက်ရေးကွန်မန်းအတိအကျများအတွက် [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) ကို ကြည့်ပါ။
