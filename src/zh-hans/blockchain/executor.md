---
translation_locale: zh-hans
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 执行器与权限策略 {#executor-and-permission-policy}

执行器决定每个账户可以做什么。交易中的每条指令以及每个查询，都要先经过执行器检查，账本才会运行。只要有一条指令被拒绝，整笔交易就会被拒绝。

本页说明受保护的操作如何进行、如何在授予权限与使用新执行器之间做出选择，以及替换执行器之前需要审查什么。关于权限模型本身，先阅读[权限](/zh-hans/blockchain/permissions.md)。

## 受保护的操作如何进行 {#how-a-protected-operation-works}

假设 Bob 想更改 Alice 账户的元数据：

1. Bob 签署一笔交易，其中包含针对 Alice 账户的 `SetKeyValue` 指令。
2. 执行器发现 Bob 不是该账户的所有者。它随后查找权限 `CanModifyAccountMetadata`，且该权限的载荷必须指定 Alice 的账户。
3. Bob 既没有直接获得该权限，也没有通过角色获得该权限。执行器拒绝该交易，不会发生任何更改。
4. Alice 签署一条 `Grant` 指令，将该权限授予 Bob。她可以这样做，因为她拥有该权限所指定的对象。
5. Bob 再次发送他的交易。执行器找到该权限，并允许该交易。
6. Alice 可以随时使用 `Revoke` 收回该权限。

以上步骤都没有更改执行器。Alice 更改的只是谁拥有权限。示例[权限与角色](/zh-hans/cookbook/permissions-and-roles.md)使用 CLI 和 Rust 执行这些步骤。

## 选择最小的更改 {#choose-the-smallest-change}

从此表的顶部开始，在第一个满足你需求的行停下：

| 你想要 | 使用 | 由谁决定 |
| --- | --- | --- |
| 允许一个账户多做一件事 | 带有权限令牌的 `Grant` | 对象的所有者，或该令牌的持有者 |
| 为多个账户提供相同的访问权限 | [角色](/zh-hans/blockchain/permissions.md#permission-groups-roles) | `CanManageRoles` 的持有者 |
| 要求某项操作由多人批准 | 持有该权限的[多签账户](/zh-hans/cookbook/multisig.md) | 账户成员，须达到法定人数 |
| 为自己的应用添加自己的规则 | 带有自定义权限的[合约](#let-a-contract-manage-access) | 合约的所有者 |
| 对资产设置限制 | [资产策略](/zh-hans/blockchain/assets.md) | 资产定义的所有者 |
| 更改整个网络允许的操作 | [新的执行器](#replace-the-executor) | `CanUpgradeExecutor` 的持有者 |

如果规则已经存在，只有账户名单发生变化，授予权限就足够了。如果规则是新的，但只适用于对某个合约的调用，使用合约就足够了。只有当网络必须对所有人改变拒绝或允许指令的方式时，才需要新的执行器。

## 让合约管理访问权限 {#let-a-contract-manage-access}

合约可以定义自己的权限并授予这些权限。在此示例中，任何人都可以加入俱乐部，但只有会员可以进入：

<<< @/public/examples/contracts/club.ko{kotodama}

这里有两个账户执行操作，它们各自需要自己的权利：

- **调用方。** `authorize(Member)` 使网络检查调用方是否持有该合约的 `Member` 权限。没有该权限，函数就不会运行。
- **合约。** 对账本的更改由合约自己的账户执行，而不是由调用方执行。要授予 `Member`，该账户自身必须持有 `Member`。合约的所有者在部署后将其授予该账户一次。

`Member` 只对此合约有效。它不提供对资产、账户或其他合约的访问权限，因此合约中的错误无法削弱网络的规则。如何进行该授予，参见[智能合约](/zh-hans/blockchain/smart-contracts.md)。

## 替换执行器 {#replace-the-executor}

网络启动时使用内置执行器。它是 `iroha3d` 的一部分，根据[权限令牌](/zh-hans/reference/permissions.md)检查每条指令。在创世区块中，`"executor": null` 表示选择内置执行器。

你自己的执行器是为 Iroha 虚拟机（IVM）编写的程序。它可以包含在创世区块中，也可以由持有 `CanUpgradeExecutor` 的账户稍后使用 `Upgrade` 指令安装。

::: danger 你的程序会取代内置的权限检查

升级之后，节点只询问你的程序某条指令是否被允许。针对 `CanTransferAsset`、`CanModifyAccountMetadata` 和大多数其他令牌的内置检查不再运行。如果一个程序始终回答“是”，每个账户就几乎可以做任何事情，包括转移他人的资产。

Iroha 仓库中的文件 `defaults/executor.to` 就是这样的程序。它仅供测试使用。切勿将它安装在承载价值的网络上。

:::

有少数规则属于节点本身，无论使用哪个执行器都保持有效：

- 托管和资产锁定的所有权规则
- 合约部署和合约权限的授权检查
- 账户别名和受保护查询的隐私检查。你的程序可以拒绝更多查询，但不能放行节点拒绝的查询

### 程序接收什么 {#what-the-program-receives}

节点运行同一个程序，但有三种用途：检查指令、检查查询，以及安装该程序本身。

| 用途 | 输入 | 预期结果 |
| --- | --- | --- |
| 检查指令 | 签名者、最新的区块头、指令 | 允许，或拒绝并给出原因 |
| 检查查询 | 签名者、最新的区块头、查询 | 允许，或拒绝并给出原因 |
| 安装 | 签名者、当前的区块头 | 新的数据模型（可选），或拒绝 |

该程序无法访问账本。它不能读取余额、角色或账户的权限。因此，它无法像内置执行器那样检查权限令牌。它适合只取决于签名者和指令内容的规则，例如“只有这些账户可以注册资产”。

该程序还必须遵守链上的[执行器限制](/zh-hans/reference/genesis.md)：`fuel`、`memory` 和 `execution_depth`。使用过多燃料的程序会以 `TooComplex` 拒绝指令。

::: info 工具的现状

Iroha 目前还没有用于完整执行器的编译器或 SDK。Kotodama 构建的是合约，而不是执行器。你必须自己生成 IVM 字节码及其 Norito 输入和输出。因此，大多数网络应保留内置执行器，并使用合约实现自己的规则。

:::

### 安装执行器 {#install-it}

先查看当前的权限、参数和指令：

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

然后使用持有 `CanUpgradeExecutor` 的账户安装新程序：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

该命令不等待结果。即使网络拒绝升级，它也会正常结束，不会报错。使用它输出的哈希值检查结果：

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

升级成功后，`tx status` 显示 `Applied`；升级被拒绝后，显示 `Rejected`。`tx get` 还会输出原因。

升级是一笔交易。如果安装失败，旧执行器保持有效。在以下情况下，网络会拒绝升级：

- 签名者不持有 `CanUpgradeExecutor`。此权限只能在创世区块中授予，因此要在创建网络之前决定由谁获得它。
- 仍有未了结的托管、资产锁定或类似义务。它们必须按照各方已接受的规则结束。
- 字节码无效、使用过多资源，或拒绝自身的安装。

### 风险 {#risks}

| 风险 | 应对措施 |
| --- | --- |
| 新程序允许的操作过多 | 使用没有任何权利的账户测试每一种指令 |
| 新程序拒绝的操作过多，包括下一次 `Upgrade` | 在测试网络上测试第二次升级。如果没有人能够升级，你就无法在链上修复规则 |
| 指令或令牌发生更改，导致应用停止工作 | 比较更改前后的数据模型，并通知应用团队 |
| 一个被盗的密钥就能更改网络的规则 | 仅将 `CanUpgradeExecutor` 授予多签账户 |
| 验证节点得出的结果不一致 | 程序必须在每个节点上给出相同的答案。绝不要依赖本地时间或随机性 |

没有任何指令可以恢复到内置执行器。将升级视为无法撤销的更改。

## 审查策略更改 {#review-a-policy-change}

对于新角色、合约权限和新执行器，使用相同的审查流程：

1. **用一句话写出规则。** 指明账户、操作和对象。
2. 从上面的表中**选择最小的更改**。
3. **让另一个人进行审查。** 审查者应获得源代码，而不仅仅是字节码，然后重新构建并比较哈希值。
4. **在[本地网络](/zh-hans/get-started/launch-iroha.md)上测试正反两种情况。** 证明预期的账户能够成功，而另一个账户会被拒绝。还要测试原有的操作。
5. **由多个签名者批准。** 记录他们所批准的哈希值。
6. 更改之后，**在链上读取结果**，并使用必须被拒绝的账户重复第 4 步的测试。
7. **监视事件。** 订阅[执行器、角色和权限事件](/zh-hans/blockchain/filters.md)，这样任何人都无法在不被发现的情况下更改策略。

## 相关页面 {#related-pages}

- [权限](/zh-hans/blockchain/permissions.md) — 令牌、角色，以及谁可以授予它们
- [权限令牌参考](/zh-hans/reference/permissions.md) — 每个令牌及其载荷
- [指令参考](/zh-hans/reference/instructions.md#availability) — 内置执行器允许哪些指令
- [治理](/zh-hans/blockchain/governance.md) — 网络如何批准更改
- [权限与角色](/zh-hans/cookbook/permissions-and-roles.md) — 附带命令的示例
