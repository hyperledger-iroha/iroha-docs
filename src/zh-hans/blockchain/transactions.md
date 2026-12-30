---
translation_locale: zh-hans
translation_source: /blockchain/transactions.md
translation_source_hash: 4a8623105d3a3852421bdfeca9a8cdae90aa1b0668afc5601b63eba4dbd8947b
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# 交易 {#transactions}

交易是执行区块链操作的已签名请求。可执行载荷可以是有序的[指令](./instructions.md)序列、合约调用、IVM 字节码或经证明的 IVM execution。有关当前合约执行模型，请参阅[智能合约](./smart-contracts.md)。

交易执行状态变化或可执行的工作.仅阅读检查使用签署的查询或公开阅读端点,并不会创建交易.

已提交的区块中被录取的交易与其执行结果,包括执行拒绝存储.在区块录取之前被拒绝的请求,如无效封装或排队拒绝的交易,不会存储在区块中.

关于保护隐私的资产流动,请参见 [匿名交易](./anonymous-transactions.md).匿名交易使用屏蔽的资产票据,承诺,取消符号和零知识证明,而不是公开账户到账户余额变化.

对于选择透明执行效果的证据,请参见 [FastPQ](./fastpq.md). FastPQ 在正常交易执行后消耗了执行见证人,并为支持状态过渡构建了确定性证明批量.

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

## 在 Taira 试看. {#try-it-on-taira}

使用探索者路线检查最近的公开 Taira 区块和交易状态,而不需要签署账户:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?page=1&per_page=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?page=1&per_page=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

为了跟踪您的应用程序之前提交的交易, 从列表中复制`hash`并检查探索者的详细路线:

```bash
TX_HASH='<transaction-hash>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

这仍是只读操作。提交交易需要已签名的 Norito 封装、正确的链 ID 和网络 ID、明确的费用支付方，以及通过水龙头获得资金的 Taira 账户。

运行 Taira 付费示例前，请按[在 Taira 获取测试网 XOR](/zh-hans/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)中带有准备步骤的水龙头流程为签名账户提供资金，再确认费用资产余额：

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET="$(
  curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
    | jq -er '.asset_definition_id'
)"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

如果水龙头路由返回 `502`，先等待并重试，再排查交易本身。

然后在提交交易时选择费用支付方。使用 `--fee-payer authority` 时，由签署账户支付，且 CLI 在签署前会以 Taira 的费用资产报价具体费用：

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

## 离线交易 {#offline-transactions}

Iroha 有两种离线交易工作流程:

- **离线签名**会在签名设备断开连接时创建普通的已签名交易。在在线客户端将已签名封包提交给 Torii 之前，交易不会被处理，因此它仍需正确的链 ID、权限主体、权限、费用和交易生命周期。
- **Kagemusha 离线现金**在已注册、由硬件提供保障的钱包在线时向其装载价值，支持两个钱包均离线时进行钱包间支付，并在钱包重新联网后将剩余价值卸载到账本账户。

Torii 提供一条 Kagemusha 变更路由：`POST /v1/kagemusha/enrollment`。它接受经过账户认证的 `application/x-norito` 注册帧，并返回不得缓存的私有响应。`/v1/kagemusha/{scheme}/wallets/{wallet}/` 下由账户签名的 SDK 读取路由会返回 Load 回执，以及 Load 和调用方 Activate、Unload 尝试的最终性证据；这些路由未列入 `/openapi.json`。仅凭响应本身并不能确立最终性：Swift 和 Android SDKs 共用的原生钱包核心会先根据其经过独立认证的创世和验证者纪元验证 Sumeragi 提交证书，然后才会使用某次 Load 或确认某次尝试。生命周期的账本侧使用携带 `KagemushaWalletLedgerV1` 指令的普通签名交易：

|动作| 用途 |
| --- | --- |
| `Activate` | 激活已注册的钱包；必须执行原生引导验证 |
| `IssueLoad` | 从付款方扣款，并原子地记录钱包的下一次 Load |
| `Unload` | 将完整的 Unload 申领支付到其绑定账户，最多一次 |
| `ClaimFee` | 将完整的费用申领支付给其固定受益人 |
| `Abandon` |放弃未使用的注册|

典型流程如下：

1. 使用具有类型化接口的 Swift 或 Android 钱包，通过 `/v1/kagemusha/enrollment` 注册钱包，然后将其激活。
2. 提交 `IssueLoad` 交易。执行时会检查预期的下一次 Load 序号和非零请求 ID，因此过期或被修改的重试会失败。如果响应丢失，应读取原始 Load 回执，而不是签署另一笔 Load。
3. 钱包离线时，在本地交换并验证钱包间支付；在确认每次转移之前，先持久化钱包状态。
4. 钱包重新联网后，提交其 Unload 申领并等待最终性。

已提交的 Send 会永久扣除付款方的价值。不存在退款、取消或超时撤销；投递确认丢失后，付款方只能再次向绑定的接收方出示相同的 Payment 字节。Receive 会使价值持久地归接收方所有，此后无需任何对账或结算。一旦接收方的本地谱系证明追溯到其当前钱包状态，接收方即可离线继续花费该价值；该证明不需要网络或交易对手。规范的 Payment 最多为 10,034 字节，与支付历史无关。可选的监管控制（例如每日或每月限额以及证明到期）默认处于禁用状态，只有已启用的控制才可能要求离线钱包重新联网。

这些保证的前提是：已发布的钱包应用运行在未经修改、未被攻破的原厂手机 OS 上。由硬件支持的支付密钥保护签名密钥的保管，而应用的持久化软件状态负责强制执行余额和重放保护。请参阅固定版本的 [Kagemusha 设计](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_single_design_proposal.md)。

Kagemusha 尚未通过发布资格认证：真实资金环境下的资格认证、组合式证明隐私论证的审查、iOS 状态持久性和恢复行为，以及在实体设备上进行的手机注册、激活和支付，仍未完成。请参阅固定版本的[资格认证目标](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_first_release_goals.md)。

以下示例使用 `Grant` 指令创建新交易。在该交易中，Mouse 将指定角色（`role_id`）授予 Alice。请参阅[完整示例](./permissions.md#register-a-new-role)。

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```
