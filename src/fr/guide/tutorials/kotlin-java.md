---
translation_locale: fr
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android et Java {#kotlin-android-and-java}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

Le SDK Kotlin est la pile cliente par défaut pour les applications JVM et Android. Il se trouve sous `kotlin/` dans le dépôt Iroha et est divisé par plateforme, afin que le code portable n’acquière pas de dépendances Android.

Utilisez-le pour lire l’état du registre, construire et signer des transactions, attendre la finalité et suivre les événements en continu depuis un serveur ou une application Android.

## Modules {#modules}

| Artefact | Type | Utilisation |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Code Kotlin/JVM pur pour Norito, le modèle de données, la cryptographie, les transactions, Torii et les protocoles |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Magasin de clés Android, télémétrie de l’appareil et intégrations clientes fondées sur JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Stockage des clés sur Android et règles de sauvegarde pour le portefeuille hors ligne Kagemusha |

Les artefacts ne sont pas encore publiés sur Maven Central. Compilez-les et publiez-les localement à partir de la révision épinglée des sources d’Iroha. La compilation nécessite le JDK 21. Pour une application JVM, publiez uniquement le module portable :

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Les modules Android nécessitent aussi le SDK Android et les bibliothèques natives décrites dans [Compiler et tester](#build-and-test). Une fois ces éléments en place, publiez tous les modules :

```bash
./gradlew publishToMavenLocal
```

Sélectionnez ensuite uniquement l’artefact dont votre application a besoin :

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

`core-jvm` ne contient aucune dépendance Android. Gardez le code de client et de magasin de clés Android dans `client-android`, et n’utilisez `kagemusha-wallet-android` que dans une application qui contient un portefeuille Kagemusha.

`client-android` nécessite le niveau d’API Android 24 ou ultérieur. `kagemusha-wallet-android` nécessite le niveau d’API 26 ou ultérieur.

### Bibliothèque native {#native-library}

La création d’un ID de compte à partir d’une clé publique, la signature ML-DSA et les preuves confidentielles appellent la bibliothèque native `connect_norito_bridge`. L’artefact Android la contient. Sur une JVM, compilez-la avec la chaîne d’outils Rust épinglée depuis la racine du dépôt, et passez son répertoire sous forme de chemin absolu :

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Sans cette bibliothèque, ces appels échouent avec `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## Démarrage rapide {#quickstart}

Les exemples lisent les variables d’environnement définies dans [Préparer un réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network). Ils chargent une clé Ed25519 avec l’API Java standard, ce qui nécessite Java 15 ou ultérieur.

### Se connecter {#connect}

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

`chainDiscriminant` est le préfixe d’adresse du réseau : 753 par défaut et 369 sur Taira. `HttpClientTransport` met en œuvre `AutoCloseable` ; fermez-le lorsque l’application s’arrête.

Sur Android, laissez plutôt `IrohaKeyManager` créer et détenir la clé. `signerForAlias` renvoie un `Signer` pour une clé de l’Android Keystore.

### Lire {#read}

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

`page` lit une page. `iterate` suit le curseur, et `close()` annule la requête en cours. Les quantités sont des valeurs `BigDecimal` exactes. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` et les autres collections fonctionnent de la même manière.

### Soumettre et confirmer {#submit-and-confirm}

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

`submitTransaction` se termine lorsque Torii accepte la transaction. `waitForTransactionStatus` se termine lorsqu’elle est `Applied`.

La limite de frais fait partie de la transaction signée. Cet exemple fixe un maximum à la main. Pour signer plutôt les frais exacts, appelez `HttpClientTransport.quoteFees` avec la charge utile sous sa forme JSON, et placez l’`intent` renvoyé dans la charge utile avant de signer. Le SDK ne convertit pas à votre place une `TransactionPayload` vers cette forme JSON.

Les classes d’instruction publiques comme `SetKeyValueInstruction` décrivent une instruction, mais une transaction a besoin d’instructions encodées au format de transmission. Utilisez un encodeur, comme `TransferWirePayloadEncoder`, pour l’instruction que vous voulez envoyer.

### Suivre les événements en continu {#stream-events}

::: warning
Appelez `stream.close()` pour arrêter. Le flux est uniquement en direct et ne rejoue pas les événements passés. Ouvrez-le avant de soumettre, et lisez le statut de la transaction après une reconnexion.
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

### Gérer les erreurs {#handle-errors}

Un futur en échec lève une `CompletionException`. Sa `cause` vous indique ce qui s’est passé :

| Exception | Signification |
| --- | --- |
| `ToriiApiException` | Torii a rejeté la requête. Lire `status`, `code`, `message` et `rejectCode`. |
| `ListQueryException` | La requête est invalide. Le SDK ne l’a pas envoyée. |
| `TransactionStatusException` | La transaction s’est terminée avec le statut `Rejected` ou `Expired`. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Le résultat est inconnu. Vérifier `hashHex` ; ne pas envoyer de nouvelle transaction. |

## Compatibilité avec Kotlin et Java {#kotlin-and-java-compatibility}

L’API publique est conçue d’abord pour Kotlin et assure l’interopérabilité avec Java là où les appelants JVM en ont besoin. Les applications Java utilisent les mêmes artefacts, par exemple `Filter.field("asset").eq(id)` et `ListQuery.builder().filter(filter).limit(10).build()`. Pour une nouvelle intégration Android, commencez par les artefacts Kotlin ci-dessus.

Tous les modules Kotlin imposent la compatibilité avec l’API JDK 8 à la compilation grâce à `-Xjdk-release=8`, même si la chaîne d’outils de compilation utilise elle-même JDK 21. N’utilisez pas d’API de JDK 9+ dans le code du SDK.

## Transferts et flux de blocs en Java {#transfers-and-block-streams-in-java}

Utilisez `core-jvm` directement en Java. `Ledger.transfer` prépare un transfert de `1.25` unités. Passez l’identifiant de l’actif source et l’adresse `I105` du destinataire. Intégrez le résultat à une transaction, signez-la et envoyez-la.

`Ledger.watch` transmet les événements `Applied` en direct au format JSON. Utilisez un client doté de `StreamingTransportExecutor` et fermez le flux à la fin.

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

Pour recevoir des blocs complets, utilisez `setWebSocketConnector` avec un connecteur authentifié et l’autorisation `CanReadAllLedgerData`. Fournissez une requête `BlockSubscriptionRequest` au format Norito canonique non compressé avec une hauteur initiale positive. Chaque message binaire est un `BlockMessage` complet ; décodez-le avec votre propre codec. Fermez la session lorsque vous avez terminé.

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

Sur Android (API 26 ou version ultérieure), déclarez `android.permission.INTERNET` et implémentez les trois méthodes abstraites. Le compteur de générations empêche les rappels d’une session antérieure de mettre à jour l’écran.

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

## Compiler et tester {#build-and-test}

Exécutez les tests JVM avec la bibliothèque `connect_norito_bridge` issue des mêmes sources dans `IROHA_NATIVE_LIBRARY_PATH` et `kotlin-fixture-gen` dans `IROHA_KOTLIN_FIXTURE_GEN_BIN`, comme décrit dans le README du Kotlin SDK ; sans eux, les tests qui dépendent du code natif échouent :

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

La compilation Android compile la bibliothèque native pour `arm64-v8a`, `armeabi-v7a` et `x86_64`. Installez les cibles Rust, `cargo-ndk` et le NDK Android 30.0.16248370, puis définissez ces variables :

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

Les deux dernières valeurs déterminent qui signe les fichiers du portefeuille Kagemusha que l’application accepte : un nom d’autorité et sa clé publique Ed25519, sous la forme de 64 chiffres hexadécimaux minuscules. Toute compilation native Android exige les deux, même pour une application sans portefeuille. Pour votre propre application, utilisez le nom `application-release-v1`.

Compilez les artefacts Android :

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Couverture actuelle {#current-coverage}

Le SDK Kotlin comprend :

- l’encodage et le décodage Norito
- la gestion des adresses canoniques de compte et d’actif
- la construction et la signature des transactions, et les enveloppes hors ligne
- des clients Torii HTTP, WebSocket et SSE
- multisignature, abonnement, SoraFS, SORA Nexus, et modèles Connect
- des intégrations du magasin de clés Android et de la télémétrie de l’appareil
- transports hors ligne par code QR, Nearby et NFC, avec des adaptateurs Android pour Nearby et NFC
- messages du portefeuille Kagemusha et enregistrements d’inscription
- instructions d’appel Kaigi ; voir [Autorisation Kaigi](/fr/guide/tutorials/kaigi.md)

Voir le [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) pour les API propres à chaque module et les commandes de compilation exactes.
