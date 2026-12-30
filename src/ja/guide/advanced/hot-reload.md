---
translation_locale: ja
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Docker コンテナ内の Iroha をホットリロードする {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

ホットリロードは、ローカルでのデバッグにのみ使用してください。通常のローカル開発では、イメージを再ビルドするか、新しい Kagami バンドルから生成した Docker Compose スタックを再起動する方法を推奨します。

同じリビジョンのバイナリをビルドして Docker で 4 台のバリデータを起動する手順は、[Iroha 3 を起動](/ja/get-started/launch-iroha.md#docker-kit) を参照してください。

## ピアのバイナリを置き換える {#replace-the-peer-binary}

上流のワークスペースから、Linux 用のデーモンバイナリをビルドします。ターゲットは、イメージの CPU の種類と C ライブラリに一致する必要があります。例：

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

稼働中のピアのコンテナにコピーし、そのコンテナを再起動します：

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

すべてのピアで同じリビジョンの Iroha を実行する必要があります。プロトコルまたは実行ポリシーが異なるピアは、互いの接続を拒否します。

コンテナ名は `docker ps` で確認してください。生成されたスタックでは、ピアのコンテナは `./docker-compose.yml` で定義されています。

## 使い捨てネットワークでジェネシスを再コミットする {#recommit-genesis-in-a-disposable-network}

ピアがジェネシスをコミットするのは、ストレージが空の場合だけです。使い捨ての Docker ネットワークでは、スタックを停止し、古いバンドルを状態ごと削除してから、新しいバンドルを生成して再び起動します：

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

この操作により、古いネットワークの台帳は削除されます。例のとおり、Compose ファイルはバンドルのディレクトリの外に置いてください。`kagami docker` が対応しているのは BLS-normal のバリデーターだけです。これは `localnet generate` の既定値です。

状態を保持する必要があるネットワークでは、ジェネシスを置き換えないでください。

## カスタム設定を使用する {#use-custom-configuration}

ピアの設定は TOML 形式です。生成されたバンドルには、`peer0.toml` から `peer3.toml` まで、ピアごとに 1 つのファイルがあります。Compose ファイルには各ファイルの内容がハッシュとともに埋め込まれ、ピアの鍵と状態は `./localnet/nodes/` からマウントされます。

設定を変更するには、`./localnet` にあるピアのファイルを編集し、`--force` を付けて `kagami docker` を再度実行してから、スタックを起動し直します。コンテナ内のコピーは編集しないでください。生成されたファイルは一式そろえて保管してください。ノードは、署名済みジェネシスと一致しない設定を拒否します。
