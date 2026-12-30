---
translation_locale: zh-hans
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Iroha 特殊指令 {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

在介绍 [Iroha 的工作原理](/zh-hans/blockchain/iroha-explained)时，我们提到 Iroha 特殊指令（ISI）会更改世界状态。智能合约也通过相同的指令更改世界状态。如果你已经阅读本教程中针对特定语言的指南，那么你已经见过几条指令：`Register<Account>` 和 `Mint<Quantity, Asset>`。

本页说明大多数应用使用的指令。[指令参考](/zh-hans/reference/instructions.md)列出每一条指令，并说明网络默认接受其中哪些指令。

| 指令 | 说明 |
| --------------------------------------------------------- | ------------------------------------------------ |
| [注册/注销](#un-register) | 为区块链上的新实体赋予 ID。 |
| [Mint/Burn](#mint-burn) | 铸造/销毁数值资产或触发器重复次数。 |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | 更新区块链对象的元数据。 |
| [SetParameter](#setparameter) | 设置全链参数。 |
| [Grant/Revoke](#grant-revoke) | 授予或移除权限和角色。 |
| [Transfer](#transfer) | 转移所有权或资产价值。 |
| [原生托管与资产锁定](#native-escrow-and-asset-locks) | 将数值资产锁定在协议保管之下。 |
| [金融指令](#financial-instructions) | 结算交易、管理债券和回购协议，以及设置限额。 |
| [原子隐私结算](#atomic-private-settlement) | 治理机密池和原子结算包。 |
| [ExecuteTrigger](#executetrigger) | 执行触发器。 |
| [Log/Custom/Upgrade](#other-instructions) | 记录日志、扩展或升级运行时行为。 |

我们先概述 Iroha 特殊指令：每条指令可以针对哪些对象调用，以及每种对象可以使用哪些指令。

## 概述 {#summary}

每条指令都列出了可以对其运行该指令的对象。例如，转移指令的各个变体涵盖可拥有的账本对象和数值资产，而铸造涵盖数值资产和触发器重复次数。

某些指令要求你指定一个目标。例如，如果你要转移资产，就始终需要指定将这些资产转移到哪一个账户。而另一方面，当你要注册某个对象时，你唯一需要提供的就是想要注册的那个对象本身。

| 指令 | 对象 | 目标 |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | 普通域、数据空间别名和账户别名的设置 | |
| [注册/注销](#un-register) | 账户、资产定义、NFT、角色、触发器、对等节点；移除域 | |
| [Mint/Burn](#mint-burn) | 数值资产、触发器重复次数 | 账户或触发器 |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | 具有[元数据](./metadata.md)的对象：域、账户、资产定义、NFT、RWA、触发器 | |
| [SetParameter](#setparameter) | 链参数 | |
| [Grant/Revoke](#grant-revoke) | [角色、权限令牌](/zh-hans/blockchain/permissions.md) | 账户或角色 |
| [Transfer](#transfer) | 域、资产定义、数值资产、NFT | 账户 |
| [原生托管与资产锁定](#native-escrow-and-asset-locks) | 数值资产托管、资产锁定、条件托管 | 买方、目标账户或争议分配 |
| [金融指令](#financial-instructions) | 结算分支、债券、回购协议、资产转移控制 | 账户 |
| [原子隐私结算](#atomic-private-settlement) | 限定于单条路由的机密池、策略轮换、已最终确认的结算包和中止标记 | |
| [ExecuteTrigger](#executetrigger) | 触发器 | |
| [Log/Custom/Upgrade](#other-instructions) | 日志、执行器特定的载荷、执行器升级 | |

也可以换一个角度来看 ISI，即按它们涉及的账本对象划分：

| 目标 | 指令 |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| 账户 | 注册/注销账户、接收资产、更新账户元数据、授予/撤销权限和角色 |
| 域 | 确保域设置完成、注销域、转移域所有权、更新域元数据 |
| 资产定义 | 注册/注销定义、转移所有权、更新元数据 |
| 资产 | 铸造/销毁数值数量、转移数值数量 |
| 托管 | 开启、接受、标记已付款、释放、取消、提出争议、裁决、作出认证声明、支取原生保管记录或使其过期 |
| NFT | 注册/注销 NFT、转移所有权、更新元数据 |
| RWA | 注册批次、转移数量、暂扣/释放、冻结/解冻、赎回、合并、更新元数据和控制设置 |
| 触发器 | 注册/注销、铸造/销毁触发器重复次数、执行触发器、更新触发器元数据 |
| 世界 | 注册/注销对等节点和角色、设置参数、升级执行器 |

## CLI 示例 {#cli-examples}

本页示例使用 `iroha` 二进制文件和[本地网络](/zh-hans/get-started/launch-iroha.md)的客户端配置：

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

每个提交交易的命令都需要 `--fee-payer`。值 `authority` 表示由签名账户支付费用。将下面的占位符替换为你的网络中的值：

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

要在公共 Taira 测试网上运行这些示例，先使用 Taira 客户端配置，并领取测试网 XOR。参见[在 Taira 上获取测试网 XOR](/zh-hans/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)。

## EnsureAlias {#ensurealias}

`EnsureAlias` 用于创建域及其 Sora Name Service（SNS）租约。它以声明方式绑定确切的数据空间、所有者、租期和报价保护，然后以原子方式创建或修复全部所需状态。使用需要身份验证的 `POST /v1/aliases/setup/plan` 端点，或对应的 CLI 工作流：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

意图和计划不含任何机密信息，但应用步骤会使用所配置的账户签署并提交一笔普通交易。计划与其网络、授权账户、实时状态锚点和截止时间绑定；切勿在另一个网络上重复使用。

## 注册/注销 {#un-register}

注册和注销是用于为区块链上的新实体赋予 ID 的指令。

所有可以注册的对象都同时是 `Registrable` 和 `Identifiable`，但并非所有 `Identifiable` 的对象都是 `Registrable`。大多数对象可以直接注册，但在某些情况下，区块链中的表示包含的数据要多得多。出于安全和性能考虑，我们对这类数据结构使用构建器（例如 `NewAccount`），而对等节点注册有专用的持有证明指令。一般来说，所有可以注册的对象也都可以注销，但这并不是一成不变的规则。

你可以注册账户、资产定义、NFT、对等节点、角色和触发器。域设置使用 `EnsureAlias`；原始的 `Register::Domain` 载荷仅供创世区块/引导使用。对等节点注册使用 `RegisterPeerWithPop`，它携带对等节点密钥的持有证明。查看我们的[命名约定](/zh-hans/reference/naming.md)，了解对实体名称的限制。

RWA 批次通过专用的 `RegisterRwa` 指令创建。没有 `UnregisterRwa` 指令；使用 `RedeemRwa` 核销所代表的数量。默认执行器会拒绝 RWA 指令，因此网络必须安装允许这些指令的执行器。参见[现实世界资产](/zh-hans/blockchain/rwas.md)。

::: info

任何已注册的账户都可以注册另一个账户。账户首次收到资产时，Iroha 也可以创建该账户。是否创建、一笔交易可以创建多少个账户，以及收取什么费用，都由网络的账户准入策略决定。参见[账户](/zh-hans/blockchain/accounts.md)。

:::

::: info

要添加不属于最初受信任对等节点集合的对等节点，需要注册它。

:::

使用特定语言的指南注册区块链对象：

| 语言 | 指南 |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | 使用 [Iroha CLI](/zh-hans/get-started/operate-iroha-via-cli.md) 设置域并注册账户和资产。 |
| Rust | 使用 [Rust 教程](/zh-hans/guide/tutorials/rust.md)。 |
| Kotlin/Java | 使用 [Kotlin/Java 教程](/zh-hans/guide/tutorials/kotlin-java.md)。 |
| Python | 使用 [Python 教程](/zh-hans/guide/tutorials/python.md)。 |
| JavaScript/TypeScript | 使用 [JavaScript/TypeScript 教程](/zh-hans/guide/tutorials/javascript.md)。 |

规划并应用普通的域设置，然后在不再需要该域时将其注销：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

注册和注销账户。要注销 `BOB`，签名者需要具有针对该账户的 `CanUnregisterAccount` 权限，该权限可以由 `BOB` 授予；参见[注册与权限](/zh-hans/blockchain/accounts.md#registration-and-permissions)：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

注册和注销资产定义。只有域的所有者才能在该域中注册定义：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

注册和注销 NFT。NFT 注册从标准输入读取其内容 JSON：

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

注册和注销角色：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

注册和注销触发器。注册触发器需要已编译的 IVM 字节码或序列化的指令列表。本示例使用 CLI 构建一条 `Log` 指令，并通过管道将其传给触发器注册命令。该触发器每小时触发一次，共 24 次：

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

注册和注销对等节点。签名者需要 `CanManagePeers`，该权限只能由创世区块授予；生成的本地网络不包含该权限。如果你还没有 BLS 密钥和 PoP，使用 `kagami` 生成：

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## 铸造/销毁 {#mint-burn}

铸造和销毁可以针对数值资产，也可以针对重复次数有限的触发器。资产定义规定其资产可以铸造的次数：不限次数、一次、固定次数，或完全不可铸造。

资产定义的所有者可以向任何账户铸造资产，持有[铸造权限](/zh-hans/reference/permissions.md)的账户也可以。持有余额的账户、定义的所有者，或具有销毁权限的账户可以销毁资产。资产数量不能为负，因此你永远不可能持有 `$-1.0` 的资产，也不能通过销毁负数数量来实现铸造。

使用特定语言的指南铸造区块链资产：

- [CLI](/zh-hans/get-started/operate-iroha-via-cli.md)
- [Rust](/zh-hans/guide/tutorials/rust.md)
- [Kotlin/Java](/zh-hans/guide/tutorials/kotlin-java.md)
- [Python](/zh-hans/guide/tutorials/python.md)
- [JavaScript/TypeScript](/zh-hans/guide/tutorials/javascript.md)

以下是销毁资产的示例：

- [CLI](/zh-hans/get-started/operate-iroha-via-cli.md)
- [Rust](/zh-hans/guide/tutorials/rust.md)

铸造和销毁数值资产：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

铸造和销毁触发器重复次数：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## 转移 {#transfer}

转移会在账户之间移动所有权或价值。通用转移变体涵盖域、资产定义、数值资产和 NFT。RWA 数量的移动使用专用的 `TransferRwa` 和 `ForceTransferRwa` 指令，参见[现实世界资产](/zh-hans/blockchain/rwas.md)。

账户可以转移自己的余额。要移动另一个账户持有的余额，则需要[转移权限](/zh-hans/reference/permissions.md)。参考使用 [CLI](/zh-hans/get-started/operate-iroha-via-cli.md) 或 [Rust](/zh-hans/guide/tutorials/rust.md) 转移资产的示例。

转移数值资产：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

转移域、资产定义和 NFT 的所有权：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## 原生托管与资产锁定 {#native-escrow-and-asset-locks}

原生托管指令将数值资产锁定在由账本管理的协议保管之下。它们用于交易市场式结算、通用资产锁定和条件支付。

交易市场托管使用 `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow`、`OpenEscrowDispute` 和 `ResolveEscrowDispute`。通用资产锁定使用 `OpenAssetLock`、`DrawdownAssetLock`、`CancelAssetLock` 和 `ExpireAssetLock`。条件托管使用 `OpenConditionalEscrow`、`AttestEscrowCondition` 和 `ExpireConditionalEscrow`。

CLI 没有针对这些 ISI 的带类型命令。使用带类型的 SDK 构建器或序列化的指令载荷，并参见[原生资产托管](/zh-hans/blockchain/escrow.md)，了解生命周期细节、权限、查询、事件和 Rust 示例。

## 金融指令 {#financial-instructions}

Iroha 为常见的金融工作流提供原生指令：

- `DvpIsi`、`PvpIsi` 和 `SettleAtomic` 在一个步骤中交换多笔余额：要么所有结算分支都转移，要么都不转移。
- `RepoIsi` 及其配套指令用于开启、检查和了结回购协议。
- `RegisterBond` 及其配套指令用于发行债券，并支付票息和赎回款。
- `SetAssetTransferAvailability`、`SetAssetTransferControl` 和 `SetAssetHoldingLimit` 让资产发行方可以暂停某个账户的转移，限制其每天、每周或每月的转出数量，或限制其余额上限。

每种指令的生命周期和授权方式参见[金融工具](/zh-hans/blockchain/financial-instruments.md)。

## 原子隐私结算 {#atomic-private-settlement}

受治理的原子隐私结算指令族独立于透明的 Native AMX。`ActivatePrivateSettlementPoolV1` 根据经过脱敏的治理投影和规范的来源承诺，建立一个限定于单条路由的机密池。`RegisterAtomicPrivateSettlementPrepareV1` 在各委员会投票提交已准备的结算包之前，锁定该结算包使用的状态。`FinalizeAtomicPrivateSettlementV1` 以原子方式应用一个完整的、经委员会认证的结算包，而 `AbortAtomicPrivateSettlementV1` 只发布由赞助方授权的公开终止标记。

`RotatePrivateSettlementPoolPolicyV1` 仅限隐私治理机制使用。它要求提供当前治理摘要的准确值，保留路由、池、资产绑定承诺、状态前沿、重放集合和已最终确认的回执，将公开修订号加一，并使用更新的审计方密钥纪元。轮换在其被纳入区块的高度激活，并且不能与同一路由/池的回执处于同一高度。公开的修订沿袭关系使轮换前最终确认的回执在重启后仍然有效，而对此类回执的完全相同的重放会被拒绝，且不会更改状态。如果池上已登记处于准备阶段的结算包，轮换会被拒绝。运维人员必须为已存储的胶囊保留旧的解密密钥，或者在销毁这些密钥之前，对胶囊的重新封装进行治理和测试。

在治理机制于每个数据空间中激活结算池之前，该路径不执行任何操作，而且尚未达到生产使用标准。配置、授权账户、审计、恢复和发布要求参见[运行跨数据空间的原子隐私结算](/zh-hans/get-started/atomic-private-settlement)。

## 授予/撤销 {#grant-revoke}

授予指令和撤销指令用于账户的[权限与角色](permissions.md)。

`Grant` 向账户授予单个权限或一组权限（即“角色”）。授予的权限一直有效，直到 `Revoke` 指令将其撤销，或者该权限所指的对象被注销。授予权限时务必谨慎。

授予和撤销账户的角色：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

授予和撤销权限令牌。权限命令从标准输入读取权限对象：

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

授予和撤销角色的权限：

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

这些指令更新对象的[元数据](/zh-hans/blockchain/metadata.md)。使用 `SetKeyValue` 插入或替换元数据条目，使用 `RemoveKeyValue` 删除条目。

元数据 `set` 命令从标准输入读取 JSON 值：

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

账户、资产定义、NFT、RWA 和触发器也可以使用相同的模式：

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` 更改由活动数据模型和执行器公开的全链参数。

在标准输入中传入一个参数 JSON 对象来设置参数。该对象指定参数组以及其中的一个参数。本示例将一个区块限制为最多 512 笔交易：

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

该指令用于执行[触发器](./triggers.md)。

只有按调用触发的触发器（即带有 `ExecuteTrigger` 过滤器的触发器）才能以这种方式执行。你可以传入一个 JSON 对象作为参数：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## 其他指令 {#other-instructions}

Iroha 还为运行时和执行器的集成提供了较低层的指令：

- `Log`：在执行期间输出一条日志记录
- `CustomInstruction`：携带执行器特定的 JSON 载荷。默认执行器只接受其自身的多签载荷。
- `Upgrade`：安装编译为 IVM 字节码的[执行器](/zh-hans/blockchain/permissions.md#runtime-validators)。账户需要 `CanUpgradeExecutor`。

使用 ping 辅助命令提交一条 `Log` 指令：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

针对你安装的执行器，以序列化的 `InstructionBox` 形式提交自定义指令。载荷的结构由执行器决定，因此使用对应的 SDK 或执行器工具生成该指令：

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

使用已编译的 IVM 字节码文件升级执行器：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
