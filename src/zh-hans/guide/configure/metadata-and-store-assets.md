---
translation_locale: zh-hans
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 元数据与账本存储方案选择 {#metadata-and-ledger-storage-choices}

Iroha 3 数据模型没有用于任意键值数据的单独 `Store` 资产类型。使用以下存储方案。

## 元数据 {#metadata}

对于属于某个账本对象的小型 JSON 字段，使用[元数据](/zh-hans/blockchain/metadata.md)：

- 显示名称和标签
- 集成 ID
- 小型策略标志
- 指向较大载荷的哈希值、URI、CID 或 SoraFS 路径

元数据是世界状态的一部分，并与拥有它的对象一起返回。保持键稳定、值紧凑、权限明确。不要将大型文档、日志或频繁变化的应用状态直接存储在元数据中。

## 数值资产与 NFT {#numeric-assets-and-nfts}

当状态承载价值时，使用[资产](/zh-hans/blockchain/assets.md)和 [NFT](/zh-hans/blockchain/nfts.md)：

- 对于同质化余额，使用数值资产
- 对于具有唯一所有者的记录，使用 NFT
- [RWA](/zh-hans/blockchain/rwas.md) 和其他特定领域的对象（如果活动数据模型公开了它们）

资产和 NFT 有自己的 ID、生命周期事件、转移行为和权限检查。当所有权、稀缺性或转移历史很重要时，它们比元数据更合适。

## 链下数据 {#off-chain-data}

对于大型载荷或可变载荷，使用链下存储。只在链上存储稳定的引用，例如：

- 内容哈希值
- 一 URI
- SoraFS 路径或清单引用
- 应用证明所使用的紧凑承诺

这样既能保持世界状态视图（WSV）较小，又能让应用程序验证链下载荷与链上引用是否匹配。

## 选择存储位置 {#choosing-a-location}

使用以下经验法则：

- 如果它是账本对象的紧凑属性，使用元数据。
- 如果它承载价值或可以转移，将其建模为资产、NFT 或特定领域的对象。
- 如果它体积庞大、频繁变化或仅供应用私有使用，将其存储在 WSV 之外，并在链上放置可验证的引用。

元数据权限参见[权限令牌](/zh-hans/reference/permissions.md)。
