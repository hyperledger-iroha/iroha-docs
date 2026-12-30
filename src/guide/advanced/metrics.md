# Performance and Metrics

Iroha performance depends on the workload, validator topology, network
conditions, and consensus settings. A single TPS number is therefore only useful
when it is tied to a benchmark run with a fixed configuration.

For capacity planning, treat performance as an operating envelope:

- the network accepts the requested transaction rate
- commit latency, the time from executing a proposal to committing its block,
  stays inside the target budget
- transaction queues stay bounded
- consensus does not rely on repeated view changes or recovery paths

Use this page to estimate whether a deployment is in a high, medium, or low
performance state for a given node count, network latency threshold, and target
TPS.

## What to Measure

Start with the public node snapshot and Prometheus scrape, then use the CLI
for operator-authenticated consensus state. The operator key must be allowed by
the target node and is loaded only at runtime. Its path must be absolute, and
only its owner may read the file. A localnet made with
`kagami localnet generate` has one ready to use:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` shows the same status for each consensus lane, and
`ops sumeragi evidence list` shows recorded validator misbehavior.

Public Taira is useful for learning the shape of anonymous node snapshots. Its
operator diagnostics are intentionally unavailable without a Taira operator
key:

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

Do not use public-testnet observations as production capacity numbers for your
own deployment.

What a node shows depends on `telemetry_profile` in its node file:

| Profile              | `/status` | Signed status, lanes, and diagnostics | `/metrics` | Signed consensus parameters |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled`           | no        | no                                    | no         | no                          |
| `operator` (default) | yes       | yes                                   | no         | no                          |
| `extended`           | yes       | yes                                   | yes        | no                          |
| `developer`          | yes       | yes                                   | no         | yes                         |
| `full`               | yes       | yes                                   | yes        | yes                         |

```toml
telemetry_profile = "full"
```

`/status` and `/metrics` need no signature, so do not expose them to the
internet without access control. Generated localnets use `extended`. There,
`ops sumeragi params` is refused until you select `full`, but
`iroha ledger parameter list all` reads the same on-chain parameters.

## Performance Bands

Use these bands for an observed run at target throughput `Y` TPS and latency
budget `L` milliseconds. Run the workload long enough to include warm-up,
steady state, and at least one period of expected peak load.

| Band | Conditions | Meaning |
| --- | --- | --- |
| High | Accepted throughput is at or above `Y`, p95 commit latency is below `0.8 * L`, queues remain below 10% of capacity, and view-change/recovery counters are flat | The deployment has headroom for the requested workload |
| Medium | Accepted throughput is close to `Y`, p95 commit latency is below `L`, queues are stable below 50% of capacity, and view changes are rare | The deployment works, but there is limited burst tolerance |
| Low | Accepted throughput is below `Y`, p95 commit latency exceeds `L`, queues grow during the run, or view-change/backpressure counters rise continuously | The requested workload exceeds at least one bottleneck |

The key rule is queue direction. If submitted TPS is greater than committed TPS
and the queue keeps growing, the deployment is overloaded even if short samples
look healthy.

## Node Count and Quorum

More validators improve fault tolerance but increase coordination, signature,
and network fanout costs. The first-release Sumeragi protocol requires:

- an exact `n = 3f + 1` voting committee
- `4 <= n <= 31`, so valid sizes are 4, 7, 10, and so on
- a commit quorum of `2f + 1`
- observer peers sync blocks but do not vote or propose

| Validators | Fault budget | Commit quorum | Capacity note |
| --- | --- | --- | --- |
| 4 | 1 | 3 | Common minimum for one-fault tolerance |
| 7 | 2 | 5 | More resilient, with more vote and propagation traffic |
| 10 | 3 | 7 | Higher coordination cost; network and ingress tuning matter more |
| 31 | 10 | 21 | Maximum first-release committee; benchmark coordination and signature cost carefully |

Genesis generation and startup validation reject nonconforming committee
sizes; do not benchmark a topology that the release cannot admit.

When evaluating "X nodes", separate voting validators from observers. Adding
observers usually costs less than adding validators, but observers still consume
block gossip, block sync, disk, and network bandwidth.

## Factors That Influence Performance

### Workload Shape

The same TPS can be cheap or expensive depending on what each transaction does.
Record:

- number of instructions per transaction
- signature count and signing algorithms
- transaction byte size and decompressed payload size
- read/write ratio
- metadata size and asset operations
- smart contract, trigger, and IVM execution cost
- query load running against the same peers

Small transfer transactions are not a proxy for contract-heavy or metadata-heavy
workloads.

### Consensus Cadence

The effective Sumeragi parameter snapshot contains the signed immutable block
cadence and the clock-drift bound:

- `block_cadence_ms`
- `max_clock_drift_ms`

Inspect them with:

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` is committed by signed genesis and cannot change; it is
not a live tuning knob. Compare networks with different signed genesis inputs
only as separate benchmark scenarios. Once view changes, missing-payload
fetches, or backpressure appear, a shorter cadence usually makes the overload
more visible rather than increasing sustainable throughput.

### Candidate and Ingress Bounds

The size of a block is an on-chain parameter, so every validator applies the same
limits: the largest number of transactions (`max_transactions` in the block
parameters) and the largest payload (`max_block_bytes` in the Sumeragi
parameters).

Timing overrides are local to each node. Leave them unset unless a measurement
shows a problem. Each one takes a default that fits the number of validators:

| Node setting                                | Controls                                                         |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms`             | Wait before a node gives up on a leader (2000 ms, or 3000 ms from 10 validators up) |
| `sumeragi.view_timeout_max_ms`              | Longest wait after repeated failures (30000 ms)                  |
| `sumeragi.build_timeout_ms`                 | Time a leader may spend building a block                         |
| `sumeragi.rebroadcast_interval_ms`          | How often a node resends its consensus state                     |
| `sumeragi.fetch_retry_ms`                   | Time before asking another peer for a missing block body         |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | Size and retry time of catch-up requests                     |
| `sumeragi.max_observers`                    | Number of observers a node keeps track of (64)                   |

The node checks these values together at startup and refuses a combination that
could stop progress. Compare the diagnostics snapshot with process memory and the
Sumeragi metrics below before changing one value at a time:

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### Network Conditions

Consensus performance is sensitive to:

- RTT between validators
- jitter and packet loss
- bandwidth for block payloads. The leader splits each payload into
  erasure-coded pieces (Reed-Solomon, RS16), so validators send more bytes than
  the block contains
- asymmetric links between regions
- NAT, firewall, or relay behavior that delays peer connectivity

As a planning rule, set the latency budget high enough to cover several
validator round trips plus execution and disk commit time. If p95 network RTT is
already close to the desired p95 commit latency, the target is not realistic.

### Queues and Admission Limits

Admission and queue settings define how much burst pressure a peer can absorb:

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- genesis transaction limits such as max signatures, instructions, bytes, and
  decompressed bytes
- P2P queue caps such as `network.p2p_queue_cap_high` and
  `network.p2p_queue_cap_low`

High queue capacity can hide overload for a while, but it does not increase
sustainable throughput. A stable queue is healthy; a growing queue is a backlog.

### Hardware and Storage

Measure every validator, not only the leader:

- CPU saturation during validation, signature verification, and execution
- memory pressure from queues, snapshots, and payload-recovery buffers
- disk write latency for block storage and snapshots
- network transmit/receive saturation
- optional hardware acceleration settings when used by the workload

The slowest voting validator can determine the network's tail latency.

## Prometheus Signals

Metric names come from the checked-in
[telemetry catalog](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv).
Series availability and sampling still depend on build features and
`telemetry_profile`, so inspect `/metrics` on the target node before building a
dashboard.

Sumeragi series carry a `lane` label. Its value is `global` for the main chain or
the number of a lane.

Common signals include:

| Signal | Prometheus examples | What to watch |
| --- | --- | --- |
| Accepted throughput | `sum(rate(txs{type="accepted"}[5m]))` | Should meet or exceed target TPS in steady state |
| Rejections | `sum(rate(txs{type="rejected"}[5m]))` | Should be explainable by the test plan |
| Commit latency | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | Compare p95/p99 with the latency budget |
| Apply latency | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | Time from commit to durable storage; slow disks raise it |
| Progress | `sumeragi_committed_height`, `sumeragi_applied_height` | Both should rise together under load |
| Queue depth | `queue_size`, `sumeragi_tx_queue_depth` | Should stay bounded during peak load |
| Queue saturation | `sumeragi_tx_queue_saturated` | Sustained non-zero values mean overload |
| View changes | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Rising values indicate timing, topology, payload, or network trouble |
| Dropped messages | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | Drops during load usually explain latency spikes |
| Catch-up and missing bodies | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | A steady rate means the node keeps missing blocks (`sync`) or block bodies (`body`) |
| Halted consensus | `sumeragi_halted` | Any value of 1 needs an operator; the `reason` label says why |
| Signing | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Shows whether this node votes. A validator with an unanchored key does not sign |

On nodes built from [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3), the `torii_websocket_connections_active`
gauge counts WebSocket connections from successful upgrade to disconnect.
Select `stream="blocks"` for `/v1/blocks/stream` and `stream="events"` for
`/v1/events/ws`. The revision pinned for this guide, `ccca3ef0fa`, does
not expose this gauge.

When a value exists only in `/v1/sumeragi/status`, such as the current leader,
capture the JSON snapshot in the same run artefacts as the Prometheus scrape.

The source tree includes a Grafana dashboard,
[`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json),
and Prometheus alerts,
[`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml),
for these series. The alerts cover halted consensus, stalled commits, a node
waiting to apply a block, and an unanchored key.

For a quick look without Prometheus, `iroha_monitor` shows a terminal view of
one or more nodes:

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## Estimation Workflow

1. Define the scenario:
   - validator count and observer count
   - consensus mode
   - target TPS
   - p95 and p99 commit-latency budgets
   - transaction mix
   - expected network RTT, jitter, and bandwidth
2. Record the effective configuration:

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. Run the workload at the target TPS.
4. Capture status and metrics at the start, middle, and end of the run.
5. Classify the run with the performance-band table.
6. If the band is Medium or Low, change one factor at a time and repeat.

## Benchmark Report Template

Publish performance numbers only with enough context to reproduce them:

- Iroha commit, release, and feature flags
- validator and observer counts
- consensus mode and signed block cadence
- exact `3f + 1` committee, quorum, and observer roster
- on-chain block limits, `sumeragi` timing overrides, and `network` and `queue`
  bounds
- telemetry profile
- hardware, storage, and OS details
- network RTT, jitter, loss, and bandwidth assumptions
- transaction mix and payload sizes
- offered TPS and run duration
- accepted/rejected TPS
- p50/p95/p99 commit latency
- queue depth and saturation
- view changes, dropped messages, and catch-up requests
- CPU, memory, disk, and network utilization per validator

Without these details, a TPS number should be treated as anecdotal.

## Related Pages

- [Chaos Testing with Izanami](./chaos-testing.md)
- [Torii endpoints](../../reference/torii-endpoints.md)
- [Operate Iroha 3 via CLI](../../get-started/operate-iroha-via-cli.md)
- [Peer configuration reference](../../reference/peer-config/params.md)
