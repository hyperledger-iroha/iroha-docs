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

## Backups and Recovery

- Back up peer storage according to the recovery point required by the
  deployment. Stop the node first, so that the copy is consistent.
- Exclude `<data_dir>/state/kura-sumeragi-records` from every backup and disk image.
  These are the validator's signing safety records, and an old copy cannot protect
  it from voting twice.
- Validate restores on non-production hosts. With the node stopped, run
  `iroha3d --config <file> --check-storage` to confirm that the blocks are readable,
  and `--check-replay` to execute them again and compare the results with the
  certified ones.
- After you restore or clone a validator's data, start it once with
  `--sumeragi-storage-restored`. Restore at most `f` validators at a time.
- Keep signed genesis, release metadata, peer config, and key custody
  records recoverable even if a validator host is unavailable.
- Document whether a recovery procedure synchronizes from other peers, restores
  from a backup, or replaces a failed peer with a new identity.
- Never test restore procedures for the first time during a production
  incident.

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
