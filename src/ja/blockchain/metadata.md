---
translation_locale: ja
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# メタデータ {#metadata}

メタデータは、台帳オブジェクトに付加される、検査済みのキーと値のマップです。キーは `Name` 値で、値は JSON（`Json`）ペイロードです。

次のオブジェクトは、メタデータを持つことができます：

- ドメイン
- アカウント
- 資産残高
- 資産定義
- NFT
- RWA
- トリガー
- トランザクション

メタデータは、台帳の状態に属する、小さな説明用またはインデックス用のフィールドに使ってください。大きなペイロードは WSV の外に保存し、ダイジェスト、URI、または SoraFS パスで参照してください。

メタデータ、資産、NFT、RWA、オフチェーンストレージの選び方については、[メタデータと台帳ストレージの選択](/ja/guide/configure/metadata-and-store-assets.md)を参照してください。

## Taira で試す {#try-it-on-taira}

メタデータは、通常のリソースの読み取りで確認できます。このコマンドは、現在メタデータを持つ Taira の資産定義を一覧表示します：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ドメインとアカウントにも、同じパターンを使います：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

空の出力も有効な結果として扱ってください。これは、Taira のオブジェクトの現在のページにメタデータが含まれていないことを意味し、エンドポイントが失敗したことを意味するものではありません。

## メタデータを更新する {#updating-metadata}

メタデータは、Iroha 特殊命令で変更します：

- [`SetKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) は、キーを追加または置換する
- [`RemoveKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) は、キーを削除する

どちらも、ドメイン、アカウント、資産定義、NFT、RWA、トリガーに使えます。資産残高には、専用のペアである `SetAssetKeyValue` と `RemoveAssetKeyValue` があります。トランザクションメタデータは署名済みトランザクションの一部であり、後から変更することはできません。

メタデータの値は、既定では、トランザクション内で最大 8 レベルまで入れ子にできます。この上限は、オンチェーンパラメーター `max_metadata_depth` で設定します。資産の移転制御を保存するキーなど、一部のアカウントキーは台帳自体のために予約されており、それらへの書き込みは拒否されます。

トランザクションを送信する認可主体は、有効なランタイムバリデーターが要求する権限を持っていなければなりません。既定の権限の一覧については、[権限トークン](/ja/reference/permissions.md)を参照してください。

## CLI の JSON 入力 {#json-input-for-the-cli}

`meta set` は標準入力から値を読み取り、正規の JSON だけを受け付けます：

- オブジェクトのキーがアルファベット順に並んでいる
- 各要素の間に空白や改行がない
- 値の後に改行がない

それ以外の場合、コマンドは `Json payload is valid but not in canonical lexical form` と表示して停止します。`echo` ではなく `printf` を使ってください。`echo` は改行を追加するためです。既存の JSON ファイルのほとんどは、`jq -cSj .` で変換できます：

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

権限の `payload` にも同じルールが適用されます。その外側の JSON には、空白や改行があってもかまいません。

## イベント {#events}

メタデータが変更されると、データイベントが発行されます。汎用のイベントペイロードは `MetadataChanged<Id>` です：

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

イベントは、キーが追加または置換されたときは `MetadataInserted`、削除されたときは `MetadataRemoved` です。

[データイベントフィルター](/ja/blockchain/filters.md#data-event-filters)を使うと、統合に関係するエンティティ型またはオブジェクト ID のメタデータイベントだけを購読できます。

## クエリ {#queries}

メタデータは、照会したオブジェクトの一部として返されます。たとえば、[`FindAccountById`](/ja/reference/queries.md#accounts-and-permissions)、[`FindDomainById`](/ja/reference/queries.md#domains-and-peers)、または [`FindAssetDefinitionById`](/ja/reference/queries.md#assets-nfts-and-rwas) を使います。NFT には [`FindNfts`](/ja/reference/queries.md#assets-nfts-and-rwas) または [`FindNftsByAccountId`](/ja/reference/queries.md#assets-nfts-and-rwas) を、RWA ロットには [`FindRwas`](/ja/reference/queries.md#assets-nfts-and-rwas) を使います。その後、オブジェクトのメタデータフィールドを読み取ってください。NFT のクエリのレスポンスは、NFT の `content` マップをレコードのメタデータとして公開します。

メタデータのキーは台帳の状態の一部です。そのため、キーは変えずに使い続けてください。JSON 値でバージョンを明示できる場合は、アプリケーション固有のバージョンの変化をキー名に含めないでください。
