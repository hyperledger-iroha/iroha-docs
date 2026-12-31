# Transactions

A **transaction** is a signed request to execute work on the blockchain. The
executable payload takes one of these forms:

| `Executable` variant | Contents                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions`       | An ordered sequence of [instructions](./instructions.md)                                                             |
| `ContractCall`       | A call to one entrypoint of a deployed contract                                                                      |
| `Batch`              | An ordered mix of instructions and contract calls                                                                    |
| `Ivm`                | IVM bytecode that runs once and is not deployed                                                                      |
| `IvmProved`          | IVM bytecode with a proof of its execution. The network does not accept it: the queue rejects every such transaction |

See [Smart Contracts](./smart-contracts.md) for the current contract execution
model.

A transaction is atomic. All of its instructions and contract calls take effect
together, in order, or none of them do.

Transactions perform state-changing or executable work. Read-only inspection
uses signed queries or public read endpoints and does not create a transaction.

A transaction admitted into a committed block is stored with its execution
result, including an execution rejection. Requests rejected before block
admission, such as an invalid envelope or a transaction refused by the queue,
are not stored in a block.

## What a Transaction Contains

The sender signs all of these fields, so nobody can change them on the way:

| Field              | Meaning                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain`           | The `NetworkId`, derived from the genesis block. A transaction signed for one network is invalid on every other, even if both use the same chain ID |
| `authority`        | The account that sends the transaction and whose permissions apply                                                                                  |
| `creation_time_ms` | When the client created the transaction                                                                                                             |
| `time_to_live_ms`  | How long the transaction may wait. After that it expires. Required, and at most one day by default                                                  |
| `nonce`            | An optional number that makes two otherwise equal transactions different                                                                            |
| `instructions`     | The executable payload                                                                                                                              |
| `fee_payment`      | Who pays the fees, and the most they agree to pay                                                                                                   |
| `metadata`         | Optional [metadata](./metadata.md)                                                                                                                  |
| `attachments`      | Optional proofs that the instructions use                                                                                                           |

`fee_payment` names either the authority or a sponsor program on the ledger. It
can set a maximum charge for each kind of fee, and it carries the gas limit,
which is required when the transaction runs a contract or IVM bytecode. The
signature covers this limit, so a transaction can never cost more than its
sender agreed to. The metadata keys `fee_sponsor`, `gas_limit`, and
`gas_asset_id` are rejected.

An account controlled by one key signs once. An account with a multisig policy
carries the signatures of enough members to satisfy the policy.

The network limits the size of every transaction. The defaults are on-chain
parameters that governance can change:

| Parameter             | Default |
| --------------------- | ------- |
| `max_signatures`      | 16      |
| `max_instructions`    | 100,000 |
| `ivm_bytecode_size`   | 4 MiB   |
| `max_tx_bytes`        | 10 MiB  |
| `max_metadata_depth`  | 8       |
| `max_time_to_live_ms` | 1 day   |

## What Happens to a Transaction

<FlowScene name="transactionStatus">

1. A peer accepts the transaction and queues it.
2. A validator takes it from the queue and puts it in a block.
3. If every instruction succeeds, the transaction is approved.
4. If one instruction fails, the transaction is rejected and changes nothing,
   except for any fee.
5. If it waits longer than its time to live, it expires and is never executed.

</FlowScene>

| Status     | Meaning                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued`   | A peer accepted the transaction and it waits for a block                                       |
| `Expired`  | It waited longer than its time to live and will not be executed                                |
| `Approved` | It ran successfully in a block                                                                 |
| `Rejected` | It ran in a block and failed. It changed nothing, except for any fee, and the reason is stored |

A transaction is final when its block is committed, and queries see its effects
when the block is applied. The Rust client's `submit_transaction_and_wait` and
`iroha tx status --wait` both wait for that point. An accepted HTTP request only
means that one peer queued the transaction.

For privacy-preserving asset movement, see
[Anonymous Transactions](./anonymous-transactions.md). Anonymous
transactions use shielded asset notes, commitments, nullifiers, and
zero-knowledge proofs instead of public account-to-account balance changes.

For proof evidence over selected transparent execution effects, see
[FastPQ](./fastpq.md). FastPQ consumes execution witnesses after normal
transaction execution and builds deterministic proof batches for supported
state transitions.

### Merkle tree (hash tree)

A tree of hashes. It proves that one item belongs to a large set without sending
the whole set. A block header contains the Merkle root of its transactions, so a
client can check that a transaction is in the block. See
[Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) for more details.

With three leaves, the last hash moves up unchanged. The verifier needs one sibling hash and must authenticate both the root and the leaf count. Caching intermediate hashes saves work on later proofs. Check the execution result separately.

In memory, `MerkleTree` marks missing nodes with `None`. Even an empty slot takes up memory. The tree never substitutes a zero hash for a missing node. If both children are absent, it skips the parent hash calculation.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Try It on Taira

Use the explorer routes to inspect recent public Taira blocks and transaction
statuses without a signing account:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

The explorer writes a hash as `hash:<HEX>#<CHECKSUM>`. The detail route takes only
the hex part, which is also what the CLI and the SDKs print:

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

This is still read-only. Submitting a transaction requires a signed Norito
envelope for the Taira network, a fee payment, and a faucet-funded Taira
account.

1. [Create a Taira Client Config](/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [Derive the Taira account ID without printing a secret](/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [Claim testnet XOR](/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

Then submit a small transaction. `--fee-payer authority` says that the signing
account pays the fee. The CLI asks the node for a quote, signs the transaction,
and waits until it is applied:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

See
[Submit and Verify Transactions](/cookbook/submit-and-verify-transactions.md)
for the complete recipe.

## Offline Transactions

Iroha has two offline transaction workflows:

- **Offline signing** creates a normal signed transaction while the signing
  device is disconnected. The transaction is not processed until an online
  client submits the signed envelope to Torii, so it still needs the
  correct network ID, authority, permissions, fees, and transaction lifetime.
- **Kagemusha offline cash** loads money into a wallet while it is online, lets
  two wallets pay each other while both are offline, and returns the money to
  the ledger later. The ledger cannot see an offline payment until a wallet
  comes back online. This workflow is implemented but not yet qualified for real
  money. See [Pay offline](/blockchain/payments.md#pay-offline).

## Create a Transaction

Here is an example of creating a new transaction with the `Grant`
instruction. In this transaction, Mouse is granting Alice the specified
role (`role_id`). Check
[the full example](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` comes from the client configuration. In an application, use the
client from the [Rust tutorial](/guide/tutorials/rust.md), which also quotes the
fee and submits the transaction.
