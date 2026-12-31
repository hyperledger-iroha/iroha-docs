---
translation_locale: ja
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# データモデル {#data-model}

Iroha は、台帳の状態を `World` に保存します。このページでは、台帳がどのようなオブジェクトを保持し、それらが互いをどのように参照し、読みやすいエイリアスが正確な識別子とどう関係するかを示します。最初のリリースのデータモデルでは、次の正規の識別情報とエンティティを使用します。

- ドメインはデータスペースで区別されます。例えば `payments.universal`
- アカウントは正規の形式であり、ドメインを含みません。アカウント ID はアカウントコントローラーから導出されます。
- 資産定義には名前があり、所有ドメインを持つこともできますが、その正規のテキストアドレスは不透明な Base58 識別子です。
- 資産は、特定の資産定義についてアカウントが保有する残高です。台帳全体で 1 つの場合と、データスペースごとに分かれる場合があります。
- NFT は、ドメインで修飾された ID とメタデータの内容を持つ、所有者が 1 人だけのレコードです。
- RWA は、オフチェーン資産を表す、生成された ID を持つロットであり、現在の所有者、数量、来歴、メタデータ、ホールド、凍結、ライフサイクルの制御を備えます。

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## 例 {#example}

Iroha 3 のネットワークでは、`wonderland.universal` は `universal` データスペース内のドメインです。この例の正規のアカウントは、それぞれの鍵またはポリシーによって制御され、ドメインを含まない I105 アカウント ID としてエンコードされます。`alice@wonderland.universal` のような読みやすいラベルは、それらの ID に紐づけられた別個のエイリアスです。`rose` という名前の資産定義は、`wonderland.universal` に属します。その正規の ID は Base58 アドレスであり、トランザクションにはこのアドレスが含まれます。

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## エイリアス {#aliases}

エイリアスは、正規の台帳識別子の上に重ねられた、人が使うための名前です。API、CLI、ウォレット、エクスプローラーとの境界では便利ですが、台帳の厳密なフィールドに保存される安定した識別子は、あくまで正規の ID です。

| 対象 | 正規の対象 | エイリアスの表記 | 基になるモデル |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| ユーザーアカウント | I105 アドレスとしてエンコードされた、ドメインを含まない `AccountId` | `name@domain.dataspace` または `name@dataspace` | `AccountAlias`。プライマリエイリアスは `Account.label`、追加のエイリアスはバインディング |
| 資産定義 | 正規の `AssetDefinitionId` Base58 アドレス | `name#domain.dataspace` または `name#dataspace` | 資産定義に紐づけられた `AssetDefinitionAlias` |
| コントラクト | 正規の Bech32m `ContractAddress` | `name::domain.dataspace` または `name::dataspace` | デプロイ済みのコントラクトアドレスに紐づけられた `ContractAlias` |
| ドメイン名 | `domain.dataspace` 形式の `DomainId` | `domain.dataspace` | SNS の `domain` 名前空間のレコード |
|データスペース名|アクティブな SORA Nexus カタログからの数値 `DataSpaceId`| `universal` や `paynet` のようなデータスペースエイリアス| SNS `dataspace` 名前空間レコードとアクティブデータスペースカタログ|

アカウントエイリアスは、ユーザーに見えるアカウント名です。エイリアスは、ワールドステートのインデックスとアカウントの鍵更新レコードを通じて、有効なアカウント ID を指すため、アカウントの鍵を更新しても引き続き使えます。アカウントエイリアスは、SNS（SORA Name Service）から期間を限ってリースされます。エイリアスは、次の命令で管理します。

| 命令 | 用途 |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | 合意した価格でエイリアスをリースし、アカウントへの紐づけまでを 1 つの手順で行う |
| `RenewAliasLease` | リースが終了する前に延長する |
| `ConfigureAliasAutoRenew` | 台帳がリースを自動的に更新するようにする |
| `RebindAccountAlias` | 保有しているエイリアスを別のアカウントに向ける |
| `CompareAndSetPrimaryAccountAlias` | アカウントのプライマリエイリアスが想定どおりの値のままである場合に、それを選び直す |

エイリアスを読み取るには、`FindAccountByAlias` または `FindAliasesByAccountId` を使用します。

資産エイリアスが名前を付けるのは資産定義であり、個々のアカウント残高ではありません。資産エイリアスとコントラクトエイリアスは、読みやすい名前から既存の正規の対象への直接のバインディングです。資産エイリアスは `SetAssetDefinitionAlias` で設定します。エイリアスの名前セグメントは、資産定義の `name` と一致しなければなりません。コントラクトエイリアスは `SetContractAlias` で設定します。エイリアスのデータスペースは、コントラクトアドレスにエンコードされたデータスペースと一致しなければなりません。どちらのバインディングにも `lease_expiry_ms` を設定できます。有効期限の後、369 時間の猶予期間が過ぎると解決されなくなり、ワールドステートのインデックスから削除されます。

ドメインには別の `DomainAlias` オブジェクトはありません。ドメイン識別子はすでに `payments.universal` のようなデータスペースで特定された名前です。SNS はリースの所有権を追跡します`domain` 名前空間のドメイン名および `dataspace` 名前空間のデータスペース別名について。`universal` の予約されたデータスペース別名は定義されたままである必要があります。

## 関連ドキュメント {#related-docs}

| トピック | 参照先 |
| -------------------------------------- | ------------------------------------------- |
| ドメイン | [ドメイン](/ja/blockchain/domains.md) |
| アカウント | [アカウント](/ja/blockchain/accounts.md) |
| 資産 | [資産](/ja/blockchain/assets.md) |
|NFT| [NFT](/ja/blockchain/nfts.md)                 |
| 現実資産 | [現実資産](/ja/blockchain/rwas.md) |
| メタデータ | [メタデータ](/ja/blockchain/metadata.md) |
| 登録と移転の命令 | [命令](/ja/blockchain/instructions.md) |
| ランタイムの権限 | [権限](/ja/blockchain/permissions.md) |
| 命名規則 | [命名規則](/ja/reference/naming.md) |
