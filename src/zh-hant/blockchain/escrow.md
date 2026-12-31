---
translation_locale: zh-hant
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 原生資產託管 {#native-asset-escrow}

原生託管是由帳本管理的數值資產保管機制。使用託管時，不必將資產傳送到應用程式擁有的帳戶，再依賴應用程式程式碼來保護該帳戶；託管 ISI 會將價值移入確定性的協定保管帳戶，並將託管的生命週期記錄在世界狀態中。

原生託管適用於市集結算、Aitai 式的鏈外付款協調、里程碑鎖定，以及在指名帳戶鑑證條件已滿足後釋放的付款。每筆記錄都是公開的帳本狀態。

## 概念 {#concepts}

| 概念 | 說明 |
| --- | --- |
| `EscrowId` | 由呼叫者選定、封裝雜湊的識別碼。它在該網路的所有託管與鎖定中必須是唯一的。 |
| `AssetEscrowRecord` | 單一託管或鎖定的記錄。其類型為 `Marketplace`、`Lock` 或 `Conditional`。 |
| 保管帳戶 | 由網路 ID、託管 ID 與資產定義衍生的確定性協定帳戶。沒有任何人持有其金鑰。 |
| 佐證雜湊 | 佐證雜湊可以識別發票、判決、訊息、儲存資訊清單或其他鏈外佐證資料。佐證資料的酬載本身不會儲存在託管記錄中。 |

記錄包含賣方、選用的買方、資產定義、總金額、保管帳戶、生命週期狀態、行為類型、剩餘金額、選用的釋放授權主體、選用的到期時間戳記、佐證雜湊、條件、時間戳記，以及選用的解決詳細資料。

託管金額必須是正數的數值型資產數量，且必須符合資產定義的數值規格。在託管或鎖定有效期間，一般的資產移轉無法提走保管帳戶中的資產；保管的退出途徑為下述託管 ISI。只要仍有有效的託管使用某個資產定義，就無法將其取消註冊。

## 市集託管 {#marketplace-escrow}

市集託管會將鏈上的資產釋放，與鏈外的付款或交付工作流程加以協調。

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

| ISI | 送出者 | 效果 |
| --- | --- | --- |
| `OpenAssetEscrow` | 賣方 | 將賣方的數值資產鎖定於協定保管之中，並建立 `Open` 市集記錄。 |
| `AcceptAssetEscrow` | 買方 | 記錄買方，並將 `Open` 轉為 `Accepted`。賣方不能接受自己的託管。 |
| `MarkEscrowPaymentSent` | 已接受託管的買方 | 在買方送出鏈外付款之後，將 `Accepted` 轉為 `PaymentSent`。 |
| `ReleaseAssetEscrow` | 賣方 | 將 `PaymentSent` 轉為 `Released`，並將全部託管金額移轉給買方。 |
| `CancelAssetEscrow` | 賣方 | 在標記付款之前，將 `Open` 或 `Accepted` 轉為 `Cancelled`，並退款給賣方。 |
| `OpenEscrowDispute` | 賣方或已接受託管的買方 | 將 `Accepted` 或 `PaymentSent` 轉為 `Disputed`，並附加佐證雜湊。 |
| `ResolveEscrowDispute` | 具有 `CanResolveEscrowDispute` 的帳戶 | 將 `Disputed` 轉為 `Resolved`，並在買方與賣方之間分配金額。 |

解決爭議的金額不得為負數，且 `buyer_amount + seller_amount` 必須等於託管金額。其中一方的金額可以為零，但分配總額必須完整涵蓋已鎖定的餘額。

### Rust 範例 {#rust-example}

此範例假設賣方與買方帳戶已經存在、資產定義已註冊為數值型，且賣方有足夠的餘額。每個帳戶各自支付交易費用。`submit` 會在交易最終確認後回傳。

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

若要讀取結果，請參閱[查詢與事件](#queries-and-events)。

## 通用資產鎖定 {#generic-asset-locks}

資產鎖定使用相同的保管記錄型別，但並不是買賣雙方之間的要約。它會為目的地帳戶鎖定資金，並可選擇要求由另一個釋放授權主體提取資金。

| ISI | 送出者 | 效果 |
| --- | --- | --- |
| `OpenAssetLock` | 來源帳戶 | 鎖定一筆正數金額，將目的地記錄為該筆記錄的買方，並將狀態設為 `Locked`。 |
| `DrawdownAssetLock` | 釋放授權主體；若未設定釋放授權主體，則為目的地 | 將剩餘保管金額的一部分或全部移轉至目的地。 |
| `CancelAssetLock` | 建立鎖定的帳戶 | 取消作用中的鎖定，並將剩餘金額退還給該帳戶。 |
| `ExpireAssetLock` | 期限之後的任何交易授權主體 | 在區塊時間達到 `expires_at_ms` 後使鎖定到期，並將剩餘金額退還給開立者。沒有 `expires_at_ms` 的鎖定無法到期。 |

`DrawdownAssetLock` 與 `CancelAssetLock` 都帶有簽署者預期的剩餘金額。如果其他交易先變更了鎖定，金額就會不一致，指令也會失敗。因此，重試不會造成重複付款。

只要仍有剩餘金額，`DrawdownAssetLock` 就會讓記錄維持在 `Locked`。剩餘金額歸零時，狀態會變為 `DrawnDown`，記錄隨即關閉。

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

若鎖定有期限，請在開立時傳入 `Some(expires_at_ms)`。在該時間之後，任何帳戶都可以送出 `ExpireAssetLock::new(lock_id)`。

## 條件式託管 {#conditional-escrow}

條件式託管會鎖定資金，直到稱為鑑證者的指名帳戶確認一系列條件為止。無須由任何一方手動釋放資金：最後一次相符的鑑證會將全部金額支付給受益人。

| ISI | 送出者 | 效果 |
| --- | --- | --- |
| `OpenConditionalEscrow` | 來源帳戶 | 鎖定一筆正數金額，並記錄受益人、條件與到期時間。狀態為 `Locked`。 |
| `AttestEscrowCondition` | 條件所指名的鑑證者 | 為下一個條件記錄一個值。最後一個條件會將全部金額釋放給受益人，並設定 `Released`。 |
| `ExpireConditionalEscrow` | 期限之後的任何交易授權主體 | 將全部金額退還給開立者，並設定 `Expired`。 |

<FlowScene name="conditionalEscrow">

1. 開立者將資金鎖定在沒有任何人可以代為簽署的保管帳戶中。
2. 每位鑑證者依序確認自己的條件。
3. 最後一次確認會將全部金額支付給受益人。
4. 如果期限先到，任何人都可以觸發退款給開立者。

</FlowScene>

條件有兩種：

- `Oracle` 指明一位鑑證者、一個序號與一項測試。測試可以是 `Equals`，用於比較布林值、文字或數量；也可以是 `QuantityAtMost`，接受不超過上限的數量。
- `Within` 設定一個時間範圍，從開立託管的區塊開始計算。每個託管最多只能有一個。

適用下列規則：

- 一個託管有 1 至 64 個具有唯一 ID 的條件，且至少一個是 `Oracle`。它最多可帶有 64 個佐證雜湊。
- 序號從 1 開始，且沒有間斷。鑑證者必須依此順序進行操作。
- 若鑑證的值未通過測試，該鑑證會遭到拒絕，且不會變更任何內容。
- 期限為 `expires_at_ms` 或 `Within` 時間範圍的結束時間，以較早者為準。期限過後的鑑證會遭到拒絕。
- 開立者無法取消或變更託管。

在此範例中，倉庫確認已交貨，然後檢驗員回報溫度不超過 8 度：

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

條件式託管也可以作為原子結算的一個結算分支。請參閱[金融工具](/zh-hant/blockchain/financial-instruments.md#settlement)。

## 由合約控制的鎖定 {#contract-controlled-locks}

智慧合約可以持有只有該合約才能動用的鎖定。付款方簽署對合約的呼叫，合約則在同一筆交易中開立鎖定。此後，付款方與目的地都無法直接提取、取消或使鎖定到期：每次變更都必須來自同一個已部署的合約。

Kotodama 合約使用下列函式：

| 函式 | 效果 |
| --- | --- |
| `ledger::asset_lock::open` | 以合約選定的鍵鎖定一筆金額。 |
| `ledger::asset_lock::drawdown` | 將部分或全部剩餘金額支付給目的地。 |
| `ledger::asset_lock::cancel` | 將剩餘金額退還給付款方。 |
| `ledger::asset_lock::expire` | 在 `expires_at_ms` 之後退還剩餘金額。 |

`release_until_ms` 設定合約可以撥付款項的最後時間。`cancel_not_before_ms` 設定合約可以取消的最早時間。兩者在開立鎖定時即固定。對應的 ISI（例如 `OpenControlledAssetLockV1`）若由帳戶在合約呼叫之外送出，會遭到拒絕。

## 爭議 {#disputes}

市集託管可以從 `Accepted` 或 `PaymentSent` 進入爭議。只有記錄中的賣方或買方可以提出爭議。解決爭議需要 `CanResolveEscrowDispute`，可以直接授予解決者帳戶，也可以透過角色繼承。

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

各 SDK 涵蓋原生託管的不同部分。Rust 具有完整的具型別資料模型。

| SDK | 使用的介面 | 範圍 |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | 所有託管與鎖定的指令、查詢及事件。 |
| [Python](#python-asset-locks) | `TransactionDraft` 方法與用戶端 `*_and_wait` 輔助函式 | 通用資產鎖定與條件式託管，以及記錄查詢。 |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` 函式，以及來自 `@iroha/iroha-js/kotodama-compiler` 的 `compileKotodamaProgram` | 條件式託管、取消資產鎖定，以及 Kotodama 合約內的託管呼叫。 |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` 中的 `InstructionTemplate` 類別 | 市集託管。 |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` 與 `IrohaSDK.build*Escrow*` 輔助函式 | 市集託管與取消資產鎖定。 |

以下範例著重於指令的建構。帳戶資金、簽章管理與交易送出，則依照各 SDK 的一般流程進行。

### Rust SDK {#rust-sdk}

需要完整的原生功能涵蓋範圍，或查詢與事件支援時，請使用 Rust SDK。上述範例以 `iroha::data_model::isi::escrow` 示範市集釋放、通用鎖定提取、條件式釋放與爭議解決。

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

`FindAssetEscrowById` 需要 `CanReadAllLedgerData` 權限。沒有此權限的賣方或買方，可以使用 `FindAssetEscrowsBySeller` 或 `FindAssetEscrowsByBuyer` 查詢自己的記錄。

### Python 資產鎖定 {#python-asset-locks}

Python SDK 為通用資產鎖定提供完整支援的輔助函式。可用於里程碑付款、由釋放授權主體提取、由開立者取消，以及到期退款。用戶端設定決定所使用的網路，`fee_payment` 則設定由誰支付費用。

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

對於雙方鎖定，請省略 `release_authority`；目的地帳戶隨後即可送出 `drawdown_asset_lock`。如果在提取時省略 `expected_remaining_amount`，用戶端會先讀取記錄並使用其目前的值。`cancel_asset_lock_and_wait` 一律需要該引數。

對於條件式託管，請使用 `open_conditional_escrow_and_wait`、`attest_escrow_condition_and_wait` 與 `expire_conditional_escrow_and_wait`。以 `iroha_python.settlement` 中的 `OracleCondition` 與 `DeadlineCondition` 建構條件。

### JavaScript 與 TypeScript Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK 可直接建構條件式託管指令：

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

`buildExpireConditionalEscrowInstruction` 會建構期限之後的退款，而 `buildCancelAssetLockInstruction` 會取消通用資產鎖定。

若為市集託管，請編譯呼叫 `ledger::escrow` 的 Kotodama 合約：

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

其他函式包括 `ledger::escrow::accept`、`mark_payment_sent`、`cancel`、`open_dispute` 與 `resolve_dispute`。[原生託管範例程式](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)涵蓋完整的市集生命週期。

編譯器根據每個入口點的操作生成其存取中繼資料，因此原始碼中不攜帶任何存取提示。每個 `kotoage` 入口點都指定一個 `authorize(...)` 策略。呼叫入口點並不會授予各項託管操作所需的帳本權限；這些權限會單獨檢查。

### Kotlin 與 JVM {#kotlin-and-jvm}

Kotlin/JVM SDK 將原生託管建模為自訂指令範本。每個範本都會驗證必要欄位，並公開交易建構器所使用的規範引數對應表。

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

Android Java 呼叫者可以使用 Android 構件中對應的 `NativeEscrowInstructions.*` 建構器。

### Swift 與 iOS {#swift-and-ios}

Swift SDK 會將託管指令建構為 Norito JSON 酬載。請直接使用 `NativeEscrowInstructionBuilders`；如果您的應用程式已持有 `IrohaSDK` 執行個體，則可以呼叫對等的 `IrohaSDK.build*Escrow*` 輔助函式。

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

`NativeEscrowInstructionBuilders.cancelAssetLock` 會取消通用資產鎖定。爭議解決者權限權杖可透過 `NativeEscrowPermissions.canResolveEscrowDispute` 取得。

## 查詢與事件 {#queries-and-events}

狀態頁面、對帳工作與支援工具，請使用託管查詢：

| 查詢 | 用途 | 可執行者 |
| --- | --- | --- |
| `FindAssetEscrowById` | 依 `EscrowId` 讀取單一託管或鎖定。 | `CanReadAllLedgerData` 的持有者 |
| `FindAssetEscrows` | 列出託管與鎖定記錄。 | `CanReadAllLedgerData` 的持有者 |
| `FindAssetEscrowsByStatus` | 依 `AssetEscrowStatus` 列出記錄。 | `CanReadAllLedgerData` 的持有者 |
| `FindAssetEscrowsBySeller` | 列出由賣方或建立鎖定的帳戶所開立的記錄。 | 該賣方 |
| `FindAssetEscrowsByBuyer` | 列出由買方接受的市集託管，或付款給某個目的地的鎖定與條件式託管。 | 該買方 |
| `FindAssetEscrowsByAssetDefinitionV1` | 列出持有某一資產定義的所有託管。 | 資產定義的擁有者 |

在首次執行 `FindAssetEscrowsByAssetDefinitionV1` 查詢之前，擁有者需針對該資產定義送出一次 `InitializeAssetEscrowReadScopeV1`。

`EscrowEventFilter` 可以依託管 ID、賣方、買方、狀態與事件集遮罩，訂閱託管與鎖定事件。此事件系列包括 `Opened`、`Accepted`、`PaymentSent`、`Released`、`Cancelled`、`Expired`、`Disputed`、`Attested` 與 `Resolved`。鎖定提取會發出 `Released`。

## 維運注意事項 {#operational-notes}

- 將大型發票、聊天記錄、判決或稽核檔案包儲存在託管記錄之外，並附上其雜湊作為佐證資料。
- 在應用程式中使用穩定的 `EscrowId` 衍生方式，避免重試時為同一個要約建立重複的託管。
- 只將 `CanResolveEscrowDispute` 授予負責處理爭議程序的帳戶或角色。
- 將鏈外付款的驗證視為應用程式政策。Iroha 會記錄保管與生命週期轉換，但本身不會驗證法幣或外部支付管道。
