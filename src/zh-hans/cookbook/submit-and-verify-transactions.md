---
translation_locale: zh-hans
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 提交并验证交易 {#submit-and-verify-transactions}

## 结果 {#outcome}

对 Taira 交易进行预检，接受确切的费用报价，签名并提交该交易，等待 Applied 最终状态，并通过哈希值验证已提交的交易。

<FlowScene name="feeQuote">

1. 客户端将未签名的交易发送到 Torii，并请求费用报价。
2. Torii 返回确切的费用。
3. 客户端将报价添加到交易中，并对交易签名。
4. 客户端只提交一次已签名的交易。
5. 验证节点将交易提交到区块中。
6. 客户端持续查询状态，直到读到 `Applied`。

</FlowScene>

## 前提条件 {#prerequisites}

- 由[连接到 Taira](./connect-to-taira.md) 生成的已注资 `taira.client.toml` 和 `TAIRA_ACCOUNT_ID`。
- 当前的 `iroha` CLI 和 `jq`。
- 一次性的 Taira 签名者。不要在 Minamoto 上重复使用其密钥或这些写入命令。

## 步骤 {#steps}

### 1. 预检端点、授权账户与费用余额 {#_1-preflight-the-endpoint-authority-and-fee-balance}

首先读取队列快照，然后确认授权账户的费用余额可见。

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

如果账户或费用余额不存在，停止操作。如果授权账户无法付费，即使指令有效，也无法通过费用准入。

### 2. 获取报价、签名，并且只提交一次 {#_2-quote-sign-and-submit-once}

CLI 发送确切的未签名载荷以获取费用报价，将已接受的支付意图绑定到交易中，签名，然后提交。JSON 模式会一并返回交易哈希、已签名的交易和已接受的报价。

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

在本示例中不要使用 `--no-wait`。该命令会等待确认，然后才写入成功的回执。

### 3. 等待流水线终态 {#_3-wait-for-terminal-pipeline-state}

使用带类型的状态辅助函数，而不要从 HTTP 接受或队列准入推断成功。使用 `--wait` 时，该命令会查询整个网络，并且只有在交易变为 Applied 时才会成功。

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` 和 `Expired` 是最终的失败状态，不是可以重试的成功状态。在更改或重新构建交易之前，记录其原因。

### 4. 读取已存储的交易 {#_4-read-the-stored-transaction}

流水线状态说明处理是否已完成。交易查询则验证已准入的交易以相同的哈希值存储。

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

区块浏览器是同一笔交易的第二个只读视图。它以大写形式写出哈希值并附带校验和，格式为 `hash:<HEX>#<CHECKSUM>`。

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

要发送你自己的指令，将其 JSON 数组通过管道传给 `tx stdin`。添加 `--emit-instructions` 后，任何 CLI 写入命令都会输出其指令而不提交；`--stdin-instructions` 将通过管道传入的指令放在命令自身的指令之前。以下命令在一笔原子交易中发送两条指令：

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

对于会更改状态的指令，最后应查询被更改的对象。[元数据](./metadata.md)、[同质化资产](./fungible-assets.md)和 [NFT](./nfts.md) 示例包含这类操作后的状态读取。

## 验证 {#verify}

检查三条记录是否都对应同一个哈希，以及区块浏览器报告的是 `Committed` 而不是 `Rejected`：

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

保留提交回执和最终状态作为测试证据。它们包含公开的交易材料，不包含签名密钥。

## 故障排除 {#troubleshooting}

- HTTP `202` 或已排队状态只证明交易已准入。继续轮询带类型的状态，直到变为 Applied、Rejected、Expired，或达到有界的超时时间。
- 如果提交在返回哈希值之后超时，在构建另一笔交易之前先查询该哈希值。盲目重新提交会创建一个重新获取报价并签名的新载荷。
- 对于绝不能重复发送的支付，使用 `tx prepare --journal <DIR> < instructions.json` 对其签名，然后使用 `tx submit --journal <DIR>` 发送。中断之后，`tx resume` 会继续跟踪同一笔已签名的交易，绝不会发送新的交易。
- 费用报价可能在签名之前被拒绝。检查 `--fee-payer authority`、授权账户的 XOR 余额和网络 ID。
- `Rejected` 通常表示指令验证、权限、费用或过时状态方面的问题。它是执行失败的已提交证据，不应重新归类为传输重试。
- 在变为 Applied 后，区块浏览器立即返回 `404`，可能表示你访问的节点落后一个区块。重试读取；不要重新提交交易。
- 如果某条特权指令在生成的本地网络上有效，但被 Taira 拒绝，应获取相应的 Taira 权限或受治理的命名空间分配。本地结果并不赋予公共网络上的权限。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的交易提交和费用报价实现](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [固定提交版本中的交易确认实现和测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [交易](/zh-hans/blockchain/transactions.md)
- [CLI 指南](/zh-hans/get-started/operate-iroha-via-cli.md)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
