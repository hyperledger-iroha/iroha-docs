# Working with Iroha Binaries

This page explains what each Iroha program does and how to build and run it.

The Iroha 3 operator workflow revolves around four primary binaries:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) for running a peer daemon
- `iroha3d_taira` for the canonical Taira validator launcher
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) for CLI and operator commands
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) for keys, genesis, localnets, and profiles

The repository also contains tools for specific tasks:

| Binary          | Purpose                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi`        | Manage [Kotodama packages](/guide/tutorials/musubi.md)                              |
| `koto`          | Compile and test Kotodama contracts, and serve editor language support              |
| `iroha_monitor` | Watch several peers from a terminal                                                 |
| `izanami`       | Run [chaos tests](/guide/advanced/chaos-testing.md) against a network of test peers |

## Build from Source

From the upstream workspace root:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

The release binaries are then available in `target/release/`.

Build `kagami` and `iroha3d` from the same checkout. `kagami localnet up` runs
the `iroha3d` binary beside it and refuses one from a different source.

To inspect the command surface:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Run Directly from the Repository

If you do not want to install anything globally, use `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Image

The upstream workspace uses `kagami localnet generate` and `kagami docker` to
generate Docker Compose files that match the checked-out code. The image must
be built from the same Git revision as Kagami. Build one with a local tag:

```bash
docker build -t hyperledger/iroha:dev .
```

Run the CLI in a container:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Run Kagami in a container:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

For peer startup, generate a localnet and Compose file first:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

The files in `./localnet` contain private keys. The user ID that runs the
daemon in the container must own the node directories. On Linux,
`scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` prepares a
project with the correct ownership.

Follow [Launch Iroha 3](/get-started/launch-iroha.md#docker-kit) to build and run four validators with matching binaries in Docker.

If you do not need containers, `kagami localnet up` starts and manages a
four-validator network directly.

## Which Binary Should I Use?

- Use `iroha3d` when you are starting or operating peers outside the public
  Taira validator release.
- Use `iroha3d_taira --sora` only for a canonical Taira validator deployment;
  it enforces Taira's chain, storage, and runtime-signer profile. It runs on
  Unix systems only.
- Use `iroha` when you need to query the ledger, submit transactions, or inspect operator endpoints.
- Use `kagami` when you need keys, genesis manifests, profile bundles, or localnet assets.
