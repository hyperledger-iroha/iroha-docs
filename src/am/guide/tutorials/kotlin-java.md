---
translation_locale: am
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: e7e51d6292ef6dc7d5f99d08c0a55235c62b2de3f3b726fa08792a36486e4c7a
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# Kotlin፣ Android እና Java {#kotlin-android-and-java}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

የKotlin SDK ለJVM እና ለAndroid መተግበሪያዎች ነባሪው የደንበኛ ሶፍትዌር ስብስብ ነው። በIroha ኮድ ማከማቻ ውስጥ በ`kotlin/` ሥር ይገኛል። በተለያዩ መድረኮች ላይ የሚሠራው ኮድ በAndroid አካላት ላይ ጥገኛ እንዳይሆን በመድረክ ተከፋፍሏል።

ከአገልጋይ ወይም ከAndroid መተግበሪያ ሆነው የመዝገቡን ሁኔታ ለማንበብ፣ ግብይቶችን ለመገንባትና ለመፈረም፣ የመጨረሻ ውሳኔ እስኪያገኙ ለመጠበቅና ክስተቶችን በዥረት ለመቀበል ይጠቀሙበት።

## ሞጁሎች {#modules}

| የግንባታ ውጤት | ዓይነት | ጥቅም |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | በKotlin/JVM ብቻ የተጻፈ የNorito፣ የውሂብ ሞዴል፣ የምስጠራ፣ የግብይት፣ የTorii እና የፕሮቶኮል ኮድ |
| `org.hyperledger.iroha.sdk:client-android` | AAR | የAndroid ቁልፍ ማከማቻ፣ የመሣሪያ ቴሌሜትሪና በJNI የሚታገዙ የደንበኛ ውህደቶች |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | ከመረብ ውጭ ለሚሠራው የKagemusha የኪስ ቦርሳ የAndroid ቁልፍ ማከማቻና የመጠባበቂያ ቅጂ ደንቦች |

የግንባታ ውጤቶቹ ገና በMaven Central ላይ አልታተሙም። ከተወሰነው የIroha ምንጭ ኮድ ክለሳ በአካባቢዎ ይገንቧቸውና እዚያው ያትሟቸው። ለግንባታው JDK 21 ያስፈልጋል። ለJVM መተግበሪያ በተለያዩ ሥርዓቶች ላይ የሚሠራውን ሞጁል ብቻ ያትሙ፦

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

ለAndroid ሞጁሎች በተጨማሪ የAndroid SDK እና [መገንባትና መፈተሽ](#build-and-test) በሚለው ክፍል የተጠቀሱት ለሥርዓቱ በቀጥታ የተገነቡ ላይብረሪዎች ያስፈልጋሉ። እነዚህ ሲዘጋጁ ሁሉንም ሞጁሎች ያትሙ፦

```bash
./gradlew publishToMavenLocal
```

ከዚያም ለመተግበሪያዎ የሚያስፈልገውን የግንባታ ውጤት ብቻ ይምረጡ፦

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

`core-jvm` በምንም የAndroid አካል ላይ አይመሠረትም። የAndroid ደንበኛና የቁልፍ ማከማቻ ኮድን በ`client-android` ውስጥ ያስቀምጡ። `kagemusha-wallet-android` የሚጠቀሙት የKagemusha የኪስ ቦርሳ በያዘ መተግበሪያ ውስጥ ብቻ ይሁን።

ለ`client-android` የAndroid API ደረጃ 24 ወይም ከዚያ በላይ ያስፈልጋል። ለ`kagemusha-wallet-android` የAPI ደረጃ 26 ወይም ከዚያ በላይ ያስፈልጋል።

### ለሥርዓቱ በቀጥታ የተገነባ ላይብረሪ {#native-library}

ከይፋዊ ቁልፍ የመለያ ID መፍጠር፣ በML-DSA መፈረምና ሚስጥራዊ ማስረጃዎችን ማዘጋጀት ለሥርዓቱ በቀጥታ የተገነባውን `connect_norito_bridge` ላይብረሪ የሚጠሩ ክዋኔዎች ናቸው። የAndroid ግንባታ ውጤት ላይብረሪውን ይዟል። በJVM ላይ ከኮድ ማከማቻው ሥር ማውጫ ሆነው ስሪቱ በተወሰነው የRust መሣሪያዎች ስብስብ ይገንቡት፣ የማውጫውንም ሙሉ ዱካ ያስተላልፉ፦

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

ላይብረሪው ከሌለ እነዚህ ጥሪዎች አይሳኩም፣ `ERR_NATIVE_BRIDGE_UNAVAILABLE` የሚል ስህተትም ይታያል።

## ፈጣን መነሻ {#quickstart}

ምሳሌዎቹ [የአካባቢ አውታረ መረብ ማዘጋጀት](/am/guide/tutorials/index.md#prepare-a-local-network) በሚለው ክፍል የተገለጹትን የአካባቢ ተለዋዋጮች ያነባሉ። የEd25519 ቁልፍ የሚጭኑት በመደበኛው የJava API አማካይነት ነው። ለዚህም Java 15 ወይም ከዚያ በኋላ የወጣ ስሪት ያስፈልጋል።

### መገናኘት {#connect}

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

`chainDiscriminant` የአውታረ መረቡ የአድራሻ ቅድመ ቅጥያ ነው። ነባሪ እሴቱ 753 ሲሆን በTaira ላይ 369 ነው። `HttpClientTransport` የ`AutoCloseable` በይነገጽን ተግባራዊ ያደርጋል። መተግበሪያው ሲቆም ይዝጉት።

በAndroid ላይ ግን ቁልፉን `IrohaKeyManager` እንዲፈጥርና እንዲይዝ ያድርጉ። `signerForAlias` በAndroid Keystore ውስጥ ላለ ቁልፍ `Signer` ይመልሳል።

### ማንበብ {#read}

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

`page` አንድ ገጽ ያነባል። `iterate` ጠቋሚውን ይከተላል፣ `close()` ደግሞ በሂደት ላይ ያለውን ጥያቄ ይሰርዛል። መጠኖች ትክክለኛ የ`BigDecimal` እሴቶች ናቸው። `domains`፣ `accounts`፣ `assetDefinitions`፣ `nfts`፣ `rwas`፣ `transactions`፣ `accountTransactions(id)` እና ሌሎቹ ስብስቦች በተመሳሳይ መንገድ ይሠራሉ።

### ማስገባትና ማረጋገጥ {#submit-and-confirm}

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

`submitTransaction` የሚጠናቀቀው Torii ግብይቱን ሲቀበል ነው። `waitForTransactionStatus` የሚጠናቀቀው ደግሞ የግብይቱ ሁኔታ `Applied` ሲሆን ነው።

የአገልግሎት ክፍያው ገደብ የተፈረመው ግብይት አካል ነው። በዚህ ምሳሌ ከፍተኛው ገደብ በእጅ ይወሰናል። በምትኩ በትክክለኛው የአገልግሎት ክፍያ ላይ ለመፈረም ይዘቱን በJSON ቅርጽ ለ`HttpClientTransport.quoteFees` አስተላልፈው ይጥሩት። ከመፈረምዎ በፊትም የተመለሰውን `intent` በይዘቱ ውስጥ ያስገቡ። SDK የ`TransactionPayload` ኦብጀክትን ወደዚያ የJSON ቅርጽ አይቀይርልዎትም።

እንደ `SetKeyValueInstruction` ያሉ ይፋዊ የትእዛዝ ክላሶች ትእዛዝን ይገልጻሉ። ለግብይት ግን በመረጃ ማስተላለፊያ ቅርጽ ኮድ የተደረጉ ትእዛዞች ያስፈልጋሉ። ለሚልኩት ትእዛዝ እንደ `TransferWirePayloadEncoder` ያለ ኮድ ማድረጊያ ይጠቀሙ።

### ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
ለማቆም `stream.close()` ይጥሩ። ዥረቱ ክስተቶችን የሚያስተላልፈው ሲከሰቱ ብቻ ነው። ያለፉ ክስተቶችን እንደገና አይልክም። ግብይቱን ከማስገባትዎ በፊት ዥረቱን ይክፈቱ። ግንኙነት ከተቋረጠ ዳግም ሲገናኙ የግብይቱን ሁኔታ ያንብቡ።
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

### ስህተቶችን ማስተናገድ {#handle-errors}

ውጤቱ በኋላ የሚገኝ ክዋኔ ሳይሳካ ሲቀር `CompletionException` ያስነሳል። ምን እንደተከሰተ ከ`cause` ባህሪው ማወቅ ይችላሉ፦

| ልዩ ሁኔታ | ትርጉም |
| --- | --- |
| `ToriiApiException` | Torii ጥያቄውን ውድቅ አድርጎታል። `status`፣ `code`፣ `message` እና `rejectCode` ያንብቡ። |
| `ListQueryException` | የንባብ ጥያቄው ትክክለኛ አይደለም። SDK አልላከውም። |
| `TransactionStatusException` | ግብይቱ በ`Rejected` ወይም `Expired` ሁኔታ ተጠናቋል። |
| `AmbiguousTransactionSubmissionException`፣ `TransactionTimeoutException` | ውጤቱ አይታወቅም። `hashHex` ይፈትሹ፣ አዲስ ግብይት አይላኩ። |

## የKotlin እና የJava ተኳኋኝነት {#kotlin-and-java-compatibility}

ይፋዊው API በዋናነት ለKotlin የተዘጋጀ ሲሆን በJVM ላይ ሆነው ለሚጠሩት ፕሮግራሞች እንደ አስፈላጊነቱ ከJava ጋር አብሮ የመሥራት አቅም ይሰጣል። የJava መተግበሪያዎችም እነዚሁን የግንባታ ውጤቶች ይጠቀማሉ። ለምሳሌ `Filter.field("asset").eq(id)` እና `ListQuery.builder().filter(filter).limit(10).build()`። አዲስ የAndroid ውህደት ሲሠሩ ከላይ ከተጠቀሱት የKotlin ግንባታ ውጤቶች መጀመር ይመከራል።

የግንባታ መሣሪያዎቹ ራሳቸው JDK 21 ቢጠቀሙም ሁሉም የKotlin ሞጁሎች ኮዱ በኮምፓይለር ሲቀናበር `-Xjdk-release=8` ተጠቅመው ከJDK 8 API ጋር ተኳኋኝ እንዲሆን ያስገድዳሉ። በSDK ኮድ ውስጥ የJDK 9+ API አይጠቀሙ።

## መገንባትና መፈተሽ {#build-and-test}

በተለያዩ መድረኮች ላይ የሚሠሩትን የJVM ሙከራዎች ያስኪዱ፦

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

ከእነዚህ ሙከራዎች አንዳንዶቹ ለሥርዓቱ በቀጥታ የተገነባው ላይብረሪ በ`IROHA_NATIVE_LIBRARY_PATH` ውስጥ እንዲገኝ ይፈልጋሉ።

የAndroid ግንባታ ለሥርዓቱ በቀጥታ የሚገነባውን ላይብረሪ ለ`arm64-v8a`፣ `armeabi-v7a` እና `x86_64` በኮምፓይለር ያቀናብራል። የRust ዒላማዎችን፣ `cargo-ndk` እና Android NDK 30.0.16248370 ይጫኑና ለእነዚህ ተለዋዋጮች እሴት ይመድቡ፦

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

የመጨረሻዎቹ ሁለት እሴቶች መተግበሪያው የሚቀበላቸውን የKagemusha የኪስ ቦርሳ ፋይሎች ማን እንደሚፈርም ይወስናሉ። እነሱም ኃላፊነት ያለበት መለያ ስምና የዚያው መለያ የEd25519 ይፋዊ ቁልፍ ናቸው። ቁልፉን በ64 ባለመሠረት 16 አሃዞች ይጻፉ፣ ለፊደሎቹም ትንሹን ቅርጽ ይጠቀሙ። ለAndroid በቀጥታ ለሚከናወን እያንዳንዱ ግንባታ ሁለቱም ያስፈልጋሉ፣ መተግበሪያው የኪስ ቦርሳ ባይኖረው እንኳን። ለራስዎ መተግበሪያ `application-release-v1` የሚለውን ስም ይጠቀሙ።

የAndroid ግንባታ ውጤቶችን ያመንጩ፦

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## አሁን የሚሸፈኑ ባህሪያት {#current-coverage}

የKotlin SDK የሚከተሉትን ያካትታል፦

- በNorito ኮድ ማድረግና ኮዱን መፍታት
- መደበኛ የመለያና የንብረት አድራሻዎች አያያዝ
- ግብይት መገንባት፣ መፈረምና ከመስመር ውጭ የሚያገለግሉ የመልእክት መያዣዎች
- የTorii HTTP፣ WebSocket እና SSE ደንበኞች
- የባለብዙ ፊርማ፣ የደንበኝነት ምዝገባ፣ የSoraFS፣ የNexus እና የConnect ሞዴሎች
- ከAndroid ቁልፍ ማከማቻና ከመሣሪያ ቴሌሜትሪ ጋር ውህደት
- ከመረብ ውጭ የሚሠሩ የQR፣ Nearby እና NFC ማስተላለፊያዎች፣ ለNearby እና NFC ከሚያገለግሉ የAndroid አስማሚዎች ጋር
- የKagemusha የኪስ ቦርሳ መልእክቶችና የምዝገባ መዝገቦች
- የKaigi ጥሪ ትእዛዞች። [የKaigi ፈቃድ አሰጣጥ](/am/guide/tutorials/kaigi.md) ይመልከቱ።

ለእያንዳንዱ ሞጁል የተለዩትን API እና ትክክለኛዎቹን የግንባታ ትእዛዞች ለማወቅ [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/kotlin/README.md) ይመልከቱ።
