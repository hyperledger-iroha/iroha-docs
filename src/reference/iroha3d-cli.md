# `iroha3d` CLI

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

`iroha3d` is the standard Iroha 3 peer daemon. The Cargo package is named `irohad`, so invoke the binary from a source checkout with:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

This page lists the options that operators use to start, check, and recover a node.

For the public Taira testnet, the release image uses `iroha3d_taira`. It accepts the same CLI but additionally enforces the canonical Taira chain, validator, storage, and runtime-signer profile. Validate a Taira configuration without opening runtime credentials like this:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Use the operator-rendered form of the canonical Taira profile; the checked-in template still contains deployment placeholders. Do not substitute the generic SORA Nexus or production SoraFS settings when testing against Taira.

## `--config` {#arg-config}

- **Type:** file path
- **Alias:** `-c`

Path to the [peer configuration](/reference/peer-config/index.md).

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **Type:** file path

Optional genesis manifest JSON used for consensus validation.

## `--check-config` {#arg-check-config}

Validate the resolved configuration and available genesis material, then exit without binding network sockets. The daemon prints `Ready` when the configuration and genesis are valid, or `Pending` when the configuration is valid but the genesis block is not available locally. As on a real start, a missing SoraNet transport or streaming identity is created first.

Add `--json` to print the compatibility values of the build and configuration as one JSON object.

## `--check-storage` {#arg-check-storage}

- **Type:** flag
- **Conflicts with:** `--check-config`

Read the block store of a stopped node without changing it, print the newest stored block as one JSON object, and exit with an error when a block cannot be read. The check refuses a store that a running node owns.

## `--check-replay` {#arg-check-replay}

- **Type:** flag
- **Conflicts with:** `--check-config`, `--check-storage`

Copy the store of a stopped node into a temporary directory, restore the newest snapshot there, and execute every later block again. The command prints the result as one JSON object and exits with an error when a block does not reproduce its certified result. Run it with a new `iroha3d` build before you upgrade a node.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **Type:** flag

State that the consensus keys of this node have never signed for this chain. Sumeragi keeps a safety record for each key and signs nothing until it knows that the record was not lost. Pass this flag once, at the first start of a new key. Never pass it after a data loss.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **Type:** flag
- **Conflicts with:** `--sumeragi-assert-fresh-key` and the check options

Set the restored safety records aside, so that the node checks its history with other validators before it signs. Pass this flag once after you restore or clone a disk image that contains the records, or when you are not sure. Restore at most `f` validators of a `3f + 1` committee at a time.

## Runtime checkpoints

A checkpoint package lets a new node start from a recent state instead of executing the whole chain.

- `--receive-runtime-checkpoint-from <URL>` downloads a package from the Torii address of another node, verifies it, and replays the next block on a copy.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` selects a new private directory for the package.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` supplies the API token when the other node requires one.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` creates a package from a checkpoint that this node retained.

These commands do not start the node.

## `--trace-config` {#arg-trace-config}

- **Type:** flag
- **Environment:** `TRACE_CONFIG`

Enable trace logs while configuration layers are read and parsed.

## `--config-blake3` {#arg-config-blake3}

- **Type:** 64-digit hexadecimal BLAKE3 digest
- **Requires:** `--config`

Require the configuration file bytes to match the supplied digest. An integrity-bound file must be flattened; it cannot contain `extends`.

## `--terminal-colors` {#arg-terminal-colors}

- **Type:** Boolean, passed as `--terminal-colors=true` or `--terminal-colors=false`
- **Default:** terminal capability detection
- **Environment:** `TERMINAL_COLORS`

Control ANSI-colored output.

## `--language` {#arg-language}

- **Type:** string

Override the system language used for daemon messages.

## `--sora` {#arg-sora}

- **Type:** flag
- **Environment:** `IROHA_SORA_PROFILE`

Enable the SORA Nexus profile used by SoraFS, the SoraNet handshake, and multi-lane consensus. A SORA Nexus topology that you configure explicitly is kept. The Taira launcher is always invoked with this flag.

## FastPQ overrides

`--fastpq-execution-mode <MODE>` and `--fastpq-poseidon-mode <MODE>` accept only `cpu` or `gpu`. The remaining options override telemetry labels:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

For example:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## Offline exports and rehearsals

These options serve network operators and auditors. None of them starts the node. Except where the table says otherwise, they run with `--check-replay`, which works on a copy of the store of a stopped node.

| Option | Result |
| --- | --- |
| `--export-taira-history` | the Taira replay index and the original blocks, in a new private directory |
| `--attest-runtime-floor <HEIGHT>` | one signed statement about a retained checkpoint; it is a separate action and cannot run with `--check-replay` |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | runs a signed SoraFS repair transaction on the temporary state |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | runs scheduled Taira changes on the temporary state with throwaway keys |
| `--recover-stock-row`, `--stock-row-output` | the public proof of one Stock session |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | an inspection package for a SoraFS authority upgrade |
| `--world-payout-export-request`, `--world-payout-export-output` | an existing fee record with the state and finality proofs that support it |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | the original Ironwood state records, for the operator only |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | a trust anchor or a proof made from certified fee records |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | with `--check-config`, checks that the account can deploy SoraCloud services after genesis |

A rehearsal discards its changes. It signs no block and publishes nothing.

## Generated help

This is the complete help of the pinned `iroha3d` build:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

To inspect the help for your own checkout, run:

```shell
iroha3d --help
```
