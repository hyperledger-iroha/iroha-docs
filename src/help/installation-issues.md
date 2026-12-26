# Troubleshooting Installation Issues

This section offers troubleshooting tips for Iroha 3 installation. If the
issue you are experiencing is not described here,
contact us via [Telegram](https://t.me/hyperledgeriroha).

## Quick checks

Most installation failures come from one of four places:

- a Rust toolchain older than the version pinned by the upstream workspace
- `cargo` or `rustc` resolving to a different installation than `rustup`
- missing system build tools such as a C compiler, `pkg-config`, or CMake
- stale generated snippets or local build artifacts after changing source
  revisions

From the Iroha source checkout, start with:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

If `cargo metadata` fails, fix the local toolchain before running
`pnpm refresh:iroha --source /path/to/iroha`, because the refresh can invoke
Kagami to generate the current data-model schema.

## Troubleshooting Rust Toolchain

Sometimes, things don’t go as planned. Especially if you had `rust` on your
system a while ago, but didn’t upgrade. A similar problem can occur in
Python: XKCD has a famous example of what that might look like:

<div class="flex justify-center">

![Python environment troubleshooting comic](/img/install-troubles.png)

</div>

### Check Rust version

The workspace pins Rust 1.99.1 in `rust-toolchain.toml`. Run these commands
from the Iroha checkout to install and verify that version.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

If a different version is active, check `RUSTUP_TOOLCHAIN` and the output of
`rustup override list`.

## Troubleshooting Python toolchain

When you install the Python Wheel package using pip during [Python client setup](/guide/tutorials/python.md), you may encounter an error like:
`iroha_python-*.whl is not a supported wheel on this platform`.

This error means that the wheel does not fit your system, or that pip is too old to
recognize it. Check that you have Python 3.10 or later, and that the wheel was built
for your operating system and CPU type. If you copied the wheel from another machine,
build it again on this one.

If both match, update `pip` in the active virtual environment.

```bash
python -m pip install --upgrade pip
```

If the issue persists, please [contact us](/help/) and report the outputs.

```bash
python --version
python -m pip --version
```
