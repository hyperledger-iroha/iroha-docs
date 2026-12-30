---
translation_locale: my
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin၊ Android နှင့် Java {#kotlin-android-and-java}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK သည် JVM နှင့် Android အက်ပ်များအတွက် မူလသတ်မှတ်ထားသည့် ကလိုင်းယင့်ဆော့ဖ်ဝဲအစု ဖြစ်သည်။ Iroha ကုဒ်သိုလှောင်ရာ၏ `kotlin/` အောက်တွင် ရှိပြီး စနစ်အမျိုးမျိုးတွင် သုံးနိုင်သည့် ကုဒ်က Android အစိတ်အပိုင်းများကို မှီခိုစရာမလိုအောင် ပလက်ဖောင်းအလိုက် ခွဲထားသည်။

ဆာဗာ သို့မဟုတ် Android အက်ပ်မှ လယ်ဂျာအခြေအနေ ဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တည်ဆောက်၍ လက်မှတ်ထိုးရန်၊ အပြီးသတ်အတည်ပြုမှုကို စောင့်ရန်နှင့် ဖြစ်ရပ်များ ဆက်တိုက်ရယူရန် ၎င်းကို သုံးပါ။

## မော်ဂျူးများ {#modules}

| တည်ဆောက်ရရှိသည့် ဖိုင် | အမျိုးအစား | အသုံးပြုပုံ |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Kotlin/JVM သက်သက်ဖြင့် ရေးထားသည့် Norito၊ ဒေတာမော်ဒယ်၊ ကုဒ်ဝှက်စနစ်၊ ထရန်ဇက်ရှင်၊ Torii နှင့် ပရိုတိုကောဆိုင်ရာ ကုဒ် |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android ကီးသိုလှောင်ရာ၊ စက်အတွက် အဝေးမှ စုဆောင်းသည့် လည်ပတ်မှုဒေတာနှင့် JNI ကို အခြေခံသည့် ကလိုင်းယင့် ထည့်သွင်းချိတ်ဆက်မှုများ |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha အော့ဖ်လိုင်းဝေါလက်အတွက် Android ကီးသိုလှောင်မှုနှင့် အရန်မိတ္တူ စည်းမျဉ်းများ |

ထုတ်ပေးထားသည့် ဖိုင်များကို Maven Central တွင် မဖြန့်ချိရသေးပါ။ သတ်မှတ်ထားသည့် Iroha မူရင်းကုဒ်မူကွဲမှ စက်တွင်း၌ တည်ဆောက်ဖြန့်ချိပါ။ တည်ဆောက်ရန် JDK 21 လိုအပ်သည်။ JVM အက်ပ်အတွက် စနစ်အမျိုးမျိုးတွင် သုံးနိုင်သည့် မော်ဂျူးကိုသာ ဖြန့်ချိပါ။

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android မော်ဂျူးများအတွက် Android SDK နှင့် [တည်ဆောက်ခြင်းနှင့် စမ်းသပ်ခြင်း](#build-and-test) ပါ စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီများလည်း လိုအပ်သည်။ ၎င်းတို့ အသင့်ဖြစ်လျှင် မော်ဂျူးအားလုံး ဖြန့်ချိပါ။

```bash
./gradlew publishToMavenLocal
```

ထို့နောက် အက်ပ်အတွက် လိုအပ်သည့် ဖိုင်တစ်ခုတည်းကိုသာ ရွေးပါ:

```kotlin
repositories {
    mavenLocal()
    mavenCentral()
}

dependencies {
    implementation("org.hyperledger.iroha.sdk:core-jvm:0.1.0")
    // Android client features:
    // implementation("org.hyperledger.iroha.sdk:client-android:0.1.0")
    // Android Kagemusha wallet key storage:
    // implementation("org.hyperledger.iroha.sdk:kagemusha-wallet-android:0.1.0")
}
```

`core-jvm` သည် Android အစိတ်အပိုင်းများကို မှီခိုခြင်း မရှိပါ။ Android ကလိုင်းယင့်နှင့် ကီးသိုလှောင်ရေးကုဒ်ကို `client-android` တွင် ထားပြီး `kagemusha-wallet-android` ကို Kagemusha ဝေါလက်ပါသည့် အက်ပ်တွင်သာ သုံးပါ။

`client-android` အတွက် Android API အဆင့် 24 သို့မဟုတ် နောက်ပိုင်း လိုသည်။ `kagemusha-wallet-android` အတွက် API အဆင့် 26 သို့မဟုတ် နောက်ပိုင်း လိုသည်။

### စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီ {#native-library}

အများသုံးကီးမှ အကောင့် ID ဖန်တီးခြင်း၊ ML-DSA ဖြင့် လက်မှတ်ထိုးခြင်းနှင့် လျှို့ဝှက်ထားသော သက်သေများအတွက် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီ `connect_norito_bridge` ကို ခေါ်သုံးသည်။ Android အတွက် ထုတ်ပေးသည့်ဖိုင်တွင် ၎င်းပါဝင်သည်။ JVM ပေါ်၌ ကုဒ်သိုလှောင်ရာ အမြစ်ဖိုင်တွဲမှ သတ်မှတ်ထားသည့် Rust ကိရိယာအစုဖြင့် ၎င်းကို တည်ဆောက်ပြီး ၎င်း၏ ဖိုင်တွဲကို လမ်းကြောင်းအပြည့်အစုံဖြင့် ပေးပါ။

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

လိုက်ဘရီမရှိလျှင် ဤခေါ်သုံးမှုများ မအောင်မြင်ဘဲ `ERR_NATIVE_BRIDGE_UNAVAILABLE` ပြသည်။

## အမြန်စတင်ခြင်း {#quickstart}

နမူနာများက [စက်တွင်းကွန်ရက် ပြင်ဆင်ခြင်း](/my/guide/tutorials/index.md#prepare-a-local-network) ပါ ပတ်ဝန်းကျင်ကိန်းရှင်များကို ဖတ်သည်။ Java 15 သို့မဟုတ် နောက်ပိုင်းလိုသည့် စံ Java API ဖြင့် Ed25519 ကီးကို ဖတ်တင်သည်။

### ချိတ်ဆက်ခြင်း {#connect}

```kotlin
import java.net.URI
import java.security.KeyFactory
import java.security.spec.PKCS8EncodedKeySpec
import java.security.spec.X509EncodedKeySpec
import org.hyperledger.iroha.sdk.address.AccountAddress
import org.hyperledger.iroha.sdk.client.ClientConfig
import org.hyperledger.iroha.sdk.client.HttpClientTransport
import org.hyperledger.iroha.sdk.client.LocalSigningContext
import org.hyperledger.iroha.sdk.core.model.NetworkId
import org.hyperledger.iroha.sdk.crypto.Ed25519Signer

fun env(name: String): String = System.getenv(name) ?: error("Set $name")

fun hex(text: String): ByteArray =
    text.chunked(2).map { it.toInt(16).toByte() }.toByteArray()

// The prefixes wrap the raw keys in the PKCS#8 and X.509 formats that Java reads.
val keys = KeyFactory.getInstance("Ed25519")
val privateKey = keys.generatePrivate(
    PKCS8EncodedKeySpec(
        hex("302e020100300506032b657004220420") + hex(env("IROHA_PRIVATE_KEY_HEX")),
    ),
)
val publicKey = keys.generatePublic(
    X509EncodedKeySpec(hex("302a300506032b6570032100") + hex(env("IROHA_PUBLIC_KEY_HEX"))),
)

val signer = Ed25519Signer(privateKey, publicKey)
val networkId = NetworkId.parse(env("IROHA_NETWORK_ID"))
val chainDiscriminant = 753
val accountId = AccountAddress
    .fromAccount(signer.publicKey(), "ed25519")
    .toI105(chainDiscriminant)

val client = HttpClientTransport.createDefault(
    ClientConfig.builder()
        .setBaseUri(URI(env("IROHA_TORII_URL")))
        .setLocalSigningContext(LocalSigningContext(networkId))
        .setAllowLocalDevelopmentHttp(true) // Only for http:// on a local network.
        .build(),
)
```

`chainDiscriminant` သည် ကွန်ရက်၏ လိပ်စာရှေ့ဆက်ကိန်း ဖြစ်သည်။ မူလသတ်မှတ်ချက်မှာ 753 ဖြစ်ပြီး Taira တွင် 369 ဖြစ်သည်။ `HttpClientTransport` က `AutoCloseable` ကို အကောင်အထည်ဖော်ထားသည်။ အက်ပ်ရပ်ချိန်တွင် ၎င်းကို ပိတ်ပါ။

Android တွင် ကီးဖန်တီးခြင်းနှင့် သိမ်းထားခြင်းကို `IrohaKeyManager` အား လုပ်ဆောင်စေပါ။ `signerForAlias` က Android Keystore ရှိ ကီးတစ်ခုအတွက် `Signer` ကို ပြန်ပေးသည်။

### ဖတ်ရှုခြင်း {#read}

```kotlin
import org.hyperledger.iroha.sdk.query.field
import org.hyperledger.iroha.sdk.query.listQuery

client.accountAssets(accountId).iterate().use { balances ->
    for (balance in balances) println("${balance.asset} ${balance.quantity}")
}

val page = client.accountAssets(accountId).page(
    listQuery {
        filter(field("asset") eq env("IROHA_ASSET_DEFINITION"))
        limit(10)
    },
).join()
println(page.items.firstOrNull()?.quantity)
```

`page` က စာမျက်နှာတစ်ခု ဖတ်သည်။ `iterate` က နေရာညွှန်ကိန်းအတိုင်း လိုက်ဖတ်ပြီး `close()` က လုပ်ဆောင်နေဆဲ တောင်းဆိုချက်ကို ပယ်ဖျက်သည်။ ပမာဏများမှာ တိကျသည့် `BigDecimal` တန်ဖိုးများ ဖြစ်သည်။ `domains`၊ `accounts`၊ `assetDefinitions`၊ `nfts`၊ `rwas`၊ `transactions`၊ `accountTransactions(id)` နှင့် အခြားဒေတာအစုများလည်း အလားတူ အလုပ်လုပ်သည်။

### တင်သွင်းခြင်းနှင့် အတည်ပြုခြင်း {#submit-and-confirm}

```kotlin
import org.hyperledger.iroha.sdk.client.PipelineStatusOptions
import org.hyperledger.iroha.sdk.core.model.Executable
import org.hyperledger.iroha.sdk.core.model.FeeChargeKind
import org.hyperledger.iroha.sdk.core.model.FeeChargeLimit
import org.hyperledger.iroha.sdk.core.model.FeePaymentIntent
import org.hyperledger.iroha.sdk.core.model.TransactionPayload
import org.hyperledger.iroha.sdk.core.model.instructions.TransferWirePayloadEncoder
import org.hyperledger.iroha.sdk.tx.SignedTransactionHasher
import org.hyperledger.iroha.sdk.tx.TransactionBuilder
import org.hyperledger.iroha.sdk.tx.norito.NoritoJavaCodecAdapter

val definition = env("IROHA_ASSET_DEFINITION")
val transfer = TransferWirePayloadEncoder.encodeAssetTransfer(
    "$definition#$accountId",
    "1",
    env("IROHA_RECIPIENT"),
)

val payload = TransactionPayload(
    networkId = networkId,
    authority = accountId,
    executable = Executable.instructions(listOf(transfer)),
    // Pay at most 1 XOR. The network charges only the computed fee.
    feePayment = FeePaymentIntent.authority(
        listOf(FeeChargeLimit(FeeChargeKind.NEXUS, "6TEAJqbb8oEPmLncoNiMRbLEK6tw", "1")),
    ),
)

val signed = TransactionBuilder(NoritoJavaCodecAdapter(chainDiscriminant))
    .encodeAndSign(payload, signer)
val hash = SignedTransactionHasher.hashHex(signed)
println("Submitting $hash")

client.submitTransaction(signed).join()
val status = client.waitForTransactionStatus(
    hash,
    PipelineStatusOptions(intervalMillis = 1_000, timeoutMillis = 60_000),
).join()
println(status)
```

Torii က ထရန်ဇက်ရှင်ကို လက်ခံသည့်အခါ `submitTransaction` ပြီးဆုံးသည်။ ထရန်ဇက်ရှင် `Applied` ဖြစ်သည့်အခါ `waitForTransactionStatus` ပြီးဆုံးသည်။

ဝန်ဆောင်ခ ကန့်သတ်ချက်သည် လက်မှတ်ထိုးထားသည့် ထရန်ဇက်ရှင်၏ အစိတ်အပိုင်းဖြစ်သည်။ ဤနမူနာတွင် အများဆုံးပမာဏကို ကိုယ်တိုင်သတ်မှတ်သည်။ ဝန်ဆောင်ခ အတိအကျကို လက်မှတ်ထိုးလိုလျှင် ပေးပို့သည့်ဒေတာကို JSON ပုံစံဖြင့် ပေး၍ `HttpClientTransport.quoteFees` ကို ခေါ်ပြီး လက်မှတ်မထိုးမီ ပြန်ရသည့် `intent` ကို ပေးပို့သည့်ဒေတာထဲ ထည့်ပါ။ SDK က `TransactionPayload` ကို ထို JSON ပုံစံသို့ ပြောင်းမပေးပါ။

`SetKeyValueInstruction` ကဲ့သို့ အများသုံး ညွှန်ကြားချက် ကလားစ်များက ညွှန်ကြားချက်တစ်ခုကို ဖော်ပြသော်လည်း ထရန်ဇက်ရှင်အတွက် ကွန်ရက်ပေါ် ပို့နိုင်သည့်ပုံစံသို့ ကုဒ်ပြောင်းထားသော ညွှန်ကြားချက်များ လိုသည်။ ပို့လိုသည့် ညွှန်ကြားချက်အတွက် `TransferWirePayloadEncoder` ကဲ့သို့ ကုဒ်ပြောင်းပရိုဂရမ်ကို သုံးပါ။

### ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

::: warning
ရပ်ရန် `stream.close()` ကို ခေါ်ပါ။ ဒေတာစီးကြောင်းမှ လက်ရှိဖြစ်ရပ်များကိုသာ ရပြီး ယခင်ဖြစ်ရပ်များကို ပြန်မပို့ပါ။ မတင်သွင်းမီ ဒေတာစီးကြောင်းကို ဖွင့်ပြီး ပြန်ချိတ်ဆက်ပြီးနောက် ထရန်ဇက်ရှင်အခြေအနေကို ဖတ်ပါ။
:::

```kotlin
import org.hyperledger.iroha.sdk.client.stream.EventFields
import org.hyperledger.iroha.sdk.client.stream.ToriiEvent
import org.hyperledger.iroha.sdk.client.stream.ToriiEventListener

val stream = client.newEventStreamClient().subscribe(
    (EventFields.TX_HASH eq hash) and EventFields.TX_STATUS.isIn("Approved", "Rejected"),
    object : ToriiEventListener {
        override fun onEvent(event: ToriiEvent) {
            if (event is ToriiEvent.Transaction) {
                println("${event.hash} ${event.status} ${event.rejectionCode}")
            }
        }
    },
)
```

### အမှားများ ကိုင်တွယ်ခြင်း {#handle-errors}

နောင်ရလဒ်ပြန်ပေးမည့် လုပ်ဆောင်မှု မအောင်မြင်လျှင် `CompletionException` ခြွင်းချက် ဖြစ်ပေါ်သည်။ ၎င်း၏ `cause` က ဖြစ်ပျက်ခဲ့သည့်အရာကို ပြသည်။

| ခြွင်းချက် | အဓိပ္ပာယ် |
| --- | --- |
| `ToriiApiException` | Torii က တောင်းဆိုချက်ကို ငြင်းပယ်သည်။ `status`၊ `code`၊ `message` နှင့် `rejectCode` ကို ဖတ်ပါ။ |
| `ListQueryException` | ဒေတာဖတ်ရန် တောင်းဆိုချက် အကျုံးမဝင်ပါ။ SDK က မပို့ခဲ့ပါ။ |
| `TransactionStatusException` | ထရန်ဇက်ရှင်သည် `Rejected` သို့မဟုတ် `Expired` အဖြစ် အဆုံးသတ်သည်။ |
| `AmbiguousTransactionSubmissionException`၊ `TransactionTimeoutException` | ရလဒ် မသိရသေးပါ။ `hashHex` ကို စစ်ဆေးပါ။ ထရန်ဇက်ရှင်အသစ် မပို့ပါနှင့်။ |

## Kotlin နှင့် Java တွဲဖက်သုံးနိုင်မှု {#kotlin-and-java-compatibility}

အများသုံး API က Kotlin ကို ဦးစားပေးပြီး JVM မှ ခေါ်သုံးသူများ လိုအပ်သည့် နေရာများတွင် Java နှင့် တွဲဖက်အသုံးပြုနိုင်သည်။ Java အက်ပ်များလည်း တူညီသည့် တည်ဆောက်မှုရလဒ်ဖိုင်များကို သုံးသည်။ ဥပမာ `Filter.field("asset").eq(id)` နှင့် `ListQuery.builder().filter(filter).limit(10).build()` တို့ ဖြစ်သည်။ Android နှင့် အသစ်ပေါင်းစပ်ရာတွင် အထက်ပါ Kotlin ဖိုင်များဖြင့် စတင်သင့်သည်။

တည်ဆောက်ရေး ကိရိယာအစုံက JDK 21 သုံးသော်လည်း Kotlin မော်ဂျူးအားလုံးတွင် ကွန်ပိုင်လုပ်ချိန်၌ `-Xjdk-release=8` ဖြင့် JDK 8 API နှင့် မဖြစ်မနေ တွဲဖက်သုံးနိုင်စေသည်။ SDK ကုဒ်တွင် JDK 9+ API မသုံးပါနှင့်။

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
        return client.openEventStream(EventFields.BLOCK_STATUS.eq("Applied"), new ToriiEventStreamListener() {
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

ဘလောက်အပြည့်ရရန် အထောက်အထားစစ်ပြီးသော ချိတ်ဆက်ကိရိယာနှင့် `CanReadAllLedgerData` ခွင့်ပြုချက်ကို အသုံးပြု၍ `setWebSocketConnector` ကို ခေါ်ပါ။ သုညထက်ကြီးသော စတင်အမြင့်ကို သတ်မှတ်ပြီး ချုံ့မထားသော စံ Norito ပုံစံဖြင့် `BlockSubscriptionRequest` ကို ပေးပါ။ ဘိုင်နရီမက်ဆေ့ချ်တစ်ခုစီသည် ပြည့်စုံသည့် `BlockMessage` တစ်ခုဖြစ်သည်။ ၎င်းကို မိမိ၏ ကုဒ်ဖြည်ကိရိယာဖြင့် ကုဒ်ဖြည်ပါ။ ပြီးလျှင် ချိတ်ဆက်မှုကို ပိတ်ပါ။

```java
import java.nio.ByteBuffer;
import java.util.Collections;
import java.util.function.Consumer;
import org.hyperledger.iroha.sdk.client.websocket.*;

final class Blocks {
    static ToriiWebSocketSession open(ToriiWebSocketClient client, byte[] request,
            Consumer<ByteBuffer> onBlock, Consumer<Throwable> onFailure) {
        ToriiWebSocketOptions options = new ToriiWebSocketOptions(
            Collections.emptyMap(), Collections.emptyMap(),
            Collections.singletonList("iroha-norito-v1"), null);
        return client.connect("/v1/blocks/stream", options, new ToriiWebSocketListener() {
            @Override public void onOpen(ToriiWebSocketSession session) {
                session.sendBinary(ByteBuffer.wrap(request)).whenComplete((unused, error) -> {
                    if (error != null) {
                        session.close();
                        onFailure.accept(error);
                    }
                });
            }

            @Override public void onBinary(ToriiWebSocketSession session, ByteBuffer data) {
                onBlock.accept(data);
            }

            @Override public void onClose(ToriiWebSocketSession session, int statusCode, String reason) {
                if (statusCode != ToriiWebSocketSession.NORMAL_CLOSURE) {
                    onFailure.accept(new IllegalStateException(statusCode + " " + reason));
                }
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

Android အတွက် တည်ဆောက်ရာတွင် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီကို `arm64-v8a`၊ `armeabi-v7a` နှင့် `x86_64` တို့အတွက် ကွန်ပိုင်လုပ်သည်။ ဦးတည်ရာစနစ်များအတွက် Rust ပံ့ပိုးမှု၊ `cargo-ndk` နှင့် Android NDK 30.0.16248370 ကို ထည့်သွင်းပြီး အောက်ပါကိန်းရှင်များကို သတ်မှတ်ပါ။

```bash
rustup target add --toolchain 1.99.1 \
  aarch64-linux-android armv7-linux-androideabi x86_64-linux-android
cargo install cargo-ndk --version 4.1.2 --locked

export ANDROID_NDK_HOME=/absolute/path/to/android-ndk/30.0.16248370
export MOBILE_SDK_ANDROID_ARTIFACT_DIR=/absolute/path/outside/the/repository
export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY='<authority>'
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
mkdir -p "$MOBILE_SDK_ANDROID_ARTIFACT_DIR"
```

နောက်ဆုံးတန်ဖိုးနှစ်ခုဖြင့် အက်ပ်က လက်ခံသည့် Kagemusha ဝေါလက်ဖိုင်များတွင် လက်မှတ်ထိုးသူကို ရွေးသည်။ ယင်းတို့မှာ လက်မှတ်ထိုးခွင့်ရှိသူ၏ အမည်နှင့် ဆယ့်ခြောက်အခြေခံ ဂဏန်း 64 လုံးကို စာလုံးအသေးဖြင့် ရေးထားသည့် ၎င်း၏ အများသုံး Ed25519 ကီး ဖြစ်သည်။ ဝေါလက်မပါသည့် အက်ပ်အတွက်ပင် Android စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ကုဒ် တည်ဆောက်မှုတိုင်း၌ နှစ်ခုလုံး လိုအပ်သည်။ မိမိအက်ပ်အတွက် `application-release-v1` အမည်ကို သုံးပါ။

Android အတွက် ဖိုင်များကို တည်ဆောက်ပါ:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## လက်ရှိ ပံ့ပိုးထားသည့် လုပ်ဆောင်ချက်များ {#current-coverage}

Kotlin SDK တွင် အောက်ပါတို့ ပါဝင်သည်:

- Norito ကုဒ်သွင်းခြင်းနှင့် ကုဒ်ဖြည်ခြင်း
- စံအဖြစ် သတ်မှတ်ထားသော အကောင့်နှင့် ပိုင်ဆိုင်မှု လိပ်စာများကို ကိုင်တွယ်ခြင်း
- ထရန်ဇက်ရှင် တည်ဆောက်ခြင်း၊ လက်မှတ်ထိုးခြင်းနှင့် အော့ဖ်လိုင်းသုံး လက်မှတ်ပါ ဒေတာအလွှာများ
- Torii HTTP၊ WebSocket နှင့် SSE ကလိုင်းယင့်များ
- multisignature, subscription, SoraFS, SORA Nexus နှင့် Connect ပုံစံများ
- Android ကီးသိုလှောင်ရာနှင့် စက်အတွက် အဝေးမှ စုဆောင်းသည့် လည်ပတ်မှုဒေတာတို့ကို ထည့်သွင်းချိတ်ဆက်ခြင်း
- အော့ဖ်လိုင်း QR၊ Nearby နှင့် NFC ပို့ဆောင်ရေးစနစ်များ၊ Nearby နှင့် NFC အတွက် Android ကြားခံကိရိယာများ ပါဝင်သည်
- Kagemusha ဝေါလက် မက်ဆေ့ချ်များနှင့် စာရင်းဝင်မှတ်တမ်းများ
- Kaigi ခေါ်ဆိုမှု ညွှန်ကြားချက်များ။ [Kaigi အသုံးပြုခွင့် စစ်ဆေးခြင်း](/my/guide/tutorials/kaigi.md) ကို ကြည့်ပါ။

မော်ဂျူးအလိုက် API နှင့် တည်ဆောက်ရန် ကွန်မန်းအတိအကျကို [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) တွင် ကြည့်ပါ။
