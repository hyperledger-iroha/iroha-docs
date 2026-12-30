---
translation_locale: zh-hans
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# 数据模型 {#data-model}

Iroha 将账本状态存储在 `World` 中。本页介绍账本保存哪些对象、这些对象如何相互引用，以及便于阅读的别名如何与确切的标识符对应。其首个发布版本的数据模型使用以下规范身份和实体：

- 域名具有数据空间资格,例如 `payments.universal`
- 账户是规范的，并且不含域；账户 ID 由账户控制器派生
- 资产定义有名称，也可以有所属域，但其规范文本地址是不透明的 Base58 标识符
- 资产是账户针对特定资产定义持有的余额，可以适用于整个账本，也可以按数据空间分别持有
- NFT 是具有唯一所有者的记录，带有由域限定的 ID 和元数据内容
- RWA 是使用生成 ID 的批次，代表链下资产，并带有当前所有者、数量、来源信息、元数据、暂扣、冻结和生命周期控制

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

## 示例 {#example}

在 Iroha 3 网络中，`wonderland.universal` 是 `universal` 数据空间中的一个域。本示例中的规范账户由其密钥或策略控制，并编码为不含域的 I105 账户 ID。`alice@wonderland.universal` 等便于阅读的标签是绑定到这些 ID 的独立别名。名为 `rose` 的资产定义属于 `wonderland.universal`。其规范 ID 是一个 Base58 地址，交易中携带的就是该地址。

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

## 别名 {#aliases}

别名是在规范账本标识符之上提供的面向用户的名称。它们适用于 API、CLI、钱包和区块浏览器等边界，但严格的账本字段中存储的稳定标识符仍然是规范 ID。

| 目标 | 规范目标 | 别名字面量 | 底层模型 |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| 用户账户 | 不含域的 `AccountId`，编码为 I105 地址 | `name@domain.dataspace` 或 `name@dataspace` | `AccountAlias`；主别名是 `Account.label`，其他别名是绑定 |
| 资产定义 | 规范的 `AssetDefinitionId` Base58 地址 | `name#domain.dataspace` 或 `name#dataspace` | 绑定到资产定义的 `AssetDefinitionAlias` |
| 合约 | 规范的 Bech32m `ContractAddress` | `name::domain.dataspace` 或 `name::dataspace` | 绑定到已部署合约地址的 `ContractAlias` |
| 域名称 | `domain.dataspace` 形式的 `DomainId` | `domain.dataspace` | SNS `domain` 命名空间记录 |
| 数据空间名称 | 当前有效的 SORA Nexus 目录中的数值 `DataSpaceId` | 数据空间别名，例如 `universal` 或 `paynet` | SNS 的 `dataspace` 命名空间记录，加上当前有效的数据空间目录 |

账户别名是面向用户的账户名称。由于别名通过世界状态索引和账户密钥更换记录指向当前有效的账户 ID，因此更换账户密钥后别名仍然有效。账户别名从名称服务 SNS（SORA Name Service）租用，有期限限制。以下指令用于管理别名：

| 指令 | 用途 |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | 以你同意的价格，一步完成别名租用并将其绑定到账户 |
| `RenewAliasLease` | 在租期结束之前延长租期 |
| `ConfigureAliasAutoRenew` | 让账本自动续租 |
| `RebindAccountAlias` | 将你持有的别名指向另一个账户 |
| `CompareAndSetPrimaryAccountAlias` | 选择账户的主别名，前提是它仍为你预期的值 |

使用 `FindAccountByAlias` 或 `FindAliasesByAccountId` 读取别名。

资产别名命名的是资产定义，而不是单个账户余额。资产别名和合约别名是从便于阅读的名称到现有规范目标的直接绑定。资产别名通过 `SetAssetDefinitionAlias` 设置；别名的名称部分必须与资产定义的 `name` 一致。合约别名通过 `SetContractAlias` 设置；别名的数据空间必须与合约地址中编码的数据空间一致。两种绑定都可以带有 `lease_expiry_ms`；过期后，当 369 小时的宽限期结束时，它们将停止解析，并从世界状态索引中清除。

域名没有单独的 `DomainAlias`对象.一个域名标识符已经是一个数据空间合格的名字,如`payments.universal`. SNS 追踪租所有权在 `domain`命名空间中的域名和`dataspace`名称空间中的数据空间别名.保留的 `universal`数据空间别必须保持定义.

## 相关文档 {#related-docs}

| 主题 | 参见 |
| -------------------------------------- | ------------------------------------------- |
| 域 | [域](/zh-hans/blockchain/domains.md) |
| 账户 | [账户](/zh-hans/blockchain/accounts.md) |
| 资产 | [资产](/zh-hans/blockchain/assets.md) |
|NFT| [NFT](/zh-hans/blockchain/nfts.md) |
| 现实世界资产 | [现实世界资产](/zh-hans/blockchain/rwas.md) |
| 元数据 | [元数据](/zh-hans/blockchain/metadata.md) |
| 注册指令和转移指令 | [指令](/zh-hans/blockchain/instructions.md) |
| 运行时权限 | [权限](/zh-hans/blockchain/permissions.md) |
| 命名规则 | [命名规则](/zh-hans/reference/naming.md) |
