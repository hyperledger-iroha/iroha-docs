# Run Atomic Private Cross-Dataspace Settlement

`AtomicPrivateSettlementV1` coordinates one confidential settlement leg in
each of 2 to 255 SORA Nexus dataspaces and finalizes every leg in one
global state transaction. A rejected, expired, or aborted bundle applies no
leg. Transparent Native AMX DvP/PvP remains a separate protocol path.

Use this page to understand what the protocol keeps private, to set the
chain policy and node limits it needs, and to follow one bundle from proof
to receipt.

::: warning Not qualified for production
The protocol is compiled into every node and has no node switch. It does
nothing until governance activates a settlement pool in each dataspace. It
has not passed independent cryptographic review and is not qualified for
production. Do not use it for real CBDC value.
:::

## What the protocol hides

Each leg uses a fixed two-input, three-output private-note proof. Committee
validators verify the proof and an opaque state transition; they do not
receive the plaintext parties, asset, amount, memo, or business result. An
authorized local auditor decrypts the padded audit capsule, checks those
contents, and signs a purpose-separated approval. The default policy
accepts one approval from the governed auditor set.

The public carrier and receipt deliberately reveal:

- the network and bundle identifiers
- participant dataspace routes and participant count
- timing and expiry heights
- stable opaque pool identifiers, roots, nullifiers, commitments, and fixed
  ciphertext slots
- committee authorities and exact 3-of-4 availability, Prepare, and Commit
  certificates
- digests of each pool's audit policies, with their key epochs and
  activation heights
- sponsor, public network fee, a commitment to the reimbursement terms, and
  terminal status

This is content confidentiality, not traffic-flow anonymity. Timing,
participant count, dataspace identity, and stable-pool activity remain
public. A dataspace that hosts only one CBDC may also make the asset
inferable from the route even though no literal asset identifier is
published.

Who can read what:

| Reader                                   | Sees                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Anyone who can read the ledger           | The public list above                                                          |
| The four validators of a leg's committee | That leg's proof, encrypted capsule, opaque state change, and audit approvals  |
| An auditor named in the leg's policy     | The decrypted parties, asset, amounts, and memo of that leg, not of other legs |
| The wallet that builds the bundle        | Everything it needs to prove each leg it controls                              |

### Funding from ordinary accounts is public

A bundle can take its principal from normal account balances instead of
private notes. Each payer signs an escrow lock, and the registration and
finalization transactions carry the complete payout plan. In this mode the
payment itself is public: payer, recipient, asset, amount, and time of every
transfer are on the ledger. Registration publishes them even if the bundle
later aborts. Only the mapping from assets to dataspaces and pools, and the
fee, reimbursement, and change values inside the pools, stay confidential.

Two more limits apply to every bundle:

- The sponsor can abort at any time before finalization, including after the
  Commit certificates exist. Do not accept a sponsor who may collude with a
  counterparty.
- A settlement pool has no exit to a normal account balance. The pool's
  supply is set when governance activates it.

## Deployment requirements

Before settling a bundle, operators need all of the following:

1. exactly four validators for every participating dataspace, with distinct
   BLS consensus keys and proofs of possession
2. a committed lane record for each participating route, resolved at the
   height that the bundle names
3. a governed confidential settlement pool in every dataspace, activated
   with `ActivatePrivateSettlementPoolV1`
4. the private-note proof implementation that the pool uses, permitted by
   the committed privacy policy
5. at least one governed local `PrivateSettlementAuditPolicyV1`, including
   distinct auditor signing and hybrid-encryption keys, a key epoch, height
   validity, a capsule padding class, and an approval threshold
6. enough private sidecar storage for the governed retention period
7. a neutral sponsor account that submits the registration and finalization
   transactions and pays their network fees

An auditor may also operate a validator, but must use separate consensus,
auditor-signing, and auditor-encryption keys. Keep retired decryption keys
for the regulatory retention period, or govern and test capsule rewrapping
before retiring them.

The four-validator authority is state anchored, not supplied by the client.
At the manifest's `authority_context_height`, every validator resolves the
exact ordered lane/dataspace roster and active lane incarnation from consensus
state, requires the resolved height to match, and verifies the four BLS keys
and proofs of possession. Upload, Prepare, and final receipt admission all use
that same historical authority.

Activating or rotating a pool needs the `CanEnactGovernance` permission.
Neither can run in the genesis block, because the route is resolved at the
preceding block.

## Set the chain policy

Admission limits are chain state, not node configuration. They live in the
custom parameter `private_settlement_policy_v1`. If the parameter is absent,
every node uses these built-in V1 limits:

| Limit                      | Built-in value | Meaning                                               |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants`         | 255            | Most legs in one bundle                               |
| `max_expiry_blocks`        | 7,200          | Longest span from the bundle's context height to its expiry |
| `audit_timeout_blocks`     | 1,200          | Blocks allowed for audit approval                     |
| `prepare_timeout_blocks`   | 1,200          | Blocks allowed for Prepare                            |
| `commit_timeout_blocks`    | 1,200          | Blocks allowed for Commit                             |
| `capsule_padding_classes`  | `0b1111`       | Permitted capsule sizes: 4, 16, 64, and 256 KiB       |
| `max_proof_bytes`          | 8 MiB          | Largest proof                                         |
| `max_capsule_bytes`        | 1 MiB          | Largest complete encoded audit capsule                |
| `max_carrier_bytes`        | 4 MiB          | Largest complete sponsor-signed transaction           |
| `sidecar_retention_blocks` | 1,000,000      | Blocks that validators keep encrypted material        |
| `min_auditor_approvals`    | 1              | Lowest approval threshold an audit policy may use     |

Governance changes a limit with `SetParameter`. The current limits stay in
force until the scheduled height, which must come after the last expiry that
the current limits allow. A bundle that is already registered can still
finalize or abort under the limits it started with.

`max_capsule_bytes` limits the canonical Norito encoding of the whole
`PrivateSettlementAuditCapsuleV1`: AAD, nonce, ciphertext, vector framing,
auditor identities, and every wrapped-DEK row. It is not a ciphertext-only
limit. `max_carrier_bytes` limits the complete canonical sponsor-signed
transaction, not just the certified bundle. The ordinary network transaction
limits still apply as an independent upper bound.

Each audit policy fixes one padding class. The wallet pads every capsule
under that policy to the same size, so the size does not depend on the
amount or memo. A leg whose audit data does not fit the class is refused
before the wallet reserves any note.

## Set node capacity

`[nexus.atomic_private_settlement]` holds only local storage and request
limits. They do not change what the chain accepts:

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

These are the defaults, not a performance recommendation. The two
per-sponsor values bound the records that one sponsor can hold before a
Prepare certificate exists. `max_inflight_requests` applies separately to
sponsor requests, validator and auditor requests, and public status reads.
A node at its limit answers `503 private_settlement_overloaded`, or
`429 private_settlement_account_busy` for one busy account, with
`Retry-After: 1`. Neither answer says anything about the outcome of a
bundle.

## Settlement workflow

<FlowScene name="privateSettlement">

1. The wallet sends each leg's proof and encrypted details to the four validators
   of that leg.
2. An auditor decrypts the details of the leg, checks them, and approves.
3. Each committee certifies Prepare. The sponsor registers the bundle, and the
   global chain locks it.
4. Each committee sees the locks on the ledger and certifies Commit.
5. One global transaction applies every leg, or none.

</FlowScene>

The client constructs proofs and encrypted capsules locally. Secret
witnesses must remain in the native wallet or native worker; do not
serialize them into application logs, Python objects, HTTP requests, or
durable coordination records.

Capsule and per-auditor DEK-wrap authenticated data include the digest of the
exact state-anchored committee and `authority_context_height`, as well as the
network, route/incarnation, bundle, leg, policy, key epoch, and plaintext
commitment. A wrapped key cannot be moved to a different roster or historical
authority context.

For each canonical leg, the coordinator then performs this sequence:

1. Send the provisional encrypted material to all four validators, combine
   their shares into an exact 3-of-4 availability certificate, and upload
   the certified leg.
2. Have an authorized auditor fetch and decrypt its capsule, recompute the
   public bindings, apply local policy, and submit an approval.
3. Request Prepare votes from the four validators. Each validator
   independently verifies and durably stages the delta before voting.
   Persist the canonical 3-of-4 Prepare certificate on every staged
   responder.
4. After every leg has a Prepare certificate, build the immutable complete
   Prepare barrier. The sponsor submits it on the global ledger with
   `RegisterAtomicPrivateSettlementPrepareV1`. This transaction locks every
   nullifier, output, and recipient of the bundle until it finalizes,
   aborts, or expires. Wait until it is applied.
5. Request and persist canonical 3-of-4 Commit certificates. A validator
   votes only after its own ledger state holds the registered locks.
6. Have the sponsor sign and submit one transaction that contains exactly
   one `FinalizeAtomicPrivateSettlementV1` instruction with the complete
   certified bundle. Every leg applies in that transaction, or none does.
   Before finalization the sponsor can submit
   `AbortAtomicPrivateSettlementV1` instead.
7. Query the public bundle status and receipt until global finality. Treat
   local sidecar state as provisional until it reconciles that immutable
   global terminal record.

Registration and finalization are two ordinary transactions, so the sponsor
pays the network fee for each. One designated leg can reimburse the sponsor
privately, and only if the bundle settles.

If the coordinator restarts, it reads the durable Prepare and Commit
certificates back from the committee members. It never rebuilds a
certificate from an unauthenticated local cache.

The Rust client exposes this flow through methods including
`certify_and_upload_private_settlement_legs_v1`,
`prepare_private_settlement_bundle_v1`,
`register_private_settlement_prepare_and_wait_v1`,
`commit_private_settlement_bundle_v1`, and
`submit_private_settlement_bundle_v1`. Restart-safe coordination uses
`recover_or_prepare_private_settlement_bundle_v1` and
`recover_or_commit_private_settlement_bundle_v1`. Committee and auditor calls
require explicit role credentials; they do not reuse the ordinary account
signer.

`AccountClient::private_settlement` runs the same sequence for prepared legs
and keeps a durable journal, so a restarted process resumes the same bundle.
The [`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_private_settlement/README.md)
crate adds native proving, encrypted note storage, and recovery in front of
it. Its `OneCallPrivateSettlementOperation` returns a settlement only after
it has verified the finalizing block against pinned genesis.

## Rotate an auditor policy safely

Use the privacy-governance-authorized
`RotatePrivateSettlementPoolPolicyV1` instruction. It must name the exact
current governance digest, keep the same route, pool, and asset-binding
commitment, advance the governance revision by one, use a strictly newer key
epoch and different policy/governance digests, and activate at the block that
contains the rotation. A rotation is refused while any registered bundle
still uses the pool. The pool frontier, roots, nullifiers, outputs, replay
sets, and finalized receipts are preserved. Do not include a receipt touching
that same route/pool at the rotation's activation height; the instruction
rejects that boundary.

The public pool projection retains the complete superseded policy-revision
lineage. A receipt finalized before rotation therefore remains valid after
restart, and replaying that exact receipt remains idempotent. The lineage does
not authorize unfinished work: any old-policy bundle that crosses the
activation boundary fails closed before global state changes. Retain every old
decryption key needed to open stored capsules, or complete a governed and
tested capsule rewrap before destroying it.

## Torii route family

These routes use canonical Norito request and response objects.
Authenticated and restricted responses use private `no-store` cache
behavior.

| Operation          | Method and path                                                            | Principal                   |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| Read pool context  | `POST /v1/nexus/private-settlements/context/{height}`                      | canonical account signature |
| Upload leg         | `POST /v1/nexus/private-settlements/legs`                                  | canonical account signature |
| Availability share | `POST /v1/nexus/private-settlements/legs/availability-shares`              | canonical account signature |
| Prepare vote       | `POST /v1/nexus/private-settlements/phases/prepare-votes`                  | canonical account signature |
| Commit vote        | `POST /v1/nexus/private-settlements/phases/commit-votes`                   | canonical account signature |
| Persist phase QC   | `POST /v1/nexus/private-settlements/phases/certificates`                   | canonical account signature |
| Recover phase QCs  | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | manifest sponsor            |
| Leg status         | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status`           | canonical account signature |
| Committee proof    | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof`  | exact roster validator      |
| Retained proof     | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof`  | exact roster validator      |
| Audit capsule      | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule`   | governed auditor            |
| Retained capsule   | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | governed auditor           |
| Auditor approval   | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | governed auditor            |
| Submit transaction | `POST /v1/nexus/private-settlements/bundles`                               | manifest sponsor            |
| Bundle status      | `GET /v1/nexus/private-settlements/bundles/{bundle_id}`                    | public                      |
| Receipt or abort   | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt`            | public                      |

The public status and receipt APIs expose only the documented public fields.
In particular, ordinary leg status does not reveal approval counts or the
governed auditor threshold. Restricted reads intentionally collapse missing,
unauthorized, and retention-expired material into the same unavailable
response class.
The submit route accepts exactly one direct sponsor-signed registration,
finalization, or abort instruction. Its `202` response contains the bundle ID,
observed admission height, and carrier hash only; it does not claim a queued abort is
already final. The SDKs require both identifiers to be canonical checksummed
Norito `Hash` JSON literals and the height to be an exact unsigned 64-bit
integer; missing, additional, mistyped, non-canonical, checksum-invalid,
negative, negative-zero, fractional, or overflowed fields fail closed. Use
bundle status or receipt for authoritative terminal state. The receipt route
answers `Pending` with status 200 when this node has no terminal record; that
does not show that the bundle exists.
The status code is exact as well: this carrier-admission route requires `202`,
whereas every other private-settlement V1 success response requires `200`.
Clients reject alternate successful `2xx` codes as contract drift without
echoing the unexpected response body through client errors. They expose a
server reject code only when it matches `[A-Za-z0-9_.:-]{1,128}` and discard
response parser/validation causes, preventing body content or attacker-chosen
JSON field names from resurfacing through cause-aware logs.

## Failure and recovery

Missing or stale auditor approvals, fewer than three validator votes, wrong
roots or epochs, duplicate nullifiers, substituted proofs or capsules,
noncanonical leg order, expired bundles, and mismatched reimbursement terms
all fail before global mutation. Commit certificates never mutate private
state.

Validators fsync sidecars, staged deltas, and phase certificates before
acknowledging them. On restart they rebuild reservations from canonical
durable records, then reconcile immutable global receipts, abort markers,
or expiry. The supervised reconciler also runs terminal retention pruning at
the synchronously observed authoritative height even when there is no terminal
candidate to reconcile, and it fails closed on a pruning error. Only an
authoritative global terminal record releases staged locks. Replaying an
identical finalized receipt is idempotent; a conflicting replay fails
deterministically.

Reservation identity includes the complete route. Nullifiers use
`(route, pool_id, nullifier)`, and outputs use
`(route, pool_id, commitment)`. Equal opaque values on another route are
independent; an exact-route collision remains locked across restart. A bundle
does not reserve the pool's head. A leg proves against a retained root that
is at most 1,024 epochs old, and validators append its outputs to the current
tree when the bundle finalizes, so other bundles can settle in the same pool
in between.

Operational alerts should use only opaque bundle, route, phase, digest,
height, and reason-class fields. Never place decrypted capsules, account or
asset identifiers, amounts, memos, view-key data, proof witnesses, or parser
payloads in logs, events, metrics labels, or tracing spans.

## Settle at a price

A priced settlement exchanges two currencies at a rate from one liquidity
provider's book. Each currency stays in its own dataspace. The public
statement names the pool, the direction, and how many price bins the trade
crossed. It omits both amounts and the provider's reserves.

This is a separate set of instructions and routes under
`/v1/nexus/private-swaps/`. It is inactive until governance activates the
`iroha.private_swap.v1` runtime addition, or the network's signed genesis
selects it. It is not qualified for production.

## Qualification before real value

Repository tests do not make this a production-qualified CBDC settlement
system. For the exact build and configuration you intend to deploy, collect
at least:

- adversarial proof, capsule, policy, key-rotation, reimbursement, and
  replay cases
- real four-validator committees for each participant count you plan to use,
  with validator and coordinator restarts, message loss, and partitions
- leakage analysis across Torii, peer traffic, blocks, storage, snapshots,
  events, logs, and telemetry
- measured latency and resource use on the intended hardware
- independent review of the proof relation, the audit capsule and
  reimbursement bindings, and the cross-dataspace state machine

The [protocol specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement.md)
and [threat model](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement_threat_model.md)
state the assumptions and the open release requirements.
