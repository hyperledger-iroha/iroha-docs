---
translation_locale: ja
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# ベアメタルで Iroha を実行する {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

Docker Compose を使わず、ホスト上でピアを直接実行する場合は、この手順を使用します。Kagami は、互いに整合するジェネシス、ピア設定、クライアント設定、起動・停止スクリプトを書き出します。

## 1. バイナリをビルドする {#_1-build-the-binaries}

上流の Iroha ワークスペースで、次を実行します：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

これにより、次のファイルが生成されます：

- `target/release/iroha3d`：ピアのデーモン用
- `target/release/iroha`：CLI 用
- `target/release/kagami`：鍵、ジェネシス、ローカルネットワーク、ネットワークの生成用

## 2. ローカルネットワークを生成する {#_2-generate-a-local-network}

4 ピアの Iroha 3 ローカルネットワークを生成します：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

出力ディレクトリは、新規または空である必要があります。生成後は、`genesis.json`、`genesis.signed.nrt`、ピアごとに 1 つの `peerN.toml` ファイル、`client.toml`、補助スクリプト、そのバンドル用の正確なコマンドを記載した `README.md` が含まれます。各ピアの鍵と状態は `nodes/peerN/` にあります。

ピア `0` は、Torii をポート 8080 で、P2P をポート 1337 で提供します。以降のピアは、順に次のポートを使用します。変更するには `--base-api-port` と `--base-p2p-port` を使います。

::: tip

`kagami localnet up` は、Kagami が管理する 4 バリデーターのネットワークを作成して起動します。台帳は次回の実行にも引き継がれます。運用には `kagami localnet status`、`logs`、`down` を使い、廃止するには `kagami localnet reset <NAME>` を使います。

:::

## 3. ピアを起動する {#_3-start-peers}

生成した使い捨てのローカルネットワークでは、生成されたスクリプトを使用します：

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

スクリプトが起動する `iroha3d` バイナリを選択するには、`IROHAD_BIN` を設定します。各ピアはログを `peerN.log` に書き込みます。

各ピアを systemd などのプロセスマネージャーに組み込む必要がある場合は、それぞれを `iroha3d --config <file>` で起動してください。設定ファイル、秘密鍵、ストレージディレクトリ、ポートは、ピアごとに分けてください。

## 4. ネットワークを運用する {#_4-operate-the-network}

生成されたクライアント設定を使用します：

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

生成したローカルネットワークを停止するには、次を実行します：

```bash
bash ./localnet/stop.sh
```

## 5. 別々のホストでピアを実行する {#_5-run-peers-on-separate-hosts}

ローカルネットワークではすべての鍵が 1 台のマシンに置かれるため、開発専用としてください。ホストを分ける場合は、各ホストで `kagami node init` を実行し、`kagami network create` を 1 回だけ実行します。秘密鍵がホストの外に出ることはありません。[最初のバリデーターを作成する](/ja/guide/configure/peer-management.md#create-the-first-validators)の手順に従ってください。

新しいネットワークの初回起動時には、追加のフラグが 1 つ必要です：

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

このフラグは systemd ユニットに含めないでください。2 回目以降の起動では、次のコマンドだけを使います：

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. 本番環境での注意事項 {#_6-production-notes}

- 本番環境用に新しい秘密鍵を生成し、リポジトリの外に保管してください。
- すべてのピアに同じ `network.toml` と署名済みジェネシスファイルを配布し、バリデーターとその所有証明についての認識を一致させてください。
- ファイルを変更した場合は、起動前に毎回 `iroha3d --config <file> --check-config` を実行してください。
- コンセンサスの安全性レコード（状態ディレクトリの `kura-sumeragi-records`）はバックアップから除外してください。古い記録を復元すると、バリデーターが二重に投票するおそれがあります。
- リスナーのアドレスをホストローカルのインターフェースだけにバインドするのは、他のマシンからピアに到達できないようにする場合に限ってください。
- Torii の公開、ベーシック認証、TLS、レート制限には、リバースプロキシまたはファイアウォールを使用してください。
- 1 つのピアだけでジェネシスやバリデーターの一覧を編集しないでください。これらはネットワークの存続期間を通じて固定されています。

コンテナを使ったローカル開発では、[Iroha 3 の起動](../../get-started/launch-iroha.md)の Docker Compose ワークフローを使用してください。
