---
translation_locale: zh-hans
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 为私有数据空间赞助费用 {#sponsor-fees-for-a-private-dataspace}

费用赞助让用户无需持有 XOR 即可提交交易。交易仍由用户签名。已签名的费用部分指定一个赞助计划，账本从赞助方存入该计划的余额中扣除费用。

赞助计划是由一个账户拥有的链上记录。它包括：

1. 一个修订版本，即一组固定的规则和支出限额
2. 一个资金库，即仅供此计划使用的专用余额
3. 已登记的用户，他们可以将费用记入该计划

客户端会选择一个确切的计划和修订版本：

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

如果赞助方无法支付，交易会被拒绝。账本绝不会转而向用户收费。

本页介绍两种常见模式：

- **用户免费写入**：赞助方支付 XOR，用户无需付费。
- **以本地代币收费**：用户以应用代币向赞助方付款，赞助方以 XOR 向网络付款。

::: warning 费用赞助仅适用于全局账本
运行自有账本根的私有数据空间仍然接入 SORA Nexus，但会设置自己的费用货币，该货币只存在于该数据空间内，并且该数据空间会拒绝赞助计划。其用户必须持有该货币。
:::

请先在 Taira 或私有测试网络中演练赞助流程。新的私有数据空间属于 SORA Nexus 上运维和治理层面的变更，不能通过客户端配置创建。

## 示例值 {#example-values}

下面的命令使用以下占位符：

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

使用规范的 I105 账户 ID，除非你的部署中已有指向相同账户的有效账户别名。

## 1. 准备数据空间 {#_1-prepare-the-dataspace}

首先完成[连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace)中介绍的私有数据空间目录和路由工作。面向运维人员的配置片段如下：

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

通道分为 `public` 和 `restricted` 两种。数据空间 ID 由 `manifest_hash` 派生。路由规则匹配一个确切的账户、一个指令名称，或同时匹配两者。

数据空间目录条目不会创建独立签名的根。拥有自己的根的数据空间仍然接入 SORA Nexus，但有其自身已提交的费用币种和策略；公开赞助金库不能授权支付该私有根的费用。设计赞助方案之前，应先确立执行根。

在开始处理用户交易之前，检查以下各项：

- 私有通道出现在节点的 `/status` 响应中
- 用户账户已通过你的私有接入流程获得准入
- 赞助方账户存在
- 网络的费用策略指定了赞助保管账户（第 5 步）

## 2. 在数据空间中注册资产 {#_2-register-assets-in-the-dataspace}

先注册用户将在私有数据空间中持有的资产定义，再将其接入应用逻辑。对于以本地代币收费的模式，本教程使用 `usage#billing.team`：

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

首先设置拥有该资产命名空间的域和 SNS 租约。为 `$BILLING_DOMAIN` 创建一个不含机密信息的 `AliasSetupPlanRequestV1` 意图，其中包括数字形式的 `team` 数据空间 ID、规范所有者、租期和当前报价保护：

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

然后注册资产定义。规范的 `--id` 是网络级的资产定义 ID。别名则是开发者和最终用户在数据空间代码中应使用的名称：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

在接入期间向用户铸造或转移本地代币：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

检查用户的余额：

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

对数据空间中的应用资产使用相同的模式。为每种代币注册一个资产定义，为每个资产定义指定一个数据空间别名，并在 SDK 代码中引用该别名，而不是硬编码规范的资产定义 ID。

## 3. 注册用户别名 {#_3-register-user-aliases}

账户仍然使用规范的 I105 账户 ID。面向用户的名称是账户别名，别名应是不含敏感信息的名称，例如 `alice@team` 或 `alice@members.team`。不要将电话号码或电子邮件地址用作别名。这类信息应放在下一节介绍的私密标识符流程中处理。

别名设置使用与域设置相同的声明式规划器。让 SDK 或接入服务创建一个不含机密信息的 `AliasSetupPlanRequestV1` 意图，其账户别名条目以 `$USER` 为目标，选择主要角色，固定数字形式的数据空间 ID，并带有当前的租约报价保护。然后生成计划，并将其作为一笔原子交易应用：

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

如果用户不应支付 XOR，使用经批准且支持赞助的接入服务来构建并提交设置交易。不要将获取租约和绑定别名拆分成相互独立的应用交易。

别名绑定后，通过 CLI 进行验证：

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

创建新账户时，优先使用接入服务，由它构建带有稳定 `uaid` 的 `NewAccount`，并在需要时设置初始 `label`。简单的 `account register --id` 命令只注册规范的账户 ID。

## 4. 对电话号码与电子邮件地址保密 {#_4-keep-phone-numbers-and-email-addresses-private}

账户别名是公开的名称，不得包含私人电话号码或电子邮件地址。不要将私人联系方式写入交易元数据、日志和世界状态。

如果必须通过电话号码或电子邮件地址查找用户，使用 [RAM-LFE 标识符认领](/zh-hans/blockchain/ram-lfe.md#claim-an-identifier)。它在账本上只存储一个不透明的标识符，但策略所有者和提供服务的节点可以看到原始值。目前不支持基于加密输入的认领。费用赞助不依赖此步骤。

## 5. 检查费用策略 {#_5-check-the-fee-policy}

费用属于链状态，而不是节点配置。创世区块会设置一个名为 `root_fees_v1` 的自定义参数：

| 字段 | 含义 |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | 费用货币。在全局账本上，这是该网络的 XOR |
| `fee_sink_account_id` | 接收以转移方式（而非销毁方式）处理的费用的账户 |
| `sponsor_vault_custody_account_id` | 持有所有赞助计划余额的账户 |
| `successful_claim_fee_exempt_authorities` | 成功领取公开 XOR 时无需支付费用的账户 |
| `base_fee` | 每笔普通交易的收费 |
| `per_byte_fee` | 已签名交易每字节的收费 |
| `per_instruction_fee` | 每条原生指令的收费 |
| `per_gas_unit_fee` | 每单位实测执行 gas 的收费 |

SORA Nexus 创世模板将 `per_instruction_fee` 设为 `0.001`，将 `per_gas_unit_fee` 设为 `0.00005`，并将另外两项费率设为 `0`。治理机制可以更改费率和费用接收账户；更改从下一个区块开始生效。费用货币和赞助保管账户在创世区块之后不能更改。

网络费用会被销毁。成功的交易按其完成的工作付费，且绝不会超过其签名的限额。在执行过程中被拒绝的交易也要为其完成的工作付费。在准入阶段被拒绝的交易无需付费。

## 6. 创建赞助方并注资 {#_6-create-and-fund-the-sponsor}

如有需要，生成赞助方密钥对：

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

将公钥转换为你的网络所用的账户格式：

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

通过你的私有接入流程注册赞助方账户：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

从国库账户、领取账户或其他有资金的账户向赞助方发送 XOR：

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

赞助金库资产必须采用 `Global` 余额策略。仅为赞助方的普通账户提供资金，并不会为独立的计划金库提供资金；一个计划也不能消耗另一计划的余额。

在 Taira 上演练时，按照[在 Taira 上获取测试网 XOR](/zh-hans/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) 中的说明使用公共水龙头。

### 编写修订版本 {#write-the-revision}

将规则和限额保存为 `revision.json`。此修订版本为应用代币的转移和日志消息支付费用，并且仅适用于已登记的用户：

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- 每条规则列出确切的操作。不支持通配符，并且匹配的拒绝规则优先于允许规则。选择器还可以指定已部署的合约及其代码哈希和入口点、确切的 IVM 程序哈希，或多签操作。
- `per_transaction` 是一笔交易的最高费用。其他限额分别适用于一个区块、整个计划，以及一个用户在长度为 `epoch_length_blocks` 的一个纪元内的费用。四项限额都必须大于零。
- `reserve_floor` 是费用赞助不得动用的余额。
- 修订版本不能编辑。如果要更改规则或限额，应暂存修订版本 2。

### 创建、注资并激活计划 {#create-fund-and-activate-the-program}

赞助方按以下顺序签署这五条指令。CLI 没有专用于这些指令的命令，因此本示例使用 Python SDK：

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` 是唯一可以接收资金库提款的账户。它必须已经注册，并且之后不能更改。`activate_at_height` 是该修订版本可以生效的最早区块。只有当计划至少有一个已登记用户或是某个数据空间的默认计划，并且其资金库至少持有 `reserve_floor` 加 `per_transaction` 的金额时，才允许激活。

赞助方可以委托他人完成这些工作。`CanManageFeeSponsorProgram` 允许另一个账户管理某个赞助方的所有计划。`CanEnrollFeeSponsorProgram` 允许某个账户在一个计划中登记和移除用户。只有赞助方本身可以提款。

## 7. 登记用户 {#_7-enroll-a-user}

将后续的每个用户账户登记到该计划中，例如通过你的接入服务完成：

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

可以在账户存在之前登记其账户 ID。之后，如果有规则允许相应的指令，该账户的第一笔受赞助交易就可以完成账户注册。登记并不授予运行任何指令的权限。

如果要覆盖交易被路由到你的数据空间的所有用户，将修订版本的资格模式设为 `enrolled_or_route_default`，并让运维人员在数据空间目录中指定该计划：

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

拒绝规则优先于允许规则。只有活动修订版允许时，数据空间的 `fee_sponsor_program_id` 才授予路由默认资格；交易仍须明确指定准确的计划及修订版。激活可推迟至前一修订版的未结分配全部到期。

对于接入服务，应记录：

- 用户账户
- 赞助计划和修订版本
- 数据空间或应用
- 审批工单或治理决定

## 8. 提交受赞助的交易 {#_8-submit-a-sponsored-transaction}

使用全局费用选项选择计划：

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

每次提交都遵循相同的顺序。CLI 和 SDK 辅助工具会为你完成这些步骤：

1. 使用该计划和修订版本构建确切的未签名交易。
2. 使用用户的密钥对 `POST /v1/fees/quote` 请求签名。节点会返回各项收费、计划的剩余额度，以及每项收费的上限。
3. 将这些上限写入交易，签名并提交。

报价不会预留资金。节点在准入交易时会再次检查，然后预留已签名的上限金额，直到区块最终确认。

| SDK | 选择赞助方 | 报价并签名 | 读取计划 |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

不要将费用设置放入交易元数据。`fee_sponsor`、`gas_asset_id` 和 `gas_limit` 这些键会被拒绝。

## 模式 1：用户不支付费用 {#pattern-1-users-pay-no-fees}

当应用或运营方承担全部网络费用时，使用此模式。

开发者检查清单：

1. 保持用户的普通交易载荷不变。
2. 选择赞助计划和修订版本作为费用支付方。
3. 获取报价，然后以用户身份签名。
4. 通过私有数据空间路由提交。

用户账户不需要 XOR 余额。计划的资金库必须在 `reserve_floor` 之上保留足够的 XOR，以支付费用。

## 模式 2：用户支付本地代币 {#pattern-2-users-pay-a-local-token}

当用户不应持有 XOR，但数据空间仍希望收取内部应用费用、消耗积分或使用配额代币时，使用此模式。

在此模式中，本地代币是应用层面的付款，而不是网络费用资产。网络费用仍由赞助方以 XOR 支付。

例如，在私有数据空间中使用本地代币：

```text
usage#billing.team
```

在用户接入、订阅续期或分配配额时，向用户发放 `usage#billing.team`。然后将用户交易设为原子交易：

1. 将本地代币从用户转移给赞助方
2. 执行所请求的应用操作
3. 选择赞助计划，由赞助方支付 XOR

最简单的 CLI 冒烟测试就是由赞助方以 XOR 支付费用的本地代币转移：

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

对于实际应用，不要将本地代币付款作为单独的、尽力而为的交易提交。构建一笔同时包含付款和业务指令的已签名交易，或者公开一个合约入口点，使其先收取本地代币，再应用业务操作。

将兑换策略保留在你的应用或合约中：

- 每种操作需要多少单位的本地代币
- 本地代币的流入如何对应到赞助方的 XOR 充值
- 用户余额不足时如何处理
- 计划的资金库或预算耗尽时会发生什么

交易中的每条指令都必须匹配该计划修订版本中的一条允许规则，包括代币转移。

## 调试失败的受赞助交易 {#debug-failed-sponsored-transactions}

拒绝响应包含一个稳定的代码、重试是否有帮助、账本高度，以及计划和修订版本：

| 代码 | 检查内容 |
| --- | --- |
| `program_not_found`、`revision_not_found` | 请求中的计划 ID 或修订版本号。 |
| `program_not_active`、`revision_not_active` | 计划处于已暂存、已暂停或正在关闭状态，或者当前激活的是另一个修订版本。 |
| `beneficiary_not_eligible` | 用户未登记，并且该路由没有匹配的默认计划。 |
| `operation_not_allowed`、`operation_denied` | 某条指令没有匹配的允许规则，或匹配了拒绝规则。 |
| `fee_asset_not_covered` | 该修订版本没有针对此费用货币的预算。 |
| `program_transaction_limit_exceeded` | 费用高于 `per_transaction`。 |
| `program_block_budget_exhausted` | 等待下一个区块。 |
| `program_epoch_budget_exhausted`、`beneficiary_epoch_budget_exhausted` | 等待下一个纪元，或激活限额更高的修订版本。 |
| `vault_insufficient` | 为计划注资。余额必须保持在 `reserve_floor` 之上。 |
| `invalid_gas_limit`, `signed_limit_exceeded` | 对照最新报价检查 gas 上限及已签名的各项上限。 |
| `invalid_program_configuration` | 该数据空间运行自己的账本根，或计划记录无效。 |

调查结果不明的提交时，应保留原始交易哈希及费用拒绝详情。在构造替代交易之前，先确认原交易的状态。

排查“模式 2”的故障时，还要检查赞助方用于补充资金库的可用 XOR，以及用户的代币余额：

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## 管理赞助方 {#operate-the-sponsor}

将赞助方视为国库账户：

- 为测试网、预发布环境和主网分别使用独立的赞助方密钥
- 在资金库余额降至 `reserve_floor` 之前发出告警
- 根据实测流量设置限额，并将 `per_beneficiary_epoch` 设为较低的值
- 在应用或网关中对受赞助的写入进行速率限制
- 用户离开数据空间时取消其登记
- 核对用户交易哈希值、本地代币付款，以及每个交易结果中的费用回执

使用 `UnenrollFeeSponsorBeneficiary` 停止赞助某个用户。使用 `PauseFeeSponsorProgram` 停止整个计划：

| 指令 | 效果 |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | 拒绝新的赞助。可以提取资金库中的资金 |
| `BeginCloseFeeSponsorProgram` | 开始关闭已暂停的计划 |
| `WithdrawFeeSponsorProgram` | 将已暂停或正在关闭的计划的资金库余额发送到付款账户 |
| `CloseFeeSponsorProgram` | 永久关闭计划。其名称不能再次使用 |

Python SDK 为每条指令都提供了构建器，例如 `Instruction.pause_fee_sponsor_program`。

## 相关页面 {#related-pages}

- [连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)
- [通过 CLI 操作 Iroha 3](/zh-hans/get-started/operate-iroha-via-cli.md)
- [资产](/zh-hans/blockchain/assets.md)
- [权限](/zh-hans/blockchain/permissions.md)
- [权限令牌](/zh-hans/reference/permissions.md)
- [费用策略、计划生命周期及报价协议](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [类型化赞助计划指令](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
