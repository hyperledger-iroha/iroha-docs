---
translation_locale: zh-hans
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 原生资产托管 {#native-asset-escrow}

原生托管是由账本管理的数值资产保管机制。托管 ISI 不会将资产发送到应用拥有的账户，也不依赖应用代码保护该账户，而是将价值转入确定性的协议保管账户，并在世界状态中记录托管的生命周期。

原生托管可用于市场结算、Aitai 式的链下付款协调、里程碑锁定，以及在指定账户证明条件已满足时释放的付款。每条记录都是公开的账本状态。

## 概念 {#concepts}

| 概念 | 说明 |
| --- | --- |
| `EscrowId` | 由调用方选择的标识符，封装一个哈希值。它在网络上的所有托管和锁定中必须是唯一的。 |
| `AssetEscrowRecord` | 一项托管或锁定的记录。其类型为 `Marketplace`、`Lock` 或 `Conditional`。 |
| 保管账户 | 由网络 ID、托管 ID 和资产定义派生的确定性协议账户。没有任何人持有它的密钥。 |
| 证据哈希值 | 证据哈希值可以标识发票、判决、消息、存储清单或其他链下证据。证据载荷本身不存储在托管记录中。 |

记录包含卖方、可选的买方、资产定义、总金额、保管账户、生命周期状态、行为类型、剩余金额、可选的释放授权账户、可选的过期时间戳、证据哈希值、条件、时间戳和可选的裁决详情。

托管金额必须是正的数值资产数量，并且必须符合资产定义的数值规格。托管或锁定处于活跃状态时，通用资产转移无法转出保管账户中的资产；只能通过下述托管 ISI 从保管账户转出。当活跃的托管正在使用某个资产定义时，该资产定义不能被注销。

## 市场托管 {#marketplace-escrow}

市场托管将链上资产释放与链下付款或交付工作流协调起来。

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | 提交方 | 效果 |
| --- | --- | --- |
| `OpenAssetEscrow` | 卖方 | 将卖方的数值资产锁定在协议保管之下，并创建一条 `Open` 市场托管记录。 |
| `AcceptAssetEscrow` | 买方 | 记录买方，并将 `Open` 变为 `Accepted`。卖方不能接受自己的托管。 |
| `MarkEscrowPaymentSent` | 已接受托管的买方 | 买方发送链下付款后，将 `Accepted` 变为 `PaymentSent`。 |
| `ReleaseAssetEscrow` | 卖方 | 将 `PaymentSent` 变为 `Released`，并将全部托管金额转移给买方。 |
| `CancelAssetEscrow` | 卖方 | 在标记付款之前，将 `Open` 或 `Accepted` 变为 `Cancelled`，并向卖方退款。 |
| `OpenEscrowDispute` | 卖方或已接受托管的买方 | 将 `Accepted` 或 `PaymentSent` 变为 `Disputed`，并追加证据哈希值。 |
| `ResolveEscrowDispute` | 持有 `CanResolveEscrowDispute` 的账户 | 将 `Disputed` 变为 `Resolved`，并在买方和卖方之间分配金额。 |

争议裁决金额不能为负数，并且 `buyer_amount + seller_amount` 必须等于托管金额。允许其中一方的金额为零，但整个分配方案必须覆盖全部锁定余额。

### Rust 示例 {#rust-example}

本示例假定卖方账户和买方账户已经存在，资产定义已注册为数值类型，并且卖方有足够的余额。每个账户支付自己的交易费用。`submit` 在交易最终确认后返回。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

如果要读取结果，参见[查询与事件](#queries-and-events)。

## 通用资产锁定 {#generic-asset-locks}

资产锁定使用相同的保管记录类型，但它们不是买卖双方之间的要约。资产锁定为目标账户锁定资金，并可以选择要求由单独的释放授权账户支取资金。

| ISI | 提交方 | 效果 |
| --- | --- | --- |
| `OpenAssetLock` | 来源账户 | 锁定一笔正数金额，将目标账户记录为记录中的买方，并将状态设置为 `Locked`。 |
| `DrawdownAssetLock` | 释放授权账户；如果未设置释放授权账户，则为目标账户 | 将部分或全部剩余保管金额转移给目标账户。 |
| `CancelAssetLock` | 创建锁定的账户 | 取消活跃的锁定，并将剩余金额退还给该账户。 |
| `ExpireAssetLock` | 截止时间之后的任意交易授权账户 | 区块时间达到 `expires_at_ms` 后，使锁定过期，并将剩余金额退还给创建者。没有 `expires_at_ms` 的锁定不能过期。 |

`DrawdownAssetLock` 和 `CancelAssetLock` 都带有签名者预期的剩余金额。如果另一笔交易先更改了锁定，金额就会不一致，指令随之失败。因此，重试不会导致重复付款。

只要仍有剩余金额，`DrawdownAssetLock` 就会使记录保持 `Locked` 状态。当剩余金额变为零时，状态变为 `DrawnDown`，记录随之关闭。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

对于有截止时间的锁定，在创建时传入 `Some(expires_at_ms)`。在该时间之后，任何账户都可以提交 `ExpireAssetLock::new(lock_id)`。

## 条件托管 {#conditional-escrow}

条件托管会锁定资金，直到被称为认证方的指定账户确认一系列条件。任何一方都无需手动释放资金：最后一项匹配的认证声明会将全部金额支付给受益方。

| ISI | 提交方 | 效果 |
| --- | --- | --- |
| `OpenConditionalEscrow` | 来源账户 | 锁定一笔正数金额，并记录受益方、条件和过期时间。状态为 `Locked`。 |
| `AttestEscrowCondition` | 条件中指定的认证方 | 为下一个条件记录一个值。最后一个条件会将全部金额释放给受益方，并设置 `Released`。 |
| `ExpireConditionalEscrow` | 截止时间之后的任意交易授权账户 | 将全部金额退还给创建者，并设置 `Expired`。 |

<FlowScene name="conditionalEscrow">

1. 创建者将资金锁定在一个没有任何人能够为其签名的保管账户中。
2. 每个认证方按顺序确认自己的条件。
3. 最后一次确认会将全部金额支付给受益方。
4. 如果截止时间先到，任何人都可以触发向创建者的退款。

</FlowScene>

条件有两种：

- `Oracle` 指定一个认证方、一个序号和一项测试。测试可以是 `Equals`，用于比较布尔值、文本或数量值；也可以是 `QuantityAtMost`，用于接受不超过限额的数量。
- `Within` 设置一个时间窗口，从开启托管的区块开始计算。一项托管最多可以有一个该条件。

以下规则适用：

- 一项托管有 1 到 64 个条件，其 ID 各不相同，并且至少有一个是 `Oracle`。它最多可以携带 64 个证据哈希值。
- 序号从 1 开始，并且没有间断。认证方必须按该顺序操作。
- 如果认证声明中的值未通过测试，该声明会被拒绝，且不会更改任何内容。
- 截止时间是 `expires_at_ms` 或 `Within` 窗口的结束时间，以较早者为准。在此之后，认证声明会被拒绝。
- 创建者不能取消或更改该托管。

在本示例中，仓库确认交付，然后检验员报告温度不超过 8 度：

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

条件托管也可以是原子结算中的一个分支。参见[金融工具](/zh-hans/blockchain/financial-instruments.md#settlement)。

## 由合约控制的锁定 {#contract-controlled-locks}

智能合约可以持有一项只有该合约才能动用的锁定。付款方签署对合约的调用，合约在同一笔交易中创建锁定。此后，付款方和目标账户都不能直接支取、取消锁定或使其过期：每项更改都必须来自同一个已部署的合约。

Kotodama 合约使用以下函数：

| 函数 | 效果 |
| --- | --- |
| `ledger::asset_lock::open` | 在合约选择的键下锁定一定金额。 |
| `ledger::asset_lock::drawdown` | 将部分或全部剩余金额支付给目标账户。 |
| `ledger::asset_lock::cancel` | 将剩余金额退还给付款方。 |
| `ledger::asset_lock::expire` | 在 `expires_at_ms` 之后退还剩余金额。 |

`release_until_ms` 设置合约可以付款的最晚时间。`cancel_not_before_ms` 设置合约可以取消的最早时间。两者在创建锁定时即已固定。如果账户在合约调用之外提交相应的 ISI，例如 `OpenControlledAssetLockV1`，则会被拒绝。

## 争议 {#disputes}

市场托管可以从 `Accepted` 或 `PaymentSent` 进入争议。只有记录中的卖方或买方可以提出争议。裁决需要 `CanResolveEscrowDispute`，该权限可以直接授予裁决者账户，也可以通过角色继承。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## SDK 用法 {#sdk-usage}

SDK 分别涵盖原生托管的不同部分。Rust 拥有完整的带类型数据模型。

| SDK | 使用的接口 | 范围 |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | 所有托管和锁定指令、查询及事件。 |
| [Python](#python-asset-locks) | `TransactionDraft` 方法和客户端 `*_and_wait` 辅助方法 | 通用资产锁定和条件托管，以及记录查询。 |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` 函数，以及 `@iroha/iroha-js/kotodama-compiler` 中的 `compileKotodamaProgram` | 条件托管、资产锁定的取消，以及 Kotodama 合约中的托管调用。 |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` 中的 `InstructionTemplate` 类 | 市场托管。 |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` 和 `IrohaSDK.build*Escrow*` 辅助方法 | 市场托管和资产锁定的取消。 |

下面的示例侧重于指令的构建。账户充值、签名管理和交易提交遵循各 SDK 的正常流程。

### Rust SDK {#rust-sdk}

如果需要完整的原生功能或查询和事件支持，使用 Rust SDK。上述示例展示了如何通过 `iroha::data_model::isi::escrow` 进行市场托管释放、通用锁定支取、条件释放和争议裁决。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` 需要 `CanReadAllLedgerData` 权限。没有该权限的卖方或买方可以使用 `FindAssetEscrowsBySeller` 或 `FindAssetEscrowsByBuyer` 查询自己的记录。

### Python 资产锁定 {#python-asset-locks}

Python SDK 为通用资产锁定提供了一流的辅助方法。可将其用于里程碑付款、由释放授权账户执行的支取、由创建者执行的取消，以及过期退款。客户端配置选择网络，`fee_payment` 设置由谁支付费用。

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

对于双方锁定，省略 `release_authority`；之后目标账户可以提交 `drawdown_asset_lock`。如果在支取时省略 `expected_remaining_amount`，客户端会先读取记录并使用其当前值。`cancel_asset_lock_and_wait` 始终要求提供该参数。

对于条件托管，使用 `open_conditional_escrow_and_wait`、`attest_escrow_condition_and_wait` 和 `expire_conditional_escrow_and_wait`。使用 `iroha_python.settlement` 中的 `OracleCondition` 和 `DeadlineCondition` 构建条件。

### JavaScript 与 TypeScript Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK 可以直接构建条件托管指令：

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` 构建截止时间之后的退款，`buildCancelAssetLockInstruction` 取消通用资产锁定。

对于市场托管，编译一个调用 `ledger::escrow` 的 Kotodama 合约：

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

其他函数包括 `ledger::escrow::accept`、`mark_payment_sent`、`cancel`、`open_dispute` 和 `resolve_dispute`。[原生托管示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)涵盖了市场托管的整个生命周期。

编译器根据每个入口点的操作生成其访问元数据，因此源代码中不携带任何访问提示。每个 `kotoage` 入口点都指定一个 `authorize(...)` 策略。调用入口点并不会授予各项托管操作所需的账本权限；这些权限会单独检查。

### Kotlin 与 JVM {#kotlin-and-jvm}

Kotlin/JVM SDK 将原生托管建模为自定义指令模板。每个模板都会验证必填字段，并公开交易构建器使用的规范参数映射。

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Android Java 调用方可以使用 Android 构件中对应的 `NativeEscrowInstructions.*` 构建器。

### Swift 与 iOS {#swift-and-ios}

Swift SDK 将托管指令构建为 Norito JSON 载荷。直接使用 `NativeEscrowInstructionBuilders`；如果你的应用已持有 `IrohaSDK` 实例，也可以调用等效的 `IrohaSDK.build*Escrow*` 辅助方法。

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` 取消通用资产锁定。争议裁决者的权限令牌可通过 `NativeEscrowPermissions.canResolveEscrowDispute` 获得。

## 查询与事件 {#queries-and-events}

将托管查询用于状态页面、对账作业和支持工具：

| 查询 | 用途 | 谁可以运行 |
| --- | --- | --- |
| `FindAssetEscrowById` | 按 `EscrowId` 读取一项托管或锁定。 | `CanReadAllLedgerData` 的持有者 |
| `FindAssetEscrows` | 列出托管和锁定记录。 | `CanReadAllLedgerData` 的持有者 |
| `FindAssetEscrowsByStatus` | 按 `AssetEscrowStatus` 列出记录。 | `CanReadAllLedgerData` 的持有者 |
| `FindAssetEscrowsBySeller` | 列出由卖方或创建锁定的账户开启的记录。 | 该卖方 |
| `FindAssetEscrowsByBuyer` | 列出买方已接受的市场托管，或向目标账户付款的锁定和条件托管。 | 该买方 |
| `FindAssetEscrowsByAssetDefinitionV1` | 列出持有某一资产定义的所有托管。 | 该资产定义的所有者 |

在首次执行 `FindAssetEscrowsByAssetDefinitionV1` 查询之前，所有者需要为该资产定义提交一次 `InitializeAssetEscrowReadScopeV1`。

`EscrowEventFilter` 可以按托管 ID、卖方、买方、状态和事件集掩码订阅托管和锁定事件。该事件族包括 `Opened`、`Accepted`、`PaymentSent`、`Released`、`Cancelled`、`Expired`、`Disputed`、`Attested` 和 `Resolved`。支取锁定时会发出 `Released`。

## 运维说明 {#operational-notes}

- 将大型发票、聊天记录、判决或审计文件包存储在托管记录之外，并将其哈希值作为证据附加。
- 在应用中使用稳定的 `EscrowId` 派生方式，使重试不会为同一要约创建重复的托管。
- 只将 `CanResolveEscrowDispute` 授予负责争议处理流程的账户或角色。
- 将链下付款验证视为应用策略。Iroha 记录保管和生命周期转换；它本身不会验证法定货币或外部支付渠道。
