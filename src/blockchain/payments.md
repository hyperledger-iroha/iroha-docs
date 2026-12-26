# Payments

Iroha can move money in one atomic step, prove to both sides that it moved,
and refund it later against the original payment. This page covers the native
payment instruction, receipts, refunds, fees, payment QR codes, the ISO 20022
bridge, and offline wallets.

Pick the tool that matches the job:

| You want to                                              | Use                                                                    |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Move an asset once, with no invoice to track             | A [`Transfer`](/blockchain/instructions.md) instruction                |
| Pay an invoice exactly once and keep a receipt           | `SettleAtomic` with one movement                                       |
| Pay many people, or swap assets, all or nothing          | `SettleAtomic` with several movements                                  |
| Hold the money until a condition is met                  | `SettleAtomic` with an escrow leg, or [native escrow](/blockchain/escrow.md) |
| Hide the parties and amounts                             | [Atomic private settlement](/get-started/atomic-private-settlement.md) |
| Connect a bank system that speaks ISO 20022              | The [ISO 20022 bridge](#accept-iso-20022-messages)                     |
| Pay from phone to phone without a network                | [Offline wallets](#pay-offline), not qualified for production          |

`SettleAtomic` payments are public. Anyone who can read the dataspace sees the
payer, the recipient, the asset, the amount, and the business reference.

## Pay with SettleAtomic

`SettleAtomic` is one instruction that carries a complete payment order:

| Field               | Meaning                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id`        | The network that must execute the payment                                  |
| `settlement_id`     | The business identity: an `owner` account and a `reference`                |
| `movements`         | Up to 255 movements, each with a source balance, a recipient, and an amount |
| `escrows`           | Up to 16 amounts to lock until their conditions are met                    |
| `expires_at_height` | The last block height at which the payment may execute                     |
| `metadata`          | Extra data that the signature covers                                       |

An order needs at least one movement or escrow. The ledger checks every leg
before it changes any balance, so either all of them apply or none do. Three
rules follow from that:

- Each source must be able to fund its payments from the balance it had
  before the order. Money received in the same order cannot pay for another
  movement.
- Every recipient account must already exist.
- Movements must be sorted by source and recipient, with no duplicates. The
  JavaScript builder sorts them for you.

This JavaScript example builds a payment of 12.5 units for an invoice:

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### Give each payment a business identity

`settlement_id` names the business event, such as an invoice or an order. Its
`owner` must be an account that pays in this order, and it is the payer for a
single payment. Two payers can use the same `reference` without a conflict.

A successful payment uses up its identity permanently. This is what makes a
retry safe:

- If you send the same payment again, the ledger rejects the copy as
  `AlreadySettled` and points to the block of the original.
- If you reuse the identity with a different amount, recipient, or expiry, it
  is rejected as `ConflictingIntent`.

A rejected copy moves no money. For a payment with one movement and no
escrow, signed by the payer, the copy also costs no fee.

Do not build the reference from the amount or the recipient. A changed order
would then get a new identity, and the customer could pay twice.

### Pay from more than one account

The signer can debit only its own balances. Every other payer must agree
first, by granting the signer a `CanExecuteSettlement` permission. The
permission names the exact balance, the settlement identity, and a hash of the
complete order. If any term changes, the hash changes and the permission does
not apply. A payer can revoke it until the order executes.

In JavaScript, `settleAtomicIntentHash` returns the hash to approve.

### Lock money until a condition is met

An escrow leg debits a source and holds the amount in ledger custody. The
beneficiary receives it when the named attestors confirm the conditions. If
they do not confirm before `expires_at_ms`, the ledger refunds the source. The
escrow then behaves like any [conditional escrow](/blockchain/escrow.md).

## Get and verify a receipt

A successful order writes a permanent `SettlementReceipt` with the resolved
movements, the order's hash, and the escrows it opened. A failed order writes
none. Read a receipt with the `FindSettlementReceiptById` query. The owner in
the settlement identity can read it. Anyone else needs `CanReadAccountData`
for that account, or `CanReadAllLedgerData`.

A query answer is one node's report. Before you ship goods or credit a
customer, verify the payment yourself. The SDK payment clients check the block
certificates from your trusted genesis up to the payment, and then the signed
transaction, its result, and its fee. Only a check that passes returns a
`VerifiedPaymentReceipt`.

`NativePaymentSession` handles this flow in Rust, JavaScript for Node.js,
Swift, Kotlin, and Java. It works for one movement of a global balance, signed
by its payer. It keeps an encrypted journal on disk, so a crash does not lose
or repeat a payment:

| Operation | What it does                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit`  | Looks for an earlier success. If there is none, it signs and sends at most one new transaction  |
| `resume`  | Continues with the transaction that was already signed. It never signs a new one               |
| `recover` | Only checks the outcome. It signs and sends nothing                                            |

After a timeout, call `resume` or `recover`, not a new payment. The CLI offers
the same operations:

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

The [CLI reference](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments)
describes the input files and the `workflow-id`, `resume`, `recover`, and
`credit` commands.

### Credit a customer once

A bank or shop that receives payments for many customers can pass a verified
receipt to `PaymentInbox`. It stores one credit per payment identity, even if
the same evidence arrives several times or the service restarts. Treat that
stored record as the credit. Do not also increase a separate balance.

## Refund a payment

The receiver signs a refund. It is a new `SettleAtomic` payment in the
opposite direction, linked to the original by its metadata:

| Kind    | Metadata key                    | Amount                                                  |
| ------- | ------------------------------- | ------------------------------------------------------- |
| Full    | `native_payment_full_return`    | The whole original amount                               |
| Partial | `native_payment_partial_return` | Less than the original, with a part number you assign   |

The ledger tracks how much of the original can still be returned. All linked
refunds together can never exceed it, even when several land in one block.
Each refund gets its own receipt, and the original receipt does not change.

Only a payment of a single global balance that the payer signed directly can
have linked refunds. Batches, escrows, and payments from smart contracts
cannot. A normal transfer back to the payer works, but the ledger does not
link it to the original.

JavaScript, Swift, Kotlin, and Java build full refunds with `fullReturn`. The
Rust SDK builds both kinds, with `NativePaymentFullReturnRequest` and
`NativePaymentPartialReturnRequest`.

## Pay the fees

A network can charge a fee for each transaction. The signer states who pays
and the most that may be charged:

1. Send the unsigned transaction to `POST /v1/fees/quote`. The node returns
   the fee for each charge.
2. Copy the quote into the transaction as signed maximums. The ledger never
   charges more than you signed.
3. Sign and submit. The actual fee appears in the transaction result.

The payer is either the signer or a sponsor. A sponsor funds a vault with a
budget and rules, and enrolled users then pay no fee. See
[Sponsor Fees for a Private Dataspace](/get-started/private-dataspace-fee-sponsor.md).

A network can also charge a separate validation fee on payments in one retail
asset. The [SORA Parliament](/blockchain/governance.md) must enact its policy
first. The policy sets how many payments each enrolled wallet can make for free
in a month, the price of each further payment, and a monthly maintenance charge
that depends on the average balance. Get the exact fee from
`POST /v1/validation-fee/quote`.

## Request a payment with a QR code

A payment request QR code carries the recipient, the network, and any of an
asset, an amount, and a short description. The Rust, JavaScript, Kotlin, and
Swift SDKs read and write the same format. In JavaScript the functions are
`encodePaymentQrV1` and `decodePaymentQrV1`.

A request is not signed. It proves nothing about who made it. The wallet must
check that the network matches its own, show the recipient, asset, amount, and
fees to the user, and treat the description as untrusted text.

## Accept ISO 20022 messages

ISO 20022 is the message format that banks use for payments. A node can run a
bridge that turns two of those messages into native payments:

| Message    | Meaning                                         | Result on the ledger    |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | Customer credit transfer between banks          | One `SettleAtomic`      |
| `pacs.009` | Transfer between financial institutions         | One `SettleAtomic`      |
| Others     | Status, return, cancellation, securities, collateral | Recorded, no money moves |

The bridge is off by default. Turn it on under `[torii.iso_bridge]`. The
operator maps IBANs to accounts and currencies to assets, sets a maximum
amount per currency, and lists the participating institutions with their
signing keys. Built-in profiles check messages against the rules of
`generic-iso20022`, `swift-cbpr-plus`, `fedwire-funds`, `sepa-sct-inst`, or
`securities-csd`.

Three points matter most in practice:

- **Accepted is not paid.** The bridge answers `202 Accepted` when it has
  stored the message. Poll the message until its transaction commits, and
  verify the receipt before you credit anyone.
- **The bridge cannot take money without consent.** It signs with its own
  account. If the debtor is a different account, that account must first grant
  `CanExecuteSettlement` for the exact order.
- **A `pacs.004` return is only a report.** It does not refund the payer. Send
  a linked refund as well.

A profile validates messages. It does not connect the node to Swift, Fedwire,
or SEPA. See the
[ISO 20022 reference](/reference/torii-endpoints.md#iso-20022-bridge) for the
routes and required fields.

## Settle trades

These instructions settle the two sides of a trade together. Each one needs
the exact consent of every account that it debits:

| Trade                               | Instruction                                | CLI                                              |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| Delivery versus payment             | `DvpIsi`                                   | `iroha app settlement dvp`                       |
| Payment versus payment              | `PvpIsi`                                   | `iroha app settlement pvp`                       |
| Currency exchange at an oracle rate | `SettleFxCorridor`                         | `iroha app settlement settle-fx-corridor`        |
| Repurchase agreement                | `RepoIsi`, `ReverseRepoIsi`                | `iroha app repo`                                 |
| Bond coupons and redemption         | `RegisterBond`, `RecordBondCashflow`, and others | None                                       |

A currency exchange goes through a corridor: a governed policy that names the
two assets, the rate feed, the reserve owner, and limits per payment and per
time window. An account needs `CanSetFxCorridorPolicy` to change one.

The specifications for
[repurchase agreements](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md)
and
[bonds](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md)
give their full rules.

## Pay offline

Kagemusha is a wallet protocol for paying from phone to phone with no network.
It works like cash that is loaded from an account.

::: warning
Kagemusha is implemented in the node and in the Kotlin and Swift SDKs, but it
is not qualified for production. The complete flow still has to be qualified
with real proofs on physical phones, and its proof system has not finished
independent review. Do not load real value.
:::

<FlowScene name="offlinePayment">

1. The payer loads value from an account while online.
2. The receiver's phone shows a payment request.
3. The payer's phone returns a payment with a proof. The receiver's phone checks
   it without a network.
4. The receiver goes online later and unloads the value into an account.

</FlowScene>

1. **Enroll.** While online, the phone creates a payment key in its secure
   hardware. The issuer checks the vendor's hardware attestation and signs a
   credential for the wallet. An operator enables this service with
   `torii.kagemusha_enrollment`.
2. **Load.** The ledger moves the amount from the account to a reserve and
   writes a load receipt. The wallet can then spend that amount offline.
3. **Pay.** The receiver's phone makes a request for this payer and amount.
   The payer approves it, and the payer's phone returns a payment with a
   zero-knowledge proof that the value came from genuine loads and was not
   spent before. The receiver's phone checks the proof itself and answers with
   a credit receipt. No server takes part.
4. **Unload.** Any holder can go online and turn the value back into an
   account balance. The reserve pays each unload once.

Received value can be spent again offline after the phone finishes a local
proof step. There is no limit on the number of hops.

Understand these limits:

- **A payment is final when the payer's phone commits it.** There is no
  cancel, timeout, or refund. If the connection drops, the payer can only
  resend the same payment to the same receiver.
- **Security depends on the phone.** Protection against double spending
  assumes a vendor operating system that is not rooted or jailbroken, with
  working secure hardware. Attestation is checked at enrollment. It does not
  protect a phone that is taken over later.
- **Each asset needs a reserve account first.** That account registers itself
  as the reserve and needs `CanManageKagemushaWallet` for the asset.
  Registration is permanent.

Loads and unloads are ordinary ledger records: the account, the asset, and the
amount are public. A payment between phones is not sent to the ledger, but it is
not anonymous. The phones exchange wallet IDs and a hash of each account ID, so
each side can recognize an account that it already knows.

### Move data between phones

Phones can exchange these messages by QR code, NFC, or a nearby connection.
Petal Stream is one more way: an animated code of cherry petals that one
screen plays and another phone's camera reads. The camera can start at any
frame and skip frames, because the stream keeps sending repair data. No reply
from the receiver is needed.

Petal Stream carries any small payload, up to 65,536 bytes with the default
receiver settings. It checks for transmission errors only. It does not encrypt
or sign, so anyone who films the screen can read the payload.

The Rust, Kotlin, Swift, JavaScript, Python, and C# libraries implement it. Try
it with the CLI:

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## Related pages

- [Native Asset Escrow](/blockchain/escrow.md)
- [Atomic private settlement](/get-started/atomic-private-settlement.md)
- [Interoperability](/blockchain/interoperability.md)
- [Fraud monitoring](/guide/security/fraud-monitoring.md)
- [Native settlement specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [Payment QR specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Petal Stream specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
