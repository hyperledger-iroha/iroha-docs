---
translation_locale: ja
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# データモデルスキーマ {#data-model-schema}

データモデルスキーマには、Iroha がトランザクション、クエリ、イベント、保存された状態で使用するすべての型が記載されています。クライアント用の型を生成したり、2 つのビルドを比較したりするために使用してください。

## 完全なスキーマを取得する {#get-the-full-schema}

Kagami は、自身のビルドのスキーマを JSON として書き出します：

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` は、統合の対象となるノードと同じソースリビジョンからビルドし、出力されたファイルは、それが記述するビルドと一緒に保管してください。リポジトリには、このリビジョンのファイルも [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json) として含まれています。

ファイルは 1 つの JSON オブジェクトです。各キーは型の名前で、各値はその型が他の型からどのように構成されるかを記述します。たとえば、`Transfer` を含む名前を検索し、定義を 1 つ出力するには次のようにします：

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

ジェネシスマニフェストのスキーマも書き出すには、`--genesis-out <FILE>` を追加します。

## 稼働中のノードを確認する {#check-a-running-node}

Torii は `GET /v1/schema` で概要を提供します。これには、種類ごとの型の数と、アルファベット順で最初の 64 個の型名が含まれます。型の定義は含まれません。

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

数が異なる場合、2 つのノードが異なるデータモデルを実行していることがわかります。数が等しくても、モデルが同じであることの証明にはなりません。同じであることを保証するには、一致するソースリビジョンを使用してください。

このルートは、既定の `iroha3d` ビルドに含まれています。Cargo の `schema-endpoint` フィーチャーを含まないビルドは `404` を返します。

## 関連リファレンス {#related-references}

スキーマが記述するのは型であり、HTTP ルートではありません。リクエストとレスポンスについては、[Torii API コンソール](./torii-api-console.md)を使用してください。これらの型のバイナリ形式については、[Norito](./norito.md) を参照してください。
