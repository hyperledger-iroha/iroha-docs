---
translation_locale: zh-hans
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin、Android 与 Java {#kotlin-android-and-java}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK 是 JVM 应用程序和 Android 应用程序的默认客户端技术栈。它位于 Iroha 仓库的 `kotlin/` 目录下，并按平台拆分，因此可移植代码不会引入 Android 依赖项。

使用它从服务器或 Android 应用读取账本状态、构建并签名交易、等待最终性，以及流式接收事件。

## 模块 {#modules}

| 构件 | 类型 | 用途 |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | 纯 Kotlin/JVM 的 Norito、数据模型、密码学、交易、Torii 和协议代码 |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android 密钥库、设备遥测和由 JNI 支持的客户端集成 |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha 离线钱包的 Android 密钥存储和备份规则 |

这些构件尚未发布到 Maven Central。从固定的 Iroha 源代码修订版本在本地构建并发布它们。构建需要 JDK 21。对于 JVM 应用程序，只发布可移植模块：

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android 模块还需要 Android SDK 以及[构建与测试](#build-and-test)中的原生库。准备好这些内容后，发布所有模块：

```bash
./gradlew publishToMavenLocal
```

然后只选择应用程序需要的构件：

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

`core-jvm` 不包含 Android 依赖项。将 Android 客户端代码和密钥库代码保留在 `client-android` 中，并且只在持有 Kagemusha 钱包的应用中使用 `kagemusha-wallet-android`。

`client-android` 需要 Android API 级别 24 或更高版本。`kagemusha-wallet-android` 需要 API 级别 26 或更高版本。

### 原生库 {#native-library}

从公钥创建账户 ID、ML-DSA 签名和机密证明都会调用原生的 `connect_norito_bridge` 库。Android 构件中已包含该库。在 JVM 上，从仓库根目录使用固定版本的 Rust 工具链构建该库，并以绝对路径传入其所在目录：

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

如果没有该库，这些调用会失败，并返回 `ERR_NATIVE_BRIDGE_UNAVAILABLE`。

## 快速入门 {#quickstart}

示例会读取[准备本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)中的环境变量。它们使用标准 Java API 加载 Ed25519 密钥，这需要 Java 15 或更高版本。

### 连接 {#connect}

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

`chainDiscriminant` 是网络的地址前缀：默认为 753，在 Taira 上为 369。`HttpClientTransport` 实现了 `AutoCloseable`；应用程序停止时将其关闭。

在 Android 上，应改由 `IrohaKeyManager` 创建并保存密钥。`signerForAlias` 为 Android Keystore 中的密钥返回一个 `Signer`。

### 读取 {#read}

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

`page` 读取一页。`iterate` 跟随游标，`close()` 取消正在进行的请求。数量是精确的 `BigDecimal` 值。`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`accountTransactions(id)` 和其他集合的用法相同。

### 提交并确认 {#submit-and-confirm}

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

`submitTransaction` 在 Torii 接受交易时完成。`waitForTransactionStatus` 在交易变为 `Applied` 时完成。

费用限额是已签名交易的一部分。本示例手动设置最大值。如果要改为对确切费用签名，使用 JSON 形式的载荷调用 `HttpClientTransport.quoteFees`，并在签名之前将返回的 `intent` 填入载荷。SDK 不会为你将 `TransactionPayload` 转换为这种 JSON 形式。

`SetKeyValueInstruction` 等公开指令类用于描述指令，但交易需要采用传输格式编码的指令。对于要发送的指令，使用 `TransferWirePayloadEncoder` 等编码器。

### 流式接收事件 {#stream-events}

::: warning
调用 `stream.close()` 以停止。事件流只提供实时数据，不会重放过去的事件。在提交之前打开它，并在重新连接后读取交易状态。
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

### 处理错误 {#handle-errors}

失败的 future 会抛出 `CompletionException`。其 `cause` 说明发生了什么：

| 异常 | 含义 |
| --- | --- |
| `ToriiApiException` | Torii 拒绝了请求。读取 `status`、`code`、`message` 和 `rejectCode`。 |
| `ListQueryException` | 查询无效。SDK 没有发送该查询。 |
| `TransactionStatusException` | 交易以 `Rejected` 或 `Expired` 状态结束。 |
| `AmbiguousTransactionSubmissionException`、`TransactionTimeoutException` | 结果未知。检查 `hashHex`；不要发送新交易。 |

## Kotlin 与 Java 兼容性 {#kotlin-and-java-compatibility}

公开的 API 以 Kotlin 为主，并在 JVM 调用方需要时提供 Java 互操作。Java 应用程序使用相同的构件，例如 `Filter.field("asset").eq(id)` 和 `ListQuery.builder().filter(filter).limit(10).build()`。新的 Android 集成应从上述 Kotlin 构件开始。

所有 Kotlin 模块都通过 `-Xjdk-release=8` 在编译时强制要求与 JDK 8 API 兼容，尽管构建工具链本身使用 JDK 21。不要在 SDK 代码中使用 JDK 9 及更高版本的 API。

## 在 Java 中转账和接收区块流 {#transfers-and-block-streams-in-java}

在 Java 中直接使用 `core-jvm`。`Ledger.transfer` 会准备一笔数量为 `1.25` 的转账。传入来源资产 ID 和接收方的 `I105` 地址，将返回值放入交易，然后签名并提交。

`Ledger.watch` 以 JSON 格式实时传递 `Applied` 事件。请使用配有 `StreamingTransportExecutor` 的客户端，使用完毕后关闭事件流。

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

如需接收完整区块，请通过 `setWebSocketConnector` 配置已通过身份验证的连接器，并确保账户具有 `CanReadAllLedgerData` 权限。提供采用规范 Norito 编码且未经压缩的 `BlockSubscriptionRequest`，起始高度必须为正数。每条二进制消息都是一个完整的 `BlockMessage`；请用自己的编解码器解码。使用完毕后关闭会话。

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

在 Android（API 26 及以上版本）中，声明 `android.permission.INTERNET` 权限并实现三个抽象方法。代次计数器可防止上一次会话的回调更新当前屏幕。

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

## 构建与测试 {#build-and-test}

按照 Kotlin SDK README 中的说明，在 `IROHA_NATIVE_LIBRARY_PATH` 中指定同源构建的 `connect_norito_bridge` 库，在 `IROHA_KOTLIN_FIXTURE_GEN_BIN` 中指定 `kotlin-fixture-gen`，然后运行 JVM 测试；如果缺少它们，依赖原生库的测试会失败：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android 构建会为 `arm64-v8a`、`armeabi-v7a` 和 `x86_64` 编译原生库。安装 Rust 构建目标、`cargo-ndk` 和 Android NDK 30.0.16248370，然后设置以下变量：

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

最后两个值选择由谁对应用所接受的 Kagemusha 钱包文件签名：一个签发方名称，以及该签发方的 Ed25519 公钥（64 位小写十六进制数字）。每次 Android 原生构建都需要这两个值，即使应用没有钱包也是如此。对于你自己的应用程序，使用名称 `application-release-v1`。

构建 Android 构件：

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## 当前覆盖范围 {#current-coverage}

Kotlin SDK 包括：

- Norito 编码和解码
- 规范账户地址和资产地址的处理
- 交易构建、签名和离线封装
- Torii HTTP、WebSocket 和 SSE 客户端
- 多签名,订阅, SoraFS, SORA Nexus 和连接型号
- Android 密钥库集成和设备遥测集成
- 离线 QR、Nearby 和 NFC 传输，其中 Nearby 和 NFC 提供 Android 适配器
- Kagemusha 钱包消息和登记记录
- Kaigi 通话指令；参见 [Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)

各模块的 API 和确切的构建命令参见 [Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md)。
