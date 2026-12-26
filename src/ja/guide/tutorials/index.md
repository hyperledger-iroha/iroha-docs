---
translation_locale: ja
translation_source: /guide/tutorials/index.md
translation_source_hash: 7b03f761853e79b8608351173ca23e03e0ed18b7e0cba1fe38f951c711c9a341
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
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
6. 固定されたオンチェーンレジストリの依存関係を持つ、再利用可能な Kotodama ソースライブラリが必要な場合は、[Musubi パッケージ](/ja/guide/tutorials/musubi.md)を使用します。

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
5. トランザクションのイベントを監視します。

トランザクションは対象のネットワークを指定するため、クライアントにはエンドポイントのほかに、ネットワーク ID、秘密鍵、その鍵が制御するアカウントという 3 つの値が必要です。ネットワーク ID は、ネットワークのジェネシスブロックのハッシュです。クライアント設定の `chain` の UUID ではありません。

### ローカルネットワークを準備する {#prepare-a-local-network}

[ローカルネットワークを生成して起動](/ja/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)してから、受取人の鍵を作成し、サンプルが読み取る値をエクスポートします。生成されたクライアントには、Ed25519 の鍵と、資金の入った XOR 残高があります：

```bash
kagami keys --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert "$(cat ./recipient/public.key)" --format i105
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
