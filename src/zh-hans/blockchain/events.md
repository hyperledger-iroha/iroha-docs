---
translation_locale: zh-hans
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 事件 {#events}

当区块链中发生特定情况时会发出事件，例如创建了新账户或提交了区块。应用通过订阅事件来了解变更，而无需轮询；[触发器](./triggers.md)则利用事件在链上启动工作。事件有不同的类型：

- 流水线事件
- 数据事件
- 时间事件
- 触发器执行事件

## 流水线事件 {#pipeline-events}

流水线事件报告交易或区块在网络中的处理进度。每当状态发生变化时，对等节点都会发送一个事件：

| 实体 | 状态 | 含义 |
| ----------- | ----------- | ------------------------------------------------------------ |
| 交易 | `Queued` | 对等节点已接受该交易，交易正在等待进入区块 |
| 交易 | `Expired` | 交易等待时间过长，不会再运行 |
| 交易 | `Approved` | 交易在区块中成功运行 |
| 交易 | `Rejected` | 交易已运行但失败；事件中带有原因 |
| 区块 | `Created` | 此对等节点作为领导者构建了该区块 |
| 区块 | `Approved` | 对等节点检查了该区块并认定其有效 |
| 区块 | `Rejected` | 对等节点认定该区块无效；事件中带有原因 |
| 区块 | `Committed` | 已有法定人数的验证节点就该区块达成一致；它已最终确认 |
| 区块 | `Applied` | 对等节点已更新其世界状态；查询可以看到结果 |

交易事件还带有交易哈希值、区块高度（如果已有），以及通道 ID 和数据空间 ID。如果要确定一笔付款已最终确认并且对查询可见，等待其所在区块的 `Applied` 事件。

另外还有两种供工具使用的事件：`Warning` 报告在区块执行过程中发现的异常，`Witness` 携带区块的执行见证数据。

### 在 Taira 上试用 {#try-it-on-taira}

检查公开的流水线事件流是否已挂载：

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

如果只想查看快照而不保持流处于打开状态，读取区块浏览器中的近期交易：

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

需要实时事件时，在终端中打开 SSE 路由：

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

如果在流打开期间没有提交任何交易，即使路由运行正常，该命令也可能没有任何输出。

### 订阅方式 {#ways-to-subscribe}

| 接口 | 用途 |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | 面向浏览器和脚本的服务器发送事件。`filter` 参数可以缩小事件范围 |
| `/v1/events/ws` | 带类型事件的 WebSocket 流，可使用任意[事件过滤器](./filters.md) |
| `/v1/blocks/stream` | 从你选择的高度开始的完整区块 WebSocket 流 |
| `GET /v1/contracts/events/sse` | 智能合约发出的事件 |
| `GET /v1/accounts/{account_id}/history/sse` | 与某个账户有关的变更 |
| `iroha ledger events <kind>` | CLI，例如 `transaction`、`block` 或 `state` |

SSE 的 `filter` 是针对 `tx_status`、`tx_hash`、`tx_lane_id`、`block_status` 和 `block_height` 等字段的 JSON 表达式。本示例只显示已批准的交易：

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

事件流没有历史记录。连接断开后，先通过查询读取当前状态，再继续处理。区块流可以从较早的高度开始，因此如果不能遗漏任何内容，应使用区块流。[事件流示例](/zh-hans/cookbook/stream-events.md)展示了这两个步骤。

## 数据事件 {#data-events}

当账本数据发生相关变更时会发出数据事件，这些数据包括对等节点、域、账户、资产、资产定义、NFT、RWA、触发器、角色、链上配置、执行器状态、证明、托管、跨链桥，以及 SORA Nexus 特有的对象。这类事件用于[数据事件过滤器](./filters.md#data-event-filters)。

被拒绝的交易不会应用其任何指令，因此也不会发出这些指令的任何数据事件。数据事件可以启动[数据触发器](./triggers.md)，而触发器自身所做的更改会在同一区块中发出更多数据事件。

## 时间事件 {#time-events}

每个区块产生一个时间事件。它覆盖从上一个区块的时间到本区块时间之间的区间，并启动在该区间内到期的[时间触发器](./triggers.md#time-triggers)。

时间触发器可以在每个区块中运行（`PreCommit`），也可以按照包含开始时间和可选周期的计划运行。这些时间来自区块，而不是来自某个对等节点的时钟。

::: info 空闲网络上的计划

Iroha 不会创建空区块，因此按计划运行的触发器会等待下一个区块。如果触发器在空闲网络上也必须按时运行，注册时添加元数据键 `native_progress_attempts`，其值为 1 到 1,024 之间的数字。这样，触发器到期时网络会为其创建一个区块，创建次数最多为该值。

:::

## 触发器执行事件 {#trigger-execution-events}

执行 [`ExecuteTrigger`](./instructions.md#executetrigger) 指令时会发出触发器执行事件。这类事件带有触发器 ID、调用账户和参数。触发器操作结束后会发出触发器完成事件。这类事件带有结果：成功，或一条失败消息。
