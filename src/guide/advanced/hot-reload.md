# Hot Reload Iroha in a Docker Container

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

Use hot reload only for local debugging. For normal local development, prefer
rebuilding the image or restarting the generated Docker Compose stack from a
fresh Kagami bundle.

Follow [Launch Iroha 3](/get-started/launch-iroha.md#docker-kit) to build and run four validators with matching binaries in Docker.

## Replace the Peer Binary

Build a Linux daemon binary from the upstream workspace. The target must match the
image's CPU type and C library, for example:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Copy it into a running peer container, then restart that container:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

All peers must run the same Iroha revision. Peers with a different protocol or
execution policy refuse to connect to each other.

Use `docker ps` to confirm the container name. In the generated stack the peer
containers are defined by `./docker-compose.yml`.

## Recommit Genesis in a Disposable Network

A peer commits genesis only when its storage is empty. For a disposable Docker
network, stop the stack, delete the old bundle with its state, generate a new
bundle, and start again:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

This deletes the ledger of the old network. Keep the Compose file outside the
bundle directory, as shown. `kagami docker` supports BLS-normal validators only,
which is the default for `localnet generate`.

Do not replace genesis on a network whose state must be preserved.

## Use Custom Configuration

Peer configuration is TOML. The generated bundle has one file per peer,
`peer0.toml` to `peer3.toml`. The Compose file embeds each one, together with its
hash, and mounts the peer's keys and state from `./localnet/nodes/`.

To change a setting, edit the peer file in `./localnet`, run `kagami docker` again
with `--force`, and start the stack again. Do not edit the copy inside a
container. Keep the generated files together: a node refuses a configuration that
does not match its signed genesis.
