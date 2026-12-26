# Filters

Filters narrow event streams and trigger conditions. A subscriber uses one to
receive only the events it needs. A trigger uses one to say what starts it. The
top-level event filter is `EventFilterBox`, which can match these event
families:

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

Use the narrowest filter that matches the workflow. Broad filters such as
`DataEventFilter::Any` are useful for diagnostics, but they make every event
pay the cost of trigger or subscriber matching.

## Data Event Filters

`DataEventFilter` matches ledger data events. It has these variants:

| Variant | Event family |
| --- | --- |
| `Any` | Any data event |
| `Peer` | Peer lifecycle events |
| `Domain` | Domain lifecycle and metadata events |
| `Account` | Account lifecycle, metadata, alias, and identity events |
| `Asset` | Asset balance and metadata events |
| `AssetDefinition` | Asset definition lifecycle, policy, and metadata events |
| `Nft` | NFT lifecycle and metadata events |
| `Rwa` | Real-world-asset lifecycle events |
| `Trigger` | Trigger lifecycle and metadata events |
| `Role` | Role lifecycle events |
| `Configuration` | On-chain configuration events |
| `Executor` | Runtime executor events |
| `Proof` | Proof verification lifecycle events |
| `VerifyingKey` | Verifying-key registry events |
| `RuntimeUpgrade` | Runtime upgrade events |
| `Soradns` | Resolver directory governance events |
| `Sorafs` | SoraFS gateway compliance events |
| `Musubi` | Contract package registry events |
| `SpaceDirectory` | Space Directory manifest lifecycle events |
| `Escrow` | Transparent native asset escrow lifecycle events |
| `Oracle` | Oracle feed events |
| `Social` | Viral incentive events |
| `Bridge` | Bridge events |
| `Governance` | Governance events |
| `GameSession` | Game session events, for one session or all |
| `Sccp` | Cross-chain message events |
| `KagemushaLoadCommitted` | Offline-cash loads that were committed, for one receipt or all |
| `Bond` | Bond lifecycle events, for one bond or all |

Smart-contract lifecycle events have no filter of their own. Only `Any` matches
them.

Most concrete filters also allow an optional ID matcher and an event-set mask.
For example, an asset filter can match one asset or one class of asset events,
while a trigger filter can match a trigger ID and a trigger event set.

This filter matches every payment of one asset that credits one account:

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## Pipeline Filters

Pipeline filters match processing events: transaction, block, and witness
events. Use them for operational subscriptions, block-processing dashboards, and
triggers that react to pipeline state rather than ledger data objects.

| Filter        | Optional conditions                                    |
| ------------- | ------------------------------------------------------ |
| `Transaction` | Hash, block height, lane ID, data space ID, and status |
| `Block`       | Height and status                                      |
| `Witness`     | Block hash, height, and view                           |

This filter follows one transaction:

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## Trigger Filters

Triggers store their condition as an `EventFilterBox`. A trigger action also
stores:

- an executable
- a repetition policy
- an authority account
- an optional time-trigger retry policy
- metadata

Every validator must see the same trigger conditions, so a trigger can only use
events that are the same on every peer. A pipeline filter in a trigger must
select the transaction status `Approved` or `Rejected`, or the block status
`Approved`. A trigger cannot use a `TriggerCompleted` filter. Subscriptions have
no such limits.

The trigger authority must have the permissions required by the executable.
Prefer dedicated technical accounts for long-lived triggers.

## Query Filters

Query filters are separate from event filters. Iterable queries can expose
predicate and selector support. Use query-specific typed filters from the SDK
so the filter input matches the query output type.

See also:

- [Events](/blockchain/events.md)
- [Native Asset Escrow](/blockchain/escrow.md#queries-and-events)
- [Triggers](/blockchain/triggers.md)
- [Queries](/blockchain/queries.md)
- [Query reference](/reference/queries.md)
