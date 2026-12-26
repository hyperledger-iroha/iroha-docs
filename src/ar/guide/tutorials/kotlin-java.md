---
translation_locale: ar
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: e7e51d6292ef6dc7d5f99d08c0a55235c62b2de3f3b726fa08792a36486e4c7a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kotlin وAndroid وJava {#kotlin-android-and-java}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

حزمة Kotlin SDK هي مجموعة العميل الافتراضية لتطبيقات JVM وAndroid. وتوجد في `kotlin/` من مستودع Iroha، وهي مقسّمة حسب المنصة كي لا تكتسب الشيفرة المحمولة تبعيات Android.

استخدمها لقراءة حالة دفتر الأستاذ، وبناء المعاملات وتوقيعها، وانتظار النهائية، وبث الأحداث من خادم أو تطبيق Android.

## الوحدات {#modules}

| الناتج | النوع | الاستخدام |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | شيفرة Kotlin/JVM خالصة لـ Norito ونموذج البيانات والتشفير والمعاملات وTorii والبروتوكول |
| `org.hyperledger.iroha.sdk:client-android` | AAR | مخزن مفاتيح Android، والقياس عن بُعد للجهاز، وعمليات تكامل العميل المعتمدة على JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | قواعد تخزين المفاتيح والنسخ الاحتياطي في Android لمحفظة Kagemusha العاملة دون اتصال |

لم تُنشر النواتج بعد في Maven Central. ابنِها وانشرها محليًا من نسخة مصدر Iroha المثبّتة. ويحتاج البناء إلى JDK 21. ولتطبيق JVM، انشر الوحدة المحمولة فقط:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

تحتاج وحدات Android أيضًا إلى Android SDK والمكتبات الأصلية من [البناء والاختبار](#build-and-test). وبعد تجهيزها، انشر جميع الوحدات:

```bash
./gradlew publishToMavenLocal
```

ثم اختر الناتج الذي يحتاج إليه تطبيقك فقط:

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

لا تحتوي `core-jvm` على أي تبعيات لنظام Android. أبقِ شيفرة عميل Android ومخزن المفاتيح في `client-android`، ولا تستخدم `kagemusha-wallet-android` إلا في تطبيق يحمل محفظة Kagemusha.

تحتاج `client-android` إلى مستوى Android API 24 أو أحدث. وتحتاج `kagemusha-wallet-android` إلى مستوى API 26 أو أحدث.

### المكتبة الأصلية {#native-library}

يستدعي إنشاء معرّف حساب من مفتاح عام وتوقيع ML-DSA والإثباتات السرّية المكتبة الأصلية `connect_norito_bridge`. ويحتوي ناتج Android على هذه المكتبة. أما على JVM، فابنِها بسلسلة أدوات Rust المثبّتة من جذر المستودع، ومرّر مجلدها مسارًا مطلقًا:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

من دون المكتبة، تفشل هذه الاستدعاءات بالخطأ `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## البدء السريع {#quickstart}

تقرأ الأمثلة متغيرات البيئة من [إعداد شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network). وهي تحمّل مفتاح Ed25519 باستخدام Java API القياسية، التي تحتاج إلى Java 15 أو أحدث.

### الاتصال {#connect}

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

`chainDiscriminant` هو بادئة العنوان للشبكة: 753 افتراضيًا و369 على Taira. وينفّذ `HttpClientTransport` الواجهة `AutoCloseable`؛ فأغلقه عند توقف التطبيق.

على Android، دع `IrohaKeyManager` ينشئ المفتاح ويحتفظ به بدلًا من ذلك. وتعيد `signerForAlias` كائن `Signer` لمفتاح في Android Keystore.

### القراءة {#read}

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

تقرأ `page` صفحة واحدة. وتتبع `iterate` المؤشر، وتلغي `close()` الطلب الجاري. والكميات قيم `BigDecimal` دقيقة. وتعمل `domains` و`accounts` و`assetDefinitions` و`nfts` و`rwas` و`transactions` و`accountTransactions(id)` والمجموعات الأخرى بالطريقة نفسها.

### الإرسال والتأكيد {#submit-and-confirm}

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

تكتمل `submitTransaction` عندما يقبل Torii المعاملة. وتكتمل `waitForTransactionStatus` عندما تصبح `Applied`.

حد الرسوم جزء من المعاملة الموقّعة. ويضبط هذا المثال حدًا أقصى يدويًا. ولتوقيع الرسوم الدقيقة بدلًا من ذلك، استدعِ `HttpClientTransport.quoteFees` مع الحمولة بصيغة JSON، وضع قيمة `intent` المعادة في الحمولة قبل أن توقّع. ولا تحوّل حزمة SDK كائن `TransactionPayload` إلى صيغة JSON تلك نيابةً عنك.

تصف أصناف التعليمات العامة مثل `SetKeyValueInstruction` تعليمةً، لكن المعاملة تحتاج إلى تعليمات مرمّزة بصيغة الإرسال. استخدم أداة ترميز، مثل `TransferWirePayloadEncoder`، للتعليمة التي تريد إرسالها.

### بث الأحداث {#stream-events}

::: warning
استدعِ `stream.close()` للتوقف. والبث مباشر فقط ولا يعيد الأحداث الماضية. افتحه قبل الإرسال، واقرأ حالة المعاملة بعد إعادة الاتصال.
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

### معالجة الأخطاء {#handle-errors}

عند فشل العملية غير المتزامنة، يُرمى استثناء `CompletionException`. ويخبرك `cause` فيه بما حدث:

| الاستثناء | المعنى |
| --- | --- |
| `ToriiApiException` | رفض Torii الطلب. اقرأ `status` و`code` و`message` و`rejectCode`. |
| `ListQueryException` | الاستعلام غير صالح. لم ترسله حزمة SDK. |
| `TransactionStatusException` | انتهت المعاملة إلى `Rejected` أو `Expired`. |
| `AmbiguousTransactionSubmissionException`، `TransactionTimeoutException` | النتيجة غير معروفة. تحقق من `hashHex`؛ ولا ترسل معاملة جديدة. |

## التوافق بين Kotlin وJava {#kotlin-and-java-compatibility}

صُمّمت API العامة لـ Kotlin أولًا، وتوفر التوافق مع Java حيث يحتاج إليه المستدعون على JVM. وتستخدم تطبيقات Java النواتج نفسها: مثل `Filter.field("asset").eq(id)` و`ListQuery.builder().filter(filter).limit(10).build()`. وينبغي أن تبدأ عمليات تكامل Android الجديدة بنواتج Kotlin المذكورة أعلاه.

تفرض جميع وحدات Kotlin التوافق مع JDK 8 API وقت التصريف باستخدام `-Xjdk-release=8`، مع أن سلسلة أدوات البناء نفسها تستخدم JDK 21. ولا تستخدم واجهات API الخاصة بـ JDK 9+ في شيفرة SDK.

## البناء والاختبار {#build-and-test}

شغّل اختبارات JVM المحمولة:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

تحتاج بعض هذه الاختبارات إلى المكتبة الأصلية في `IROHA_NATIVE_LIBRARY_PATH`.

يصرّف بناء Android المكتبة الأصلية لكل من `arm64-v8a` و`armeabi-v7a` و`x86_64`. ثبّت أهداف Rust و`cargo-ndk` وAndroid NDK 30.0.16248370، ثم اضبط هذه المتغيرات:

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

تحدد القيمتان الأخيرتان من يوقّع ملفات محفظة Kagemusha التي يقبلها التطبيق: اسم جهة التفويض، ومفتاحها العام من نوع Ed25519 بصيغة 64 رقمًا ست عشريًا بأحرف صغيرة. ويتطلب كل بناء أصلي لنظام Android القيمتين معًا، حتى لتطبيق بلا محفظة. ولتطبيقك أنت، استخدم الاسم `application-release-v1`.

ابنِ نواتج Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## التغطية الحالية {#current-coverage}

تتضمن حزمة Kotlin SDK ما يلي:

- ترميز Norito وفك ترميزه
- معالجة العناوين المعيارية للحسابات والأصول
- بناء المعاملات وتوقيعها، والمغلّفات المستخدمة دون اتصال
- عملاء Torii عبر HTTP وWebSocket وSSE
- نماذج التوقيع المتعدد والاشتراكات وSoraFS وNexus وConnect
- التكامل مع مخزن مفاتيح Android والقياس عن بُعد للجهاز
- وسائل النقل دون اتصال عبر QR وNearby وNFC، مع محوّلات Android لكل من Nearby وNFC
- رسائل محفظة Kagemusha وسجلات الإدراج
- تعليمات مكالمات Kaigi؛ راجع [تفويض Kaigi](/ar/guide/tutorials/kaigi.md)

راجع [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/kotlin/README.md) للاطلاع على واجهات API الخاصة بكل وحدة وأوامر البناء الدقيقة.
