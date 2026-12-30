---
translation_locale: ja
translation_source: /guide/tutorials/index.md
translation_source_hash: c7bedbbdc2eea4c957ca345a09b53bb2b7fcdc80f116edc441223d195e5f0bad
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# SDK チュートリアル {#sdk-tutorials}

これらのページは、主要なワークスペースから出荷された Iroha 3 クライアントのエントリーポイントを要約しており、標準的なパッケージ名、インストールパス、最小の開始ポイントを含みます。

## 推奨順 {#recommended-order}

1. [Iroha 3 をインストールする](/ja/get-started/install-iroha.md)
2. [Iroha 3 を起動](/ja/get-started/launch-iroha.md)
3. SDK を選んでください：
   - [Rust](/ja/guide/tutorials/rust.md)
   - [Python](/ja/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ja/guide/tutorials/javascript.md)
   - [Kotlin、Android、そしてJava](/ja/guide/tutorials/kotlin-java.md)
   - [Swift と iOS](/ja/guide/tutorials/swift.md)
4. 完全なクライアントアプリケーションのリファレンスが必要なときは、[サンプルアプリ](/ja/guide/tutorials/sample-apps.md) を確認してください。
5. 自分のアプリにウォレット対応のオーディオ/ビデオ会議を追加したい場合は、[Kaigi を埋め込む](/ja/guide/tutorials/kaigi.md) を使用してください。
6. コントラクトを書くには [Kotodama 言語ツアー](/ja/guide/tutorials/kotodama.md)から始め、その後、オンチェーンレジストリの依存関係を固定した再利用可能な Kotodama ソースライブラリには [Musubi パッケージ](/ja/guide/tutorials/musubi.md)を使用します。

## サンプル {#samples}

上流のワークスペースには JavaScript のレシピと Swift/iOSのサンプルプロジェクトが含まれています。Android については、Kotlin の SDK モジュールとそのテストから始めてください。

- [サンプルアプリの概要](/ja/guide/tutorials/sample-apps.md)
- [JavaScript アプリに Kaigi を埋め込む](/ja/guide/tutorials/kaigi.md)

## 真実の源 {#source-of-truth}

ここにあるすべての SDK ページは、現在のアップストリームワークスペースから派生しています：

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android`（Kotlin-最初の Android 表面のJavaミラー）
- `IrohaSwift`
- `crates/musubi`

迷ったときは、これらのディレクトリ内の README とパッケージメタデータを優先してください。それらは、あなたがビルドしているソースのリビジョンを記述しています。
