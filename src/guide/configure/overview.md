# Configuration and Management

Iroha configuration has three authoritative layers:

- **signed genesis**, which fixes the chain identity, the first validators, and
  the consensus settings every peer must share
- **local peer and client configuration**, stored in TOML files and read at
  process startup
- **on-chain configuration**, changed by transactions through
  [`SetParameter`](/blockchain/instructions.md#setparameter)

Use local configuration for node identity, addresses, logging, storage, and
client signing keys. Use on-chain configuration for values that must be agreed
by the network and replayed deterministically.

Production behavior must come from these configuration layers. `iroha3d` does
not read configuration values from environment variables when you pass
`--config`. Client programs do accept a few
[environment overrides](/guide/configure/client-configuration.md#environment-overrides).

## What Goes in a Node File

A node file needs only the values that differ between nodes. `kagami node init`
writes a complete one:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` loads another TOML file first. Values in the current file win.
- `data_dir` is the node's directory. Private keys are read from
  `<data_dir>/secrets/`, and ledger state is stored under `<data_dir>/state/`.
- `network.toml` is the same file on every node. `kagami network create` writes
  it with the chain ID, the validator roster, the genesis settings, and every
  setting that signed genesis fixes.

Everything else has a default. Unknown keys are rejected, so a misspelled
setting stops the node instead of being ignored.

<FlowScene name="configLayers">

1. The node starts from the defaults that are built into `iroha3d`.
2. `network.toml` adds the values that every node shares.
3. `config.toml` adds the values of this node and wins over both.
4. The node compares the result with signed genesis.
5. If they agree, the node starts. If they do not, it refuses and names the
   difference.

</FlowScene>

## Settings Fixed by Genesis

Signed genesis fixes `chain` and the consensus settings in the `nexus`, `gov`,
and `oracle` sections. If a node's file sets one of them to a different value,
the node refuses to start. Block cadence and the consensus mode also come from
genesis; there is no node setting for either.

Check a file before you start the node:

```bash
iroha3d --config node/config.toml --check-config
```

When `nexus-amx-context.v1.bin` is next to the signed genesis file, the report
names each `nexus` field that differs and shows both values:

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## Changing Settings

| To change                                   | Do this                                                                                                    |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Addresses, storage, logging, queues         | Edit the node file, run `--check-config`, and restart that node                                            |
| On-chain parameters                         | Submit [`SetParameter`](/blockchain/instructions.md#setparameter) from an account with `CanSetParameters` |
| Chain ID, genesis validators, block cadence | Create a new network with a new signed genesis                                                             |

The main configuration entry points are:

- [Genesis](/guide/configure/genesis.md)
- [Client configuration](/guide/configure/client-configuration.md)
- [Keys for network deployment](/guide/configure/keys-for-network-deployment.md)
- [Peer management](/guide/configure/peer-management.md)
- [Running on bare metal](/guide/advanced/running-iroha-on-bare-metal.md)
- [Peer configuration reference](/reference/peer-config/index.md)
