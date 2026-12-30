---
translation_locale: zh-hans
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# 世界 {#world}

`World` 是包含其他实体的全局实体。查询可以读取的一切和指令可以更改的一切都在其中。本页说明 `World` 包含什么、已提交的区块如何更改它，以及对等节点如何存储区块并在重启后重建状态。`World` 包括：

- 链上参数，例如区块和交易限制
- 已注册的对等节点和共识计划
- 已注册的域
- 已注册的[账户](/zh-hans/blockchain/accounts.md)及其别名
- [资产定义、余额](/zh-hans/blockchain/assets.md)、[NFT](/zh-hans/blockchain/nfts.md) 和 [RWA](/zh-hans/blockchain/rwas.md)
- 已注册的[触发器](/zh-hans/blockchain/triggers.md)
- 已注册的[角色](/zh-hans/blockchain/permissions.md#permission-groups-roles)
- 已注册的[权限令牌定义](/zh-hans/blockchain/permissions.md#permission-tokens)
- 所有账户的权限令牌
- [当前生效的运行时执行器](/zh-hans/blockchain/permissions.md#runtime-validators)

注册或注销域、对等节点或角色时，`World` 是注册或注销[指令](/zh-hans/blockchain/instructions.md)的目标。

## 世界状态视图（WSV） {#world-state-view-wsv}

世界状态视图是当前区块链状态在内存中的表示。它包括 `World`、已提交区块的哈希值、交易索引和当前的验证节点委员会。完整的区块载荷由 Kura 提供，而不是作为可变的 WSV 数据重复存储。

WSV 是供查询读取并由区块执行更改的状态。它本身并不是持久的事实来源。持久的历史记录存储在 [Kura](#kura-storage) 中；WSV 可以根据 Kura 区块重建，也可以从状态快照加载，然后通过重放较新的 Kura 区块追上进度。

### WSV 跟踪的内容 {#what-the-wsv-tracks}

WSV 的范围比 `World` 对象更广。实际上，它包含：

- `World`：参数、对等节点、域、账户、资产、NFT、角色、权限、触发器、执行器数据，以及其他已注册的数据模型对象
- 已提交区块的哈希值和最新的已提交高度
- 供查询和回执使用的交易到区块的索引
- 共识使用的当前提交拓扑和前一个提交拓扑
- 从已提交区块派生的内存索引，例如数据可用性承诺、回执游标、固定意图和查询投影标记
- 确定性区块执行所需的运行时配置快照，例如密码学、治理、处理流程、内容、结算及 SORA Nexus 设置

查询通常会获得这些结构的只读 `StateView`。视图是供查询执行使用的一致快照；它不允许直接更改 WSV。

### WSV 如何变化 {#how-the-wsv-changes}

WSV 更改在提交之前会先暂存。区块执行会创建一个区块范围的状态覆盖层，每笔被接受的交易都在交易范围的覆盖层中应用其指令。这些交易调用的数据触发器在同一区块上下文中运行。时间触发器在应用该区块的交易效果之后进行评估。

共识提交区块后，对等节点严格按照高度顺序应用区块：

1. 它准备新状态。通常，它会复用投票前计算出的结果；否则，它会再次执行该区块。
2. 它将自己的结果与 Commit 证书中的结果进行比较。
3. 它将区块及其证书持久写入 Kura。
4. 它在一个步骤中提交暂存的 WSV 更改，因此读取方永远不会观察到只提交了一部分的区块。

如果对等节点自己的结果与经过认证的结果不同，它会停止，而不是应用该区块。此时 `iroha ops sumeragi status` 会报告 `apply_diverged`。常见原因是状态损坏或软件构建版本不同。

对共识至关重要的规则是：对等节点必须根据相同的已提交区块得到相同的 WSV。直接在本地编辑 WSV 数据会绕过指令，并导致对等节点在验证或重放时产生分歧。

### 启动与重放 {#startup-and-replay}

启动时，Iroha 首先初始化 Kura，并获知已存储的区块高度。然后，它尝试加载状态快照。如果没有可用的快照，Iroha 会创建初始状态，并重放 Kura 中已提交的区块。如果快照有效但落后于 Kura，则只重放缺失的高度范围。

重放会检查每个已存储的区块及其 Commit 证书，执行该区块，并将结果与经过认证的结果进行比较。这意味着 Kura 是 WSV 的恢复途径，而快照是一种优化手段，可避免重放整条链。

默认情况下，对等节点每 10 分钟将一个已签名的快照写入 [`snapshot.store_dir`](/zh-hans/reference/peer-config/params.md#param-snapshot-store-dir)。

::: info 快照需要带键状态承诺

只有在已通过受治理的运行时升级采用带键状态承诺 `iroha.keyed-state.radix-blake3.v1` 的网络上，对等节点才能从快照启动。在其他网络上，对等节点会忽略包含数据的快照，并从创世区块开始重放整条链，因此链越长，重启所需的时间也越长。

:::

## Kura 存储 {#kura-storage}

*Kura* 是 Iroha 的持久区块存储。它存储已签名的区块和恢复元数据，但不存储 WSV 的第二份可变副本。

Kura 存储的根目录为 [`kura.store_dir`](/zh-hans/reference/peer-config/params.md#param-kura-store-dir)。在该根目录中，全局链和每条认证通道都有自己的文件：

| 路径 | 用途 |
| --- | --- |
| `blocks/canonical/blocks.data` | 连续存放、采用 Norito 帧结构的已签名区块，每个区块都附带其 Commit 证书。 |
| `blocks/canonical/blocks.index` | 固定大小的 `(start, length)` 条目，将区块高度映射到 `blocks.data` 中的字节。 |
| `blocks/canonical/blocks.hashes` | 按高度排列的区块哈希值，用于快速查找和启动验证。 |
| `blocks/canonical/blocks.count.norito` | 持久的提交标记，记录有多少个区块索引条目可以安全使用。 |
| `blocks/canonical/da_blocks/` | 被逐出的区块载荷；在强制执行磁盘预算、将旧区块体移出热文件时，保存在 `blocks.data` 之外。 |
| `blocks/canonical/pipeline/sidecars.norito` 和 `sidecars.index` | 以区块高度为键的流水线恢复附属文件。 |
| `lanes/<instance>/` | 一个[通道](/zh-hans/blockchain/lanes-and-dataspaces.md)化身的已认证区块，每个通道高度对应一个文件。 |

有两个目录与 Kura 根目录并列，而不在其内部：

| 路径 | 用途 |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | 对等节点已接受但尚未应用的区块体。 |
| `<store_dir>-sumeragi-records/` | 记录该验证节点已签名内容的安全记录。将其排除在备份之外，且切勿复制；参见[视图更换与恢复](/zh-hans/blockchain/consensus.md#view-changes-and-recovery)。 |

Kura 为整条链在内存中保存一个紧凑的向量：每个高度都有区块哈希值，并可以选择保存区块体。创世区块始终保留在缓存中，最近的 [`kura.blocks_in_memory`](/zh-hans/reference/peer-config/params.md#param-kura-blocks-in-memory) 个非创世区块也会将区块体保留在内存中。较旧的区块体会从内存中移除，并在需要时从 Kura 文件重新加载。

初始化期间，默认的 `strict` 模式会验证每个已存储的区块及其与父区块的链接。`fast` 模式仅用于紧急情况：对等节点从已签名的快照启动有限的诊断功能，且不参与共识。之后应恢复为 `strict`。参见 [`kura.init_mode`](/zh-hans/reference/peer-config/params.md#param-kura-init-mode)。

Kura 通过后台写入器写入新区块。写入器追加区块载荷、哈希值和索引条目，然后按照配置的 fsync 策略推进持久计数标记：默认为 `batched`，也可以是 `always`。强制执行磁盘预算时，Kura 可以将较旧的区块体逐出到 `da_blocks/`，同时保留哈希值和索引条目，以供验证和查找。默认没有磁盘限制。
