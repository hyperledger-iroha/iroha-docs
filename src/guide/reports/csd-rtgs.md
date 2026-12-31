# CSD and RTGS Settlement

A central securities depository (CSD) records who owns a security. A real-time
gross settlement (RTGS) system moves the money that pays for it. If the two systems
act at different times, one party takes a risk: it can deliver the security and not
receive the money, or pay and not receive the security.

Iroha removes that risk by moving both sides in one step. The approach was tried
in a proof of concept with the Asian Development Bank and Fujitsu that linked CSD
and RTGS systems. This page describes how to build such a link with Iroha 3.

## Model the Two Systems

| Role in the market | On the ledger |
| --- | --- |
| Security | An asset definition that the depository owns. Use a [bond](/blockchain/financial-instruments.md#bonds) if the ledger must also pay coupons. |
| Money | An asset definition that the central bank or its agent owns |
| Participant | An account that holds both assets |
| Identifier, such as an ISIN | Metadata on the security's asset definition |
| Rules for who can hold or send | [Permissions](/blockchain/permissions.md) and [transfer controls](/blockchain/financial-instruments.md#asset-transfer-controls) |

## Settle a Trade

Delivery versus payment (DvP) uses one instruction, `DvpIsi`, with two legs:

<FlowScene name="settlement">

1. The buyer and the seller agree on the terms. Both compute the same hash from
   them.
2. The buyer grants `CanExecuteSettlement` for that hash.
3. The seller signs and submits the settlement.
4. The security and the cash change owners in the same step. If one leg fails,
   neither moves.

</FlowScene>

See [Settlement](/blockchain/financial-instruments.md#settlement) for a complete
example in Rust. From the command line, the seller settles with:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

The settlement ID joins your reference and the owner's account with a `$`. It can
succeed only once, so a repeated submission cannot settle the trade twice. The last
two options write a `sese.023` preview of the settlement for systems that use ISO
20022 messages. They do not change what the ledger does.

To exchange two currencies, use payment versus payment (PvP) with
`iroha app settlement pvp`.

## Keep the Two Systems Apart

A depository and a central bank often cannot share one ledger. Give each one its own
[data space](/blockchain/lanes-and-dataspaces.md) on SORA Nexus, with its own rules and
balances.
A settlement can still cover both:

- [Atomic Private Settlement](/get-started/atomic-private-settlement.md) settles legs
  that are in different private data spaces and keeps the amounts private.
- [Lanes and Data Spaces](/blockchain/lanes-and-dataspaces.md) explains how one
  transaction can change several data spaces together.

## Connect Existing Systems

Torii has an ISO 20022 bridge with a `securities-csd` profile. It accepts these
securities messages:

| Message | Purpose |
| --- | --- |
| `sese.023` | Settlement instruction |
| `sese.024` | Settlement status |
| `sese.025` | Settlement confirmation |
| `colr.012` | Collateral substitution |

The bridge checks each message against reference data that the operator supplies,
such as the instrument, the trading venue, and the settlement accounts. It records
the message and its status, but it does not connect to a CSD or RTGS network by
itself. An operator must run that connection. See
[ISO 20022 Bridge](/reference/torii-endpoints.md#iso-20022-bridge).

## Before You Go Live

- Test a failed payment leg and check that the security did not move.
- Test a missing consent and a changed amount. Both must make the settlement fail.
- Reconcile both assets against the records of the CSD and the RTGS system.
- Decide who can block an account, and test that control.
- Complete [Release Readiness](/guide/best-practices/release-readiness.md).
