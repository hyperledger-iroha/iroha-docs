---
translation_locale: zh-hans
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 连接到 Taira {#connect-to-taira}

## 结果 {#outcome}

确认 Taira 可访问，从本地客户端配置派生规范的 I105 账户 ID，为签名者注入测试网 XOR，并提交一笔已获取费用报价的测试交易。本示例绝不会向 Minamoto 发送写入操作。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Python 3.11 或更高版本，以及[安装 Iroha 3](/zh-hans/get-started/install-iroha.md) 中的 `iroha` 和 `kagami` 二进制文件。
- 使用 Taira 链、网络 ID、端点、账户配置方案和专用测试网密钥创建的 `taira.client.toml`。按照[创建 Taira 客户端配置](/zh-hans/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)操作，并将该文件及其密钥排除在源代码管理之外。

## 步骤 {#steps}

### 1. 区分存活状态与就绪状态 {#_1-separate-liveness-from-readiness}

`/livez` 和 `/readyz` 是纯文本探针，`/status` 返回 JSON。如果正在运行的节点尚不能参与共识，`/readyz` 返回 `503` 属于正常情况。

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` 只用于判断进程是否响应。使用 `/readyz` 进行流量准入。它会返回 `Ready`，或返回 `503` 以及一句说明原因的文字。

### 2. 运行公共诊断 {#_2-run-the-public-diagnostics}

此检查是只读的，不会加载签名者配置：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

如果 doctor 命令报告 DNS、TLS、链或端点的硬性故障，不要继续执行写入。公共队列饱和是暂时的；等待一段时间，并按照有界的策略重试。

### 3. 在不输出机密的情况下派生 Taira 账户 ID {#_3-derive-the-taira-account-id-without-printing-a-secret}

只从配置中读取公钥，然后使用 Taira I105 配置方案对其编码。账户 ID 不包含域。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

输出是不含域的规范 I105 地址。`wallet@payments.universal` 之类的名称是别名，在要求严格的账户字段中使用之前必须先进行解析。

### 4. 领取测试网 XOR {#_4-claim-testnet-xor}

Taira 以 XOR（`xor#universal`）收取费用。读取水龙头策略，准备已签名的领取请求，然后提交。如果你的账户不存在，水龙头会创建该账户，并支付领取请求的费用。

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` 求解水龙头的工作量证明难题，并将已签名的领取请求保存到新目录。`submit` 发送该请求并等待结果。然后读取余额：

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

先运行 `musubi wallet create`，再运行 `musubi wallet fund`，只需两条命令即可完成相同的工作，并使用由 Musubi 管理的密钥。

## 验证 {#verify}

提交一条日志指令，保留 JSON 回执，并等待 Applied 最终状态。显式选择的 `--fee-payer authority` 是你所签名内容的一部分，CLI 会在签名之前获取确切的费用报价。省略 `--no-wait` 会使提交操作等待确认；显式的状态读取则证实流水线的最终状态。

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

只有在交易达到 `Applied` 终态后，最后一条命令才会成功。将哈希值保存在测试证据中；绝不要将私钥或完整的客户端配置与其一起保存。

## 故障排除 {#troubleshooting}

- 即使 `/livez` 和 `/status` 正常工作，`/readyz` 也可能返回 `503`。等待节点就绪；重新生成密钥不会改变其就绪状态。
- 水龙头返回 `404` 表示该部署没有水龙头。`502` 或超时表示公共服务故障；稍后重试。如果 `submit` 被中断，在准备另一个领取请求之前，运行 `taira account faucet resume --journal ./taira-faucet-journal`。
- 网络 ID 错误表示 Taira 已重置，或者该配置属于另一个网络。将 `network_id` 与运营方公布的值进行对比。
- I105 前缀错误表示公钥是使用错误的配置方案编码的。重新运行 `iroha tools address convert --profile taira`。
- 费用报价被拒绝通常表示授权账户没有 XOR，或者未显式选择费用支付方。
- 即使此测试成功，注册、铸造或命名空间管理仍可能被拒绝。这些操作需要单独的运行时权限；如果尚未获得 Taira 访问权限，在生成的本地网络上进行演练。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的 Taira CLI 诊断和水龙头源代码](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [固定提交版本中的显式费用选择和 CLI 提交源代码](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira 账户和水龙头指南](/zh-hans/get-started/sora-nexus-dataspaces.md)
- [客户端配置](/zh-hans/guide/configure/client-configuration.md)
- [交易](/zh-hans/blockchain/transactions.md)
