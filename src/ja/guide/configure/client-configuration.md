---
translation_locale: ja
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# クライアント設定 {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

Iroha の CLI と SDK のクライアントは、TOML 設定を使います。リポジトリには、現在の既定の設定が `defaults/client.toml` として含まれています。生成されたローカルネットワークも、対応する `client.toml` を出力ディレクトリに書き込みます。

::: details クライアント設定のテンプレート

<<< @/snippets/client.template.toml

:::

## クライアント構成を構築する {#build-a-client-configuration}

ネットワークを選択し、開始テンプレートをダウンロードします。自分のマシンのプレースホルダーを置き換えます。チェーンとネットワークの識別子をオペレーターに確認してください。秘密キーは別のファイルに保存してください。

<ClientTemplate />

## 基本フィールド {#core-fields}

クライアント設定では、少なくとも、チェーン、ネットワーク、Torii エンドポイント、署名するアカウントを指定します：

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` は、送信するトランザクションが属するチェーンを選択します。
- `network_id_file` には、Kagami が署名済みジェネシスの隣に書き込む `genesis.expected_hash` ファイルを指定します。ファイル自体に値を書き込むには、`network_id = "hash:..."` を使います。この 2 つのうち、必ずどちらか一方だけを設定してください。ネットワーク ID はジェネシスブロックから得られるため、チェーン ID が同じ 2 つのネットワークを区別できます。
- `network_id` はジェネシスから導出されるネットワーク識別子であり、すべての署名付きリクエストがこの識別子に結び付けられます。`network_id` と `network_id_file` のどちらか一方だけを設定してください。ノードは `GET /v1/accounts/capabilities` でこの値を公開します。
- `torii_url` は、ピアの Torii HTTP API を指します。
- `[account].chain_discriminant` では、[I105 アカウントアドレス](/ja/reference/i105.md)のネットワークプレフィックスを選択します。公開 SORA ネットワークの場合は、代わりに `profile = "taira"` または `profile = "minamoto"` と記述できます。
- `[account].public_key` とその秘密鍵で、トランザクションに署名します。`private_key_file` と `private_key` のうち、必ずどちらか一方だけを設定してください。鍵ファイルは、所有者だけが読み取れる通常のファイルでなければなりません。

不明なキーは拒否されます。アカウント ID にはドメインがないため、`[account]` に `domain` フィールドはありません。

アカウントは、すでにオンチェーンに存在していなければなりません。既定のローカルネットワークでは、付属のジェネシスマニフェストがこれを処理します。

## ベーシック認証 {#basic-authentication}

任意の `[basic_auth]` セクションを使うと、クライアントのリクエストに HTTP `Authorization` ヘッダーが追加されます。Iroha のピアは、これらの認証情報を直接解釈しません。Torii が Nginx などのリバースプロキシの背後にある場合に使ってください。

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## トランザクションの設定 {#transaction-settings}

トランザクションの動作は、`[transaction]` セクションで設定します：

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` は、トランザクションの有効期間（ミリ秒）です。
- `status_timeout_ms` は、クライアントがトランザクションのステータスを待つ時間を制御します。
- `nonce = true` を指定すると、クライアントがナンスを含めるため、同じトランザクションを繰り返しても異なるハッシュが生成されます。

表示されている値は既定値です。`time_to_live_ms` は 1000 以上でなければならず、`status_timeout_ms` を `time_to_live_ms` より長くすることはできません。

設定には、トランザクション手数料を誰が支払うかは記載されません。CLI では、トランザクションを送信するコマンドごとに、`--fee-payer authority` などで支払者を選びます。

## 環境変数による上書き {#environment-overrides}

SDK と CLI は、次の変数を読み取ります。設定されている変数は、ファイルより優先されます：

| 変数 | フィールド |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect キューの設定 {#connect-queue-settings}

`iroha` CLI は、ローカルのキュー状態に関する、任意の `[connect]` セクションも読み取ります：

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI は、このディレクトリを使って、[Iroha Connect](/ja/cookbook/wallet-connect.md) のキュー診断を確認し、エクスポートします。既定は `~/.iroha/connect` です。このセクションは CLI 専用です。同じファイルを Rust SDK で読み込むプログラムは、先にこのセクションを取り除く必要があります。

## 設定を生成する {#generating-configurations}

使い捨てのローカルネットワークでは、Kagami を推奨します。互いに一致する Iroha 3 の設定、ジェネシス、スクリプト、README を書き出すためです：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`bash ./localnet/start.sh` でピアを起動してから、生成された `./localnet/client.toml` を CLI で使います：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

別々のマシンで構成するネットワークの場合は、`kagami network create` が運用者アカウント用の `client.toml` を書き込みます。[ネットワークのデプロイに使用する鍵](/ja/guide/configure/keys-for-network-deployment.md)を参照してください。
