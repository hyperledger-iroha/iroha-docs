# Iroha Explained

Iroha 3 is the first-release Hyperledger Iroha platform. The same core
supports self-hosted networks and the SORA Nexus execution model for data
spaces and multi-lane routing.

Iroha keeps a shared ledger of accounts, assets, and other objects. Clients
change it with signed transactions, and a group of validators agrees on every
change. This page names the main parts, follows a transaction through them, and
shows how the ledger is divided into data spaces.

## Core Building Blocks

- **`iroha3d`** runs peers
- **Torii** is the client and operator gateway
- **Sumeragi** handles consensus
- **Norito** is the [canonical binary format](/reference/norito.md)
- **IVM** runs portable smart contracts and bytecode
- **Kotodama** compiles high-level `.ko` contracts to IVM `.to` bytecode
- **Kagami** prepares keys, genesis, profiles, and localnets
- **SORA Nexus service planes** add Soracloud, Inrou, SoraNet, SoraFS, and
  SoraDNS for app hosting, privacy transport, storage, and naming

## Execution Model

Every change to world state happens through transactions. Transactions carry
instructions, contract calls, or IVM bytecode, and Torii is the main way clients
submit them or observe their effects.

<FlowScene name="transaction">

1. A client signs a transaction and sends it to Torii on any peer.
2. The peer checks it, puts it in its queue, and shares it with other peers.
3. The current Sumeragi leader puts it in a block and sends the block to the
   other validators. Each one executes the block and votes for the result it
   computed.
4. When a quorum agrees, the block is final. Every peer stores it in Kura and
   updates its world state.
5. The client learns the outcome from the transaction status or from an event.

</FlowScene>

A transaction applies completely or not at all. If one instruction fails, the
transaction is rejected and none of its instructions take effect.

- Data spaces separate names, balances, and policy inside one ledger model
- Lanes certify transactions in parallel before the global chain executes them
- Routing decides which lane and data space handle a transaction

## Multi-Dataspace Architecture

A dataspace is an environment with its own names, balances, permissions, and
policy. Most dataspaces live inside the global chain: they share one `World`,
and every global validator executes their transactions. A dataspace can also be
an independent chain with its own signed genesis, validators, and world state.
[Lanes and Data Spaces](/blockchain/lanes-and-dataspaces.md) compares the two.

At runtime, a dataspace is represented by a numeric `DataSpaceId` and
catalog metadata. `DataSpaceId::UNIVERSAL` is reserved as `0`; the default
catalog contains the `universal` dataspace. Each configured dataspace has:

- a unique numeric ID
- a unique alias such as `universal`, `governance`, or `zk`
- an optional description for operator surfaces
- a non-zero `fault_tolerance` value used to size dataspace and relay
  committees

The node configuration also has a catalog of lanes. A lane entry carries a
`LaneId`, the `DataSpaceId` it serves, an alias, visibility (`public` or
`restricted`), storage profile (`full_replica`, `commitment_only`, or
`split_replica`), proof scheme, and optional governance, settlement, and
scheduler metadata. A catalog entry sets the policy for a class of work. It does
not start a separate certifying lane: that needs the on-chain parameter
`sumeragi_lane_policy`.

The routing path is:

1. Configuration builds a validated `DataSpaceCatalog`, `LaneCatalog`, and
   `LaneRoutingPolicy`.
2. The transaction queue asks the active lane router for a
   `RoutingDecision` containing a lane ID and dataspace ID.
3. Explicit routing rules can match by authority/account or by instruction
   label. Without a matching rule, the router can derive the dataspace from
   domain IDs, asset-definition projections, dataspace-scoped permissions,
   settlement legs, or the authority's bound account scope.
4. The resolved route is checked against both catalogs. Unknown lanes,
   unknown dataspaces, and lane/dataspace mismatches are deterministic
   routing errors. A transaction that touches two different dataspaces is
   rejected before it enters the queue. Use an
   [atomic cross-dataspace protocol](/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces)
   for that.
5. Telemetry keeps the assignment visible as lane and dataspace activity and
   backlog.

This is why object identifiers matter. Domains include the dataspace alias in
their ID, for example `payments.universal`, so domain-scoped writes can be
routed. Accounts remain canonical and domainless, so the same account can be
bound into different application scopes without changing its `AccountId`. An
asset definition can have an owning domain or a home dataspace, which lets asset
operations inherit the correct dataspace route.

By default, the node uses one lane in `universal`. The bundled SORA profile,
which `iroha3d --sora` selects, defines three lanes in that same dataspace
(`DataSpaceId::UNIVERSAL == 0`):

| Lane | ID | Lane visibility | Workload |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Ordinary ledger traffic and default routing. |
| `governance` | 1 | `public` | Governance instructions. |
| `zk` | 2 | `public` | Zero-knowledge attachments and contract deployment. |

All lanes of a dataspace have the same visibility, and `universal` is always
public. Transactions for a `restricted` dataspace are shared only with the peers
allowed to receive them. Visibility alone does not make data confidential.

Sumeragi always uses data availability. It is part of the Iroha 3 consensus
protocol and cannot be disabled by a deployment profile.

Runtime behavior is sourced from configuration files and on-chain parameters.
Environment variables are not production feature gates.

## Read Next

- [Consensus](/blockchain/consensus.md)
- [Lanes and Data Spaces](/blockchain/lanes-and-dataspaces.md)
- [SORA Nexus services](/blockchain/sora-nexus-services.md)
- [Launch Iroha 3](/get-started/launch-iroha.md)
- [World, WSV, and Kura storage](/blockchain/world.md)
- [Genesis reference](/reference/genesis.md)
- [Torii endpoints](/reference/torii-endpoints.md)
