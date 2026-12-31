---
translation_locale: dz
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+claude-opus-5-6+human-reviewed+reviewed-supplemental-naming-link
---

# Kotlin དང་ Android དེ་ལས་ Java {#kotlin-android-and-java}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK འདི་ JVM དང་ Android གློག་རིམ་ཚུ་གི་དོན་ལུ་སྔོན་སྒྲིག་ཞབས་ཏོག་ལེན་མིའི་མ་ལག་ཚོགས་ཨིན། འདི་ Iroha ཀོཌི་མཛོད་ཀྱི་ `kotlin/` འོག་ལུ་ཡོདཔ་དང་ གཞི་སྟེགས་སོ་སོར་སྤྱོད་བཏུབ་པའི་ཀོཌི་འདི་ Android གི་ཆ་ཤས་ཚུ་ལུ་བརྟེན་མ་དགོཔ་སྦེ་ གཞི་སྟེགས་ལྟར་དབྱེ་བཞག་ཡོད།

སར་བར་ཡང་ན་ Android གློག་རིམ་ནང་ལས་ རྩིས་དེབ་ཀྱི་གནས་སྟངས་ལྷག་ནི་ ཚོང་འབྲེལ་བཟོ་སྟེ་མིང་རྟགས་བཀོད་ནི་ མཐའ་བཅད་ཚུན་བསྒུག་ནི་དང་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི་ལུ་འདི་ལག་ལེན་འཐབ།

## སྡེ་ཕྲན་ཚུ {#modules}

| བཟོ་སྐྲུན་གྲུབ་ཆས | དབྱེ་བ | ལག་ལེན |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Kotlin/JVM རྐྱངམ་ཅིག་ནང་བྲིས་མི་ Norito དང་གནད་སྡུད་དཔེ་གཞི་ གསང་རྩིས་ ཚོང་འབྲེལ་ Torii དང་ལམ་ལུགས་ཀྱི་ཀོཌི |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android ལྡེ་མིག་མཛོད་དང་ཐབས་འཕྲུལ་གྱི་རྒྱང་འཇལ་གནད་སྡུད་ JNI ལུ་བརྟེན་པའི་ཞབས་ཏོག་ལེན་མིའི་མཉམ་སྦྲེལ |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha གི་ཡོངས་འབྲེལ་མེད་པའི་དངུལ་ཁུག་ལུ་ Android ལྡེ་མིག་གསོག་འཇོག་དང་ཉེན་སྲུང་འདྲ་བཤུས་ཀྱི་ལམ་ལུགས |

གྲུབ་ཆས་ཚུ་ད་ཚུན་ Maven Central ལུ་དཔར་བསྐྲུན་མ་འབད། གཏན་འཁེལ་བཟོ་མི་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་བསྐྱར་བཅོས་ལས་རང་གི་གློག་རིག་གུ་བཟོ་སྐྲུན་དང་དཔར་བསྐྲུན་འབད། བཟོ་སྐྲུན་ལུ་ JDK 21 དགོ། JVM གློག་རིམ་ལུ་སྤོ་བཏུབ་པའི་སྡེ་ཕྲན་རྐྱངམ་ཅིག་དཔར་བསྐྲུན་འབད།

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android སྡེ་ཕྲན་ཚུ་ལུ་ Android SDK དང་ [བཟོ་སྐྲུན་དང་བརྟག་དཔྱད](#build-and-test) ནང་གི་རང་ལུགས་དཔེ་མཛོད་ཚུ་ཡང་དགོ། དེ་ཚུ་གྲ་སྒྲིག་ཚརཝ་ད་སྡེ་ཕྲན་ག་ར་དཔར་བསྐྲུན་འབད།

```bash
./gradlew publishToMavenLocal
```

དེ་ལས་ཁྱོད་ཀྱི་གློག་རིམ་ལུ་དགོ་མི་བཟོ་སྐྲུན་གྲུབ་ཆས་རྐྱངམ་ཅིག་གདམ་ཁ་རྐྱབ:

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

`core-jvm` ནང་ Android ལུ་བརྟེན་དགོཔ་ག་ནི་ཡང་མེད། Android ཞབས་ཏོག་ལེན་མི་དང་ལྡེ་མིག་མཛོད་ཀྱི་ཀོཌི་ `client-android` ནང་བཞག་སྟེ་ `kagemusha-wallet-android` དེ་ Kagemusha དངུལ་ཁུག་འཆང་མི་གློག་རིམ་ནང་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ།

`client-android` ལུ་ Android API གནས་རིམ་ 24 ཡན་ཆད་དགོ། `kagemusha-wallet-android` ལུ་ API གནས་རིམ་ 26 ཡན་ཆད་དགོ།

### རང་ལུགས་དཔེ་མཛོད {#native-library}

མི་མང་ལྡེ་མིག་ལས་རྩིས་ཐོའི་ ID བཟོ་ནི་དང་ ML-DSA མིང་རྟགས་བཀོད་ནི་ གསང་བའི་བདེན་ཁུངས་ཚུ་ལུ་རང་ལུགས་དཔེ་མཛོད་ `connect_norito_bridge` འབོདཔ་ཨིན། Android གྲུབ་ཆས་ནང་འདི་ཚུད་ཡོད། JVM གུ་ཀོཌི་མཛོད་ཀྱི་རྩ་བ་ལས་ཐོན་རིམ་གཏན་འཁེལ་བཟོ་མི་ Rust ལག་ཆས་ཀྱི་ཚོགས་ཀྱིས་འདི་བཟོ་སྐྲུན་འབད་དེ་ དེ་གི་སྣོད་ཐོ་འགྲུལ་ལམ་ཆ་ཚང་སྦེ་སྤྲོད།

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

དཔེ་མཛོད་མེད་པ་ཅིན་འབོད་ནི་འདི་ཚུ་མ་འགྲུབ་པར་ `ERR_NATIVE_BRIDGE_UNAVAILABLE` འཐོནམ་ཨིན།

## མགྱོགས་པར་འགོ་བཙུགས་ནི {#quickstart}

དཔེ་ཚུ་གིས་ [ས་གནས་ཡོངས་འབྲེལ་གྲ་སྒྲིག་འབད་ནི](/dz/guide/tutorials/index.md#prepare-a-local-network) ནང་གི་མཐའ་འཁོར་འགྱུར་ཅན་ཚུ་ལྷགཔ་ཨིན། དེ་ཚུ་གིས་ཚད་ལྡན་ Java API ཐོག་ལས་ Ed25519 ལྡེ་མིག་མངོན་གསལ་འབདཝ་ཨིནམ་དང་ དེ་ལུ་ Java 15 ཡན་ཆད་དགོ།

### མཐུད་ནི {#connect}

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

`chainDiscriminant` དེ་ཡོངས་འབྲེལ་གྱི་ཁ་བྱང་སྔོན་རྟགས་ཨིན། སྔོན་སྒྲིག་ལུ་ 753 དང་ Taira ལུ་ 369 ཨིན། `HttpClientTransport` གིས་ `AutoCloseable` ལག་ལེན་ལུ་བཀོདཔ་ལས་གློག་རིམ་བཀགཔ་ད་དེ་ཁ་བསྡམ།

Android གུ་དེ་གི་ཚབ་ལུ་ `IrohaKeyManager` ལུ་ལྡེ་མིག་བཟོ་སྟེ་འཆང་བཅུག། `signerForAlias` གིས་ Android Keystore ནང་གི་ལྡེ་མིག་ཅིག་ལུ་ `Signer` ཅིག་སླར་ལོག་བྱིནམ་ཨིན།

### ལྷག་ནི {#read}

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

`page` གིས་ཤོག་ལེབ་གཅིག་ལྷགཔ་ཨིན། `iterate` གིས་འོད་རྟགས་དང་བསྟུན་ཏེ་ཤོག་ལེབ་ཤུལ་མམ་ཚུ་ལྷགཔ་དང་ `close()` གིས་ད་ལྟོ་བཏང་བཞིན་ཡོད་པའི་ཞུ་བ་ཆ་མེད་གཏངམ་ཨིན། འབོར་ཚད་ཚུ་ `BigDecimal` གནས་གོང་ཏག་ཏག་ཨིན། `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` དང་བསྡུ་གསོག་གཞན་ཚུ་གིས་ཡང་དེ་སྦེ་ར་ལཱ་འབདཝ་ཨིན།

### ཕུལ་ཏེ་ངེས་གཏན་བཟོ་ནི {#submit-and-confirm}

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

Torii གིས་ཚོང་འབྲེལ་ངོས་ལེན་འབདཝ་ད་ `submitTransaction` མཇུག་བསྡུཝ་ཨིན། ཚོང་འབྲེལ་ `Applied` འགྱོཝ་ད་ `waitForTransactionStatus` མཇུག་བསྡུཝ་ཨིན།

འཐུས་ཀྱི་ཚད་བཀག་དེ་མིང་རྟགས་ཅན་གྱི་ཚོང་འབྲེལ་གྱི་ཆ་ཤས་ཅིག་ཨིན། དཔེ་འདི་ནང་ཚད་མཐོ་ཤོས་ལག་ཐོག་ལས་བཀོདཔ་ཨིན། དེ་གི་ཚབ་ལུ་འཐུས་ཏག་ཏག་གུ་མིང་རྟགས་བཀོད་ནི་ལུ་ ནང་དོན་གནད་སྡུད་ JSON རྣམ་པ་ནང་སྤྲོད་དེ་ `HttpClientTransport.quoteFees` འབོད། མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ ལོག་ཐོབ་མི་ `intent` དེ་ནང་དོན་གནད་སྡུད་ནང་བཙུགས། SDK གིས་ཁྱོད་ཀྱི་ཚབ་ལུ་ `TransactionPayload` དེ་ JSON རྣམ་པ་དེ་ལུ་མི་བསྒྱུར།

`SetKeyValueInstruction` བཟུམ་གྱི་མི་མང་གིས་ལག་ལེན་འཐབ་ཚུགས་པའི་བཀོད་རྒྱའི་དབྱེ་རིགས་ཚུ་གིས་བཀོད་རྒྱ་ཅིག་གི་ཁ་གསལ་སྟོནམ་ཨིན་རུང་ ཚོང་འབྲེལ་ལུ་བརྒྱུད་གཏང་རྣམ་གཞག་ནང་ཨེན་ཀོཌི་འབད་བའི་བཀོད་རྒྱ་ཚུ་དགོ། གཏང་དགོ་མི་བཀོད་རྒྱ་ལུ་ `TransferWirePayloadEncoder` བཟུམ་གྱི་ཨེན་ཀོཌི་འབད་མི་ཅིག་ལག་ལེན་འཐབ།

### འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

::: warning
བཀག་ནི་ལུ་ `stream.close()` འབོད། རྒྱུན་སྤེལ་འདི་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིནམ་དང་ཧེ་མའི་འབྱུང་རྐྱེན་ཚུ་ལོག་མི་གཏང་། མ་ཕུལ་བའི་ཧེ་མ་ཁ་ཕྱེ་སྟེ་ ལོག་མཐུད་ཞིནམ་ལས་ཚོང་འབྲེལ་གྱི་གནས་ཚད་ལྷག།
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

### འཛོལ་བ་སེལ་ནི {#handle-errors}

ཤུལ་ལས་གྲུབ་འབྲས་སྤྲོད་མི་དངོས་པོ་ཅིག་གི་ལཱ་མ་འགྲུབ་པ་ཅིན་ `CompletionException` འཐོནམ་ཨིན། དེ་གི་ `cause` གིས་ག་ཅི་བྱུང་ཡི་ག་སྟོནམ་ཨིན།

| དམིགས་བསལ་གནས་སྟངས | གོ་དོན |
| --- | --- |
| `ToriiApiException` | Torii གིས་ཞུ་བ་ངོས་ལེན་མ་འབད། `status` དང་ `code` `message` དེ་ལས་ `rejectCode` ལྷག། |
| `ListQueryException` | འདྲི་དཔྱད་ནུས་མེད་ཨིན། SDK གིས་མ་བཏང་། |
| `TransactionStatusException` | ཚོང་འབྲེལ་ `Rejected` ཡང་ན་ `Expired` སྦེ་མཇུག་བསྡུ་ཡི། |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | ཚོང་འབྲེལ་གྱི་གྲུབ་འབྲས་ག་ཅི་ཨིན་ན་མ་ཤེས། `hashHex` བལྟ། ཚོང་འབྲེལ་གསརཔ་མ་གཏང་། |

## Kotlin དང་ Java མཐུན་འགྱུར {#kotlin-and-java-compatibility}

མི་མང་གིས་ལག་ལེན་འཐབ་ཚུགས་པའི་ API དེ་ Kotlin གཙོ་བོ་བཏོན་ཏེ་བཟོ་ཡོདཔ་དང་ JVM ལས་འབོད་མི་ཚུ་ལུ་དགོ་སར་ Java དང་མཉམ་ལས་འབད་ཚུགས། Java གློག་རིམ་ཚུ་གིས་གྲུབ་ཆས་གཅིག་པ་ལག་ལེན་འཐབ་ཨིན། དཔེར་ན་ `Filter.field("asset").eq(id)` དང་ `ListQuery.builder().filter(filter).limit(10).build()` ཨིན། Android མཉམ་སྦྲགས་གསརཔ་ཚུ་གོང་གི་ Kotlin གྲུབ་ཆས་ལས་འགོ་བཙུགས་དགོ།

བཟོ་སྐྲུན་ལག་ཆའི་རྒྱུད་རང་གིས་ JDK 21 ལག་ལེན་འཐབ་རུང་ Kotlin སྡེ་ཕྲན་ཆ་མཉམ་གྱིས་ཕྱོགས་སྒྲིག་འབདཝ་ད་ `-Xjdk-release=8` སྤྱད་དེ་ JDK 8 API དང་ངེས་པར་དུ་མཐུན་དགོཔ་བཟོཝ་ཨིན། SDK ཀོཌི་ནང་ JDK 9+ API ལག་ལེན་མ་འཐབ།

## Java ནང་རྒྱུ་དངོས་སྤོ་སོར་དང་བཀག་ཆའི་རྒྱུན་རིམ། {#transfers-and-block-streams-in-java}

Java ནང་ལས་ `core-jvm` ཐད་ཀར་ལག་ལེན་འཐབ། `Ledger.transfer` གིས་ཆ་ཕྲན་ `1.25` སྤོ་སོར་འབད་ནིའི་གྲ་སྒྲིག་འབདཝ་ཨིན། འབྱུང་ཁུངས་རྒྱུ་དངོས་ཀྱི་ངོ་རྟགས་དང་ཐོབ་མིའི་ `I105` ཁ་བྱང་བྱིན། གྲུབ་འབྲས་འདི་སྤྲོད་ལེན་ནང་བཙུགས་ཞིནམ་ལས་མིང་རྟགས་བཀོད་དེ་གཏང་།

`Ledger.watch` གིས་ `Applied` བྱུང་རིམ་ཚུ་འཕྲལ་འཕྲལ་རང་ JSON རྣམ་གཞག་ནང་གཏངམ་ཨིན། `StreamingTransportExecutor` ཡོད་པའི་ཞབས་ལེན་གྱི་མཉེན་ཆས་ལག་ལེན་འཐབ་སྟེ་ཚརཝ་ད་རྒྱུན་རིམ་ཁ་བསྡམས།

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

སྡེབ་ཚན་ཆ་ཚང་ཐོབ་ནི་ལུ་ `setWebSocketConnector` འདི་བདེན་དཔྱད་འབད་ཡོད་མི་མཐུད་ཆས་དང་ `CanReadAllLedgerData` གནང་བ་དང་གཅིག་ཁར་ལག་ལེན་འཐབ། འགོ་བཙུགས་མཐོ་ཚད་ཀླད་ཀོར་ལས་སྦོམ་མི་ `BlockSubscriptionRequest` འདི་གནས་ཚད་ལྡན་པའི་ Norito རྣམ་གཞག་ནང་བསྡུ་བསྒྲིག་མ་འབད་བར་བྱིན། བཱའི་ན་རི་འཕྲིན་དོན་རེ་རེ་ `BlockMessage` ཆ་ཚང་གཅིག་ཨིན། དེ་རང་གི་ཀོ་ཌེཀ་གིས་ཌི་ཀོཌི་འབད། ཚརཝ་ད་མཐུད་ལམ་ཁ་བསྡམས།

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

Android (API 26 ཡན་ཆད་) ནང་ `android.permission.INTERNET` གནང་བ་གསལ་བསྒྲགས་འབད་དེ་ཐབས་ལམ་གསུམ་གྱི་ལག་ལེན་འབྲི། རིམ་པ་གྱངས་མི་གིས་ཧེ་མའི་མཐུད་ལམ་ལས་ལོག་འབོ་མི་ཚུ་གིས་གསལ་གཞི་བསྒྱུར་ནི་བཀགཔ་ཨིན།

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

## བཟོ་སྐྲུན་དང་བརྟག་དཔྱད་འབད་ནི {#build-and-test}

Kotlin SDK README ནང་བཤད་དོ་བཟུམ་སྦེ་ འབྱུང་ཁུངས་གཅིག་ལས་བཟོ་མི་ `connect_norito_bridge` དཔེ་མཛོད་འདི་ `IROHA_NATIVE_LIBRARY_PATH` ནང་དང་ `kotlin-fixture-gen` འདི་ `IROHA_KOTLIN_FIXTURE_GEN_BIN` ནང་བཞག་སྟེ་ JVM བརྟག་དཔྱད་ཚུ་ གཡོག་བཀོལ། དེ་ཚུ་མེད་པ་ཅིན་ ནང་སྐྱེས་ལུ་བརྟེན་པའི་བརྟག་དཔྱད་ཚུ་ འཐུས་ཤོར་འགྱོཝ་ཨིན་:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android བཟོ་སྐྲུན་སྐབས་ `arm64-v8a` དང་ `armeabi-v7a` དེ་ལས་ `x86_64` གི་དོན་ལུ་རང་ལུགས་དཔེ་མཛོད་ཕྱོགས་སྒྲིག་འབདཝ་ཨིན། Rust དམིགས་ཡུལ་ཚུ་དང་ `cargo-ndk` དེ་ལས་ Android NDK 30.0.16248370 གཞི་བཙུགས་འབད་ཞིནམ་ལས་ འགྱུར་ཅན་འདི་ཚུ་གི་གནས་གོང་བཀོད།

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

མཇུག་གི་གནས་གོང་གཉིས་ཀྱིས་གློག་རིམ་གྱིས་ངོས་ལེན་འབད་མི་ Kagemusha དངུལ་ཁུག་གི་ཡིག་སྣོད་ཚུ་ལུ་མིང་རྟགས་ག་གིས་བཀོད་ནི་ཨིན་ན་གདམ་ཨིན། དེ་གཉིས་དབང་ཆ་འཆང་མིའི་མིང་དང་ ཡིག་ཆུང་གི་བཅུ་དྲུག་གཞི་ཅན་ཨང་ཡིག་ 64 སྦེ་བཀོད་མི་དེ་གི་ Ed25519 མི་མང་ལྡེ་མིག་ཨིན། དངུལ་ཁུག་མེད་པའི་གློག་རིམ་ལུ་ཡང་ Android རང་ལུགས་བཟོ་སྐྲུན་རེ་རེ་ལུ་གཉིས་ཆ་ར་དགོ། རང་གི་གློག་རིམ་ལུ་ `application-release-v1` ཟེར་མི་མིང་ལག་ལེན་འཐབ།

Android གི་གྲུབ་ཆས་ཚུ་བཟོ་སྐྲུན་འབད:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## ད་ལྟོ་ཚུད་ཡོད་མི་ཚུ {#current-coverage}

Kotlin SDK ནང་གཤམ་གསལ་ཚུ་ཚུདཔ་ཨིན:

- Norito ཨེན་ཀོཌི་འབད་ནི་དང་ཨེན་ཀོཌི་བཤིག་ནི
- རྩིས་ཐོ་དང་རྒྱུ་དངོས་ཀྱི་ཚད་ལྡན་ཁ་བྱང་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི
- ཚོང་འབྲེལ་བཟོ་ནི་དང་མིང་རྟགས་བཀོད་ནི་ ཡོངས་འབྲེལ་མེད་སར་སྤྱོད་མི་མིང་རྟགས་ཅན་གྱི་ཐུམ་སྒྲིལ་ཚུ
- Torii HTTP དང་ WebSocket དེ་ལས་ SSE ཞབས་ཏོག་ལེན་མི་ཚུ
- མང་སྡེ་མཚན་རྟགས་དང་ ཐོ་བཀོད་ SoraFS, SORA Nexus དེ་ལས་ མཐུད་སྦྲེལ བཟོ་རྣམ་ཚུ་ཨིན།
- Android ལྡེ་མིག་མཛོད་དང་ཐབས་འཕྲུལ་གྱི་རྒྱང་འཇལ་གནད་སྡུད་མཉམ་སྦྲེལ
- ཡོངས་འབྲེལ་མ་མཐུད་པར་ QR དང་ Nearby དེ་ལས་ NFC ཐོག་ལས་བརྒྱུད་གཏང་ནི་དང་ Nearby དང་ NFC གི་དོན་ལུ་ Android མཐུན་སྒྲིག་ཆས་ཚུ
- Kagemusha དངུལ་ཁུག་གི་འཕྲིན་དོན་དང་ཐོ་བཀོད་ཀྱི་ཡིག་ཆ་ཚུ
- Kaigi ཁ་པར་གྱི་བཀོད་རྒྱ་ཚུ་ [Kaigi དབང་ཆ་སྤྲོད་ནི](/dz/guide/tutorials/kaigi.md) བལྟ།

སྡེ་ཕྲན་རེ་རེའི་ API དང་བཟོ་སྐྲུན་བརྡ་བཀོད་ཏག་ཏག་ཤེས་ནི་ལུ་ [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) ལུ་བལྟ།
