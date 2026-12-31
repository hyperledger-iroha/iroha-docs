---
translation_locale: ba
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android һәм Java {#kotlin-android-and-java}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK — JVM һәм Android ҡушымталары өсөн ғәҙәттә ҡулланылған клиент стегы. Ул Iroha репозиторийының `kotlin/` каталогында урынлашҡан. Төрлө платформаларҙа эшләгән код Android компоненттарына бәйле булмаһын өсөн стек платформалар буйынса бүленгән.

Уны серверҙан йәки Android ҡушымтаһынан реестр торошон уҡыу, транзакциялар төҙөү һәм уларға ҡул ҡуйыу, тулыһынса раҫланыуҙы көтөү һәм ваҡиғаларҙы ағым аша алыу өсөн ҡулланығыҙ.

## Модулдәр {#modules}

| Артефакт | Тип | Ҡулланыу |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Тулыһынса Kotlin/JVM өсөн яҙылған Norito, мәғлүмәттәр моделе, криптография, транзакциялар, Torii һәм протоколдар коды |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android асҡыстар һаҡлағысы, ҡоролма телеметрияһы һәм JNI нигеҙендәге клиент интеграциялары |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha офлайн янсығы өсөн Android-та асҡыстарҙы һаҡлау һәм резерв күсермә яһау ҡағиҙәләре |

Артефакттар Maven Central репозиторийында әлегә баҫтырылмаған. Уларҙы Iroha сығанаҡ кодының нығытылған редакцияһынан йыйып, локаль мөхиттә баҫтырып сығарығыҙ. Йыйыу өсөн JDK 21 кәрәк. JVM ҡушымтаһы өсөн төрлө платформаларҙа эшләгән модулде генә баҫтырып сығарығыҙ:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android модулдәре өсөн шулай уҡ Android SDK һәм [Йыйыу һәм һынау](#build-and-test) бүлегендәге платформаға хас китапханалар кәрәк. Уларҙы урынлаштырғас, бөтә модулдәрҙе баҫтырып сығарығыҙ:

```bash
./gradlew publishToMavenLocal
```

Шунан ҡушымтағыҙға кәрәкле артефактты ғына һайлағыҙ:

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

`core-jvm` Android-ҡа бәйле түгел. Android клиентының һәм асҡыстар һаҡлағысының кодын `client-android` эсендә тотоғоҙ, ә `kagemusha-wallet-android` модулен Kagemusha янсығы булған ҡушымтала ғына ҡулланығыҙ.

`client-android` өсөн Android API кимәле 24 йәки юғарыраҡ булырға тейеш. `kagemusha-wallet-android` өсөн API кимәле 26 йәки юғарыраҡ булырға тейеш.

### Платформаға хас китапхана {#native-library}

Асыҡ асҡыстан аккаунт ID-һын булдырғанда, ML-DSA менән ҡул ҡуйғанда һәм конфиденциаль иҫбатлауҙар менән эшләгәндә платформаға хас `connect_norito_bridge` китапханаһы саҡырыла. Ул Android артефактына инә. JVM өсөн уны репозиторийҙың тамыр каталогында Rust ҡоралдар йыйылмаһының нығытылған версияһы менән йыйығыҙ һәм уның каталогына абсолют юлды тапшырығыҙ:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Китапхана булмаһа, был саҡырыуҙар `ERR_NATIVE_BRIDGE_UNAVAILABLE` хатаһы менән тамамлана.

## Тиҙ башлау {#quickstart}

Миҫалдар [Локаль селтәр әҙерләү](/ba/guide/tutorials/index.md#prepare-a-local-network) бүлегендәге мөхит үҙгәреүсәндәрен уҡый. Улар Ed25519 асҡысын стандарт Java API ярҙамында тейәй, бының өсөн Java 15 йәки яңыраҡ версия кәрәк.

### Тоташыу {#connect}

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

`chainDiscriminant` — селтәрҙең адрес префиксы. Айырым күрһәтелмәһә, ул 753, ә Taira селтәрендә 369 була. `HttpClientTransport` класы `AutoCloseable` интерфейсын ғәмәлгә ашыра. Ҡушымта туҡтағанда уны ябығыҙ.

Android-та асҡысты булдырыуҙы һәм һаҡлауҙы `IrohaKeyManager` класына тапшырығыҙ. `signerForAlias` Android Keystore һаҡлағысындағы асҡыс өсөн `Signer` ҡайтара.

### Уҡыу {#read}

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

`page` бер битте уҡый. `iterate` курсор буйынса артабан күсә, ә `close()` әлеге мәлдә эшкәртелә торған һорауҙы ғәмәлдән сығара. Миҡдарҙар — теүәл `BigDecimal` ҡиммәттәре. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` һәм башҡа коллекциялар шул уҡ тәртиптә эшләй.

### Ебәреү һәм раҫлау {#submit-and-confirm}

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

Torii транзакцияны ҡабул иткәс, `submitTransaction` эше тамамлана. Транзакция `Applied` статусын алғас, `waitForTransactionStatus` эше тамамлана.

Комиссия лимиты ҡултамғалы транзакцияға инә. Был миҫалда иң ҙур сумма ҡулдан билдәләнә. Уның урынына комиссияның теүәл күләменә ҡул ҡуйыу өсөн файҙалы мәғлүмәттәрҙе JSON рәүешендә тапшырып, `HttpClientTransport.quoteFees` ысулын саҡырығыҙ һәм ҡул ҡуйыр алдынан яуапта алынған `intent` ҡиммәтен файҙалы мәғлүмәттәргә индерегеҙ. SDK `TransactionPayload` объектын һеҙҙең өсөн ошо JSON формаһына әйләндермәй.

`SetKeyValueInstruction` кеүек асыҡ инструкция кластары инструкцияны тасуирлай, әммә транзакцияға тапшырыу форматында кодланған инструкциялар кәрәк. Ебәрергә теләгән инструкцияғыҙ өсөн `TransferWirePayloadEncoder` кеүек кодлағыс ҡулланығыҙ.

### Ваҡиғаларҙы ағым аша алыу {#stream-events}

::: warning
Туҡтатыу өсөн `stream.close()` ысулын саҡырығыҙ. Ағым реаль ваҡытта ғына эшләй һәм үткән ваҡиғаларҙы ҡабат ебәрмәй. Уны транзакцияны ебәрер алдынан асығыҙ, ә яңынан тоташҡас, транзакцияның статусын уҡығыҙ.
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

### Хаталарҙы эшкәртеү {#handle-errors}

Асинхрон операция уңышһыҙ тамамланһа, `CompletionException` айырмалы осрағы барлыҡҡа килә. Уның `cause` ҡыры нимә булғанын күрһәтә:

| Айырмалы осраҡ | Мәғәнәһе |
| --- | --- |
| `ToriiApiException` | Torii һорауҙы кире ҡаҡты. `status`, `code`, `message` һәм `rejectCode` ҡырҙарын уҡығыҙ. |
| `ListQueryException` | Уҡыу һорауы яраҡһыҙ. SDK уны ебәрмәне. |
| `TransactionStatusException` | Транзакция `Rejected` йәки `Expired` статусы менән тамамланды. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Һөҙөмтә билдәһеҙ. `hashHex` ҡиммәтен тикшерегеҙ, яңы транзакция ебәрмәгеҙ. |

## Kotlin һәм Java ярашлылығы {#kotlin-and-java-compatibility}

Асыҡ API тәү сиратта Kotlin өсөн эшләнгән һәм JVM мөхитенән саҡырыусы кодҡа кәрәкле урындарҙа Java менән үҙ-ара эшләүҙе тәьмин итә. Java ҡушымталары шул уҡ артефакттарҙы ҡуллана, мәҫәлән, `Filter.field("asset").eq(id)` һәм `ListQuery.builder().filter(filter).limit(10).build()`. Android өсөн яңы интеграцияларҙы үрҙәге Kotlin артефакттарынан башларға кәрәк.

Бөтә Kotlin модулдәрендә компиляция ваҡытында `-Xjdk-release=8` ярҙамында JDK 8 API менән ярашлылыҡ тәьмин ителә, ә йыйыу ҡоралдары үҙҙәре JDK 21 ҡуллана. SDK кодында JDK 9+ API ҡулланмағыҙ.

## Java телендә күсереүҙәр һәм блоктар ағымы {#transfers-and-block-streams-in-java}

Java кодында `core-jvm` модулен туранан-тура ҡулланығыҙ. `Ledger.transfer` ысулы `1.25` берәмекте күсерергә әҙерләй. Сығанаҡ активтың идентификаторын һәм алыусының `I105` адресын бирегеҙ. Һөҙөмтәне транзакцияға индерегеҙ, уға ҡул ҡуйығыҙ һәм ебәрегеҙ.

`Ledger.watch` ысулы `Applied` ваҡиғаларын реаль ваҡытта JSON форматында еткерә. `StreamingTransportExecutor` булған клиентты ҡулланығыҙ һәм эш бөткәс ағымды ябығыҙ.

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

Тулы блоктарҙы алыу өсөн `setWebSocketConnector` ысулын раҫланған тоташтырғыс һәм `CanReadAllLedgerData` рөхсәте менән ҡулланығыҙ. Башланғыс бейеклеге ыңғай булған `BlockSubscriptionRequest` һорауын ҡыҫылмаған каноник Norito форматында бирегеҙ. Һәр бинар хәбәр — бер тулы `BlockMessage`; уны үҙ кодегығыҙ менән декодлағыҙ. Эш бөткәс сеансты ябығыҙ.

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

Android системаһында (API 26 һәм унан юғары) `android.permission.INTERNET` рөхсәтен иғлан итегеҙ һәм өс абстракт ысулды тормошҡа ашырығыҙ. Быуындар иҫәпләгесе алдағы сеанстың кире саҡырыуҙарына экранды яңыртырға ирек бирмәй.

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

## Йыйыу һәм һынау {#build-and-test}

JVM һынауҙарын Kotlin SDK README-ла тасуирланғанса, `IROHA_NATIVE_LIBRARY_PATH` эсендә шул уҡ сығанаҡтан йыйылған `connect_norito_bridge` китапханаһы һәм `IROHA_KOTLIN_FIXTURE_GEN_BIN` эсендә `kotlin-fixture-gen` менән эшләтегеҙ; улар булмаһа, натив кодҡа бәйле һынауҙар уңышһыҙ тамамлана:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android өсөн йыйғанда платформаға хас китапхана `arm64-v8a`, `armeabi-v7a` һәм `x86_64` архитектуралары өсөн компиляциялана. Маҡсатлы платформалар өсөн Rust компоненттарын, `cargo-ndk` һәм Android NDK 30.0.16248370 урынлаштырығыҙ, шунан түбәндәге үҙгәреүсәндәргә ҡиммәт бирегеҙ:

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

Һуңғы ике ҡиммәт ҡушымта ҡабул иткән Kagemusha янсығы файлдарына кем ҡул ҡуйыуын билдәләй. Улар — вәкәләтле яҡтың исеме һәм уның бәләкәй хәрефтәр ҡулланып ун алтылы иҫәп системаһында 64 цифр менән яҙылған асыҡ Ed25519 асҡысы. Android өсөн платформаға хас кодты һәр йыйғанда, хатта янсыҡһыҙ ҡушымта өсөн дә, ике ҡиммәт тә мотлаҡ. Үҙ ҡушымтағыҙ өсөн `application-release-v1` исемен ҡулланығыҙ.

Android артефакттарын йыйығыҙ:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Әлеге мөмкинлектәр {#current-coverage}

Kotlin SDK составына түбәндәгеләр инә:

- Norito форматында кодлау һәм декодлау
- аккаунттарҙың һәм активтарҙың каноник адрестарын эшкәртеү
- транзакциялар төҙөү, уларға ҡул ҡуйыу һәм офлайн конверттар
- Torii өсөн HTTP, WebSocket һәм SSE клиенттары
- Күп ҡултамғалар, яҙылыу, SoraFS, SORA Nexus һәм Connect моделе
- Android асҡыстар һаҡлағысы һәм ҡоролма телеметрияһы менән интеграция
- QR, Nearby һәм NFC аша офлайн тапшырыу саралары, шул иҫәптән Nearby һәм NFC өсөн Android адаптерҙары
- Kagemusha янсығының хәбәрҙәре һәм теркәлеү яҙмалары
- Kaigi аша шылтыратыу инструкциялары, [Kaigi авторизацияһы](/ba/guide/tutorials/kaigi.md) бүлеген ҡарағыҙ

Һәр модулгә хас API һәм теүәл йыйыу командаларын [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) файлында ҡарағыҙ.
