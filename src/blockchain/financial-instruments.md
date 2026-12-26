# Financial Instruments

Iroha has built-in instructions for common financial workflows. You can swap two
assets safely, issue a bond, borrow cash against collateral, bill a subscription,
or limit what an account can send. The ledger enforces the rules, so you do not
need a smart contract for them.

| Instrument | What it does | On the default executor |
| --- | --- | --- |
| [Settlement](#settlement) | Moves several balances together or not at all | Available |
| [Bonds](#bonds) | Issues debt and pays coupons and redemption | Available |
| [Repurchase agreements](#repurchase-agreements) | Lends cash against collateral until a fixed date | Available |
| [Asset transfer controls](#asset-transfer-controls) | Blocks or caps one account's use of an asset | Available |
| [Retail daily limits](#retail-daily-limits) | Caps the daily spending of one person across all accounts | Available |
| [Subscriptions](#subscriptions) | Bills an account on a schedule | Available |
| [NFT offers](#nft-offers) | Sells an NFT at a fixed price | Rejected |
| [DeFi records](#defi-records) | Stores records for vaults, markets, and intents | Rejected |
| [Private swaps](#private-swaps) | Exchanges two private currencies at a pool price | Needs activation |

"Rejected" means that the network must install an
[executor](/blockchain/permissions.md#runtime-validators) that admits the
instructions. "Needs activation" means that a network must select the feature at
genesis or enable it through governance. For locking funds with a single party or
until a condition is met, see [Native Asset Escrow](/blockchain/escrow.md).

## Settlement

A settlement exchanges balances in one atomic step. Either every movement
succeeds, or none does. No party has to send first and trust the other.

| Instruction | Use it for |
| --- | --- |
| `DvpIsi` | Delivery versus payment (DvP): one asset, such as a bond, against cash |
| `PvpIsi` | Payment versus payment (PvP): one currency against another |
| `SettleAtomic` | Up to 255 transfers and 16 [conditional escrows](/blockchain/escrow.md#conditional-escrow) in one step |

### Consent

One account signs the settlement. In a DvP or PvP, it is the sender of the first
leg. Every other account that pays something must agree to the exact terms first.
It does so with the `CanExecuteSettlement` permission, which names:

- the balance that the settlement may debit
- the settlement ID
- a hash of the complete settlement

If any amount, account, or asset changes, the hash changes, and the permission no
longer fits. A settlement ID contains an owner account and a reference, and it can
succeed only once.

### Settle a Trade

<FlowScene name="settlement">

1. The buyer and the seller agree on the terms. Both compute the same hash from
   them.
2. The buyer grants `CanExecuteSettlement` for that hash.
3. The seller signs and submits the settlement.
4. The security and the cash change owners in the same step. If one leg fails,
   neither moves.

</FlowScene>

In this example, a seller delivers 10 units of a security and receives 1,000 units
of cash. The buyer grants consent, and then the seller settles:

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

The default plan runs the delivery leg first. Atomicity is always all or nothing.
The CLI has `iroha app settlement dvp` and `iroha app settlement pvp`. To read the
receipt later, use the `FindSettlementReceiptById`
[query](/reference/queries.md).

### FX Corridors

An FX corridor lets accounts exchange two currencies at a rate from an on-chain
price feed. An operator sets a policy with `SetFxCorridorPolicy`, funds an escrow
with `FundFxCorridorEscrow`, and accounts settle with `SettleFxCorridor`. The
default executor admits these instructions but rejects the oracle instructions that
publish the rate. A network therefore needs an executor that admits oracle
instructions before it can use a corridor.

## Bonds

A bond is a numeric asset with a payment schedule. The asset definition is the
security, and each whole unit is one note. `RegisterBond` attaches the terms:
issuer, paying agent, payment asset, denomination, coupon rate, issue and maturity
dates, and up to 400 cash flows.

To prepare the bond, the issuer registers an asset definition with zero decimal
places and global balances, and mints the full supply to its own account. After
registration, nobody can mint more units.

Each coupon and the final redemption goes through the same steps:

| Step | Instruction | Who | When |
| --- | --- | --- | --- |
| Record holders | `RecordBondCashflow` | Any account | From the record date. Each call covers up to 512 entries; repeat until the status is `Recorded`. |
| Pay in the money | `FundBondCashflow` | Paying agent or issuer | After recording. The amount must equal the total due. |
| Pay a holder | `ClaimBondCashflow` | The holder, or the paying agent for a holder | From the payment date. |
| Close | `CloseBondCashflow` | Paying agent | From the payment date. A holder who has not claimed can still claim later. |

Units cannot move from the record date until the holders are recorded. Units in
escrow count for the account that opened the escrow. Units that the issuer holds
earn nothing. A redemption claim burns the holder's units.

Other instructions handle exceptions:

- `CallBond` lets the issuer redeem early, if the terms allow it.
- `DeclareBondDefault` lets the paying agent record a missed payment after the
  grace period.
- `ReplaceBondPayingAgent` lets the issuer choose another paying agent.
- `RetireBondTreasuryUnits` lets the issuer destroy units that it holds.

The terms can also carry identifiers, such as an ISIN, and a hash of the legal
document. The day-count convention is a label: the ledger pays the amounts in the
schedule and does not compute interest.

Read bonds with `FindBondById` and `FindBonds`, or through `GET /v1/bonds`,
`GET /v1/bonds/{bond_id}`, and `GET /v1/bonds/{bond_id}/entitlements`.

## Repurchase Agreements

In a repurchase agreement (repo), one account borrows cash and hands over an asset
as collateral. At maturity, it returns the cash with interest and gets the
collateral back. Collateral can stay with the lender or with a third account, the
custodian.

| Instruction | Who | Effect |
| --- | --- | --- |
| `RepoIsi` | Borrower (the *initiator*) | Moves the cash and the collateral together and records the agreement |
| `RepoMarginCallIsi` | Any participant | Records a margin check. It moves no funds. |
| `ReverseRepoIsi` | Any participant from maturity, or the borrower earlier if the terms allow it | Repays the cash with interest and returns the collateral |

The borrower needs two `CanExecuteSettlement` permissions before it starts: one from
the lender for the cash, and one from the account that will hold the collateral for
its later release.

Interest uses the actual number of days over a 360-day year, up to maturity, and
rounds down. The haircut, margin frequency, and early repayment are part of the
agreement. An agreement ID can be used once, and the collateral cannot be exchanged
during the term.

The CLI commands are `iroha app repo initiate`, `unwind`, `margin`, `list`, and
`get`. Applications can read `GET /v1/repo/agreements`.

## Asset Transfer Controls

The owner of an asset definition can restrict how one account uses the asset:

| Instruction | Effect | Token for another account |
| --- | --- | --- |
| `SetAssetTransferAvailability` | Turns incoming and outgoing transfers on or off | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | Blocks or allows outgoing transfers | None |
| `SetAssetTransferControl` | Caps the outgoing amount per day, week, or month | `CanSetAssetTransferDailyLimit`, for a daily limit only |
| `SetAssetHoldingLimit` | Caps the balance that the account may hold | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` replaces all limits of the account, so send the complete
list each time. Windows follow UTC: a day starts at midnight and a week on Monday.

`SetAssetTransferAvailability` carries a revision number that starts at 0. If
another change came first, the revision differs and the instruction fails. Minting
and burning are not affected by this setting.

See [Permission Tokens](/reference/permissions.md) for the token payloads.

## Retail Daily Limits

A daily limit for one account does not stop a person who has several accounts. A
retail daily limit applies to the person: all their accounts share one amount per
UTC day.

1. `ActivateRetailDailyLimitV1` registers a new asset definition with its limit, the
   issuer of identities, and the account that issues money. Enforcement starts on
   the next UTC day.
2. The identity issuer signs a statement that an account belongs to a person.
   `BindRetailIdentityV1` records it. The link cannot be changed later.
3. `RetailMonetaryMovementV1` mints to the reserve, credits a retail account, takes
   funds back, or burns the reserve.

The asset must use dataspace-restricted balances and two decimal places, and it
works only in the private dataspace that its policy names.

An asset can also have a policy for all accounts of one person without the retail
rules. See `SetAssetUidPolicyV1` in the
[instruction reference](/reference/instructions.md#assets).

## Subscriptions

A subscription charges a subscriber on a schedule. It is built from ordinary ledger
objects:

- A *plan* is metadata on an asset definition, under the key `subscription_plan`.
- A *subscription* is an NFT with the key `subscription` in its content.
- A [time trigger](/blockchain/triggers.md#time-triggers) runs the billing and
  writes the result to the key `subscription_invoice`.

This plan charges 120 units at the start of each month:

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

The cadence can also be a `fixed_period`. For usage-based prices, set `pricing.kind`
to `usage` with a `unit_price`, a `unit_key`, and an `asset_definition`. The provider
then records usage during the period.

A subscription is `active`, `paused`, `past_due`, `canceled`, or `suspended`. After a
failed charge, Iroha tries again after `retry_backoff_ms`. When the number of failures
reaches `max_failures`, it suspends the subscription.

Applications use these Torii routes:

| Route | Purpose |
| --- | --- |
| `/v1/subscriptions/plans` | Create or list plans |
| `/v1/subscriptions` | Create or list subscriptions |
| `/v1/subscriptions/{subscription_id}` | Read one subscription |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | Change or bill a subscription |

A `POST` returns an unsigned transaction. Sign it on the client and submit it. Torii
never accepts a private key. The CLI commands are under `iroha app subscriptions`.

## NFT Offers

An NFT offer sells one [NFT](/blockchain/nfts.md) at a fixed price. The default
executor rejects these instructions.

| Instruction | Who | Effect |
| --- | --- | --- |
| `OfferNftV1` | NFT owner | Moves the NFT to protocol custody and publishes the price, an expiry height, and an optional reserved buyer. |
| `BuyNftV1` | Buyer | Pays the price and receives the NFT in one step. The terms must match the offer exactly. |
| `CancelNftOfferV1` | Seller, or anyone after the offer expires | Returns the NFT to the seller. |

The NFT's content cannot change while it is on offer. Iroha has no auction
instruction. `GET /v1/nft-offers/capabilities` reports `qualified: false`, which means
that this release does not treat the feature as ready for production.

## DeFi Records

`DeFiInstructionBox` stores records for lending vaults, margin markets, trade
intents, and similar products in account metadata. The records do not move, lock, or
mint assets, and the default executor rejects the instruction. Iroha has no built-in
public exchange pool. To build one, write a
[smart contract](/blockchain/smart-contracts.md).

## Private Swaps

A private swap exchanges two currencies when each one must stay in the private
dataspace of its issuer. A pool owner supplies both currencies and sets the price.
The payer pays in one dataspace, and the recipient receives the other currency in
the second one. Observers see that a swap used a named pool and which price steps it
crossed, but not the amounts or the pool's reserves.

The feature is off by default. A new network can select it in its genesis block, and
a running network can enable it through governance. See the
[private swap specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md).

## Related Docs

- [Assets](/blockchain/assets.md)
- [Native Asset Escrow](/blockchain/escrow.md)
- [Instruction reference](/reference/instructions.md#financial-instruments)
- [Query reference](/reference/queries.md)
- [Permission Tokens](/reference/permissions.md)
