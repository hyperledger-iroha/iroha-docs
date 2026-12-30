---
translation_locale: uz
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android va Java {#kotlin-android-and-java}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK — JVM va Android ilovalari uchun standart mijoz to‘plami. U Iroha repozitoriysidagi `kotlin/` katalogida joylashgan va platformalar bo‘yicha ajratilgan, shuning uchun portativ kodga Android bog‘liqliklari qo‘shilmaydi.

Undan server yoki Android ilovasida reyestr holatini o‘qish, tranzaksiyalarni tuzish va imzolash, yakuniylikni kutish hamda hodisalar oqimini o‘qish uchun foydalaning.

## Modullar {#modules}

| Artefakt | Turi | Vazifasi |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Faqat Kotlin/JVM tilida yozilgan Norito, ma’lumotlar modeli, kriptografiya, tranzaksiya, Torii va protokol kodi |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android kalitlar ombori, qurilma telemetriyasi va JNI asosidagi mijoz integratsiyalari |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha oflayn hamyoni uchun Android kalit ombori va zaxira nusxa olish qoidalari |

Artefaktlar hali Maven Central omborida e’lon qilinmagan. Ularni qat’iy belgilangan Iroha manba kodi reviziyasidan mahalliy ravishda yig‘ing va e’lon qiling. Yig‘ish uchun JDK 21 kerak. JVM ilovasi uchun faqat ko‘chma modulni e’lon qiling:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android modullariga Android SDK va [Yig‘ish va sinash](#build-and-test) bo‘limidagi nativ kutubxonalar ham kerak. Ular tayyor bo‘lgach, barcha modullarni e’lon qiling:

```bash
./gradlew publishToMavenLocal
```

Keyin faqat ilovangizga kerak artefaktni tanlang:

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

`core-jvm` tarkibida Android bog‘liqliklari yo‘q. Android mijozi va kalitlar ombori kodini `client-android` modulida saqlang, `kagemusha-wallet-android` modulidan esa faqat Kagemusha hamyoni bor ilovada foydalaning.

`client-android` uchun Android API 24 yoki undan yuqori daraja kerak. `kagemusha-wallet-android` uchun API 26 yoki undan yuqori daraja kerak.

### Nativ kutubxona {#native-library}

Ochiq kalitdan hisob identifikatorini yaratish, ML-DSA imzolash va maxfiy isbotlar nativ `connect_norito_bridge` kutubxonasini chaqiradi. U Android artefakti tarkibida bor. JVM uchun uni repozitoriy ildizidan versiyasi qat’iy belgilangan Rust vositalar to‘plami bilan yig‘ing va katalogini mutlaq yo‘l sifatida bering:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Kutubxona bo‘lmasa, bu chaqiruvlar `ERR_NATIVE_BRIDGE_UNAVAILABLE` xatosi bilan tugaydi.

## Tezkor boshlash {#quickstart}

Misollar [Mahalliy tarmoqni tayyorlash](/uz/guide/tutorials/index.md#prepare-a-local-network) bo‘limidagi muhit o‘zgaruvchilarini o‘qiydi. Ular Ed25519 kalitini standart Java API orqali yuklaydi, buning uchun Java 15 yoki undan yangi versiya kerak.

### Ulanish {#connect}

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

`chainDiscriminant` — tarmoqning manzil prefiksi: standart holatda 753, Taira tarmog‘ida 369. `HttpClientTransport` `AutoCloseable` interfeysini amalga oshiradi; ilova to‘xtaganda uni yoping.

Android tizimida esa kalitni `IrohaKeyManager` yaratsin va saqlasin. `signerForAlias` Android Keystore omboridagi kalit uchun `Signer` qaytaradi.

### O‘qish {#read}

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

`page` bitta sahifani o‘qiydi. `iterate` kursorni kuzatib boradi, `close()` esa bajarilayotgan so‘rovni bekor qiladi. Miqdorlar aniq `BigDecimal` qiymatlaridir. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` va boshqa to‘plamlar ham xuddi shunday ishlaydi.

### Yuborish va tasdiqlash {#submit-and-confirm}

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

`submitTransaction` Torii tranzaksiyani qabul qilganda yakunlanadi. `waitForTransactionStatus` esa u `Applied` holatiga o‘tganda yakunlanadi.

Komissiya cheklovi imzolangan tranzaksiyaning bir qismidir. Bu misolda eng yuqori qiymat qo‘lda belgilanadi. Buning o‘rniga aniq komissiyani imzolash uchun JSON shaklidagi foydali yuk bilan `HttpClientTransport.quoteFees` ni chaqiring va imzolashdan oldin qaytgan `intent` ni foydali yukka joylang. SDK `TransactionPayload` ni bu JSON shakliga siz uchun o‘girib bermaydi.

`SetKeyValueInstruction` kabi ochiq ko‘rsatma sinflari ko‘rsatmani tavsiflaydi, ammo tranzaksiyaga uzatish formatida kodlangan ko‘rsatmalar kerak. Yubormoqchi bo‘lgan ko‘rsatmangiz uchun `TransferWirePayloadEncoder` kabi kodlovchidan foydalaning.

### Hodisalar oqimini o‘qish {#stream-events}

::: warning
To‘xtatish uchun `stream.close()` ni chaqiring. Oqim faqat jonli uzatiladi va o‘tgan hodisalarni qayta yubormaydi. Uni tranzaksiyani yuborishdan oldin oching, qayta ulangandan keyin esa tranzaksiya holatini o‘qing.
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

### Xatolarni qayta ishlash {#handle-errors}

Muvaffaqiyatsiz tugagan future obyekti `CompletionException` istisnosini chiqaradi. Uning `cause` maydoni nima bo‘lganini ko‘rsatadi:

| Istisno | Ma’nosi |
| --- | --- |
| `ToriiApiException` | Torii so‘rovni rad etdi. `status`, `code`, `message` va `rejectCode` ni o‘qing. |
| `ListQueryException` | So‘rov yaroqsiz. SDK uni yubormadi. |
| `TransactionStatusException` | Tranzaksiya `Rejected` yoki `Expired` holatida tugadi. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Natija noma’lum. `hashHex` ni tekshiring; yangi tranzaksiya yubormang. |

## Kotlin va Java mosligi {#kotlin-and-java-compatibility}

Ochiq API birinchi navbatda Kotlin uchun mo‘ljallangan va JVM chaqiruvchilariga kerak joylarda Java bilan moslikni ta’minlaydi. Java ilovalari ham shu artefaktlardan foydalanadi: masalan, `Filter.field("asset").eq(id)` va `ListQuery.builder().filter(filter).limit(10).build()`. Yangi Android integratsiyalarini yuqoridagi Kotlin artefaktlaridan boshlash kerak.

Yig‘ish vositalari to‘plamining o‘zi JDK 21 dan foydalansa ham, barcha Kotlin modullari kompilyatsiya vaqtida `-Xjdk-release=8` yordamida JDK 8 API mosligini majburiy qiladi. SDK kodida JDK 9+ API interfeyslaridan foydalanmang.

## Java orqali oʻtkazmalar va bloklar oqimi {#transfers-and-block-streams-in-java}

Java kodida `core-jvm` modulidan bevosita foydalaning. `Ledger.transfer` usuli `1.25` birlikni oʻtkazishga tayyorlaydi. Manba aktivining identifikatori va oluvchining `I105` manzilini bering. Natijani tranzaksiyaga qoʻshing, soʻng uni imzolab yuboring.

`Ledger.watch` usuli `Applied` hodisalarini real vaqtda JSON formatida yetkazadi. `StreamingTransportExecutor` bilan jihozlangan mijozdan foydalaning va ish tugagach oqimni yoping.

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

Toʻliq bloklarni olish uchun `setWebSocketConnector` usulidan autentifikatsiyadan oʻtgan ulagich va `CanReadAllLedgerData` ruxsati bilan foydalaning. Boshlangʻich balandligi musbat boʻlgan `BlockSubscriptionRequest` soʻrovini siqilmagan kanonik Norito formatida bering. Har bir ikkilik xabar bitta toʻliq `BlockMessage` xabaridir; uni oʻz kodekingiz bilan dekodlang. Ish tugagach seansni yoping.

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

Android tizimida (API 26 yoki yuqori) `android.permission.INTERNET` ruxsatini eʼlon qiling va uchta mavhum usulni amalga oshiring. Avlod hisoblagichi oldingi seansga tegishli qayta chaqiruvlarning ekranni yangilashiga yoʻl qoʻymaydi.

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

## Yig‘ish va sinash {#build-and-test}

JVM testlarini Kotlin SDK README da tavsiflanganidek, `IROHA_NATIVE_LIBRARY_PATH` da shu manbadan yig‘ilgan `connect_norito_bridge` kutubxonasi va `IROHA_KOTLIN_FIXTURE_GEN_BIN` da `kotlin-fixture-gen` bilan ishga tushiring; ularsiz nativ kodga bog‘liq testlar muvaffaqiyatsiz tugaydi:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android yig‘ish jarayoni nativ kutubxonani `arm64-v8a`, `armeabi-v7a` va `x86_64` uchun kompilyatsiya qiladi. Rust yig‘ish maqsadlarini, `cargo-ndk` va Android NDK 30.0.16248370 vositalarini o‘rnating, so‘ngra quyidagi o‘zgaruvchilarni belgilang:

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

Oxirgi ikki qiymat ilova qabul qiladigan Kagemusha hamyon fayllarini kim imzolashini belgilaydi: vakolat nomi va uning 64 ta kichik harfli o‘n oltilik belgidan iborat ochiq Ed25519 kaliti. Android uchun har bir nativ yig‘ish, hatto ilovada hamyon bo‘lmasa ham, ikkalasini talab qiladi. O‘z ilovangiz uchun `application-release-v1` nomidan foydalaning.

Android artefaktlarini yig‘ing:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Hozirgi qamrov {#current-coverage}

Kotlin SDK quyidagilarni o‘z ichiga oladi:

- Norito formatida kodlash va dekodlash
- kanonik hisob va aktiv manzillari bilan ishlash
- tranzaksiyalarni tuzish, imzolash va oflayn o‘ramlar
- Torii HTTP, WebSocket va SSE mijozlari
- ko‘p imzo, obuna, SoraFS, SORA Nexus, va Connect modellari
- Android kalitlar ombori va qurilma telemetriyasi integratsiyalari
- oflayn QR, Nearby va NFC transportlari hamda Nearby va NFC uchun Android adapterlari
- Kagemusha hamyon xabarlari va ro‘yxatga olish yozuvlari
- Kaigi qo‘ng‘iroq ko‘rsatmalari; [Kaigi avtorizatsiyasi](/uz/guide/tutorials/kaigi.md) bo‘limiga qarang

Modullarga xos API interfeyslari va aniq yig‘ish buyruqlari uchun [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) hujjatiga qarang.
