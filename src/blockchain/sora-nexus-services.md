# SORA Nexus Services

SORA Nexus adds app-facing service planes around Iroha 3. These services
are not separate ledgers. They are anchored by Iroha world state, Norito
manifests, governance records, and Torii route families.

Availability depends on the node build and network profile. Use
[`/openapi.json`](/reference/torii-endpoints.md#app-and-sora-route-families)
to discover generated app-API routes on the target node. Public local
SoraFS CID and well-known routes are mounted outside that generated
document, so probe those routes directly when checking a deployment.

## Component Map

| Component | Role | Main surfaces |
| --- | --- | --- |
| [Soracloud](#soracloud) | Application deployment, hosted services, and service lifecycle control. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | Hosted HTTP runtime for Soracloud service revisions that need a live HTTP plane. | Soracloud runtime config, host capability adverts, replica runtime state |
| [SoraNet](#soranet) | Three-hop reads of pinned public SoraFS content, and a paid VPN with one exit relay. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [Data Availability (DA)](#data-availability-da) | Commitments and pin intents for payloads that Nexus lanes, SoraFS manifests, and proof flows refer to. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | Content-addressed storage for manifests, CAR payloads, pinned content, gateway fetches, and proofs of retrievability. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | Deterministic naming and resolver attestation for SORA-hosted services and content. | `/v1/soradns/*`, `/soradns/*`, resolver directory events |
| [Content hosting](#content-hosting) | Small static bundles that are stored on the ledger and served by Torii. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | Ledger records for calls: membership, usage, and payment. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | Signed segments of a live broadcast, published through DA. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | App-level fiat and asset settlement backed by native escrow records, not by a separate ledger. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, Kotodama `escrow_*` builtins |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## Common Flows

### Hosted Split Application

A typical mixed-plane app uses all of the pieces together:

<FlowScene name="hostedApp">

1. A browser opens the public host, for example `<app>.sora`, which is registered
   through SoraDNS.
2. Static frontend assets come from SoraFS, where they were packaged and pinned.
3. Soracloud routes `/api/v1/search` to an Inrou HTTP service.
4. Soracloud routes `/api/auth` and `/api/v1/user` to deterministic IVM handlers.

</FlowScene>

| Path              | Backing plane         | Why                                               |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/`               | SoraFS static content | Reproducible content root and gateway caching     |
| `/assets/*`       | SoraFS static content | Content-addressed assets and manifest proofs      |
| `/api/auth*`      | Soracloud IVM         | Replay-safe auth and wallet challenge state       |
| `/api/v1/user*`   | Soracloud IVM         | Governance-sensitive state mutations              |
| `/api/v1/search*` | Soracloud Inrou       | Live HTTP service with its own cache or index     |

### Content Publication

SoraFS publication establishes storage and finality before a name points at it:

<FlowScene name="sorafsPublish">

1. The publisher packages the content and its manifest.
2. The publisher registers a paid pin, and the ledger assigns providers.
3. The publisher uploads the chunks to the assigned providers.
4. Each provider verifies the complete payload and records its completion.
5. The publisher reads the content back and checks every digest.

</FlowScene>

The full procedure is:

1. Package the payload into a deterministic CAR, chunk plan, and Norito manifest.
2. Register the paid pin and verify its finalized provider assignment against an
   independently trusted checkpoint for the configured network.
3. Upload authenticated source chunks to the assigned providers. Each provider
   verifies the complete payload and submits its own native completion.
4. Verify finalized completion for every assigned provider, then read back each
   packaged asset and check its digest and length.
5. Record any additional DA evidence required by the target profile and bind the
   verified content to a SoraDNS name or Soracloud static frontend route.

## Aitai

Aitai is the SORA app corridor for marketplace-style settlement where a
buyer and seller coordinate an off-chain payment while Iroha controls the
on-chain asset custody. It should use the native escrow instruction family
instead of a contract-owned escrow account for new numeric-asset custody
flows.

Native escrow keeps custody in the ledger. The seller opens an offer with
`OpenAssetEscrow`, the buyer accepts and marks off-chain payment with
`AcceptAssetEscrow` and `MarkEscrowPaymentSent`, and the seller releases
with `ReleaseAssetEscrow` or cancels before payment is marked. If buyer and
seller disagree, either party can open a dispute and a resolver with
`CanResolveEscrowDispute` can split the locked amount.

For the full lifecycle, generic asset locks, anonymous escrow, queries,
events, and Rust examples, see
[Native Asset Escrow](/blockchain/escrow.md).

| Aitai surface                                                                                                                                                 | Use it for                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`                                                    | Transparent numeric asset offers, including XOR-denominated settlement flows.             |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow`       | Shielded offers use proof attachments for funding and closing movements.                  |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute`                                                    | Dispute entry and court-style resolution.                                                 |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus`                                                      | App status pages, reconciliation jobs, and support tooling.                               |
| `EscrowEventFilter`                                                                                                                                           | Live transparent escrow subscriptions by escrow id, seller, buyer, status, or event kind. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | Kotodama contract calls backed by the V1 escrow syscalls.                                 |

For public Taira or Minamoto usage, treat the off-chain payment rail and
any support or court workflow as application policy. Iroha records the
custody state, lifecycle events, evidence hashes, and final asset movement;
it does not verify fiat settlement by itself.

## Check a Target Node

Before using examples from this page, confirm that the route family exists
on the node you are targeting:

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` is the canonical OpenAPI endpoint. Exact route availability
depends on build features and network configuration. The document does not
enumerate the public local SoraFS CID and well-known routes; check those
endpoints directly as described below.

### Taira Read-Only Smoke Checks

The public Taira endpoint is useful for read-side checks, but do not use it
for mutating examples unless you are operating an authorized account and
intend to change public testnet state.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira may expose deployment-specific control-plane routes that are not
listed in the OpenAPI path map. Treat `/openapi.json` as the generated
specification for the routes it contains, then confirm deployment-specific
and public local SoraFS routes directly before documenting them as
available.

## Soracloud

Soracloud is the SORA application control plane. It tracks deployment
bundles, service revisions, routing, rollout state, authoritative config
entries, encrypted service secrets, model registry records, and runtime
receipts.

Soracloud uses two execution planes:

| Execution plane        | Runtime | Use it for                                                                                   |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm`   | Auth, vault state, certified reads, ordered mailbox handlers, governance-sensitive mutations |
| `HttpService`          | `Inrou` | Live HTTP APIs and cache-backed or index-backed services                                     |

The control plane is authoritative. Deploy, upgrade, rollback, config,
secret, model, and status commands submit through Torii and read committed
world state; they do not rely on a separate CLI-local mirror. Public
routing is longest-prefix based, so one registered host can split traffic
between hosted HTTP routes and deterministic API routes.

Soracloud also keeps ledger records for agents, models, training jobs, and
Hugging Face leases (`iroha soracloud agent`, `model`, and `hf`). These
commands manage records, artifacts, and leases. Soracloud does not run
inference on an uploaded model or on a leased Hugging Face model.

### Scaffold a Split App

The split-app template creates a static frontend plus one hosted live API
and one deterministic vault/API service:

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` prints the route split, child service manifests, workspace script
paths, and the expected frontend publication mode. `doctor` validates the
local release contract before you involve Torii.

### Deploy and Inspect App State

Reuse one future SoraFS retention epoch for every retry of the release.
Because the split-app template contains an Inrou service, qualify its exact
artifact in the selected offline provider stores before the online
mutation:

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Repeat `--inrou-preseed-target` for every provider store required by the
deployment policy. `release` builds and synchronizes the manifests, runs
the app doctor, submits one canonical app-infrastructure mutation,
reconciles authoritative status, and verifies the declared live targets. An
app with Inrou artifacts needs either the preseed receipt or one signed
validator receipt per planned host, passed with `--inrou-host-receipt`.

For an already deployed service, use service-scoped commands:

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### Config and Secret Material

Soracloud config and secret entries are part of authoritative deployment
state. Deploy, upgrade, and rollback fail closed when required config or
secret bindings are missing or inconsistent with the active manifests.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Use the CLI help for the exact credential flags required by your profile:

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou

Inrou is the hosted HTTP runtime used by Soracloud. An Iroha node with the
embedded Soracloud runtime projects admitted Soracloud state into a local
materialization plan, starts assigned hosted-service replicas as loopback
services, and reports replica runtime state back into the authoritative
model. Hosting is off by default. An operator turns it on with
`[soracloud_runtime.inrou] enabled = true` on a host that can run the guest
virtual machines.

Use Inrou for workloads that need a live HTTP surface, such as search APIs
and cache-backed handlers. A replica answers requests but cannot open
outbound network connections, so it cannot collect data from other sites. A
`text/event-stream` response works only when the replica runs on the node
that receives the request. An app that must work through any node should
poll instead.

### Runtime Requirements

- Container manifest runtime must be `Inrou`.
- Service manifest execution plane must be `HttpService`.
- `HttpService + Inrou` requires exactly one `PersistentRootLeaseVolume`
  mounted at `/`.
- A service can add up to 32 data volumes. Each one is mounted at
  `/var/lib/soracloud/volumes/<volume_name>`, and its name has at most 15
  bytes.
- Every volume belongs to one replica. Replicas share no disk, so keep state
  that all replicas need in a deterministic service.
- A service has one to four replicas, and each replica needs its own host.
- Production hosting nodes should advertise real Inrou capacity instead of
  operating only as a proxy.

### Manifest Fragment

The example below shows the shape of the two manifests. It is a fragment,
not a complete deployment bundle. `guest_images` needs at least one
instruction set. `published_artifact` stays `null` until the publish step
fills in the manifest digest and content ID of the image.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

At runtime, each mounted lease volume is exposed through environment
variables derived from the volume name:

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet

SoraNet is a network of relays that stand between a client and a service. It
has two uses: private reads of public SoraFS content, and a paid VPN. Both
are implemented but closed. The client and the relay refuse to open a
connection until the QUIC transport is qualified for release, and there is
no fallback to a direct connection.

### Private Reads

A private read fetches a pinned public SoraFS object through an entry, a
middle, and an exit relay. The entry relay sees who is reading, and the exit
relay sees what is read. No single relay sees both. The three relays
together, or an observer who compares timing and volume at both ends, can
still link the reader to the content. SoraNet offers no guarantee against
traffic analysis.

The ledger commits to the current relay directory in the custom parameter
`soranet_directory_v1`. The client checks a directory against a proof of
that parameter at a finalized block, then keeps a small set of entry relays,
called guards, for 30 days. It uses two guards by default.

The CLI has three steps:

| Command | What it does |
| --- | --- |
| `iroha app sorafs private-read evidence` | Collect the directory and its finality proof |
| `iroha app sorafs private-read update` | Verify that evidence and update the local directory archive |
| `iroha app sorafs private-read fetch` | Read one object through the relays |

`fetch` takes the trusted manifest digest and a chunk plan. It uses a fresh
circuit for the manifest and for each group of chunks, runs an authenticated
hybrid handshake with every relay, and verifies the bytes it gets back. An
object can be up to 64 MiB. Rust applications can use the
`sorafs_orchestrator` crate.

Direct SoraFS gateway calls from a CLI or SDK reject the `soranet-strict`
and `upload-pq-only` policies before network access. A `RoutePlan` only
identifies candidate relays.

### Paid VPN

The paid VPN carries a client's IP traffic through one relay to the public
Internet. That relay is the exit. Its operator sees every destination and
can link it to the client's network address and to the payment, so the VPN
hides traffic only from the networks before the exit.

1. The client reads the public terms at `GET /v1/vpn/profile` and requests a
   price with `POST /v1/vpn/quotes`.
2. The payer locks the XOR for the lease with `OpenVpnLeaseEscrow`.
3. `POST /v1/vpn/sessions` returns a ticket for the relay.
4. The client signs vouchers for what it uses.
5. The operator submits `SettleVpnLease` to collect the used amount and
   return the rest. If the operator does not settle within the grace time, 15
   minutes by default, anyone can submit `RefundExpiredVpnLease` to return
   the whole fee to the payer.

The ledger shows who paid which operator, when, and how much, and the total
bytes and service time. For the VPN that protects your own validator network,
see [Virtual Private Networks](/guide/security/vpn.md).

### Relay Incentive Verifier Roster

Relay incentive ingestion is fail-closed. When `incentives.enable` is true,
`incentives.trusted_verifier_ids` must contain at least one canonical
account ID. The roster must never exceed 64 entries, even while incentives
are disabled. The runtime stores it as a deterministic ordered set, and
rejects invalid roster geometry during relay startup.

Each `RelayBandwidthProofV1` is decoded under a fixed frame/allocation
budget and must consume the complete frame. The proof's verifier account
must be present in the configured roster, and
`RelayBandwidthProofV1::verify_signature()` must succeed, before the relay
locks or changes its performance accumulator. An untrusted signer or a
signature-invalid/tampered proof therefore contributes no measurement and
cannot produce an incentive snapshot.

## Data Availability (DA)

DA is the availability-evidence layer for payloads that are too large, too
privacy-sensitive, or too service-specific to place directly in world
state. It records deterministic commitments and retrieval obligations so
validators, gateways, and clients can agree on which bytes were promised
and which policy applies.

DA does not replace Kura or SoraFS:

- Kura stores the finalized block stream and consensus recovery data.
- SoraFS stores and serves content-addressed bytes, CAR payloads, and
  manifests.
- DA records commitments, proof policies, proof openings, and pin intents
  that let those bytes be scheduled, audited, and linked back to ledger
  state.

Use DA when an application or Nexus lane needs a ledger-visible promise
that off-chain data remains retrievable. Common examples include lane
payload commitments for settlement flows, SoraFS pin intents for published
content, proof bundles that must be retained for later verification, and
application artifacts whose public state should be a digest rather than the
full payload.

### Lifecycle

| Stage | What happens |
| --- | --- |
| Intent | The producer signs an ingest request for a lane, epoch, and sequence. The node returns a signed receipt with the exact pin scope that it asks the producer to approve. |
| Commitment | The producer signs that scope. A block then includes a commitment record and a pin intent, and every validator checks both. |
| Storage | SoraFS providers store the payload and submit their own completion records. |
| Query | Clients look up pin intents with `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias`, or `FindDaPinIntentByLaneEpochSequence`. |

DA ingest is closed until the network sets the custom parameter
`iroha:da_ingest_admission_policy_v1`, which lists the accounts that may
publish on each lane and the epochs in which they may do so. An account with
`CanSetParameters` sets it. No shipped network template does. A
[Taikai](#taikai) stream is the exception: it pays for its own admission.

A typical DA-backed publication flow is:

1. Build or receive the payload outside the WSV, for example a SoraFS CAR
   file or Nexus lane payload.
2. Send it with `iroha app da submit`, or with `POST /v1/da/ingest`. The
   first request returns a receipt with status `pending_pin_authorization`.
3. Check the receipt, sign the returned pin scope, and send the same request
   again with that signature. `iroha app da submit` performs both requests.
4. Wait for a block that includes the commitment and the pin intent.
5. Query the resulting pin intent or commitment before promoting an alias,
   settlement proof, or gateway route that depends on the payload.

### Algorithmic Model

DA turns a payload into a signed, replay-protected, block-indexed
commitment. The important algorithms are deterministic so validators and
gateways can recompute the same digests from the same bytes.

1. **Canonicalize the submitted payload.** Torii accepts an ingest request
   with the network ID, `(lane_id, epoch, sequence)`, payload bytes,
   compression metadata, chunk size, erasure profile, retention policy,
   owner account, and submitter signature. The node decompresses gzip,
   deflate, or Zstandard payloads when requested, then verifies that the
   canonical byte length equals `total_size`. A payload has at most 64 MiB.
2. **Validate lane and chunk parameters.** The lane must exist in the Nexus
   lane catalog. `chunk_size` must be a power of two from 1 KiB to 2 MiB, and
   the payload may have at most 1,024 source chunks. The erasure profile has
   1 to 64 data shards, 2 to 64 parity shards, and at most 64 row-parity
   stripes. Every lane uses the `sorafs_por_blake3` proof scheme, a proof of
   retrievability over the BLAKE3 chunk tree.
3. **Apply network policy.** The node enforces the configured replication
   and retention baseline for the blob class. Public metadata must stay
   plaintext; governance-only metadata is encrypted with the node's
   configured governance metadata key before it is written into the
   manifest.
4. **Chunk and commit.** The canonical payload is chunked with a fixed-size
   profile derived from `chunk_size`. Torii computes the payload digest,
   the proof-of-retrievability tree root, and per-chunk commitments. Data
   chunks carry BLAKE3 commitments over their bytes.
5. **Add erasure commitments.** Chunks are grouped into stripes of
   `data_shards`. Missing cells in the final stripe are zero padded for
   parity calculation. RS(16) parity creates row/global parity shards;
   optional `row_parity_stripes` add column-style stripe parity across the
   matrix. Parity shard commitments are BLAKE3 digests of little-endian
   `u16` symbols.
6. **Build the manifest.** `DaManifestV1` records the lane, epoch, blob
   class, codec, payload digest, chunk root, chunk size, erasure profile,
   retention policy, rent quote, chunk commitments, optional IPA
   commitment, metadata, and issue time. The storage ticket is
   deterministic: the node first hashes a manifest template with an empty
   ticket, then writes that fingerprint back as the final `storage_ticket`.
7. **Reject replay conflicts.** The replay key is
   `(lane_id, epoch, sequence, manifest_fingerprint)`. A duplicate with the
   same fingerprint is idempotent. A stale sequence or the same sequence
   with a different fingerprint is rejected.
8. **Emit signed artifacts.** Torii computes a PDP commitment and signs a
   `DaIngestReceipt`. Once the producer has signed the pin scope, Torii
   builds a `DaCommitmentRecord` and a pin intent and queues both for a
   block. The receipt cursor advances monotonically per `(lane_id, epoch)`.

Commitment records are what blocks carry. A record binds:

- lane, epoch, and sequence
- caller blob ID and canonical manifest hash
- lane proof scheme
- chunk root
- PDP/proof digest, when present
- retention class and storage ticket
- Torii DA acknowledgement signature

Before a block embeds DA records, the block assembly path validates the
bundle:

- `(lane_id, epoch, sequence)` must be unique inside the bundle.
- Manifest hashes and storage tickets must be non-zero and unique inside the
  bundle.
- The commitment proof scheme must match the configured lane policy.
- Records must be in canonical order.
- Pin intents are canonicalized, sorted, and filtered by lane, manifest
  hash, storage ticket, owner account, and alias-collision rules.

The block header stores hashes for DA proof policies, commitments, and pin
intents. The commitment hash covers a version, the number of records, and a
Merkle root. The leaves are hashes of canonical Norito-encoded
`DaCommitmentRecord` values. Parent nodes hash the left and right children
under a different domain tag, and an odd leaf is promoted unchanged to the
next layer.

### Proof Verification

`/v1/da/commitments/prove` can produce a proof for one commitment in a
block. The proof contains the commitment, block height, index in the
bundle, bundle hash, bundle length, Merkle root, and sibling path.
Verification checks:

1. The proof bundle hash matches the block header's DA commitment hash.
2. The proof block height matches the referenced block header.
3. The index is in bounds, and the sibling path has the shape that this index
   and bundle length require.
4. The proof policies match the hash in the block header, and the lane policy
   accepts the commitment.
5. Folding the sibling path from the commitment leaf reconstructs the
   supplied root.
6. The version, bundle length, and root together hash to the DA commitment
   hash in the block header.

This proves that a specific availability commitment was included in a
specific block payload; it does not prove that every replica is
online. Live retrievability is checked separately through SoraFS provider
fetches and proof-of-retrievability checks.

### Consensus Interaction

Consensus has its own data availability rule for blocks, which is separate
from the DA records on this page. A validator votes for a block only after it
holds the complete block body, and the nodes that signed a certificate serve
that body to any node that missed it. No setting turns this off. See
[Data availability and payload recovery](/blockchain/consensus.md#data-availability-and-payload-recovery).

### Operator Notes

For route discovery, start with the node's OpenAPI document:

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

Use the
[query reference](/reference/queries.md#nexus-data-availability-and-packages)
for the current DA query names, and the
[peer configuration template](/reference/peer-config/) for
application-level `[nexus.da]` ingest, sampling, audit, and recovery bounds
plus the local Sumeragi block and queue limits.

## SoraFS

SoraFS is the decentralized content-addressed storage fabric. It packages
bytes into deterministic chunks, CAR archives, and Norito manifests that
bind content roots, chunking profiles, pin policies, and governance
attestations. Storage providers advertise capacity and content
availability, while gateways verify manifests and chunk commitments before
serving content.

Typical SoraFS uses include static application assets, documentation
builds, zone bundles, model or artifact references, and governance evidence
bundles. The Iroha data model exposes SoraFS gateway events and a
[`FindSorafsProviderOwner`](/reference/queries.md#nexus-data-availability-and-packages)
query for provider ownership resolution.

### Taira Testnet Profile

Taira is the canonical public SoraFS testnet. Its checked-in validator
profile uses chain `fc56984b-2be7-431d-840e-21514d1883f0` and chain
discriminant `369`. The `NetworkId` is derived from the signed genesis, so a
Taira reset can change it while the chain label stays the same. Never derive
it from the chain UUID. Read the value that the endpoint serves:

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

Compare it with a value from a trusted deployment profile before you sign
anything. Taira's effective SoraFS settings are:

- gateway base URL: `https://taira.sora.org`
- pin Torii URLs: `https://taira-validator-1.sora.org` through
  `https://taira-validator-4.sora.org`
- discovery capabilities: `torii_gateway`, `chunk_range_fetch`, and
  `potr_mldsa`
- isolated content origin: `https://{cid}.sorafs.taira.sora.org/{path}`
- public pin policy: permissionless and fee-gated, with
  `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

The three top-level gateway values and the `[sorafs.repair]` and
`[sorafs.gc]` tables are inherited defaults; all other values in the excerpt
are explicit in Taira's checked-in profile. Every served request must carry a
manifest envelope, pass provider admission, and use an advertised capability.

The Taira validators have embedded SoraFS storage, repair, and garbage
collection disabled. Their configured capacity remains part of the
validator disk-budget check; it does not mean that the validator is a
storage provider. Use `GET /v1/sorafs/storage/peers?limit=4` to read the
current configured gateway and pin destinations before a test.

Taira's schema config accepts both the `live` and `taira` CID-host suffix
keys. Public-testnet manifests, origin checks, and browser tests should use
`sorafs.taira.sora.org` so their origin is visibly bound to Taira; do not
treat the accepted `live` key as a recommendation to publish testnet
content under a production-looking origin. Other deployments must use their
own network identity, governance keys, pin endpoints, and capacity/repair
policy.

### Public Local CID and Site Gateways

Every SoraFS-enabled Torii node mounts these anonymous public routes even
when the optional app API is not built:

| Method and endpoint                | Purpose                                                              |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | Return the manifest selected by the canonical request host           |
| `GET /v1/sorafs/cid/{cid}`         | Return bounded local manifest metadata and file entries for one CID  |
| `GET /sorafs/cid/{cid}`            | Serve the root document for one local content-addressed site         |
| `GET /sorafs/cid/{cid}/{*path}`    | Serve one normalized path, or one bounded byte range, under that CID |

These routes never accept `x-sorafs-stream-token` or `x-sorafs-token-id`.
Presence of either header is a bad request. A canonical manifest already
present in the node's authoritative local store is the public read
capability; a cache miss does not authorize remote-provider hydration.
Protected provider CAR and chunk routes remain separate authenticated
protocol surfaces.

Before reading bytes, Torii validates the local manifest's canonical encoding,
semantic constraints, digest, and root CID. It then requires the authoritative
local provider identity, governance admission, and governed compliance and
takedown checks for the manifest, CID, and provider. Gateway rate/ban policy
uses the effective client address, honoring forwarded addresses only through
configured trusted proxies. Missing policy, compliance, takedown, identity, or
admission state fails closed.

One request holds an end-to-end public-gateway permit; the process-wide
limit is 64 concurrent reads, with excess requests returning
`503 Service Unavailable` and `Retry-After: 1`. Manifest responses are
capped at 16 MiB, file listings default to 50 entries and return at most
500, and a full file or single byte range is capped at 8 MiB. Query parsing
depends on the build. The shipping `app_api` build accepts a decoded
unsigned 32-bit `limit`, ignores other query keys, lets the last repeated
`limit` win, and clamps the value into `1..=500`. A feature-minimal build
without `app_api` accepts only one canonical `limit=1..500` pair and
rejects unknown, repeated, percent-encoded, or non-canonical forms. Send
exactly one `limit=<1..500>` pair for behavior that is portable across
builds. CIDs, hosts, paths, and range headers remain canonical and
single-valued in both builds. Active HTML, CSS, JavaScript, SVG, XML, PDF,
or Wasm content is served only from a configured CID-derived isolated
origin (or redirected there), preventing a shared path-gateway origin from
executing untrusted content.

### Moderation challenges

SoraFS moderation challenge economics are consensus state. The active policy
names the governance voting asset and the governance accounts used for escrow
and slashing. Every challenge requires exactly 150 units of that
asset; raising it atomically moves the bond into escrow. A case rejects a
duplicate challenge identifier, a second challenge by the same account, or a
reused evidence digest without changing balances or challenge counters.
Once a case opens, its complete policy snapshot is authoritative for funding
and settlement. A later governance-configuration or active-policy revision
cannot change that case's asset, custody accounts, bond, slash, or grace window.

The challenge-submission deadline and challenge-resolution deadline are
distinct. Governance receives exactly 24 hours after submissions close to
accept or reject a pending challenge. Pending challenges block ballot reveals
only through that resolution deadline:

- an accepted challenge stops the case and refunds the complete bond;
- a rejected challenge lets the case continue, sends 25% of the bond to the
  slash receiver (rounded down at the voting asset's precision), and refunds
  the remainder; and
- an unresolved challenge expires after the grace window, fails open, and
  refunds the complete bond.

`ExpireSorafsModerationChallenge` is permissionless and idempotent for a
challenge that has already expired. Case finalization performs the same expiry
settlement as a backstop, so an absent keeper cannot leave funds locked or keep
reveals blocked. Each settlement is atomic: if any refund or slash leg fails,
the complete settlement rolls back.

Every pending challenge contributes to the aggregate liability of its exact
asset-and-escrow balance. Ordinary transfers, burns, batched movements, and
other protocol custody releases—including an overlapping SCCP route—must leave
that combined reserve fully backed. Only the challenge's typed refund and slash
settlement can consume its principal. Accounts and asset definitions remain
retained while current or historical moderation state still needs them to
validate or settle custody, even after active-policy rotation.

### Publish and Verify Completion

Use the deploy example with a gateway explicitly configured with `sorafs.gateway.require_manifest_envelope = false` for paid, automatically approved pins. Payment, admission, capability, compliance and finality checks still apply.

The default `require_manifest_envelope = true` requires an envelope whose exact digest was recorded by successful `ApprovePinManifest`. Native approval verifies the configured active council roster and quorum. Local content verification does not replace council approval.

`--manifest-signatures-out=PATH` in `sorafs_manifest_builder` requires an owner-only runtime seed file via `--council-signing-key-file=PATH` (32 raw Ed25519 bytes). It signs the final canonical manifest digest, separately from embedded signatures over the unsigned manifest. Keep the exact approved JSON bytes for gateway requests. Authenticated software custody requires no HSM; the generated signature alone does not establish approval.

Build the publisher from the orchestrator crate and use a client configuration
for the intended network:

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

The checkpoint is a canonical `SumeragiFinalityCheckpoint` obtained through an
independently authenticated channel. Its genesis-derived `network_id` must match
the client configuration. A checkpoint returned by an untrusted publishing
endpoint is not a trust anchor. The checkpoint must name a block that was
committed before the publication assertion, and it must be at most 256
validator epochs old. `/v1/sorafs/publish/proof` returns proof only to the
account that signed the assertion, so the publisher needs no ledger-wide read
permission. It does need the pin permissions and fee balance required by the
network. The compact checkpoint retains the signed genesis,
selected initial roster, certified tip and at most two predecessor decisions;
verification checks embedded commit certificates and the configured `chain`.

`deploy` verifies challenged native assertions for assignment and completion,
stages bounded source chunks, waits for all assigned native completions, and
verifies the digest and length of every packaged gateway asset. It retains the
assignment proof, completion proof, and verified successor checkpoint in the
output directory. A submitted transaction, HTTP success, or manifest query alone
does not establish completed publication. Publication has a ten-minute
deadline by default; `--client-deadline-secs` accepts 60 to 86,400 seconds.
The generated manifest expires 48 hours after it is created unless you choose
another expiry. Later offline storage does not refresh that expiry.
Lower-level `car pack`, `manifest build`, and `manifest submit` commands
produce artifacts or submit registration, but do not perform this complete
verification.

With `--name=site`, the output directory holds `site.car`, `site.plan.json`,
and `site.manifest.to`. The proof files are `publication.assigned.proof.to`
and `publication.completed.proof.to`, each next to the matching
`.assertion.to` file. Leave the source directory unchanged until the command
finishes, because `deploy` reads it again while it stages chunks.

Offline `sorafs_cli manifest build` requires `--pin-retention-epoch=UNIX_SECS`;
`iroha app sorafs toolkit pack` requires `--retention-epoch=UNIX_SECS`. Supply a
positive absolute Unix expiry beyond the planned finalized registration plus the
full ingest SLA. These commands do not read the clock, preserving deterministic
output.

### Provider Bootstrap and Recovery

Initial admission is authenticated by the signed genesis through
`InitializeSorafsProviderAdmissionV1`, which binds network-independent provider
material to the actual network. Subsequent admission, renewal, and revocation use
native Parliament governance. A local advert or operator configuration does not
grant admission. Providers also need governed capacity, funded reserves, the
current owner and completion policy, and permission to complete assignments.

The stock daemon supports authenticated software custody. Select it with
`sorafs.storage.provider_ingest_runtime.native_completion_credential`, an absolute
owner-only private-key file matching the configured public binding and native
provider owner. Use separate credentials for validator consensus and the
`proof_outcome`, `repair`, `reserve`, and `orderbook` transaction roles; their
bindings accept `software_credential`. Filesystem checkpoints provide process
crash durability and concurrent-writer exclusion. Recovery still authenticates
finalized ledger replay; software files do not provide a hardware rollback seal.

Publisher uploads use `/v1/sorafs/publish/source` and remain staged outside the
serving index until ordinary ingestion verifies the complete CAR and commitments.
Optional `native_source_origins` enables assigned peers to fetch one verified
chunk at a time through `/v1/sorafs/provider/source`. Repair uses the separate
`sorafs.repair.source` configuration and `/v1/sorafs/repair/source`, which requires
a current authorized repair lease. Both source paths enforce current admission,
permission, exact native assignment or lease, and finalized ancestry before and
after payload reads. Production origins use HTTPS; plaintext HTTP is limited to
explicit numeric loopback addresses for local networks.

The optional `[sorafs.repair.recovery]` setting lets `iroha3d` order replacements
for listed original replicas once the ledger certifies a repair failure or
escalation. Use a separate account with `CanIssueSorafsReplicationOrder`.
With its private journal intact, this issuer makes at most one submission
attempt per replica. Review uncertain outcomes manually. Issuing an order
does not confirm successful ingestion.

For automatic replacement, the repair report and its ledger submission must
both fall in a later second than the original replica’s completion. Review
earlier or same-second reports manually. The issuer checks current certified
admission for the spare and at least one provider with a surviving completed
copy. During recovery the receiver rechecks authorization for every peer that
supplied metadata or verified chunks, including fallback peers.

At restart, missing or corrupt payloads retain authenticated manifest
metadata and remain unavailable for retrieval and proofs. Native repair
clears quarantine only after reconstructing and verifying the payload
commitments. Garbage collection follows finalized retention authority;
volatile access recency is not a retention grant. A gateway that accepts
stream tokens must record every request that it admits. For this, it also
requires the configured atomic quota, sequencer, and reputation runtime
providers. Native software signers alone do not meet these requirements.

### Pack, Build, and Submit

The following mutation example uses a Taira pin endpoint, replication floor,
and governance policy. Set `TAIRA_NETWORK_ID` to the identity you checked in
[Taira Testnet Profile](#taira-testnet-profile). Use a funded testnet account
and a disposable owner-only key file. Taira admits permissionless pins
without council signatures, but still charges the governed fee.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

The retention epoch must lie beyond the 24-hour ingest window, or the ledger
refuses the pin. The example keeps the content for two days.

`manifest submit` requires `/v1/sorafs/pin/register`. If the target node
does not route it, the command fails.

### Verify and Fetch

Torii resolves `/routing/v1/providers/{cid}` and `/routing/v1/peers/{peer_id}` online
using certified ledger state and current provider adverts. Responses carry
`Cache-Control: no-store`. Request a fresh route each time.

The protected fetch tuple is provider-specific. Obtain its provider ID and
advertised base URL from Taira's provider catalog, and obtain the gateway
key and stream token through that provider's admission flow. These values
are not validator-storage settings. The checked-in Taira validators have
embedded storage disabled, so do not substitute a validator pin URL for a
provider URL.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

`proof verify` needs `--payload` with the original source directory when the
archive holds more than one file.

### Proof-of-Retrievability Checks

Operators can inspect, export, and report proof-of-retrievability results.
Challenges are scheduled by the network's proof pipeline; the CLI surfaces
their results.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS

SoraDNS is the deterministic naming layer for SORA services and content. It
normalizes names, anchors resolver directory updates in Iroha, and
distributes signed zone or resolver bundles through SoraFS. Resolvers and
gateways verify resolver attestation documents before trusting discovery
metadata.

For browser access, SoraDNS derives gateway hosts from a registered FQDN.
The registered vanity host remains the canonical application origin, while
deployed gateway profiles expose browser and Torii fallback routes for that
origin.

### Host Forms

| Form                   | Example                                        | Purpose                                                   |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Vanity origin          | `https://<fqdn>/<path>`                        | Canonical app URL recorded in manifests and release notes |
| Taira browser gateway  | `https://<fqdn>.mon.taira.sora.net/<path>`     | Public browser gateway for an active alias                |
| Torii fallback path    | `https://taira.sora.org/soradns/<fqdn>/<path>` | Torii debug and fallback route for an active alias        |
| Canonical hash gateway | `<base32(blake3(name))>.gw.sora.id`            | Deterministic gateway identity and GAR verification       |

The `/soradns/<alias>/...` fallback is not the preferred public URL.
Tooling, app manifests, and frontend configuration should prefer the vanity
host itself. If an alias is not active on Taira, the browser gateway or
fallback path can return `404` or fail TLS before application routing
starts.

### Derive Gateway Hosts

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

GAR payloads should cover the canonical hash host, the canonical wildcard,
and the selected pretty host.

### Fetch a Resolver Directory Snapshot

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

The builder key and the expected root are your trust anchors. Take them from
a published governance decision, not from the node you are checking.

Gateways should reject resolvers whose resolver attestation document is
missing, expired, unsigned, or not anchored in the latest directory Merkle
root. On a network where no resolver directory has been published yet,
`/v1/soradns/directory/latest` can return `404` even though the route is
enabled.

With the built-in executor, the instructions that publish a directory, manage
release signers, and revoke resolvers run only in genesis. A network that
needs to change its directory later must install an executor that admits them.

### Public DNS Delegation

SoraDNS host derivation does not replace regular internet DNS delegation.
If a public DNS name should point at a SoraDNS gateway:

- for subdomains, publish a CNAME to the selected pretty host
- for apex names, use ALIAS/ANAME or A/AAAA records to the gateway anycast
  IPs
- keep the canonical hash host under the SoraDNS gateway domain for GAR
  checks

## Content Hosting

Content hosting stores a small static bundle on the ledger, and Torii serves
its files. Use it for a small page or document set that every node should
hold. Use [SoraFS](#sorafs) for anything larger. A bundle is a tar archive of
at most 1 MiB and 128 files by default, and its ID is the BLAKE2b hash of the
archive.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

Responses carry an `ETag` and support byte ranges. The manifest sets cache
rules and who may read: everyone, holders of a role, or the account behind
one UAID.

With the built-in executor, `PublishContentBundle` runs only in genesis until
governance activates the addition `iroha.permission.content_publish.v1`.
After that, an account also needs a direct grant of
`CanPublishContentBundle`. See
[Governance and Runtime Upgrades](/blockchain/governance.md).

## Kaigi

Kaigi keeps the ledger side of a call: who hosts it, who may join, who is a
member, and how much service was used. The ledger, the validators, and Torii
carry no audio or video, so an application brings its own media transport.
The encrypted media route through a SoraNet relay is closed for the same
reason as [SoraNet](#soranet).

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

A call uses one of two room policies. An authenticated room, the default,
needs an invitation from the host for every member. In a public room, a
participant joins with its own signature. A call has at most 4,096 members at
one time and lasts at most 24 hours.

A call also has a privacy mode. `Transparent` needs no proof. `ZkRosterV1`
requires a zero-knowledge proof for each action. Neither mode hides who
signed a transaction or when.

Members can pay for a call once governance activates the addition
`iroha.kaigi.sessions.v1`:

1. The host sets one price per minute and a claim window with
   `SetKaigiTariffV1`. The price cannot change during the call.
2. A member deposits funds with `FundKaigiUsageV1`. The deposit is the most
   the member can lose.
3. During the call, the member signs vouchers for the service it received.
4. The host submits the newest voucher with `ClaimKaigiUsageV1`.
5. The rest goes back to the member with `RefundKaigiUsageV1`.

Without this addition, a host can record usage with `RecordKaigiUsage`, but
no funds move. To build a client, see
[Integrate Kaigi authorization in a JavaScript app](/guide/tutorials/kaigi.md).

## Taikai

Taikai publishes a live broadcast as signed media segments that viewers can
check. Anyone can open a stream. The publisher pays for it with an ordinary
fee-bearing transaction, and the hash of that transaction identifies the
stream.

1. `iroha app taikai open-stream` submits the opening transaction.
2. An encoder writes CMAF fragments, which are short pieces of video or
   audio, to a directory.
3. `iroha app taikai ingest watch` packs each fragment into a CAR archive and
   a signed envelope, then sends it through `/v1/da/ingest`.
4. A viewer checks the publisher's signature, the manifest, and the archive
   before it plays a segment.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` packs a single segment. A `published` receipt
confirms that the receiving node stored the segment. It does not prove that
other providers hold a copy. The
[segment envelope specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md)
defines the formats.

## FHE and UAID

A universal account ID (UAID) links one account to its identifier claims and
to its rights in each dataspace. Fully homomorphic encryption (FHE) lets a
service compute on encrypted values. This release implements UAIDs. It does
not offer FHE: the available BFV encryption profile is insecure, so every
network except the Taira testnet refuses FHE state, policies, and jobs. Taira
accepts them only with a public test key. Use Taira FHE with synthetic data
only, because anyone can decrypt it.

### Universal Account IDs

An account can claim a phone number or email address without writing the
value on the ledger. The policy owner sends the normalized value to a node,
the node derives an `OpaqueAccountId` and signs a receipt, and
`ClaimIdentifier` binds that receipt to the UAID of the target account. The
owner and the node both see the value. See [RAM-LFE](/blockchain/ram-lfe.md)
for the steps and the trust model.

The UAID is the identity and capability anchor around that flow. In the
data model, `UniversalAccountId` is hash-backed and displays as
`uaid:<hash>` with 64 lowercase hex digits. Parsers accept only this form.
`Account` and `NewAccount` include optional `uaid` and `opaque_ids`
fields. Runtime registration enforces a one-to-one UAID-to-account index,
rejects duplicate or colliding opaque identifiers, and rejects opaque
identifiers without a UAID. Whenever a UAID account binding changes, the
runtime rebuilds Space Directory dataspace bindings for that UAID.

Space Directory manifests attach capabilities to a UAID. An
`AssetPermissionManifest` names the UAID, dataspace, activation and
optional expiry epoch, and ordered allow/deny entries scoped by dataspace,
program, method, asset, and AMX role. Evaluation is deny-wins: the first
matching deny rejects the request, otherwise the latest matching allow
candidate is checked against any amount limit. Publish, expire, and revoke
these manifests with `iroha app space-directory manifest`. The signer needs
one of these permissions:

| Permission | Scope |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | Every manifest in one dataspace |
| `CanPublishSpaceDirectoryManifestForUaid` | One UAID in one dataspace |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | Accounts bound to one alias domain in one dataspace |

### Encrypted Service State

Soracloud service state accepts plaintext values and values that the client
encrypted before submission. The schemas below describe FHE workloads. You
can build and validate them locally, and use them on Taira within the limits
above:

| Schema                                    | What it controls                                                                                                            |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` with `FheCiphertext` | Declares that values under a state key prefix are FHE ciphertexts.                                                          |
| `FheParamSetV1`                           | Names the scheme, backend, modulus chain, polynomial degree, slot count, security target, lifecycle, and parameter digest.  |
| `FheExecutionPolicyV1`                    | Bounds ciphertext size, plaintext size, input/output count, multiplication depth, rotations, bootstraps, and rounding mode. |
| `FheGovernanceBundleV1`                   | Couples one parameter set with one execution policy for admission validation.                                               |
| `FheJobSpecV1`                            | Describes deterministic `Add`, `Multiply`, `RotateLeft`, or `Bootstrap` work over ciphertext state keys and commitments.    |
| `CiphertextQuerySpecV1`                   | Queries ciphertext-only state by service, binding, key prefix, result limit, metadata level, and optional inclusion proof.  |
| `DecryptionRequestV1`                     | Requests disclosure for one ciphertext commitment under a decryption-authority policy.                                      |

`FheJobSpecV1::validate_for_execution` checks that the job, execution
policy, and parameter set agree before admission. It also enforces
operation-specific rules: add and multiply need at least two inputs, rotate
and bootstrap need exactly one input, and requested depth, rotation count,
bootstrap count, input count, payload bytes, and deterministic output size
must stay within policy bounds. Ciphertext query results must not return
plaintext rows.

UAID is not the ciphertext and not the FHE policy itself. It is the stable
account capability anchor used to find the account, opaque identifier
claims, and Space Directory bindings that authorize a service or dataspace
flow. FHE schemas govern encrypted payload admission and execution
separately through parameter sets, execution policies, ciphertext
commitments, and decryption authority policies.

Relevant Torii surfaces include:

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

The public metadata boundary is explicit in the schemas: UAID bindings,
opaque identifier records, manifest lifecycle, state-key digests,
ciphertext sizes, ciphertext commitments, policy names, parameter-set
versions, job operations, output state keys, and disclosure request
metadata can be visible. Identifier plaintexts, decrypted state, model
inputs and outputs, and FHE secret keys are outside these public query
records.

## Operational Checklist

- Confirm generated service families with `/openapi.json` on the target
  Torii node, and probe public local SoraFS CID and well-known routes
  directly.
- Treat Soracloud deployment manifests, SoraFS manifests, SoraDNS resolver
  directory records, SoraNet relay directory records, and DA pin intents or
  availability commitments as governance-sensitive artifacts.
- Use the same SORA Nexus profile consistently across validators in one
  network.
- Keep Inrou root and data volumes in manifests instead of relying on ad hoc
  node-local paths.
- Use SoraFS proof verification before promoting content aliases.
- Monitor Sumeragi body state and missing-payload recovery, SoraFS gateway
  refusals, SoraDNS RAD freshness, and Soracloud rollout health.
- For public testnet usage, use the Taira profile and start with
  [Connect to SORA Nexus dataspaces](/get-started/sora-nexus-dataspaces.md).

See also:

- [Torii endpoints](/reference/torii-endpoints.md)
- [Data event filters](/blockchain/filters.md#data-event-filters)
- [Query reference](/reference/queries.md#nexus-data-availability-and-packages)
- [Canonical Taira validator configuration at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
