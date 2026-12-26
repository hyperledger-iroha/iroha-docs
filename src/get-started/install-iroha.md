# Install Iroha 3

This page covers the current installation workflow for the Iroha 3 toolchain
and binaries using the upstream `hyperledger-iroha/iroha` workspace.

## 1. Prerequisites

Install these first:

- [rustup](https://www.rust-lang.org/tools/install), so the pinned
  `rust-toolchain.toml` toolchain (`1.99.1`) is installed automatically
- `git`
- optionally, Docker with Compose v2 on Linux for the containerized local
  network
- optionally, Python 3.11 or newer and
  [ripgrep](https://github.com/BurntSushi/ripgrep) for contributor checks

## 2. Clone the Workspace

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Run `make doctor` in the checkout to list anything that is missing, with the
command that installs it.

## 3. Build the Workspace

Build the daemon, the command-line client, and the network tool together, then
put them on your `PATH`:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` starts and checks the `iroha3d` that sits beside it, so build both from
the same checkout.

For contract packages, also build the Kotodama tools:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

For optimized binaries, add `--release` and use `target/release` instead:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

The resulting binaries are written to `target/debug/` or `target/release/`.

`cargo build --workspace` compiles every crate and takes about 20 minutes. You
only need it when you work on Iroha itself.

## 4. Verify the Installed Tools

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

The binaries you will usually use are:

| Binary | Use it to |
| --- | --- |
| `iroha3d` | run a peer |
| `iroha3d_taira` | run a Taira validator with its fixed network layout |
| `iroha` | read the ledger, submit transactions, and query operator endpoints |
| `kagami` | start local networks, deploy contracts, and create keys and genesis |
| `musubi` | build, test, deploy, and call Kotodama contract packages |
| `koto` | check, compile, test, and format standalone Kotodama source files |

## 5. Optional Localnet and Docker Path

Kagami creates local networks that match the checked-out code:

- `kagami localnet up` starts and manages a four-validator network for you
- `kagami localnet generate` writes the peer configs, signed genesis, client
  config, and start and stop scripts to a directory you choose
- `kagami docker` writes a Docker Compose file for a generated directory

Continue with [Launch Iroha 3](/get-started/launch-iroha.md).
