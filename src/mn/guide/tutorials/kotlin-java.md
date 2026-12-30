---
translation_locale: mn
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android ба Java {#kotlin-android-and-java}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK нь JVM болон Android аппликейшнд зориулсан анхдагч клиентийн хэрэгсэл юм. Энэ нь Iroha репозиторын `kotlin/` дор байрладаг бөгөөд зөөврийн код Android хамаарал авахгүйн тулд платформоор хуваагдсан.

Үүнийг сервер эсвэл Android аппликейшнээс бүртгэлийн төлөвийг унших, гүйлгээ бүтээж гарын үсэг зурах, эцэслэлтийг хүлээх, үйл явдлыг урсгалаар авахад ашиглана уу.

## Модуль {#modules}

| Артефакт | Төрөл | Хэрэглээ |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Цэвэр Kotlin/JVM дээрх Norito, өгөгдлийн загвар, криптограф, гүйлгээ, Torii, протоколын код |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android-ийн түлхүүрийн сан, төхөөрөмжийн телеметр, JNI-д суурилсан клиентийн интеграц |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha офлайн хэтэвчийн Android түлхүүр хадгалалт ба нөөцлөлтийн дүрэм |

Эдгээр артефакт Maven Central-д хараахан нийтлэгдээгүй. Iroha-ийн бэхэлсэн эх кодын хувилбараас дотооддоо бүтээж, нийтэлнэ үү. Билдэд JDK 21 хэрэгтэй. JVM аппликейшнд зөвхөн зөөврийн модулийг нийтэлнэ үү:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android модулиудад Android SDK болон [Бүтээх ба турших](#build-and-test) хэсгийн нэйтив сангууд мөн хэрэгтэй. Тэдгээр бэлэн болмогц бүх модулийг нийтэлнэ үү:

```bash
./gradlew publishToMavenLocal
```

Дараа нь аппликейшндээ хэрэгтэй артефактыг л сонгоно уу:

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

`core-jvm` нь Android хамаарал агуулдаггүй. Android клиент ба түлхүүрийн сангийн кодыг `client-android`-д байлгаж, `kagemusha-wallet-android`-ыг зөвхөн Kagemusha хэтэвчтэй аппликейшнд ашиглана уу.

`client-android`-д Android API 24 ба түүнээс дээш түвшин хэрэгтэй. `kagemusha-wallet-android`-д API 26 ба түүнээс дээш түвшин хэрэгтэй.

### Нэйтив сан {#native-library}

Нийтийн түлхүүрээс дансны ID үүсгэх, ML-DSA гарын үсэг зурах, нууцлалтай нотолгоо үүсгэх нь нэйтив `connect_norito_bridge` санг дууддаг. Android артефакт түүнийг агуулдаг. JVM дээр бол репозиторын үндсэн хавтаснаас бэхэлсэн Rust хэрэгслийн багцаар бүтээж, хавтсыг нь үнэмлэхүй замаар дамжуулна уу:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Энэ сангүйгээр уг дуудлагууд `ERR_NATIVE_BRIDGE_UNAVAILABLE` алдаагаар амжилтгүй болно.

## Түргэн эхлэл {#quickstart}

Жишээнүүд [Дотоод сүлжээ бэлтгэх](/mn/guide/tutorials/index.md#prepare-a-local-network) хэсгийн орчны хувьсагчдыг уншина. Тэдгээр нь Ed25519 түлхүүрийг стандарт Java API-аар ачаалдаг бөгөөд үүнд Java 15 ба түүнээс хойших хувилбар хэрэгтэй.

### Холбогдох {#connect}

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

`chainDiscriminant` нь сүлжээний хаягийн угтвар: анхдагчаар 753, Taira дээр 369. `HttpClientTransport` нь `AutoCloseable`-ийг хэрэгжүүлдэг; аппликейшн зогсоход түүнийг хаана уу.

Android дээр түлхүүрийг оронд нь `IrohaKeyManager`-аар үүсгүүлж, хадгалуулна уу. `signerForAlias` нь Android Keystore дахь түлхүүрт зориулсан `Signer` буцаана.

### Унших {#read}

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

`page` нэг хуудас уншина. `iterate` курсорыг дагах ба `close()` гүйцэтгэгдэж буй хүсэлтийг цуцална. Тоо хэмжээ нь нарийвчлалаа алдалгүй хадгалсан `BigDecimal` утга юм. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` болон бусад цуглуулга ижил байдлаар ажиллана.

### Илгээж, баталгаажуулах {#submit-and-confirm}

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

`submitTransaction` нь Torii гүйлгээг хүлээн авмагц дуусна. `waitForTransactionStatus` нь гүйлгээ `Applied` болоход дуусна.

Хураамжийн хязгаар гарын үсэгтэй гүйлгээний нэг хэсэг юм. Энэ жишээ дээд хязгаарыг гараар тогтооно. Оронд нь яг хураамжид гарын үсэг зурахын тулд `HttpClientTransport.quoteFees`-ийг JSON хэлбэртэй агуулгаар дуудаж, буцаж ирсэн `intent`-ийг гарын үсэг зурахаасаа өмнө агуулгад оруулна уу. SDK `TransactionPayload`-ыг тэр JSON хэлбэр рүү автоматаар хөрвүүлдэггүй.

`SetKeyValueInstruction` зэрэг нийтийн зааврын классууд зааврыг дүрсэлдэг боловч гүйлгээнд дамжуулах форматаар кодолсон заавар хэрэгтэй. Илгээх зааварт тохирох кодлогчийг, жишээ нь `TransferWirePayloadEncoder`-ийг ашиглана уу.

### Үйл явдлыг урсгалаар авах {#stream-events}

::: warning
Зогсоохын тулд `stream.close()`-ийг дуудна уу. Урсгал зөвхөн шууд горимтой бөгөөд өнгөрсөн үйл явдлыг дахин илгээдэггүй. Илгээхээсээ өмнө нээж, дахин холбогдсоны дараа гүйлгээний статусыг уншина уу.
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

### Алдаа боловсруулах {#handle-errors}

Амжилтгүй болсон future нь `CompletionException` шиднэ. Түүний `cause` юу болсныг хэлнэ:

| Онцгой тохиолдол | Утга учир |
| --- | --- |
| `ToriiApiException` | Torii хүсэлтээс татгалзсан. `status`, `code`, `message`, `rejectCode`-ыг уншина уу. |
| `ListQueryException` | Лавлах хүсэлт хүчингүй. SDK түүнийг илгээгээгүй. |
| `TransactionStatusException` | Гүйлгээ `Rejected` эсвэл `Expired` болж дууссан. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Үр дүн тодорхойгүй. `hashHex`-ийг шалгана уу; шинэ гүйлгээ бүү илгээ. |

## Kotlin ба Java-ийн нийцэл {#kotlin-and-java-compatibility}

Нийтийн API нь юуны өмнө Kotlin-д зориулагдсан бөгөөд JVM дуудагчдад хэрэгтэй газарт Java-тай нийцтэй ажиллах боломж өгдөг. Java аппликейшнүүд ижил артефакт ашиглана: жишээ нь `Filter.field("asset").eq(id)` ба `ListQuery.builder().filter(filter).limit(10).build()`. Шинэ Android интеграц дээрх Kotlin артефактуудаас эхлэх хэрэгтэй.

Бүтээх хэрэгслийн багц өөрөө JDK 21 ашигладаг ч Kotlin-ийн бүх модуль эмхэтгэх үед `-Xjdk-release=8`-аар JDK 8 API-ийн нийцлийг мөрдүүлдэг. SDK-ийн кодод JDK 9 ба түүнээс хойших API-ийг бүү ашигла.

## Java дээр шилжүүлэг хийх ба блокийн урсгал хүлээн авах {#transfers-and-block-streams-in-java}

Java кодоос `core-jvm` модулийг шууд ашиглана. `Ledger.transfer` арга нь `1.25` нэгжийн шилжүүлгийг бэлтгэнэ. Эх хөрөнгийн таних тэмдэг болон хүлээн авагчийн `I105` хаягийг дамжуулна. Үр дүнг гүйлгээнд оруулж, гарын үсэг зураад илгээнэ.

`Ledger.watch` арга нь `Applied` үйл явдлыг бодит цагт JSON хэлбэрээр дамжуулна. `StreamingTransportExecutor` бүхий клиент ашиглаж, дуусмагц урсгалыг хаана.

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

Блокийг бүтнээр нь хүлээн авахын тулд `setWebSocketConnector` аргыг баталгаажуулсан холбогч болон `CanReadAllLedgerData` эрхтэйгээр ашиглана. Эхлэх өндөр нь эерэг утгатай `BlockSubscriptionRequest` хүсэлтийг шахаагүй, стандарт Norito хэлбэрээр өгнө. Хоёртын мэдээ бүр нэг бүтэн `BlockMessage` байна; түүнийг өөрийн кодекоор тайлна. Дуусмагц холболтыг хаана.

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

Android дээр (API 26 ба түүнээс дээш) `android.permission.INTERNET` зөвшөөрлийг зарлаж, гурван хийсвэр аргыг хэрэгжүүлнэ. Үеийн тоолуур нь өмнөх холболтын буцах дуудлага дэлгэцийг шинэчлэхээс сэргийлнэ.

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

## Бүтээх ба турших {#build-and-test}

Kotlin SDK README-д тайлбарласны дагуу `IROHA_NATIVE_LIBRARY_PATH`-д ижил эх кодоос бүтээсэн `connect_norito_bridge` сан, `IROHA_KOTLIN_FIXTURE_GEN_BIN`-д `kotlin-fixture-gen`-ийг зааж JVM тестүүдийг ажиллуулна уу; тэдгээргүйгээр native-аас хамааралтай тестүүд бүтэлгүйтнэ:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android билд нэйтив санг `arm64-v8a`, `armeabi-v7a`, `x86_64`-д эмхэтгэнэ. Rust-ийн зорилтууд, `cargo-ndk`, Android NDK 30.0.16248370-ийг суулгаад, дараах хувьсагчдыг тохируулна уу:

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

Сүүлийн хоёр утга аппликейшний хүлээн авах Kagemusha хэтэвчийн файлуудад хэн гарын үсэг зурахыг сонгоно: гарын үсэг зурах эрхтэй талын нэр, мөн түүний Ed25519 нийтийн түлхүүр, арван зургаатын 64 жижиг тэмдэгтээр. Android-ийн нэйтив билд бүр, хэтэвчгүй аппликейшнд ч, хоёуланг нь шаарддаг. Өөрийн аппликейшнд `application-release-v1` нэрийг ашиглана уу.

Android артефактуудыг бүтээнэ үү:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Одоогоор хамарсан боломж {#current-coverage}

Kotlin SDK дараахыг агуулна:

- Norito кодчилол ба декодлолт
- данс ба хөрөнгийн каноник хаягтай ажиллах
- гүйлгээ бүтээх, гарын үсэг зурах, офлайн бүрхүүл
- Torii-ийн HTTP, WebSocket, SSE клиентүүд
- олон гарын үсэг, захиалга, SoraFS, SORA Nexus, болон Холбоос загварууд
- Android-ийн түлхүүрийн сан ба төхөөрөмжийн телеметрийн интеграц
- офлайн QR, Nearby, NFC дамжуулалт; Nearby ба NFC-д зориулсан Android адаптертай
- Kagemusha хэтэвчийн мессеж ба элсүүлэлтийн бичлэг
- Kaigi дуудлагын заавар; [Kaigi-ийн эрх олголт](/mn/guide/tutorials/kaigi.md)-ыг үзнэ үү

Модуль тус бүрийн API болон бүтээх яг тодорхой командыг [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md)-ээс үзнэ үү.
