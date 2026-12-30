---
translation_locale: es
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android y Java {#kotlin-android-and-java}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

El SDK de Kotlin es la pila de cliente predeterminada para aplicaciones JVM y Android. Está en `kotlin/`, dentro del repositorio de Iroha, y se divide por plataforma para que el código portable no adquiera dependencias de Android.

Úsalo para leer el estado del libro mayor, construir y firmar transacciones, esperar la finalidad y recibir eventos en tiempo real desde un servidor o una aplicación Android.

## Módulos {#modules}

| Artefacto | Tipo | Uso |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Código puro de Kotlin/JVM para Norito, modelo de datos, criptografía, transacciones, Torii y protocolos |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Almacén de claves de Android, telemetría del dispositivo e integraciones de cliente basadas en JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Almacenamiento de claves en Android y reglas de copia de seguridad para la billetera sin conexión Kagemusha |

Los artefactos aún no están publicados en Maven Central. Compílalos y publícalos localmente desde la revisión fijada del código fuente de Iroha. La compilación necesita JDK 21. Para una aplicación JVM, publica solo el módulo portable:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Los módulos de Android también necesitan el SDK de Android y las bibliotecas nativas de [Compilar y probar](#build-and-test). Una vez instalados, publica todos los módulos:

```bash
./gradlew publishToMavenLocal
```

Después, selecciona solo el artefacto que necesite tu aplicación:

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

`core-jvm` no contiene dependencias de Android. Mantén el código de cliente y de almacén de claves de Android en `client-android`, y usa `kagemusha-wallet-android` solo en una aplicación que contenga una billetera Kagemusha.

`client-android` necesita el nivel de API de Android 24 o posterior. `kagemusha-wallet-android` necesita el nivel de API 26 o posterior.

### Biblioteca nativa {#native-library}

La creación de un ID de cuenta a partir de una clave pública, la firma ML-DSA y las pruebas confidenciales llaman a la biblioteca nativa `connect_norito_bridge`. El artefacto de Android la contiene. En una JVM, compílala con la cadena de herramientas de Rust fijada desde la raíz del repositorio y pasa su directorio como ruta absoluta:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Sin la biblioteca, estas llamadas fallan con `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## Inicio rápido {#quickstart}

Los ejemplos leen las variables de entorno de [Preparar una red local](/es/guide/tutorials/index.md#prepare-a-local-network). Cargan una clave Ed25519 con la API estándar de Java, que necesita Java 15 o posterior.

### Conectarse {#connect}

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

`chainDiscriminant` es el prefijo de dirección de la red: 753 de forma predeterminada y 369 en Taira. `HttpClientTransport` implementa `AutoCloseable`; ciérralo cuando se detenga la aplicación.

En Android, deja que `IrohaKeyManager` cree y guarde la clave. `signerForAlias` devuelve un `Signer` para una clave del Android Keystore.

### Leer {#read}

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

`page` lee una página. `iterate` sigue el cursor, y `close()` cancela la solicitud en curso. Las cantidades son valores `BigDecimal` exactos. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` y las demás colecciones funcionan igual.

### Enviar y confirmar {#submit-and-confirm}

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

`submitTransaction` se completa cuando Torii acepta la transacción. `waitForTransactionStatus` se completa cuando está en `Applied`.

El límite de comisión forma parte de la transacción firmada. Este ejemplo define un máximo a mano. Para firmar en su lugar la comisión exacta, llama a `HttpClientTransport.quoteFees` con la carga útil en su forma JSON e incluye en ella el `intent` devuelto antes de firmar. El SDK no convierte por ti una `TransactionPayload` a esa forma JSON.

Las clases públicas de instrucciones, como `SetKeyValueInstruction`, describen una instrucción, pero una transacción necesita instrucciones codificadas para la transmisión. Usa un codificador, como `TransferWirePayloadEncoder`, para la instrucción que quieras enviar.

### Recibir eventos en tiempo real {#stream-events}

::: warning
Llama a `stream.close()` para detenerlo. El flujo es solo en vivo y no reproduce eventos pasados. Ábrelo antes de enviar y lee el estado de la transacción después de reconectarte.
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

### Gestionar errores {#handle-errors}

Un future que falla lanza una `CompletionException`. Su `cause` te indica qué ocurrió:

| Excepción | Significado |
| --- | --- |
| `ToriiApiException` | Torii rechazó la solicitud. Lee `status`, `code`, `message` y `rejectCode`. |
| `ListQueryException` | La consulta no es válida. El SDK no la envió. |
| `TransactionStatusException` | La transacción terminó como `Rejected` o `Expired`. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | El resultado se desconoce. Comprueba `hashHex`; no envíes una transacción nueva. |

## Compatibilidad con Kotlin y Java {#kotlin-and-java-compatibility}

La API pública está diseñada ante todo para Kotlin y ofrece interoperabilidad con Java donde la necesitan los llamadores de la JVM. Las aplicaciones Java usan los mismos artefactos: por ejemplo, `Filter.field("asset").eq(id)` y `ListQuery.builder().filter(filter).limit(10).build()`. Las integraciones nuevas de Android deberían empezar por los artefactos de Kotlin anteriores.

Todos los módulos de Kotlin imponen la compatibilidad con la API de JDK 8 en tiempo de compilación mediante `-Xjdk-release=8`, aunque la propia cadena de herramientas de compilación usa JDK 21. No uses API de JDK 9+ en el código del SDK.

## Transferencias y flujos de bloques en Java {#transfers-and-block-streams-in-java}

Usa `core-jvm` directamente desde Java. `Ledger.transfer` prepara una transferencia de `1.25` unidades. Pasa el identificador del activo de origen y la dirección `I105` del destinatario. Incluye el resultado en una transacción, fírmala y envíala.

`Ledger.watch` entrega eventos `Applied` en directo en formato JSON. Usa un cliente con `StreamingTransportExecutor` y cierra el flujo al terminar.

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

Para recibir bloques completos, usa `setWebSocketConnector` con un conector autenticado y el permiso `CanReadAllLedgerData`. Proporciona una solicitud `BlockSubscriptionRequest` en formato Norito canónico sin comprimir con una altura inicial positiva. Cada mensaje binario es un `BlockMessage` completo; decodifícalo con tu propio códec. Cierra la sesión al terminar.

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

En Android (API 26 o superior), declara `android.permission.INTERNET` e implementa los tres métodos abstractos. El contador de generaciones evita que las funciones de una sesión anterior actualicen la pantalla.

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

## Compilar y probar {#build-and-test}

Ejecute las pruebas de JVM con la biblioteca `connect_norito_bridge` compilada desde el mismo código fuente en `IROHA_NATIVE_LIBRARY_PATH` y `kotlin-fixture-gen` en `IROHA_KOTLIN_FIXTURE_GEN_BIN`, como se describe en el README del SDK de Kotlin; sin ellas, las pruebas que dependen del código nativo fallan:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

La compilación de Android compila la biblioteca nativa para `arm64-v8a`, `armeabi-v7a` y `x86_64`. Instala los destinos de Rust, `cargo-ndk` y Android NDK 30.0.16248370, y después define estas variables:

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

Los dos últimos valores seleccionan quién firma los archivos de billetera Kagemusha que acepta la aplicación: un nombre de autoridad y su clave pública Ed25519 como 64 dígitos hexadecimales en minúsculas. Todas las compilaciones nativas de Android requieren ambos, incluso para una aplicación sin billetera. Para tu propia aplicación, usa el nombre `application-release-v1`.

Compila los artefactos de Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Cobertura actual {#current-coverage}

El SDK de Kotlin incluye:

- codificación y decodificación de Norito
- manejo de direcciones canónicas de cuentas y activos
- construcción de transacciones, firma y sobres sin conexión
- clientes HTTP, WebSocket y SSE de Torii
- multifirma, suscripción, SoraFS, SORA Nexus y modelos Connect
- integraciones con el almacén de claves de Android y la telemetría del dispositivo
- transportes sin conexión por QR, Nearby y NFC, con adaptadores de Android para Nearby y NFC
- mensajes de billetera y registros de inscripción de Kagemusha
- instrucciones de llamadas de Kaigi; consulta [Autorización de Kaigi](/es/guide/tutorials/kaigi.md)

Consulta el [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) para ver las API específicas de cada módulo y los comandos exactos de compilación.
