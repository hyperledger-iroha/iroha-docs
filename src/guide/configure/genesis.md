# Genesis

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

Genesis defines the initial chain state. The editable source is a JSON manifest, and an Iroha 3 node consumes a signed Norito file. The hash of that signed file's block is the network ID, so two networks with different genesis files are different networks even if they use the same chain ID.

::: details Default genesis source template (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## Files

The upstream repository ships an incomplete source template at `defaults/genesis.template.json`. A `.template.json` file cannot be validated, signed, or used by a node. Kagami-generated networks write a complete manifest and the signed file into the output directory:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Both `kagami localnet generate` and `kagami network create` write these files:

| File                       | Contents                                                | Who needs it                            |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json`             | Editable manifest                                       | The person who creates the network      |
| `genesis.signed.nrt`       | Signed genesis block                                    | Every node                              |
| `genesis.expected_hash`    | Network ID, on one line                                 | Every node and every client             |
| `genesis.public_key`       | Key that verifies the genesis signature                 | Every node, through `[genesis]`         |
| `nexus-amx-context.v1.bin` | SORA Nexus settings that the signature covers                | Every node, for readable error messages |
| `genesis.private_key`      | Signing key, in `secrets/` for `network create`         | Nobody but the creator; keep it offline |

The generated `README.md` in that directory records the exact files and launch commands for the selected profile.

## Peer Configuration

Peers point at the signed genesis file in the `[genesis]` section. For a network made with `kagami network create`, this section is in the shared `network.toml`:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

Use `expected_hash = "hash:..."` to write the value in the file itself. A node that has the wrong genesis file refuses to start.

All peers in the network must agree on the signed genesis file, its expected hash, and the genesis public key.

## What Genesis Fixes

Genesis runs once, as block 1. It contains:

- the chain ID and the consensus mode, `permissioned` or `npos`
- the first validators, with a proof of possession for each key
- the block cadence, which cannot change later
- the first accounts, assets, permissions, and on-chain parameters
- a commitment to the consensus settings in each node's `nexus`, `gov`, and `oracle` configuration

The validator list must contain exactly `3f + 1` peers, from 4 to 31. See [Configuration and Management](/guide/configure/overview.md) for how a node checks its own file against signed genesis.

## Signing Genesis

If you edit a manifest manually, validate and sign it before starting peers:

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` names one validator's owner-only node file. Pass it so that the signature covers the settings your nodes use. The file must not use `extends`. Write to a new directory, because Kagami refuses to replace a `genesis.expected_hash` that holds a different ID. Copy all three output files to every node, and give `genesis.expected_hash` to clients. Each signature carries a creation time, so signing the same manifest again creates a new network ID.

`GENESIS_PRIVATE_KEY_FILE` must be an owner-held mode-`0600`, single-link regular file containing one canonical private-key multihash and a final newline. Kagami rejects symbolic links and never accepts a raw genesis private key on the command line.

In both consensus modes, the manifest must list the validators with a proof of possession for each key. `kagami localnet generate` and `kagami network create` handle those details automatically.

## Recommitting Genesis

A peer only commits genesis when its storage is empty. To test a new genesis, stop the peers and generate a new localnet in a fresh directory. Do not delete only the state directory: a generated validator can assert that its key is new only once, and it refuses to start with an empty history after that.

You cannot replace genesis on a running network. A different signed genesis is a different network, and its nodes reject the old network's blocks and connections.
