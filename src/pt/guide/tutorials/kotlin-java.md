---
translation_locale: pt
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android e Java {#kotlin-android-and-java}

O Kotlin SDK é a pilha de cliente padrão para aplicações JVM e Android. Ele fica em `kotlin/` no repositório Iroha e é dividido por plataforma para que o código portátil não adquira dependências Android.

## Módulos {#modules}

|Artefato|Tipo| Usar |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |Pure Kotlin/JVM Norito, modelo de dados, cripto, transação, Torii e código de protocolo|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android keystore, telemetria do dispositivo e integrações de cliente suportadas por JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android transportes de carteira offline e integração construídos em `client-android` |

Os artefatos ainda não foram publicados no Maven Central. Construa e publique-os localmente a partir da revisão de origem fixada Iroha:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Então selecione apenas o artefato que seu aplicativo precisa:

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

`core-jvm` não contém dependências de Android. Mantenha o código do cliente e do keystore de Android em `client-android`, e use `kagemusha-wallet-android` apenas para fluxos offline-wallet e JNI de Android.

## Kotlin e Compatibilidade com Java {#kotlin-and-java-compatibility}

A API pública é voltada principalmente para Kotlin e é a implementação canônica para chamadores Java; os testes de consumidores com código-fonte Java em `core-jvm` a exercitam diretamente. A árvore `java/` contém implementações duplicadas que estão sendo retiradas e incorporadas aos módulos Kotlin. Novas integrações Android devem começar com os artefatos Kotlin acima.

Todos os módulos Kotlin aplicam a compatibilidade JDK 8 API em tempo de compilação com `-Xjdk-release=8`, mesmo que a cadeia de ferramentas de compilação use JDK 21. Não use JDK 9+ APIs no código SDK.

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

Para receber blocos completos, use `setWebSocketConnector` com um conector autenticado e a permissão `CanReadAllLedgerData`. Forneça uma solicitação `BlockSubscriptionRequest` no formato Norito canônico sem compressão com altura inicial positiva. Copie os fragmentos até que `last` seja verdadeiro e decodifique a mensagem `BlockMessage` com seu próprio codec. Feche a sessão ao terminar.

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

## Construir e Testar {#build-and-test}

Execute os testes JVM com a biblioteca `connect_norito_bridge` compilada a partir do mesmo código-fonte em `IROHA_NATIVE_LIBRARY_PATH` e `kotlin-fixture-gen` em `IROHA_KOTLIN_FIXTURE_GEN_BIN`, conforme descrito no README do SDK Kotlin; sem eles, os testes que dependem do código nativo falham:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Construa os artefatos Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Cobertura Atual {#current-coverage}

O Kotlin SDK inclui:

- Norito codificação e decodificação
- manuseio de contas canônicas e endereços de ativos
- construção de transação, assinatura e contêineres de dados offline
- Clientes Torii, HTTP, WebSocket e SSE
- multassinatura, assinatura, SoraFS, SORA Nexus e modelos Connect
- Android integrações de keystore e telemetria de dispositivo
- Android offline QR, Próximo, e NFC transportes

Veja o [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) para APIs específico do módulo e comandos exatos de compilação.
