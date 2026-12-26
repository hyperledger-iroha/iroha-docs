---
translation_locale: ja
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 互換性マトリックス {#compatibility-matrix}

このページでは、各 Iroha SDK の機能と、テスト結果が記録されている SDK 間のシナリオを示します。アプリケーションに使う SDK を選択する際に参照してください。

## 各 SDK の機能 {#what-each-sdk-contains}

この表は、固定された [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha) リビジョンの SDK ソースにある公開 API を示すものです。テスト結果ではありません。

| 機能 | Rust | Python | JavaScript / TypeScript | Kotlin と Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| I105 アカウントアドレス | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| Torii への署名済みアカウントリクエスト | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| トランザクションの構築、署名、送信と、その後のステータスの追跡 | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| アカウント、資産、その他のレコードのフィルター付き一覧 | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| `POST /v1/query` による署名済みクエリ | 対応 | 対応 | 非対応 | 限定的 | 限定的 | 対応 |
| ライブイベント | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| IrohaConnect のウォレットセッション | 対応 | 対応 | 対応 | 対応 | 対応 | 非対応 |
| Kaigi 通話 | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| Petal Stream による光学転送 | 対応 | 対応 | 対応 | 対応 | 対応 | 対応 |
| Kagemusha オフラインウォレット | 非対応 | 非対応 | 読み取りのみ | 対応 | 対応 | 非対応 |

一部のセルについて補足します：

- **限定的**は、SDK が `POST /v1/query` を 1 つの目的、つまりトランザクションがコミット済みのブロックに含まれていることの確認にだけ使用することを意味します。その他の読み取りには、フィルター付き一覧を使用してください。
- **読み取りのみ**は、SDK が Torii からウォレットの証拠を取得できることを意味します。ウォレットの保持や支払いはできません。
- Java アプリケーションは、Kotlin ライブラリの `core-jvm` と `client-android` を使用します。
- Petal Stream は、Rust（`iroha_petal`）と Python（`iroha-petal`）では別のパッケージです。

SDK をインストールして最初のトランザクションを送信する方法は、[SDK チュートリアル](/ja/guide/tutorials/index.md)を参照してください。

## 記録されたシナリオの結果 {#recorded-scenario-results}

次の表は、固定されたリビジョンの同梱スナップショットを読み込みます。内容は次のとおりです：

- 最初の列に**ストーリー**
- 残りの列に **SDK**
- 対応済み、失敗、データなしを示す**ステータス記号**

対応済みまたは失敗として報告されるのは、更新ワークフローで検証された結果だけです。固定されたリビジョンの証拠がないシナリオは、別のソースリビジョンの結果を引き継がずに、データなしと表示されます。データがないことは、SDK にその機能がないことを意味しません。

<CompatibilityMatrixTable />

::: info
`VITE_COMPAT_MATRIX_URL` は、同梱のスナップショットを互換性のある稼働中のバックエンドで上書きする場合にのみ設定します。この変数がなければ、ページは `src/public/compat-matrix.json` を読み込みます。
:::
