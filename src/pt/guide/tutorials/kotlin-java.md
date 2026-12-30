---
translation_locale: pt
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android e Java {#kotlin-android-and-java}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

O SDK para Kotlin é a pilha de cliente padrão para aplicações JVM e Android. Ele fica em `kotlin/` no repositório do Iroha e é dividido por plataforma para que o código portável não adquira dependências do Android.

Use-o para ler o estado do livro-razão, montar e assinar transações, aguardar o resultado definitivo e receber eventos em tempo real em um servidor ou em um aplicativo Android.

## Módulos {#modules}

| Artefato | Tipo | Uso |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Código Kotlin/JVM puro de Norito, modelo de dados, criptografia, transações, Torii e protocolos |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Keystore do Android, telemetria do dispositivo e integrações de cliente baseadas em JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Armazenamento de chaves e regras de backup do Android para a carteira offline Kagemusha |

Os artefatos ainda não estão publicados no Maven Central. Compile-os e publique-os localmente a partir da revisão fixada do código-fonte do Iroha. A compilação precisa do JDK 21. Para uma aplicação JVM, publique apenas o módulo portável:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Os módulos Android também precisam do Android SDK e das bibliotecas nativas de [Compilar e testar](#build-and-test). Com isso pronto, publique todos os módulos:

```bash
./gradlew publishToMavenLocal
```

Em seguida, selecione somente o artefato de que sua aplicação precisa:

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

`core-jvm` não contém dependências do Android. Mantenha o código de cliente e de keystore do Android em `client-android` e use `kagemusha-wallet-android` somente em um aplicativo que contenha uma carteira Kagemusha.

`client-android` exige o nível de API 24 ou posterior do Android. `kagemusha-wallet-android` exige o nível de API 26 ou posterior.

### Biblioteca nativa {#native-library}

A criação de um ID de conta a partir de uma chave pública, a assinatura ML-DSA e as provas confidenciais chamam a biblioteca nativa `connect_norito_bridge`. O artefato Android a contém. Em uma JVM, compile-a com o toolchain Rust fixado, a partir da raiz do repositório, e passe o diretório dela como um caminho absoluto:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Sem a biblioteca, essas chamadas falham com `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## Início rápido {#quickstart}

Os exemplos leem as variáveis de ambiente de [Preparar uma rede local](/pt/guide/tutorials/index.md#prepare-a-local-network). Eles carregam uma chave Ed25519 com a API padrão do Java, que exige o Java 15 ou posterior.

### Conectar {#connect}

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

`chainDiscriminant` é o prefixo de endereço da rede: 753 por padrão e 369 na Taira. `HttpClientTransport` implementa `AutoCloseable`; feche-o quando a aplicação parar.

No Android, deixe que `IrohaKeyManager` crie e guarde a chave. `signerForAlias` retorna um `Signer` para uma chave no Android Keystore.

### Ler {#read}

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

`page` lê uma página. `iterate` segue o cursor, e `close()` cancela a requisição em andamento. As quantidades são valores `BigDecimal` exatos. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` e as demais coleções funcionam da mesma forma.

### Enviar e confirmar {#submit-and-confirm}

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

`submitTransaction` é concluída quando o Torii aceita a transação. `waitForTransactionStatus` é concluída quando ela está `Applied`.

O limite da taxa faz parte da transação assinada. Este exemplo define um máximo manualmente. Para assinar a taxa exata, chame `HttpClientTransport.quoteFees` com a carga útil na forma JSON e coloque o `intent` retornado na carga útil antes de assinar. O SDK não converte um `TransactionPayload` nessa forma JSON para você.

As classes públicas de instrução, como `SetKeyValueInstruction`, descrevem uma instrução, mas uma transação precisa de instruções codificadas no formato de transmissão. Use um codificador, como `TransferWirePayloadEncoder`, para a instrução que deseja enviar.

### Receber eventos em tempo real {#stream-events}

::: warning
Chame `stream.close()` para parar. O stream é apenas em tempo real e não reproduz eventos passados. Abra-o antes de enviar e leia o status da transação após uma reconexão.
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

### Tratar erros {#handle-errors}

Um future que falha lança uma `CompletionException`. A `cause` dela informa o que aconteceu:

| Exceção | Significado |
| --- | --- |
| `ToriiApiException` | O Torii rejeitou a requisição. Leia `status`, `code`, `message` e `rejectCode`. |
| `ListQueryException` | A consulta é inválida. O SDK não a enviou. |
| `TransactionStatusException` | A transação terminou como `Rejected` ou `Expired`. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | O resultado é desconhecido. Verifique `hashHex`; não envie uma nova transação. |

## Compatibilidade entre Kotlin e Java {#kotlin-and-java-compatibility}

A API pública prioriza o Kotlin e oferece interoperabilidade com Java onde os chamadores da JVM precisam dela. As aplicações Java usam os mesmos artefatos: por exemplo, `Filter.field("asset").eq(id)` e `ListQuery.builder().filter(filter).limit(10).build()`. As novas integrações Android devem começar pelos artefatos Kotlin acima.

Todos os módulos Kotlin impõem a compatibilidade com a API do JDK 8 em tempo de compilação com `-Xjdk-release=8`, embora o próprio toolchain de compilação use o JDK 21. Não use APIs do JDK 9+ no código do SDK.

## Transferências e fluxos de blocos em Java {#transfers-and-block-streams-in-java}

Use `core-jvm` diretamente em Java. `Ledger.transfer` prepara uma transferência de `1.25` unidades. Passe o identificador do ativo de origem e o endereço `I105` do destinatário. Inclua o resultado em uma transação, assine-a e envie-a.

`Ledger.watch` entrega eventos `Applied` em tempo real em formato JSON. Use um cliente com `StreamingTransportExecutor` e feche o fluxo ao terminar.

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

Para receber blocos completos, use `setWebSocketConnector` com um conector autenticado e a permissão `CanReadAllLedgerData`. Forneça uma solicitação `BlockSubscriptionRequest` no formato Norito canônico sem compressão com altura inicial positiva. Cada mensagem binária é uma `BlockMessage` completa; decodifique-a com seu próprio codec. Feche a sessão ao terminar.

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

No Android (API 26 ou superior), declare `android.permission.INTERNET` e implemente os três métodos abstratos. O contador de gerações impede que funções de uma sessão anterior atualizem a tela.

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

## Compilar e testar {#build-and-test}

Execute os testes JVM com a biblioteca `connect_norito_bridge` compilada a partir do mesmo código-fonte em `IROHA_NATIVE_LIBRARY_PATH` e `kotlin-fixture-gen` em `IROHA_KOTLIN_FIXTURE_GEN_BIN`, conforme descrito no README do SDK Kotlin; sem eles, os testes que dependem do código nativo falham:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

A compilação para Android gera a biblioteca nativa para `arm64-v8a`, `armeabi-v7a` e `x86_64`. Instale os alvos do Rust, `cargo-ndk` e o Android NDK 30.0.16248370 e, em seguida, defina estas variáveis:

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

Os dois últimos valores selecionam quem assina os arquivos da carteira Kagemusha que o aplicativo aceita: um nome de autoridade e sua chave pública Ed25519 com 64 dígitos hexadecimais minúsculos. Toda compilação nativa para Android exige ambos, mesmo para um aplicativo sem carteira. Para a sua própria aplicação, use o nome `application-release-v1`.

Compile os artefatos para Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Cobertura atual {#current-coverage}

O SDK para Kotlin inclui:

- codificação e decodificação Norito
- tratamento de endereços canônicos de contas e de ativos
- montagem e assinatura de transações e envelopes offline
- clientes HTTP, WebSocket e SSE do Torii
- multassinatura, assinatura, SoraFS, SORA Nexus e modelos Connect
- integrações com o keystore do Android e com a telemetria do dispositivo
- transportes offline por QR, Nearby e NFC, com adaptadores Android para Nearby e NFC
- mensagens e registros de inscrição da carteira Kagemusha
- instruções de chamada do Kaigi; consulte [Autorização do Kaigi](/pt/guide/tutorials/kaigi.md)

Consulte o [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) para ver as APIs específicas de cada módulo e os comandos exatos de compilação.
