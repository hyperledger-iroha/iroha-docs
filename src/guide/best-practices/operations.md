# Operations

Operational readiness means that the network can be observed, changed,
backed up, and recovered without relying on improvised access to validator
hosts.

## Observability

- Choose the telemetry profile intentionally. The default, `operator`, serves
  `/status`, and the Sumeragi status routes for requests that an operator key has
  signed. Use `extended` when `/metrics` is
  needed, and `full` during test runs that also need the developer routes.
- Dashboard accepted throughput, rejected throughput, commit latency, queue
  depth, queue saturation, view changes, dropped consensus messages, and
  storage pressure.
- Keep status snapshots, metrics scrapes, logs, and deployment
  configuration in the same incident or benchmark artifact set.
- Alert on sustained queue growth, unexpected rejection spikes, stalled
  block height, view-change churn, and peer health changes.

See [Performance and Metrics](/guide/advanced/metrics.md).

## Runbooks

- Write runbooks for peer restart, Torii degradation, key compromise,
  permission mistakes, fee sponsor depletion, stuck queues, and network
  partition symptoms.
- Include exact read-only checks before write operations, especially for
  peer registration, permission grants, and parameter changes.
- Keep emergency contacts and escalation rules outside the docs repo if
  they include private operational data.
- Review runbooks after every incident, rehearsal, or major upgrade.

See [Operational Security](/guide/security/operational-security.md).

Compare several samples on different peers. The examples use a local network.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### Halted consensus {#stalled-consensus}

`blocks` is the ledger height, `peers` counts the connected peers, and
`queue_size` counts the transactions that are waiting. Validators do not create
empty blocks, so a height that stays the same on an idle network is normal.

If work is queued but all heights stall, check quorum and restore connectivity. Escalate if commits do not resume.

::: details Quick checks · Sumeragi

Start with the public node snapshot and Prometheus scrape, then use the CLI
for operator-authenticated consensus state. The operator key must be allowed by
the target node and is loaded only at runtime. Its path must be absolute, and
only its owner may read the file. A localnet made with
`kagami localnet generate` has one ready to use:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| Signal | Prometheus examples | What to watch |
| --- | --- | --- |
| Progress | `sumeragi_committed_height`, `sumeragi_applied_height` | Both should rise together under load |
| View changes | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Rising values indicate timing, topology, payload, or network trouble |
| Halted consensus | `sumeragi_halted` | Any value of 1 needs an operator. The `reason` label says why |

[Node Count and Quorum](/guide/advanced/metrics.md#node-count-and-quorum) · [What to Measure](/guide/advanced/metrics.md#what-to-measure)

### Torii is slow or unavailable {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/readyz` returns `Ready` when consensus admission is available. It returns
`503` while the consensus driver is absent or stopped, when the node runs in
emergency Fast mode, or when an enabled ISO 20022 bridge cannot persist its
audit records. Use `/readyz` to gate traffic and `/livez` to decide on
restarts.

**Verify**

Keep unready nodes out of rotation. Check the proxy if only external reads fail. Restore traffic after `Ready` and a successful read.

### Queue saturation {#queue-saturation}

The key rule is queue direction. If submitted TPS is greater than committed TPS
and the queue keeps growing, the deployment is overloaded even if short samples
look healthy.

::: details Quick checks · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| Profile              | `/status` | Signed status, lanes, and diagnostics | `/metrics` | Signed consensus parameters |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled`           | no        | no                                    | no         | no                          |
| `operator` (default) | yes       | yes                                   | no         | no                          |
| `extended`           | yes       | yes                                   | yes        | no                          |
| `developer`          | yes       | yes                                   | no         | yes                         |
| `full`               | yes       | yes                                   | yes        | yes                         |

:::

| Signal | Prometheus examples | What to watch |
| --- | --- | --- |
| Queue depth | `queue_size`, `sumeragi_tx_queue_depth` | Should stay bounded during peak load |
| Queue saturation | `sumeragi_tx_queue_saturated` | Sustained non-zero values mean overload |

**Verify**

Slow submissions and retries. Resume gradually when the queue drains, saturation clears and blocks advance.

### Recover a validator {#validator-recovery}

With intact storage, fix configuration errors and restart normally. After data loss, follow the restore procedure below.

```bash
iroha3d --config node/config.toml --check-config
```

Validate the resolved configuration and available genesis material, then exit
without binding network sockets. The daemon prints `Ready` when the
configuration and genesis are valid, or `Pending` when the configuration is
valid but the genesis block is not available locally. As on a real start, a
missing SoraNet transport or streaming identity is created first.

::: warning `--sumeragi-assert-fresh-key`
Never use this flag for a validator that has lost its data. Such a validator signs
nothing until the running peers have recorded its key again. In a bundle from
`kagami localnet generate`, create the empty file
`nodes/peerN/state/sumeragi-reanchor` to start the validator once this way.
:::

**Verify**

Confirm the node catches up with its peers and resumes voting before touching another validator.

| Signal | Prometheus examples | What to watch |
| --- | --- | --- |
| Progress | `sumeragi_committed_height`, `sumeragi_applied_height` | Both should rise together under load |
| Signing | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Shows whether this node votes. A validator with an unanchored key does not sign |

### Restore a backup {#restore-backup}

Stop the original validator. Check the restored copy offline. On either error, keep it stopped and escalate.

Run both checks on a non-production host while the node is stopped.
`iroha3d --config <file> --check-storage` checks that the blocks are readable.
`--check-replay` checks that replay reproduces their certified results.

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

After you restore or clone a validator's data, start it once with
`--sumeragi-storage-restored`. Restore at most `f` validators at a time.

**Verify**

Confirm the node catches up with its peers and resumes voting before touching another validator.

[`--sumeragi-storage-restored`](/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## Backups and Recovery

- Back up peer storage according to the recovery point required by the
  deployment. Stop the node first, so that the copy is consistent.
- Exclude `<data_dir>/state/kura-sumeragi-records` from every backup and disk image.
  These are the validator's signing safety records, and an old copy cannot protect
  it from voting twice.
- Keep signed genesis, release metadata, peer config, and key custody
  records recoverable even if a validator host is unavailable.
- Document whether a recovery procedure synchronizes from other peers, restores
  from a backup, or replaces a failed peer with a new identity.
- Never test restore procedures for the first time during a production
  incident.

[Restore a backup](#restore-backup)

## Change Management

- Treat on-chain configuration changes as transactions that require review,
  preflight reads, authorization, and post-change verification.
- Change node settings by editing the node's file, checking it with
  `--check-config`, and restarting the node. There is no remote interface that
  changes them.
- Restart one validator at a time, and wait until it has caught up before you
  restart the next one.
- Roll out peer binary upgrades with a compatibility plan and a rollback
  decision point.
- Before installing a peer release, verify that it implements the network's authenticated runtime selection and the history above its startup checkpoint. Changes to protocol definitions require a qualified, governed selection transition; after activation, recovery uses a corrective transition rather than an incompatible binary downgrade.
- Avoid changing peer topology, consensus settings, and application workload
  in the same maintenance window unless the migration plan requires it.
- Record the transaction hashes and block heights for operational changes.

See [Hot Reload](/guide/advanced/hot-reload.md) and
[Compatibility Matrix](/reference/compatibility-matrix.md).

## Capacity Reviews

- Re-run load checks when validator count, hardware, network placement,
  workload mix, or consensus parameters change.
- Measure warm-up, steady state, and expected peak load rather than relying
  on a short best-case throughput sample.
- Compare accepted throughput with committed throughput and queue depth. If
  submitted TPS exceeds committed TPS and queues grow, the network is past
  its sustainable envelope.
