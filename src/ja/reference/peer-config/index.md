---
translation_locale: ja
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha の設定 {#configuring-iroha}

ローカルのピア設定は、TOML ファイルで指定します。これは、[`SetParameter`](/ja/blockchain/instructions.md#setparameter) 命令で変更するオンチェーンの設定とは異なります。本番環境の動作は、設定ファイルまたはオンチェーンパラメーターで表す必要があります。環境変数は、機能を切り替えるためのものではありません。

このページでは、ノードファイルを記述し、複数のファイルに分割し、結果を確認する方法を説明します。概要については、[ノードを設定する](/ja/guide/configure/overview.md)を参照してください。

設定ファイルのパスを指定するには、CLI 引数 [`--config`](../iroha3d-cli#arg-config) を使用します。

稼働中のノードがクライアントに公開している設定を読み取るには、許可されたオペレーター鍵で [`GET /v1/configuration`](/ja/reference/torii-endpoints.md#operator-request-protocol) に署名します。TOML ファイルを編集したら、ノードを再起動してください。

`kagami node init` は、そのまま動作するノードファイルを書き出します。実用的な最小のファイルは、すべてのノードが共有するファイルを拡張し、1 つのノードに固有の値を追加したものです：

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## テンプレート {#template}

[設定パラメーター](./params.md)では、よく使う設定を説明しています。[すべてのノード設定](./all-parameters.md)には、すべての設定と、不明な設定、名前が変わった設定、削除された設定の扱いを掲載しています。

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## 設定ファイルを組み合わせる {#composing-configuration-files}

TOML 設定ファイルには、他の TOML ファイルを指す追加の `extends` フィールドがあります。1 つまたは複数のパスを指定できます：

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha は、`extends` で指定されたすべてのファイルを再帰的に読み取り、それらをレイヤーとして重ね合わせます。後のレイヤーは、前のレイヤーをパラメーター単位で上書きします。たとえば、`config.toml` を読み取る場合：

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

結果の設定は、`a.toml` の `chain`、`b.toml` の `max_content_len`、`config.toml` の `torii.address`（`b.toml` を上書き）になります。

次のルールも適用されます：

- `extends` のパスは、それを記述したファイルのディレクトリを起点とします。
- `--config` を指定してノードを起動した場合、ノードは環境変数から設定値を読み取りません。
- リストは 1 つの値として扱われます。後のファイルは、リスト全体を置き換えます。
- 1 つのノードファイルから読み込めるファイルは最大 64 個、階層の深さは 32 までです。ファイルどうしの循環参照はできず、シンボリックリンクも使用できません。

## トラブルシューティング {#troubleshooting}

ノードを起動せずにファイルを確認します。このコマンドは、欠落している設定、誤った設定、不明な設定を報告します：

```bash
iroha3d --config config.toml --check-config
```

設定がどのように読み取られ、解析されるかをトレースするには、CLI フラグ [`--trace-config`](../iroha3d-cli#arg-trace-config) を渡します。
