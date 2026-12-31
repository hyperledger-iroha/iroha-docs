---
translation_locale: kk
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android және Java {#kotlin-android-and-java}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK — JVM және Android қолданбаларына арналған әдепкі клиент құралдары. Ол Iroha репозиторийіндегі `kotlin/` каталогында орналасқан және тасымалданатын кодқа Android тәуелділіктері қосылмауы үшін платформалар бойынша бөлінген.

Оны серверден немесе Android қолданбасынан тізілім күйін оқу, транзакцияларды құрастыру және оларға қол қою, түпкіліктілікті күту және оқиғаларды ағынмен алу үшін пайдаланыңыз.

## Модульдер {#modules}

| Артефакт | Түрі | Қолданылуы |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Таза Kotlin/JVM тіліндегі Norito, деректер моделі, криптография, транзакция, Torii және протокол коды |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android кілттер қоймасы, құрылғы телеметриясы және JNI негізіндегі клиент интеграциялары |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha офлайн әмиянына арналған Android кілт қоймасы және сақтық көшірме ережелері |

Артефактілер Maven Central репозиторийінде әлі жарияланбаған. Оларды Iroha бастапқы кодының бекітілген ревизиясынан жергілікті түрде құрастырып, жариялаңыз. Құрастыруға JDK 21 қажет. JVM қолданбасы үшін тек платформаға тәуелсіз модульді жариялаңыз:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android модульдеріне Android SDK және [Құрастыру және сынау](#build-and-test) бөліміндегі нативті кітапханалар да қажет. Олар дайын болған соң барлық модульді жариялаңыз:

```bash
./gradlew publishToMavenLocal
```

Содан кейін қолданбаңызға қажет артефактіні ғана таңдаңыз:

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

`core-jvm` ішінде Android тәуелділіктері жоқ. Android клиенті мен кілттер қоймасының кодын `client-android` ішінде ұстаңыз, ал `kagemusha-wallet-android` модулін тек Kagemusha әмияны бар қолданбада пайдаланыңыз.

`client-android` үшін Android API 24 немесе одан жоғары деңгейі қажет. `kagemusha-wallet-android` үшін API 26 немесе одан жоғары деңгейі қажет.

### Нативті кітапхана {#native-library}

Ашық кілттен аккаунт ID-ін жасау, ML-DSA қолтаңбасын қою және құпия дәлелдемелер нативті `connect_norito_bridge` кітапханасын шақырады. Ол Android артефактісінің ішінде бар. JVM ортасында оны репозиторийдің түбірінен, нұсқасы бекітілген Rust құралдар жинағымен құрастырып, каталогын абсолютті жол ретінде беріңіз:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Кітапхана болмаса, бұл шақырулар `ERR_NATIVE_BRIDGE_UNAVAILABLE` қатесімен аяқталады.

## Жылдам бастау {#quickstart}

Мысалдар орта айнымалыларын [Жергілікті желіні дайындау](/kk/guide/tutorials/index.md#prepare-a-local-network) бөлімінен оқиды. Олар Ed25519 кілтін стандартты Java API арқылы жүктейді, ал оған Java 15 немесе одан кейінгі нұсқа қажет.

### Қосылу {#connect}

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

`chainDiscriminant` — желінің мекенжай префиксі: әдепкі бойынша 753, Taira желісінде 369. `HttpClientTransport` класы `AutoCloseable` интерфейсін іске асырады; қолданба тоқтағанда оны жабыңыз.

Android жүйесінде кілтті жасауды және сақтауды `IrohaKeyManager` құралына тапсырыңыз. `signerForAlias` Android Keystore қоймасындағы кілт үшін `Signer` нысанын қайтарады.

### Оқу {#read}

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

`page` бір бетті оқиды. `iterate` курсорды өзі жылжытады, ал `close()` орындалып жатқан сұраныстың күшін жояды. Мөлшерлер — нақты `BigDecimal` мәндері. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` және басқа жинақтар дәл осылай жұмыс істейді.

### Жіберу және растау {#submit-and-confirm}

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

`submitTransaction` Torii транзакцияны қабылдағанда аяқталады. `waitForTransactionStatus` транзакция `Applied` болғанда аяқталады.

Комиссия шегі — қол қойылған транзакцияның бөлігі. Бұл мысалда ең жоғарғы мән қолмен белгіленеді. Оның орнына нақты комиссияға қол қою үшін `HttpClientTransport.quoteFees` әдісін мазмұнның JSON түрімен шақырып, қол қоймас бұрын қайтарылған `intent` мәнін мазмұнға енгізіңіз. SDK `TransactionPayload` нысанын сол JSON түріне сіздің орныңызға түрлендірмейді.

`SetKeyValueInstruction` сияқты жалпыға ашық нұсқау кластары нұсқауды сипаттайды, бірақ транзакцияға желілік пішімде кодталған нұсқаулар қажет. Жібергіңіз келетін нұсқау үшін `TransferWirePayloadEncoder` сияқты кодтауышты пайдаланыңыз.

### Оқиғаларды ағынмен алу {#stream-events}

::: warning
Тоқтату үшін `stream.close()` әдісін шақырыңыз. Ағын тек нақты уақытта жұмыс істейді және өткен оқиғаларды қайта жібермейді. Оны транзакцияны жібермес бұрын ашыңыз, ал қайта қосылған соң транзакция мәртебесін оқыңыз.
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

### Қателерді өңдеу {#handle-errors}

Сәтсіз аяқталған future `CompletionException` шығарады. Не болғанын оның `cause` мәні көрсетеді:

| Ерекше жағдай | Мағынасы |
| --- | --- |
| `ToriiApiException` | Torii сұранысты қабылдамады. `status`, `code`, `message` және `rejectCode` мәндерін оқыңыз. |
| `ListQueryException` | Сұрау жарамсыз. SDK оны жіберген жоқ. |
| `TransactionStatusException` | Транзакция `Rejected` немесе `Expired` мәртебесімен аяқталды. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Нәтиже белгісіз. `hashHex` мәнін тексеріңіз; жаңа транзакция жібермеңіз. |

## Kotlin және Java үйлесімділігі {#kotlin-and-java-compatibility}

Жалпыға ашық API алдымен Kotlin тіліне бейімделген және JVM шақырушыларына қажет жерде Java тілімен үйлесімділікті қамтамасыз етеді. Java қолданбалары да сол артефактілерді пайдаланады: мысалы, `Filter.field("asset").eq(id)` және `ListQuery.builder().filter(filter).limit(10).build()`. Жаңа Android интеграцияларын жоғарыдағы Kotlin артефактілерінен бастаған жөн.

Құрастыру құралдар жинағының өзі JDK 21 пайдаланса да, барлық Kotlin модулі компиляция кезінде `-Xjdk-release=8` арқылы JDK 8 API үйлесімділігін талап етеді. SDK кодында JDK 9+ API пайдаланбаңыз.

## Java тілінде аударым жасау және блоктар ағынын алу {#transfers-and-block-streams-in-java}

Java кодында `core-jvm` модулін тікелей қолданыңыз. `Ledger.transfer` әдісі `1.25` бірлікті аударуға дайындайды. Бастапқы активтің идентификаторын және алушының `I105` мекенжайын беріңіз. Нәтижені транзакцияға қосып, оған қол қойыңыз да, жіберіңіз.

`Ledger.watch` әдісі `Applied` оқиғаларын нақты уақытта JSON пішімінде жеткізеді. `StreamingTransportExecutor` бар клиентті пайдаланып, жұмыс аяқталған соң ағынды жабыңыз.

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

Толық блоктарды алу үшін `setWebSocketConnector` әдісін түпнұсқалығы расталған қосқышпен және `CanReadAllLedgerData` рұқсатымен қолданыңыз. Бастапқы биіктігі оң болатын `BlockSubscriptionRequest` сұрауын сығылмаған канондық Norito пішімінде беріңіз. Әрбір екілік хабар — бір толық `BlockMessage`; оны өз кодегіңізбен декодтаңыз. Соңында сеансты жабыңыз.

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

Android жүйесінде (API 26 және одан жоғары) `android.permission.INTERNET` рұқсатын жариялап, үш абстрактілі әдісті іске асырыңыз. Буын санауышы алдыңғы сеанстың кері шақыруларына экранды жаңартуға жол бермейді.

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

## Құрастыру және сынау {#build-and-test}

Kotlin SDK README файлында сипатталғандай, JVM тесттерін `IROHA_NATIVE_LIBRARY_PATH` ішіндегі бір бастапқы кодтан құрастырылған `connect_norito_bridge` кітапханасымен және `IROHA_KOTLIN_FIXTURE_GEN_BIN` ішіндегі `kotlin-fixture-gen` құралымен іске қосыңыз; оларсыз нативті кодқа тәуелді тесттер сәтсіз аяқталады:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android құрастыруы нативті кітапхананы `arm64-v8a`, `armeabi-v7a` және `x86_64` үшін компиляциялайды. Rust нысаналы платформаларын, `cargo-ndk` құралын және Android NDK 30.0.16248370 нұсқасын орнатып, содан кейін мына айнымалыларды белгілеңіз:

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

Соңғы екі мән қолданба қабылдайтын Kagemusha әмиян файлдарына кім қол қоятынын таңдайды: уәкілетті тараптың атауы және оның ашық Ed25519 кілті, 64 кіші әріпті он алтылық цифр түрінде. Android жүйесіне арналған әрбір нативті құрастыру екеуін де талап етеді, тіпті қолданбада әмиян болмаса да. Өз қолданбаңыз үшін `application-release-v1` атауын пайдаланыңыз.

Android артефактілерін құрастырыңыз:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Ағымдағы қамту {#current-coverage}

Kotlin SDK мыналарды қамтиды:

- Norito пішімінде кодтау және декодтау
- аккаунт пен активтің канондық мекенжайларымен жұмыс
- транзакцияларды құрастыру, оларға қол қою және офлайн конверттер
- Torii қызметінің HTTP, WebSocket және SSE клиенттері
- көпқолтаңба, жазылым, SoraFS, SORA Nexus, және Connect модельдері
- Android кілттер қоймасы мен құрылғы телеметриясының интеграциялары
- офлайн QR, Nearby және NFC тасымал арналары, Nearby мен NFC үшін Android адаптерлерімен бірге
- Kagemusha әмиянының хабарлары және тіркеу жазбалары
- Kaigi қоңырауының нұсқаулары; [Kaigi авторизациясы](/kk/guide/tutorials/kaigi.md) бөлімін қараңыз

Әр модульге тән API мен нақты құрастыру пәрмендерін [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) файлынан қараңыз.
