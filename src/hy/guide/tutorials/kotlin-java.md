---
translation_locale: hy
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android և Java {#kotlin-android-and-java}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK-ն JVM և Android հավելվածների լռելյայն կլիենտային հավաքածուն է։ Այն գտնվում է Iroha-ի պահոցի `kotlin/` գրացուցակում և բաժանված է ըստ հարթակների, որպեսզի փոխադրելի կոդը Android-ից կախվածություններ չունենա։

Օգտագործեք այն՝ սերվերից կամ Android հավելվածից մատյանի վիճակը կարդալու, գործարքներ կառուցելու և ստորագրելու, վերջնականության սպասելու և իրադարձությունների հոսքը ստանալու համար։

## Մոդուլներ {#modules}

| Արտեֆակտ | Տեսակ | Կիրառում |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Norito-ի, տվյալների մոդելի, կրիպտոգրաֆիայի, գործարքների, Torii-ի և արձանագրությունների կոդ՝ միայն Kotlin/JVM-ով |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android-ի բանալիների պահոց, սարքի տելեմետրիա և JNI-ի վրա հիմնված կլիենտային ինտեգրումներ |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha անցանց դրամապանակի բանալիների պահպանում Android-ում և պահուստային պատճենման կանոններ |

Արտեֆակտները դեռ հրապարակված չեն Maven Central-ում։ Կառուցեք և տեղային պահոցում հրապարակեք դրանք Iroha-ի սկզբնական կոդի ամրագրված վերանայումից։ Կառուցման համար անհրաժեշտ է JDK 21։ JVM հավելվածի համար հրապարակեք միայն տեղափոխելի մոդուլը՝

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android-ի մոդուլներին անհրաժեշտ են նաև Android SDK-ն և [Կառուցում և թեստավորում](#build-and-test) բաժնի նատիվ գրադարանները։ Երբ դրանք պատրաստ են, հրապարակեք բոլոր մոդուլները՝

```bash
./gradlew publishToMavenLocal
```

Այնուհետև ընտրեք միայն ձեր հավելվածին անհրաժեշտ արտեֆակտը՝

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

`core-jvm`-ը Android-ից կախվածություններ չի պարունակում։ Android-ի կլիենտի և բանալիների պահոցի կոդը պահեք `client-android`-ում, իսկ `kagemusha-wallet-android`-ն օգտագործեք միայն Kagemusha դրամապանակ պարունակող հավելվածում։

`client-android`-ին անհրաժեշտ է Android API-ի 24 կամ ավելի բարձր մակարդակ։ `kagemusha-wallet-android`-ին անհրաժեշտ է API-ի 26 կամ ավելի բարձր մակարդակ։

### Նատիվ գրադարան {#native-library}

Հանրային բանալուց հաշվի ID ստեղծելը, ML-DSA ստորագրումը և կոնֆիդենցիալ ապացույցները կանչում են `connect_norito_bridge` նատիվ գրադարանը։ Android-ի արտեֆակտը պարունակում է այն։ JVM-ի դեպքում այն կառուցեք պահոցի արմատից՝ ամրագրված տարբերակի Rust գործիքաշարով, և դրա գրացուցակը փոխանցեք բացարձակ ուղով՝

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Առանց այդ գրադարանի այս կանչերը ձախողվում են `ERR_NATIVE_BRIDGE_UNAVAILABLE` սխալով։

## Արագ մեկնարկ {#quickstart}

Օրինակները կարդում են [Տեղային ցանցի նախապատրաստում](/hy/guide/tutorials/index.md#prepare-a-local-network) բաժնի միջավայրի փոփոխականները։ Դրանք Ed25519 բանալին բեռնում են Java-ի ստանդարտ API-ով, որին անհրաժեշտ է Java 15 կամ ավելի նոր տարբերակ։

### Միացում {#connect}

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

`chainDiscriminant`-ը ցանցի հասցեի նախածանցն է՝ 753 լռելյայն և 369 Taira-ում։ `HttpClientTransport`-ն իրականացնում է `AutoCloseable`. փակեք այն, երբ հավելվածն ավարտում է աշխատանքը։

Android-ում դրա փոխարեն թույլ տվեք, որ բանալին ստեղծի և պահի `IrohaKeyManager`-ը։ `signerForAlias`-ը վերադարձնում է `Signer`՝ Android Keystore-ում գտնվող բանալու համար։

### Ընթերցում {#read}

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

`page`-ը կարդում է մեկ էջ։ `iterate`-ը հետևում է կուրսորին, իսկ `close()`-ը չեղարկում է ընթացքի մեջ գտնվող հարցումը։ Քանակները ճշգրիտ `BigDecimal` արժեքներ են։ Նույն կերպ են աշխատում `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` և մյուս հավաքածուները։

### Ուղարկում և հաստատում {#submit-and-confirm}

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

`submitTransaction`-ն ավարտվում է, երբ Torii-ն ընդունում է գործարքը։ `waitForTransactionStatus`-ն ավարտվում է, երբ այն դառնում է `Applied`։

Միջնորդավճարի սահմանաչափը ստորագրված գործարքի մաս է։ Այս օրինակն առավելագույնը սահմանում է ձեռքով։ Ճշգրիտ միջնորդավճարն ստորագրելու համար դրա փոխարեն կանչեք `HttpClientTransport.quoteFees`՝ բովանդակությունը տալով JSON ձևով, և ստորագրելուց առաջ վերադարձված `intent`-ը տեղադրեք բովանդակության մեջ։ SDK-ն `TransactionPayload`-ն այդ JSON ձևին չի փոխարկում ձեր փոխարեն։

Հրահանգների հանրային դասերը, օրինակ՝ `SetKeyValueInstruction`-ը, նկարագրում են հրահանգը, բայց գործարքին անհրաժեշտ են փոխանցման ձևաչափով կոդավորված հրահանգներ։ Այն հրահանգի համար, որը ցանկանում եք ուղարկել, օգտագործեք կոդավորիչ, օրինակ՝ `TransferWirePayloadEncoder`-ը։

### Իրադարձությունների հոսքի ստացում {#stream-events}

::: warning
Կանգնեցնելու համար կանչեք `stream.close()`։ Հոսքը փոխանցում է միայն ընթացիկ իրադարձությունները և անցյալ իրադարձությունները կրկին չի ուղարկում։ Այն բացեք ուղարկելուց առաջ, իսկ վերամիանալուց հետո կարդացեք գործարքի կարգավիճակը։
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

### Սխալների մշակում {#handle-errors}

Ձախողված ասինխրոն գործողությունն առաջացնում է `CompletionException`։ Դրա `cause`-ը հայտնում է, թե ինչ է պատահել՝

| Բացառություն | Նշանակություն |
| --- | --- |
| `ToriiApiException` | Torii-ն մերժել է հարցումը։ Կարդացեք `status`, `code`, `message` և `rejectCode`։ |
| `ListQueryException` | Հարցումն անվավեր է։ SDK-ն այն չի ուղարկել։ |
| `TransactionStatusException` | Գործարքն ավարտվել է `Rejected` կամ `Expired` կարգավիճակով։ |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Արդյունքն անհայտ է։ Ստուգեք `hashHex`-ը. նոր գործարք մի ուղարկեք։ |

## Kotlin-ի և Java-ի համատեղելիություն {#kotlin-and-java-compatibility}

Հանրային API-ն նախագծված է առաջին հերթին Kotlin-ի համար և ապահովում է համագործելիություն Java-ի հետ այնտեղ, որտեղ դա անհրաժեշտ է JVM-ից կանչողներին։ Java հավելվածներն օգտագործում են նույն արտեֆակտները, օրինակ՝ `Filter.field("asset").eq(id)` և `ListQuery.builder().filter(filter).limit(10).build()`։ Android-ի նոր ինտեգրումները պետք է սկսել վերը նշված Kotlin արտեֆակտներից։

Kotlin-ի բոլոր մոդուլները կոմպիլացման ժամանակ `-Xjdk-release=8`-ով ապահովում են JDK 8 API-ի համատեղելիություն, թեև կառուցման գործիքաշարն ինքնին օգտագործում է JDK 21։ SDK-ի կոդում մի օգտագործեք JDK 9+ API-ներ։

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

Ամբողջական բլոկների համար օգտագործեք `setWebSocketConnector`՝ իսկորոշված միակցիչով և `CanReadAllLedgerData` թույլտվությամբ։ Տրամադրեք դրական սկզբնական բարձրությամբ `BlockSubscriptionRequest` հարցում՝ Norito կանոնական, չսեղմված ձևաչափով։ Յուրաքանչյուր երկուական հաղորդագրություն մեկ ամբողջական `BlockMessage` է. վերծանեք այն ձեր կոդեկով։ Ավարտելուց հետո փակեք աշխատաշրջանը։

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

## Կառուցում և թեստավորում {#build-and-test}

Գործարկեք JVM թեստերը նույն սկզբնական կոդից կառուցված `connect_norito_bridge` գրադարանով `IROHA_NATIVE_LIBRARY_PATH`-ում և `kotlin-fixture-gen`-ով `IROHA_KOTLIN_FIXTURE_GEN_BIN`-ում, ինչպես նկարագրված է Kotlin SDK-ի README-ում. առանց դրանց բնիկ բաղադրիչներից կախված թեստերը ձախողվում են.

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android-ի կառուցումը նատիվ գրադարանը կոմպիլացնում է `arm64-v8a`, `armeabi-v7a` և `x86_64` հարթակների համար։ Տեղադրեք Rust-ի թիրախները, `cargo-ndk`-ն և Android NDK 30.0.16248370-ը, ապա սահմանեք այս փոփոխականները՝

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

Վերջին երկու արժեքները որոշում են, թե ով է ստորագրում հավելվածի ընդունած Kagemusha դրամապանակի ֆայլերը. դրանք են լիազորողի անունը և նրա հանրային Ed25519 բանալին՝ 64 փոքրատառ տասնվեցական նիշով։ Android-ի յուրաքանչյուր նատիվ կառուցում պահանջում է երկուսն էլ, նույնիսկ առանց դրամապանակի հավելվածի համար։ Ձեր սեփական հավելվածի համար օգտագործեք `application-release-v1` անունը։

Կառուցեք Android արտեֆակտները՝

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Ներկայիս ընդգրկումը {#current-coverage}

Kotlin SDK-ն ներառում է՝

- Norito կոդավորում և ապակոդավորում
- հաշիվների և ակտիվների կանոնիկ հասցեների մշակում
- գործարքների կառուցում, ստորագրում և անցանց ծրարներ
- Torii-ի HTTP, WebSocket և SSE կլիենտներ
- Multisignature, բաժանորդագրություն, SoraFS, SORA Nexus եւ Connect մոդելներ
- Android-ի բանալիների պահոցի և սարքի տելեմետրիայի ինտեգրումներ
- անցանց QR, Nearby և NFC տրանսպորտներ՝ Android-ի ադապտերներով Nearby-ի և NFC-ի համար
- Kagemusha դրամապանակի հաղորդագրություններ և ընդգրկման գրառումներ
- Kaigi զանգերի հրահանգներ. տե՛ս [Kaigi-ի լիազորումը](/hy/guide/tutorials/kaigi.md)

Մոդուլներին հատուկ API-ները և կառուցման ճշգրիտ հրամանները տե՛ս [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) ֆայլում։
