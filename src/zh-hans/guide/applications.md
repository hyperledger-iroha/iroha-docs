---
translation_locale: zh-hans
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# 构建一个应用程序 {#build-an-application}

使用 Node.js 24 运行六个小应用程序。每个应用程序都从本地示例数据开始并检查其结果。然后按照链接的操作指南将示例数据替换为账本操作。在新的本地网络上开始每个写入练习。

[启动本地网络](/zh-hans/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">下载示例</a>

## 忠诚度积分 {#loyalty-points}

运行下载目录中的第一个示例。发行100积分，奖励25给客户并兑换10。发行者保留75，客户持有15。剩余供应量为90。

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[注册并铸造积分资产](/zh-hans/cookbook/fungible-assets.md)

使用单独的客户帐户。获奖后，让客户授权兑换。比较销毁后的余额和总供应量。检查谁可以使用缺乏铸币许可的第二个帐户发放积分。

[授予范围权限](/zh-hans/cookbook/permissions-and-roles.md)

## 数字门票 {#digital-tickets}

发行一张编号票并将其转让给客人。门口查一下现在的主人，并记录一次入场情况。第二次扫描必定失败。

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[登记并转让门票](/zh-hans/cookbook/nfts.md)

将准入决策保留在单个原子操作中。在一个门上串行扫描或在多个门的合同中强制执行规则。等待入场记录后再开门。

[构建并测试合约](/zh-hans/cookbook/smart-contracts.md)

## 市场 {#marketplace}

为订单预留 12 个代币。交货后将其释放给卖方，或在取消时将其退还给买方。尝试两个分支并验证托管机构不能支付两次。

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[打开并检查托管](/zh-hans/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

使用托管标识符存储订单参考。发布后，验证最终状态和卖家余额。结算后退款是与原始收据相关的单独付款。

[发出退款](/zh-hans/blockchain/payments.md)

## 多签资金审批 {#treasury-approvals}

创建三个签名者，权重分别为1、1和2。总共需要3。前两个不能单独授权付款。重复签名不会增加任何重量。

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[注册政策并批准提案](/zh-hans/cookbook/multisig.md)

为国库提供资金，用转账替换示例元数据指令，并在批准之前审查确切的指令哈希。达到阈值后检查收件人余额。

## 钱包结帐 {#wallet-checkout}

将钱包与支付会话配对。显示金额和目的地。拒绝付款必须使订单未付款。批准后，将交易哈希与订单一起存储。

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[连接浏览器和钱包](/zh-hans/cookbook/wallet-connect.md)

先尝试拒绝。然后提交一笔已批准的付款，并将其收据与请求的金额和目的地进行比较，然后再履行订单。

## 支付监控 {#payment-monitor}

观看两次付款。第一个之后断开连接，重播副本并从存储的记录中恢复第二个。每笔成功付款计算一次。

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[订阅现场活动](/zh-hans/cookbook/stream-events.md)

提交前打开流。保留最后处理的块和交易哈希。重新连接后，协调每个丢失的块并忽略重复的哈希值。在记入订单之前确认结果。

[检查存储的交易](/zh-hans/cookbook/submit-and-verify-transactions.md)
