---
translation_locale: ja
translation_source: /reference/binaries.md
translation_source_hash: ecd674127aaf7142b74649daf0ad9d487604512c3fa9e4b14fdbcf30078dd6ab
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Iroha バイナリとの作業 {#working-with-iroha-binaries}

Iroha 3 オペレーターのワークフローは、4つの主要なバイナリを中心に展開します:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/irohad) ネットワークピアデーモンを実行するために
- Taira 検証ランチャーの標準 `iroha3d_taira`
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_cli) のために CLI そしてオペレーターのコマンド
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_kagami) キー、ブロックチェーンのジェネシス、ローカルネット、プロファイル用

## ソースからビルド {#build-from-source}

上流のワークスペースのルートから：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

リリースバイナリはその後、`target/release/`で利用可能になります。

コマンド画面を確認するには:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## リポジトリから直接実行する {#run-directly-from-the-repository}

もし何もグローバルにインストールしたくない場合は、`cargo run` を使用してください。

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker 画像 {#docker-image}

上流のワークスペースは、チェックアウト済みのコードに一致する Docker Compose ファイルを生成するために`kagami localnet`と`kagami docker`を使用します。`hyperledger/iroha:dev`イメージは、これらの生成されたファイルと一緒に使用できます。

コンテナ内で CLI を実行してください:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

コンテナで Kagami を実行する:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

ネットワークピアの起動のために、まずローカルネットとComposeファイルを生成します:

```bash
kagami localnet --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

## どのバイナリを使うべきですか？ {#which-binary-should-i-use}

- パブリック Taira バリデータリリースの外でネットワークピアを開始または操作するときは、`iroha3d`を使用してください。
- `iroha3d_taira --sora` は、正規の Taira バリデータのデプロイメントにのみ使用してください。これは Taira のチェーン、ストレージ、およびランタイムサイナープロファイルを強制します。
- ブロックチェーン台帳を照会したり、取引を送信したり、オペレーター API のエンドポイントを確認する必要がある場合は、`iroha`を使用してください。
- キー、ブロックチェーンのジェネシス技術マニフェスト、プロファイルバンドル、またはローカルネット資産が必要な場合は、`kagami` を使用してください。
