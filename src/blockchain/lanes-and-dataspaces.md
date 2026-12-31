# Lanes and Data Spaces

Iroha divides work in two different ways. A **data space** answers "whose environment is this?" It has its own names, balances, permissions, and policy. A **lane** answers "which validators certify this transaction first?" It is a parallel path into the chain.

Use this page to decide which one you need, to understand how a transaction travels through a lane, and to see how payments between data spaces stay atomic.

| Question              | Data space                                                                | Lane                                                             |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| What is it?           | An environment for data, authority, and policy                            | A path that certifies batches of transactions                    |
| How is it identified? | `DataSpaceId`, a number, plus an alias such as `universal`                | `LaneId`, a number                                               |
| How are they related? | A data space can have several lanes                                       | A lane belongs to exactly one data space                         |
| Does it hold state?   | Balances and domains belong to it. It can also have its own world state   | No. A lane never changes the world state                         |
| What does it scale?   | Execution, when it has local finality                                     | Accepting, spreading, and certifying transactions; not execution |

## Data spaces

Every data space is attached to SORA Nexus. ID `0` is reserved for `universal`, the data space of the global chain itself. Other data spaces have a unique ID and alias. The alias is part of domain names: the domain `payments.universal` is in `universal`. An account ID is not tied to a data space, so one account can work in several of them.

A data space takes one of two forms. Both are attached to SORA Nexus:

- **Inside the global chain.** Its domains, balances, and rules are kept apart, but it shares the global world state and block history. All global validators execute its transactions.
- **With local finality.** It has its own signed genesis, committee, world state, and block store, and it finalizes its own blocks. Its genesis names the global chain as its parent. Its transactions cost the global chain nothing. See [Data spaces with local finality](#data-spaces-with-their-own-chain).

All lanes of a data space are either `public` or `restricted`, never a mix. The `universal` data space is always public. A restricted data space limits which peers receive its transactions while they wait. That alone does not encrypt anything: use [confidential assets](/blockchain/anonymous-transactions.md) when amounts must stay hidden.

## How a lane works

Lane `0` is part of the global chain: the global leader takes its transactions directly from the queue. Every other lane is a separate instance of the [Sumeragi](/blockchain/consensus.md) protocol with its own committee, leader, heights, and certificates.

<FlowScene name="lanes">

1. Each transaction is routed to a lane. Lane `0` belongs to the global chain.
2. Every other lane certifies batches of transactions without executing them.
3. The global leader names the next certified lane blocks in its own block.
4. Every global validator executes them in the same order, and the result is final.

</FlowScene>

A transaction on lane 3 goes through these steps:

1. The node routes the transaction to lane 3 and shares it with that lane.
2. The leader of lane 3 puts it in a batch. The batch also names a recent committed block of the global chain, called the **anchor**.
3. The lane's committee checks the network ID, the signature, that the transaction is not a duplicate, and the anchor. It does not execute the transaction or read balances. A quorum certifies the lane block.
4. The leader of the global chain names the next certified lane blocks in its own block. This is a **merge**.
5. Every global validator loads those lane blocks from its local store and executes their transactions in the same order as everyone else.
6. The global Commit certificate makes the result final.

A lane certificate therefore proves that a transaction was accepted into a lane. It does not prove that the transaction was executed. Wait for the global chain before you treat a payment as final.

### Anchors and freshness

The anchor limits how long a lane block stays usable. Each lane has a freshness bound `A`, 16 global blocks by default. A lane block anchored at height `a` is stale in a global block at height `h` when `a + A < h`.

A stale lane block is still merged, so the lane moves on, but its transactions are not executed and cost nothing. They stay in the queue and are proposed again.

### How the global chain merges lanes

A global block can take the next certified blocks of each lane, without gaps, up to `max_merge_blocks` for each lane. The transactions run in one fixed order:

1. The global block's own transactions.
2. Merged lane blocks, from the lowest lane number to the highest.
3. Within a lane, from the lowest lane height to the highest.
4. Within a lane block, in batch order.

This single order makes a cross-lane protocol unnecessary. Two transactions on different lanes can touch the same account, and the global block decides which one runs first.

A merged transaction is dropped, with no effect and no fee, if it was sent through the wrong lane, if it is a duplicate, or if it has expired or is not admissible for another reason. The global leader rotates which lane it serves first, so one busy lane cannot starve the others.

### Which lane a transaction takes

The chain decides the route from committed state. The rules are checked in this order:

1. Chain-wide control work goes to lane `0`: batches that only set parameters, manage aliases, or carry cross-chain messages, and private governance ballots.
2. A transaction that targets a data space other than `universal` goes to that data space's first active fixed lane. If there is none, it is rejected.
3. The explicit `routes` of the lane policy, in order. A route matches an account, an instruction type, or both.
4. Everything else is spread over lane `0` and the active elastic lanes by account. One account's transactions stay on one lane, so they keep their order while the set of lanes does not change.

If a transaction waits too long on a lane that makes no progress, the global chain can execute it directly.

### When lanes open and close

A **fixed** lane is listed in the policy with its committee. An **elastic** lane opens and closes by itself with load. The network creates its committee from the global validators.

Each time a lane is created it gets a new **incarnation**: a new instance ID with its own committee and settings. An incarnation is never reused, so a certificate of an old lane is worthless for a new lane with the same number.

| Event        | What happens                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Lane created | It becomes active two global blocks later                                                                          |
| Load rises   | At `scale_out_permille` or more, one elastic lane opens                                                            |
| Load falls   | Below `scale_in_permille`, the highest elastic lane closes                                                         |
| Lane closes  | It accepts no new anchors. After the freshness bound passes, it is retired                                         |
| Lane stalls  | If work is waiting and nothing merges for `stall_window` global blocks, the lane closes. A fixed lane is recreated |

At most one automatic change happens in a global block, and `cooldown` blocks must pass between two changes. Every validator computes the same decision from the committed load, so no operator action is involved.

### What lanes scale

More lanes let the network accept and certify more transactions at the same time. They do not raise the number of transactions that the global chain can execute, because every global validator runs all of them, one after another.

The ceiling is set by three values: the input slots of a block, the block's gas limit, and one block per block cadence. Elastic scaling respects it and never opens a lane whose target load would exceed what the global chain can execute. To execute more, give a workload a data space with local finality.

## Configure lanes

Lanes exist only when the on-chain parameter `sumeragi_lane_policy` defines them. Without it, the chain has lane `0` alone. Put the policy in genesis with `kagami genesis generate --lane-policy <PATH>`, or change it later with `SetParameter`, which needs the `CanSetParameters` permission.

| Field              | Meaning                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `da_layout`        | Payload rows and parity rows of new lanes                                                                    |
| `anchor_freshness` | Freshness bound `A` for new lanes                                                                            |
| `max_merge_blocks` | Lane blocks that one global block merges from each lane                                                      |
| `stall_window`     | Global blocks without progress before a waiting lane is closed                                               |
| `lane_params`      | Consensus parameters of new lanes                                                                            |
| `fixed`            | Fixed lanes: number, data space, and committee with proofs of possession                                     |
| `routes`           | Routing rules by account or instruction type                                                                 |
| `autoscale`        | Range, committee size, target load, thresholds, and cooldown of elastic lanes. Absent means no elastic lanes |

A lane committee follows the same size rule as the global one: `3f + 1` members, from 4 to 31, with BLS-normal keys. A lane keeps the settings it was created with. Policy changes apply to lanes created afterwards.

::: warning Two settings with similar names

The node configuration has its own `nexus.lane_catalog`, `nexus.dataspace_catalog`, and `nexus.routing_policy`. These describe data spaces and logical lanes for governance manifests, privacy, compliance, fees, and transaction gossip. Adding an entry there does not start a certifying lane. Only `sumeragi_lane_policy` does.

:::

## Data spaces with local finality {#data-spaces-with-their-own-chain}

A data space can finalize its own blocks. Its validators execute only its own transactions and reach finality without waiting for the global chain. This is how SORA Nexus scales execution: two data spaces do their work at the same time.

Local finality does not make the data space a separate network. Its signed genesis names the global chain of SORA Nexus as its parent, and it is registered on that chain. The parent cannot be changed later, so a network that you started on its own cannot become a data space.

The global chain stores a small record for each registered data space. The record lets it check that a certificate really comes from that data space, and it is updated each time the data space changes its committee.

::: warning Maturity

Data spaces with local finality and the atomic transactions below are implemented and tested in the source, but they are not yet qualified for production. Do not use them for real value.

:::

## Atomic transactions across data spaces

An atomic cross-data space transaction, or **AMX**, changes several data spaces with local finality so that either all of them apply their part or none does. For example, Alice pays yen in one bank's data space while Bob pays dollars in another.

The global chain acts as the coordinator. It never holds the money.

<FlowScene name="amx">

1. The global chain commits Begin, which names each participant's part.
2. Each participant moves its amount into escrow and records `Yes`, or records `No`.
3. The certified answers go back to the global chain.
4. The global chain records Commit if every answer is `Yes`, or Abort if not.
5. Each participant pays out the escrow, or returns it.

</FlowScene>

1. **Begin.** The global chain commits `BeginAmxV1`. It lists the participants, the part each one must do, called a leg, and a deadline as a global height.
2. **Prepare.** Each participant checks a proof of Begin and runs `PrepareAmxV1`. It moves the amount into escrow and records `Yes`, or records `No`.
3. **Relay.** Each participant's certified answer goes to the global chain with `RelayAmxPreparedV1`.
4. **Decide.** The global chain records Commit if every participant answered `Yes` by the deadline. Otherwise it records Abort.
5. **Settle.** Each participant checks a proof of the decision and runs `SettleAmxV1`. Commit pays the escrow to the receiver. Abort returns it.

Once a participant has answered `Yes`, only the recorded decision can release the escrow. A participant that is offline for a while settles when it comes back, and a timeout on its side cannot undo a payment that the others completed.

The owner of a debited account must first grant `CanPrepareAmx`, which approves the exact transaction. Permission to transfer the asset is not enough.

| Limit                               | Value                           |
| ----------------------------------- | ------------------------------- |
| Participants                        | 2 to 16                         |
| Size of one leg                     | 64 KiB                          |
| Deadline                            | Up to 7,200 global blocks ahead |
| Transactions waiting for a decision | 4,096                           |
| Data spaces with local finality     | 256                             |

An ordinary transaction cannot do this. A node rejects a transaction whose instructions belong to more than one data space. For private settlement between data spaces that share the global chain, see [Run Atomic Private Cross-Data Space Settlement](/get-started/atomic-private-settlement.md).

## Monitor lanes

Compare each lane's committed height with the height that the global chain has merged. A growing gap means that the global chain is not keeping up, or that the lane's blocks are going stale.

- `iroha ops sumeragi lanes` prints the on-chain record of each lane and the state of its instance. The HTTP route is `GET /v1/sumeragi/lanes`.
- `sumeragi_committed_height{lane="3"}` is the height that lane 3 has certified.
- `sumeragi_global_work_merged_frames_total` counts merged lane blocks by lane.
- `sumeragi_global_work_inputs_total` counts executed transactions by lane. Lane `0` is the global chain's own work.
- `sumeragi_global_work_block_inputs` compared with `sumeragi_global_work_input_slots` shows how full the global blocks are. When they stay full, more lanes will not help.

## Read next

- [Consensus](/blockchain/consensus.md)
- [Iroha Explained](/blockchain/iroha-explained.md)
- [World, WSV, and Kura storage](/blockchain/world.md)
- [Genesis reference](/reference/genesis.md)
