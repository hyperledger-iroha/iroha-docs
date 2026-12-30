# Events

Events are emitted when certain things happen within the blockchain, e.g. a new account is created or a block is committed. Applications subscribe to them to learn about changes without polling, and [triggers](./triggers.md) use them to start work on-chain. There are different types of events:

- pipeline events
- data events
- time events
- trigger execution events

## Pipeline Events

Pipeline events report how a transaction or a block moves through the network. A peer sends an event each time the status changes:

| Entity      | Status      | Meaning                                                      |
| ----------- | ----------- | ------------------------------------------------------------ |
| Transaction | `Queued`    | The peer accepted the transaction and it waits for a block   |
| Transaction | `Expired`   | The transaction waited too long and will not run             |
| Transaction | `Approved`  | The transaction ran successfully in a block                  |
| Transaction | `Rejected`  | The transaction ran and failed; the event carries the reason |
| Block       | `Created`   | This peer, as the leader, built the block                    |
| Block       | `Approved`  | The peer checked the block and found it valid                |
| Block       | `Rejected`  | The peer found the block invalid; the event has the reason   |
| Block       | `Committed` | A quorum agreed on the block; it is final                    |
| Block       | `Applied`   | The peer updated its world state; queries see the result     |

A transaction event also carries the transaction hash, the block height once there is one, and the lane and data space IDs. To know that a payment is final and visible to queries, wait for the `Applied` event of its block.

Two more kinds exist for tools: `Warning` reports a problem that a block's execution noticed, and `Witness` carries the execution witness of a block.

### Try It on Taira

Check that the public pipeline event stream is mounted:

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

For a snapshot you can inspect without keeping a stream open, read recent explorer transactions:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Open the SSE route in a terminal when you need live events:

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

If no transactions are submitted while the stream is open, the command can stay quiet even though the route is healthy.

### Ways to Subscribe

| Interface                                   | Use it for                                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse`                        | Server-sent events for browsers and scripts. The `filter` parameter narrows them |
| `/v1/events/ws`                             | A WebSocket stream of typed events with any [event filter](./filters.md)         |
| `/v1/blocks/stream`                         | A WebSocket stream of complete blocks from a height that you choose              |
| `GET /v1/contracts/events/sse`              | Events that smart contracts emit                                                 |
| `GET /v1/accounts/{account_id}/history/sse` | Changes that concern one account                                                 |
| `iroha ledger events <kind>`                | The CLI, for example `transaction`, `block`, or `state`                          |

The SSE `filter` is a JSON expression over fields such as `tx_status`, `tx_hash`, `tx_lane_id`, `block_status`, and `block_height`. This example shows only approved transactions:

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

An event stream has no history. After a connection drops, read the current state with a query before you continue. The block stream can start from an earlier height, so use it when you must not miss anything. The [event streaming recipe](/cookbook/stream-events.md) shows both steps.

## Data Events

Data events are emitted when there is a change related to ledger data such as peers, domains, accounts, assets, asset definitions, NFTs, RWAs, triggers, roles, on-chain configuration, executor state, proofs, escrows, bridges, or SORA Nexus-specific objects. These types of events are used in [data event filters](./filters.md#data-event-filters).

A rejected transaction applies none of its instructions, so it emits none of their data events. A data event can start a [data trigger](./triggers.md), whose own changes emit more data events in the same block.

## Time Events

Each block produces one time event. It covers the interval from the previous block's time to this block's time, and it starts the [time triggers](./triggers.md#time-triggers) that are due in that interval.

A time trigger runs either in every block (`PreCommit`) or on a schedule with a start time and an optional period. The times come from the blocks, not from a peer's clock.

::: info Schedules on an idle network

Iroha does not create empty blocks, so a scheduled trigger waits for the next block. If the trigger must run on time on an idle network, register it with the metadata key `native_progress_attempts`, a number from 1 to 1,024. The network then creates a block for it when it is due, up to that many times.

:::

## Trigger Execution Events

Trigger execution events are emitted when the [`ExecuteTrigger`](./instructions.md#executetrigger) instruction is executed. They carry the trigger ID, the calling account, and the arguments. Trigger completion events are emitted after a trigger action finishes. They carry the outcome: success, or a failure message.
