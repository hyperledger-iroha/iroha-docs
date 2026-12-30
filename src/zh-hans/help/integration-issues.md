---
translation_locale: zh-hans
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# 排查集成问题 {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

[交易卡住了](./overview.md#transaction-stuck) · [余额没有变化](./overview.md#balance-unchanged) · [无法从 Taira 水龙头领取测试币](./overview.md#faucet-failed)

## 客户端无法连接 {#client-cannot-connect}

检查客户端配置是否指向对等节点的 Torii 地址：

```toml
torii_url = "http://127.0.0.1:8080/"
```

进行 CLI 检查时，显式传入同一个文件：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

如果对等节点在 Docker 或 Kubernetes 中运行，使用客户端进程可以访问的主机地址或服务地址。容器内的 `127.0.0.1` 并不指向主机。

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

对于公共 Taira 测试，首先进行未签名的端点探测：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

如果这些命令因 `502`、TLS、DNS 或超时错误而失败，在调试账户密钥或交易载荷之前，先修复网络可达性问题，或等待公共测试网端点恢复。

**验证**

在运行应用的主机上检查。纠正 URL，等待 `Ready` 响应，然后通过 SDK 再次读取。

## 交易被拒绝 {#transactions-are-rejected}

大多数交易失败是由身份或授权不匹配造成的：

- 客户端使用了其他网络的 `chain` 或 `network_id`，例如在你生成新的本地网络之后
- 账户没有在创世区块中注册，也没有由先前的交易注册
- 账户缺少执行器所要求的权限令牌或角色
- 账户无法支付交易费用
- 域标识缺少数据空间限定，例如 `domain.dataspace`

[交易被拒绝](./overview.md#transaction-rejected)

## 查询返回空结果 {#queries-return-empty-results}

查询结果为空并不总是表示查询失败。检查：

- 应创建该对象的交易已提交
- 所查询的域 ID、资产定义 ID 或账户 ID 是规范的
- 分页或过滤器没有排除预期的行
- 客户端连接到预期的网络，而不是另一个本地网络

检查域时，从范围最广的查询开始：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[余额没有变化](./overview.md#balance-unchanged)

## 事件流或区块流提前停止 {#event-or-block-streams-stop-early}

区块流和事件流的示例依赖 Torii 流式传输端点。确认对等节点仍在运行，然后使用超时进行测试：

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

到达指定时间后，`--timeout` 会结束整个订阅，即使事件仍在到达。`ledger blocks` 需要具有 `CanReadAllLedgerData` 权限的账户。生成的本地网络客户端拥有该权限。

[事件流或区块流提前停止](./overview.md#event-stream)

对于 HTTP 集成，将你的端点路径与当前的 [Torii 端点参考](/zh-hans/reference/torii-endpoints.md)进行比较。
