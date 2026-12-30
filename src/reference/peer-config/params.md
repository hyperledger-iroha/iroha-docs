---
outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Configuration Parameters

[[toc]]

## Root-Level {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Set `chain` to the operator’s chosen `ChainId`. Use 1–128 case-sensitive
ASCII characters. Begin and end with a letter or digit. The label can also
contain `.`, `_`, `:`, and `-` between those characters.

For replay protection, every transaction outside genesis includes the
`NetworkId` in its signed payload. Peers derive this ID from the hash of the
genesis block header. They reject transactions signed for another `NetworkId`
even when the `chain` labels match.

<param-table type=string env=CHAIN />

::: code-group

```toml [Config File]
chain = "00000000-0000-0000-0000-000000000000"
```

```shell [Environment]
CHAIN="00000000-0000-0000-0000-000000000000"
```

:::

### `public_key` <Badge text="required" /> {#param-public-key}

Public key of the peer. Consensus validator peers must use BLS-Normal keys.

<param-table type="public-key" env="PUBLIC_KEY" />

::: code-group

```toml [Config File]
public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

```shell [Environment]
PUBLIC_KEY="ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

:::

### `private_key` {#param-private-key}

Private key of the peer. Configure exactly one of `private_key` or
`private_key_file`, the path to its owner-only key file. The key must match
`public_key`; consensus validator peers use BLS-Normal keys.

<param-table type="private-key" env="PRIVATE_KEY" />

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `trusted_peers` {#param-trusted-peers}

List of predefined trusted peers.

Consensus validators must use BLS-Normal peer keys. For each validator,
also provide a matching [`trusted_peers_pop`](#param-trusted-peers-pop)
entry.

<param-table env="TRUSTED_PEERS">
<template #type>

Array of peer strings. Use `PUBLIC_KEY@ADDRESS` when the P2P address is
known; bare `PUBLIC_KEY` is also accepted and lets the peer address be
discovered from gossip.

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers = [
    "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
    "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338",
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS='[
  "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
  "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338"
]'
```

:::

### `trusted_peers_pop` {#param-trusted-peers-pop}

BLS proof-of-possession entries for validator trusted peers.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

Array of objects with `public_key` and `pop_hex` fields

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers_pop = [
  { public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2", pop_hex = "8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08" },
  { public_key = "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77", pop_hex = "a14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913" },
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS_POP='[
  {"public_key":"ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2","pop_hex":"0x8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08"},
  {"public_key":"ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77","pop_hex":"0xa14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913"}
]'
```

:::

## Genesis {#genesis}

Fresh starts and restarts require exactly one genesis trust-root source:
`genesis.expected_hash` or `genesis.expected_hash_file`. Generated peer configs
use the latter, pointing to `genesis.expected_hash` beside the signed block.
Preserve that binding when copying a generated profile.

### `genesis.file` {#param-genesis-file}

File path to the signed genesis block payload generated by
`kagami genesis sign`. Generated profiles commonly write this as a Norito
`.nrt` file.

<param-table type="file-path" env="GENESIS" />

::: code-group

```toml [Config File]
[genesis]
file = "./genesis.signed.nrt"
```

```shell [Environment]
GENESIS="./genesis.signed.nrt"
```

:::

### `genesis.public_key` <Badge text="required" /> {#param-genesis-public-key}

Public key of the genesis key pair.

<param-table type="public-key" env="GENESIS_PUBLIC_KEY" />

::: code-group

```toml [Config File]
[genesis]
public_key = "ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

```shell [Environment]
GENESIS_PUBLIC_KEY="ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

:::

## Network {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Address for p2p communication for consensus (sumeragi) and block
synchronization (block_sync) purposes.

<param-table type="socket-addr" env="P2P_ADDRESS" />

::: code-group

```toml [Config File]
[network]
address = "0.0.0.0:1337"
```

```shell [Environment]
P2P_ADDRESS=0.0.0.0:1337
```

:::

### `network.public_address` <Badge text="required" /> {#param-network-public-address}

Peer-to-peer address (external, as seen by other peers).

Will be gossiped to connected peers so that they can gossip it to other
peers.

<param-table type="socket-addr" env="P2P_PUBLIC_ADDRESS" />

::: code-group

```toml [Config File]
[network]
public_address = "0.0.0.0:5000"
```

```shell [Environment]
P2P_PUBLIC_ADDRESS=0.0.0.0:5000
```

:::

### `network.block_gossip_size` {#param-network-block-gossip-size}

Fanout cap for block-sync gossip: peer samples and block-sync updates.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 256
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

The time interval between requests to peers for the most recent block.

More frequent gossiping shortens the time to sync, but can overload the
network.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Max number of transactions in a gossip batch message.

Smaller size leads to longer time to synchronise, but useful if you have
high packet loss.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Period of gossiping pending transaction between peers.

More frequent gossiping shortens the time to sync, but can overload the
network.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Duration of time after which connection with peer is terminated if peer is
idle.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Address to which the Torii server must listen and to which the client(s)
make their requests.

<param-table type=socket-addr env=API_ADDRESS />

::: code-group

```toml [Config File]
[torii]
address = "0.0.0.0:8080"
```

```shell [Environment]
API_ADDRESS=0.0.0.0:8080
```

:::

### `torii.max_content_len` {#param-torii-max-content-len}

The maximum number of bytes in a raw request body accepted by the
[Torii endpoints](/reference/torii-endpoints.md).

This limit is used to prevent DOS attacks.

<param-table>
<template #type>

Number (of bytes)

</template>
<template #default-value>

`64_000_000` (64 million bytes)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

The time a query can remain in the store if unaccessed.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

The upper limit of the number of live queries.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

The upper limit of the number of live queries for a single user.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

## Logger {#logger}

### `logger.level` {#param-logger-level}

_General_ logging verbosity (see [`logger.filter`](#param-logger-filter)
for refined configuration).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

String, possible values:

- `TRACE`: All events, including low-level operations.
- `DEBUG`: Debug-level messages, useful for diagnostics.
- `INFO`: General informational messages.
- `WARN`: Warnings that indicate potential issues.
- `ERROR`: Errors that disrupt normal function but allow continued
  operation.

Choose the level that best suits your use case. Refer to
[Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels)
for additional details on how to use different log levels.

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
level = "INFO"
```

```shell [Environment]
LOG_LEVEL=INFO
```

:::

### `logger.filter` {#param-logger-filter}

Refined log filters in addition to [`logger.level`](#param-logger-level).
Allows to customize logging verbosity per-_target_.

<param-table type=string env=LOG_FILTER>
<template #type>

String, consists of one or more comma-separated directives. Each directive
may have a corresponding maximum verbosity _level_ which enables (e.g.,
_selects for_) spans and events that match. Iroha considers less exclusive
levels (like `trace` or `info`) to be more verbose than more exclusive
levels (like `error` or `warn`).

At a high level, the syntax for directives consists of several parts:

```
target[span{field=value}]=level
```

For more details, see
[`tracing-subscriber` documentation](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

</template>

</param-table>

::: code-group

```toml [Config File]
[logger]
filter = "iroha_core=debug,iroha_p2p=debug"
```

```shell [Environment]
LOG_FILTER=iroha_core=debug,iroha_p2p=debug
```

:::

::: info Composition with [`logger.level`](#param-logger-level)

`logger.filter` works _together_ with [`logger.level`](#param-logger-level)
and neither one overwrites another one.

For example, if `logger.level` is set to `INFO` and `logger.filter` is set
to `iroha_core=debug`, the resulting filter set will be
`info,iroha_core=debug` (i.e. `info` for all modules, `debug` for
`iroha_core`).

:::

### `logger.format` {#param-logger-format}

Logs format.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

String, possible values:

- `full`: The default formatter. This emits human-readable, single-line
  logs for each event that occurs, with the current span context displayed
  before the formatted representation of the event.
- `compact`: A variant of the default formatter, optimized for short line
  lengths. Fields from the current span context are appended to the fields
  of the formatted event, and span names are not shown; the verbosity level
  is abbreviated to a single character.
- `pretty`: Emits excessively pretty, multi-line logs, optimized for human
  readability. This is primarily intended to be used in local development
  and debugging, or for command-line applications, where automated analysis
  and compact storage of logs is less of a priority than readability and
  visual appeal.
- `json`: Outputs newline-delimited JSON logs. This is intended for
  production use with systems where structured logs are consumed as JSON by
  analysis and viewing tools. The JSON output is not optimized for human
  readability.

For more details and sample outputs, see
[`tracing-subscriber` documentation](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
format = "json"
```

```shell [Environment]
LOG_FORMAT=json
```

:::

## Kura {#kura}

_Kura_ is the persistent storage engine of Iroha (Japanese for
_warehouse_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

At most N last blocks will be stored in memory.

Older blocks will be dropped from memory and loaded from the disk if they
are needed.

<param-table type=number default-value=1024 env=KURA_BLOCKS_IN_MEMORY />

::: code-group

```toml [Config File]
[kura]
blocks_in_memory = 1024
```

```shell [Environment]
KURA_BLOCKS_IN_MEMORY=1024
```

:::

### `kura.init_mode` {#param-kura-init-mode}

Kura initialisation mode. `strict` is the normal and default mode: it
validates canonical history, recovery artifacts, auxiliary indexes, and
storage accounting before the node becomes active.

`fast` is an emergency degraded-service mode for restoring operational
visibility when a complete startup audit would risk an outage. It requires
storage previously initialized by `strict` and a current snapshot
generation containing exactly five artifacts: `snapshot.data`,
`snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito`, and
`snapshot.merkle.json`. A domain-separated operator signature binds the
advertised payload digest and the bounded manifest; the manifest binds
payload length, chain/network identity, terminal height/hash, SCCP policy
hash, and bootstrap-lineage presence. Fast rejects bootstrap lineage and
requires the same exact marker/count/tip boundary from durable Kura.
First-release nodes accept exactly those five artifacts and reject every
other artifact count or filename set.

Fast inventories those five names and metadata-binds the payload and Merkle
files, but does not read, hash, parse, or decode their contents. It builds
minimal World and SORA Nexus state from the signed manifest, maps the exact Kura hash
prefix read-only, and leaves the snapshot World, block-hash array,
transaction history, derived indexes, and durable recovery journals
unopened. Merkle, canonical and semantic snapshot audits, historical
block/finality/SCCP reconciliation, Sumeragi active-height recovery, merge
and query journals, lane manifest/compliance sources, Kura-backed SoraFS
archives, recursive storage accounting, and optional service reconcilers
remain deferred. Local transaction admission, proposals, voting, canonical
writes, and auxiliary producers remain disabled. Kura itself rejects writer
startup and durable mutations; pipeline and FASTPQ persistence queues
reject work immediately instead of retaining or encoding it. Kura read APIs
also disable repair and durability-sync behavior: temporary sidecars are
not promoted, missing lane artifacts are not published, and progress
barriers are not fsynced. Sumeragi and transaction gossip are not launched.
Torii exposes only health, liveness, readiness, peer, and configuration
operations; API-version, status, metrics, and all ordinary state/history
routes remain unavailable. Readiness stays unavailable until Strict
restart.

Use `fast` only for an incident. Once service is stable, stop the node,
restore `strict`, and restart so every deferred check and index rebuild
runs before production resumes. Fast mode does not require the deferred
merge log and does not create, repair, truncate, or import canonical
storage; unpublished suffixes and pending auxiliary recovery stages are
ignored without being read or mutated, then left for Strict recovery.
Imported hash-only snapshot lineage remains unavailable. A missing or
invalid current snapshot fails immediately; Fast never falls back to an
empty-world or historical replay rebuild.

<param-table default-value=strict>
<template #type>

String, possible values:

- `strict`: complete validation and normal production
- `fast`: bounded emergency startup with production quarantined until a
  Strict restart

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Specifies the directory[^paths] where the blocks are stored.

See also: [`snapshot.store_dir`](#param-snapshot-store-dir).

<param-table env=KURA_STORE_DIR type=file-path default-value=./storage />

::: code-group

```toml [Config File]
[kura]
store_dir = "/path/to/storage"
```

```shell [Environment]
KURA_STORE_DIR=/path/to/storage
```

:::

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Flag to enable printing new blocks to console.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS type=bool default-value=false />

::: code-group

```toml [Config File]
[kura.debug]
output_new_blocks = true
```

```shell [Environment]
KURA_DEBUG_OUTPUT_NEW_BLOCKS=true
```

:::

## Queue {#queue}

### `queue.capacity` {#param-queue-capacity}

The upper limit of the number of transactions waiting in the queue.

<param-table type=number default-value=65_536 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

The upper limit of the number of transactions waiting in the queue for a
single user.

Use this option to apply throttling.

<param-table type=number default-value=65_536 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_048_576
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

The transaction will be dropped after this time if it is still in the
queue.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

## Sumeragi {#sumeragi}

`[sumeragi]` contains node-local participation, signing custody, safety-record
paths, and documented timeout and synchronization overrides. Consensus mode,
committee geometry, quorum, block size, and transaction limits come from
signed genesis and committed state. Fault injection belongs to the deterministic
simulator.

See [configuration](/guide/configure/overview.md) and the pinned
[configuration reference](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/references/configuration.md)
for the supported fields.

## SORA Nexus Atomic Private Settlement {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` configures encrypted sidecar custody on one
node. It contains exactly two local storage bounds:

- `sidecar_max_records`: maximum retained encrypted settlement records.
- `sidecar_max_total_bytes`: maximum retained canonical bytes.

Activation, proof profiles, payment limits, expiry, and auditor policy come
from committed privacy policy. Node configuration cannot activate or change
those validity rules.

See [Run Atomic Private Cross-Data-Space Settlement](/get-started/atomic-private-settlement.md)
for the custody configuration and operational requirements. Component
implementation does not establish production qualification.

## Snapshot {#snapshot}

This module is responsible for reading and writing snapshots of the
[World State View](/blockchain/world#world-state-view-wsv).

Snapshots store a serialized checkpoint of the World State View so a peer
can restart without replaying every block from Kura. Kura remains the
durable block history and the source of truth for replay; snapshots are an
acceleration path. On startup, Iroha checks snapshot metadata against the
configured chain and the stored blocks before deciding whether to load a
snapshot or fall back to replay.

::: tip Wipe Snapshots

In case if something is wrong with the snapshots system, and you want to
start from a blank page (in terms of snapshots), you could remove the
directory specified by [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

The mode the Snapshot system functions in.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

String, possible values:

- `read_write`: Iroha creates snapshots with a period specified by
  [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). On
  startup, Iroha reads an existing snapshot (if any) and verifies that it
  is up-to-date with the blocks storage.
- `readonly`: Similar to `read_write` but Iroha doesn't create any
  snapshots.
- `disabled`: Iroha neither creates new snapshots nor reads an existing one
  on startup.

</template>
</param-table>

::: code-group

```toml [Config File]
[snapshot]
mode = "readonly"
```

```shell [Environment]
SNAPSHOT_MODE=readonly
```

:::

### `snapshot.create_every_ms` {#param-snapshot-create-every-ms}

Frequency of snapshots.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Directory where to store snapshots.

See also: [`kura.store_dir`](#param-kura-store-dir)

<param-table type=file-path default-value=./storage/snapshot env=SNAPSHOT_STORE_DIR />

::: code-group

```toml [Config File]
[snapshot]
store_dir = "/path/to/storage"
```

```shell [Environment]
SNAPSHOT_STORE_DIR="/path/to/storage"
```

:::

## Telemetry {#telemetry}

Telemetry exports peer diagnostics to an external telemetry collector.
Configure `telemetry.url` when a peer should report to a collector; omit the
section when no collector is used. Retry timing is configured in the same
optional table.

### `telemetry.url` {#param-telemetry-url}

The WebSocket URL of the telemetry collector.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

The minimum period of time to wait before reconnecting.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

The maximum exponent of 2 that is used for increasing delay between
reconnections.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

The filepath to write dev-telemetry to

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::
