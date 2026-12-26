---
translation_locale: ja
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Iroha 3 の起動 {#launch-iroha-3}

このページでは、使い捨ての 4 バリデーターの Iroha 3 ネットワークを手元のマシンで起動します。最後まで進めると、稼働中の台帳、資金を持つクライアントアカウント、このサイトの他のすべてのチュートリアルで使えるクライアント設定が用意できます。

[Iroha 3 のインストール](/ja/get-started/install-iroha.md)で用意したバイナリが `PATH` に必要です。コマンドは Iroha のチェックアウトのルートから実行してください。

ネットワークを実行する方法は 2 つあります。

| 方法 | 選ぶ場面 |
| --- | --- |
| [生成バンドル](#_1-generate-a-local-multi-peer-network) | 固定のポート、読みやすい設定、自分で制御できるスクリプトが必要な場合 |
| [管理ネットワーク](#managed-network) | 1 つのコマンドでネットワークを用意したく、ファイルの保存場所は問わない場合 |

パスとポートが予測できるため、他のページでは生成バンドルを使用します。

## 1. 複数ピアのローカルネットワークを生成する {#_1-generate-a-local-multi-peer-network}

4 つのバリデーター用の設定とジェネシスを生成します。

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

ピア数は 4、7、10、または 31 以下のその他の `3f + 1` の値でなければなりません。出力ディレクトリは、新規または空である必要があります。内容は次のとおりです。

| パス | 内容 |
| --- | --- |
| `client.toml` | 資金を持つクライアントアカウント。手数料を XOR（`xor#universal`）で支払い、アカウントの登録とコントラクトのデプロイができる |
| `peer0.toml` から `peer3.toml` | バリデーターの設定 |
| `nodes/peerN/secrets/`、`nodes/peerN/state/` | 各バリデーターの秘密鍵と、保存された台帳 |
| `genesis.json`、`genesis.signed.nrt` | ジェネシスマニフェストと署名済みジェネシスブロック |
| `genesis.expected_hash` | クライアントとピアが一致させる必要のあるネットワーク ID |
| `runtime/operator-signer.key` | 運用者専用の診断に使う鍵 |
| `start.sh`、`stop.sh` | バリデーターを起動、停止するスクリプト |

::: warning
このディレクトリには秘密鍵が含まれます。バージョン管理の対象から外し、これらの鍵を別のネットワークで再利用しないでください。
:::

ネイティブ環境で簡単な動作確認を行うには、生成したピアを直接起動します：

```bash
bash ./localnet/start.sh
```

スクリプトは、Kagami と一緒にビルドされた `iroha3d` を使用します。別のバイナリを使うには、`IROHAD_BIN` を設定します。各バリデーターは、ログを `./localnet/peerN.log` に書き込みます。

既定で生成される構成は、次のものを公開します：

- ピアの P2P ポート `1337` から `1340`
- Torii の HTTP ポート `8080` から `8083`
- すぐに使えるクライアント設定 `./localnet/client.toml`

## 2. ネットワークが稼働していることを確認する {#_2-verify-that-the-network-is-up}

最初のピアのステータスエンドポイントを確認します：

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` は台帳の高さ、`peers` は接続中のピアの数、`queue_size` は待機中のトランザクションの数です。バリデーターは空のブロックを作成しないため、アイドル状態のネットワークで高さが変わらないのは正常です。

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

トランザクションを送信する前に、応答が `Ready` になるまで待ちます。 [トラブルシューティング →](/ja/help/overview.md)

台帳の高さだけを読み取るには、次のコマンドを使用します。

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

付属のクライアント設定を CLI に指定すれば、すぐに使用できます：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

新しいネットワークには、`universal.universal` ドメインがすでに含まれています。トランザクションを送信して、バリデーターが新しいブロックに合意することを確認します。

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

このコマンドは、トランザクションが適用されるまで待ってから、そのレシートを表示します。

::: tip
CLI のチュートリアル中はネットワークを稼働させたままにし、終了後に停止してください。

[CLI で Iroha 3 を操作する](/ja/get-started/operate-iroha-via-cli.md)
:::

## Iroha を起動する他の方法 {#other-options}

### 管理ネットワーク {#managed-network}

`kagami localnet up` は、鍵とジェネシスを作成し、4 つのバリデーターを起動し、4 つすべてがテストトランザクションをコミットした時点で終了します。

```bash
kagami localnet up
kagami localnet status
```

出力には、ネットワークの `account` と `client config` が含まれます。このパスを `iroha` クライアントに渡します。

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` を使うと、同じパスを後でもう一度表示できます。ファイルはプロジェクト外の非公開ディレクトリに置かれ、Git リポジトリまたは Musubi ワークスペースごとに 1 つのストアが使われます。`down` はバリデーターを停止しますが台帳は残すため、次の `up` は停止したところから続行します。`kagami localnet reset local` はその台帳を廃止し、`kagami localnet logs --peer 0 --follow` はバリデーターのログを表示します。

ローカルストレージとパッケージレジストリも必要なネットワークを作成するときは、`--with-storage` を追加します。例：`kagami localnet up registry --with-storage`。

### Docker Compose {#docker-compose}

Compose v2 を備えた Linux では、ヘルパースクリプトが公開済みのイメージを使って、別の 4 バリデーターのプロジェクトを準備します。

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

クライアント設定は `$HOME/iroha-compose/localnet/client.toml` で、ポートは上記と同じです。ネイティブのネットワークが稼働している場合は、先に停止してください。

すでに生成したバンドル用の Compose ファイルを書き出すには、同じ Iroha リビジョンのイメージを指定して `kagami docker` を使用します。

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

コンテナは `localnet/nodes/` をマウントするため、コンテナのユーザーがこれらのファイルを所有している必要があります。ヘルパースクリプトはこの設定を自動で行います。手動のコマンドを使う場合は、自分で設定する必要があります。

### Nexus プロファイル {#_3-nexus-profile}

`kagami localnet` で作成したローカルネットワークは、単純な開発者用ネットワークです。レーンやプルーフオブステークのバリデーターなど、SORA Nexus の動作をテストするには、代わりに Nexus バンドルを生成します。

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

上記のバンドルと同じファイル名を使用するため、クライアント設定は `./nexus/client.toml` です。既定のポートも同じです。先に他のネットワークを停止するか、`--base-api-port` と `--base-p2p-port` で別のポートを選んでください。

ソースツリーの `defaults/nexus/config.toml` は、運用者向けの例です。利用者が用意する必要のある鍵ファイルとジェネシスハッシュを指定しているため、そのままでは起動しません。既存の Nexus ネットワーク用にピアを準備するには、`kagami wizard` を使用します。[SORA Nexus データスペースへの接続](/ja/get-started/sora-nexus-dataspaces.md)を参照してください。

## ローカルネットワークを停止する {#_4-stop-the-local-network}

ネイティブで動作する、生成済みのローカルネットワークの場合：

```bash
bash ./localnet/stop.sh
```

Compose プロジェクトの場合：

```bash
cd "$HOME/iroha-compose"
docker compose down
```

どちらの方法でも台帳は保持されます。以前と同じコマンドで、ネットワークをもう一度起動できます。空の台帳から始めるには、ディレクトリを削除して新しく生成します。

**管理ネットワーク**

```bash
kagami localnet down
```
