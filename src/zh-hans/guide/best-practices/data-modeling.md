---
translation_locale: zh-hans
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 数据建模 {#data-modeling}

账本数据应围绕所有权、转移行为、权限边界和查询模式建模。选择能够支持可审计性和确定性执行的最小链上表示。

## 域与账户 {#domains-and-accounts}

- 使用域来表示管理边界和策略边界。保持域名称稳定，因为它们会出现在账户别名和资产别名中。账户 ID 不包含域。
- 避免让单个账户承担互不相关的多种职责。为用户、服务、触发器、运维人员和费用赞助方分别使用独立的账户。
- 在配置和测试中使用规范的账户标识符和域标识符。经过规范解析后，Iroha 名称区分大小写。
- 使测试身份和生产身份在名称、域和配置文件路径上有明显区别。

参见[域](/zh-hans/blockchain/domains.md)、[账户](/zh-hans/blockchain/accounts.md)和[命名约定](/zh-hans/reference/naming.md)。

## 资产与 NFT {#assets-and-nfts}

- 对同质化余额和可转移的数量使用数值资产。
- 对具有唯一所有者的记录使用 NFT 或特定于业务领域的对象。
- 避免只在元数据中记录承载价值的状态。资产和 NFT 提供生命周期事件、转移语义和权限检查，而元数据不提供这些功能。
- 在向应用程序开放资产之前，确定其精度、供应策略、发行方职责以及销毁和铸造的授权账户。

参见[资产](/zh-hans/blockchain/assets.md)、[NFT](/zh-hans/blockchain/nfts.md) 和 [RWA](/zh-hans/blockchain/rwas.md)。

## 元数据 {#metadata}

- 使用元数据存储账本对象的紧凑属性，例如标签、集成 ID、策略标志、哈希值、URI 或内容寻址引用。
- 保持元数据键稳定，并为其编写文档。如果在客户端已依赖键名之后再更改它们，就会产生迁移问题。
- 不要将大型文档、日志、用户私密数据或频繁变化的应用程序状态直接存储在元数据中。
- 如果元数据指向链下数据，存储可验证的引用，例如内容哈希、URI、SoraFS 路径、清单引用或紧凑的承诺。

参见[元数据与账本存储方案选择](/zh-hans/guide/configure/metadata-and-store-assets.md)和[元数据](/zh-hans/blockchain/metadata.md)。

## 按模型划分的权限 {#permissions-by-model}

- 围绕业务操作设计角色，而不是为了实现上的方便。以工作职责或服务命名的角色，比以宽泛的技术能力命名的角色更易于审计。
- 将权限令牌的范围限定为能够满足工作流的最小对象。
- 将铸造、销毁、对等节点管理、执行器变更、触发器管理和元数据变更的权限视为影响重大的权限。
- 在上线前决定由谁持有网络范围的权限。在默认执行器下，其中一些权限只能由创世区块授予，包括 `CanManagePeers`、`CanManageRoles` 和 `CanUpgradeExecutor`。
- 为临时权限添加明确的撤销流程和轮换流程。

参见[权限](/zh-hans/blockchain/permissions.md)和[权限令牌](/zh-hans/reference/permissions.md)。

## 查询设计 {#query-shape}

- 选择能够支持应用程序最常用查询的标识符和元数据键。
- 对宽泛的结果集进行分页，并避免设计出在普通操作中需要无限制地扫描整个账本的用户界面。
- 如果将链下索引用于关键的应用程序行为，应确保始终能够根据账本数据和事件重建这些索引。
