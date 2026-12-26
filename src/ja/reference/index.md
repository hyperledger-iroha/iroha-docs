---
translation_locale: ja
translation_source: /reference/index.md
translation_source_hash: 8cd156e18e50733e326f0e3dfb7545e1da5d0267027a29891ebe46c525b7ddff
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# リファレンス {#reference}

Iroha 3 の正確な形式、ルート、コマンド、設定は、ここで調べられます。解説は [Iroha の仕組み](/ja/blockchain/iroha-explained.md)から読み始めてください。手順を追った作業については、[はじめる](/ja/get-started/index.md)と[クックブック](/ja/cookbook/index.md)を参照してください。

## HTTP API {#http-api}

- [Torii エンドポイント](/ja/reference/torii-endpoints.md) — ルートの種類、用途、認証
- [Torii API コンソール](/ja/reference/torii-api-console.md) — ドキュメント化されたすべての操作とリクエストフォーム
- [クエリ](/ja/reference/queries.md) — 台帳の状態を読み取るクエリ

## 台帳データ {#ledger-data}

- [命令](/ja/reference/instructions.md) — 台帳の状態を変更する操作
- [権限](/ja/reference/permissions.md) — 権限トークンと、それによって許可される操作
- [I105 アカウントアドレスの形式](/ja/reference/i105.md)
- [命名規則](/ja/reference/naming.md) — 名前とエイリアスのルール
- [データモデルスキーマ](/ja/reference/data-model-schema.md) — JSON で表したすべての型
- [Norito](/ja/reference/norito.md) — トランザクションとストレージのバイナリ形式

## ノードの運用 {#node-operation}

- [Iroha バイナリの使用](/ja/reference/binaries.md) — プログラムとそのビルド方法
- [`iroha3d` コマンドライン](/ja/reference/iroha3d-cli.md) — ノードデーモンのオプション
- [ノードの設定](/ja/reference/peer-config/index.md)とその[パラメーター](/ja/reference/peer-config/params.md)
- [ジェネシスリファレンス](/ja/reference/genesis.md) — ネットワークの最初のブロック

## SDK {#sdks}

- [互換性マトリックス](/ja/reference/compatibility-matrix.md) — 各 SDK に含まれる機能
- [外部関数インターフェース](/ja/reference/ffi.md) — SDK の基盤となるネイティブライブラリ

## 用語 {#terms}

- [用語集](/ja/reference/glossary.md)

実装のソースと、コードに隣接する仕様については、[Iroha リポジトリ](https://github.com/hyperledger-iroha/iroha)を参照してください。
