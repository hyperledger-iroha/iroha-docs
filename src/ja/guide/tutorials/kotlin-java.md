---
translation_locale: ja
translation_source: /guide/tutorials/kotlin-java.md
translation_source_hash: a40a99c83244d170bd1c7d49abc08210a6dfd4939b457575c0382104bf126f89
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Kotlin、Android、Java {#kotlin-android-and-java}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

Kotlin SDK は、JVM と Android のアプリケーション向けの既定のクライアントスタックです。Iroha リポジトリの `kotlin/` にあり、移植可能なコードが Android の依存関係を取り込まないように、プラットフォームごとに分割されています。

サーバーまたは Android アプリから、台帳の状態の読み取り、トランザクションの構築と署名、ファイナリティの待機、イベントのストリーミングに使用できます。

## モジュール {#modules}

| アーティファクト | 種類 | 用途 |
| --- | --- | --- |
| `org.hyperledger.iroha.sdk:core-jvm` | JAR | 純粋な Kotlin/JVM による Norito、データモデル、暗号、トランザクション、Torii、プロトコルのコード |
| `org.hyperledger.iroha.sdk:client-android` | AAR | Android のキーストア、デバイスのテレメトリ、JNI を利用するクライアント統合 |
| `org.hyperledger.iroha.sdk:kagemusha-wallet-android` | AAR | Kagemusha オフラインウォレット用の Android 鍵ストレージとバックアップルール |

アーティファクトは、まだ Maven Central に公開されていません。固定された Iroha ソースリビジョンから、ローカルでビルドして公開してください。ビルドには JDK 21 が必要です。JVM アプリケーションの場合は、ポータブルモジュールだけを公開します：

```bash
cd kotlin
./gradlew :core-jvm:publishToMavenLocal
```

Android モジュールには、Android SDK と、[ビルドとテスト](#build-and-test)で作成するネイティブライブラリも必要です。準備ができたら、すべてのモジュールを公開します：

```bash
./gradlew publishToMavenLocal
```

次に、アプリケーションに必要なアーティファクトだけを選択します：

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

`core-jvm` には Android の依存関係は含まれていません。Android のクライアントコードとキーストアコードは `client-android` に置き、`kagemusha-wallet-android` は Kagemusha ウォレットを保持するアプリでのみ使用してください。

`client-android` には Android API レベル 24 以降が必要です。`kagemusha-wallet-android` には API レベル 26 以降が必要です。

### ネイティブライブラリ {#native-library}

公開鍵からのアカウント ID の作成、ML-DSA 署名、秘匿証明では、ネイティブの `connect_norito_bridge` ライブラリを呼び出します。Android アーティファクトには、このライブラリが含まれています。JVM では、リポジトリのルートで固定された Rust ツールチェーンを使ってビルドし、そのディレクトリを絶対パスで渡してください：

```bash
cargo build --locked --release -p connect_norito_bridge
export IROHA_NATIVE_LIBRARY_PATH="$PWD/target/release"
java -Djava.library.path="$IROHA_NATIVE_LIBRARY_PATH" -jar your-app.jar
```

ライブラリがない場合、これらの呼び出しは `ERR_NATIVE_BRIDGE_UNAVAILABLE` で失敗します。

## クイックスタート {#quickstart}

これらの例は、[ローカルネットワークを準備する](/ja/guide/tutorials/index.md#prepare-a-local-network)で設定した環境変数を読み取ります。Ed25519 の鍵を標準の Java API で読み込むため、Java 15 以降が必要です。

### 接続する {#connect}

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

`chainDiscriminant` はネットワークのアドレスプレフィックスで、既定では 753、Taira では 369 です。`HttpClientTransport` は `AutoCloseable` を実装しています。アプリケーションの停止時に閉じてください。

Android では、代わりに `IrohaKeyManager` で鍵を作成して保持します。`signerForAlias` は、Android Keystore 内の鍵に対する `Signer` を返します。

### 読み取り {#read}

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

`page` は 1 ページを読み取ります。`iterate` はカーソルをたどり、`close()` は処理中のリクエストをキャンセルします。数量は正確な `BigDecimal` 値です。`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`accountTransactions(id)`、およびその他のコレクションも同じように動作します。

### 送信と確認 {#submit-and-confirm}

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

`submitTransaction` は、Torii がトランザクションを受け付けた時点で完了します。`waitForTransactionStatus` は、トランザクションが `Applied` になった時点で完了します。

手数料の上限は、署名済みトランザクションの一部です。この例では、上限を手動で設定しています。代わりに正確な手数料に署名するには、JSON 形式のペイロードを渡して `HttpClientTransport.quoteFees` を呼び出し、返された `intent` を署名前にペイロードへ設定してください。SDK が `TransactionPayload` をその JSON 形式に変換することはありません。

`SetKeyValueInstruction` などの公開命令クラスは命令を記述するものですが、トランザクションにはワイヤ形式でエンコードされた命令が必要です。送信する命令に対応する `TransferWirePayloadEncoder` などのエンコーダーを使用してください。

### イベントをストリーミングする {#stream-events}

::: warning
停止するには `stream.close()` を呼び出します。ストリームはライブ配信のみで、過去のイベントはリプレイされません。送信する前にストリームを開き、再接続後はトランザクションのステータスを読み取ってください。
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

### エラーを処理する {#handle-errors}

失敗したフューチャーは `CompletionException` をスローします。何が起きたかは `cause` で確認できます：

| 例外 | 意味 |
| --- | --- |
| `ToriiApiException` | Torii がリクエストを拒否しました。`status`、`code`、`message`、`rejectCode` を確認してください。 |
| `ListQueryException` | クエリが無効です。SDK は送信していません。 |
| `TransactionStatusException` | トランザクションが `Rejected` または `Expired` で終了しました。 |
| `AmbiguousTransactionSubmissionException`, `TransactionTimeoutException` | 結果は不明です。`hashHex` を確認し、新しいトランザクションを送信しないでください。 |

## Kotlin と Java の互換性 {#kotlin-and-java-compatibility}

公開 API は Kotlin を優先して設計されており、JVM の呼び出し元が必要とする箇所では Java との相互運用性を提供します。Java アプリケーションでも同じアーティファクトを使用します。たとえば、`Filter.field("asset").eq(id)` や `ListQuery.builder().filter(filter).limit(10).build()` のように記述します。新しい Android 統合は、上記の Kotlin アーティファクトから始めてください。

ビルドのツールチェーン自体は JDK 21 を使用しますが、すべての Kotlin モジュールは、`-Xjdk-release=8` によってコンパイル時に JDK 8 API との互換性を強制します。SDK のコードでは、JDK 9 以降の API を使用しないでください。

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

ブロック全体を受信するには、認証済みのコネクタと `CanReadAllLedgerData` 権限を用意し、`setWebSocketConnector` を使います。開始高を正の値に設定し、非圧縮の正規 Norito 形式で `BlockSubscriptionRequest` を渡します。各バイナリメッセージは、1 つの完全な `BlockMessage` です。独自のコーデックでデコードします。処理後にセッションを閉じます。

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

## ビルドとテスト {#build-and-test}

Kotlin SDK の README に記載されているとおり、同一ソースからビルドした `connect_norito_bridge` ライブラリを `IROHA_NATIVE_LIBRARY_PATH` に、`kotlin-fixture-gen` を `IROHA_KOTLIN_FIXTURE_GEN_BIN` に指定して JVM テストを実行します。これらがないと、ネイティブに依存するテストは失敗します：

```bash
cd kotlin
./gradlew :core-jvm:test --console=plain
```

Android のビルドでは、`arm64-v8a`、`armeabi-v7a`、`x86_64` 向けにネイティブライブラリをコンパイルします。Rust ターゲット、`cargo-ndk`、Android NDK 30.0.16248370 をインストールしてから、次の変数を設定してください：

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

最後の 2 つの値は、アプリが受け入れる Kagemusha ウォレットファイルの署名元を指定します。1 つは署名主体の名前、もう 1 つはその Ed25519 公開鍵を表す 64 桁の小文字の 16 進数です。ウォレットのないアプリも含め、すべての Android ネイティブビルドで両方が必要です。自分のアプリケーションでは、名前に `application-release-v1` を使用してください。

Android アーティファクトをビルドします：

```bash
./gradlew :client-android:assembleRelease \
  :kagemusha-wallet-android:assembleRelease --quiet
```

## 現在の対応範囲 {#current-coverage}

Kotlin SDK には、次の機能が含まれています：

- Norito のエンコードとデコード
- 正規のアカウントアドレスと資産アドレスの処理
- トランザクションの構築、署名、オフラインエンベロープ
- Torii の HTTP、WebSocket、SSE クライアント
- マルチシグネチャ、サブスクリプション、SoraFS、SORA Nexus、およびConnectモデル
- Android のキーストアとデバイスのテレメトリの統合
- オフラインの QR、Nearby、NFC トランスポート。Nearby と NFC には Android アダプターを含む
- Kagemusha ウォレットのメッセージと登録記録
- Kaigi 通話の命令。[Kaigi の認可](/ja/guide/tutorials/kaigi.md)を参照してください。

モジュールごとの API と正確なビルドコマンドについては、[Kotlin SDK README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/kotlin/README.md) を参照してください。
