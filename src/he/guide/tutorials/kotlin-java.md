---
translation_locale: he
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: e7e51d6292ef6dc7d5f99d08c0a55235c62b2de3f3b726fa08792a36486e4c7a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Kotlin, Android ו-Java {#kotlin-android-and-java}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

ה-SDK של Kotlin הוא ערכת הלקוח של ברירת המחדל ליישומי JVM ו-Android. הוא נמצא תחת `kotlin/` במאגר Iroha ומחולק לפי פלטפורמה, כדי שקוד נייד לא יקבל תלויות ב-Android.

השתמשו בו כדי לקרוא את מצב ספר החשבונות, לבנות עסקאות ולחתום עליהן, להמתין לסופיות ולהזרים אירועים משרת או מיישום Android.

## מודולים {#modules}

| ארטיפקט | סוג | שימוש |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | קוד Kotlin/JVM טהור עבור Norito, מודל הנתונים, קריפטוגרפיה, עסקאות, Torii ופרוטוקולים |
| `org.hyperledger.iroha.sdk:client-android` | AAR | מאגר המפתחות של Android, טלמטריה של המכשיר ושילובי לקוח מבוססי JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | כללי אחסון מפתחות וגיבוי ב-Android לארנק הלא מקוון של Kagemusha |

הארטיפקטים עדיין אינם מפורסמים ב-Maven Central. בנו ופרסמו אותם באופן מקומי מגרסת הקוד הקבועה של Iroha. הבנייה דורשת JDK 21. ליישום JVM, פרסמו רק את המודול הנייד:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

מודולי Android זקוקים גם ל-Android SDK ולספריות ה-native מתוך [בנייה ובדיקה](#build-and-test). אחרי שהם במקומם, פרסמו את כל המודולים:

```bash
./gradlew publishToMavenLocal
```

אחר כך בחרו רק את הארטיפקט שהיישום צריך:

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

`core-jvm` אינו מכיל תלויות ב-Android. שמרו את קוד הלקוח ומאגר המפתחות של Android ב-`client-android`, והשתמשו ב-`kagemusha-wallet-android` רק ביישום שמחזיק ארנק Kagemusha.

`client-android` דורש Android API ברמה 24 ומעלה. `kagemusha-wallet-android` דורש API ברמה 26 ומעלה.

### ספריית native {#native-library}

יצירת מזהה חשבון ממפתח ציבורי, חתימת ML-DSA והוכחות חסויות קוראות לספריית ה-native `connect_norito_bridge`. הארטיפקט ל-Android כולל אותה. ב-JVM, בנו אותה עם ערכת הכלים הקבועה של Rust מתוך תיקיית השורש של המאגר, והעבירו את התיקייה שלה כנתיב מוחלט:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

בלי הספרייה, הקריאות האלה נכשלות עם `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## התחלה מהירה {#quickstart}

הדוגמאות קוראות את משתני הסביבה מתוך [הכנת רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network). הן טוענות מפתח Ed25519 באמצעות ה-API הסטנדרטי של Java, שדורש Java 15 ואילך.

### התחברות {#connect}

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

`chainDiscriminant` הוא קידומת הכתובת של הרשת: 753 כברירת מחדל ו-369 ב-Taira. `HttpClientTransport` מממש את `AutoCloseable`; סגרו אותו כשהיישום נעצר.

ב-Android, תנו ל-`IrohaKeyManager` ליצור את המפתח ולהחזיק בו במקום זאת. `signerForAlias` מחזירה `Signer` עבור מפתח ב-Android Keystore.

### קריאה {#read}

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

`page` קוראת עמוד אחד. `iterate` עוקבת אחרי הסמן, ו-`close()` מבטלת את הבקשה שבדרך. כמויות הן ערכי `BigDecimal` מדויקים. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` והאוספים האחרים פועלים באותה דרך.

### שליחה ואישור {#submit-and-confirm}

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

`submitTransaction` מסתיימת כש-Torii מקבל את העסקה. `waitForTransactionStatus` מסתיימת כשהעסקה מגיעה למצב `Applied`.

מגבלת העמלה היא חלק מן העסקה החתומה. הדוגמה הזאת קובעת מקסימום באופן ידני. כדי לחתום במקום זאת על העמלה המדויקת, קראו ל-`HttpClientTransport.quoteFees` עם המטען בצורת ה-JSON שלו, והכניסו את ה-`intent` שהוחזר לתוך המטען לפני החתימה. ה-SDK אינו ממיר בשבילכם `TransactionPayload` לצורת ה-JSON הזאת.

מחלקות ההוראה הציבוריות, כגון `SetKeyValueInstruction`, מתארות הוראה, אבל עסקה זקוקה להוראות שמקודדות בפורמט התעבורה. השתמשו במקודד, כגון `TransferWirePayloadEncoder`, להוראה שאתם רוצים לשלוח.

### הזרמת אירועים {#stream-events}

::: warning
קראו ל-`stream.close()` כדי לעצור. הזרם פועל בזמן אמת בלבד ואינו שולח שוב אירועים קודמים. פתחו אותו לפני השליחה, וקראו את סטטוס העסקה אחרי התחברות מחדש.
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

### טיפול בשגיאות {#handle-errors}

future שנכשל זורק `CompletionException`. ה-`cause` שלו מספר מה קרה:

| חריגה | משמעות |
| --- | --- |
| `ToriiApiException` | Torii דחה את הבקשה. קראו את `status`, `code`, `message` ו-`rejectCode`. |
| `ListQueryException` | השאילתה אינה תקינה. ה-SDK לא שלח אותה. |
| `TransactionStatusException` | העסקה הסתיימה בתור `Rejected` או `Expired`. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | התוצאה אינה ידועה. בדקו לפי `hashHex`; אל תשלחו עסקה חדשה. |

## תאימות בין Kotlin ל-Java {#kotlin-and-java-compatibility}

ה-API הציבורי מיועד קודם כול ל-Kotlin, ומספק תאימות ל-Java במקום שבו קוד JVM זקוק לה. יישומי Java משתמשים באותם ארטיפקטים: למשל, `Filter.field("asset").eq(id)` ו-`ListQuery.builder().filter(filter).limit(10).build()`. שילובים חדשים ב-Android צריכים להתחיל בארטיפקטים של Kotlin שלמעלה.

כל המודולים של Kotlin אוכפים בזמן ההידור תאימות ל-API של JDK 8 באמצעות `-Xjdk-release=8`, אף שערכת הכלים לבנייה עצמה משתמשת ב-JDK 21. בתוך קוד ה-SDK, אל תשתמשו ב-API של JDK 9+.

## בנייה ובדיקה {#build-and-test}

הריצו את בדיקות ה-JVM הניידות:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

חלק מן הבדיקות האלה זקוקות לספריית ה-native ב-`IROHA_NATIVE_LIBRARY_PATH`.

הבנייה ל-Android מהדרת את ספריית ה-native עבור `arm64-v8a`, `armeabi-v7a` ו-`x86_64`. התקינו את יעדי Rust, את `cargo-ndk` ואת Android NDK 30.0.16248370, ואז הגדירו את המשתנים האלה:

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

שני הערכים האחרונים קובעים מי חותם על קובצי ארנק Kagemusha שהיישום מקבל: שם של סמכות, ומפתח Ed25519 הציבורי שלה בתור 64 ספרות הקסדצימליות באותיות קטנות. כל בניית native ל-Android דורשת את שניהם, גם ליישום בלי ארנק. ליישום שלכם, השתמשו בשם `application-release-v1`.

בנו את הארטיפקטים ל-Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## הכיסוי הנוכחי {#current-coverage}

ה-SDK של Kotlin כולל:

- קידוד ופענוח של Norito
- טיפול בכתובות קנוניות של חשבונות ונכסים
- בנייה של עסקאות, חתימה ומעטפות לא מקוונות
- לקוחות HTTP, WebSocket ו-SSE של Torii
- מודלים של ריבוי חתימות, מינויים, SoraFS, Nexus ו-Connect
- שילובים של מאגר המפתחות של Android ושל טלמטריית המכשיר
- אמצעי תעבורה לא מקוונים של QR, Nearby ו-NFC, עם מתאמי Android ל-Nearby ול-NFC
- הודעות ורשומות צירוף של ארנק Kagemusha
- הוראות לשיחות Kaigi; ראו [הרשאת פעולות ב-Kaigi](/he/guide/tutorials/kaigi.md)

ראו [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/kotlin/README.md) ל-API של כל מודול ולפקודות הבנייה המדויקות.
