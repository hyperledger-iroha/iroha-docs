# Build an application

Run six small applications with Node.js 24. Each starts with local example data and checks its result. Then follow the linked recipes to replace the example data with ledger operations. Start each write exercise on a fresh local network.

[Start a local network](/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">Download the examples</a>

## Loyalty points

Run the first example in the download directory. Issue 100 points, award 25 to a customer and redeem 10. The issuer keeps 75 and the customer holds 15. The remaining supply is 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[Register and mint a points asset](/cookbook/fungible-assets.md)

Use a separate customer account. After the award, let the customer authorize the redemption. Compare both balances and total supply after the burn. Check who can issue points with a second account that lacks mint permission.

[Grant scoped permissions](/cookbook/permissions-and-roles.md)

## Digital tickets

Issue one numbered ticket and transfer it to the guest. At the door, check the current owner and record admission once. The second scan must fail.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[Register and transfer a ticket](/cookbook/nfts.md)

Keep the admission decision in a single atomic operation. Serialize scans at one gate or enforce the rule in a contract for multiple gates. Wait for the recorded admission before opening the gate.

[Build and test a contract](/cookbook/smart-contracts.md)

## Marketplace

Reserve 12 tokens for an order. Release them to the seller after delivery or return them to the buyer on cancellation. Try both branches and verify that the escrow cannot pay twice.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[Open and inspect an escrow](/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

Store the order reference with the escrow identifier. After release, verify the final state and seller balance. A refund after settlement is a separate payment linked to the original receipt.

[Issue a refund](/blockchain/payments.md)

## Treasury approvals

Create three signers with weights of 1, 1 and 2. Require a total of 3. The first two cannot authorize a payment alone. Repeating a signature adds no weight.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[Register a policy and approve a proposal](/cookbook/multisig.md)

Fund the treasury, replace the example metadata instruction with a transfer and review the exact instruction hash before approval. Check the recipient balance once the threshold is reached.

## Wallet checkout

Pair the wallet with a checkout session. Show the amount and destination. Declining must leave the order unpaid. On approval, store the transaction hash with the order.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[Connect a browser and wallet](/cookbook/wallet-connect.md)

Try declining first. Then submit one approved payment and compare its receipt with the requested amount and destination before fulfilling the order.

## Payment monitor

Watch two payments. Disconnect after the first, replay a duplicate and recover the second from stored records. Count each successful payment once.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[Subscribe to live events](/cookbook/stream-events.md)

Open the stream before submission. Persist the last processed block and transaction hash. After reconnecting, reconcile every missing block and ignore duplicate hashes. Confirm the result before crediting an order.

[Check the stored transaction](/cookbook/submit-and-verify-transactions.md)
