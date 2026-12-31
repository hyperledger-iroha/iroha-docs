---
translation_locale: ja
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# SDK チュートリアル {#sdk-tutorials}

これらのページでは、メインのワークスペースで提供される Iroha 3 クライアントの入口をまとめています。正規のパッケージ名、インストール方法、最小限の出発点を含みます。

## 推奨する順序 {#recommended-order}

1. [Iroha 3 のインストール](/ja/get-started/install-iroha.md)
2. [Iroha 3 の起動](/ja/get-started/launch-iroha.md)
3. SDK を選択します：
   - [Rust](/ja/guide/tutorials/rust.md)
   - [Python](/ja/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ja/guide/tutorials/javascript.md)
   - [Kotlin、Android、Java](/ja/guide/tutorials/kotlin-java.md)
   - [Swift と iOS](/ja/guide/tutorials/swift.md)
   - [C# と .NET](/ja/guide/tutorials/csharp.md)
4. 完成したクライアントアプリケーションを参考にする場合は、[サンプルアプリ](/ja/guide/tutorials/sample-apps.md)を確認します。
5. [Kaigi の認可](/ja/guide/tutorials/kaigi.md)を使って、証明に結び付けられた会議のライフサイクル操作を、認証済みの台帳の状態と統合します。
6. コントラクトを書くには [Kotodama 言語ツアー](/ja/guide/tutorials/kotodama.md)から始め、その後、オンチェーンレジストリの依存関係を固定した再利用可能な Kotodama ソースライブラリには [Musubi パッケージ](/ja/guide/tutorials/musubi.md)を使用します。

## SDK を選択する {#choose-an-sdk}

各 SDK は、接続先のノードと同じソースリビジョンからビルドしてください。

| SDK | パッケージ | 必要な環境 | 署名に使える鍵アルゴリズム |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` のビルドで有効なものすべて |
| Python | `iroha-python` | Python 3.10 以降 | 見積もり済みトランザクションには Ed25519、その他のアルゴリズムは暗号ヘルパー経由 |
| JavaScript | `@iroha/iroha-js` | Node.js 24、ESM | ML-DSA-65（既定）、Ed25519 など |
| Kotlin と Java | `core-jvm`, `client-android` | Java 8 API レベル、または Android API 24 | ML-DSA-65、Ed25519 など |
| Swift | `IrohaSwift` | iOS 15 または macOS 12、Swift ツール 5.9 | ML-DSA-65（既定）、Ed25519 など |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 のみ |

Rust クレートを除くすべての SDK は、アカウント、エンコード、署名の処理の一部またはすべてに、Iroha のソースからビルドしたネイティブライブラリを使用します。ライブラリが必要な機能は、各ページに記載しています。

## 共通のサンプル {#the-shared-example}

どの SDK のページでも、同じ小さなプログラムを使います：

1. 1 つの Torii エンドポイントに接続します。
2. ノードのステータスとアカウントの残高を読み取ります。
3. 資産を 1 単位移転します。
4. トランザクションが `Applied` になるまで待ちます。
5. 新しい受取人の残高が `1 XOR` になったことを確認します。

トランザクションは対象のネットワークを指定するため、クライアントにはエンドポイントのほかに、ネットワーク ID、秘密鍵、その鍵が制御するアカウントという 3 つの値が必要です。ネットワーク ID は、ネットワークのジェネシスブロックのハッシュです。クライアント設定の `chain` の UUID ではありません。

### 送金を実行する {#run-the-transfer}

先に SDK をビルドします。JavaScript では、ネイティブビルド時に変更前のソースの状態を記録できるよう、チェックアウト直後のクリーンな作業ツリーを使います。CLI を使う場合、SDK は不要です。

[生成したネットワーク](/ja/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)を起動します。アーカイブを Iroha リポジトリのルートに保存します。

[ソースコード付きのプロジェクトをダウンロード](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Python 3.11 以降でいずれかのタブのコマンドを実行します。実行するたびに新しい受取人に `1 XOR` を送金します。

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

最後の 2 行を確認します。残高を別途確認するには、`<RECIPIENT>` を出力されたアドレスに置き換えます。

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### ローカルネットワークを準備する {#prepare-a-local-network}

以下の設定は個々のコード片を実行する場合にのみ必要です。

[ローカルネットワークを生成して起動](/ja/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)してから、受取人の鍵を作成し、サンプルが読み取る値をエクスポートします。生成されたクライアントには、Ed25519 の鍵と、資金の入った XOR 残高があります：

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

設定内の `802620` は Ed25519 の秘密鍵を示し、`ed0120` は Ed25519 の公開鍵を示します。各プレフィックスに続く 64 桁の 16 進数が、SDK が受け付ける生の鍵です。資産は XOR で、このネットワークではネットワーク手数料の支払いにも使われます。既定のアカウントポリシーでは、移転によって受取人のアカウントが作成されます。

::: warning
環境変数には使い捨ての鍵だけを使用してください。本番のアプリケーションでは、鍵をキーストアまたはシークレットマネージャーから読み込みます。
:::

### 「完了」の意味 {#what-done-means}

HTTP リクエストが受け付けられても、トランザクションが完了したわけではありません。すべての SDK は、ノードのグローバル状態でトランザクションがブロック内で `Applied` になったことが示された後にのみ、成功を報告します。`Rejected` と `Expired` は確定した失敗です。

送信後に接続が切れた場合、結果は不明です。トランザクションハッシュを保管し、そのステータスを問い合わせてください。2 つ目のトランザクションを構築して送信しないでください。両方が適用される可能性があります。

## サンプル {#samples}

上流のワークスペースには、JavaScript のレシピ、Swift/iOS と Android のサンプルプロジェクト、C# のコンソールサンプルが含まれています。

- [サンプルアプリの概要](/ja/guide/tutorials/sample-apps.md)
- [JavaScript アプリでの Kaigi の認可](/ja/guide/tutorials/kaigi.md)
- [Kotodama における決定性とランダム性](/ja/guide/tutorials/randomness.md)

## 信頼できる情報源 {#source-of-truth}

ここにあるすべての SDK ページは、現在の上流のワークスペースに基づいています：

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android`（Kotlin を優先して設計された Android 向けインターフェースの Java 版）
- `IrohaSwift`
- `csharp`
- `crates/musubi`

判断に迷う場合は、これらのディレクトリにある README とパッケージのメタデータを優先してください。ビルドするソースリビジョンの内容が記載されています。
