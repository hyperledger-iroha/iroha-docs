---
translation_locale: fr
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android, et Java {#kotlin-android-and-java}

La pile client Kotlin SDK est la pile client par défaut pour les applications JVM et Android. Elle se trouve sous `kotlin/` dans le dépôt Iroha et est séparée par plateforme afin que le code portable n'acquière pas de dépendances Android.

## Modules {#modules}

|Artefact|Tapez|Utiliser|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Pure Kotlin/JVM Norito, modèle de données, crypto, transaction, Torii, et code de protocole |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android keystore, télémétrie de l'appareil et intégrations client soutenues par JNI|
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android transports de portefeuille hors ligne et intégration construits sur `client-android` |

Les artefacts ne sont pas encore publiés sur Maven Central. Construisez-les et publiez-les localement à partir de la révision source épinglée Iroha :

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Puis sélectionnez uniquement l'artefact dont votre application a besoin :

```kotlin
repositories {
    mavenLocal()
}

dependencies {
    implementation("org.hyperledger.iroha.sdk:core-jvm:0.1.0")
    // Android client features:
    // implementation("org.hyperledger.iroha.sdk:client-android:0.1.0")
    // Android offline-wallet features:
    // implementation("org.hyperledger.iroha.sdk:kagemusha-wallet-android:0.1.0")
}
```

`core-jvm` ne contient aucune dépendance Android. Conservez le code client et le keystore Android dans `client-android`, et utilisez `kagemusha-wallet-android` pour les flux hors ligne uniquement Android et JNI.

## Kotlin et compatibilité Java {#kotlin-and-java-compatibility}

L'API publique est conçue d'abord pour Kotlin et constitue l'implémentation canonique pour les appelants Java ; les tests consommateurs en source Java de `core-jvm` l'exercent directement. L'arborescence `java/` contient des implémentations en double en cours de retrait au profit des modules Kotlin. Les nouvelles intégrations Android devraient commencer par les artefacts Kotlin ci-dessus.

Tous les modules Kotlin appliquent la compatibilité JDK 8 API au moment de la compilation avec `-Xjdk-release=8`, même si la chaîne d’outils de construction utilise elle-même JDK 21. Ne pas utiliser JDK 9+ APIs dans le code SDK.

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
        String filter = "{\"op\":\"eq\",\"args\":[\"block_status\",\"Applied\"]}";
        ToriiEventStreamOptions options = ToriiEventStreamOptions.builder()
            .putQueryParameter("filter", filter).build();
        return client.openSseStream("/v1/events/sse", options, new ToriiEventStreamListener() {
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

Pour recevoir des blocs complets, utilisez `setWebSocketConnector` avec un connecteur authentifié et l’autorisation `CanReadAllLedgerData`. Fournissez une requête `BlockSubscriptionRequest` au format Norito canonique non compressé avec une hauteur initiale positive. Copiez les fragments jusqu’à ce que `last` soit vrai, puis décodez le message `BlockMessage` avec votre propre codec. Fermez ensuite la session.

```java
import java.nio.ByteBuffer;
import java.util.function.BiConsumer;
import java.util.function.Consumer;
import org.hyperledger.iroha.sdk.client.websocket.*;

final class Blocks {
    static ToriiWebSocketSession open(ToriiWebSocketClient client, byte[] request,
            BiConsumer<ByteBuffer, Boolean> onChunk, Consumer<Throwable> onFailure) {
        return client.connect("/v1/blocks/stream", null, new ToriiWebSocketListener() {
            @Override public void onOpen(ToriiWebSocketSession session) {
                session.sendBinary(ByteBuffer.wrap(request), true).whenComplete((unused, error) -> {
                    if (error != null) {
                        session.close();
                        onFailure.accept(error);
                    }
                });
            }

            @Override public void onBinary(ToriiWebSocketSession session, ByteBuffer data, boolean last) {
                onChunk.accept(data, last);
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

## Construire et Tester {#build-and-test}

Exécutez les tests JVM avec la bibliothèque `connect_norito_bridge` issue des mêmes sources dans `IROHA_NATIVE_LIBRARY_PATH` et `kotlin-fixture-gen` dans `IROHA_KOTLIN_FIXTURE_GEN_BIN`, comme décrit dans le README du Kotlin SDK ; sans eux, les tests qui dépendent du code natif échouent :

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Construisez les artefacts Android :

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Couverture actuelle {#current-coverage}

Le Kotlin SDK inclut :

- Norito codage et décodage
- gestion des comptes canoniques et des adresses d'actifs
- construction de transaction, signature et conteneurs de données hors ligne
- Torii HTTP, WebSocket, et SSE clients
- multisignature, abonnement, SoraFS, SORA Nexus, et modèles Connect
- Android intégrations de keystore et de télémétrie de l'appareil
- Android hors ligne QR, à proximité, et NFC transports

Voir le [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) pour les APIs spécifiques au module et les commandes de construction exactes.
