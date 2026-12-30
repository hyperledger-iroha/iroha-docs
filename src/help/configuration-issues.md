# Troubleshooting Configuration Issues

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

Let the daemon check the configuration first. It reports the first problem and
does not start the node:

```bash
iroha3d --config node/config.toml --check-config
```

Validate the resolved configuration and available genesis material, then exit
without binding network sockets. The daemon prints `Ready` when the
configuration and genesis are valid, or `Pending` when the configuration is
valid but the genesis block is not available locally. As on a real start, a
missing SoraNet transport or streaming identity is created first.

[Check the keys](./overview.md#check-the-keys)

An idle chain produces no empty blocks. If work is queued, check validator load, clocks and connectivity. Expiry uses the shorter of the signed lifetime and the queue limit. A client timeout can precede expiry. Check the original hash before retrying.

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Outdated genesis on a Docker Compose setup

When you are using the Docker Compose version of Iroha, you might encounter
the issue of one of the peer containers failing with the
`Error occurred while reading genesis block` or `Signed genesis policy mismatch`
error. This usually means the peer, signed genesis file, and generated
configuration were produced by different Iroha revisions or by different Kagami
runs.

Check the failure with these steps:

1. Use `docker ps` to check the current containers. Depending on the
   generated profile, you will usually see `hyperledger/iroha:dev`
   containers. The default Docker Compose profile contains four peer
   containers, although your generated `docker-compose.yml` may differ.

2. Check the logs and look for one of these errors. If you started your
   Iroha in daemon mode with `docker compose up -d`, use
   `docker compose logs` command.

The way to troubleshoot such an issue depends on the use of Iroha. If this is a
basic demo and you do not need to preserve peer data, stop the stack, delete the
old bundle with its state, and generate a matching one with Kagami. Build the
image and Kagami from the same Iroha revision:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

Then restart, and use the regenerated `./localnet/client.toml`.

If you need to keep the ledger, do not touch the genesis files. Put back the exact
`genesis.signed.nrt`, `genesis.expected_hash`, and peer configuration that the
network was created with, and start the peer again. Do not delete its `state`
directory.

Follow [Launch Iroha 3](/get-started/launch-iroha.md#docker-kit) to build and run four validators with matching binaries in Docker.

From the kit directory, run `python3 poc.py logs` to inspect the validator logs.

Use `python3 poc.py down` and `python3 poc.py up` to restart the same network. Keep `state/` together with its four Docker volumes.

::: info

You cannot replace genesis on a live network. A different signed genesis creates a
different network.

:::

## Signed Genesis Policy Mismatch

This error means that a consensus setting in the node file differs from the value
in signed genesis. Ask the node which one:

```bash
iroha3d --config node/config.toml --check-config
```

If `nexus-amx-context.v1.bin` is next to the signed genesis file, the report names
each `nexus` field that differs. Restore the shared `network.toml` that came with
the network. If the report names no `nexus` field, check `chain`, `gov`, and
`oracle`.

## Unknown Parameters

`iroha3d` rejects keys that it does not know. Fix the spelling or remove the key.
To see which file supplied each value, add `--trace-config`.

## Multihash Format of Private and Public Keys

If you look at the
[client configuration](/guide/configure/client-configuration.md), you will
notice that the keys there are given in
[multi-hash format](https://github.com/multiformats/multihash).

Copy a key exactly as Kagami or the CLI printed it. The first characters name the
algorithm and the length of the key, so do not remove them:

| Prefix   | Public key algorithm |
| -------- | -------------------- |
| `ed0120` | Ed25519              |
| `ea0130` | BLS-normal           |

These mistakes are the most common:

- **Decoding the string yourself.** Pass the text to the SDK's key parser. The hex
  digits after the prefix are the raw key, but the parser needs the prefix.
- **Mixing up the two keys.** A private key has a different prefix from the public
  key of the same algorithm.
- **Using keys that do not belong together.** Clients and nodes compare the two
  keys when they load the configuration, and refuse to start if they do not match.

A parser accepts any well-formed key. It cannot tell you that a key belongs to a
different account. If the keys load but transactions are rejected, check that the
account is registered on this network.
