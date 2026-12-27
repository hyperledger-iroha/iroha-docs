# Hot Reload Iroha in a Docker Container

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

Use hot reload only for local debugging. For normal local development, prefer
rebuilding the image or restarting the generated Docker Compose stack from a
fresh Kagami bundle.

## Replace the Peer Binary

Build a Linux-compatible daemon binary from the upstream workspace:

```bash
cargo build --release -p irohad --bin iroha3d --target x86_64-unknown-linux-musl
```

Copy it into a running peer container, then restart that container:

```bash
docker cp target/x86_64-unknown-linux-musl/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Use `docker ps` to confirm the container name. In the generated stack the peer
containers are defined by `./docker-compose.yml`.

## Recommit Genesis in a Disposable Network

A peer commits genesis only when its storage is empty. For a disposable Docker
network, stop the stack, remove generated state, regenerate or replace the
signed genesis bundle, and start again:

```bash
docker compose -f ./docker-compose.yml down
kagami localnet --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Do not replace genesis on a network whose state must be preserved.

## Use Custom Configuration

Current peer configuration is TOML. Bind mount or copy the generated
`config.toml`, `genesis.signed.nrt`, and related key files into the container
paths expected by the image, then restart the peer. Keep the generated files
together; mixing files from different Kagami runs can produce deserialization or
consensus failures.
