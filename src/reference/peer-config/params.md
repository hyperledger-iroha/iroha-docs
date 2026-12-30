---
outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Configuration Parameters

This page lists the settings of an `iroha3d` node. Most nodes set only their addresses and keys, because every other setting has a default. To learn how to write and combine the files, read [Configuring Iroha](./index.md) first.

- A name such as `torii.address` means the key `address` in the table `[torii]`.
- **Env** names an environment variable. A node that you start with `--config` ignores it.
- The node rejects a file that contains an unknown key.
- These settings are local to one node. Rules that all validators must share, such as block cadence, come from the [genesis block](/reference/genesis.md).

Some service sections have many more keys than this page shows. The [configuration source](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) defines all of them.

[[toc]]

## Root-Level {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Name of the chain. All nodes of a network use the same value, and it must match the signed genesis block.

Set `chain` to the operator’s chosen `ChainId`. Use 1–128 case-sensitive ASCII characters. Begin and end with a letter or digit. The label can also contain `.`, `_`, `:`, and `-` between those characters.

Transactions do not contain this value. They contain the [network ID](#param-genesis-expected-hash), which is the hash of the genesis block, so a transaction signed for one network is not valid on another.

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

Public key of the peer. It must be an ML-DSA-65 or BLS-normal key, and all validators of a network use the same algorithm.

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

Private key of the peer. It must match `public_key`.

Set exactly one of `private_key` and [`private_key_file`](#param-private-key-file). A key file keeps the secret out of the configuration.

<param-table env="PRIVATE_KEY">
<template #type>

String, private key multihash

</template>
</param-table>

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `private_key_file` {#param-private-key-file}

File that contains the private key of the peer and nothing else. Only the owner of the node process should be able to read it.

When [`data_dir`](#param-data-dir) is set and no key is configured, the node uses `<data_dir>/secrets/validator.key`.

<param-table type="file-path" env="PRIVATE_KEY_FILE" />

::: code-group

```toml [Config File]
private_key_file = "./secrets/validator.key"
```

```shell [Environment]
PRIVATE_KEY_FILE="./secrets/validator.key"
```

:::

### `data_dir` {#param-data-dir}

Directory of the node. State paths that the file does not set are placed under `<data_dir>/state/`, and key files under `<data_dir>/secrets/`. A relative path starts at the directory of the file that sets it.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

Number that selects the prefix of [account addresses](/reference/i105.md). Use `753` for Minamoto, `369` for Taira, or another value for your own network. All nodes and clients of a network must use the same value.

<param-table type="number" default-value="753" env="CHAIN_DISCRIMINANT" />

::: code-group

```toml [Config File]
chain_discriminant = 369
```

```shell [Environment]
CHAIN_DISCRIMINANT=369
```

:::

### `trusted_peers` {#param-trusted-peers}

List of predefined trusted peers.

All of them must use the same consensus algorithm as this node: ML-DSA-65 or BLS-normal. For each validator, also provide a matching [`trusted_peers_pop`](#param-trusted-peers-pop) entry.

<param-table env="TRUSTED_PEERS">
<template #type>

Array of peer strings. Use `PUBLIC_KEY@ADDRESS` when the P2P address is known; bare `PUBLIC_KEY` is also accepted and lets the peer address be discovered from gossip.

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

Proof-of-possession entries for validator trusted peers. The proof shows that a validator holds the private key of its public key. A trusted peer without an entry is an observer: it follows the chain but does not vote.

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

### Other root settings {#root-other}

| Setting                                                               | Default                   | Purpose                                                                                   |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key`                                        | derived from the node key | Ed25519 key that identifies the node in the SoraNet transport handshake                   |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | derived from the node key | Private half of that key; set at most one                                                 |
| `telemetry_profile`                                                   | `operator`                | See [Telemetry](#telemetry)                                                               |
| `lifecycle.exit_on_stdin_close`                                       | `false`                   | Stop the node when its standard input closes. Only for a program that supervises the node |

## Genesis {#genesis}

Fresh starts and restarts require exactly one genesis trust-root source: `genesis.expected_hash` or `genesis.expected_hash_file`. Generated peer configs use the latter, pointing to `genesis.expected_hash` beside the signed block. Preserve that binding when copying a generated profile.

### `genesis.file` {#param-genesis-file}

File path to the signed genesis block payload generated by `kagami genesis sign`. Generated profiles commonly write this as a Norito `.nrt` file.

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

### `genesis.expected_hash_file` {#param-genesis-expected-hash-file}

File that contains the network ID, which is the hash of the signed genesis block. Kagami writes it when it signs genesis. The node refuses to start if its genesis block or its stored chain has a different hash.

The node needs this setting or [`genesis.expected_hash`](#param-genesis-expected-hash) at every start.

<param-table type="file-path" env="GENESIS_EXPECTED_HASH_FILE" />

::: code-group

```toml [Config File]
[genesis]
expected_hash_file = "./genesis.expected_hash"
```

```shell [Environment]
GENESIS_EXPECTED_HASH_FILE="./genesis.expected_hash"
```

:::

### `genesis.expected_hash` {#param-genesis-expected-hash}

The network ID itself, for a file that should not refer to another one. Copy the complete value that Kagami writes, with its `hash:` prefix and checksum.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Optional path of the unsigned genesis manifest. The node compares it with the signed genesis block at startup.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Network {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Address for p2p communication for consensus (sumeragi) and block synchronization (block_sync) purposes.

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

Will be gossiped to connected peers so that they can gossip it to other peers.

<param-table type="socket-addr" env="P2P_PUBLIC_ADDRESS" />

::: code-group

```toml [Config File]
[network]
public_address = "203.0.113.7:1337"
```

```shell [Environment]
P2P_PUBLIC_ADDRESS=203.0.113.7:1337
```

:::

### `network.block_gossip_size` {#param-network-block-gossip-size}

The largest number of peers that receive one block synchronization message.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

The time interval between block synchronization messages. The shortest interval is 100 milliseconds, and `network.block_gossip_max_period_ms` sets the longest (30 seconds by default).

More frequent gossiping shortens the time to sync, but can overload the network.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Max number of transactions in a gossip batch message, up to 512.

Smaller size leads to longer time to synchronise, but useful if you have high packet loss.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Period for sending pending transactions to peers again. A new transaction is forwarded at once and does not wait for this period.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Duration of time after which connection with peer is terminated if peer is idle.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Connection limits and access {#network-limits}

| Setting                                     | Default        | Purpose                                                             |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming`                      | no limit       | Incoming peer connections at the same time                          |
| `network.max_total_connections`             | built-in limit | All peer connections at the same time                               |
| `network.preauth_timeout_ms`                | `30_000`       | Time for a new connection to prove its identity                     |
| `network.preauth_max_connections_per_ip`    | `8`            | Connections from one IP address that have not proved their identity |
| `network.dial_timeout_ms`                   | `5_000`        | Time limit for one outgoing connection attempt                      |
| `network.allowlist_only`                    | `false`        | Accept only peers whose key is in `network.allow_keys`              |
| `network.allow_keys`, `network.deny_keys`   | empty          | Peer public keys to accept or refuse                                |
| `network.allow_cidrs`, `network.deny_cidrs` | empty          | IP address ranges to accept or refuse                               |
| `network.max_frame_bytes`                   | about 32 MiB   | Largest encrypted message. Env: `P2P_MAX_FRAME_BYTES`               |

### Transport and relays {#network-transport}

| Setting                       | Default    | Purpose                                                                                                   |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled`        | `false`    | Keep `false`. Peers connect with TLS over TCP, and the node refuses to start with `true`. Env: `P2P_QUIC` |
| `network.tcp_nodelay`         | `true`     | Send small TCP packets without delay. Env: `P2P_TCP_NODELAY`                                              |
| `network.p2p_proxy`           | none       | Proxy for outgoing peer connections                                                                       |
| `network.relay_mode`          | `disabled` | Forwarding for peers that cannot connect to each other: `disabled`, `hub`, `spoke` or `assist`            |
| `network.relay_hub_addresses` | empty      | Relay hubs that a `spoke` or `assist` node connects to                                                    |
| `network.soranet_vpn.enabled` | `false`    | SoraNet VPN service. See [SoraNet](/blockchain/sora-nexus-services.md#soranet)                            |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Address to which the Torii server must listen and to which the client(s) make their requests.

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

The maximum number of bytes in a raw request body accepted by the [Torii endpoints](/reference/torii-endpoints.md).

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

### Request limits {#torii-limits}

Rate limits marked "very high" do not slow normal use. Set lower values for a public node.

| Setting                                       | Default   | Purpose                                                                 |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections`        | `1024`    | TCP connections at the same time                                        |
| `torii.transport.http.max_connections_per_ip` | `64`      | TCP connections from one IP address                                     |
| `torii.transport.http.max_streams_per_client` | `32`      | Event streams and WebSocket sessions for one client                     |
| `torii.transport.trusted_proxy_cidrs`         | empty     | Reverse proxies whose `X-Forwarded-For` header gives the client address |
| `torii.preauth_rate_per_ip_per_sec`           | very high | Requests per second from one IP address                                 |
| `torii.query_rate_per_authority_per_sec`      | very high | Queries per second from one account                                     |
| `torii.tx_rate_per_authority_per_sec`         | very high | Transactions per second from one account                                |
| `torii.query_max_inflight`                    | `256`     | Queries that run at the same time                                       |
| `torii.query_heavy_max_inflight`              | `64`      | Expensive queries that run at the same time                             |
| `torii.app_api_default_list_limit`            | `100`     | Rows in a list response when the client sets no limit                   |
| `torii.app_api_max_list_limit`                | `500`     | Most rows that a client can request                                     |
| `torii.events_buffer_capacity`                | `10_000`  | Events kept for slow stream clients                                     |
| `torii.ws_message_timeout_ms`                 | `10_000`  | Time limit for one WebSocket message                                    |

### Authentication {#torii-auth}

For the request headers, see [Authentication at a glance](/reference/torii-endpoints.md#authentication-at-a-glance).

| Setting                                                                      | Default | Purpose                                                                                                                    |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled`                                          | `true`  | Accept signed operator requests                                                                                            |
| `torii.operator_signatures.allow_node_key`                                   | `true`  | Accept requests signed with the node key                                                                                   |
| `torii.operator_signatures.allowed_public_keys`                              | empty   | Other operator public keys                                                                                                 |
| `torii.operator_auth.enabled`                                                | `false` | Also require an operator session, which starts with a passkey (WebAuthn). A session does not replace the request signature |
| `torii.operator_auth.tokens`                                                 | empty   | Tokens that can register the first passkey                                                                                 |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | none    | Domain and web addresses for passkeys                                                                                      |
| `torii.app_auth_max_clock_skew_secs`                                         | `60`    | Allowed clock difference for signed account requests                                                                       |
| `torii.app_auth_nonce_ttl_secs`                                              | `300`   | How long the node remembers a request nonce. Must be more than twice the clock difference                                  |
| `torii.require_api_token`                                                    | `false` | Require an API token for app routes                                                                                        |
| `torii.api_tokens`                                                           | none    | Accepted API tokens                                                                                                        |

### Services {#torii-services}

| Setting                                            | Default           | Purpose                                                                                |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir`                                   | `./storage/torii` | Files that Torii keeps, such as attachments and webhook queues                         |
| `torii.transport.https.address`                    | none              | Extra HTTPS listener. Also set `certificate_chain` and `private_key` in the same table |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, empty    | Web pages on other domains that can call Torii                                         |
| `torii.mcp.enabled`                                | `true`            | `/v1/mcp` route for AI agents                                                          |
| `torii.mcp.profile`                                | `read_only`       | Tools that agents can use: `read_only`, `writer` or `operator`                         |
| `torii.connect.enabled`                            | `true`            | IrohaConnect wallet sessions. Env: `CONNECT_ENABLED`                                   |
| `torii.webhooks_enabled`                           | `true`            | Webhook routes. Env: `TORII_WEBHOOKS_ENABLED`                                          |
| `torii.push.enabled`                               | `false`           | Mobile push notifications                                                              |
| `torii.iso_bridge.enabled`                         | `false`           | ISO 20022 payment messages. Env: `ISO_BRIDGE_ENABLED`                                  |
| `torii.zk_prover_enabled`                          | `true`            | Background proof checks for attachments. Env: `TORII_ZK_PROVER_ENABLED`                |
| `torii.transport.norito_rpc.stage`                 | `ga`              | Clients that can use Norito bodies. See [Norito](/reference/norito.md)                 |
| `torii.account_onboarding`                         | none              | Table that lets the node pay to create accounts                                        |
| `torii.faucet`                                     | none              | Table that sends test assets to new accounts                                           |

## Logger {#logger}

### `logger.level` {#param-logger-level}

_General_ logging verbosity (see [`logger.filter`](#param-logger-filter) for refined configuration).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

String, possible values:

- `TRACE`: All events, including low-level operations.
- `DEBUG`: Debug-level messages, useful for diagnostics.
- `INFO`: General informational messages.
- `WARN`: Warnings that indicate potential issues.
- `ERROR`: Errors that disrupt normal function but allow continued operation.

Choose the level that best suits your use case. Refer to [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) for additional details on how to use different log levels.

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

Refined log filters in addition to [`logger.level`](#param-logger-level). Allows to customize logging verbosity per-_target_.

<param-table type=string env=LOG_FILTER>
<template #type>

String, consists of one or more comma-separated directives. Each directive may have a corresponding maximum verbosity _level_ which enables (e.g., _selects for_) spans and events that match. Iroha considers less exclusive levels (like `trace` or `info`) to be more verbose than more exclusive levels (like `error` or `warn`).

At a high level, the syntax for directives consists of several parts:

```
target[span{field=value}]=level
```

For more details, see [`tracing-subscriber` documentation](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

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

`logger.filter` works _together_ with [`logger.level`](#param-logger-level) and neither one overwrites another one.

For example, if `logger.level` is set to `INFO` and `logger.filter` is set to `iroha_core=debug`, the resulting filter set will be `info,iroha_core=debug` (i.e. `info` for all modules, `debug` for `iroha_core`).

:::

### `logger.format` {#param-logger-format}

Logs format.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

String, possible values:

- `full`: The default formatter. This emits human-readable, single-line logs for each event that occurs, with the current span context displayed before the formatted representation of the event.
- `compact`: A variant of the default formatter, optimized for short line lengths. Fields from the current span context are appended to the fields of the formatted event, and span names are not shown; the verbosity level is abbreviated to a single character.
- `pretty`: Emits excessively pretty, multi-line logs, optimized for human readability. This is primarily intended to be used in local development and debugging, or for command-line applications, where automated analysis and compact storage of logs is less of a priority than readability and visual appeal.
- `json`: Outputs newline-delimited JSON logs. This is intended for production use with systems where structured logs are consumed as JSON by analysis and viewing tools. The JSON output is not optimized for human readability.

For more details and sample outputs, see [`tracing-subscriber` documentation](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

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

### `logger.terminal_colors` {#param-logger-terminal-colors}

Use ANSI colors in terminal output. `iroha3d` always replaces this value with its [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) option, so set the option instead.

## Kura {#kura}

_Kura_ is the persistent storage engine of Iroha (Japanese for _warehouse_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

At most N last blocks will be stored in memory.

Older blocks will be dropped from memory and loaded from the disk if they are needed.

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

Kura initialisation mode. `strict` is the normal and default mode: it validates canonical history, recovery artifacts, auxiliary indexes, and storage accounting before the node becomes active.

`fast` is an emergency degraded-service mode for restoring operational visibility when a complete startup audit would risk an outage. It requires storage previously initialized by `strict` and a current snapshot generation containing exactly five artifacts: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito`, and `snapshot.merkle.json`. A domain-separated operator signature binds the advertised payload digest and the bounded manifest; the manifest binds payload length, chain/network identity, terminal height/hash, SCCP policy hash, and bootstrap-lineage presence. Fast rejects bootstrap lineage and requires the same exact marker/count/tip boundary from durable Kura. First-release nodes accept exactly those five artifacts and reject every other artifact count or filename set.

Fast inventories those five names and metadata-binds the payload and Merkle files, but does not read, hash, parse, or decode their contents. It builds minimal World and SORA Nexus state from the signed manifest, maps the exact Kura hash prefix read-only, and leaves the snapshot World, block-hash array, transaction history, derived indexes, and durable recovery journals unopened. Merkle, canonical and semantic snapshot audits, historical block/finality/SCCP reconciliation, Sumeragi active-height recovery, merge and query journals, lane manifest/compliance sources, Kura-backed SoraFS archives, recursive storage accounting, and optional service reconcilers remain deferred. Local transaction admission, proposals, voting, canonical writes, and auxiliary producers remain disabled. Kura itself rejects writer startup and durable mutations; pipeline and FASTPQ persistence queues reject work immediately instead of retaining or encoding it. Kura read APIs also disable repair and durability-sync behavior: temporary sidecars are not promoted, missing lane artifacts are not published, and progress barriers are not fsynced. Sumeragi and transaction gossip are not launched. Torii exposes only health, liveness, readiness, peer, and configuration operations; API-version, status, metrics, and all ordinary state/history routes remain unavailable. Readiness stays unavailable until Strict restart.

Use `fast` only for an incident. Once service is stable, stop the node, restore `strict`, and restart so every deferred check and index rebuild runs before the peer produces blocks again. Fast mode does not require the deferred merge log and does not create, repair, truncate, or import canonical storage; unpublished suffixes and pending auxiliary recovery stages are ignored without being read or mutated, then left for Strict recovery. Imported hash-only snapshot lineage remains unavailable. A missing or invalid current snapshot fails immediately; Fast never falls back to an empty-world or historical replay rebuild.

<param-table default-value=strict>
<template #type>

String, possible values:

- `strict`: complete validation and normal block production
- `fast`: bounded emergency startup; the peer produces no blocks until a Strict restart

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

### Disk use and durability {#kura-durability}

| Setting                     | Default   | Purpose                                                                                                    |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0`       | Most disk space for block storage; `0` means no limit. Env: `KURA_MAX_DISK_USAGE_BYTES`                    |
| `kura.fsync_mode`           | `batched` | `batched` flushes writes to disk at an interval; `always` flushes after each write. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms`    | `50`      | Interval for `batched`. Env: `KURA_FSYNC_INTERVAL_MS`                                                      |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Flag to enable printing new blocks to console.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Boolean

</template>
</param-table>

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

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

The upper limit of the number of transactions waiting in the queue for a single user.

Use this option to apply throttling.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

The transaction will be dropped after this time if it is still in the queue.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Other queue limits {#queue-other}

| Setting                                 | Default | Purpose                                                                                      |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes`              | 128 MiB | Estimated memory for queued transactions                                                     |
| `queue.expired_cull_interval_ms`        | `1_000` | Time between checks for expired transactions                                                 |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Checked anonymous Parliament ballots that wait for a block. They do not use `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi is the [consensus](/blockchain/consensus.md) engine. The consensus mode, block cadence, committee and quorum come from genesis and the ledger. The settings here control only the local node.

### `sumeragi.role` {#param-sumeragi-role}

What the node does in consensus.

<param-table default-value=validator>
<template #type>

String, possible values:

- `validator`: takes part in building blocks and voting
- `observer`: receives blocks and does not vote

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Key safety {#sumeragi-key-safety}

A validator must never sign two different votes for the same step. These files prevent that after a restart. Do not restore them from a backup.

| Setting                                | Default                                                            | Purpose                                                                    |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir`                 | next to `kura.store_dir`, named `<name>-sumeragi-records`          | Record of what each consensus key signed. Must be outside `kura.store_dir` |
| `sumeragi.installation_log`            | next to `kura.store_dir`, named `<name>-sumeragi-installation.log` | Record of the keys installed on this node. Must be outside `records_dir`   |
| `sumeragi.retired_keys`                | empty                                                              | Old consensus keys after a rotation. Keep them in the list permanently     |
| `sumeragi.keys.allowed_algorithms`     | `["bls_normal", "ml-dsa"]`                                         | Accepted consensus key algorithms                                          |
| `sumeragi.keys.activation_lead_blocks` | `1`                                                                | Fewest blocks between publishing a new key and using it                    |
| `sumeragi.keys.overlap_grace_blocks`   | `8`                                                                | Blocks for which the old and the new key are both valid                    |

### Timing overrides {#sumeragi-timing}

The node chooses these values from the size of the committee. Set one only after you measure a problem. The node checks the complete set at startup.

| Setting                            | Up to 9 members | 10 or more members | Purpose                                             |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms`    | `2000`          | `3000`             | First time limit for a view                         |
| `sumeragi.view_timeout_max_ms`     | `30000`         | `30000`            | Longest time limit for a view                       |
| `sumeragi.rebroadcast_interval_ms` | `500`           | `1000`             | Time before a node sends its votes again            |
| `sumeragi.status_keepalive_ms`     | `5000`          | `5000`             | Time between status messages when idle              |
| `sumeragi.build_timeout_ms`        | `200`           | `200`              | Time for a leader to build a block                  |
| `sumeragi.fetch_retry_ms`          | `250`           | `500`              | Time before a missing block body is requested again |
| `sumeragi.sync_batch`              | `64`            | `64`               | Entries in one synchronization request              |
| `sumeragi.sync_retry_ms`           | `1000`          | `1000`             | Time before a synchronization request is repeated   |
| `sumeragi.max_observers`           | `64`            | `64`               | Observers that the node keeps track of              |

## SORA Nexus {#nexus}

`[nexus]` describes the lanes and data spaces of the network. Signed genesis fixes most of this section, so nodes with different values refuse to start. Change it only through the file that all nodes share. See [Lanes and data spaces](/blockchain/lanes-and-dataspaces.md).

| Setting                                  | Default    | Purpose                                                      |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, empty | Lanes at the start of the network                            |
| `nexus.dataspace_catalog`                | empty      | Data spaces besides `universal`                              |
| `nexus.routing_policy`                   | built-in   | Rules that send a transaction to a lane                      |
| `nexus.autoscale.enabled`                | `false`    | Add and remove lanes as load changes                         |
| `nexus.registry.manifest_directory`      | none       | Directory of lane manifest files                             |
| `nexus.compliance.enabled`               | `false`    | Check lane transactions against a policy                     |
| `nexus.storage.local_budget_bytes`       | none       | Total disk space for blocks, state snapshots and SoraFS data |

## SORA Nexus Atomic Private Settlement {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` limits the storage and the requests that one node uses for [private settlement](/get-started/atomic-private-settlement.md). These settings do not enable the feature and do not change what the chain accepts. On-chain policy decides that.

| Setting                                   | Default | Purpose                                                                      |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records`                     | `256`   | Encrypted settlement records kept on this node                               |
| `sidecar_max_total_bytes`                 | 3 GiB   | Total size of those records                                                  |
| `sidecar_max_unbound_records_per_sponsor` | `32`    | Records that one sponsor can hold before validators certify them             |
| `sidecar_max_unbound_bytes_per_sponsor`   | 384 MiB | Size of the records that one sponsor can hold before validators certify them |
| `max_inflight_requests`                   | `32`    | Requests of one kind that run at the same time                               |
| `max_inflight_requests_per_account`       | `8`     | Requests of one account that run at the same time                            |

## Snapshot {#snapshot}

This module is responsible for reading and writing snapshots of the [World State View](/blockchain/world#world-state-view-wsv).

Snapshots store a serialized checkpoint of the World State View so a peer can restart without replaying every block from Kura. Kura remains the durable block history and the source of truth for replay; snapshots are an acceleration path. On startup, Iroha checks snapshot metadata against the configured chain and the stored blocks before deciding whether to load a snapshot or fall back to replay.

::: tip Wipe Snapshots

In case if something is wrong with the snapshots system, and you want to start from a blank page (in terms of snapshots), you could remove the directory specified by [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

The mode the Snapshot system functions in.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

String, possible values:

- `read_write`: Iroha creates snapshots with a period specified by [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). On startup, Iroha reads an existing snapshot (if any) and verifies that it is up-to-date with the blocks storage.
- `readonly`: Similar to `read_write` but Iroha doesn't create any snapshots.
- `disabled`: Iroha neither creates new snapshots nor reads an existing one on startup.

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

Directory where to store snapshots. If you change `kura.store_dir` and leave this setting out, the node uses the `snapshot` directory inside it.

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

### Signing and size {#snapshot-signing}

| Setting                            | Default  | Purpose                                             |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key`     | node key | Key that signs new snapshots                        |
| `snapshot.verification_public_key` | node key | Key that checks a snapshot before the node loads it |
| `snapshot.max_payload_bytes`       | 1 GiB    | Largest snapshot that the node loads                |

## Telemetry {#telemetry}

`telemetry_profile` controls which measurements the node makes and which routes serve them. The `[telemetry]` section is separate and optional. It sends peer diagnostics to an external telemetry collector.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

String, possible values:

- `disabled`: no telemetry
- `operator`: metrics and status routes
- `extended`: `operator` plus slower, more detailed measurements
- `developer`: `operator` plus developer outputs
- `full`: everything that the build supports

</template>
</param-table>

::: code-group

```toml [Config File]
# "extended" also serves /metrics. The default, "operator", does not.
telemetry_profile = "extended"
```

```shell [Environment]
TELEMETRY_PROFILE=extended
```

:::

### `telemetry.url` {#param-telemetry-url}

The WebSocket URL of the telemetry collector. It must start with `ws://` or `wss://`.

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

The maximum exponent of 2 that is used for increasing delay between reconnections.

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

### Alerts and integrity {#telemetry-other}

| Setting                                                    | Default | Purpose                                                                |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | none    | Send alerts to a Telegram chat. Set both                               |
| `telemetry.telegram_min_level`                             | none    | Lowest level that causes an alert, such as `WARN`                      |
| `telemetry_integrity.enabled`                              | `true`  | Link exported records with hashes, so that a missing record is visible |
| `telemetry_integrity.state_dir`                            | none    | Directory that keeps the hash chain after a restart                    |

## Storage and Execution {#storage-and-execution}

| Setting                                                        | Default | Purpose                                                                                                          |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled`                                         | `false` | Move state that is not in frequent use to disk                                                                   |
| `tiered_state.cold_store_root`                                 | none    | Directory for that state                                                                                         |
| `pipeline.workers`                                             | `0`     | Threads that prepare transactions; `0` lets the node choose                                                      |
| `pipeline.parallel_apply`                                      | `true`  | Apply transactions without conflicts in parallel                                                                 |
| `concurrency.scheduler_max_threads`                            | `0`     | Most scheduler threads; `0` uses all processors. Env: `CONCURRENCY_SCHEDULER_MAX`                                |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true`  | Use hardware acceleration when it is available. Results are the same without it                                  |
| `accel.max_gpus`                                               | none    | Most GPUs that the node uses; `0` uses none                                                                      |
| `norito.max_archive_len`                                       | 1 GiB   | Largest Norito archive that the node reads. Env: `NORITO_MAX_ARCHIVE_LEN`                                        |
| `crypto.sm_intrinsics`                                         | `auto`  | Processor instructions for SM algorithms: `auto`, `force-enable` or `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

The algorithms that accounts can sign with come from genesis, not from `[crypto]`.

## Network Time {#nts}

`[nts]` compares the clocks of peers. It does not change consensus or block timestamps.

| Setting                  | Default | Purpose                                                                                                            |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Time between clock samples                                                                                         |
| `nts.max_offset_ms`      | `1_000` | Clock difference at which the node reports a problem. Env: `NTS_MAX_OFFSET_MS`                                     |
| `nts.enforcement_mode`   | `warn`  | `warn` logs a problem; `reject` also refuses transactions that depend on network time. Env: `NTS_ENFORCEMENT_MODE` |

## Service Sections {#services}

Each of these sections configures one optional service. Follow the link for the settings that the service needs.

| Section                  | Default                               | Purpose                                                  | More information                                                                                                                                                 |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]`               | Off                                   | File storage, pinning and gateway                        | [SoraFS](/blockchain/sora-nexus-services.md#sorafs)                                                                                                              |
| `[soracloud_runtime]`    | No on/off setting; follows the ledger | Hosted applications and Inrou virtual machines           | [Soracloud](/blockchain/sora-nexus-services.md#soracloud)                                                                                                        |
| `[streaming]`            | On                                    | Keys and session files for Norito streaming              | [Norito Streaming](/reference/norito.md#norito-streaming)                                                                                                        |
| `[gov]`                  | Fixed by genesis                      | Voting assets, bonds, committee sizes and voting periods | [Governance](/blockchain/governance.md)                                                                                                                          |
| `[oracle]`               | Fixed by genesis                      | Oracle rewards, penalties and approval counts            | [Configuration source](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs)      |
| `[confidential]`, `[zk]` | `confidential.enabled` sets it        | Private assets and proof checks                          | [Anonymous transactions](/blockchain/anonymous-transactions.md)                                                                                                  |
| `[fraud_monitoring]`     | Off without endpoints                 | External risk assessment services                        | [Fraud monitoring](/guide/security/fraud-monitoring.md)                                                                                                          |
| `[sccp]`                 | On                                    | Keeper for cross-chain clients                           | [Configuration source](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` is off                      | Compute calls and content routes                         | [Configuration source](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs)      |
