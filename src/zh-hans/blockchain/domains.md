---
translation_locale: zh-hans
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 域 {#domains}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

域是在 `World` 中注册的命名空间。域由其父数据空间限定，因此规范标识符为：

```text
domain.dataspace
```

例如，`payments.universal` 表示 `universal` 数据空间中的 `payments` 域。

在同一个数据空间内，两家银行可以分别拥有自己的域，各分支机构也可以这样做。联合奖励计划可以指定一个账户管理共享域。请分别解析每个别名。仅凭本地名称相同，无法确定它们是否指向同一个账户。

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## 结构 {#structure}

已注册的 `Domain` 包含：

- `id`：由数据空间限定的 `DomainId`
- `logo`：域徽标的可选 `SoraFS` URI
- `metadata`：任意键值元数据
- `owned_by`：拥有该域的账户，通常是注册该域的账户

用于实际创建域的引导载荷是 `NewDomain`。它携带 `id`、可选的 `logo` 和初始 `metadata`。运行时根据授权账户填写 `owned_by`。普通客户端不会直接提交此载荷。

## 注册 {#registration}

普通的域创建使用声明式别名设置流程。该流程将 SNS 租约、所有者能力、报价保护和域记录放在同一笔原子 `EnsureAlias` 交易中。`Register::Domain` 仅在创世区块中有效，并且 `ledger domain` 命令没有 `register` 子命令。

使用 SDK 或接入服务创建一个不含机密信息的 `AliasSetupPlanRequestV1` 意图，然后让 CLI 根据实时状态对其进行规划，并提交该确切计划：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

意图指明 `payments.universal`、其数字形式的数据空间、规范的 I105 所有者、租约获取期限，以及当前的策略和付款报价保护。规划器端点是 `POST /v1/aliases/setup/plan`；它返回的计划与网络、授权账户、状态和截止时间绑定。移除域仍使用 [`Unregister`](/zh-hans/blockchain/instructions.md#un-register)。

域所有者可以移除域、将其转移给另一个账户，以及在其中注册资产定义和 NFT。其他账户需要[权限令牌](/zh-hans/reference/permissions.md)，例如 `CanUnregisterDomain`。域元数据可以由所有者或持有 `CanModifyDomainMetadata` 的账户通过 [`SetKeyValue` 和 `RemoveKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) 更新。

## 在 Taira 上试用 {#try-it-on-taira}

列出公共 Taira 测试网上当前可见的域：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

将公开执行通道目录中的条目映射回数据空间别名：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

当应用程序需要检查域是否存在时，请使用第一个命令。使用执行通道目录检查与数据空间关联的执行通道，包括每个执行通道的公开或受限可见性以及相对于核心执行通道的同步状态。

设置域是需要支付费用的写入操作。在 Taira 上尝试之前，按照[在 Taira 上获取测试网 XOR](/zh-hans/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) 中的说明，通过水龙头为签名者充值：

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

在测试网上重复运行时，每次都使用不重复的域名称构建意图，并使用 Taira 当前的策略和费用资产报价保护。不要重复使用为本地网络或 Minamoto 生成的计划。

## 与其他实体的关系 {#relationship-to-other-entities}

域对账本对象进行分组，并为域范围内的数据提供命名空间。资产定义可以属于某个域，NFT 和 RWA 标识符包含域，查询可以列出域，也可以查找属于某个域的对象。账户标识符不包含域，但账户可以拥有域，也可以持有定义位于某个域之下的资产。

相关内容：

- [世界](/zh-hans/blockchain/world.md)
- [资产](/zh-hans/blockchain/assets.md)
- [元数据](/zh-hans/blockchain/metadata.md)
- [命名规则](/zh-hans/reference/naming.md)
