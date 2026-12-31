---
translation_locale: zh-hans
translation_source: /blockchain/transactions.md
translation_source_hash: 0d69da8272b9edf46dac7f98045effdf064abdeef65300deb5b85fa99e0fa5f1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# 交易 {#transactions}

**交易**是在区块链上执行工作的已签名请求。可执行载荷采用以下形式之一：

| `Executable` 变体 | 内容 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | 有序的[指令](./instructions.md)序列 |
| `ContractCall` | 对已部署合约的一个入口点的调用 |
| `Batch` | 指令和合约调用的有序组合 |
| `Ivm` | 只运行一次且不部署的 IVM 字节码 |
| `IvmProved` | 附带执行证明的 IVM 字节码。网络不接受它：队列会拒绝每一笔此类交易 |

当前的合约执行模型参见[智能合约](./smart-contracts.md)。

交易是原子性的。它的所有指令和合约调用要么按顺序一起生效，要么全部不生效。

交易执行会更改状态的工作或可执行的工作。只读检查使用已签名的查询或公开的读取端点，不会创建交易。

被准入已提交区块的交易会与其执行结果一起存储，包括执行时被拒绝的结果。在进入区块之前就被拒绝的请求，例如无效的封装或被队列拒绝的交易，不会存储在区块中。

## 交易包含什么 {#what-a-transaction-contains}

发送方对以下所有字段签名，因此任何人都无法在传输途中更改它们：

| 字段 | 含义 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | 从创世区块派生的 `NetworkId`。为一个网络签名的交易在其他所有网络上都无效，即使它们使用相同的链 ID |
| `authority` | 发送交易并适用其权限的账户 |
| `creation_time_ms` | 客户端创建交易的时间 |
| `time_to_live_ms` | 交易可以等待的时长。超过该时长后，交易过期。必填，默认最长为一天 |
| `nonce` | 可选数字，用于区分两笔在其他方面完全相同的交易 |
| `instructions` | 可执行载荷 |
| `fee_payment` | 由谁支付费用，以及其同意支付的最高金额 |
| `metadata` | 可选的[元数据](./metadata.md) |
| `attachments` | 指令所使用的可选证明 |

`fee_payment` 指定授权账户或账本上的赞助计划。它可以为每种费用设置最高收费，并携带 gas 限额；当交易运行合约或 IVM 字节码时，gas 限额为必填项。签名涵盖该限额，因此交易的费用绝不会超过发送方同意的金额。元数据键 `fee_sponsor`、`gas_limit` 和 `gas_asset_id` 会被拒绝。

由一个密钥控制的账户签名一次。具有多签策略的账户则携带足够多成员的签名，以满足该策略。

网络限制每笔交易的大小。默认值是链上参数，治理机制可以更改它们：

| 参数 | 默认值 |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 天 |

## 交易会经历什么 {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. 对等节点接受交易，并将其放入队列。
2. 验证节点从队列中取出交易，并将其放入区块。
3. 如果每条指令都成功，交易获得批准。
4. 如果有一条指令失败，交易会被拒绝，除可能收取的费用外，不会更改任何内容。
5. 如果等待时间超过其生存时间，交易就会过期，并且永远不会执行。

</FlowScene>

| 状态 | 含义 |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | 对等节点已接受交易，交易正在等待进入区块 |
| `Expired` | 等待时间超过其生存时间，不会再执行 |
| `Approved` | 已在区块中成功运行 |
| `Rejected` | 已在区块中运行但失败。除可能收取的费用外，没有更改任何内容，并且原因已存储 |

交易所在的区块提交后，交易即为最终确认；该区块应用后，查询就能看到其效果。Rust 客户端的 `submit_transaction_and_wait` 和 `iroha tx status --wait` 都会等待到该时刻。HTTP 请求被接受，仅表示有一个对等节点已将交易放入队列。

关于保护隐私的资产转移，参见[匿名交易](./anonymous-transactions.md)。匿名交易使用屏蔽资产票据、承诺、作废符和零知识证明，而不是公开的账户间余额变更。

关于针对选定的透明执行效果的证明，参见 [FastPQ](./fastpq.md)。FastPQ 在正常的交易执行之后使用执行见证数据，并为受支持的状态转换构建确定性的证明批次。

### Merkle 树（哈希树） {#merkle-tree-hash-tree}

哈希树。它无需发送整个集合，即可证明某一项属于一个大型集合。区块头包含其交易的 Merkle 根，因此客户端可以检查某笔交易是否位于该区块中。更多详情参见 [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree)。

有三个叶节点时，最后一个哈希值原样上移。验证者只需要一个兄弟节点的哈希值，但必须同时验证根哈希和叶节点数量的真实性。缓存中间哈希值可以减少后续生成证明的计算量。请单独检查交易的执行结果。

在内存中，`MerkleTree` 用 `None` 表示缺失的节点。空槽也会占用内存。树不会用全为零的哈希值代替缺失的节点。如果两个子节点都不存在，就会跳过父节点的哈希值计算。

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## 在 Taira 上试用 {#try-it-on-taira}

无需签名账户，即可使用区块浏览器路由检查近期的公共 Taira 区块和交易状态：

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

区块浏览器将哈希值写为 `hash:<HEX>#<CHECKSUM>`。详情路由只接受十六进制部分，CLI 和 SDK 输出的也是这一部分：

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

这仍然是只读操作。提交交易需要针对 Taira 网络的已签名 Norito 封装、费用支付，以及一个由水龙头注资的 Taira 账户。

1. [创建 Taira 客户端配置](/zh-hans/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [在不输出机密的情况下派生 Taira 账户 ID](/zh-hans/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [领取测试网 XOR](/zh-hans/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

然后提交一笔小型交易。`--fee-payer authority` 表示由签名账户支付费用。CLI 向节点请求报价，签署交易，并一直等待到交易已应用：

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

完整示例参见[提交并验证交易](/zh-hans/cookbook/submit-and-verify-transactions.md)。

## 离线交易 {#offline-transactions}

Iroha 有两种离线交易工作流：

- **离线签名**在签名设备断开连接时创建一笔普通的已签名交易。在线客户端将签名封装提交到 Torii 之前，该交易不会得到处理，因此它仍然需要正确的网络 ID、授权账户、权限、费用和交易有效期。
- **Kagemusha 离线现金**在钱包在线时向其中充入资金，让两个钱包可以在双方都离线时相互付款，并在之后将资金退回账本。在有钱包重新上线之前，账本无法看到离线支付。此工作流已经实现，但尚未达到用于真实资金的标准。参见[离线支付](/zh-hans/blockchain/payments.md#pay-offline)。

## 创建交易 {#create-a-transaction}

以下示例使用 `Grant` 指令创建新交易。在这笔交易中，Mouse 将指定的角色（`role_id`）授予 Alice。查看[完整示例](./permissions.md#register-a-new-role)。

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` 来自客户端配置。在应用程序中，使用 [Rust 教程](/zh-hans/guide/tutorials/rust.md)中的客户端，它还会获取费用报价并提交交易。
