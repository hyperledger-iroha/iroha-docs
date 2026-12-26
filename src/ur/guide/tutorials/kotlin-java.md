---
translation_locale: ur
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: e7e51d6292ef6dc7d5f99d08c0a55235c62b2de3f3b726fa08792a36486e4c7a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Kotlin، Android اور Java {#kotlin-android-and-java}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK، JVM اور Android ایپلیکیشنز کے لیے ڈیفالٹ کلائنٹ اسٹیک ہے۔ یہ Iroha ریپوزٹری کی `kotlin/` ڈائریکٹری میں ہے اور پلیٹ فارم کے لحاظ سے تقسیم ہے تاکہ پورٹیبل کوڈ میں Android کی ڈیپنڈنسیز نہ آئیں۔

سرور یا Android ایپ سے لیجر کی حالت پڑھنے، ٹرانزیکشنز بنانے اور ان پر دستخط کرنے، حتمیت کا انتظار کرنے اور ایونٹس اسٹریم کرنے کے لیے اسے استعمال کریں۔

## ماڈیولز {#modules}

| آرٹیفیکٹ | قسم | استعمال |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | خالص Kotlin/JVM میں Norito، ڈیٹا ماڈل، کرپٹوگرافی، ٹرانزیکشن، Torii اور پروٹوکول کا کوڈ |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android کا کلیدی اسٹور، ڈیوائس کی ٹیلی میٹری، اور JNI پر مبنی کلائنٹ انٹیگریشنز |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha آف لائن والیٹ کے لیے Android پر کلیدوں کی اسٹوریج اور بیک اپ کے اصول |

یہ آرٹیفیکٹس ابھی Maven Central پر شائع نہیں ہوئے۔ انہیں Iroha کے پن شدہ سورس ریویژن سے مقامی طور پر بلڈ اور شائع کریں۔ بلڈ کے لیے JDK 21 درکار ہے۔ JVM ایپلیکیشن کے لیے صرف پورٹیبل ماڈیول شائع کریں:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android ماڈیولز کے لیے Android SDK اور [بلڈ اور ٹیسٹ](#build-and-test) میں بیان کردہ نیٹو لائبریریاں بھی درکار ہیں۔ یہ تیار ہوں تو تمام ماڈیولز شائع کریں:

```bash
./gradlew publishToMavenLocal
```

پھر صرف وہی آرٹیفیکٹ منتخب کریں جو آپ کی ایپلیکیشن کو درکار ہے:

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

`core-jvm` میں Android کی کوئی ڈیپنڈنسی نہیں۔ Android کلائنٹ اور کلیدی اسٹور کا کوڈ `client-android` میں رکھیں، اور `kagemusha-wallet-android` صرف ایسی ایپ میں استعمال کریں جس میں Kagemusha والیٹ ہو۔

`client-android` کے لیے Android API لیول 24 یا اس کے بعد کا ورژن درکار ہے۔ `kagemusha-wallet-android` کے لیے API لیول 26 یا اس کے بعد کا۔

### نیٹو لائبریری {#native-library}

عوامی کلید سے اکاؤنٹ آئی ڈی بنانا، ML-DSA سے دستخط، اور رازدارانہ ثبوت نیٹو `connect_norito_bridge` لائبریری کو کال کرتے ہیں۔ Android آرٹیفیکٹ میں یہ شامل ہے۔ JVM پر اسے ریپوزٹری کی روٹ ڈائریکٹری سے پن شدہ Rust ٹول چین کے ساتھ بلڈ کریں، اور اس کی ڈائریکٹری مطلق پاتھ کے طور پر دیں:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

لائبریری کے بغیر یہ کالز `ERR_NATIVE_BRIDGE_UNAVAILABLE` کے ساتھ ناکام ہو جاتی ہیں۔

## فوری آغاز {#quickstart}

مثالیں [مقامی نیٹ ورک تیار کریں](/ur/guide/tutorials/index.md#prepare-a-local-network) میں دیے گئے ماحولیاتی متغیرات پڑھتی ہیں۔ وہ Ed25519 کلید معیاری Java API سے لوڈ کرتی ہیں، جس کے لیے Java 15 یا بعد کا ورژن درکار ہے۔

### جڑیں {#connect}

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

`chainDiscriminant` نیٹ ورک کا ایڈریس پریفکس ہے: ڈیفالٹ طور پر 753 اور Taira پر 369۔ `HttpClientTransport` میں `AutoCloseable` نافذ ہے؛ ایپلیکیشن رکنے پر اسے بند کریں۔

Android پر کلید بنانے اور رکھنے کا کام اس کے بجائے `IrohaKeyManager` کو کرنے دیں۔ `signerForAlias` Android Keystore میں موجود کلید کے لیے `Signer` واپس کرتا ہے۔

### پڑھیں {#read}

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

`page` ایک صفحہ پڑھتا ہے۔ `iterate` کرسر کے ساتھ آگے بڑھتا رہتا ہے، اور `close()` جاری درخواست منسوخ کر دیتا ہے۔ مقداریں عین `BigDecimal` قدریں ہوتی ہیں۔ `domains`، `accounts`، `assetDefinitions`، `nfts`، `rwas`، `transactions`، `accountTransactions(id)` اور دوسرے مجموعے اسی طرح کام کرتے ہیں۔

### جمع کرائیں اور تصدیق کریں {#submit-and-confirm}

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

`submitTransaction` اس وقت مکمل ہوتا ہے جب Torii ٹرانزیکشن قبول کر لے۔ `waitForTransactionStatus` اس وقت مکمل ہوتا ہے جب وہ `Applied` ہو جائے۔

فیس کی حد دستخط شدہ ٹرانزیکشن کا حصہ ہے۔ اس مثال میں زیادہ سے زیادہ حد ہاتھ سے مقرر کی گئی ہے۔ اس کے بجائے عین فیس پر دستخط کرنے کے لیے پے لوڈ کی JSON شکل کے ساتھ `HttpClientTransport.quoteFees` کال کریں، اور دستخط سے پہلے واپس آنے والا `intent` پے لوڈ میں ڈالیں۔ SDK آپ کے لیے `TransactionPayload` کو اس JSON شکل میں تبدیل نہیں کرتا۔

`SetKeyValueInstruction` جیسی عوامی انسٹرکشن کلاسیں انسٹرکشن کو بیان کرتی ہیں، مگر ٹرانزیکشن کو ترسیلی فارمیٹ میں انکوڈ شدہ انسٹرکشنز درکار ہوتی ہیں۔ جو انسٹرکشن بھیجنی ہو، اس کا انکوڈر استعمال کریں، جیسے `TransferWirePayloadEncoder`۔

### ایونٹس اسٹریم کریں {#stream-events}

::: warning
روکنے کے لیے `stream.close()` کال کریں۔ اسٹریم صرف لائیو ہوتی ہے اور گزشتہ ایونٹس دوبارہ نہیں بھیجتی۔ اسے جمع کرانے سے پہلے کھولیں، اور دوبارہ جڑنے کے بعد ٹرانزیکشن کا اسٹیٹس پڑھیں۔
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

### خرابیوں سے نمٹیں {#handle-errors}

ناکام فیوچر `CompletionException` پھینکتا ہے۔ اس کا `cause` بتاتا ہے کہ کیا ہوا:

| ایکسیپشن | مطلب |
| --- | --- |
| `ToriiApiException` | Torii نے درخواست رد کر دی۔ `status`، `code`، `message` اور `rejectCode` پڑھیں۔ |
| `ListQueryException` | کوئری غلط ہے۔ SDK نے اسے نہیں بھیجا۔ |
| `TransactionStatusException` | ٹرانزیکشن `Rejected` یا `Expired` پر ختم ہوئی۔ |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | نتیجہ معلوم نہیں۔ `hashHex` جانچیں؛ نئی ٹرانزیکشن نہ بھیجیں۔ |

## Kotlin اور Java کی مطابقت {#kotlin-and-java-compatibility}

عوامی API بنیادی طور پر Kotlin کے لیے ہے، اور جہاں JVM کے کال کرنے والوں کو ضرورت ہو وہاں Java کے ساتھ مطابقت فراہم کرتا ہے۔ Java ایپلیکیشنز یہی آرٹیفیکٹس استعمال کرتی ہیں: مثلاً `Filter.field("asset").eq(id)` اور `ListQuery.builder().filter(filter).limit(10).build()`۔ Android کی نئی انٹیگریشنز اوپر دیے گئے Kotlin آرٹیفیکٹس سے شروع ہونی چاہییں۔

Kotlin کے تمام ماڈیولز کمپائل کے وقت `-Xjdk-release=8` کے ذریعے JDK 8 API کی مطابقت لازم کرتے ہیں، حالانکہ بلڈ ٹول چین خود JDK 21 استعمال کرتا ہے۔ SDK کے کوڈ میں JDK 9+ API استعمال نہ کریں۔

## بلڈ اور ٹیسٹ {#build-and-test}

پورٹیبل JVM ٹیسٹس چلائیں:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

ان میں سے بعض ٹیسٹس کے لیے `IROHA_NATIVE_LIBRARY_PATH` میں نیٹو لائبریری درکار ہے۔

Android بلڈ نیٹو لائبریری کو `arm64-v8a`، `armeabi-v7a` اور `x86_64` کے لیے کمپائل کرتا ہے۔ Rust ٹارگٹس، `cargo-ndk` اور Android NDK 30.0.16248370 انسٹال کریں، پھر یہ متغیرات سیٹ کریں:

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

آخری دو قدریں طے کرتی ہیں کہ ایپ کی قبول کردہ Kagemusha والیٹ فائلوں پر کون دستخط کرتا ہے: ایک مجاز دستخط کنندہ کا نام، اور اس کی عوامی Ed25519 کلید 64 چھوٹے ہیکسا ڈیسیمل ہندسوں کی شکل میں۔ Android کے ہر نیٹو بلڈ کے لیے دونوں لازم ہیں، چاہے ایپ میں والیٹ نہ ہو۔ اپنی ایپلیکیشن کے لیے نام `application-release-v1` استعمال کریں۔

Android آرٹیفیکٹس بلڈ کریں:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## موجودہ سپورٹ {#current-coverage}

Kotlin SDK میں یہ شامل ہیں:

- Norito انکوڈنگ اور ڈیکوڈنگ
- اکاؤنٹ اور اثاثے کے کینونیکل ایڈریسز کی ہینڈلنگ
- ٹرانزیکشن بنانا، اس پر دستخط کرنا، اور آف لائن اینویلپس
- Torii کے HTTP، WebSocket اور SSE کلائنٹس
- ملٹی سگ، سبسکرپشن، SoraFS، Nexus اور Connect کے ماڈلز
- Android کے کلیدی اسٹور اور ڈیوائس کی ٹیلی میٹری کی انٹیگریشنز
- آف لائن QR، Nearby اور NFC ٹرانسپورٹس، جن میں Nearby اور NFC کے Android اڈاپٹرز شامل ہیں
- Kagemusha والیٹ کے پیغامات اور اندراج کے ریکارڈز
- Kaigi کال کی انسٹرکشنز؛ [Kaigi کی اجازت دہی](/ur/guide/tutorials/kaigi.md) دیکھیں

ہر ماڈیول کے API اور درست بلڈ کمانڈز کے لیے [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/kotlin/README.md) دیکھیں۔
