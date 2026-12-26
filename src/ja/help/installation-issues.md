---
translation_locale: ja
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# インストールに関する問題のトラブルシューティング {#troubleshooting-installation-issues}

このセクションでは、Iroha 3 のインストールに関するトラブルシューティングのヒントを紹介します。発生している問題がここに記載されていない場合は、[Telegram](https://t.me/hyperledgeriroha) でお問い合わせください。

## 簡単な確認 {#quick-checks}

インストールの失敗の多くは、次の 4 つのいずれかが原因です：

- Rust ツールチェーンが、上流のワークスペースで固定されたバージョンより古い
- `cargo` または `rustc` が、`rustup` とは異なるインストールを参照している
- C コンパイラー、`pkg-config`、CMake などのシステムのビルドツールがない
- ソースリビジョンを変更した後に、古い生成済みスニペットやローカルのビルドアーティファクトが残っている

Iroha のソースのチェックアウトで、まず次を実行します：

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` が失敗する場合は、`pnpm refresh:iroha --source /path/to/iroha` を実行する前に、ローカルのツールチェーンを修正してください。この更新処理では、現在のデータモデルスキーマを生成するために Kagami が呼び出されることがあるためです。

## Rust ツールチェーンのトラブルシューティング {#troubleshooting-rust-toolchain}

物事が計画どおりに進まないこともあります。以前から `rust` がシステムに入っていて、アップグレードしていなかった場合は特にそうです。Python でも同様の問題が起こることがあります。それがどのような状態になるかは、XKCD の有名な例が示しています：

<div class="flex justify-center">

![Python 環境のトラブルシューティングを描いた漫画](/img/install-troubles.png)

</div>

### Rust のバージョンを確認する {#check-rust-version}

ワークスペースの `rust-toolchain.toml` で Rust のバージョンを 1.99.1 に固定しています。Iroha のソースディレクトリで次のコマンドを実行し、このバージョンをインストールして確認してください。

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

別のバージョンが有効な場合は、`RUSTUP_TOOLCHAIN` の値と `rustup override list` の出力を確認してください。

## Python ツールチェーンのトラブルシューティング {#troubleshooting-python-toolchain}

[Python クライアントの設定](/ja/guide/tutorials/python.md)で pip を使用して Python Wheel パッケージをインストールするときに、`iroha_python-*.whl is not a supported wheel on this platform` のようなエラーが発生することがあります。

このエラーは、ホイールがシステムに合っていないか、pip が古すぎてホイールを認識できないことを意味します。Python 3.10 以降を使用していること、およびホイールがお使いのオペレーティングシステムと CPU の種類向けにビルドされていることを確認してください。別のマシンからホイールをコピーした場合は、このマシンで再度ビルドしてください。

両方とも適合している場合は、有効な仮想環境で `pip` を更新してください。

```bash
python -m pip install --upgrade pip
```

問題が解決しない場合は、出力結果を添えて[お問い合わせ](/ja/help/)ください。

```bash
python --version
python -m pip --version
```
