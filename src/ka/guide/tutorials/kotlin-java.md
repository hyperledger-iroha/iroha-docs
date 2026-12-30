---
translation_locale: ka
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android და Java {#kotlin-android-and-java}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK არის ნაგულისხმევი კლიენტი JVM და Android აპლიკაციებისთვის. ის Iroha-ს რეპოზიტორიის `kotlin/` დირექტორიაშია და პლატფორმების მიხედვით არის დაყოფილი, რათა პორტაბელური კოდი Android-ზე დამოკიდებული არ გახდეს.

გამოიყენეთ ის სერვერიდან ან Android აპლიკაციიდან რეესტრის მდგომარეობის წასაკითხად, ტრანზაქციების ასაგებად და ხელმოსაწერად, ფინალურობის დასალოდებლად და მოვლენების ნაკადის მისაღებად.

## მოდულები {#modules}

| არტეფაქტი | ტიპი | გამოყენება |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | მხოლოდ Kotlin/JVM-ზე დაწერილი კოდი Norito-სთვის, მონაცემთა მოდელისთვის, კრიპტოგრაფიისთვის, ტრანზაქციებისთვის, Torii-სა და პროტოკოლისთვის |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android-ის გასაღებების საცავი, მოწყობილობის ტელემეტრია და კლიენტის ინტეგრაციები JNI-ით |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android-ის გასაღებების საცავი და სარეზერვო ასლის წესები Kagemusha ოფლაინ საფულისთვის |

არტეფაქტები Maven Central-ში ჯერ გამოქვეყნებული არ არის. ააწყვეთ და გამოაქვეყნეთ ისინი ლოკალურად Iroha-ს დაფიქსირებული საწყისი რევიზიიდან. აწყობას JDK 21 სჭირდება. JVM აპლიკაციისთვის მხოლოდ პორტატიული მოდული გამოაქვეყნეთ:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android მოდულებს ასევე სჭირდება Android SDK და ნატიური ბიბლიოთეკები სექციიდან [აწყობა და ტესტირება](#build-and-test). როცა ისინი მზად არის, გამოაქვეყნეთ ყველა მოდული:

```bash
./gradlew publishToMavenLocal
```

შემდეგ აირჩიეთ მხოლოდ ის არტეფაქტი, რომელიც თქვენს აპლიკაციას სჭირდება:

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

`core-jvm` Android-ზე დამოკიდებულებებს არ შეიცავს. Android კლიენტისა და გასაღებების საცავის კოდი `client-android`-ში შეინახეთ, `kagemusha-wallet-android` კი მხოლოდ ისეთ აპლიკაციაში გამოიყენეთ, რომელსაც Kagemusha საფულე აქვს.

`client-android`-ს სჭირდება Android API დონე 24 ან უფრო ახალი. `kagemusha-wallet-android`-ს სჭირდება API დონე 26 ან უფრო ახალი.

### ნატიური ბიბლიოთეკა {#native-library}

ანგარიშის ID-ის შექმნა საჯარო გასაღებიდან, ML-DSA ხელმოწერა და კონფიდენციალური მტკიცებულებები ნატიურ `connect_norito_bridge` ბიბლიოთეკას იძახებს. Android არტეფაქტი მას შეიცავს. JVM-ზე ის რეპოზიტორიის ძირეული დირექტორიიდან Rust-ის დაფიქსირებული ინსტრუმენტებით ააწყვეთ და მისი დირექტორია აბსოლუტური გზით გადაეცით:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

ბიბლიოთეკის გარეშე ეს გამოძახებები შეცდომით `ERR_NATIVE_BRIDGE_UNAVAILABLE` სრულდება.

## სწრაფი დაწყება {#quickstart}

მაგალითები გარემოს ცვლადებს სექციიდან [ლოკალური ქსელის მომზადება](/ka/guide/tutorials/index.md#prepare-a-local-network) კითხულობს. ისინი Ed25519 გასაღებს სტანდარტული Java API-ით ტვირთავს, რომელსაც Java 15 ან უფრო ახალი სჭირდება.

### დაკავშირება {#connect}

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

`chainDiscriminant` ქსელის მისამართის პრეფიქსია: ნაგულისხმევად 753, Taira-ზე კი 369. `HttpClientTransport` `AutoCloseable`-ს ახორციელებს; დახურეთ ის, როცა აპლიკაცია ჩერდება.

Android-ზე გასაღების შექმნა და შენახვა `IrohaKeyManager`-ს მიანდეთ. `signerForAlias` აბრუნებს `Signer`-ს გასაღებისთვის, რომელიც Android Keystore-შია.

### წაკითხვა {#read}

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

`page` ერთ გვერდს კითხულობს. `iterate` კურსორს მიჰყვება, `close()` კი მიმდინარე მოთხოვნას აუქმებს. რაოდენობები ზუსტი `BigDecimal` მნიშვნელობებია. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` და სხვა კოლექციები იმავე გზით მუშაობს.

### გაგზავნა და დადასტურება {#submit-and-confirm}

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

`submitTransaction` სრულდება, როცა Torii ტრანზაქციას იღებს. `waitForTransactionStatus` სრულდება, როცა ის `Applied` ხდება.

საკომისიოს ლიმიტი ხელმოწერილი ტრანზაქციის ნაწილია. ეს მაგალითი მაქსიმუმს ხელით ადგენს. ზუსტ საკომისიოზე ხელმოსაწერად ამის ნაცვლად გამოიძახეთ `HttpClientTransport.quoteFees` შიგთავსით JSON ფორმაში და ხელმოწერამდე დაბრუნებული `intent` შიგთავსში ჩასვით. SDK `TransactionPayload`-ს თქვენ ნაცვლად ამ JSON ფორმაში არ გარდაქმნის.

ინსტრუქციის საჯარო კლასები, მაგალითად, `SetKeyValueInstruction`, ინსტრუქციას აღწერს, მაგრამ ტრანზაქციას გადაცემის ფორმატში კოდირებული ინსტრუქციები სჭირდება. იმ ინსტრუქციისთვის, რომლის გაგზავნაც გსურთ, გამოიყენეთ კოდირების კლასი, მაგალითად, `TransferWirePayloadEncoder`.

### მოვლენების ნაკადის მიღება {#stream-events}

::: warning
შესაჩერებლად გამოიძახეთ `stream.close()`. ნაკადი მხოლოდ რეალურ დროში მუშაობს და წარსულ მოვლენებს არ იმეორებს. გახსენით ის გაგზავნამდე და ხელახლა დაკავშირების შემდეგ ტრანზაქციის სტატუსი წაიკითხეთ.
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

### შეცდომების დამუშავება {#handle-errors}

შეცდომით დასრულებული future გამოსცემს `CompletionException`-ს. რა მოხდა, მისი `cause` გეტყვით:

| გამონაკლისი | მნიშვნელობა |
| --- | --- |
| `ToriiApiException` | Torii-მ მოთხოვნა უარყო. წაიკითხეთ `status`, `code`, `message` და `rejectCode`. |
| `ListQueryException` | მოთხოვნა არასწორია. SDK-მ ის არ გაგზავნა. |
| `TransactionStatusException` | ტრანზაქცია `Rejected` ან `Expired` სტატუსით დასრულდა. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | შედეგი უცნობია. შეამოწმეთ `hashHex`; ახალი ტრანზაქცია არ გააგზავნოთ. |

## Kotlin-ისა და Java-ს თავსებადობა {#kotlin-and-java-compatibility}

საჯარო API პირველ რიგში Kotlin-ისთვისაა შექმნილი და იქ, სადაც ეს JVM-ის გამომძახებლებს სჭირდება, Java-სთან თავსებადობას უზრუნველყოფს. Java აპლიკაციები იმავე არტეფაქტებს იყენებს: მაგალითად, `Filter.field("asset").eq(id)` და `ListQuery.builder().filter(filter).limit(10).build()`. ახალი Android ინტეგრაციები ზემოთ მოცემული Kotlin არტეფაქტებით უნდა დაიწყოს.

Kotlin-ის ყველა მოდული კომპილაციისას `-Xjdk-release=8`-ით JDK 8 API-სთან თავსებადობას მოითხოვს, თუმცა აწყობის ინსტრუმენტები თავად JDK 21-ს იყენებს. SDK-ის კოდში JDK 9+ API არ გამოიყენოთ.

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

სრული ბლოკების მისაღებად გამოიყენეთ `setWebSocketConnector` ავთენტიფიცირებული კონექტორითა და `CanReadAllLedgerData` ნებართვით. მიუთითეთ დადებითი საწყისი სიმაღლე და გადაეცით `BlockSubscriptionRequest` შეუკუმშავი, კანონიკური Norito ფორმატით. თითოეული ბინარული შეტყობინება ერთი სრული `BlockMessage`-ია; გაშიფრეთ ის საკუთარი კოდეკით. დასრულებისას დახურეთ სესია.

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

## აწყობა და ტესტირება {#build-and-test}

გაუშვით JVM ტესტები იმავე წყაროდან აგებული `connect_norito_bridge` ბიბლიოთეკით `IROHA_NATIVE_LIBRARY_PATH`-ში და `kotlin-fixture-gen`-ით `IROHA_KOTLIN_FIXTURE_GEN_BIN`-ში, როგორც ეს Kotlin SDK-ის README-შია აღწერილი; მათ გარეშე ნატიურ კომპონენტებზე დამოკიდებული ტესტები ვერ გაივლის:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android-ის აწყობა ნატიურ ბიბლიოთეკას `arm64-v8a`-სთვის, `armeabi-v7a`-სთვის და `x86_64`-ისთვის აკომპილირებს. დააყენეთ Rust-ის სამიზნე პლატფორმები, `cargo-ndk` და Android NDK 30.0.16248370, შემდეგ კი დააყენეთ ეს ცვლადები:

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

ბოლო ორი მნიშვნელობა ირჩევს, ვინ აწერს ხელს Kagemusha საფულის ფაილებს, რომლებსაც აპლიკაცია იღებს: უფლებამოსილი ხელმომწერის სახელი და მისი საჯარო Ed25519 გასაღები, 64 პატარა ასოთი ჩაწერილი თექვსმეტობითი ციფრი. ორივეს Android-ის ყოველი ნატიური აწყობა მოითხოვს, საფულის გარეშე აპლიკაციისთვისაც კი. თქვენი საკუთარი აპლიკაციისთვის გამოიყენეთ სახელი `application-release-v1`.

ააწყვეთ Android არტეფაქტები:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## მიმდინარე შესაძლებლობები {#current-coverage}

Kotlin SDK მოიცავს შემდეგს:

- Norito კოდირება და დეკოდირება
- ანგარიშებისა და აქტივების კანონიკური მისამართების დამუშავება
- ტრანზაქციების აგება, ხელმოწერა და ქსელგარეშე კონტეინერები
- Torii-ს HTTP, WebSocket და SSE კლიენტები
- მულტიხელმოწერით, აბონენტობით, SoraFS, SORA Nexus და Connect-ის მოდელებით
- ინტეგრაციები Android-ის გასაღებების საცავთან და მოწყობილობის ტელემეტრიასთან
- ოფლაინ QR, Nearby და NFC ტრანსპორტები, Nearby-სა და NFC-ის Android ადაპტერებით
- Kagemusha საფულის შეტყობინებები და ჩარიცხვის ჩანაწერები
- Kaigi ზარის ინსტრუქციები; იხილეთ [Kaigi-ს ავტორიზაცია](/ka/guide/tutorials/kaigi.md)

მოდულების API და აწყობის ზუსტი ბრძანებები იხილეთ ფაილში [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md).
