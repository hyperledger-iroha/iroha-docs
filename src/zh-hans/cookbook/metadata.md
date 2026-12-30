---
translation_locale: zh-hans
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 元数据 {#metadata}

## 结果 {#outcome}

读取 Taira 上的元数据，通过显式支付费用的交易设置并验证一个账户元数据值，然后再次移除该值。元数据是存储在账户、域、资产定义、NFT 或触发器上的小型 JSON 值映射。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Python 3.11 或更高版本，以及当前的 `iroha` CLI。
- 来自[连接到 Taira](./connect-to-taira.md) 的已注资 `taira.client.toml`。
- 对目标账户元数据的权限。本示例以所配置的授权账户自身为目标；其他账户则需要相应的确切权限。

## 步骤 {#steps}

### 1. 不使用签名者读取元数据 {#_1-read-metadata-without-a-signer}

元数据是从经过检查的 `Name` 到 JSON 的映射。空映射和过滤后的空输出都是有效结果。

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

使用元数据存储小型的描述性字段或索引字段。将大型载荷放在账本之外，改为存储摘要、URI 或 SoraFS 引用。

### 2. 派生目标账户 {#_2-derive-the-target-account}

只从 Taira 配置中读取公钥，并将其转换为不含域的规范 I105 形式。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. 设置一个 JSON 值 {#_3-set-one-json-value}

从标准输入读取的 JSON 会成为账户的 `cookbook_profile` 值。它必须是[规范 JSON](/zh-hans/blockchain/metadata.md#json-input-for-the-cli)：键已排序，不含空格，末尾没有换行符。全局 `--metadata <PATH>` 选项则不同：它将映射附加到交易本身，而不是附加到账户。

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI 会在签名前给出以 Taira 费用资产计价的确切费用报价，然后提交，并在返回前等待 Applied 最终性。

::: warning 权限边界

网络的执行器决定谁可以更改每个对象。更新另一个账户通常需要 `CanModifyAccountMetadata`；域、资产定义、NFT 和触发器各有针对特定目标的元数据权限。要在本地演练，使用 `./localnet/client.toml` 和该账户的规范 I105 ID 运行相同的命令。

:::

### 4. 移除该键 {#_4-remove-the-key}

首先读取已提交的值，然后提交单独的移除交易。

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

对于 Python 应用程序，对应的带类型构建器是 `Instruction.set_account_key_value` 和 `Instruction.remove_account_key_value`；使用 [Python 教程](/zh-hans/guide/tutorials/python.md#shared-setup)中会等待结果的辅助函数提交它们。

## 验证 {#verify}

设置交易之后，`meta get` 必须返回包含 `version: 1` 的对象。移除之后，直接查找必须不再返回值：

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

单独的账户读取可以区分元数据键缺失与网络故障或账户故障。生产代码在设置之后还应验证完整的 JSON 值。

## 故障排除 {#troubleshooting}

- 标准输入必须包含一个有效的 JSON 值。字符串需要 JSON 引号；对象和数组的格式必须正确。
- 元数据键是 `Name` 值，解析后区分大小写。保持稳定的键词汇表，而不要为每次 schema 变更创建带版本的键。
- `--metadata` 是交易元数据，它不会设置账本对象的元数据。要设置后者，使用该实体的 `meta set` 子命令。
- 写入后立即读到旧值，可能表示读取请求到达了落后一个区块的节点。重新提交之前，先重试查询。
- 权限拒绝会指明目标对象和授权边界。在本地演练，或申请确切的令牌；不要为了规避访问控制，而将应用程序的私密数据移到公开的元数据字段中。
- 绝不要在元数据中存储私钥、原始的个人标识符、访问令牌或大型文档。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的元数据查询集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [固定提交版本中的 Python SDK 交易构建器](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [元数据](/zh-hans/blockchain/metadata.md)
- [元数据与账本存储方案选择](/zh-hans/guide/configure/metadata-and-store-assets.md)
- [指令参考](/zh-hans/reference/instructions.md)
- [权限令牌](/zh-hans/reference/permissions.md)
