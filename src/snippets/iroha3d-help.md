```text
Complete command-line arguments for the Iroha server

Usage: iroha3d [OPTIONS]

Options:
  -c, --config <PATH>
          Path to the configuration file

      --genesis-manifest-json <PATH>
          Optional path to genesis manifest JSON for consensus validation

      --check-config
          Validate configuration and available genesis, then exit without binding network sockets.

          The runtime-only secrets under `<data_dir>/secrets/` (runtime signer and beacon credential) are never opened; the key files the configuration names are read by the parser after their custody checks. As on a real start, a missing node-local `SoraNet` transport or streaming identity is created first.

      --json
          With `--check-config`, print this build's and configuration's compatibility values as one Norito JSON object instead of the `Ready`/`Pending` line

      --check-storage
          Inspect the stopped node's Kura store read-only with this build's decoders, print its durable tip as one Norito JSON object and exit nonzero when a block cannot be read.

          Takes the Kura store-root lock, so it refuses a store a running node owns. It never mutates the store and never opens runtime-only secrets (the configuration is parsed as for `--check-config`). Whether this build restores the node's snapshot and reproduces its blocks is `--check-replay`'s check.

      --check-replay
          Replay a copy of the stopped node's store with this build, print the result as one Norito JSON object and exit nonzero when a block does not reproduce its certified result or the store lacks a block body the replay needs.

          Opens the store read-only and takes its store-root lock as `--check-storage` does, copies its blocks into a temporary directory, restores the newest snapshot there (or re-executes signed genesis) and re-executes every later block. It never writes the store, the snapshot directory or the tiered-state directory, and never opens runtime-only secrets.

      --export-taira-history <NEW_DIRECTORY>
          Export the restored Taira replay index and original Kura frames into a new private directory after a matched offline replay from the migration snapshot

      --attest-runtime-floor <HEIGHT>
          Restore the exact retained checkpoint at HEIGHT and reproduce the stopped store's certified suffix before signing one startup-floor statement as Norito JSON.

          This explicit signing action is separate from `--check-replay`, which never signs. It starts no live node or runtime-provider service and writes no original chain State.

      --export-runtime-checkpoint <HEIGHT>
          After matched replay, export an existing checkpoint at H with certified prefix rows, full signed genesis and H+1. The fresh output contains no transaction bodies 2..=H

      --receive-runtime-checkpoint-from <URL>
          Receive an immutable checkpoint package from a Torii origin, then authenticate its complete State and replay H+1 on a copy using this configuration's pinned genesis

      --runtime-checkpoint-api-token-file <PRIVATE_FILE>
          Optional owner-private API-token file for the receive endpoint's additional token gate

      --runtime-checkpoint-output <NEW_DIRECTORY>
          Fresh private output outside node/configuration stores for a transferable checkpoint

      --rehearse-sorafs-repair <SIGNED_TRANSACTION>
          After successful `--check-replay`, execute this canonical signed repair transaction on the temporary State and discard its entire overlay. Never signs or publishes a block

      --repair-execution-time-ms <UNIX_MS>
          Exact proposed execution time for the finite signed repair transaction rehearsal

      --rehearse-taira-activation <POOL_JSON>
          After successful `--check-replay`, schedule and activate the exact Taira Time and Ironwood change set on the temporary State, bootstrap the pool in this JSON file, and discard the overlay. Uses throwaway keys; never reads a validator key for it, signs or publishes a block

      --rehearse-taira-sponsor-stage <PUBLIC_STAGE_JSON>
          Exercise an unsigned native sponsor Stage input before and after the discarded activation

      --rehearse-taira-keyed-state
          After successful `--check-replay`, schedule and activate Taira's two keyed State change sets on the temporary State, capture the complete keyed State twice, and discard the overlay. Reports each step's outcome or lapse reason, the keyed root, the schema digest, both capture times and the peak bytes charged to this node's pools. Uses throwaway keys; never reads a validator key for it, signs or publishes a block

      --recover-stock-row <HEIGHT:SESSION_HEX>
          Recover one public Stock session proof from its exact re-executed height. Requires a complete matched replay and an earlier starting point

      --stock-row-output <NEW_DIRECTORY>
          Fresh private directory for the recovered public row outside node and config stores

      --runtime-addition-review-request <REQUEST_JSON>
          After matched `--check-replay`, inspect SoraFS authority upgrade inputs at the exact historical cut asserted by this closed JSON request. Inspect only: no draft or signing

      --runtime-addition-review-output <NEW_DIRECTORY>
          New private directory for the historical inspection package (64 MiB maximum). Existing destinations and paths under node stores or the configuration directory refuse. `manifest.json` is published last; a package without it is incomplete

      --world-payout-export-request <REQUEST_JSON>
          After matched `--check-replay`, export an existing Fee row, complete native World and contiguous original finality suffix selected by this closed public JSON request. Never creates a payout, signs or publishes State. Normal config key parsing is unchanged

      --world-payout-export-output <NEW_DIRECTORY>
          Fresh private output directory outside node/config stores. Manifest is published last

      --ironwood-context-export-request <REQUEST_JSON>
          Retain operator-only Ironwood State originals after a complete matched replay at C

      --ironwood-context-export-output <NEW_DIRECTORY>
          Fresh restricted directory under the original operator's private evidence parent

      --fee-evidence-anchor-range <OPENING:CLOSING>
          On an independently trusted store, export trust-anchor.nrt for these inclusive heights. Pin its SHA-256 independently before obtaining a proof from another store

      --fee-evidence-anchor <TRUST_ANCHOR>
          Export proof.nrt from original certified fee records using this independent anchor. A period that exceeds one window continues in proof-2.nrt, proof-3.nrt and so on

      --fee-evidence-anchor-sha256 <SHA256>
          Lowercase SHA-256 obtained from the independently trusted anchor producer

      --fee-evidence-output <NEW_DIRECTORY>
          Fresh absolute directory under a private parent outside all node and configuration stores

      --require-genesis-inrou-deployment-authority <ACCOUNT_ID>
          Require this registered account to retain `SoraCloud` deployment authority after executing the exact signed genesis during offline validation

      --trace-config
          Enables trace logs of configuration reading & parsing.

          Might be useful for configuration troubleshooting.

          [env: TRACE_CONFIG=]

      --config-blake3 <HEX>
          Require the configuration file bytes to match this lowercase or uppercase 64-digit BLAKE3 digest.

          Integrity-bound files are parsed from the exact bytes that were hashed and must be flattened (the `extends` directive is not accepted).

      --sumeragi-assert-fresh-key
          Assert, at this boot only, that the node's consensus keys never signed for this chain.

          Sumeragi keeps a safety record per key; without one it signs nothing until it has proof that its record was not lost. Pass this once, at the first boot of a new key, and never after a data loss.

      --sumeragi-storage-restored
          Quarantine this node's Sumeragi safety records at this boot only, after an uncertain restoration (Sumeragi spec §7.4 rule 5).

          Before the record store opens, the records directory is durably renamed aside (`<name>.quarantined-<k>`, never read again) and the installation log is kept, so every key anchors again through probes of `2f + 1` other validators before it signs. Pass it once after any restore or clone of an image that contains the records, any copy of record files, or any doubt. It is a node-local safety action, not a protocol toggle, and always safe; restore at most `f` validators of a committee at a time. The Taira launcher requests this while the restored record store contains its operator marker. Native quarantine moves the marker with the records.

      --terminal-colors[=<TERMINAL_COLORS>]
          Whether to enable ANSI-colored output or not

          By default, Iroha determines whether the terminal supports colors or not.

          In order to disable this flag explicitly, pass `--terminal-colors=false`.

          [env: TERMINAL_COLORS=]
          [default: false]
          [possible values: true, false]

      --language <LANGUAGE>
          Override system language for messages

      --sora
          Enable Sora Nexus feature profile (`SoraFS`, `SoraNet` handshake, multi-lane consensus) while preserving explicitly configured Nexus topology, including default-valued catalogs

          [env: IROHA_SORA_PROFILE=]

      --fastpq-execution-mode <MODE>
          Override FASTPQ prover execution mode (`cpu` or `gpu`)

      --fastpq-poseidon-mode <MODE>
          Override the FASTPQ Poseidon pipeline mode (`cpu` or `gpu`)

      --fastpq-device-class <LABEL>
          Override the FASTPQ telemetry device-class label (e.g., `apple-m4`, `xeon-rtx-sm80`)

      --fastpq-chip-family <LABEL>
          Override the FASTPQ chip-family label (e.g., `m4`, `xeon-icelake`)

      --fastpq-gpu-kind <LABEL>
          Override the FASTPQ GPU-kind label (e.g., `integrated`, `discrete`)

  -h, --help
          Print help (see a summary with '-h')

  -V, --version
          Print version
```
