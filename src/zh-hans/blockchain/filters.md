---
translation_locale: zh-hans
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 过滤器 {#filters}

过滤器用于缩小事件流和触发条件的范围。订阅者使用过滤器只接收自己需要的事件。触发器使用过滤器说明由什么启动它。顶层事件过滤器是 `EventFilterBox`，可以匹配以下事件族：

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

使用与工作流匹配的最窄过滤器。`DataEventFilter::Any` 等宽泛的过滤器适合用于诊断，但会使每个事件都产生触发器匹配或订阅者匹配的开销。

## 数据事件过滤器 {#data-event-filters}

`DataEventFilter` 匹配账本数据事件。它有以下变体：

| 变体 | 事件族 |
| --- | --- |
| `Any` | 任何数据事件 |
| `Peer` | 对等节点生命周期事件 |
| `Domain` | 域的生命周期和元数据事件 |
| `Account` | 账户的生命周期、元数据、别名和身份事件 |
| `Asset` | 资产余额和元数据事件 |
| `AssetDefinition` | 资产定义的生命周期、策略和元数据事件 |
| `Nft` | NFT 的生命周期和元数据事件 |
| `Rwa` | 现实世界资产的生命周期事件 |
| `Trigger` | 触发器的生命周期和元数据事件 |
| `Role` | 角色生命周期事件 |
| `Configuration` | 链上配置事件 |
| `Executor` | 运行时执行器事件 |
| `Proof` | 证明验证的生命周期事件 |
| `VerifyingKey` | 验证密钥注册表事件 |
| `RuntimeUpgrade` | 运行时升级事件 |
| `Soradns` | 解析器目录治理事件 |
| `Sorafs` | SoraFS 网关合规事件 |
| `Musubi` | 合约软件包注册表事件 |
| `SpaceDirectory` | 空间目录清单的生命周期事件 |
| `Escrow` | 透明原生资产托管的生命周期事件 |
| `Oracle` | 预言机数据源事件 |
| `Social` | 传播激励事件 |
| `Bridge` | 跨链桥事件 |
| `Governance` | 治理事件 |
| `GameSession` | 游戏会话事件，针对一个会话或所有会话 |
| `Sccp` | 跨链消息事件 |
| `KagemushaLoadCommitted` | 已提交的离线现金充值，针对一份回执或所有回执 |
| `Bond` | 债券生命周期事件，针对一只债券或所有债券 |

智能合约生命周期事件没有专用的过滤器，只有 `Any` 能匹配它们。

大多数具体过滤器还允许使用可选的 ID 匹配器和事件集掩码。例如，资产过滤器可以匹配一项资产或一类资产事件，而触发器过滤器可以匹配触发器 ID 和触发器事件集。

此过滤器匹配某一资产中记入某个账户的每笔付款：

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## 流水线过滤器 {#pipeline-filters}

流水线过滤器匹配处理过程中的事件：交易、区块和见证数据事件。将其用于运维订阅、区块处理仪表板，以及对流水线状态（而非账本数据对象）作出反应的触发器。

| 过滤器 | 可选条件 |
| ------------- | ------------------------------------------------------ |
| `Transaction` | 哈希值、区块高度、通道 ID、数据空间 ID 和状态 |
| `Block` | 高度和状态 |
| `Witness` | 区块哈希值、高度和视图 |

此过滤器跟踪一笔交易：

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## 触发器过滤器 {#trigger-filters}

触发器将其条件存储为 `EventFilterBox`。触发器操作还存储：

- 可执行内容
- 重复策略
- 授权账户
- 可选的时间触发器重试策略
- 元数据

每个验证节点都必须看到相同的触发条件，因此触发器只能使用在每个对等节点上都相同的事件。触发器中的流水线过滤器必须选择交易状态 `Approved` 或 `Rejected`，或区块状态 `Approved`。触发器不能使用 `TriggerCompleted` 过滤器。订阅没有这些限制。

触发器的授权账户必须具有可执行内容所需的权限。对于长期存在的触发器，优先使用专用的技术账户。

## 查询过滤器 {#query-filters}

查询过滤器与事件过滤器是分开的。可迭代查询可以提供谓词和选择器支持。使用 SDK 中特定于查询的带类型过滤器，使过滤器的输入与查询的输出类型匹配。

相关内容：

- [事件](/zh-hans/blockchain/events.md)
- [原生资产托管](/zh-hans/blockchain/escrow.md#queries-and-events)
- [触发器](/zh-hans/blockchain/triggers.md)
- [查询](/zh-hans/blockchain/queries.md)
- [查询参考](/zh-hans/reference/queries.md)
