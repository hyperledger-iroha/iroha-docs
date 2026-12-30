---
translation_locale: zh-hant
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# 資料模型 {#data-model}

Iroha 將帳本狀態儲存在 `World` 中。本頁說明帳本持有哪些物件、物件之間如何互相參照，以及易讀的別名與確切識別碼之間的關係。其首個發行版本的資料模型使用下列規範身分與實體：

- 域名具有資料空間資格,例如 `payments.universal`
- 帳戶是規範的，且不含網域；帳戶 ID 衍生自帳戶控制者
- 資產定義具有名稱，也可以有所屬網域，但其規範文字位址是不透明的 Base58 識別碼
- 資產是帳戶針對特定資產定義所持有的餘額，可以適用於整個帳本，也可以依各資料空間分別持有
- NFT 是具有唯一擁有者的記錄，其 ID 以網域限定，並帶有中繼資料內容
- RWA 是使用自動產生 ID 的批次，代表鏈外資產，並具有目前擁有者、數量、來源資訊、中繼資料、圈存、凍結與生命週期控制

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

## 範例 {#example}

在 Iroha 3 網路中，`wonderland.universal` 是 `universal` 資料空間內的一個網域。此範例中的規範帳戶由其金鑰或政策控制，並編碼為不含網域的 I105 帳戶 ID。`alice@wonderland.universal` 之類的易讀標籤，是與這些 ID 繫結的獨立別名。名為 `rose` 的資產定義屬於 `wonderland.universal`。其規範 ID 是一個 Base58 位址，而交易所帶的正是該位址。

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

## 別名 {#aliases}

別名是疊加在規範帳本識別碼之上、面向使用者的名稱。別名適合用於 API、CLI、錢包與區塊瀏覽器的邊界，但規範 ID 仍是儲存在嚴格帳本欄位中的穩定識別碼。

| 目標 | 規範目標 | 別名常值 | 背後的模型 |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| 使用者帳戶 | 不含網域的 `AccountId`，編碼為 I105 位址 | `name@domain.dataspace` 或 `name@dataspace` | `AccountAlias`；主要別名是 `Account.label`，額外別名則為繫結 |
| 資產定義 | 規範的 `AssetDefinitionId` Base58 位址 | `name#domain.dataspace` 或 `name#dataspace` | 與資產定義繫結的 `AssetDefinitionAlias` |
| 合約 | 規範的 Bech32m `ContractAddress` | `name::domain.dataspace` 或 `name::dataspace` | 與已部署合約位址繫結的 `ContractAlias` |
| 網域名稱 | `domain.dataspace` 形式的 `DomainId` | `domain.dataspace` | SNS `domain` 命名空間記錄 |
| 資料空間名稱 | 目前有效的 SORA Nexus 目錄中的數值 `DataSpaceId` | 資料空間別名，例如 `universal` 或 `paynet` | SNS 的 `dataspace` 命名空間記錄，加上目前有效的資料空間目錄 |

帳戶別名是面向使用者的帳戶名稱。帳戶更換金鑰後別名仍然有效，因為別名會透過世界狀態索引與帳戶更換金鑰記錄，指向目前有效的帳戶 ID。帳戶別名是向 SNS（SORA 名稱服務）租用的，有一定的期限。下列指令用於管理別名：

| 指令 | 用途 |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | 以您同意的價格，在一個步驟中租用別名並將其繫結至帳戶 |
| `RenewAliasLease` | 在租期結束之前延長租期 |
| `ConfigureAliasAutoRenew` | 讓帳本自動續租 |
| `RebindAccountAlias` | 將您持有的別名指向其他帳戶 |
| `CompareAndSetPrimaryAccountAlias` | 在目前值仍符合預期時，選擇帳戶的主要別名 |

以 `FindAccountByAlias` 或 `FindAliasesByAccountId` 讀取別名。

資產別名所命名的是資產定義，而不是個別帳戶的餘額。資產別名與合約別名是從易讀名稱到現有規範目標的直接繫結。資產別名以 `SetAssetDefinitionAlias` 設定；別名的名稱區段必須與資產定義的 `name` 相符。合約別名以 `SetContractAlias` 設定；別名的資料空間必須與合約位址中編碼的資料空間相符。兩種繫結都可以帶有 `lease_expiry_ms`；到期後，待 369 小時的寬限期結束，它們就會停止解析，並從世界狀態索引中清除。

域名沒有單獨的 `DomainAlias`物件.一個域名識別符號已經是一個資料空間合格的名字,如`payments.universal`. SNS 追蹤租所有權在 `domain`名稱空間中的域名和`dataspace`名稱空間中的資料空間別名.保留的 `universal`資料空間別必須保持定義.

## 相關文件 {#related-docs}

| 主題 | 參閱頁面 |
| -------------------------------------- | ------------------------------------------- |
| 網域 | [網域](/zh-hant/blockchain/domains.md) |
| 帳戶 | [帳戶](/zh-hant/blockchain/accounts.md) |
| 資產 | [資產](/zh-hant/blockchain/assets.md) |
|NFT| [NFT](/zh-hant/blockchain/nfts.md) |
| 現實世界資產 | [現實世界資產](/zh-hant/blockchain/rwas.md) |
| 中繼資料 | [中繼資料](/zh-hant/blockchain/metadata.md) |
| 註冊與移轉指令 | [指令](/zh-hant/blockchain/instructions.md) |
| 執行階段權限 | [權限](/zh-hant/blockchain/permissions.md) |
| 命名規則 | [命名慣例](/zh-hant/reference/naming.md) |
