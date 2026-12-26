# Explore Taira

Inspect the public test network from your browser. Start with the offline example or request a snapshot from Taira. You need no wallet, tokens or installation.

## Read a block

The height counts blocks. The queue counts transactions waiting to enter a block. An idle network can stay at the same height.

`peers` — The number of other nodes connected to this node.

<TairaExplorer />

## Read a receipt

Match the hash on the receipt with the hash from your wallet. The block number tells you where the transaction was recorded. A block can contain rejected transactions, so check the individual result too.

- `authority` — The account that authorized the transaction.
- `status` — The result recorded in the block. Compare the two transactions in the example block. Only one succeeded.

The lookup sends only a public transaction hash to Taira. Never enter a private key. If a receipt is missing, verify the network and check the same hash again later.

## Try it yourself

[Practice a wallet payment](/get-started/using-iroha.md)

[Read public data with code](/cookbook/query-ledger-state.md)

[Create and fund a test account](/cookbook/connect-to-taira.md)
