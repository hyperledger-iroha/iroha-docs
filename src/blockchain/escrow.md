# Native Asset Escrow

Native escrow is a ledger-managed custody mechanism for numeric assets.
Instead of sending assets to an application-owned account and relying on
application code to protect that account, escrow ISIs move value into a
deterministic protocol custody account and record the escrow lifecycle in
world state.

Use native escrow for marketplace settlement, Aitai-style off-chain payment
coordination, milestone locks, and payments that release when named accounts
attest that conditions are met. Every record is public ledger state.

## Concepts

| Concept | Description |
| --- | --- |
| `EscrowId` | Caller-selected identifier wrapping a hash. It must be unique across all escrows and locks on the network. |
| `AssetEscrowRecord` | Record of one escrow or lock. Its kind is `Marketplace`, `Lock`, or `Conditional`. |
| Custody account | Deterministic protocol account derived from the network ID, escrow ID, and asset definition. Nobody holds a key for it. |
| Evidence hashes | Evidence hashes can identify invoices, judgments, messages, storage manifests, or other off-chain evidence. The evidence payload itself is not stored in the escrow record. |

Records carry the seller, optional buyer, asset definition,
total amount, custody account, lifecycle status, behavior kind, remaining
amount, optional release authority, optional expiry timestamp, evidence
hashes, conditions, timestamps, and optional resolution details.

Escrow amounts must be positive numeric asset quantities and must match the
asset definition's numeric specification. While an escrow or lock is active,
generic asset transfers cannot drain the custody account; the custody exit
paths are the escrow ISIs described below. An asset definition cannot be
unregistered while an active escrow uses it.

## Marketplace Escrow

Marketplace escrow coordinates an on-chain asset release with an off-chain
payment or delivery workflow.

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

| ISI | Who submits it | Effect |
| --- | --- | --- |
| `OpenAssetEscrow` | Seller | Locks the seller's numeric asset in protocol custody and creates an `Open` marketplace record. |
| `AcceptAssetEscrow` | Buyer | Records the buyer and moves `Open` to `Accepted`. The seller cannot accept their own escrow. |
| `MarkEscrowPaymentSent` | Accepted buyer | Moves `Accepted` to `PaymentSent` after the buyer sends the off-chain payment. |
| `ReleaseAssetEscrow` | Seller | Moves `PaymentSent` to `Released` and transfers the full escrowed amount to the buyer. |
| `CancelAssetEscrow` | Seller | Moves `Open` or `Accepted` to `Cancelled` and refunds the seller before payment is marked. |
| `OpenEscrowDispute` | Seller or accepted buyer | Moves `Accepted` or `PaymentSent` to `Disputed` and appends evidence hashes. |
| `ResolveEscrowDispute` | Account with `CanResolveEscrowDispute` | Moves `Disputed` to `Resolved` and splits the amount between buyer and seller. |

Dispute resolution amounts must be non-negative, and
`buyer_amount + seller_amount` must equal the escrow amount. Zero-valued
legs are allowed, but the whole split must account for the locked balance.

### Rust Example

This example assumes the seller and buyer accounts already exist, the asset
definition is registered as numeric, and the seller has enough balance. Each
account pays its own transaction fee. `submit` returns after the transaction is
final.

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

To read the result, see [Queries and Events](#queries-and-events).

## Generic Asset Locks

Asset locks use the same custody record type, but they are not buyer-seller
offers. They lock funds for a destination account and optionally require a
separate release authority to draw funds down.

| ISI | Who submits it | Effect |
| --- | --- | --- |
| `OpenAssetLock` | Source account | Locks a positive amount, records the destination as the record buyer, and sets status to `Locked`. |
| `DrawdownAssetLock` | Release authority, or destination when no release authority is set | Transfers part or all of the remaining custody to the destination. |
| `CancelAssetLock` | Account that created the lock | Cancels an active lock and refunds the remaining amount to that account. |
| `ExpireAssetLock` | Any transaction authority after the deadline | Expires a lock once the block time reaches `expires_at_ms` and refunds the remaining amount to the opener. A lock without `expires_at_ms` cannot expire. |

`DrawdownAssetLock` and `CancelAssetLock` both carry the remaining amount that
the signer expects. If another transaction changed the lock first, the amounts
differ and the instruction fails. A retry therefore cannot pay twice.

`DrawdownAssetLock` keeps the record in `Locked` while some amount remains.
When the remaining amount reaches zero, the status becomes `DrawnDown` and
the record is closed.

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

For a lock with a deadline, pass `Some(expires_at_ms)` when you open it. After
that time, any account can submit `ExpireAssetLock::new(lock_id)`.

## Conditional Escrow

A conditional escrow locks funds until named accounts, called attestors, confirm
a list of conditions. No party has to release the funds by hand: the last
matching attestation pays the whole amount to the beneficiary.

| ISI | Who submits it | Effect |
| --- | --- | --- |
| `OpenConditionalEscrow` | Source account | Locks a positive amount and records the beneficiary, conditions, and expiry time. Status is `Locked`. |
| `AttestEscrowCondition` | Attestor named by the condition | Records a value for the next condition. The last condition releases the full amount to the beneficiary and sets `Released`. |
| `ExpireConditionalEscrow` | Any transaction authority after the deadline | Refunds the full amount to the opener and sets `Expired`. |

<FlowScene name="conditionalEscrow">

1. The opener locks the funds in a custody account that nobody can sign for.
2. Each attestor confirms its condition, in order.
3. The last confirmation pays the whole amount to the beneficiary.
4. If the deadline passes first, anyone can trigger the refund to the opener.

</FlowScene>

There are two kinds of condition:

- `Oracle` names one attestor, a sequence number, and a test. The test is either
  `Equals`, which compares a Boolean, text, or quantity value, or
  `QuantityAtMost`, which accepts a quantity up to a limit.
- `Within` sets a time window, counted from the block that opens the escrow. An
  escrow can have at most one.

These rules apply:

- An escrow has 1 to 64 conditions with unique IDs, and at least one is `Oracle`.
  It can carry up to 64 evidence hashes.
- Sequence numbers start at 1 and have no gaps. Attestors must act in that order.
- An attestation with a value that fails the test is rejected and changes
  nothing.
- The deadline is `expires_at_ms` or the end of the `Within` window, whichever is
  earlier. Attestations are rejected after it.
- The opener cannot cancel or change the escrow.

In this example, a warehouse confirms delivery and then an inspector reports a
temperature of at most 8 degrees:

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

A conditional escrow can also be one leg of an atomic settlement. See
[Financial Instruments](/blockchain/financial-instruments.md#settlement).

## Contract-Controlled Locks

A smart contract can hold a lock that only the contract can move. The payer
signs a call to the contract, and the contract opens the lock in the same
transaction. After that, neither the payer nor the destination can draw down,
cancel, or expire the lock directly: each change must come from the same
deployed contract.

Kotodama contracts use these functions:

| Function | Effect |
| --- | --- |
| `ledger::asset_lock::open` | Locks an amount under a key that the contract chooses. |
| `ledger::asset_lock::drawdown` | Pays part or all of the remaining amount to the destination. |
| `ledger::asset_lock::cancel` | Refunds the remaining amount to the payer. |
| `ledger::asset_lock::expire` | Refunds the remaining amount after `expires_at_ms`. |

`release_until_ms` sets the last time at which the contract can pay out.
`cancel_not_before_ms` sets the first time at which it can cancel. Both are fixed
when the lock opens. The matching ISIs, such as `OpenControlledAssetLockV1`, are
rejected when an account submits them outside a contract call.

## Disputes

A marketplace escrow can enter dispute from `Accepted` or `PaymentSent`.
Only the recorded seller or buyer can open the dispute. Resolution requires
`CanResolveEscrowDispute`, either granted directly to the resolver account
or inherited through a role.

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

## SDK Usage

The SDKs cover different parts of native escrow. Rust has the complete typed
data model.

| SDK | Use this surface | Scope |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | All escrow and lock instructions, queries, and events. |
| [Python](#python-asset-locks) | `TransactionDraft` methods and client `*_and_wait` helpers | Generic asset locks and conditional escrow, plus record queries. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` functions, and `compileKotodamaProgram` from `@iroha/iroha-js/kotodama-compiler` | Conditional escrow, asset-lock cancellation, and escrow calls inside Kotodama contracts. |
| [Kotlin / JVM](#kotlin-and-jvm) | `InstructionTemplate` classes in `org.hyperledger.iroha.sdk.core.model.instructions` | Marketplace escrow. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` and `IrohaSDK.build*Escrow*` helpers | Marketplace escrow and asset-lock cancellation. |

The examples below focus on instruction construction. Account funding,
signature management, and transaction submission follow the normal flow for
each SDK.

### Rust SDK

Use the Rust SDK when you need full native coverage or query/event support.
The examples above show marketplace release, generic lock drawdown, conditional
release, and dispute resolution with `iroha::data_model::isi::escrow`.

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

`FindAssetEscrowById` needs the `CanReadAllLedgerData` permission. A seller or
buyer without it can use `FindAssetEscrowsBySeller` or
`FindAssetEscrowsByBuyer` for their own records.

### Python Asset Locks

The Python SDK exposes first-class helpers for generic asset locks. Use them
for milestone payments, drawdowns by a release authority, cancellation by the
opener, and expiry refunds. The client configuration selects the network, and
`fee_payment` sets who pays the fee.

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

For a two-party lock, omit `release_authority`; the destination account can
then submit `drawdown_asset_lock`. If you omit `expected_remaining_amount` in a
drawdown, the client first reads the record and uses its current value.
`cancel_asset_lock_and_wait` always requires that argument.

For conditional escrow, use `open_conditional_escrow_and_wait`,
`attest_escrow_condition_and_wait`, and `expire_conditional_escrow_and_wait`.
Build the conditions with `OracleCondition` and `DeadlineCondition` from
`iroha_python.settlement`.

### JavaScript and TypeScript Kotodama

The JavaScript SDK builds conditional-escrow instructions directly:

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

`buildExpireConditionalEscrowInstruction` builds the refund after the deadline,
and `buildCancelAssetLockInstruction` cancels a generic asset lock.

For marketplace escrow, compile a Kotodama contract that calls
`ledger::escrow`:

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

The other functions are `ledger::escrow::accept`, `mark_payment_sent`, `cancel`,
`open_dispute`, and `resolve_dispute`. The
[native escrow sample](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
covers the whole marketplace lifecycle.

The compiler generates each entrypoint's access metadata from its
operations, so the source carries no access hints. Every `kotoage`
entrypoint names an `authorize(...)` policy. Invoking the entrypoint does
not grant the ledger permissions that each escrow operation needs; those
are checked separately.

### Kotlin and JVM

The Kotlin/JVM SDK models native escrow as custom instruction templates. Each
template validates required fields and exposes the canonical argument map used
by the transaction builder.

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

Android Java callers can use the matching `NativeEscrowInstructions.*` builders
from the Android artifact.

### Swift and iOS

The Swift SDK builds escrow instructions as Norito JSON payloads. Use
`NativeEscrowInstructionBuilders` directly, or call the equivalent
`IrohaSDK.build*Escrow*` helper when your app already holds an `IrohaSDK`
instance.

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

`NativeEscrowInstructionBuilders.cancelAssetLock` cancels a generic asset lock.
The dispute resolver permission token is available as
`NativeEscrowPermissions.canResolveEscrowDispute`.

## Queries and Events

Use escrow queries for status pages, reconciliation jobs, and support tools:

| Query | Purpose | Who can run it |
| --- | --- | --- |
| `FindAssetEscrowById` | Read one escrow or lock by `EscrowId`. | Holder of `CanReadAllLedgerData` |
| `FindAssetEscrows` | List escrow and lock records. | Holder of `CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | List records by `AssetEscrowStatus`. | Holder of `CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | List records opened by a seller, or by the account that created a lock. | That seller |
| `FindAssetEscrowsByBuyer` | List marketplace escrows accepted by a buyer, or locks and conditional escrows that pay a destination. | That buyer |
| `FindAssetEscrowsByAssetDefinitionV1` | List every escrow that holds one asset definition. | Owner of the asset definition |

Before the first `FindAssetEscrowsByAssetDefinitionV1` query, the owner submits
`InitializeAssetEscrowReadScopeV1` once for that asset definition.

`EscrowEventFilter` can subscribe to escrow and lock events by escrow ID, seller,
buyer, status, and event-set mask. The event family includes `Opened`,
`Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`,
`Attested`, and `Resolved`. A lock drawdown emits `Released`.

## Operational Notes

- Store large invoices, chat logs, judgements, or audit bundles outside the
  escrow record and attach their hashes as evidence.
- Use stable `EscrowId` derivation in applications so retries cannot create
  duplicate escrows for the same offer.
- Grant `CanResolveEscrowDispute` only to accounts or roles that operate the
  dispute process.
- Treat off-chain payment verification as application policy. Iroha records
  custody and lifecycle transitions; it does not verify fiat or external
  payment rails by itself.
