---
translation_locale: ja
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: 2dc2ddf1b81937c3966a1cb97762640c60fa320d4fbfaed30682ebc485f89205
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# Kotlin、Android、そしてJava {#kotlin-android-and-java}

Kotlin SDK は、JVM および Android アプリケーションのデフォルトのクライアントスタックです。これは Iroha リポジトリの`kotlin/`の下にあり、プラットフォームごとに分割されているため、ポータブルコードは Android 依存関係を取得しません。

## モジュール {#modules}

|人工遺物|タイプ|使用する|
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR |ピュア Kotlin/JVM Norito、データモデル、暗号、トランザクション、Torii、およびプロトコルコード|
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android キーストア、デバイステレメトリ、および JNI 支持のクライアント統合|
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Android オフラインウォレットの輸送および統合は `client-android` 上に構築されています|

これらのアーティファクトはまだ Maven Central に公開されていません。固定された Iroha ソースリビジョンからローカルでビルドして公開してください:

```bash
cd kotlin
./gradlew publishToMavenLocal
```

次に、アプリケーションに必要なアーティファクトだけを選択します:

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

`core-jvm` は Android の依存関係を含みません。Android クライアントとキーストアのコードは `client-android` に保持し、`kagemusha-wallet-android` を Android 専用のオフラインウォレットおよび JNI フローに使用してください。

## Kotlin と Java の互換性 {#kotlin-and-java-compatibility}

公開 API は Kotlin を第一とし、Java の呼び出し元に対する正規の実装です。`core-jvm` 内の Java ソースのコンシューマーテストがこれを直接検証します。`java/` ツリーには、Kotlin モジュールへの統合によって廃止が進められている重複実装が含まれています。新しい Android の統合は、上記の Kotlin アーティファクトから始めるべきです。

すべての Kotlin モジュールは、ビルドツールチェーン自体が JDK 21 を使用しているにもかかわらず、コンパイル時に `-Xjdk-release=8` との JDK 8 API 互換性を強制します。SDK コードでは JDK 9+ APIs を使用しないでください。

## Java での送金とブロックのストリーミング {#transfers-and-block-streams-in-java}

Java から `core-jvm` を直接利用できます。`Ledger.transfer` は `1.25` 単位の資産の送金を準備します。送金元の資産 ID と受取人の `I105` アドレスを渡します。結果をトランザクションに組み込んでから、署名して送信します。

`Ledger.watch` は `Applied` イベントをリアルタイムで JSON 形式で届けます。`StreamingTransportExecutor` を備えたクライアントを使用し、処理後にストリームを閉じます。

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

ブロック全体を受信するには、認証済みのコネクタと `CanReadAllLedgerData` 権限を用意し、`setWebSocketConnector` を使います。開始高を正の値に設定し、非圧縮の正規 Norito 形式で `BlockSubscriptionRequest` を渡します。`last` が真になるまで断片をコピーし、独自のコーデックで `BlockMessage` をデコードします。処理後にセッションを閉じます。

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

Android（API 26 以上）では `android.permission.INTERNET` を宣言して、3 つの抽象メソッドを実装します。世代カウンターにより、前のセッションのコールバックによる画面の更新を防ぎます。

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

## 構築とテスト {#build-and-test}

Kotlin SDK の README に記載されているとおり、同一ソースからビルドした `connect_norito_bridge` ライブラリを `IROHA_NATIVE_LIBRARY_PATH` に、`kotlin-fixture-gen` を `IROHA_KOTLIN_FIXTURE_GEN_BIN` に指定して JVM テストを実行します。これらがないと、ネイティブに依存するテストは失敗します：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android アーティファクトを構築する:

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## 現在のカバレッジ {#current-coverage}

Kotlin SDK には以下が含まれます：

- Norito エンコードとデコード
- 標準的なアカウントおよび資産アドレスの処理
- トランザクションの作成、署名、オフラインデータコンテナ
- Torii、HTTP、WebSocket、および SSE のクライアント
- マルチシグネチャ、サブスクリプション、SoraFS、SORA Nexus、およびConnectモデル
- Android キーストアおよびデバイステレメトリ統合
- Android オフライン QR、近く、および NFC 輸送

モジュール固有の APIs や正確なビルドコマンドについては、[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/kotlin/README.md)を参照してください。
