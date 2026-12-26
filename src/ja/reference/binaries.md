---
translation_locale: ja
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha バイナリの使用 {#working-with-iroha-binaries}

このページでは、Iroha の各プログラムの役割と、ビルドおよび実行の方法を説明します。

Iroha 3 の運用者のワークフローは、主に次の 4 つのバイナリを中心に構成されています：

- ピアデーモンを実行する [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad)
- Taira の正規のバリデーターランチャーである `iroha3d_taira`
- CLI と運用者コマンド用の [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli)
- 鍵、ジェネシス、ローカルネットワーク、プロファイル用の [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami)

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
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

ビルドが完了すると、リリース版のバイナリを `target/release/` で利用できます。

`kagami` と `iroha3d` は、同じチェックアウトからビルドしてください。`kagami localnet up` は、同じ場所にある `iroha3d` バイナリを実行し、別のソースのバイナリは拒否します。

利用できるコマンドを確認するには：

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## リポジトリから直接実行する {#run-directly-from-the-repository}

グローバルには何もインストールしたくない場合は、`cargo run` を使用します：

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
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
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` のファイルには秘密鍵が含まれています。コンテナ内でデーモンを実行するユーザー ID が、ノードのディレクトリを所有している必要があります。Linux では、`scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` を使うと、正しい所有権でプロジェクトを準備できます。

コンテナが必要ない場合は、`kagami localnet up` で 4 バリデーターのネットワークを直接起動して管理できます。

## どのバイナリを使うか {#which-binary-should-i-use}

- 公開 Taira のバリデーターリリース以外でピアを起動または運用する場合は、`iroha3d` を使用してください。
- `iroha3d_taira --sora` は、正規の Taira バリデーターのデプロイにのみ使用してください。Taira のチェーン、ストレージ、ランタイム署名者のプロファイルを強制します。動作するのは Unix システムだけです。
- 台帳の照会、トランザクションの送信、運用者向けエンドポイントの調査が必要な場合は、`iroha` を使用します。
- 鍵、ジェネシスマニフェスト、プロファイルバンドル、またはローカルネットワーク用のファイルが必要な場合は、`kagami` を使用してください。
