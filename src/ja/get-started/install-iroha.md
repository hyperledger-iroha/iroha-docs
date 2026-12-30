---
translation_locale: ja
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Iroha 3 をインストールする {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

このページでは、上流の`hyperledger-iroha/iroha`ワークスペースを使用した Iroha 3 ツールチェーンとバイナリの現在のインストールワークフローについて説明します。

ホストに直接インストールする場合は、このページの Rust の手順に従ってください。Docker でバリデータを 4 台起動する場合は、[Iroha 3 を起動する](/ja/get-started/launch-iroha.md)から始めてください。

## 1. 前提条件 {#_1-prerequisites}

まずこれらをインストールしてください：

- [rustup](https://www.rust-lang.org/tools/install)、そのため固定された`rust-toolchain.toml`ツールチェーン(`1.99.1`)が自動的にインストールされます
- `git`
- 任意で、ローカルマルチピアクイックスタート用の Docker と Docker Compose

## 2. ワークスペースをクローンする {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### 任意の Nix 開発シェル {#optional-nix-development-shell}

Nix を使う場合は、リポジトリのルートでシェルを開きます。Fenix が提供する Rust の安定版は、`rust-toolchain.toml` に指定されたバージョンと異なる場合があります。このコマンドは `flake.lock` を変更しないため、固定されていない依存関係は実行ごとに変わる可能性があります。

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

ツールを追加するには、[`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) で `devShells.default` を探します。`nativeBuildInputs` の `pkg-config` の次の行に `jq` を追加します。`exit` を実行してシェルを開き直し、`jq --version` でバージョンを確認します。

## 3. 作業スペースを作る {#_3-build-the-workspace}

すべてを構築する:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

より小規模でオペレーター向けのビルドの場合、メインのバイナリだけをコンパイルします:

[ソースからビルド](/ja/reference/binaries.md#build-from-source)

生成されたバイナリは `target/debug/` または `target/release/` に書き込まれます。

## 4. インストールされたツールを確認する {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

通常使用する4つのバイナリは次の通りです:

- `iroha3d` 標準ネットワークピアデーモン用
- `iroha3d_taira` の標準的な Taira バリデータランチャー用
- CLI が Torii およびオペレーター API エンドポイントにアクセスするための`iroha`
- `kagami` キー、ブロックチェーンジェネシス技術マニフェスト、およびローカルネットプロファイル用

## 5. 任意のローカルネットと Docker パス {#_5-optional-localnet-and-docker-path}

現在のソースバック付きローカルネットフローは Kagami によって生成されます。これはネットワークピアの設定、ブロックチェーンのジェネシスアーティファクト、クライアント設定、ヘルパースクリプト、およびチェックアウトされたコードに一致するオプションのComposeファイルを書き込みます:

- `kagami localnet up`: Kagami が起動して監視する、管理されたローカルネットワーク用
- `kagami localnet generate`: ネイティブのローカルピアを実行するスクリプトの生成用
- Docker Compose のための `kagami docker` がローカルネットディレクトリから生成されました

[Iroha 3 を起動](/ja/get-started/launch-iroha.md)を続けてください。
