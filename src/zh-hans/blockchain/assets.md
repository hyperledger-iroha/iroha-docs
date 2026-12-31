---
translation_locale: zh-hans
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 资产 {#assets}

Iroha 资产是账户持有的数值余额。每个具体余额都指向一个 `AssetDefinition`，该定义说明资产如何命名、铸造、显示和划分。

## 资产定义 {#asset-definition}

`AssetDefinition` 包含：

- `id`：规范的资产定义地址
- `name`：人类可读的显示名称
- `description`：可选的人类可读说明
- `alias`：可选别名，格式为 `<name>#<domain>.<dataspace>` 或 `<name>#<dataspace>`
- `spec`：余额的数值精度和约束
- `mintable`：可铸造性策略
- `logo`：可选的 `SoraFS` URI
- `metadata`：任意键值元数据
- `balance_scope_policy`：余额是全局可用，还是受数据空间限制
- `owning_domain`：该定义所属的域（如有）
- `owned_by`：注册或拥有该定义的账户
- `total_quantity`：已发行的总数量
- `confidential_policy`：屏蔽资产操作的策略

资产定义 ID 是规范的不透明地址。根据域和名称构造定义时，Iroha 可以保留该域/名称投影，供 UX 和查询使用，但规范的文本形式是生成的地址。

## 资产余额 {#asset-balance}

`Asset` 包含：

- `id`：一个 `AssetId`，由资产定义、持有者账户和可选的余额范围组合而成
- `value`：一个 `Quantity` 余额，不能为负数

持有者账户采用规范标识且不包含域。资产定义可以投影到由数据空间限定的域下，例如 `payments.universal`。

注册资产定义的账户是该定义的初始所有者。在创世区块中，将资产定义转让给资金管理账户，将域转让给托管人。创世后，发行权仍由资金管理账户持有。转让域不会授予发行权，也不会转移客户余额。

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## 可铸造性 {#mintability}

资产定义支持以下可铸造性模式：

| 模式 | 含义 |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | 弹性供应。资产可以反复铸造和销毁。 |
| `Once` | 固定供应的代币。只能铸造一次，之后可以销毁。 |
| `Not` | 固定供应的代币，可以销毁，但不能再次铸造。 |
| `Limited(n)` | 该策略允许在有限次数的额外操作中发行新的资产单位。 |

对于普通的弹性资产，使用 `Infinitely`；对于固定供应或有限供应的资产，使用 `Once` 或 `Limited(n)`。除非资产供应量已经确定，否则不要将 `Not` 用作初始策略。

## 余额范围 {#balance-scope}

`balance_scope_policy` 控制余额如何分区：

- `Global`：每个账户和资产定义对应一个余额分区
- `DataspaceRestricted`：按数据空间上下文划分余额

当多个 SORA Nexus 数据空间共用同一资产定义，但余额必须保持隔离时，可以使用受数据空间限制的余额。

## 在 Taira 上试用 {#try-it-on-taira}

以下只读调用显示公共 Taira 测试网上的真实资产定义：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

查找当前的 Taira XOR 费用资产定义：

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

查找带有元数据的定义：

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

这三个示例都是读取操作。要在 Taira 上铸造、销毁或转移资产，请使用通过水龙头获得资金的账户，并遵循[使用 Taira 和 Minamoto 在 SORA Nexus 上开发](/zh-hans/get-started/sora-nexus-dataspaces.md)中的受校验流程。

对于需要支付费用的 Taira 资产示例，先按[在 Taira 获取测试网 XOR](/zh-hans/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)中带有准备步骤的水龙头流程，为签名账户提供资金。然后在 `ledger asset mint`、`ledger asset burn` 和 `ledger asset transfer` 命令中传入 `--fee-payer authority`；CLI 会在签名前以 Taira 的费用资产给出准确报价：

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## 指令 {#instructions}

可以使用 Iroha 特殊指令注册、铸造、销毁和转移资产：

- [`Register` 和 `Unregister`](/zh-hans/blockchain/instructions.md#un-register)
- [`Mint` 和 `Burn`](/zh-hans/blockchain/instructions.md#mint-burn)
- [`Transfer`](/zh-hans/blockchain/instructions.md#transfer)
- [`SetKeyValue` 和 `RemoveKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue)

默认情况下适用以下规则：

| 操作 | 谁可以执行 | 供其他账户使用的权限令牌 |
| --- | --- | --- |
| 在域中注册定义 | 域所有者 | 无 |
| 铸造 | 定义所有者 | `CanMintAssetWithDefinition`、`CanMintAssetToAccount` |
| 销毁 | 余额持有者或定义所有者 | `CanBurnAsset`、`CanBurnAssetWithDefinition` |
| 转移余额 | 余额持有者 | `CanTransferAsset`、`CanTransferAssetWithDefinition` |

定义所有者还可以对账户施加限制：阻止转移、限制一段时间内的转出金额，或限制余额上限。参见[资产转移控制](/zh-hans/blockchain/financial-instruments.md#asset-transfer-controls)。

相关内容：

- [CLI 指南](/zh-hans/get-started/operate-iroha-via-cli.md)
- [Rust 教程](/zh-hans/guide/tutorials/rust.md)
- [Python 教程](/zh-hans/guide/tutorials/python.md)
- [JavaScript/TypeScript 教程](/zh-hans/guide/tutorials/javascript.md)
- [数据模型](/zh-hans/blockchain/data-model.md)
- [NFT](/zh-hans/blockchain/nfts.md)
- [原生资产托管](/zh-hans/blockchain/escrow.md)
- [金融工具](/zh-hans/blockchain/financial-instruments.md)
