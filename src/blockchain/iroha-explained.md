# Iroha Explained

Iroha 3 is the first-release Hyperledger Iroha platform. The same core supports self-hosted networks and the SORA Nexus execution model for data spaces and multi-lane routing.

Iroha keeps a shared ledger of accounts, assets, and other objects. Clients change it with signed transactions, and a group of validators agrees on every change. This page names the main parts, follows a transaction through them, and shows how the ledger is divided into data spaces.

## Core Building Blocks

- **`iroha3d`** runs peers
- **Torii** is the client and operator gateway
- **Sumeragi** handles consensus
- **Norito** is the [canonical binary format](/reference/norito.md)
- **IVM** runs portable smart contracts and bytecode
- **Kotodama** compiles high-level `.ko` contracts to IVM `.to` bytecode
- **Kagami** prepares keys, genesis, profiles, and localnets
- **SORA Nexus service planes** add Soracloud, Inrou, SoraNet, SoraFS, and SoraDNS for app hosting, privacy transport, storage, and naming

## Execution Model

Every change to world state happens through transactions. Transactions carry instructions, contract calls, or IVM bytecode, and Torii is the main way clients submit them or observe their effects.

<FlowScene name="transaction">

1. A client signs a transaction and sends it to Torii on any peer.
2. The peer checks it, puts it in its queue, and shares it with other peers.
3. The current Sumeragi leader puts it in a block and sends the block to the other validators. Each one executes the block and votes for the result it computed.
4. When a quorum agrees, the block is final. Every peer stores it in Kura and updates its world state.
5. The client learns the outcome from the transaction status or from an event.

</FlowScene>

A transaction applies completely or not at all. If one instruction fails, the transaction is rejected and none of its instructions take effect.

- Data spaces separate names, balances, and policy inside one ledger model
- Lanes certify transactions in parallel before the global chain executes them
- Routing decides which lane and data space handle a transaction

## Multi-Data Space Architecture {#multi-dataspace-architecture}

A data space is a SORA Nexus environment with its own names, balances, permissions, and policy. Most data spaces live inside the global chain: they share one `World`, and every global validator executes their transactions. A data space can also have local finality, with its own signed genesis, validators, and world state. It is still attached to SORA Nexus: its genesis names the global chain as its parent. [Lanes and Data Spaces](/blockchain/lanes-and-dataspaces.md) compares the two.

At runtime, a data space is represented by a numeric `DataSpaceId` and catalog metadata. `DataSpaceId::UNIVERSAL` is reserved as `0`; the default catalog contains the `universal` data space. Each configured data space has:

- a unique numeric ID
- a unique alias such as `universal` or an explicitly registered institutional name
- an optional description for operator surfaces
- a non-zero `fault_tolerance` value used to size data space and relay committees

`DataSpaceCatalog` defines data spaces, while `LaneCatalog` defines lanes. Every lane references exactly one data space through `dataspace_id`; a data space can contain several lanes. `DataSpaceId` and `LaneId` are distinct identities, and a lane alias does not create another data space.

The node configuration also has a catalog of lanes. A lane entry carries a `LaneId`, the `DataSpaceId` it serves, an alias, visibility (`public` or `restricted`), storage profile (`full_replica`, `commitment_only`, or `split_replica`), proof scheme, and optional governance, settlement, and scheduler metadata. A catalog entry sets the policy for a class of work. It does not start a separate certifying lane: that needs the on-chain parameter `sumeragi_lane_policy`.

The routing path is:

1. Configuration builds a validated `DataSpaceCatalog`, `LaneCatalog`, and `LaneRoutingPolicy`.
2. The transaction queue asks the active lane router for a `RoutingDecision` containing a lane ID and data space ID.
3. For global execution, complete control-plane batches and cross-data space coordinators use lane `0`. Concrete non-universal instruction or contract-address targets select an admitted fixed lane with the matching data space and committee before account or instruction-label rules. Other work follows committed explicit rules and default sharding; concrete universal targets remain on universal lanes.
4. The resolved route is checked against both catalogs. Unknown lanes, unknown data spaces, and lane/data space mismatches are deterministic routing errors. A transaction that touches two different data spaces is rejected before it enters the queue. Use an [atomic cross-data space protocol](/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces) for that.
5. Telemetry keeps the assignment visible as lane and data space activity and backlog.

This is why object identifiers matter. Domains include the data space alias in their ID, for example `payments.universal`, so domain-scoped writes can be routed. Accounts remain canonical and domainless, so the same account can be bound into different application scopes without changing its `AccountId`. An asset definition can have an owning domain or a home data space, which lets asset operations inherit the correct data space route.

By default, the node uses one lane in `universal`. The bundled SORA profile, which `iroha3d --sora` selects, defines three lanes in that same data space (`DataSpaceId::UNIVERSAL == 0`):

| Lane | ID | Lane visibility | Workload |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Ordinary ledger traffic and default routing. |
| `governance` | 1 | `public` | Governance instructions. |
| `zk` | 2 | `public` | Zero-knowledge attachments and contract deployment. |

`DataSpaceId::UNIVERSAL == 0` is the reserved baseline. The `governance` and `zk` names above identify lanes, not separate data spaces. Different institutional boundaries require explicit data space entries; a data space that executes its own transactions also needs its own signed root, attached to SORA Nexus.

All lanes of a data space have the same visibility, and `universal` is always public. Transactions for a `restricted` data space are shared only with the peers allowed to receive them. Visibility alone does not make data confidential.

These relationships are fixed by the pinned [profile constructors](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs), [lane implementation](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs), and [independent-root contract](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md).

Sumeragi always uses data availability. It is part of the Iroha 3 consensus protocol and cannot be disabled by a deployment profile.

Runtime behavior is sourced from configuration files and on-chain parameters. Environment variables are not production feature gates.

## Read Next

- [Consensus](/blockchain/consensus.md)
- [Lanes and Data Spaces](/blockchain/lanes-and-dataspaces.md)
- [SORA Nexus services](/blockchain/sora-nexus-services.md)
- [Launch Iroha 3](/get-started/launch-iroha.md)
- [World, WSV, and Kura storage](/blockchain/world.md)
- [Genesis reference](/reference/genesis.md)
- [Torii endpoints](/reference/torii-endpoints.md)
