---
translation_locale: ru
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin, Android и Java {#kotlin-android-and-java}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK — стандартный клиентский стек для приложений JVM и Android. Он находится в каталоге `kotlin/` репозитория Iroha и разделён по платформам, чтобы переносимый код не получал зависимостей от Android.

Используйте его, чтобы читать состояние реестра, собирать и подписывать транзакции, ждать окончательности и получать события потоком на сервере или в приложении Android.

## Модули {#modules}

| Артефакт | Тип | Назначение |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | Код на чистом Kotlin/JVM: Norito, модель данных, криптография, транзакции, Torii и протоколы |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Хранилище ключей Android, телеметрия устройства и клиентские интеграции на основе JNI |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Хранилище ключей Android и правила резервного копирования для офлайн-кошелька Kagemusha |

Артефакты ещё не опубликованы в Maven Central. Соберите и опубликуйте их локально из закреплённой ревизии исходного кода Iroha. Для сборки нужен JDK 21. Для приложения JVM опубликуйте только переносимый модуль:

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Модулям Android также нужны Android SDK и нативные библиотеки из раздела [Сборка и тестирование](#build-and-test). Когда они готовы, опубликуйте все модули:

```bash
./gradlew publishToMavenLocal
```

Затем выберите только тот артефакт, который нужен вашему приложению:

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

В `core-jvm` нет зависимостей от Android. Держите код клиента и хранилища ключей Android в `client-android`, а `kagemusha-wallet-android` используйте только в приложении, в котором есть кошелёк Kagemusha.

Для `client-android` нужен Android API уровня 24 или выше. Для `kagemusha-wallet-android` нужен API уровня 26 или выше.

### Нативная библиотека {#native-library}

Создание ID аккаунта из открытого ключа, подписание ML-DSA и конфиденциальные доказательства вызывают нативную библиотеку `connect_norito_bridge`. Артефакт Android уже содержит её. Для JVM соберите её закреплённым набором инструментов Rust из корня репозитория и передайте абсолютный путь к её каталогу:

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

Без библиотеки эти вызовы завершаются ошибкой `ERR_NATIVE_BRIDGE_UNAVAILABLE`.

## Быстрый старт {#quickstart}

Примеры читают переменные окружения из раздела [Подготовка локальной сети](/ru/guide/tutorials/index.md#prepare-a-local-network). Они загружают ключ Ed25519 через стандартный Java API, для которого нужна Java 15 или новее.

### Подключение {#connect}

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

`chainDiscriminant` — это префикс адреса сети: 753 по умолчанию и 369 в Taira. `HttpClientTransport` реализует `AutoCloseable`; закройте его при остановке приложения.

В Android поручите создание и хранение ключа `IrohaKeyManager`. `signerForAlias` возвращает `Signer` для ключа в Android Keystore.

### Чтение {#read}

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

`page` читает одну страницу. `iterate` переходит по курсору, а `close()` отменяет выполняющийся запрос. Количества — точные значения `BigDecimal`. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(id)` и другие коллекции работают так же.

### Отправка и подтверждение {#submit-and-confirm}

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

`submitTransaction` завершается, когда Torii принимает транзакцию. `waitForTransactionStatus` завершается, когда она получает статус `Applied`.

Лимит комиссии входит в подписанную транзакцию. В этом примере максимум задан вручную. Чтобы вместо этого подписать точную комиссию, вызовите `HttpClientTransport.quoteFees`, передав полезную нагрузку в форме JSON, и поместите полученный `intent` в полезную нагрузку до подписания. SDK не преобразует `TransactionPayload` в эту форму JSON за вас.

Публичные классы инструкций, например `SetKeyValueInstruction`, описывают инструкцию, но транзакции нужны инструкции, закодированные в формате передачи. Используйте кодировщик для той инструкции, которую хотите отправить, например `TransferWirePayloadEncoder`.

### Потоковое получение событий {#stream-events}

::: warning
Чтобы остановить поток, вызовите `stream.close()`. Поток передаёт только текущие события и не воспроизводит прошлые. Откройте его до отправки, а после повторного подключения прочитайте статус транзакции.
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

### Обработка ошибок {#handle-errors}

Объект future, завершившийся с ошибкой, выбрасывает `CompletionException`. Что произошло, показывает его поле `cause`:

| Исключение | Значение |
| --- | --- |
| `ToriiApiException` | Torii отклонил запрос. Прочитайте `status`, `code`, `message` и `rejectCode`. |
| `ListQueryException` | Запрос недействителен. SDK его не отправил. |
| `TransactionStatusException` | Транзакция завершилась со статусом `Rejected` или `Expired`. |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | Результат неизвестен. Проверьте `hashHex`; не отправляйте новую транзакцию. |

## Совместимость Kotlin и Java {#kotlin-and-java-compatibility}

Публичный API ориентирован прежде всего на Kotlin и обеспечивает совместимость с Java там, где она нужна вызывающему коду JVM. Приложения Java используют те же артефакты: например, `Filter.field("asset").eq(id)` и `ListQuery.builder().filter(filter).limit(10).build()`. Новые интеграции для Android следует начинать с перечисленных выше артефактов Kotlin.

Все модули Kotlin обеспечивают совместимость с API JDK 8 во время компиляции с помощью `-Xjdk-release=8`, хотя сам набор инструментов сборки использует JDK 21. Не используйте в коде SDK API из JDK 9 и новее.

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

Для получения полных блоков используйте `setWebSocketConnector` с аутентифицированным коннектором и разрешением `CanReadAllLedgerData`. Передайте запрос `BlockSubscriptionRequest` в каноническом формате Norito без сжатия с положительной начальной высотой. Каждое двоичное сообщение — это один полный `BlockMessage`; декодируйте его своим кодеком. После работы закройте сеанс.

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

## Сборка и тестирование {#build-and-test}

Запустите тесты JVM с библиотекой `connect_norito_bridge`, собранной из того же исходного кода, в `IROHA_NATIVE_LIBRARY_PATH` и `kotlin-fixture-gen` в `IROHA_KOTLIN_FIXTURE_GEN_BIN`, как описано в README Kotlin SDK; без них тесты, зависящие от нативного кода, завершаются с ошибкой:

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Сборка для Android компилирует нативную библиотеку для `arm64-v8a`, `armeabi-v7a` и `x86_64`. Установите целевые платформы Rust, `cargo-ndk` и Android NDK 30.0.16248370, затем задайте эти переменные:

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

Последние два значения определяют, кто подписывает файлы кошелька Kagemusha, которые принимает приложение: это имя подписывающей стороны и её открытый ключ Ed25519 в виде 64 шестнадцатеричных цифр в нижнем регистре. Оба значения обязательны для любой нативной сборки Android, даже если в приложении нет кошелька. Для собственного приложения используйте имя `application-release-v1`.

Соберите артефакты Android:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## Текущие возможности {#current-coverage}

Kotlin SDK включает:

- кодирование и декодирование Norito
- обработку канонических адресов аккаунтов и активов
- сборку и подписание транзакций и офлайн-конверты
- клиенты Torii для HTTP, WebSocket и SSE
- мультиподпись, подписка, SoraFS, SORA Nexus и модели Connect
- интеграции с хранилищем ключей Android и телеметрией устройства
- офлайн-передача по QR, Nearby и NFC, с адаптерами Android для Nearby и NFC
- сообщения и записи о подключении кошелька Kagemusha
- инструкции звонков Kaigi; см. [Авторизация Kaigi](/ru/guide/tutorials/kaigi.md)

API отдельных модулей и точные команды сборки см. в [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md).
