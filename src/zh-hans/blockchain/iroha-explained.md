---
translation_locale: zh-hans
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 详解 {#iroha-explained}

Iroha 3 是 Hyperledger Iroha 平台的首个发布版本。同一核心既支持自行托管的网络，也支持 SORA Nexus 面向数据空间和多通道路由的执行模型。

Iroha 维护一个由账户、资产和其他对象组成的共享账本。客户端通过已签名的交易更改账本，一组验证节点对每次更改达成一致。本页介绍账本的主要组成部分，跟踪一笔交易流经这些部分的过程，并说明账本如何划分为数据空间。

## 核心组成部分 {#core-building-blocks}

- **`iroha3d`** 运行对等节点
- **Torii** 是面向客户端和运维人员的网关
- **Sumeragi** 负责共识
- **Norito** 是[规范二进制格式](/zh-hans/reference/norito.md)
- **IVM** 运行可移植的智能合约和字节码
- **Kotodama** 将高级 `.ko` 合约编译为 IVM `.to` 字节码
- **Kagami** 准备密钥、创世区块、配置方案和本地网络
- **SORA Nexus 服务平面**增加了 Soracloud、Inrou、SoraNet、SoraFS 和 SoraDNS，用于应用托管、隐私传输、存储和命名

## 执行模型 {#execution-model}

对世界状态的每次更改都通过交易进行。交易携带指令、合约调用或 IVM 字节码，Torii 是客户端提交交易或观察其效果的主要途径。

<FlowScene name="transaction">

1. 客户端签署一笔交易，并将其发送到任意对等节点上的 Torii。
2. 该对等节点检查交易，将其放入队列，并与其他对等节点共享。
3. 当前的 Sumeragi 领导者将交易放入区块，并将区块发送给其他验证节点。每个验证节点执行该区块，并对自己计算出的结果投票。
4. 法定人数达成一致后，区块即为最终确认。每个对等节点将其存储到 Kura 中，并更新自己的世界状态。
5. 客户端从交易状态或事件中得知结果。

</FlowScene>

交易要么完整应用，要么完全不应用。如果一条指令失败，交易会被拒绝，其中的任何指令都不会生效。

- 数据空间在同一账本模型内分隔名称、余额和策略
- 在全局链执行交易之前，多条通道并行认证交易
- 路由决定由哪条通道和哪个数据空间处理交易

## 多数据空间架构 {#multi-dataspace-architecture}

数据空间是拥有自身名称、余额、权限和策略的 SORA Nexus 环境。大多数数据空间位于全局链内部：它们共享一个 `World`，并且每个全局验证节点都执行它们的交易。数据空间也可以具有本地最终性，并拥有自己的已签名创世区块、验证节点和世界状态。它仍然接入 SORA Nexus：其创世区块将全局链指定为父链。两者的比较参见[通道与数据空间](/zh-hans/blockchain/lanes-and-dataspaces.md)。

运行时以数字 `DataSpaceId` 和目录元数据表示数据空间。`DataSpaceId::UNIVERSAL` 的保留值为 `0`；默认目录包含 `universal` 数据空间。每个已配置的数据空间具有：

- 唯一的数字 ID
- 唯一别名，例如 `universal` 或明确注册的机构名称
- 可选的说明，供运维界面使用
- 非零的 `fault_tolerance` 值，用于确定数据空间委员会和中继委员会的规模

`DataSpaceCatalog` 定义数据空间，而 `LaneCatalog` 定义执行通道。每个执行通道通过 `dataspace_id` 引用恰好一个数据空间；一个数据空间可以包含多个执行通道。`DataSpaceId` 和 `LaneId` 是不同的身份，执行通道别名不会创建另一个数据空间。

节点配置中还有一个通道目录。通道条目包含 `LaneId`、其所服务的 `DataSpaceId`、别名、可见性（`public` 或 `restricted`）、存储配置（`full_replica`、`commitment_only` 或 `split_replica`）、证明方案，以及可选的治理、结算和调度器元数据。目录条目为某一类工作设置策略。它不会启动单独的认证通道：这需要链上参数 `sumeragi_lane_policy`。

路由过程如下：

1. 配置构建经过验证的 `DataSpaceCatalog`、`LaneCatalog` 和 `LaneRoutingPolicy`。
2. 交易队列向活动的通道路由器请求一个 `RoutingDecision`，其中包含通道 ID 和数据空间 ID。
3. 对于全局执行，完整的控制平面批次和跨数据空间协调者使用执行通道 `0`。具体的非通用空间指令目标或合约地址目标，会先选择与数据空间及委员会匹配、已获准的固定执行通道，然后才考虑账户或指令标签规则。其他工作遵循已提交的显式规则和默认分片；具体的通用空间目标仍留在通用空间执行通道上。
4. 根据两个目录检查解析出的路由。未知通道、未知数据空间以及通道与数据空间不匹配，都是确定性的路由错误。涉及两个不同数据空间的交易在进入队列之前就会被拒绝。这类操作应使用[跨数据空间的原子协议](/zh-hans/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces)。
5. 遥测以通道和数据空间的活动量及积压量的形式，持续显示分配情况。

这就是对象标识符很重要的原因。域的 ID 中包含数据空间别名，例如 `payments.universal`，因此可以对域范围内的写入进行路由。账户保持规范形式且不含域，因此同一个账户可以绑定到不同的应用范围，而无需更改其 `AccountId`。资产定义可以有所属的域或归属数据空间，使资产操作能够继承正确的数据空间路由。

默认情况下，节点在 `universal` 中使用一条通道。内置的 SORA 配置方案（通过 `iroha3d --sora` 选择）在同一数据空间（`DataSpaceId::UNIVERSAL == 0`）中定义了三条通道：

| 通道 | ID | 通道可见性 | 工作负载 |
| --- | --- | --- | --- |
| `core` | 0 | `public` | 普通账本流量和默认路由。 |
| `governance` | 1 | `public` | 治理指令。 |
| `zk` | 2 | `public` | 零知识附件和合约部署。 |

`DataSpaceId::UNIVERSAL == 0` 是保留的基础标识。上述 `governance` 和 `zk` 名称标识执行通道，而非单独的数据空间。不同机构边界需要显式的数据空间条目；自行执行交易的数据空间还需要自己的已签名根，并接入 SORA Nexus。

一个数据空间的所有通道具有相同的可见性，并且 `universal` 始终是公开的。`restricted` 数据空间的交易只与获准接收它们的对等节点共享。仅凭可见性并不能使数据成为机密。

这些关系由固定版本中的[配置构造函数](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs)、[执行通道实现](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs)及[独立根协议约定](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md)确定。

Sumeragi 始终使用数据可用性机制。它是 Iroha 3 共识协议的一部分，不能通过部署配置方案禁用。

运行时行为由配置文件和链上参数决定。环境变量不用作生产环境的功能开关。

## 延伸阅读 {#read-next}

- [共识](/zh-hans/blockchain/consensus.md)
- [通道与数据空间](/zh-hans/blockchain/lanes-and-dataspaces.md)
- [SORA Nexus 服务](/zh-hans/blockchain/sora-nexus-services.md)
- [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md)
- [世界、WSV 和 Kura 存储](/zh-hans/blockchain/world.md)
- [创世区块参考](/zh-hans/reference/genesis.md)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
