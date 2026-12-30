---
translation_locale: zh-hans
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin,Android 和Java {#kotlin-android-and-java}

Kotlin SDK 是 JVM 和 Android 应用程序的默认客户端堆.它在 Iroha 存储库中存在于 `kotlin/` 下,并按平台分开,因此便携代码不会获得 Android 依赖性.

## 模块 {#modules}

|艺术品|类型|使用|
| --- | --- | --- |
|`org.hyperledger.iroha.sdk:core-jvm`|JAR|纯 Kotlin/JVM Norito,数据模型,加密货币,交易, Torii 和协议代码 |
|`org.hyperledger.iroha.sdk:client-android`|AAR|Android 关键存储,设备远程测量和 JNI 支持的客户端集成|
|`org.hyperledger.iroha.sdk:kagemusha-wallet-android`|AAR|Android 基于`client-android`的离线钱包运输和集成|

这些构件还没有在Maven Central上发布. 从注入的 Iroha 来源修改中构建并本地发布:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

然后只选择应用程序所需的构件：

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

`core-jvm`不包含 Android 的依赖性.在 `client-android`中保存 Android 客户端和密钥存储代码,并且仅使用`kagemusha-wallet-android`用于 Android 的离线钱包和 JNI 流.

## Kotlin 和Java兼容性 {#kotlin-and-java-compatibility}

公共 API 以 Kotlin 为优先，是面向 Java 调用方的规范实现；`core-jvm` 中的 Java 源代码使用方测试会直接对其进行测试。`java/` 目录树中保存的是重复实现，这些实现正逐步并入 Kotlin 模块并被淘汰。新的 Android 集成应从上述 Kotlin 构件开始。

所有的 Kotlin 模块执行 JDK 8 API 编译时与 `-Xjdk-release=8`, 尽管构建工具链本身使用 JDK 21. 不要使用 JDK 9+ APIs 在 SDK 这个代码.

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

如需接收完整区块，请通过 `setWebSocketConnector` 配置已通过身份验证的连接器，并确保账户具有 `CanReadAllLedgerData` 权限。提供采用规范 Norito 编码且未经压缩的 `BlockSubscriptionRequest`，起始高度必须为正数。逐一复制分片，直到 `last` 为真，再用自己的编解码器解码 `BlockMessage`。使用完毕后关闭会话。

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

## 建立和测试 {#build-and-test}

按照 Kotlin SDK README 中的说明，在 `IROHA_NATIVE_LIBRARY_PATH` 中指定同源构建的 `connect_norito_bridge` 库，在 `IROHA_KOTLIN_FIXTURE_GEN_BIN` 中指定 `kotlin-fixture-gen`，然后运行 JVM 测试；如果缺少它们，依赖原生库的测试会失败：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

建造 Android 的构件:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## 目前覆盖范围 {#current-coverage}

在 Kotlin SDK 中包括:

- Norito 编码和解码
- 规范账户和资产地址处理
- 交易构建,签署和离线封装
- Torii HTTP,WebSocket 和 SSE 的客户
- 多签名,订阅, SoraFS, SORA Nexus 和连接型号
- Android 键存储和设备远程测量集成
- Android 离线运输 QR,附近运输和 NFC

查看[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)对模块特定的 APIs 和精确的构建命令.
