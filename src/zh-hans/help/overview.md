---
translation_locale: zh-hans
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# 故障排除 {#troubleshooting}

请使用同一网络的 URL 和客户端配置，并替换 `<…>` 中的值。

[我的付款到了吗？](/zh-hans/get-started/using-iroha.md#did-my-payment-arrive) · [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md) · [运维手册](/zh-hans/guide/best-practices/operations.md#runbooks) · [获取支持](./index.md#community)

<DiagnosticGuide />

## 交易卡住了 {#transaction-stuck}

如果提交在返回哈希值之后超时，在构建另一笔交易之前先查询该哈希值。盲目重新提交会创建一个重新获取报价并签名的新载荷。

::: details 快速检查 · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

只有在交易达到 `Applied` 终态后，最后一条命令才会成功。将哈希值保存在测试证据中；绝不要将私钥或完整的客户端配置与其一起保存。

:::

HTTP `202` 或已排队状态只证明交易已准入。继续轮询带类型的状态，直到变为 Applied、Rejected、Expired，或达到有界的超时时间。

[提交并验证交易](/zh-hans/cookbook/submit-and-verify-transactions.md#verify)

## 交易被拒绝 {#transaction-rejected}

`Rejected` 表示执行失败。在更改指令、权限、手续费支付方式或指令所依赖的状态之前，请先查看拒绝原因。

::: details 快速检查 · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

费用报价可能在签名之前被拒绝。检查 `--fee-payer authority`、授权账户的 XOR 余额和网络 ID。

:::

**验证**

解决报告的问题。如果获准重新提交，请用新的哈希值确认状态已达到 `Applied`。

[交易被拒绝](./integration-issues.md#transactions-are-rejected)

## 余额没有变化 {#balance-unchanged}

核对网络、收款人和资产。达到 `Applied` 后，将余额与预期金额进行比较。本例查询 XOR 余额。

::: details 快速检查 · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

在变为 Applied 后，区块浏览器立即返回 `404`，可能表示你访问的节点落后一个区块。重试读取；不要重新提交交易。

[查询返回空结果](./integration-issues.md#queries-return-empty-results)

## SDK 无法连接 {#sdk-connection}

在运行应用的主机上检查。纠正 URL，等待 `Ready` 响应，然后通过 SDK 再次读取。

::: details 快速检查 · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` 只用于判断进程是否响应。使用 `/readyz` 进行流量准入。它会返回 `Ready`，或返回 `503` 以及一个不说明原因的 `service_unavailable` 错误。如果收到 `503`，查看 `/status` 和节点日志。

:::

如果对等节点在 Docker 或 Kubernetes 中运行，使用客户端进程可以访问的主机地址或服务地址。容器内的 `127.0.0.1` 并不指向主机。

[客户端无法连接](./integration-issues.md#client-cannot-connect)

## 无法从 Taira 水龙头领取测试币 {#faucet-failed}

水龙头返回代码为 `account_faucet_disabled` 的 `503`，表示该部署没有水龙头。如果是 `502` 或超时，等待服务恢复。如果 `submit` 被中断，在准备另一个领取请求之前，使用 `taira account faucet resume --journal ./taira-faucet-journal` 继续现有的领取请求。

::: details 快速检查 · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

政策会列出发行方、资产和数量。执行 `prepare` 和 `submit` 后，请确认领取的数量已反映在余额中。

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[领取测试网 XOR](/zh-hans/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## 事件流或区块流提前停止 {#event-stream}

`stream_error` 事件表示服务器检测到滞后或其他导致流终止的情况。Torii 只发送一次该事件，然后关闭流。

::: details 快速检查 · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

请求事件流，并以 JSON 作为错误响应的回退格式。禁用 curl 缓冲。该命令在 15 秒后结束；在没有活动的时段只收到心跳注释属于正常情况。

:::

不要发送 `Last-Event-ID`。Torii 的 SSE 端点是向所有订阅者分发的实时流，而不是重放日志，并且会拒绝重放请求。

开启新流，查询账本的当前状态以补齐中断期间的缺口。将下一个事件与直接读取同一对象的结果进行比较。

[流式接收事件](/zh-hans/cookbook/stream-events.md#verify)

## 节点没有出块 {#no-blocks}

`blocks` 是账本高度，`peers` 是已连接的对等节点数，`queue_size` 是等待中的交易数。验证节点不会创建空区块，因此空闲网络的高度保持不变是正常现象。

::: details 快速检查 · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

如果队列中有任务且所有节点的区块高度都停滞，请检查法定人数并恢复连接。如果仍然无法提交区块，请通知值班人员。

[共识停止](/zh-hans/guide/best-practices/operations.md#stalled-consensus) · [队列饱和度](/zh-hans/guide/best-practices/operations.md#queue-saturation) · [新网络不产生区块](./deployment-issues.md#new-network-creates-no-blocks)

## 检查密钥 {#check-the-keys}

`iroha3d --config <file> --check-config` 会报告与 `public_key` 不匹配的私钥。

::: details 快速检查 · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

验证解析后的配置和可用的创世材料，然后退出，不绑定网络套接字。配置和创世区块均有效时，守护进程输出 `Ready`；配置有效但本地没有创世区块时，输出 `Pending`。与真正启动时一样，如果缺少 SoraNet 传输身份或流式传输身份，会先创建该身份。

:::

- [`public_key`](/zh-hans/reference/peer-config/params.md#param-public-key) 与节点的 `secrets/validator.key` 中的密钥
- [`trusted_peers`](/zh-hans/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/zh-hans/reference/peer-config/params.md#param-trusted-peers-pop)，其中必须包含每个验证节点的持有证明

[排查配置问题](./configuration-issues.md)
