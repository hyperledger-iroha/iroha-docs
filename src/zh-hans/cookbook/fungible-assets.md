---
translation_locale: zh-hans
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 同质化资产 {#fungible-assets}

## 结果 {#outcome}

创建你自己的代币。先查看实时的 Taira 资产定义，然后在生成的本地网络上注册、铸造、转移和销毁资产，并检查余额。本示例使用规范的无前缀 Base58 资产定义 ID、带域限定的别名、不含域的 I105 账户 ID，以及显式的费用支付。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24，以及当前的 `iroha`、`kagami` 和 `musubi` 二进制文件。
- 对 Taira 的只读访问。
- 对于写入操作步骤，需要按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络，包含 `./localnet/client.toml`，并且 Torii 位于 `http://127.0.0.1:8080`。

## 步骤 {#steps}

### 1. 不使用签名者查看 Taira 上的定义 {#_1-inspect-taira-definitions-without-a-signer}

资产定义包含不透明的 Base58 ID、显示名称、可铸造性政策、数量尺度、可选别名、所有者、可选的所属域名或数据空间、余额政策，以及总数量。具体余额还包括其持有人账户和可选的数据空间范围。

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

使用 `node taira-assets.mjs` 运行 JavaScript 形式。公开的资产 ID 是不带前缀的 Base58 值；`cookbook_credit#docs.universal` 这样的可读值是别名，会解析为其中一个 ID。

### 2. 准备本地授权账户与目标账户 {#_2-prepare-the-local-authority-and-destination}

每个资产定义都属于其创建者所拥有的一个域。为本地客户端账户获取一个域：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

从客户端的公钥派生其账户 ID，然后创建第二个账户来接收资产。不会输出任何私钥。

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

如果已在此网络上运行过另一个示例，跳过 `musubi`、`kagami` 和 `account register` 命令，只设置变量。

### 3. 注册数值资产定义 {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` 这样的别名让人们可以使用可读名称，而不必使用 Base58 ID。域的所有者可以向自己授予在该域中管理资产别名的权限：

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI 只接受[规范 JSON](/zh-hans/blockchain/metadata.md#json-input-for-the-cli) 形式的 `payload`，且不含空格。

注册该定义。小数位数 `2` 允许两位小数；省略 `--mint-once` 会保留默认的 `Infinitely` 策略。

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

该 ID 是用于私有网络的示例。Taira 上的定义需要自己的 ID，以及你的账户在该网络上租用的域。在 Rust 中，`AssetDefinitionId::derive_from_components(domain, name)` 从你的域和资产名称派生有效的 ID。

### 4. 铸造、转移和销毁 {#_4-mint-transfer-and-burn}

所有写入命令都显式选择授权账户作为费用支付方。CLI 会在签名之前为确切的交易获取报价，并默认等待结果。

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

销毁之后，预期的源余额为 `64.50`，目标余额为 `25.50`，总量为 `90.00`。

::: warning 权限边界

在 Taira 上，每次写入都要使用 `--fee-payer authority`；CLI 会在签名前给出以 Taira 费用资产计价的确切费用报价。注册需要拥有定义的 `--domain`，别名还需要 `CanManageAssetDefinitionAlias`。铸造需要拥有该定义，或持有 `CanMintAssetWithDefinition` 或 `CanMintAssetToAccount`；转移和销毁需要拥有对来源余额的权限。由水龙头注资的账户不会自动成为发行人。

:::

## 验证 {#verify}

读取两个具体余额，然后读取定义。这些操作后的状态查询才是成功的判断标准；仅有提交回执并不够。最后一条命令列出所有持有者：

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

应用程序的断言应将数值作为定点小数进行比较，而不是作为二进制浮点值，并且除账户之外还应验证定义 ID。

## 故障排除 {#troubleshooting}

- 包含 `#` 的 ID 是别名或具体余额字面量，不是规范的资产定义 ID。通过 `--definition` 使用不带前缀的 Base58 值，或通过 `--definition-alias` 传入已绑定的别名。
- `Scale` 错误表示数量的小数位数超过了定义所允许的位数。
- `Mintability` 拒绝表示 `Once`、`Not` 或 `Limited(n)` 策略的铸造次数已用尽，或不允许铸造。不要改写历史记录；以定义查询返回的策略为准。
- 默认情况下，向未注册的账户 ID 转移会创建该账户。网络可以关闭此行为，因此第 2 步会先注册目标账户。
- `Can't register asset definition` 表示签名者不拥有 `--domain` 中的域。有关 `CanManageAssetDefinitionAlias` 的错误表示缺少别名授权。
- 费用拒绝发生在指令运行之前。选择支付方，并检查其 XOR 余额。
- 如果固定的本地定义在先前的运行中已经存在，启动一个新生成的本地网络，或沿用其现有状态继续操作。绝不要用格式错误的随机字符串代替 Base58 ID。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的资产生命周期集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [固定提交版本中的 Rust 资产构造示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [资产](/zh-hans/blockchain/assets.md)
- [指令](/zh-hans/blockchain/instructions.md)
- [权限令牌](/zh-hans/reference/permissions.md)
- [JavaScript 与 TypeScript](/zh-hans/guide/tutorials/javascript.md)
