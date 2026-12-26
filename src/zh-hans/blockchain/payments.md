---
translation_locale: zh-hans
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 支付 {#payments}

Iroha 可以在一个原子步骤中转移资金，向双方证明资金已转移，并在之后依据原始支付进行退款。本页介绍原生支付指令、回执、退款、费用、支付 QR 码、ISO 20022 桥接和离线钱包。

选择适合任务的工具：

| 你想要 | 使用 |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| 转移一次资产，无需跟踪发票 | [`Transfer`](/zh-hans/blockchain/instructions.md) 指令 |
| 对一张发票只支付一次，并保留回执 | 包含一笔资金移动的 `SettleAtomic` |
| 向多人付款或兑换资产，要么全部完成，要么全部不做 | 包含多笔资金移动的 `SettleAtomic` |
| 在条件达成之前保管资金 | 带有托管分支的 `SettleAtomic`，或[原生托管](/zh-hans/blockchain/escrow.md) |
| 隐藏参与方和金额 | [原子隐私结算](/zh-hans/get-started/atomic-private-settlement.md) |
| 连接使用 ISO 20022 的银行系统 | [ISO 20022 桥接](#accept-iso-20022-messages) |
| 在没有网络的情况下，从手机到手机付款 | [离线钱包](#pay-offline)，尚未达到生产使用标准 |

`SettleAtomic` 支付是公开的。任何能读取该数据空间的人都能看到付款方、接收方、资产、金额和业务参考号。

## 使用 SettleAtomic 支付 {#pay-with-settleatomic}

`SettleAtomic` 是一条携带完整付款单的指令：

| 字段 | 含义 |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | 必须执行该支付的网络 |
| `settlement_id` | 业务标识：一个 `owner` 账户和一个 `reference` |
| `movements` | 最多 255 笔资金移动，每笔包含来源余额、接收方和金额 |
| `escrows` | 最多 16 笔金额，在满足各自条件之前保持锁定 |
| `expires_at_height` | 可以执行该支付的最后区块高度 |
| `metadata` | 签名所涵盖的附加数据 |

一张付款单至少需要一笔资金移动或一笔托管。账本在更改任何余额之前会检查每个结算分支，因此要么全部应用，要么都不应用。由此产生三条规则：

- 每个来源必须能够以付款单执行之前的余额支付其款项。在同一付款单中收到的资金不能用于支付另一笔资金移动。
- 每个接收方账户都必须已经存在。
- 资金移动必须按来源和接收方排序，且不得重复。JavaScript 构建器会为你排序。

以下 JavaScript 示例为一张发票构建一笔 12.5 单位的支付：

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### 为每笔支付设置业务标识 {#give-each-payment-a-business-identity}

`settlement_id` 指明业务事件，例如发票或订单。其 `owner` 必须是在该付款单中付款的账户；对于单笔支付，它就是付款方。两个付款方可以使用相同的 `reference`，而不会发生冲突。

成功的支付会永久用掉其标识。正因如此，重试才是安全的：

- 如果你再次发送同一笔支付，账本会以 `AlreadySettled` 拒绝该副本，并指向原始支付所在的区块。
- 如果你以不同的金额、接收方或过期时间重复使用该标识，则会以 `ConflictingIntent` 被拒绝。

被拒绝的副本不会移动任何资金。对于只有一笔资金移动、没有托管且由付款方签名的支付，该副本也不产生费用。

不要根据金额或接收方来构造参考号。否则，更改后的订单会得到新的标识，客户就可能付款两次。

### 从多个账户付款 {#pay-from-more-than-one-account}

签名者只能扣减自己的余额。其他每个付款方都必须先表示同意，即向签名者授予 `CanExecuteSettlement` 权限。该权限指定确切的余额、结算标识以及完整付款单的哈希值。只要任何条款发生变化，哈希值就会变化，权限也就不再适用。在付款单执行之前，付款方可以随时撤销该权限。

在 JavaScript 中，`settleAtomicIntentHash` 返回需要批准的哈希值。

### 锁定资金直到条件满足 {#lock-money-until-a-condition-is-met}

托管分支从来源扣减金额，并由账本保管。当指定的认证方确认条件时，受益方收到该金额。如果他们没有在 `expires_at_ms` 之前确认，账本会向来源退款。此后，该托管的行为与任何[条件托管](/zh-hans/blockchain/escrow.md)相同。

## 获取并验证回执 {#get-and-verify-a-receipt}

成功的付款单会写入一份永久的 `SettlementReceipt`，其中包含解析后的资金移动、付款单的哈希值以及它开启的托管。失败的付款单不会写入回执。使用 `FindSettlementReceiptById` 查询读取回执。结算标识中的所有者可以读取它。其他任何人都需要针对该账户的 `CanReadAccountData`，或者 `CanReadAllLedgerData`。

查询结果只是一个节点的报告。在发货或为客户入账之前，自行验证该支付。SDK 支付客户端会检查从你信任的创世区块到该支付的区块证书，然后检查已签名的交易、其结果及其费用。只有检查通过才会返回 `VerifiedPaymentReceipt`。

`NativePaymentSession` 在 Rust、用于 Node.js 的 JavaScript、Swift、Kotlin 和 Java 中处理这一流程。它适用于由付款方签名的、单个全局余额的一笔资金移动。它在磁盘上保存加密的日志文件，因此崩溃不会导致支付丢失或重复：

| 操作 | 作用 |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | 查找之前是否已成功。如果没有，则最多签署并发送一笔新交易 |
| `resume` | 继续处理已经签署的交易。它从不签署新交易 |
| `recover` | 只检查结果。它不签署也不发送任何内容 |

超时之后，调用 `resume` 或 `recover`，而不是发起新的支付。CLI 提供相同的操作：

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

[CLI 参考](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments)介绍了输入文件以及 `workflow-id`、`resume`、`recover` 和 `credit` 命令。

### 只为客户入账一次 {#credit-a-customer-once}

为众多客户接收付款的银行或商店可以将已验证的回执传给 `PaymentInbox`。即使同一证据多次到达或服务重启，它也只为每个支付标识存储一条入账记录。将这条存储的记录视为入账，不要再另行增加单独的余额。

## 对支付进行退款 {#refund-a-payment}

退款由收款方签署。它是一笔方向相反的新 `SettleAtomic` 支付，并通过元数据与原始支付关联：

| 类型 | 元数据键 | 金额 |
| ------- | ------------------------------- | ------------------------------------------------------- |
| 全额 | `native_payment_full_return` | 全部原始金额 |
| 部分 | `native_payment_partial_return` | 少于原始金额，并带有由你分配的部分编号 |

账本会跟踪原始支付中还有多少金额可以退回。所有关联退款的总和绝不能超过该金额，即使多笔退款进入同一个区块也是如此。每笔退款都有自己的回执，原始回执不会改变。

只有由付款方直接签名、且针对单个全局余额的支付才能有关联退款。批次、托管以及来自智能合约的支付不能有关联退款。向付款方进行普通的转移也可行，但账本不会将其与原始支付关联。

JavaScript、Swift、Kotlin 和 Java 使用 `fullReturn` 构建全额退款。Rust SDK 通过 `NativePaymentFullReturnRequest` 和 `NativePaymentPartialReturnRequest` 构建这两种退款。

## 支付费用 {#pay-the-fees}

网络可以对每笔交易收取费用。签名者声明由谁支付，以及最多可以收取多少：

1. 将未签名的交易发送到 `POST /v1/fees/quote`。节点返回每项收费的费用。
2. 将报价作为签名的最高限额复制到交易中。账本收取的费用绝不会超过你签署的限额。
3. 签名并提交。实际费用会显示在交易结果中。

支付方可以是签名者，也可以是赞助方。赞助方为设有预算和规则的资金库注资，已登记的用户便无需支付费用。参见[为私有数据空间赞助费用](/zh-hans/get-started/private-dataspace-fee-sponsor.md)。

网络还可以对以某一种零售资产进行的支付单独收取验证费。[SORA 议会](/zh-hans/blockchain/governance.md)必须先实施相应的策略。该策略规定每个已登记钱包每月可以免费进行多少笔支付、此后每笔支付的价格，以及取决于平均余额的每月维护费。从 `POST /v1/validation-fee/quote` 获取确切费用。

## 使用 QR 码请求付款 {#request-a-payment-with-a-qr-code}

付款请求 QR 码包含接收方和网络，还可以包含资产、金额和简短说明中的任意几项。Rust、JavaScript、Kotlin 和 Swift SDK 读写相同的格式。在 JavaScript 中，对应的函数是 `encodePaymentQrV1` 和 `decodePaymentQrV1`。

请求没有签名，不能证明是谁创建了它。钱包必须检查网络是否与自己的网络一致，向用户显示接收方、资产、金额和费用，并将说明视为不可信的文本。

## 接收 ISO 20022 报文 {#accept-iso-20022-messages}

ISO 20022 是银行用于支付的报文格式。节点可以运行一个桥接服务，将其中两种报文转换为原生支付：

| 报文 | 含义 | 在账本上的结果 |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | 银行之间的客户贷记转账 | 一笔 `SettleAtomic` |
| `pacs.009` | 金融机构之间的转账 | 一笔 `SettleAtomic` |
| 其他 | 状态、退回、取消、证券、抵押品 | 仅作记录，不移动资金 |

桥接默认关闭。在 `[torii.iso_bridge]` 下将其开启。运维人员将 IBAN 映射到账户，将货币映射到资产，为每种货币设置最高金额，并列出参与机构及其签名密钥。内置的配置方案根据 `generic-iso20022`、`swift-cbpr-plus`、`fedwire-funds`、`sepa-sct-inst` 或 `securities-csd` 的规则检查报文。

实践中有三点最为重要：

- **已接受不等于已付款。** 桥接在存储报文后返回 `202 Accepted`。持续轮询该报文，直到其交易提交，并在为任何人入账之前验证回执。
- **未经同意，桥接无法划走资金。** 它使用自己的账户签名。如果付款债务人是另一个账户，该账户必须先针对确切的付款单授予 `CanExecuteSettlement`。
- **`pacs.004` 退回只是一份报告。** 它不会向付款方退款。你还需要发送一笔关联退款。

配置方案只验证报文，不会将节点连接到 Swift、Fedwire 或 SEPA。路由和必填字段参见 [ISO 20022 参考](/zh-hans/reference/torii-endpoints.md#iso-20022-bridge)。

## 结算买卖交易 {#settle-trades}

这些指令将一笔买卖的两方一起结算。每条指令都需要其所扣减的每个账户的确切同意：

| 买卖类型 | 指令 | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| 券款对付 | `DvpIsi` | `iroha app settlement dvp` |
| 同步交收 | `PvpIsi` | `iroha app settlement pvp` |
| 按预言机汇率进行的货币兑换 | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| 回购协议 | `RepoIsi`、`ReverseRepoIsi` | `iroha app repo` |
| 债券票息和赎回 | `RegisterBond`、`RecordBondCashflow` 等 | 无 |

货币兑换通过兑换走廊进行：这是一项受治理的策略，指定两种资产、汇率数据源、储备所有者，以及每笔支付和每个时间窗口的限额。账户需要 `CanSetFxCorridorPolicy` 才能更改兑换走廊。

[回购协议](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md)和[债券](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md)的规范给出了各自的完整规则。

## 离线支付 {#pay-offline}

Kagemusha 是一种钱包协议，用于在没有网络的情况下从手机到手机付款。它的使用方式类似于从账户中取出的现金。

::: warning
Kagemusha 已在节点以及 Kotlin 和 Swift SDK 中实现，但尚未达到生产使用标准。完整流程仍需在实体手机上使用真实的证明进行合格性验证，并且其证明系统尚未完成独立审查。不要充入真实价值。
:::

<FlowScene name="offlinePayment">

1. 付款方在线时从账户充入价值。
2. 收款方的手机显示付款请求。
3. 付款方的手机返回一笔附带证明的支付。收款方的手机在没有网络的情况下对其进行检查。
4. 收款方稍后上线，并将价值转出到账户。

</FlowScene>

1. **登记。** 手机在线时，在其安全硬件中创建支付密钥。发行方检查厂商的硬件认证声明，并为钱包签署凭据。运维人员通过 `torii.kagemusha_enrollment` 启用此服务。
2. **充入。** 账本将金额从账户移至储备，并写入一份充入回执。此后，钱包可以离线花费该金额。
3. **付款。** 收款方的手机为该付款方和金额生成请求。付款方批准后，其手机返回一笔支付，并附带零知识证明，证明该价值来自真实的充入且之前未被花费。收款方的手机自行检查证明，并以入账回执作答。整个过程没有服务器参与。
4. **转出。** 任何持有者都可以上线，将价值转回为账户余额。储备对每次转出只支付一次。

手机完成一个本地证明步骤后，收到的价值可以再次离线花费。转手次数没有限制。

需要了解以下限制：

- **付款方的手机一旦提交支付，该支付即为最终。** 没有取消、超时或退款。如果连接中断，付款方只能将同一笔支付重新发送给同一收款方。
- **安全性取决于手机。** 防止双重支付的前提是：厂商操作系统未被 root 或越狱，并且安全硬件工作正常。认证声明在登记时检查，无法保护之后被他人控制的手机。
- **每种资产首先需要一个储备账户。** 该账户将自己注册为储备，并需要针对该资产的 `CanManageKagemushaWallet`。该注册是永久的。

充入和转出是普通的账本记录：账户、资产和金额都是公开的。手机之间的支付不会发送到账本，但并不匿名。手机之间会交换钱包 ID 以及每个账户 ID 的哈希值，因此每一方都能识别自己已经知道的账户。

### 在手机之间传输数据 {#move-data-between-phones}

手机可以通过 QR 码、NFC 或近距离连接交换这些消息。Petal Stream 是另一种方式：一种由樱花花瓣构成的动态码，由一块屏幕播放，由另一部手机的摄像头读取。摄像头可以从任意一帧开始读取，也可以跳过一些帧，因为该流会持续发送修复数据。不需要接收方作出任何应答。

Petal Stream 可以承载任何小型载荷，在接收方默认设置下最多 65,536 字节。它只检查传输错误，不加密也不签名，因此任何拍摄屏幕的人都能读取载荷。

Rust、Kotlin、Swift、JavaScript、Python 和 C# 库都实现了它。使用 CLI 试用：

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## 相关页面 {#related-pages}

- [原生资产托管](/zh-hans/blockchain/escrow.md)
- [原子隐私结算](/zh-hans/get-started/atomic-private-settlement.md)
- [互操作性](/zh-hans/blockchain/interoperability.md)
- [欺诈监控](/zh-hans/guide/security/fraud-monitoring.md)
- [原生结算规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [支付 QR 码规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Petal Stream 规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
