# Working with Iroha Binaries

The Iroha 3 operator workflow revolves around four primary binaries:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) for running a peer daemon
- `iroha3d_taira` for the canonical Taira validator launcher
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli) for CLI and operator commands
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) for keys, genesis, localnets, and profiles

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

Follow [Launch Iroha 3](/get-started/launch-iroha.md) to build and run four validators with matching binaries in Docker.

## Which Binary Should I Use?

- Use `iroha3d` when you are starting or operating peers outside the public
  Taira validator release.
- Use `iroha3d_taira --sora` only for a canonical Taira validator deployment;
  it enforces Taira's chain, storage, and runtime-signer profile.
- Use `iroha` when you need to query the ledger, submit transactions, or inspect operator endpoints.
- Use `kagami` when you need keys, genesis manifests, profile bundles, or localnet assets.
