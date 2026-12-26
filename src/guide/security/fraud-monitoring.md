# Fraud Monitoring

Fraud monitoring for an Iroha deployment is an operational control built around
ledger events, queries, permissions, and application context. Iroha records what
was submitted, accepted, rejected, and committed. Your monitoring system decides
which patterns are suspicious for your business process and routes those cases
to reviewers or automated response controls.

Treat fraud monitoring as a separate service rather than logic embedded in a
validator. The service should subscribe to ledger activity, enrich it with
off-chain risk context, persist evidence, and submit response transactions only
through accounts that have explicit permissions.

The ledger has one built-in control: governance can require every
transaction to carry a risk assessment from an approved scoring engine. It is
off by default. See
[Require a risk assessment](#require-a-risk-assessment).

## Monitoring Model

A useful monitoring pipeline has four stages:

1. **Collect** ledger and operator signals from Torii event streams, queries,
   and metrics.
2. **Enrich** events with off-chain context such as customer status,
   counterparty lists, application session identifiers, expected limits, and
   case IDs.
3. **Detect** suspicious behavior with deterministic rules, reviewer queues, or
   risk scoring.
4. **Respond** by alerting operators, pausing application-side workflows,
   revoking unnecessary permissions, or submitting compensating transactions
   when your governance process allows it.

Keep policy decisions outside consensus unless every validator must replay the
same decision. Runtime validation should enforce permissions and transaction
validity. Fraud monitoring should explain risk, preserve evidence, and help
operators act quickly.

## Signals to Collect

Start with narrow subscriptions and add broader streams only for investigation:

| Signal | Source | Use |
| --- | --- | --- |
| Transaction status | Pipeline events | Detect repeated rejections, failed authorization attempts, and unusual submission patterns |
| Account lifecycle and metadata | Data events and account queries | Detect new accounts, alias changes, identity updates, and unexpected metadata edits |
| Asset balances and transfers | Asset data events and asset queries | Detect high-value movement, rapid fan-out, balance drains, and unusual counterparties |
| Roles and permissions | Role and permission queries, role data events | Detect privilege escalation, emergency grants, and stale high-risk access |
| Trigger and contract changes | Trigger, contract, and executor events | Detect new automation, changed execution paths, and suspicious upgrade activity |
| Configuration and peer changes | Configuration and peer events | Detect governance changes that affect validation, networking, or operator visibility |
| Operator health | `/metrics` and Sumeragi status routes | Separate suspicious user behavior from node overload, queue pressure, or network faults |

Use [event filters](/blockchain/filters.md) to avoid processing the entire event
stream when a rule only needs accounts, assets, roles, or configuration changes.
For periodic reconciliation, combine the stream with paginated
[queries](/blockchain/queries.md) so the monitor can recover after downtime.

Event streams are live only. They have no replay cursor, so a monitor that
disconnects misses the events in between. Record the last block height you
processed. After a reconnect, read the missing blocks from the block stream
at `/v1/blocks/stream`, or reconcile with queries. The block stream needs the
`CanReadAllLedgerData` permission. A monitor also sees events from a
restricted dataspace only if its account has read access to that dataspace.

## Detection Rules

Common rule families include:

| Rule family | Example condition | Typical response |
| --- | --- | --- |
| Velocity | An account transfers more than the expected amount or count within a short window | Alert reviewers and pause application-side withdrawals for that account |
| Fan-out | Funds move from one account to many newly seen accounts | Require manual approval before allowing additional transfers |
| Balance drain | A large share of an account balance leaves shortly after a key, alias, or metadata change | Escalate as possible account takeover |
| Privilege escalation | A high-risk permission or role is granted outside a change window | Alert operators and review the grant transaction |
| Rejection burst | One signer or client produces repeated rejected transactions | Check for credential abuse, integration errors, or probing |
| Automation change | A trigger, contract, or executor-related object changes unexpectedly | Pause dependent workflows until the change is reviewed |
| Governance-sensitive change | Peer, configuration, or runtime state changes occur without an approved ticket | Compare against the governance record and incident process |

Rules should be explicit about the evidence they require, the time window they
evaluate, the action they take, and the person or system that can close the
case. Thresholds that depend on customer risk, asset type, or jurisdiction
belong in your monitoring service configuration, not in ad hoc scripts.

## Require a Risk Assessment

Governance can turn on an admission check with the custom parameter
`fraud_admission_policy_v1`. Every node then applies the same rule to every
transaction, starting with the next block:

| Field                          | Meaning                                                             |
| ------------------------------ | ------------------------------------------------------------------- |
| `version`                      | Always `1`                                                          |
| `enabled`                      | Turns the check on. The default is off                              |
| `required_minimum_band`        | Lowest band that is accepted. If it is absent, nothing is checked   |
| `missing_assessment_permitted` | Whether a transaction without an assessment is still accepted       |
| `attesters`                    | Up to 256 scoring engines, each with an `engine_id` and a public key |

The client gets an assessment from the scoring service before it signs, and
puts the result in the transaction metadata:

| Metadata key                 | Value                                                            |
| ---------------------------- | ---------------------------------------------------------------- |
| `fraud_assessment_band`      | `low`, `medium`, `high`, or `critical`                           |
| `fraud_assessment_tenant`    | Name of the payment provider that asked for the score            |
| `fraud_assessment_score_bps` | The score, up to 10,000. It must match the band                  |
| `fraud_assessment_envelope`  | The signed `FraudAssessment`, Norito-encoded, as base64          |
| `fraud_assessment_digest`    | Hash of the assessment without its signature, as hexadecimal     |

The node derives the expected band from the score on one of two scales:

| Score is      | `low`       | `medium`    | `high`      | `critical`   |
| ------------- | ----------- | ----------- | ----------- | ------------ |
| 1,000 or less | 0-249       | 250-549     | 550-749     | 750-1,000    |
| Above 1,000   | 1,001-2,499 | 2,500-5,499 | 5,500-7,499 | 7,500-10,000 |

Use one scale in your scoring engine. On a scale of 0 to 10,000, avoid scores
of 1,000 or less, because the node reads them on the smaller scale: a score of
900 is `critical`.

The envelope and the digest are required when the policy lists attesters. The node then
checks the engine's signature, that the signed score equals the metadata
score, and the digest.

Know the limits before you rely on this check:

- It rejects a band **below** the minimum. With `required_minimum_band` set
  to `low`, every valid assessment passes, including `critical`. The check
  proves that an engine scored something. It does not block risky payments.
- The node does not read the engine's `decision`, and it does not compare
  the assessment with the transaction. A signed assessment can be attached
  to a different transaction. Your service must reject reuse.
- Without attesters, the score is only a claim by the sender.
- The metadata is public. Use a pseudonym for the tenant, and never include
  customer data.
- The built-in payment and private-settlement operations send no metadata,
  so a policy that requires an assessment rejects them.

`[fraud_monitoring]` in the node configuration holds only the scoring
service's `service_endpoints`, `connect_timeout_ms` (500), and
`request_timeout_ms` (1500). These settings cannot accept or reject a
transaction.

With telemetry enabled, `/metrics` reports the check:

| Metric                               | Counts                                                         |
| ------------------------------------ | -------------------------------------------------------------- |
| `fraud_psp_assessments_total`        | Assessments, by tenant and band                                |
| `fraud_psp_missing_assessment_total` | Transactions without one, with cause `missing` or `permitted`  |
| `fraud_psp_invalid_metadata_total`   | Malformed metadata, by field                                   |
| `fraud_psp_attestation_total`        | Signature and digest results, by engine                        |
| `fraud_psp_score_bps`                | Distribution of scores                                         |

## Account Risk Records

The ledger can also store a fee-multiplier policy and a risk value for each
account. This part is called Hijiri. An update needs the
`CanSetHijiriParameters` permission.

These records have no effect on payments. No fee calculation reads them, and
they do not block transactions or affect validators. Do not rely on them as a
fraud control.

## Response Controls

Design response actions before enabling alerts. A high-severity fraud case
should have a documented path from detection to containment:

- notify the security, operations, and business owners responsible for the
  affected domain or asset definition
- preserve the block height, block hash, transaction hash, authority, payload,
  and query snapshot used by the detection rule
- pause application-side actions that are outside the ledger, such as checkout,
  withdrawal, signing, bridge, or settlement workflows
- revoke roles or permissions that are no longer justified by the incident
  response plan
- submit follow-up ledger transactions only when the active governance policy
  and permission model allow them
- rotate keys when the evidence suggests signer compromise

Avoid giving the monitoring service broad write access. Use a dedicated
technical account with the smallest set of permissions required for the response
actions it is allowed to perform. Human approval should remain part of any
workflow that can move assets, change permissions, or alter validator-facing
configuration.

## Evidence and Retention

Store monitoring evidence in an append-only system that is separate from the
validator data directory. Each alert should include:

- event stream name and filter
- block height and block hash
- transaction hash and authority
- affected account, domain, asset, role, trigger, or configuration ID
- raw event payload or a canonical hash of it
- query snapshots used to enrich the alert
- rule name, version, threshold, score, and reviewer decision

Do not store sensitive investigation notes as public ledger metadata unless the
network's data governance policy explicitly allows it. If you need to link an
off-chain case to on-chain state, prefer a case identifier, signed attestation,
or hash commitment that does not expose private details.

## Implementation Checklist

- Enable the telemetry profile needed for `/metrics` and operator routes.
- Subscribe to Torii event streams with narrow filters for the objects you
  monitor.
- Persist the last processed block height, and fill gaps after a reconnect.
- Reconcile streams with paginated queries on a regular schedule.
- Keep risk thresholds and allow lists in version-controlled configuration.
- Test alert rules against historical blocks before enabling automated actions.
- Use dedicated technical accounts for response actions.
- Review role and permission grants on a recurring schedule.
- Include fraud-monitoring alerts in the incident response process.

## Related Pages

- [Events](/blockchain/events.md)
- [Stream events](/cookbook/stream-events.md)
- [Filters](/blockchain/filters.md)
- [Queries](/blockchain/queries.md)
- [Permissions](/blockchain/permissions.md)
- [Performance and Metrics](/guide/advanced/metrics.md)
- [Torii endpoints](/reference/torii-endpoints.md)
- [Operational Security](/guide/security/operational-security.md)
