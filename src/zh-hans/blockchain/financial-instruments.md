---
translation_locale: zh-hans
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 金融工具 {#financial-instruments}

Iroha 为常见的金融工作流提供内置指令。你可以安全地交换两种资产、发行债券、以抵押品借入现金、按订阅计费，或限制账户可以发送的金额。规则由账本强制执行，因此不需要为此编写智能合约。

| 工具 | 作用 | 使用默认执行器时 |
| --- | --- | --- |
| [结算](#settlement) | 同时转移多项余额，或一项也不转移 | 可用 |
| [债券](#bonds) | 发行债务，并支付票息和赎回款 | 可用 |
| [回购协议](#repurchase-agreements) | 以抵押品为担保借出现金，直到固定日期 | 可用 |
| [资产转移控制](#asset-transfer-controls) | 阻止或限制一个账户对某种资产的使用 | 可用 |
| [零售每日限额](#retail-daily-limits) | 限制一个人在所有账户中的每日支出总额 | 可用 |
| [订阅](#subscriptions) | 按计划向账户收费 | 可用 |
| [NFT 出售要约](#nft-offers) | 以固定价格出售 NFT | 被拒绝 |
| [DeFi 记录](#defi-records) | 存储金库、市场和意图的记录 | 被拒绝 |
| [隐私兑换](#private-swaps) | 按池价格兑换两种隐私货币 | 需要激活 |

“被拒绝”表示网络必须安装允许这些指令的[执行器](/zh-hans/blockchain/permissions.md#runtime-validators)。“需要激活”表示网络必须在创世区块中选用该功能，或通过治理启用它。如果要与单个对方锁定资金，或锁定到满足某个条件为止，参见[原生资产托管](/zh-hans/blockchain/escrow.md)。

## 结算 {#settlement}

结算通过一个原子步骤交换余额。要么每一项转移都成功，要么一项也不成功。任何一方都无需先行发送并信任另一方。

| 指令 | 用途 |
| --- | --- |
| `DvpIsi` | 券款对付（DvP）：以一种资产（例如债券）交换现金 |
| `PvpIsi` | 同步交收（PvP）：以一种货币交换另一种货币 |
| `SettleAtomic` | 在一个步骤中完成最多 255 笔转移和 16 项[条件托管](/zh-hans/blockchain/escrow.md#conditional-escrow) |

### 同意 {#consent}

由一个账户签署结算。在 DvP 或 PvP 中，该账户是第一个分支的发送方。其他每个需要付出资产的账户都必须先同意确切的条款。它们通过 `CanExecuteSettlement` 权限表示同意，该权限指明：

- 该结算可以扣减的余额
- 结算 ID
- 完整结算内容的哈希值

只要任何金额、账户或资产发生变化，哈希值就会改变，该权限也就不再适用。结算 ID 包含所有者账户和一个参考号，并且只能成功一次。

### 结算一笔交易 {#settle-a-trade}

<FlowScene name="settlement">

1. 买方和卖方商定条款。双方根据条款计算出相同的哈希值。
2. 买方针对该哈希值授予 `CanExecuteSettlement`。
3. 卖方签署并提交结算。
4. 证券和现金在同一个步骤中变更所有者。如果一个分支失败，两者都不会转移。

</FlowScene>

在本示例中，卖方交付 10 个单位的证券，并收到 1,000 个单位的现金。买方先授予同意，然后由卖方进行结算：

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

默认方案先执行交付分支。原子性始终是要么全部完成，要么全部不完成。CLI 提供 `iroha app settlement dvp` 和 `iroha app settlement pvp`。如果之后要读取回执，使用 `FindSettlementReceiptById` [查询](/zh-hans/reference/queries.md)。

### FX 兑换走廊 {#fx-corridors}

FX 兑换走廊允许账户按照链上价格数据源的汇率兑换两种货币。运营方使用 `SetFxCorridorPolicy` 设置策略，使用 `FundFxCorridorEscrow` 为托管注资，账户则使用 `SettleFxCorridor` 进行结算。默认执行器允许这些指令，但拒绝用于发布汇率的预言机指令。因此，网络需要先具备允许预言机指令的执行器，才能使用兑换走廊。

## 债券 {#bonds}

债券是带有付款计划的数值资产。资产定义即为该证券，每个整数单位为一张债券。`RegisterBond` 附加以下条款：发行方、付款代理、付款资产、面额、票面利率、发行日和到期日，以及最多 400 笔现金流。

为准备债券，发行方需要注册一个小数位数为零且使用全局余额的资产定义，并将全部供应量铸造到自己的账户。注册之后，任何人都不能再铸造更多单位。

每次票息支付和最终赎回都经过相同的步骤：

| 步骤 | 指令 | 执行者 | 时间 |
| --- | --- | --- | --- |
| 登记持有者 | `RecordBondCashflow` | 任何账户 | 自登记日起。每次调用最多处理 512 个条目；重复执行，直到状态为 `Recorded`。 |
| 存入资金 | `FundBondCashflow` | 付款代理或发行方 | 登记之后。金额必须等于应付总额。 |
| 向持有者付款 | `ClaimBondCashflow` | 持有者，或代表持有者的付款代理 | 自付款日起。 |
| 关闭 | `CloseBondCashflow` | 付款代理 | 自付款日起。尚未领取的持有者之后仍可领取。 |

从登记日起，在持有者登记完成之前，债券单位不能转移。处于托管中的单位计入开启该托管的账户。发行方持有的单位没有收益。领取赎回款时会销毁持有者的单位。

其他指令用于处理例外情况：

- `CallBond` 允许发行方在条款许可的情况下提前赎回。
- `DeclareBondDefault` 允许付款代理在宽限期结束后记录逾期未付的款项。
- `ReplaceBondPayingAgent` 允许发行方选择另一个付款代理。
- `RetireBondTreasuryUnits` 允许发行方销毁自己持有的单位。

条款还可以包含标识符（例如 ISIN）和法律文件的哈希值。计息天数惯例只是一个标签：账本按付款计划中的金额付款，不计算利息。

使用 `FindBondById` 和 `FindBonds` 读取债券，也可以通过 `GET /v1/bonds`、`GET /v1/bonds/{bond_id}` 和 `GET /v1/bonds/{bond_id}/entitlements` 读取。

## 回购协议 {#repurchase-agreements}

在回购协议（repo）中，一个账户借入现金，并交出一种资产作为抵押品。到期时，该账户归还现金和利息，并取回抵押品。抵押品可以由出借方持有，也可以由第三个账户（即保管方）持有。

| 指令 | 执行者 | 效果 |
| --- | --- | --- |
| `RepoIsi` | 借款方（即*发起方*） | 同时转移现金和抵押品，并记录协议 |
| `RepoMarginCallIsi` | 任何参与方 | 记录一次保证金检查。不转移资金。 |
| `ReverseRepoIsi` | 到期后为任何参与方；如果条款允许，借款方可以提前执行 | 偿还现金和利息，并归还抵押品 |

借款方在开始之前需要两项 `CanExecuteSettlement` 权限：一项来自出借方，用于现金；另一项来自将持有抵押品的账户，用于之后释放抵押品。

利息按实际天数除以一年 360 天计算，计至到期日，并向下取整。抵押折扣率、保证金检查频率和提前还款都是协议的一部分。一个协议 ID 只能使用一次，并且在协议期限内不能更换抵押品。

CLI 命令为 `iroha app repo initiate`、`unwind`、`margin`、`list` 和 `get`。应用可以读取 `GET /v1/repo/agreements`。

## 资产转移控制 {#asset-transfer-controls}

资产定义的所有者可以限制某个账户使用该资产的方式：

| 指令 | 效果 | 供其他账户使用的权限令牌 |
| --- | --- | --- |
| `SetAssetTransferAvailability` | 开启或关闭转入和转出 | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | 阻止或允许转出 | 无 |
| `SetAssetTransferControl` | 限制每日、每周或每月的转出金额 | `CanSetAssetTransferDailyLimit`，仅用于每日限额 |
| `SetAssetHoldingLimit` | 限制账户可以持有的余额上限 | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` 会替换该账户的所有限额，因此每次都要发送完整的列表。时间窗口按 UTC 计算：每日从午夜开始，每周从星期一开始。

`SetAssetTransferAvailability` 带有从 0 开始的修订号。如果有另一项更改先行生效，修订号就会不一致，指令随之失败。铸造和销毁不受此设置影响。

令牌载荷参见[权限令牌](/zh-hans/reference/permissions.md)。

## 零售每日限额 {#retail-daily-limits}

对单个账户设置的每日限额无法约束拥有多个账户的人。零售每日限额适用于个人：其所有账户在每个 UTC 日共用一个额度。

1. `ActivateRetailDailyLimitV1` 注册一个新的资产定义，并指定其限额、身份发行方以及发行资金的账户。从下一个 UTC 日开始强制执行。
2. 身份发行方签署一份声明，说明某个账户属于某个人。`BindRetailIdentityV1` 会记录该声明。此关联之后不能更改。
3. `RetailMonetaryMovementV1` 向储备铸造资产、向零售账户入账、收回资金，或销毁储备。

该资产必须使用限定于数据空间的余额和两位小数，并且只能在其策略指定的私有数据空间中使用。

资产也可以设置适用于一个人所有账户的策略，而不采用零售规则。参见[指令参考](/zh-hans/reference/instructions.md#assets)中的 `SetAssetUidPolicyV1`。

## 订阅 {#subscriptions}

订阅会按计划向订阅者收费。它由普通的账本对象构成：

- *方案*是资产定义上的元数据，位于键 `subscription_plan` 下。
- *订阅*是内容中带有 `subscription` 键的 NFT。
- [时间触发器](/zh-hans/blockchain/triggers.md#time-triggers)执行计费，并将结果写入键 `subscription_invoice`。

此方案在每月月初收取 120 个单位：

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

计费周期也可以是 `fixed_period`。如果按用量定价，将 `pricing.kind` 设为 `usage`，并提供 `unit_price`、`unit_key` 和 `asset_definition`。随后由提供方在计费周期内记录用量。

订阅的状态为 `active`、`paused`、`past_due`、`canceled` 或 `suspended`。收费失败后，Iroha 会在 `retry_backoff_ms` 之后重试。失败次数达到 `max_failures` 时，它会暂停该订阅。

应用使用以下 Torii 路由：

| 路由 | 用途 |
| --- | --- |
| `/v1/subscriptions/plans` | 创建或列出方案 |
| `/v1/subscriptions` | 创建或列出订阅 |
| `/v1/subscriptions/{subscription_id}` | 读取一个订阅 |
| `/v1/subscriptions/{subscription_id}/pause`、`/resume`、`/cancel`、`/keep`、`/usage`、`/charge-now` | 更改订阅或对其计费 |

`POST` 返回一笔未签名的交易。在客户端对其签名并提交。Torii 绝不接受私钥。CLI 命令位于 `iroha app subscriptions` 下。

## NFT 出售要约 {#nft-offers}

NFT 出售要约以固定价格出售一个 [NFT](/zh-hans/blockchain/nfts.md)。默认执行器会拒绝这些指令。

| 指令 | 执行者 | 效果 |
| --- | --- | --- |
| `OfferNftV1` | NFT 所有者 | 将 NFT 转入协议保管，并公布价格、过期高度和可选的指定买方。 |
| `BuyNftV1` | 买方 | 一步完成付款并收到 NFT。条款必须与要约完全一致。 |
| `CancelNftOfferV1` | 卖方，或要约过期后的任何人 | 将 NFT 退还给卖方。 |

NFT 处于出售要约中时，其内容不能更改。Iroha 没有拍卖指令。`GET /v1/nft-offers/capabilities` 报告 `qualified: false`，这表示此发布版本认为该功能尚不具备投入生产的条件。

## DeFi 记录 {#defi-records}

`DeFiInstructionBox` 将借贷金库、保证金市场、交易意图及类似产品的记录存储在账户元数据中。这些记录不会转移、锁定或铸造资产，并且默认执行器会拒绝该指令。Iroha 没有内置的公开兑换池。如果要构建兑换池，编写[智能合约](/zh-hans/blockchain/smart-contracts.md)。

## 隐私兑换 {#private-swaps}

如果两种货币都必须留在各自发行方的私有数据空间中，可以通过隐私兑换来交换它们。池所有者提供两种货币并设定价格。付款方在一个数据空间中付款，收款方在另一个数据空间中收到另一种货币。观察者可以看到某次兑换使用了指定的池，以及跨越了哪些价格阶梯，但看不到金额或该池的储备。

该功能默认关闭。新网络可以在其创世区块中选用它，运行中的网络可以通过治理启用它。参见[隐私兑换规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md)。

## 相关文档 {#related-docs}

- [资产](/zh-hans/blockchain/assets.md)
- [原生资产托管](/zh-hans/blockchain/escrow.md)
- [指令参考](/zh-hans/reference/instructions.md#financial-instruments)
- [查询参考](/zh-hans/reference/queries.md)
- [权限令牌](/zh-hans/reference/permissions.md)
