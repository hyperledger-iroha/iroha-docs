---
translation_locale: zh-hans
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# 使用Iroha {#using-iroha}

Iroha 记录谁拥有资产以及哪些资产转移成功。钱包可让您查看请求并使用您的帐户对其进行授权。您可以在这里练习，无需创建帐户或转移资金。

## 选择网络 {#choose-a-network}

使用 Taira 进行测试 XOR 的练习。Minamoto 使用真实的 XOR。每个网络都有单独的余额。在发送任何内容之前，请检查两个钱包中的网络。

在支持 Taira 的钱包中创建单独的测试账户。如果钱包提供水龙头功能，可通过它申请测试用 XOR。签名前请确认网络和金额，然后等待余额更新。

[领取测试网 XOR · CLI](/zh-hans/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## 收到付款 {#receive-a-payment}

在您的钱包中打开接收帐户并共享其公共 I105 地址。准确复制整个地址，包括大写字母和日语字符。切勿共享私钥或恢复短语。

别名是帐户的可读名称。要求发件人将他们的钱包解析的地址与您的进行比较。

<AddressInspector />

颜色分隔网络前缀、帐户标识符和校验和。该图仅显示了部分。使用您的钱包验证地址并单独确认收件人。

## 连接钱包并发送 {#connect-a-wallet-and-send}

1. 打开受信任的应用程序。在接受连接之前检查其名称和请求的权限。
2. 选择资产和金额。将钱包中的完整收件人地址和网络与预期目的地进行比较。
3. 检查谁支付费用以及最高费用。拒绝任何意外的请求。批准连接和批准付款是不同的决定。
4. 批准一次并保存交易哈希。完成后断开应用程序的连接。

处理请求需要支付手续费。如果您转出 1 XOR 并支付 0.01 XOR 的手续费，总支出为 1.01 XOR，收款人会收到 1 XOR。

## 练习转移 {#practice-a-transfer}

选择一个结果并完成一个测试代币的模拟转移。余额和费用只是示例。没有请求离开此页面。

<PaymentPractice />

## 我的付款到了吗？ {#did-my-payment-arrive}

在正确的网络上查找原始哈希值。查看交易结果以及收款账户中具体资产的余额。如果钱包失去连接，请在再次发送之前检查相同的哈希值。

[检查测试交易](/zh-hans/get-started/explore.md#read-a-block)

[获取有关付款失败的帮助](/zh-hans/help/overview.md)

[了解帐户和别名的工作原理](/zh-hans/blockchain/accounts.md)
