# World

`World` is the global entity that contains other entities. Everything a query
can read and an instruction can change is in it. This page explains what the
`World` holds, how a committed block changes it, and how a peer stores blocks
and rebuilds its state after a restart. The `World` consists of:

- on-chain parameters, such as block and transaction limits
- registered peers and the consensus schedule
- registered domains
- registered [accounts](/blockchain/accounts.md) and their aliases
- [asset definitions, balances](/blockchain/assets.md),
  [NFTs](/blockchain/nfts.md), and [RWAs](/blockchain/rwas.md)
- registered [triggers](/blockchain/triggers.md)
- registered
  [roles](/blockchain/permissions.md#permission-groups-roles)
- registered
  [permission token definitions](/blockchain/permissions.md#permission-tokens)
- permission tokens for all accounts
- [the chain of runtime validators](/blockchain/permissions.md#runtime-validators)

When domains, peers, or roles are registered or unregistered, the `World`
is the target of the (un)register
[instruction](/blockchain/instructions.md).

## World State View (WSV)

World State View is the in-memory representation of the current blockchain
state. It includes the `World`, committed block hashes, transaction indexes, and
the current validator committee. Full block payloads are served from Kura rather
than duplicated as mutable WSV data.

The WSV is the state that queries read and that block execution mutates. It
is not the durable source of truth by itself. Durable history is stored in
[Kura](#kura-storage), and the WSV can be rebuilt from Kura blocks or loaded
from a state snapshot and then caught up by replaying newer Kura blocks.

### What the WSV Tracks

The WSV is broader than the `World` object. In practice it contains:

- the `World`: parameters, peers, domains, accounts, assets, NFTs, roles,
  permissions, triggers, executor data, and other registered data-model
  objects
- committed block hashes and the latest committed height
- transaction-to-block indexes used by queries and receipts
- the current and previous commit topology used by consensus
- in-memory indexes derived from committed blocks, such as data-availability
  commitments, receipt cursors, pin intents, and query projection markers
- runtime configuration snapshots needed for deterministic block execution,
  such as cryptography, governance, pipeline, content, settlement, and Nexus
  settings

Queries normally receive a read-only `StateView` over these structures. A
view is a consistent snapshot for query execution; it does not allow direct
mutation of the WSV.

### How the WSV Changes

WSV changes are staged before they are committed. Block execution creates a
block-scoped state overlay, and each accepted transaction applies its
instructions in a transaction-scoped overlay. Data triggers invoked by those
transactions run in the same block context. Time triggers are evaluated after
transaction effects for the block.

After consensus commits a block, the peer applies blocks strictly in height
order:

1. It prepares the new state. Usually it reuses the result it computed before
   voting; otherwise it executes the block again.
2. It compares its result with the result in the commit certificate.
3. It writes the block and its certificate durably to Kura.
4. It commits the staged WSV changes in one step, so readers never observe a
   partially committed block.

If the peer's own result differs from the certified one, it stops instead of
applying the block. `iroha ops sumeragi status` then reports `apply_diverged`.
The usual causes are a damaged state or a different software build.

The consensus-critical rule is that peers must reach the same WSV from the
same committed blocks. Direct local edits to WSV data bypass instructions and
will make peers disagree during validation or replay.

### Startup and Replay

On startup, Iroha initializes Kura first and learns the stored block height. It
then tries to load a state snapshot. If no usable snapshot is available, Iroha
creates an initial state and replays committed blocks from Kura. If a snapshot
is valid but behind Kura, only the missing height range is replayed.

Replay checks each stored block and its commit certificate, executes it, and
compares the result with the certified one. This means Kura is the recovery path
for the WSV, while snapshots are an optimization that avoid replaying the whole
chain.

A peer writes a signed snapshot every 10 minutes by default, to
[`snapshot.store_dir`](/reference/peer-config/params.md#param-snapshot-store-dir).

::: info Snapshots need the keyed state commitment

A peer can start from a snapshot only on a network that has adopted the keyed
state commitment, `iroha.keyed-state.radix-blake3.v1`, through a governed
runtime upgrade. On other networks the peer ignores snapshots that hold data and
replays the chain from genesis, so a restart takes longer as the chain grows.

:::

## Kura Storage

_Kura_ is Iroha's persistent block storage. It stores signed blocks and
recovery metadata. It does not store a second mutable copy of the WSV.

Kura storage is rooted at
[`kura.store_dir`](/reference/peer-config/params.md#param-kura-store-dir).
Within that root, the global chain and each certified lane have their own files:

| Path | Purpose |
| --- | --- |
| `blocks/canonical/blocks.data` | Contiguous Norito-framed signed blocks, each with its commit certificate. |
| `blocks/canonical/blocks.index` | Fixed-size `(start, length)` entries that map block height to bytes in `blocks.data`. |
| `blocks/canonical/blocks.hashes` | Block hashes by height for fast lookup and startup validation. |
| `blocks/canonical/blocks.count.norito` | Durable commit marker recording how many block index entries are safe to use. |
| `blocks/canonical/da_blocks/` | Evicted block payloads kept outside `blocks.data` when disk-budget enforcement moves old bodies out of the hot file. |
| `blocks/canonical/pipeline/sidecars.norito` and `sidecars.index` | Pipeline recovery sidecars keyed by block height. |
| `lanes/<instance>/` | Certified blocks of one [lane](/blockchain/lanes-and-dataspaces.md) incarnation, one file for each lane height. |

Two directories sit next to the Kura root, not inside it:

| Path | Purpose |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | Block bodies that the peer has accepted but not applied yet. |
| `<store_dir>-sumeragi-records/` | Safety records of what this validator has signed. Exclude them from backups and never copy them; see [View changes and recovery](/blockchain/consensus.md#view-changes-and-recovery). |

Kura keeps a compact in-memory vector for the chain: each height has the
block hash and, optionally, the block body. The genesis block remains cached,
and the most recent [`kura.blocks_in_memory`](/reference/peer-config/params.md#param-kura-blocks-in-memory)
non-genesis blocks keep their bodies in memory. Older block bodies are
dropped from memory and reloaded from Kura files when needed.

During initialization, `strict` mode, the default, validates every stored block
and its link to the parent block. `fast` mode is for emergencies only: the peer
starts limited diagnostics from a signed snapshot and does not take part in
consensus. Return to `strict` afterwards. See
[`kura.init_mode`](/reference/peer-config/params.md#param-kura-init-mode).

Kura writes new blocks through a background writer. The writer appends block
payloads, hashes, and index entries, then advances the durable count marker
according to the configured fsync policy: `batched` by default, or `always`.
When disk-budget enforcement is active, Kura can evict older block bodies into
`da_blocks/` while keeping hashes and index entries available for validation and
lookup. By default there is no disk limit.
