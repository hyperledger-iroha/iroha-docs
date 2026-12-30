---
translation_locale: ja
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha 3 のインストール {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

このページでは、上流の `hyperledger-iroha/iroha` ワークスペースを使用して、Iroha 3 のツールチェーンとバイナリをインストールする現在の手順を説明します。

ホストに直接インストールする場合は、このページの Rust の手順に従ってください。Docker でバリデータを 4 台起動する場合は、[Iroha 3 を起動する](/ja/get-started/launch-iroha.md#docker-kit)から始めてください。

## 1. 前提条件 {#_1-prerequisites}

先に次のものをインストールしてください：

- [rustup](https://www.rust-lang.org/tools/install)。固定された `rust-toolchain.toml` のツールチェーン（`1.99.1`）が自動的にインストールされます。
- `git`
- 任意：コンテナ化されたローカルネットワーク用に、Linux 上の Docker と Compose v2
- 任意：コントリビューター向けのチェック用に、Python 3.11 以降と [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. ワークスペースをクローンする {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

チェックアウト内で `make doctor` を実行すると、まだ用意されていないものと、それをインストールするコマンドが一覧表示されます。

### 任意の Nix 開発シェル {#optional-nix-development-shell}

Nix を使う場合は、リポジトリのルートでシェルを開きます。Fenix が提供する Rust の安定版は、`rust-toolchain.toml` に指定されたバージョンと異なる場合があります。このコマンドは `flake.lock` を変更しないため、固定されていない依存関係は実行ごとに変わる可能性があります。

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

ツールを追加するには、[`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) で `devShells.default` を探します。`nativeBuildInputs` の `pkg-config` の次の行に `jq` を追加します。`exit` を実行してシェルを開き直し、`jq --version` でバージョンを確認します。

## 3. ワークスペースをビルドする {#_3-build-the-workspace}

デーモン、コマンドラインクライアント、ネットワークツールをまとめてビルドし、`PATH` に追加します。

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` は、同じ場所にある `iroha3d` を起動してチェックします。そのため、両方を同じチェックアウトからビルドしてください。

コントラクトパッケージを扱う場合は、Kotodama のツールもビルドします。

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

最適化されたバイナリが必要な場合は、`--release` を追加し、代わりに `target/release` を使用します。

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

生成されたバイナリは、`target/debug/` または `target/release/` に書き出されます。

`cargo build --workspace` はすべてのクレートをコンパイルし、約 20 分かかります。これが必要になるのは、Iroha 自体を開発する場合だけです。

## 4. インストールしたツールを確認する {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

通常使用するバイナリは次のとおりです。

| バイナリ | 用途 |
| --- | --- |
| `iroha3d` | ピアを実行する |
| `iroha3d_taira` | 固定のネットワークレイアウトで Taira のバリデーターを実行する |
| `iroha` | 台帳を読み取り、トランザクションを送信し、運用者向けエンドポイントに照会する |
| `kagami` | ローカルネットワークを起動し、コントラクトをデプロイし、鍵とジェネシスを作成する |
| `musubi` | Kotodama のコントラクトパッケージをビルド、テスト、デプロイし、呼び出す |
| `koto` | 単独の Kotodama ソースファイルをチェック、コンパイル、テスト、整形する |

## 5. ローカルネットワークと Docker を使う方法（任意） {#_5-optional-localnet-and-docker-path}

Kagami は、チェックアウトしたコードに対応するローカルネットワークを作成します。

- `kagami localnet up` は、4 バリデーターのネットワークを起動し、管理まで行います。
- `kagami localnet generate` は、ピアの設定、署名済みジェネシス、クライアント設定、起動用と停止用のスクリプトを、指定したディレクトリに書き出します。
- `kagami docker` は、生成されたディレクトリ用の Docker Compose ファイルを書き出します。

[Iroha 3 の起動](/ja/get-started/launch-iroha.md)に進んでください。
