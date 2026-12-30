---
translation_locale: ru
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin, Android и Java {#kotlin-android-and-java}

Kotlin SDK является стандартным клиентским стеком для приложений JVM и Android. Он находится под `kotlin/` в репозитории Iroha и разделен по платформам, поэтому переносимый код не приобретает зависимости от Android.

## Модули {#modules}

|Артефакт|Тип|Использовать|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |Чистый Kotlin/JVM Norito, модель данных, крипто, транзакция, Torii и код протокола|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android хранилище ключей, телеметрия устройства и интеграции клиентов на базе JNI|
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android оффлайн-кошелек транспортирует и интегрируется на основе `client-android` |

Артефакты еще не опубликованы в Maven Central. Соберите и опубликуйте их локально из закрепленной исходной версии Iroha:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

Затем выберите только тот артефакт, который нужен вашему приложению:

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

`core-jvm` не содержит зависимостей от Android. Сохраняйте код клиента и хранилища ключей Android в `client-android` и используйте `kagemusha-wallet-android` для Android-только офлайн-кошелька и JNI потоков.

## Kotlin и совместимость с Java {#kotlin-and-java-compatibility}

Публичный API ориентирован в первую очередь на Kotlin и является канонической реализацией для вызывающих сторон на Java; тесты потребителей на исходном коде Java в `core-jvm` проверяют его напрямую. Дерево `java/` содержит дублирующие реализации, которые выводятся из употребления с переносом в модули Kotlin. Новые интеграции Android должны начинаться с приведенных выше артефактов Kotlin.

Все модули Kotlin обеспечивают совместимость JDK 8 API во время компиляции с `-Xjdk-release=8`, даже несмотря на то, что сама сборочная цепочка использует JDK 21. Не используйте JDK 9+ APIs в коде SDK.

## Переводы и потоки блоков на Java {#transfers-and-block-streams-in-java}

Используйте `core-jvm` прямо из Java. Метод `Ledger.transfer` подготавливает перевод `1.25` единицы актива. Передайте идентификатор исходного актива и адрес `I105` получателя. Включите результат в транзакцию, подпишите её и отправьте.

Метод `Ledger.watch` передаёт события `Applied` в реальном времени в формате JSON. Используйте клиент с `StreamingTransportExecutor` и закройте поток после завершения работы.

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

Для получения полных блоков используйте `setWebSocketConnector` с аутентифицированным коннектором и разрешением `CanReadAllLedgerData`. Передайте запрос `BlockSubscriptionRequest` в каноническом формате Norito без сжатия с положительной начальной высотой. Копируйте фрагменты, пока `last` не примет истинное значение, затем декодируйте `BlockMessage` своим кодеком. После работы закройте сеанс.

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

В Android (API 26 и выше) объявите `android.permission.INTERNET` и реализуйте три абстрактных метода. Счётчик поколений не позволяет обработчикам предыдущего сеанса обновлять экран.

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

## Собрать и протестировать {#build-and-test}

Запустите тесты JVM с библиотекой `connect_norito_bridge`, собранной из того же исходного кода, в `IROHA_NATIVE_LIBRARY_PATH` и `kotlin-fixture-gen` в `IROHA_KOTLIN_FIXTURE_GEN_BIN`, как описано в README Kotlin SDK; без них тесты, зависящие от нативного кода, завершаются с ошибкой:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Создайте артефакты Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Текущее покрытие {#current-coverage}

Kotlin SDK включает:

- Norito кодирование и декодирование
- каноническая обработка учетных записей и адресов активов
- формирование транзакции, подпись и офлайн-контейнеры данных
- Torii HTTP, WebSocket и SSE клиенты
- мультиподпись, подписка, SoraFS, SORA Nexus и модели Connect
- Android интеграции хранилища ключей и телеметрии устройства
- Android оффлайн QR, поблизости и NFC транспортировки

Смотрите [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md) для модуль-специфических APIs и точных команд сборки.
