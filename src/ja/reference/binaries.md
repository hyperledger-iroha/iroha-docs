---
translation_locale: ja
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha バイナリの使用 {#working-with-iroha-binaries}

このページでは、Iroha の各プログラムの役割と、ビルドおよび実行の方法を説明します。

Iroha 3 の運用者のワークフローは、主に次の 4 つのバイナリを中心に構成されています：

- ピアデーモンを実行する [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad)
- Taira の正規のバリデーターランチャーである `iroha3d_taira`
- CLI と運用者コマンド用の [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli)
- 鍵、ジェネシス、ローカルネットワーク、プロファイル用の [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami)

リポジトリには、特定の作業向けのツールも含まれています：

| バイナリ | 用途 |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama パッケージ](/ja/guide/tutorials/musubi.md)の管理 |
| `koto` | Kotodama コントラクトのコンパイルとテスト、およびエディター向け言語サポートの提供 |
| `iroha_monitor` | ターミナルからの複数のピアの監視 |
| `izanami` | テスト用ピアのネットワークに対する[カオステスト](/ja/guide/advanced/chaos-testing.md)の実行 |

## ソースからビルドする {#build-from-source}

上流のワークスペースのルートで、次を実行します：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ビルドが完了すると、リリース版のバイナリを `target/release/` で利用できます。

`kagami` と `iroha3d` は、同じチェックアウトからビルドしてください。`kagami localnet up` は、同じ場所にある `iroha3d` バイナリを実行し、別のソースのバイナリは拒否します。

利用できるコマンドを確認するには：

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## リポジトリから直接実行する {#run-directly-from-the-repository}

グローバルには何もインストールしたくない場合は、`cargo run` を使用します：

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker イメージ {#docker-image}

上流のワークスペースでは、`kagami localnet generate` と `kagami docker` を使って、チェックアウトしたコードに一致する Docker Compose ファイルを生成します。イメージは、Kagami と同じ Git リビジョンからビルドする必要があります。ローカルタグを付けてビルドしてください：

```bash
docker build -t hyperledger/iroha:dev .
```

CLI をコンテナで実行します：

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami をコンテナで実行します：

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

ピアを起動する場合は、先にローカルネットワークと Compose ファイルを生成します：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` のファイルには秘密鍵が含まれています。コンテナ内でデーモンを実行するユーザー ID が、ノードのディレクトリを所有している必要があります。Linux では、`scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` を使うと、正しい所有権でプロジェクトを準備できます。

同じリビジョンのバイナリをビルドして Docker で 4 台のバリデータを起動する手順は、[Iroha 3 を起動](/ja/get-started/launch-iroha.md#docker-kit) を参照してください。

コンテナが必要ない場合は、`kagami localnet up` で 4 バリデーターのネットワークを直接起動して管理できます。

## どのバイナリを使うか {#which-binary-should-i-use}

- 公開 Taira のバリデーターリリース以外でピアを起動または運用する場合は、`iroha3d` を使用してください。
- `iroha3d_taira --sora` は、正規の Taira バリデーターのデプロイにのみ使用してください。Taira のチェーン、ストレージ、ランタイム署名者のプロファイルを強制します。動作するのは Unix システムだけです。
- 台帳の照会、トランザクションの送信、運用者向けエンドポイントの調査が必要な場合は、`iroha` を使用します。
- 鍵、ジェネシスマニフェスト、プロファイルバンドル、またはローカルネットワーク用のファイルが必要な場合は、`kagami` を使用してください。
