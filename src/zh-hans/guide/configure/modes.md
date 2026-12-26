---
translation_locale: zh-hans
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 公有链与私有链 {#public-and-private-blockchains}

Iroha 可以在多种配置下运行。作为自己网络的管理员，你可以决定由哪个执行器和哪种权限策略来确定交易是否被接受。

常见的配置方案是*私有*许可制网络和更开放的*公共*网络。两者都通过创世状态和执行器策略进行配置，而不是通过不同的节点二进制文件。

下面概述这两种使用场景的主要区别。

## 权限 {#permissions}

在*公有*区块链中，大多数账户拥有相同的一组权限。在*私有*区块链中，每个账户只获得明确授予它的权限。

::: info

更多详情参见[关于权限的专门章节](/zh-hans/blockchain/permissions.md)。

:::

## 对等节点 {#peers}

*公有*区块链通常以 `npos` 模式运行，由选举从已质押的候选人中选出验证节点。*私有*区块链通常以 `permissioned` 模式运行，创世区块中列出的验证节点保持固定。

::: info

更多详情参见[对等节点管理](peer-management.md)。

:::

## 注册账户 {#registering-accounts}

根据你设置[创世区块（`genesis.json`）](genesis.md)的方式，注册账户的流程可能是以下两种之一。要理解原因，我们先来谈谈权限。

所选的执行器定义适用哪些权限检查。你可以在创世区块中授予默认的[权限令牌](/zh-hans/blockchain/permissions.md)，以构建由管理员管理的私有网络或更开放的网络。一旦这些权限生效，注册账户的流程就会有所不同。

公开注册策略和私有注册策略通常有所不同：

- *公开*注册策略接受任何符合资格的用户提交的账户注册[^1]。默认执行器就是这样工作的：任何能够支付交易费用的已注册账户都可以注册另一个账户。

- *私有*注册策略可以授权一个账户或一个智能合约提交注册。自定义策略可以将注册限制在某个时间窗口内。它还可以要求提交者花费一枚代币，而该代币的供应量是固定的，因为没有任何授权账户具有继续铸造的权限。

`Register<Account>` 指令始终来自一个已经存在的账户。要限制谁可以提交该指令，安装自定义执行器。

::: info

公有模式和私有模式是对执行器策略和创世策略的选择。两者使用相同的节点二进制文件。在运行开放网络之前，审查所选的执行器和创世权限。

:::

关于 `Register<Account>` 指令的更多详情，参见[指令](/zh-hans/blockchain/instructions.md#un-register)部分。

[^1]: `Register<Account>` 为规范的、不含域的 `AccountId` 创建账本状态；域路由和别名单独管理。
