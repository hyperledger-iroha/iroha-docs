---
translation_locale: zh-hans
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 互操作性 {#interoperability}

Iroha 可以向其他系统证明其区块，也可以与其他区块链相互转移价值。这包括两个层次：

- **最终性证明**让任何程序都能检查某个 Iroha 区块是否已最终确认，而无需信任提供该区块的节点。可将其用于跨链桥、轻客户端、交易所和审计方。
- **SCCP**（SORA 跨链协议）使用该证明，在 SORA Taira 网络与 Ethereum、BNB Smart Chain 和 TON 之间转移资产。没有任何跨链桥运营方持有资金或签署转账。

::: warning
SCCP 已经实现，但尚未达到生产使用标准，默认不承载任何价值。网络启动时没有任何路由。必须先由议会注册路由，才能进行转移，而本发布版本不包含议会为此所需的、已获批准的投票机制。参见[治理机制必须激活的内容](#what-governance-must-activate)。
:::

## 验证 Iroha 的最终性 {#verify-iroha-finality}

当超过三分之二的验证节点签署某个区块时，该区块即为最终确认。Iroha 将这些签名合并为一份 Commit 证书。轻客户端是一种通过检查证书来代替运行节点的程序。

### 获取证明 {#get-a-proof}

| 路由 | 返回内容 |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | 一个区块的最终性证明 |
| `GET /v1/bridge/finality/interval/{from}/{to}` | 最多 64 个连续区块的证明 |
| `GET /v1/bridge/finality/bundle/{height}` | 证明以及网络 ID |
| `GET /v1/bridge/finality/attestation/{height}` | 关于最新区块的声明，由此节点签名 |
| `GET /v1/bridge/finality/attestation/latest` | 同上，适用于当前最新的任意区块 |

`SumeragiFinalityProof` 包括三个部分：区块头；完整的已签名区块，及其 Commit 证书和执行结果；该高度的验证节点委员会，以及每个验证节点的密钥持有证明。响应默认采用 Norito；如果通过 `Accept` 请求头指定，则返回 JSON。

获取认证声明需要一个新生成的 32 字节挑战值，以小写十六进制形式放在 `X-Iroha-Finality-Challenge` 请求头中。它告诉你某一个节点所看到的内容，不能代替最终性证明。

::: warning
这些证明包含完整的区块。在公共网络上，任何人无需账户即可读取它们，其中包括属于受限数据空间的条目。如果这对某些节点来说不可接受，在这些节点上设置 `torii.require_api_token`。具有本地最终性的私有数据空间始终需要其令牌。
:::

### 检查证明 {#check-the-proof}

证明自己指定了其委员会，因此仅凭证明本身是不够的。从你信任的内容开始，逐个向前验证：

1. 从你信任的来源获取已签名的创世区块，而不是从你正在检查的节点获取。将它与链 ID 和创世验证节点一起传给 `SumeragiFinalityVerifier::new`。
2. 先验证区块 1 的证明，再验证区块 2，依此类推。验证器只接受下一个高度。对于每个区块，它会检查与父区块的链接、父区块安排的委员会，以及合并后的签名。
3. 使用 `verify_committed_transaction` 确认某笔交易及其成功结果包含在已验证的区块中。

Rust 客户端可以在一次调用中获取并检查下一个证明。其中 `client` 是 `iroha::blocking::Client`，`verifier` 是步骤 1 中的 `SumeragiFinalityVerifier`：

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` 只检查证明的结构，不验证委员会的真实性。

为避免每次都从创世区块开始，使用 `export_checkpoint` 保存检查点，并使用 `from_trusted_checkpoint` 加载它。检查点是新的信任起点。只加载由你自己创建或独立获取的检查点，切勿加载来自你正在检查的节点的检查点。

## 使用 SCCP 转移资产 {#move-assets-with-sccp}

SCCP 将 Taira 连接到以下网络：

| 网络名称 | 链 | 资产 | 该链上的代币 |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum，链 ID 1 | XOR | ERC-20，内置跨链桥 |
| `bsc-mainnet` | BNB Smart Chain，ID 56 | XOR | BEP-20，内置跨链桥 |
| `ton-mainnet` | TON | XOR | Jetton，内置跨链桥 |
| `ton-testnet` | TON 测试网 | XOR | Jetton，内置跨链桥 |
| `ton-testnet-kusd` | TON 测试网 | KUSD | Jetton，内置跨链桥 |

不支持其他任何网络或资产。

SCCP 采用锁定并铸造的方式。账本将原始资产锁定在只有协议才能扣减的托管账户中，另一条链上的合约则铸造相同数量的封装代币。反向转移时，合约销毁该代币，账本释放原始资产。每个合约都有固定的供应上限，没有所有者密钥或管理员密钥。

### 从 Taira 发送到另一条链 {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. 发送方签署 `RecordSccpMessage`，账本锁定相应数量。
2. 区块提交。其证书涵盖所有跨链消息的根。
3. 任何人都可以从 Torii 获取证明。
4. 他们将证明提交给另一条链上的合约。合约检查验证节点的签名、消息路径、nonce 和截止时间。
5. 合约向接收方铸造相同数量。

</FlowScene>

1. 发送方签署 `RecordSccpMessage`，其中包含网络、路由修订号、数量和接收方地址。账本锁定该数量，并记录一条带有唯一 nonce 和截止时间的消息。
2. 区块提交。其证书涵盖一个小型头部，其中包含所有跨链消息的根，因此证明立即可用。
3. 任何人都可以从 `GET /v1/sccp/messages/{message_id}/proof` 读取证明，并将其提交给合约。
4. 合约验证所有验证节点的合并签名、从消息到已签名根的路径，以及该 nonce 尚未使用。随后，它向接收方铸造代币。

接收方和数量是已签名消息的一部分，因此提交证明的人无法更改它们。

如果在截止时间（默认 7 天）之前无人提交证明，合约就不能再据此铸造。此后，任何人都可以在另一条链上作废该 nonce，并使用 `SubmitSccpOutboundVoidV1` 在 Taira 上证明已作废。账本会向发送方退款。

已铸造的转移无法撤销。请仔细检查接收方地址。

### 将资产转回 Taira {#bring-assets-back-to-taira}

1. 持有人在 Ethereum 或 BNB Smart Chain 的合约上调用 `transferToTaira`，或在 TON 上销毁 Jetton，并指定 Taira 接收方。
2. 另一条链最终确认该销毁操作。
3. 任何人都可以收集证据，并在 Taira 上提交 `SubmitSccpInboundMessageV1`。
4. 每个 Taira 验证节点都会依据账本自身存储的另一条链的轻客户端检查证据。如果证据有效，账本将资产释放给接收方。

如果路由已暂停，已证明的领取请求会以 `Pending` 状态等待。之后，任何人都可以使用 `SettleSccpV1` 重试，无需新的证明。应尽快提交销毁证据：每个轻客户端只在有限的时间内接受证据。

没有 XOR 支付费用的接收方也可以独自领取。有效的自行领取不收取交易费用。账本会从其释放的数量中扣除少量费用，默认为 0.01 单位的该资产。

### Taira 如何检查其他链 {#how-taira-checks-the-other-chains}

账本为每条源链存储一个轻客户端：

| 链 | 轻客户端检查的内容 |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | 同步委员会中至少三分之二成员对某个已最终确认区块的签名 |
| BNB Smart Chain | 验证节点集合中至少三分之二成员的快速最终性投票 |
| TON | 超过三分之二的验证节点权重对某个主链（masterchain）区块的签名 |

从最终确认的区块出发，一条 Merkle 路径通向销毁事件本身。如果无人更新，轻客户端就会过时。任何人都可以使用 `AdvanceSccpLightClientV1` 推进轻客户端，该指令自带证明。

### 中继者的作用 {#what-relayers-do}

中继者是将证明从一条链带到另一条链的任何人：发送方、接收方或某项服务。中继者不需要权限、质押或特殊密钥。他们在自己提交证明的链上支付费用。中继者可能缓慢或缺席，但无法伪造、重定向或重放转移。

验证节点默认还会运行一个维护程序。它更新轻客户端，让空闲网络持续产生 SCCP 所需的区块，并监视合约中是否出现 Taira 从未签发的证书。它使用其他链的公共端点，以及一个无需资金的密钥。它不会为你递送转移。在 `[sccp.keeper]` 和 `[sccp.light_client_keeper]` 下配置它。

### 你需要信任什么 {#what-you-trust}

- **从 Taira 转出：** 合约信任 Taira 的验证节点。已离开的验证节点仍然拥有旧密钥，因此，只要还有任何合约可能接受该密钥，其质押就会保持锁定并可被罚没。任何人都可以使用 `SubmitSccpForgeryEvidenceV1` 举报伪造的证书。默认情况下，每个合约对一个委员会的信任持续 14 天。如果无人及时向合约提供更新的委员会，合约就会停止铸造，等待中的转移可以作废并退款。
- **转入 Taira：** 账本信任源链的最终性、Taira 自己的验证节点，以及经议会批准的轻客户端起点。
- **治理：** 议会控制路由和轻客户端。

一旦有合约使用了伪造的证书，议会可以隔离该路由。此后，领取请求从剩余资产中支付，金额可能低于其全部价值。

### 治理机制必须激活的内容 {#what-governance-must-activate}

只有当网络的创世区块包含 `InitializeSccpV1` 时，该网络上才存在 SCCP。该指令设置参数并创建托管账户，但不创建路由。之后，[SORA 议会](/zh-hans/blockchain/governance.md)必须通过 SCCP 路由提案实施以下每个步骤：

| 步骤 | 操作 |
| -------------------------------- | ---------------------------- |
| 安装源链的轻客户端 | `InitializeLightClient` |
| 注册已部署的合约 | `RegisterRoute` |
| 开放路由以供转移 | `ActivateRevision` |

新路由的初始状态为 `Staged`，激活之前不能承载价值。议会还可以暂停路由、替换路由、停止新的转出、停用路由，或冻结轻客户端。一个规模较小的公民小组可以快速暂停某个网络。它不能执行其他任何操作，并且其暂停会自行结束，默认期限为 10 天。

`RegisterRoute` 还有两个条件：议会使用的后量子投票机制必须合格，针对被隔离路由的核算也必须合格。本发布版本不包含对这两者的批准，因此账本会拒绝在生产网络上注册路由。唯一的例外是创世区块在 `sccp_test_network_operator` 中指定了运营方的测试网络。此时，该账户取代议会的位置，因此这样的网络不具备本页所述的保护。在这种网络上激活路由，还需要在创世区块中选择 SCCP 风险核算。

在某个网络上进行开发之前，先检查其状态：

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### 使用 CLI 转移 {#transfer-with-the-cli}

`iroha sccp` 涵盖整个流程：`send`、`finalize`、`burn`、`claim`、`void`、`refund` 和 `status`。它依据你提供的已签名创世区块和经过认证的账本状态副本来检查网络，而不是依据节点的说法。使用 `iroha sccp export-cut` 保存该副本。每次转移都有一个流程 ID。崩溃后重复使用该 ID，即可继续同一次转移。

读取路由位于 `/v1/sccp/*` 下，无需账户。参见 [Torii 端点](/zh-hans/reference/torii-endpoints.md#nexus-bridges-and-storage)。

## 通用跨链桥指令 {#generic-bridge-instructions}

数据模型还为其他跨链桥设计定义了 `SubmitBridgeProof` 和 `RecordBridgeReceipt`。账本没有针对其证明格式的验证器，并会拒绝每一次提交。不要基于它们进行开发。要连接另一条链，在你的跨链桥的 Iroha 一侧使用最终性证明。

## 相关页面 {#related-pages}

- [共识](/zh-hans/blockchain/consensus.md)
- [治理](/zh-hans/blockchain/governance.md)
- [支付](/zh-hans/blockchain/payments.md)
- [跨链桥最终性规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [SCCP 规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [EVM 合约](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
