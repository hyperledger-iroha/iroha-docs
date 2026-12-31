---
translation_locale: ja
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 設定と管理 {#configuration-and-management}

Iroha の設定には、正となる 3 つのレイヤーがあります：

- **署名済みジェネシス**：チェーンの識別情報、最初のバリデーター、すべてのピアが共有する必要があるコンセンサス設定を固定する
- **ローカルのピアとクライアントの設定**：TOML ファイルに保存され、プロセスの起動時に読み取られる
- **オンチェーン設定**：[`SetParameter`](/ja/blockchain/instructions.md#setparameter) を通じて、トランザクションで変更される

ノードの識別情報、アドレス、ログ、ストレージ、クライアントの署名鍵には、ローカル設定を使います。ネットワークで合意し、決定論的にリプレイする必要がある値には、オンチェーン設定を使います。

本番環境での動作は、これらの設定レイヤーで決める必要があります。`--config` を渡した場合、`iroha3d` は環境変数から設定値を読み取りません。クライアントプログラムでは、いくつかの[環境変数による上書き](/ja/guide/configure/client-configuration.md#environment-overrides)を使えます。

## ノードファイルに記述する内容 {#what-goes-in-a-node-file}

ノードファイルに必要なのは、ノードごとに異なる値だけです。`kagami node init` は、完全なファイルを書き込みます：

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

- `extends` は、先に別の TOML ファイルを読み込みます。現在のファイルの値が優先されます。
- `data_dir` は、ノードのディレクトリです。秘密鍵は `<data_dir>/secrets/` から読み取られ、台帳の状態は `<data_dir>/state/` の下に保存されます。
- `network.toml` は、すべてのノードで同じファイルです。`kagami network create` は、チェーン ID、バリデーターの名簿、ジェネシスの設定、署名済みジェネシスが固定するすべての設定をこのファイルに書き込みます。

それ以外の設定には、すべて既定値があります。不明なキーは拒否されるため、設定名のつづりを間違えると、無視されずにノードが停止します。

<FlowScene name="configLayers">

1. ノードは、`iroha3d` に組み込まれた既定値から始めます。
2. `network.toml` が、すべてのノードで共有する値を追加します。
3. `config.toml` が、このノードの値を追加し、両方より優先されます。
4. ノードが、結果を署名済みジェネシスと比較します。
5. 一致すれば、ノードは起動します。一致しなければ、起動を拒否し、相違点を示します。

</FlowScene>

## ジェネシスで固定される設定 {#settings-fixed-by-genesis}

署名済みジェネシスは、`chain` と、`nexus`、`gov`、`oracle` セクションのコンセンサス設定を固定します。ノードのファイルがそのいずれかを異なる値に設定していると、ノードは起動を拒否します。ブロック間隔とコンセンサスモードもジェネシスで決まり、どちらについてもノードの設定はありません。

ノードを起動する前に、ファイルを確認します：

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` が署名済みジェネシスファイルの隣にある場合、レポートには、異なっている `nexus` フィールドがそれぞれ示され、両方の値が表示されます：

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## 設定の変更 {#changing-settings}

| 変更するもの | 方法 |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| アドレス、ストレージ、ログ、キュー | ノードファイルを編集し、`--check-config` を実行して、そのノードを再起動する |
| オンチェーンパラメーター | `CanSetParameters` を持つアカウントから [`SetParameter`](/ja/blockchain/instructions.md#setparameter) を送信する |
| チェーン ID、ジェネシスのバリデーター、ブロック間隔 | 新しい署名済みジェネシスで、新しいネットワークを作成する |

設定の主な入り口は次のとおりです：

- [ジェネシス](/ja/guide/configure/genesis.md)
- [クライアント設定](/ja/guide/configure/client-configuration.md)
- [ネットワークのデプロイに使用する鍵](/ja/guide/configure/keys-for-network-deployment.md)
- [ピアの管理](/ja/guide/configure/peer-management.md)
- [ベアメタルでの実行](/ja/guide/advanced/running-iroha-on-bare-metal.md)
- [ピア設定のリファレンス](/ja/reference/peer-config/index.md)
