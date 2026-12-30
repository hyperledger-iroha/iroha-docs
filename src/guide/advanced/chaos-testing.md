# Chaos Testing with Izanami

Izanami is a chaos-testing tool in the upstream Iroha workspace. It
starts a disposable local Iroha cluster, submits a configurable workload,
and injects faults into selected peers so operators can check whether the
network keeps making progress under controlled failure.

Use Izanami for pre-production resilience checks, regression reproduction,
and consensus tuning. Do not point it at a production network: the tool is
designed to own the peers it starts, including peer restarts, storage
wipes, temporary trusted-peer partitions, and local CPU or disk pressure.

## Prerequisites

Run Izanami from the
[Iroha source repository](https://github.com/hyperledger-iroha/iroha),
not from this documentation repository:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

The binary must be explicitly allowed to create and manipulate networked
peers. Pass `--allow-net` for every non-TUI run, or enable `allow_net` in
the TUI.

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

For an interactive run configuration:

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami saves the settings of each run in the user config directory. The TUI
starts from the saved settings, and flags you pass override them. Runs without
`--tui` use only the flags and their defaults. Review the displayed settings
before you start a run.

## Baseline Run

Start with one reproducible baseline before adding severe faults:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` must be a valid validator group of `3f + 1` peers: 4, 7, 10, and so on
up to 31. `--faulty` cannot exceed `f`, so a four-peer run allows one faulty peer.

This run succeeds only if the cluster reaches the requested block target,
keeps making progress within the timeout, and stays under the optional p95
block interval threshold.

Record the command, seed, Iroha commit, peer count, faulty-peer count,
workload profile, target TPS, and latency threshold with the logs. Without
these values, another operator cannot replay the same failure pattern.

## Workload Profiles

Izanami has two workload profiles:

| Profile  | Use it for                                         | Notes                                  |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | Long soak runs and reproducible performance checks | Favors execution-safe recipes          |
| `chaos`  | Failure-path coverage                              | Includes intentionally invalid recipes |

Use the stable profile first:

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

Switch to the chaos profile when the baseline is already understood:

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

Contract deployment recipes are disabled in stable runs unless explicitly
allowed:

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

Use `--nexus` when the run should use the embedded SORA Nexus defaults from
the upstream workspace. These defaults also select NPoS consensus.

Pass `--diagnostic-dir <DIR>` to keep a copy of the peers' diagnostics. Izanami
deletes the cluster when the run ends.

## Fault Controls

When `--faulty` is greater than zero, at least one fault scenario must be
enabled. Fault toggles default to enabled, and boolean flags can be
disabled with `=false`. Izanami waits between 5 and 20 seconds between faults;
change the range with `--fault-interval-min` and `--fault-interval-max`.

| Fault                    | CLI flag                                   | What it exercises                          |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| Crash and restart        | `--fault-enable-crash-restart`             | Peer process loss and recovery             |
| Wipe storage and restart | `--fault-enable-wipe-storage`              | Recovery from missing local state          |
| Invalid transaction spam | `--fault-enable-spam-invalid-transactions` | Admission and rejection paths              |
| Network latency          | `--fault-enable-network-latency`           | Slow gossip between peers                  |
| Network partition        | `--fault-enable-network-partition`         | Temporary trusted-peer isolation           |
| CPU stress               | `--fault-enable-cpu-stress`                | Local validation and scheduling pressure   |
| Disk saturation          | `--fault-enable-disk-saturation`           | Local storage pressure                     |

For a network-partition-only run:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

Use `--fault-window-start` and `--fault-window-end` to keep a controlled
steady-state period before and after the injected failure. This makes it
easier to distinguish startup noise from the effect of the fault.

## Scenario Shapes

The upstream
[Izanami scenario catalog](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md)
maps common blockchain communication-failure shapes to CLI profiles. You can
model them with the same flags:

| Scenario              | Typical shape                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Targeted load         | `--faulty 0`, high `--tps`, one submitter, high `--max-inflight`                                                         |
| Transient failure     | Enable crash/restart only inside a bounded fault window                                                                  |
| Stopping and recovery | Use the largest `--faulty` value the peer count allows, with crash/restart                                               |
| Leader isolation      | Use exactly one faulty peer with only the network-partition fault; Izanami follows Sumeragi leader telemetry             |

Izanami cannot drop network packets, so it does not reproduce packet-loss
scenarios.

To run the whole set, use the matrix script from the source tree:

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

Change one variable at a time. If you change peer count, workload
profile, fault window, and TPS in the same run, the result is difficult to
interpret.

## What to Watch

During the run, watch the same signals used for performance validation:

- block-height progress across every running peer
- submitted, accepted, rejected, and timed-out transactions
- queue depth, queue saturation, and endpoint backpressure
- view changes and timeout votes
- requests for missing blocks and block bodies
- CPU, memory, disk, and network saturation on the host running the peers

The final `izanami::summary` log line reports the result of the run. To see more
of Izanami's own activity, raise the log level with `--log-filter` or `RUST_LOG`:

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

Compare p95 block intervals with `sumeragi_commit_latency_ms`, view-change
counters, and queue pressure before you change timing settings. See
[Performance and Metrics](./metrics.md#prometheus-signals).

## Interpreting Results

Treat a run as healthy when all selected peers continue to commit blocks,
backlog does not grow without bound, and faults stop causing new recovery
activity after the configured window ends.

Treat a run as a failure when:

- block progress stalls longer than `--progress-timeout`
- peer heights diverge and do not reconverge
- p95 latency exceeds `--latency-p95-threshold`
- queues grow for the rest of the run after a fault window closes
- rejected or timed-out transactions are not explained by the selected
  workload
- peer restart, storage wipe, or partition recovery requires manual cleanup

After a failure, rerun with the same seed and one fewer fault type. This
keeps the workload and timing reproducible while narrowing the failure
surface.

## Related Pages

- [Performance and Metrics](./metrics.md)
- [Running Iroha on Bare Metal](./running-iroha-on-bare-metal.md)
- [Torii endpoints](../../reference/torii-endpoints.md)
