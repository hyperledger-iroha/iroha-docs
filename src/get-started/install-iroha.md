# Install Iroha 3

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

This page covers the current installation workflow for the Iroha 3 toolchain
and binaries using the upstream `hyperledger-iroha/iroha` workspace.

Use the Rust instructions below for a native installation. To run four validators with Docker, start with [Launch Iroha 3](/get-started/launch-iroha.md#docker-kit).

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
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Run `make doctor` in the checkout to list anything that is missing, with the
command that installs it.

### Optional Nix development shell

If you use Nix, open the shell from the repository root. Fenix supplies stable Rust, which can differ from the version in `rust-toolchain.toml`. This command leaves `flake.lock` untouched, so unlocked inputs can change between runs.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

To add a tool, find `devShells.default` in [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). Under `nativeBuildInputs`, put `jq` on its own line after `pkg-config`. Run `exit`, reopen the shell and check `jq --version`.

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
iroha3d_taira --help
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
