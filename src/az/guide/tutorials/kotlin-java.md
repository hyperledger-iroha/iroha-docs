---
translation_locale: az
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: e7e51d6292ef6dc7d5f99d08c0a55235c62b2de3f3b726fa08792a36486e4c7a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kotlin, Android və Java {#kotlin-android-and-java}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK-sı JVM və Android tətbiqləri üçün standart müştəri dəstidir. O, Iroha repozitoriyasında `kotlin/` qovluğunda yerləşir və platformalara görə bölünüb ki, portativ kod Android asılılıqları qazanmasın.

Ondan server və ya Android tətbiqindən reyestrin vəziyyətini oxumaq, tranzaksiyaları qurmaq və imzalamaq, yekunluğu gözləmək və hadisələri axınla oxumaq üçün istifadə edin.

## Modullar {#modules}

| Artefakt | Tip | İstifadə |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Norito, məlumat modeli, kriptoqrafiya, tranzaksiya, Torii və protokol üçün təmiz Kotlin/JVM kodu |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android açar anbarı, cihaz telemetriyası və JNI əsaslı müştəri inteqrasiyaları |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha oflayn pulqabısı üçün Android açar yaddaşı və ehtiyat nüsxə qaydaları |

Artefaktlar hələ Maven Central-da dərc edilməyib. Onları bərkidilmiş Iroha mənbə reviziyasından lokal olaraq yığın və dərc edin. Yığma üçün JDK 21 lazımdır. JVM tətbiqi üçün yalnız platformadan asılı olmayan modulu dərc edin:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android modulları üçün Android SDK-sı və [Yığma və test](#build-and-test) bölməsindəki nativ kitabxanalar da lazımdır. Onlar hazır olduqda bütün modulları dərc edin:

```bash
./gradlew publishToMavenLocal
```

Sonra yalnız tətbiqinizə lazım olan artefaktı seçin:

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

`core-jvm` modulunda Android asılılıqları yoxdur. Android müştərisinin və açar anbarının kodunu `client-android` modulunda saxlayın, `kagemusha-wallet-android` modulundan isə yalnız Kagemusha pulqabısı olan tətbiqdə istifadə edin.

`client-android` üçün Android API səviyyəsi 24 və ya daha yüksək olmalıdır. `kagemusha-wallet-android` üçün API səviyyəsi 26 və ya daha yüksək olmalıdır.

### Nativ kitabxana {#native-library}

Açıq açardan hesab ID-sinin yaradılması, ML-DSA imzalaması və konfidensial sübutlar nativ `connect_norito_bridge` kitabxanasını çağırır. Android artefaktında bu kitabxana var. JVM üçün onu repozitoriyanın kök qovluğundan bərkidilmiş Rust alətlər dəsti ilə yığın və qovluğunu mütləq yol kimi ötürün:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Kitabxana olmadıqda bu çağırışlar `ERR_NATIVE_BRIDGE_UNAVAILABLE` xətası ilə uğursuz olur.

## Sürətli başlanğıc {#quickstart}

Nümunələr mühit dəyişənlərini [Lokal şəbəkənin hazırlanması](/az/guide/tutorials/index.md#prepare-a-local-network) bölməsindən oxuyur. Onlar Ed25519 açarını standart Java API-si ilə yükləyir və bunun üçün Java 15 və ya daha yeni versiya lazımdır.

### Qoşulma {#connect}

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

`chainDiscriminant` şəbəkənin ünvan prefiksidir: standart olaraq 753, Taira şəbəkəsində isə 369. `HttpClientTransport` sinfi `AutoCloseable` interfeysini reallaşdırır; tətbiq dayananda onu bağlayın.

Android-də isə açarı `IrohaKeyManager` yaratsın və saxlasın. `signerForAlias` Android Keystore-dakı açar üçün `Signer` qaytarır.

### Oxuma {#read}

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

`page` bir səhifə oxuyur. `iterate` kursoru izləyir, `close()` isə göndərilmiş sorğunu ləğv edir. Miqdarlar dəqiq `BigDecimal` dəyərləridir. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` və digər kolleksiyalar eyni şəkildə işləyir.

### Göndərmə və nəticənin yoxlanması {#submit-and-confirm}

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

`submitTransaction` Torii tranzaksiyanı qəbul edəndə tamamlanır. `waitForTransactionStatus` isə tranzaksiya `Applied` olanda tamamlanır.

Komissiya limiti imzalanmış tranzaksiyanın bir hissəsidir. Bu nümunə maksimumu əl ilə təyin edir. Bunun əvəzinə dəqiq komissiyanı imzalamaq üçün `HttpClientTransport.quoteFees` metodunu JSON formasındakı məzmunla çağırın və imzalamazdan əvvəl qaytarılan `intent` dəyərini məzmuna yazın. SDK `TransactionPayload` obyektini sizin üçün həmin JSON formasına çevirmir.

`SetKeyValueInstruction` kimi açıq təlimat sinifləri təlimatı təsvir edir, lakin tranzaksiyaya ötürmə formatında kodlaşdırılmış təlimatlar lazımdır. Göndərmək istədiyiniz təlimat üçün `TransferWirePayloadEncoder` kimi kodlayıcıdan istifadə edin.

### Hadisələrin axınla oxunması {#stream-events}

::: warning
Dayandırmaq üçün `stream.close()` çağırın. Axın yalnız canlıdır və keçmiş hadisələri təkrar göndərmir. Onu tranzaksiyanı göndərməzdən əvvəl açın, yenidən qoşulduqdan sonra isə tranzaksiyanın statusunu oxuyun.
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

### Xətaların emalı {#handle-errors}

Uğursuz future obyekti `CompletionException` yaradır. Onun `cause` sahəsi nə baş verdiyini bildirir:

| İstisna | Mənası |
| --- | --- |
| `ToriiApiException` | Torii sorğunu rədd edib. `status`, `code`, `message` və `rejectCode` dəyərlərini oxuyun. |
| `ListQueryException` | Sorğu yanlışdır. SDK onu göndərməyib. |
| `TransactionStatusException` | Tranzaksiya `Rejected` və ya `Expired` ilə bitib. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Nəticə məlum deyil. `hashHex` dəyərini yoxlayın; yeni tranzaksiya göndərməyin. |

## Kotlin və Java uyğunluğu {#kotlin-and-java-compatibility}

Açıq API ilk növbədə Kotlin üçün hazırlanıb və JVM çağıranlarına lazım olan yerlərdə Java ilə uyğunluq təmin edir. Java tətbiqləri eyni artefaktlardan istifadə edir: məsələn, `Filter.field("asset").eq(id)` və `ListQuery.builder().filter(filter).limit(10).build()`. Yeni Android inteqrasiyaları yuxarıdakı Kotlin artefaktları ilə başlamalıdır.

Yığma alətlər dəsti özü JDK 21 istifadə etsə də, bütün Kotlin modulları kompilyasiya zamanı `-Xjdk-release=8` ilə JDK 8 API uyğunluğunu məcburi edir. SDK kodunda JDK 9+ API istifadə etməyin.

## Yığma və test {#build-and-test}

Portativ JVM testlərini icra edin:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Bu testlərin bəzilərinə `IROHA_NATIVE_LIBRARY_PATH` dəyişənindəki nativ kitabxana lazımdır.

Android yığması nativ kitabxananı `arm64-v8a`, `armeabi-v7a` və `x86_64` üçün kompilyasiya edir. Rust hədəf platformalarını, `cargo-ndk` alətini və Android NDK 30.0.16248370 versiyasını quraşdırın, sonra bu dəyişənləri təyin edin:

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

Son iki dəyər tətbiqin qəbul etdiyi Kagemusha pulqabı fayllarını kimin imzaladığını müəyyən edir: imzalayanın adı və 64 kiçik onaltılıq rəqəmlə yazılmış açıq Ed25519 açarı. Hətta pulqabısı olmayan tətbiq üçün də hər Android nativ yığması hər iki dəyəri tələb edir. Öz tətbiqiniz üçün `application-release-v1` adından istifadə edin.

Android artefaktlarını yığın:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Cari imkanlar {#current-coverage}

Kotlin SDK-sına bunlar daxildir:

- Norito kodlaşdırması və dekodlaşdırması
- kanonik hesab və aktiv ünvanları ilə iş
- tranzaksiyaların qurulması, imzalanması və oflayn zərflər
- Torii HTTP, WebSocket və SSE müştəriləri
- çoximzalı hesab, abunə, SoraFS, Nexus və Connect modelləri
- Android açar anbarı və cihaz telemetriyası inteqrasiyaları
- oflayn QR, Nearby və NFC ötürmə üsulları, həmçinin Nearby və NFC üçün Android adapterləri
- Kagemusha pulqabı mesajları və qoşulma qeydləri
- Kaigi zəng təlimatları; [Kaigi avtorizasiyası](/az/guide/tutorials/kaigi.md) səhifəsinə baxın

Modullara xas API və dəqiq yığma əmrləri üçün [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/kotlin/README.md) faylına baxın.
