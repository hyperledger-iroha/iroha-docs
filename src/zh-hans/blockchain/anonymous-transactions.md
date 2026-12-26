---
translation_locale: zh-hans
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 匿名交易 {#anonymous-transactions}

Iroha 可以通过隐私池使支付明细不出现在公开账本上。池中保存的是加密票据，而不是账户余额，并且每次转移都带有零知识证明，证明隐藏的票据收支平衡。本页介绍有哪些池、每个池隐藏哪些内容，以及哪些内容仍然公开。

::: warning 尚未达到生产使用标准
只有在网络的治理机制创建池之后，该网络上才会存在池。下列协议已在节点中实现，但某个构建中提供了协议，并不等于通过了安全审计，也不表示某个部署已经就绪。不要据此将它们用于真实价值。
:::

## 隐私池 {#private-pools}

钱包在本地生成转移证明，并通过 `SubmitPrivacyProofV1` 提交。节点为指定的协议选择已编译的验证器，应用治理机制已提交的限制，检查证明，然后更新池：记录已花费票据的作废符，并追加新的票据承诺。作废符是一次性标记，可以防止票据被花费两次，同时不会透露是哪一张票据。

| 协议标识符 | 价值进出方式 | 设计上隐藏的内容 |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | 通过池的储备公开存入和提取 | 池内的金额、发送方和接收方 |
| `iroha-ivm-private-note-stark-v1` | 通过池的储备公开存入和提取 | 池内的金额、发送方和接收方 |
| `monero-fcmp-plus-plus-v1` | 无。治理机制在创建时设定票据 | 发送方 |
| `pq-masp-stark-v1` | 无。治理机制在创建时设定票据 | 金额、发送方和接收方 |
| `anonymous-pgc-k-out-of-n-v1` | 无。治理机制在创建时设定加密账户 | 已公布账户集合内的发送方和接收方 |

`ironwood-halo2-actions-v1` 是另一个 Orchard 类型的池。它使用自己的指令 `SubmitPrivacyIronwoodProofV1`，并且在受治理且所有验证节点都支持的运行时升级将其启用之前，处于未激活状态。

带有储备的池通过三种方式转移价值：

1. **存入**：提交交易的账户将一定金额的普通资产存入储备，并收到私密票据。金额是公开的。
2. **隐私转移**：在池内花费和创建票据。不公布任何金额。
3. **提取**：花费票据，并由储备向提交交易的账户付款。金额是公开的。

储备最初为空，因此池付出的金额绝不会超过存入的金额。

创建池需要 `CanEnactGovernance` 权限。相关指令是 `BootstrapPrivacyOrchardPoolV1`、`BootstrapPrivacyIronwoodPoolV1`、`BootstrapPrivacyPgcAccountsV1`，以及用于其他三个协议的 `BootstrapPrivacyProofManagedPoolV1`。

`SubmitPrivacyProofV1` 还可以携带不改变任何余额的证明：范围证明、多项式承诺和匿名凭据出示。

### 哪些内容仍然公开 {#what-stays-public}

对于每笔隐私池交易，账本上都会记录以下事实：

- 签署并提交交易的账户及其网络费用
- 协议、池和资产定义
- 交易的时间，以及生成证明时所依据的池根
- 输入和输出的数量，以及协议使用时的作废符、新票据承诺和加密票据
- 存入或提取的金额和方向，以及储备余额

某些协议会公布更多内容：

- 私密票据池、FCMP++ 池和 PQ-MASP 池会随每张加密票据公布一个接收方密钥。重复使用密钥的接收方会使这些付款相互关联。
- PQ-MASP 会公布授权密钥的摘要。重复使用该密钥会使用它进行的各次花费相互关联。
- PGC 会公布完整的候选账户集合和接收方数量。发送方和接收方仅隐藏在这些账户之中。

每个能读取账本的人都可以看到这些事实，包括验证节点和审计方。从同一个账户提交多笔交易会使它们相互关联，金额相同的存入和提取也是如此。这些协议不隐藏网络流量：接受请求的节点仍然可以观察到请求的来源。

### 检查节点支持的内容 {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` 返回正在运行的构建中的确切协议，并将每个协议标记为可用或不可用，同时给出原因。该请求必须由账户签名。`Available` 描述的是已编译的验证器，并不表示存在相应的池，也不表示该协议已经过审计。

SDK 方法：

| SDK | 方法 |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

关于数据空间之间的隐私结算，参见[原子隐私结算](/zh-hans/get-started/atomic-private-settlement)。

## 钱包证明 {#wallet-proofs}

SDK 还包含一个独立的本地证明器，用于机密票据。数据模型中没有 `Shield`、`ZkTransfer` 或 `Unshield` 指令，因此这些证明不会授权账本变更。资产定义可以带有机密策略模式（`TransparentOnly`、`Convertible` 或 `ShieldedOnly`），但没有任何指令会在该模式下创建或花费票据。

使用带类型的 `NetworkId`、`AssetDefinitionId` 和自有的 `Zeroizing<[u8; 32]>` 花费密钥创建 `iroha_core_zk::confidential::ConfidentialProver`。将一个或两个真实的票据承诺打开值移入 `prove_transfer` 或 `prove_unshield`。

使用 `ConfidentialTree::Paths` 时，提供一个经过认证的根，并为每个实际输入恰好提供一条成员路径。不需要虚设的票据或路径。路径方向必须与输入的叶子索引匹配。

对于 `prove_unshield`，`None` 表示全额赎回；`Some(change)` 提供确切的私密剩余金额。证明器会选择规范的电路和密钥，并在本地验证证明。花费密钥和自有的承诺打开值会在释放时清除。通过 `ConfidentialProverError` 处理失败。

对于 JavaScript，参见 [SDK 钱包示例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge)，其中使用 `ConfidentialProver`、`proveTransfer()` 和 `proveRedemption()` 创建本地证明。

对于 Python，参见[钱包示例](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py)：`ConfidentialProver` 提供 `prove_transfer` 和 `prove_unshield`，用于生成本地证明而不提交交易。

在生成证明之前，安全地保存私密找零的承诺打开值。在验证其新叶子索引的真实性之后，重建已保存的打开值，并使用以下辅助函数之一：`ConfidentialUnshieldOutputV3::into_input`（Rust）、`ConfidentialChange.to_input`（Python）、`ConfidentialChange.asInput`（Swift）、`ConfidentialChangeNote.toInput`（Kotlin）、`ConfidentialChangeNote.ToInput`（[C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)）、`confidentialChangeToInput`（JavaScript）。它们使用钱包的默认分散符，该分散符可能与已消耗输入的分散符不同。

## 本地示例 {#local-example}

从实现仓库运行该示例。它使用操作系统提供的随机数，并创建本地证明而不提交交易：

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## 隐私限制 {#privacy-limits}

本节适用于本地钱包证明。输入承诺是公开的，并会将一次花费与其消耗的票据关联起来。证明会隐藏票据金额、nonce、花费密钥和 Merkle 路径；公开的赎回金额仍然可见。它们不提供交易不可关联性、账户匿名性或网络匿名性。

应用必须使用已实现的、由协议拥有的账本操作，并且该操作有自己的授权检查和状态检查。仅有在本地通过验证的证明，并不能批准花费，也不能创建账本条目。
