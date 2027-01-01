# Glossary <!-- omit in toc -->

Short definitions of the terms used in this documentation. Each entry links to
the page that explains the term in full.

- [Network and consensus](#network-and-consensus)
- [Node components](#node-components)
- [Ledger objects](#ledger-objects)
- [Transactions and programs](#transactions-and-programs)
- [SORA Nexus and applications](#sora-nexus-and-applications)

## Network and Consensus

### Blockchain ledgers

A blockchain ledger is a record that many computers keep together. Transactions
are grouped into blocks, and each block names the hash of the block before it. A
change to an old block changes its hash, so other computers notice it.

### Peer

A peer in Iroha means an Iroha process instance to which other Iroha processes
and client applications can connect. The program is `iroha3d`.
A single machine can host several Iroha peers.

Other blockchains may refer to the same concept as a node.

A peer can be a process on its host system.
It also can be contained in a Docker container and a Kubernetes pod.

### Validator

A peer that votes on blocks. A peer that follows the chain without a vote is an
_observer_. See [Quorum and observers](/blockchain/consensus.md#quorum-and-observers).

### Genesis block

The first block of a network. It creates the first accounts, assets and
settings. Every peer needs the same signed genesis block. See
[Genesis block](/guide/configure/genesis.md).

### Network ID

The hash of the genesis block. Signed requests and transactions contain it, so
that a signature for one network is not valid on another. A network also has a
_chain ID_, which is a label from the configuration, and a _chain discriminant_,
which is the number that sets the prefix of its account addresses.

### Byzantine fault-tolerance (BFT)

The ability to work correctly when some validators fail or act dishonestly. A
committee of `3f + 1` validators tolerates `f` faulty ones: 1 of 4, 2 of 7 or 3
of 10.

### Quorum

The number of validators that must agree before a step is complete: `2f + 1` of
`3f + 1`.

### Height

The position of a block in the chain. The genesis block has height 1.

### View

One attempt to agree on the block at a given height.

### View change

A process that takes place in case of a failed attempt at consensus. The next
validator in the order becomes the [leader](#leader) of the next view. See
[View changes and recovery](/blockchain/consensus.md#view-changes-and-recovery).

### Leader

The validator that builds the block in one view. Every validator computes the
same order for each epoch from shared random data. The leader position moves
along that order at each height and after each failed view.

### Epoch

A range of heights with a fixed validator committee and random seed. See
[Epochs and elections](/blockchain/consensus.md#epochs-and-elections).

### NPoS

Nominated Proof-of-Stake. In this mode, staked tokens decide which validators
join the committee. In permissioned mode, the network's members decide. See
[Staking](/blockchain/staking.md).

## Node Components

### Sumeragi (Emperor)

The Iroha module responsible for [consensus](/blockchain/consensus.md).

### Torii (Gate)

The HTTP server of a [peer](#peer). It receives transactions and queries, streams
events, and serves status and operator routes. See
[Torii endpoints](./torii-endpoints.md).

### Kura (Warehouse)

Persistent block storage. Kura stores signed blocks, block hashes, height
indexes, recovery sidecars, and commit-roster metadata on disk. The
[World State View](#world-state-view-wsv) is rebuilt from Kura blocks when a
state snapshot is unavailable or behind the local block store. See
[Kura storage](/blockchain/world.md#kura-storage).

### World state view (WSV)

In-memory representation of the current blockchain state. The WSV contains
the `World`, committed block hashes, transaction indexes, consensus topology,
and derived indexes used by queries. It is updated only through committed
blocks and can be reconstructed from [Kura](#kura-warehouse). See
[World State View](/blockchain/world.md#world-state-view-wsv).

### Kagami (Teacher and Exemplar and/or looking glass)

The operator tool. It creates keys, genesis blocks and complete local networks,
and it inspects blocks and schemas. See
[Working with Iroha binaries](./binaries.md).

### Norito

The binary format for transactions, blocks, storage and most Torii bodies. See
[Norito](./norito.md).

### Versioning

Iroha 3's first release supports one canonical block-wire version. The `/v1/api/version` endpoint reports `SignedBlock::WIRE_VERSION` after genesis is applied and returns an unavailable response before then. This reports the supported wire format; it does not negotiate compatibility between different protocol layouts or authorize a network upgrade.

### Merkle tree (hash tree)

A tree of hashes. It proves that one item belongs to a large set without sending
the whole set. A block header contains the Merkle root of its transactions, so a
client can check that a transaction is in the block. See
[Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) for more details.

## Ledger Objects

### Account

An identity that owns assets and signs transactions. One key or a group of keys
controls it. See [Accounts](/blockchain/accounts.md).

### Account ID and I105

An account ID is a 50-byte value computed from the rules that control the
account. I105 is its text form, which also names the network. See
[I105 account addresses](./i105.md).

### Alias

A readable label that points to an account, an asset definition or a contract,
such as `alice@wonderland.universal`. See [Naming conventions](./naming.md).

### Domain

A named group of assets and other objects, with an owner. Its full name includes
a data space, such as `wonderland.universal`. See
[Domains](/blockchain/domains.md).

### Asset

In the context of blockchains, an asset is the representation of a valuable
object on the blockchain.

Additional information on assets is available
[here](/blockchain/assets.md).

### Fungible assets

Such assets can be easily swapped for other assets of the same type because
they are interchangeable. All units of the same currency are equal in their
value, for example.

### Non-fungible assets

A non-fungible asset (NFT) is a unique object with its own content and one owner.
See [NFTs](/blockchain/nfts.md).

### Real-world assets

A real-world asset (RWA) record represents a quantity of something outside the
ledger, such as goods in a warehouse. See [RWAs](/blockchain/rwas.md).

### Mintability

A setting of an asset definition that says how often new units can be created:
without limit, once, a fixed number of times, or never. See
[Mintability](/blockchain/assets.md#mintability).

### Metadata

Named JSON values attached to an account, domain, asset definition or another
object. See [Metadata](/blockchain/metadata.md).

### Permission and role

A permission allows an account to do one kind of action. A role is a named group
of permissions. See [Permissions](/blockchain/permissions.md).

## Transactions and Programs

### Transaction

A signed request to change the ledger. It contains instructions or a program. All
of its changes apply, or none do. See [Transactions](/blockchain/transactions.md).

### Iroha Special Instructions (ISI)

The built-in operations that change ledger state, such as `Register`, `Mint` and
`Transfer`. More on ISI [here](/blockchain/instructions.md).

### Custom Iroha Special Instruction

An instruction whose content is defined by the network's own _executor_. The
executor is the program that checks and runs instructions, and all peers must use
the same one.

### Iroha Query

A request to read the World State View without modifying said view. More on
queries [here](/blockchain/queries.md).

### Event

A notice that something happened on the ledger, such as a transfer or a committed
block. Clients can subscribe to events. See [Events](/blockchain/events.md).

### Smart contracts

Programs that are stored on the ledger and run in transactions or triggers. See
[Smart contracts](/blockchain/smart-contracts.md).

### Kotodama

The language for writing Iroha smart contracts. The compiler produces a `.to`
file that runs in the Iroha Virtual Machine.

### IVM

The Iroha Virtual Machine. It runs compiled contracts with a limit on their
work, so that every validator gets the same result.

### Triggers

A trigger runs instructions or a contract when an event happens: a change to
ledger data, a block, a time or a direct call. More on triggers
[here](/blockchain/triggers.md).

### Musubi

The package manager for Kotodama source libraries. See
[Musubi packages](/guide/tutorials/musubi.md).

### Hijiri

On-chain records that give accounts a risk value and define a fee multiplier for
each range of risk. The ledger stores and checks these records, but no fee
calculation uses them. They do not affect the ranking of peers or the consensus
vote.

## SORA Nexus and Applications

### Data space

An environment with its own names, balances, permissions and policy. See
[Lanes and data spaces](/blockchain/lanes-and-dataspaces.md).

A data space is a SORA Nexus environment for an institution's or application's state, authority, governance, privacy and access policy, and applications. `DataSpaceId` identifies it, and the data space catalog (`[[nexus.dataspace_catalog]]`) defines it. Lanes reference data space catalog entries but never create them.

A data space and its [lanes](#lane) are distinct: several lanes can serve one data space, and adding a lane does not create a data space. The [default SORA Nexus configuration](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml), for example, assigns the `core`, `governance`, and `zk` lanes to the `universal` data space.

Every data space is attached to SORA Nexus, even when its finality is local. A data space with local finality has its own root: a separate execution boundary with its own signed genesis, State, and consensus instance. The genesis names the global chain as the parent of that root. A data space catalog entry does not by itself create such a root. See [Multilane consensus](/blockchain/consensus.md#multilane-consensus).

### Lane

A lane is a routing, dissemination, and certification mechanism of a [data space](#data-space). The lane catalog (`[[nexus.lane_catalog]]`) defines lanes. In each lane's `LaneConfig`, `id` is its `LaneId` and `dataspace_id` is the `DataSpaceId` of its data space. The two identifiers are not interchangeable, even in a deployment with one lane per data space.

The global chain sequences lane `0` directly; other active public lanes certify ordered batches that the global chain merges and executes against shared state. A lane certificate does not change State and is not State finality. See [Multilane consensus](/blockchain/consensus.md#multilane-consensus).

A `lane_catalog` entry does not start a certifying lane. The on-chain
`sumeragi_lane_policy` parameter does. See
[Configure lanes](/blockchain/lanes-and-dataspaces.md#configure-lanes).

### UAID

A universal account ID, written as `uaid:` and a hash in hexadecimal. It connects
one identity to its accounts in several data spaces. See
[FHE and UAID](/blockchain/sora-nexus-services.md#fhe-and-uaid).

### Kagemusha

The offline payment wallet. Two devices can exchange value without a connection
to a node.

### Kaigi

Private audio and video calls whose membership and payment are recorded on the
ledger. See [Kaigi authorization](/guide/tutorials/kaigi.md).

### SoraFS

Storage for files outside blocks. Content is found by its hash, and providers
prove that they still hold it. See
[SoraFS](/blockchain/sora-nexus-services.md#sorafs).

### Soracloud

Hosting for applications on SORA Nexus nodes. See
[Soracloud](/blockchain/sora-nexus-services.md#soracloud).

### SoraNet

A relay network that hides which client talks to which service. See
[SoraNet](/blockchain/sora-nexus-services.md#soranet).
