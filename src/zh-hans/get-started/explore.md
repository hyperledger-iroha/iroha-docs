---
translation_locale: zh-hans
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# 探索Taira {#explore-taira}

从浏览器检查公共测试网络。从离线示例开始或从 Taira 请求快照。您不需要钱包、代币或安装。

## 读取一个块 {#read-a-block}

高度以块为单位。队列对等待进入区块的交易进行计数。空闲网络可以保持在相同的高度。

`peers` — 连接到此节点的其他节点数量。

<TairaExplorer />

## 阅读收据 {#read-a-receipt}

将收据上的哈希值与钱包中的哈希值进行匹配。区块号告诉您交易记录在哪里。一个块可以包含被拒绝的交易，因此也要检查单个结果。

- `authority` — 授权这笔交易的账户。
- `status` — 记录在区块中的交易结果。比较示例区块中的两笔交易，只有一笔成功。

查找仅将公共交易哈希发送到 Taira。切勿输入私钥。如果收据丢失，请验证网络并稍后再次检查相同的哈希值。

## 自己尝试一下 {#try-it-yourself}

[练习钱包支付](/zh-hans/get-started/using-iroha.md)

[用代码读取公共数据](/zh-hans/cookbook/query-ledger-state.md)

[创建测试账户并为其提供资金](/zh-hans/cookbook/connect-to-taira.md)
