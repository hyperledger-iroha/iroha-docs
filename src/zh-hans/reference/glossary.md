---
translation_locale: zh-hans
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# 术语表 <!-- omit in toc --> {#glossary}

本文档所用术语的简短定义。每个条目都链接到完整解释该术语的页面。

- [网络与共识](#network-and-consensus)
- [节点组件](#node-components)
- [账本对象](#ledger-objects)
- [交易与程序](#transactions-and-programs)
- [SORA Nexus 与应用程序](#sora-nexus-and-applications)

## 网络与共识 {#network-and-consensus}

### 区块链账本 {#blockchain-ledgers}

区块链账本是由许多计算机共同维护的记录。交易被分组到区块中，每个区块都指明其前一个区块的哈希值。更改旧区块会改变其哈希值，因此其他计算机会察觉到这一更改。

### 对等节点 {#peer}

Iroha 中的对等节点是指一个 Iroha 进程实例，其他 Iroha 进程和客户端应用程序可以与其连接。该程序是 `iroha3d`。一台机器可以承载多个 Iroha 对等节点。

其他区块链可能将同一概念称为节点。

对等节点可以是其主机系统上的一个进程，也可以运行在 Docker 容器和 Kubernetes pod 中。

### 验证节点 {#validator}

对区块投票的对等节点。跟随链但不投票的对等节点是*观察节点*。参见[法定人数与观察节点](/zh-hans/blockchain/consensus.md#quorum-and-observers)。

### 创世区块 {#genesis-block}

网络的第一个区块。它创建首批账户、资产和设置。每个对等节点都需要相同的已签名创世区块。参见[创世区块](/zh-hans/guide/configure/genesis.md)。

### 网络 ID {#network-id}

创世区块的哈希值。已签名的请求和交易都包含它，因此针对一个网络的签名在另一个网络上无效。网络还有一个*链 ID*，即来自配置的标签，以及一个*链区分符*，即决定其账户地址前缀的数字。

### 拜占庭容错（BFT） {#byzantine-fault-tolerance-bft}

在部分验证节点发生故障或行为不诚实时仍能正确工作的能力。由 `3f + 1` 个验证节点组成的委员会可以容忍 `f` 个故障节点：4 个中的 1 个、7 个中的 2 个或 10 个中的 3 个。

### 法定人数 {#quorum}

一个步骤完成之前必须达成一致的验证节点数量：`3f + 1` 个中的 `2f + 1` 个。

### 高度 {#height}

区块在链中的位置。创世区块的高度为 1。

### 视图 {#view}

就给定高度的区块达成一致的一次尝试。

### 视图更换 {#view-change}

共识尝试失败时发生的过程。顺序中的下一个验证节点成为下一个视图的[领导者](#leader)。参见[视图更换与恢复](/zh-hans/blockchain/consensus.md#view-changes-and-recovery)。

### 领导者 {#leader}

在一个视图中构建区块的验证节点。每个验证节点根据共享的随机数据为每个纪元计算出相同的顺序。在每个高度以及每个失败的视图之后，领导者位置沿该顺序移动。

### 纪元 {#epoch}

具有固定验证节点委员会和随机种子的一段高度范围。参见[纪元与选举](/zh-hans/blockchain/consensus.md#epochs-and-elections)。

### NPoS {#npos}

提名权益证明（Nominated Proof-of-Stake）。在此模式下，质押的代币决定哪些验证节点加入委员会。在许可制模式下，由网络成员决定。参见[质押](/zh-hans/blockchain/staking.md)。

## 节点组件 {#node-components}

### Sumeragi（皇帝） {#sumeragi-emperor}

Iroha 中负责[共识](/zh-hans/blockchain/consensus.md)的模块。

### Torii（门） {#torii-gate}

[对等节点](#peer)的 HTTP 服务器。它接收交易和查询，流式传输事件，并提供状态路由和运维路由。参见 [Torii 端点](./torii-endpoints.md)。

### Kura（仓库） {#kura-warehouse}

持久化的区块存储。Kura 在磁盘上存储已签名的区块、区块哈希、高度索引、用于恢复的附属文件和提交名册元数据。如果状态快照不可用，或落后于本地区块存储，则根据 Kura 区块重建[世界状态视图](#world-state-view-wsv)。参见 [Kura 存储](/zh-hans/blockchain/world.md#kura-storage)。

### 世界状态视图（WSV） {#world-state-view-wsv}

当前区块链状态在内存中的表示。WSV 包含 `World`、已提交区块的哈希值、交易索引、共识拓扑，以及查询所使用的派生索引。它只通过已提交的区块更新，并且可以根据 [Kura](#kura-warehouse) 重建。参见[世界状态视图](/zh-hans/blockchain/world.md#world-state-view-wsv)。

### Kagami（师表与典范，亦指镜子） {#kagami-teacher-and-exemplar-and-or-looking-glass}

运维工具。它创建密钥、创世区块和完整的本地网络，并检查区块和 schemas。参见[使用 Iroha 二进制文件](./binaries.md)。

### Norito {#norito}

用于交易、区块、存储和大多数 Torii 正文的二进制格式。参见 [Norito](./norito.md)。

### 版本化 {#versioning}

Iroha 3 的首个版本只支持一种规范的区块传输格式版本。应用创世数据后，`/v1/api/version` 端点会报告 `SignedBlock::WIRE_VERSION`；在此之前会返回不可用响应。这仅说明支持的传输格式，既不协商不同协议布局之间的兼容性，也不授权网络升级。

### Merkle 树（哈希树） {#merkle-tree-hash-tree}

哈希树。它无需发送整个集合，即可证明某一项属于一个大型集合。区块头包含其交易的 Merkle 根，因此客户端可以检查某笔交易是否位于该区块中。更多详情参见 [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree)。

## 账本对象 {#ledger-objects}

### 账户 {#account}

拥有资产并对交易签名的身份。它由一个密钥或一组密钥控制。参见[账户](/zh-hans/blockchain/accounts.md)。

### 账户 ID 与 I105 {#account-id-and-i105}

账户 ID 是根据控制该账户的规则计算出的 50 字节值。I105 是其文本形式，其中还指明网络。参见 [I105 账户地址](./i105.md)。

### 别名 {#alias}

指向账户、资产定义或合约的可读标签，例如 `alice@wonderland.universal`。参见[命名约定](./naming.md)。

### 域 {#domain}

资产和其他对象的命名分组，拥有一个所有者。其全名包含数据空间，例如 `wonderland.universal`。参见[域](/zh-hans/blockchain/domains.md)。

### 资产 {#asset}

在区块链中，资产是有价值的对象在区块链上的表示。

有关资产的更多信息参见[此处](/zh-hans/blockchain/assets.md)。

### 同质化资产 {#fungible-assets}

此类资产可以互换，因此很容易兑换为同类型的其他资产。例如，同一种货币的每个单位价值都相等。

### 非同质化资产 {#non-fungible-assets}

非同质化资产（NFT）是具有自身内容和唯一所有者的独特对象。参见 [NFT](/zh-hans/blockchain/nfts.md)。

### 现实世界资产 {#real-world-assets}

现实世界资产（RWA）记录表示账本之外某种事物的数量，例如仓库中的货物。参见 [RWA](/zh-hans/blockchain/rwas.md)。

### 可铸造性 {#mintability}

资产定义的一项设置，规定可以创建新单位的次数：无限次、一次、固定次数或永不。参见[可铸造性](/zh-hans/blockchain/assets.md#mintability)。

### 元数据 {#metadata}

附加到账户、域、资产定义或其他对象的具名 JSON 值。参见[元数据](/zh-hans/blockchain/metadata.md)。

### 权限与角色 {#permission-and-role}

权限允许账户执行一类操作。角色是一组具名的权限。参见[权限](/zh-hans/blockchain/permissions.md)。

## 交易与程序 {#transactions-and-programs}

### 交易 {#transaction}

更改账本的已签名请求，其中包含指令或程序。交易中的更改要么全部应用，要么全部不应用。参见[交易](/zh-hans/blockchain/transactions.md)。

### Iroha 特殊指令（ISI） {#iroha-special-instructions-isi}

更改账本状态的内置操作，例如 `Register`、`Mint` 和 `Transfer`。有关 ISI 的更多信息，参见[此处](/zh-hans/blockchain/instructions.md)。

### 自定义 Iroha 特殊指令 {#custom-iroha-special-instruction}

内容由网络自身的*执行器*定义的指令。执行器是检查并运行指令的程序，所有对等节点都必须使用相同的执行器。

### Iroha 查询 {#iroha-query}

读取世界状态视图而不修改该视图的请求。有关查询的更多信息参见[此处](/zh-hans/blockchain/queries.md)。

### 事件 {#event}

表明账本上发生了某件事的通知，例如一次转移或一个已提交的区块。客户端可以订阅事件。参见[事件](/zh-hans/blockchain/events.md)。

### 智能合约 {#smart-contracts}

存储在账本上并在交易或触发器中运行的程序。参见[智能合约](/zh-hans/blockchain/smart-contracts.md)。

### Kotodama {#kotodama}

用于编写 Iroha 智能合约的语言。编译器生成 `.to` 文件，该文件在 Iroha 虚拟机中运行。

### IVM {#ivm}

Iroha 虚拟机。它运行编译后的合约，并限制合约的工作量，使每个验证节点都得到相同的结果。

### 触发器 {#triggers}

触发器在事件发生时运行指令或合约，事件可以是账本数据的更改、区块、时间或直接调用。有关触发器的更多信息，参见[此处](/zh-hans/blockchain/triggers.md)。

### Musubi {#musubi}

Kotodama 源代码库的包管理器。参见 [Musubi 软件包](/zh-hans/guide/tutorials/musubi.md)。

### Hijiri {#hijiri}

一组链上记录，为账户设定风险值，并为每个风险区间定义费用乘数。账本存储并检查这些记录，但没有任何费用计算使用它们。它们不影响对等节点的排名，也不影响共识投票。

## SORA Nexus 与应用程序 {#sora-nexus-and-applications}

### 数据空间 {#data-space}

拥有自己的名称、余额、权限和策略的环境。参见[通道与数据空间](/zh-hans/blockchain/lanes-and-dataspaces.md)。

数据空间是 SORA Nexus 中承载机构或应用的状态、权限、治理、隐私与访问策略以及应用程序的环境。它由 `DataSpaceId` 标识，并由数据空间目录（`[[nexus.dataspace_catalog]]`）定义。通道引用数据空间目录条目，但从不创建这些条目。

数据空间与其[通道](#lane)是不同的概念：多个通道可以服务于同一个数据空间，而添加通道并不会创建数据空间。例如，[默认 SORA Nexus 配置](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml)将 `core`、`governance` 和 `zk` 通道分配给 `universal` 数据空间。

每个数据空间都接入 SORA Nexus，即使其最终性是本地的。具有本地最终性的数据空间拥有自己的根：一个单独的执行边界，拥有自己的已签名创世、状态和共识实例。创世将全局链指定为该根的父链。数据空间目录条目本身并不会创建这样的根。请参阅[多通道共识](/zh-hans/blockchain/consensus.md#multilane-consensus)。

### 通道 {#lane}

通道是[数据空间](#data-space)的一种路由、分发和认证机制。通道目录（`[[nexus.lane_catalog]]`）定义通道。在每个通道的 `LaneConfig` 中，`id` 是其 `LaneId`，`dataspace_id` 是其所属数据空间的 `DataSpaceId`。即使在每个数据空间只有一个通道的部署中，这两个标识符也不可互换。

全局链直接对通道 `0` 进行排序；其他活跃的公共通道认证有序批次，由全局链合并这些批次并针对共享状态执行。通道证书不会改变状态，也不构成状态最终性。请参阅[多通道共识](/zh-hans/blockchain/consensus.md#multilane-consensus)。

`lane_catalog` 条目不会启动认证通道，链上的 `sumeragi_lane_policy` 参数才会。参见[配置通道](/zh-hans/blockchain/lanes-and-dataspaces.md#configure-lanes)。

### UAID {#uaid}

通用账户 ID，写作 `uaid:` 加十六进制哈希值。它将一个身份与其在多个数据空间中的账户关联起来。参见 [FHE 与 UAID](/zh-hans/blockchain/sora-nexus-services.md#fhe-and-uaid)。

### Kagemusha {#kagemusha}

离线支付钱包。两台设备无需连接节点即可交换价值。

### Kaigi {#kaigi}

成员身份和付款记录在账本上的私密音频和视频通话。参见 [Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)。

### SoraFS {#sorafs}

用于存储区块之外文件的存储服务。内容通过其哈希值查找，提供方需要证明自己仍持有该内容。参见 [SoraFS](/zh-hans/blockchain/sora-nexus-services.md#sorafs)。

### Soracloud {#soracloud}

在 SORA Nexus 节点上托管应用的服务。参见 [Soracloud](/zh-hans/blockchain/sora-nexus-services.md#soracloud)。

### SoraNet {#soranet}

一个中继网络，可隐藏哪个客户端在与哪个服务通信。参见 [SoraNet](/zh-hans/blockchain/sora-nexus-services.md#soranet)。
