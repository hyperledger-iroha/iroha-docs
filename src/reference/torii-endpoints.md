# Torii Endpoints

Torii is the HTTP, SSE, and WebSocket gateway for Iroha 3. It serves both ledger-facing APIs and operator endpoints.

The current protocol rules are:

- the canonical binary format is **Norito**
- endpoints that offer both representations answer in JSON when the request has no `Accept` header or only `*/*` or `application/*` ranges with a nonzero quality; send `Accept: application/x-norito` for Norito
- metrics are exposed in Prometheus format

Use this page to find the route family for a task, the credentials it needs, and the rules shared by all routes. The [Torii API console](/reference/torii-api-console.md) lists every documented operation with its parameters and schemas.

For format details, content negotiation, layout flags, schema hashes, and Norito RPC guidance, see the [Norito reference](/reference/norito.md).

## Common Endpoints

| Endpoint                                 | Format         | Purpose                                                              |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions`         | Norito or JSON | Submit a signed transaction; `202` means admitted, not executed      |
| `GET /v1/pipeline/transactions/status`   | Norito or JSON | Read the pipeline status of one transaction hash                     |
| `POST /v1/pipeline/transactions/batch`   | Norito         | Submit several independent signed transactions in one request        |
| `POST /v1/pipeline/transactions/details` | Norito or JSON | Read the full record of one transaction with a signed query          |
| `POST /v1/fees/quote`                    | JSON           | Quote the fee intent of an unsigned transaction                      |
| `POST /v1/query`                         | Norito or JSON | Submit a signed query                                                |
| `GET /v1/events/ws`                      | WebSocket      | Subscribe to event streams                                           |
| `GET /v1/events/sse`                     | SSE            | Subscribe to event streams over SSE                                  |
| `GET /v1/blocks/stream`                  | WebSocket      | Stream committed blocks                                              |
| `GET /v1/peers`                          | Norito or JSON | Online peers; requires an operator signature                         |
| `GET /livez`                             | Text           | Process-only liveness; it does not imply protocol readiness          |
| `GET /readyz`                    | Text           | Ready when consensus admission and beacon custody are available; `503` during Emergency Fast startup or when a configured ISO 20022 bridge cannot persist audit records |
| `GET /health`                            | Text           | Confirms that Torii answers requests; it does not test readiness     |
| `GET /v1/api/version`            | Text           | Canonical signed-block wire version; `503` before genesis        |
| `GET /status`                    | Norito or JSON | High-level diagnostic status                                     |
| `GET /metrics`                           | Prometheus     | Prometheus scrape endpoint                                           |
| `GET /v1/schema`                         | JSON           | Number of data-model types of each kind, with 64 sample type names   |
| `GET /openapi.json`                      | JSON           | OpenAPI document for the active Torii HTTP routes                    |
| `GET /v1/parameters`                     | JSON           | Node parameter snapshot                                              |
| `GET /v1/node/capabilities`              | JSON           | Node capability and data-model metadata                              |
| `GET /v1/accounts/capabilities`          | JSON           | Network identity and signing algorithms, readable without an account |
| `GET /v1/time/now`                       | JSON           | Network time snapshot with offset and confidence                     |
| `GET /v1/time/status`                    | JSON           | Time synchronization diagnostics; requires an operator signature     |

`/readyz` returns `Ready` when consensus admission is available. It returns `503` while the consensus driver is absent or stopped, when the node runs in emergency Fast mode, or when an enabled ISO 20022 bridge cannot persist its audit records. Use `/readyz` to gate traffic and `/livez` to decide on restarts.

SSE routes answer `Accept: text/event-stream`:

```http
Accept: text/event-stream
```

A request that accepts only another media type is rejected with `406`. If the stream cannot be opened, for example because authentication failed, Torii returns an ordinary JSON error envelope with its own status code. The event and block streams keep no replay log for `Last-Event-ID`: `/v1/events/sse` and `/v1/events/ws` deliver only events that occur after the subscription, while `/v1/blocks/stream` resumes from the block height named in its subscription request. WebSocket clients offer the subprotocol `iroha-norito-v1`. See the [stream-events recipe](/cookbook/stream-events.md) for a complete client.

`/openapi.json` is the generated specification for the routes in the schema, not a complete route inventory. A node omits operations that its build does not include, and some mounted routes, such as the public SoraFS gateway and the hosted app gateway, are not in the document. Generate route clients from the live document. Use the [Torii API console](/reference/torii-api-console.md) to load that live document, test JSON routes, copy curl requests, and generate client code from the current schema.

Every catalog-backed OpenAPI operation includes an `x-iroha-route-auth` object. Catalog-backed MCP tools expose the same information as `_meta["iroha/routeAuth"]`. Both projections carry `schemaVersion`, `stableRouteId`, `authentication`, and `admission`. Treat version `1` as an exact format: reject an unsupported `schemaVersion` instead of guessing how its authentication or admission labels should be interpreted. The route metadata describes the request boundary; it does not replace the credentials required by that boundary.

## Authentication at a Glance

The `authentication` label tells you which credentials a route expects:

| `authentication`                       | What the caller sends                                                                                           |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated`                      | Nothing route-specific                                                                                          |
| `torii_default`                        | Nothing by default; an `x-api-token` header when the node sets `torii.require_api_token`                        |
| `canonical_account_signature`          | The [app account headers](#app-account-request-protocol) of a registered account                                |
| `optional_canonical_account_signature` | Nothing for public data spaces, or the app account headers to include restricted data spaces the account may read |
| `canonical_signed_body`                | A body that is itself signed, such as a transaction or a signed query                                           |
| `operator_signature`                   | The [operator headers](#operator-request-protocol) of an allow-listed key                                       |
| `operator_credential_exchange`         | WebAuthn enrollment or login data for the operator session routes                                               |
| `onboarding_token`                     | A dedicated token in `x-iroha-onboarding-token`, for sponsored account onboarding                               |
| `identity_bound_signature`             | An operator-style signature by a specific validator or governed auditor key                                     |
| `protocol_handshake`                   | Credentials defined by the protocol, such as a Connect session token or a SoraFS stream token                   |
| `manifest_conditional_content`         | Nothing for a public content bundle, or the app account headers for a role-gated or sponsor-gated bundle        |
| `nested_route_authentication`          | The credentials of the route that an MCP tool call selects, passed in the tool arguments                        |

The API token is a node-wide control. When it is enabled, it applies in addition to the credentials in the table. The root of an independent private data space always requires an API token.

## Try Live Taira Routes

The public Taira testnet exposes the same Torii JSON surface that application clients use for read-only exploration. These commands do not require keys:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

Try resource reads against the current world state:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

If a public testnet route returns `502`, times out, or reports a saturated queue, treat it as an endpoint availability issue and retry later before debugging your client code.

## Consensus and Runtime Endpoints

Every Sumeragi route below requires the operator request signature. All of them except the evidence routes also require a telemetry-enabled build and a [telemetry profile](#telemetry-profiles) that exposes them.

| Endpoint                          | Format         | Purpose                                                 |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status`         | Norito or JSON | Authoritative reducer-owned consensus status            |
| `GET /v1/sumeragi/diagnostics`    | JSON           | Non-authoritative pipeline, queue, and lane diagnostics |
| `GET /v1/sumeragi/status/sse`     | SSE            | Continuous authoritative consensus status stream        |
| `GET /v1/sumeragi/lanes`          | Norito or JSON | Committed lanes and this node's instance of each lane   |
| `GET /v1/sumeragi/consensus-keys` | JSON           | Active consensus keys                                   |
| `GET /v1/sumeragi/bls-keys`       | JSON           | Active BLS consensus keys                               |
| `GET /v1/sumeragi/params`         | JSON           | Current on-chain Sumeragi parameters                    |
| `GET /v1/sumeragi/evidence`       | JSON           | Evidence records, optionally filtered by query string   |
| `GET /v1/sumeragi/evidence/count` | JSON           | Evidence record count                                   |

The current round, leader, lock, and committed height are fields of the status snapshot. To verify finality from outside the validator set, use the `/v1/bridge/finality/*` proofs instead of operator diagnostics.

A runtime upgrade is a governed change set. The routes below never activate one: they draft proposals and attestations for local signing, and the network applies an approved change set at its effective height.

| Endpoint                                | Authentication     | Purpose                                                                             |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active`            | Account signature  | Active IVM ABI version                                                              |
| `GET /v1/runtime/abi/hash`              | None               | Active IVM ABI hash                                                                 |
| `GET /v1/runtime/metrics`               | Account signature  | Runtime metrics snapshot                                                            |
| `GET /v1/runtime/release`               | Operator signature | This node's release and whether it can execute the current and scheduled selections |
| `GET /v1/runtime/upgrades`              | Operator signature | Committed runtime selection and every recorded change set                           |
| `POST /v1/runtime/upgrades/draft`       | Operator signature | Draft the change set that activates an addition shipped in this release             |
| `POST /v1/runtime/upgrades/propose`     | Operator signature | Draft the SORA Parliament proposal that schedules a change set                      |
| `POST /v1/runtime/upgrades/attest/{id}` | Operator signature | Draft this validator's statement that its release supports a scheduled change set   |
| `POST /v1/runtime/upgrades/cancel/{id}` | Operator signature | Draft the proposal that withdraws a scheduled change set                            |
| `POST /v1/runtime/migrations/draft`     | Operator signature | Draft one step of a storage migration                                               |
| `GET /v1/runtime/containments`          | Operator signature | Emergency containments and their status                                             |
| `GET /v1/runtime/boundaries`            | Operator signature | History boundaries: adoption anchor, startup floors, and checkpoints                |
| `GET /v1/runtime/checkpoint/package`    | Operator signature | Descriptor of the checkpoint package this node serves to a new node                 |

## App and SORA Nexus Route Families {#app-and-sora-route-families}

When Torii is built with the app-facing feature set, it exposes additional JSON families for explorers, SORA services, bridge flows, proofs, and storage. The standard node build includes that feature set, but a family only answers usefully when the network has the matching state or service.

`/openapi.json` describes the routes registered in the generated app-API catalog; it is authoritative for the entries it contains, not for every route mounted by the process. In particular, public local SoraFS CID and well-known routes are mounted outside that generated document and must be probed directly.

The tables below group every family by task. "Account" means the [app account headers](#app-account-request-protocol), "optional account" means that an unsigned request sees only public data spaces, "operator" means the [operator headers](#operator-request-protocol), and "none" means only the node-wide API token applies. The [API console](/reference/torii-api-console.md) lists the remaining routes of each family.

Routes whose names contain `draft`, `prepare`, `plan`, `propose`, or `instructions` return an unsigned instruction or transaction for the caller to check and sign locally. Torii never accepts a private key.

### Accounts, Names, and Identity

| Route family                                   | Authentication                                           | Purpose and main routes                                                                                                                                                                     |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*`                               | Optional account                                         | List accounts and read one account's assets, history, transactions, roles, and permissions; `/v1/accounts/{uaid}/portfolio` totals holdings across the accounts of one universal account ID |
| `/v1/accounts/{account_id}/signing-key`        | None                                                     | Read the off-chain signing key that an account registered, if any                                                                                                                           |
| `/v1/accounts/onboard/*`                       | Onboarding token                                         | Create an account whose fees a sponsor pays; `/v1/accounts/onboarding/readiness` reports whether the service is ready                                                                       |
| `/v1/accounts/faucet/*`                        | Proof-of-work puzzle                                     | Request test funds on a network that runs a faucet; start from `/v1/accounts/faucet/puzzle`                                                                                                 |
| `/v1/accounts/recovery/*`                      | Account                                                  | Set guardians and propose, approve, cancel, or finalize the replacement of a lost controller                                                                                                |
| `/v1/aliases/*`                                | Account; optional account for `resolve` and `by-account` | Resolve account aliases and plan alias setup, renewal, and automatic renewal                                                                                                                |
| `/v1/sns/*`                                    | None                                                     | Read SORA Name Service names and suffix policies                                                                                                                                            |
| `/v1/identifiers/*`, `/v1/identifier-policies` | Account to resolve; none for policies and receipts       | Resolve an encrypted identifier, such as a phone number, to an account under a published policy                                                                                             |
| `/v1/multisig/*`                               | Account                                                  | Propose, approve, cancel, and query multisig proposals                                                                                                                                      |
| `/v1/roles`                                    | Optional account                                         | List roles and their permissions                                                                                                                                                            |
| `/v1/space-directory/*`                        | Optional account to read; account to draft               | Read or draft the manifests that bind a universal account ID to data spaces                                                                                                                  |

### Assets and Payments

| Route family                                                                            | Authentication                             | Purpose and main routes                                                                                     |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains`                                                                           | Optional account                           | List and query domains                                                                                      |
| `/v1/assets/*`                                                                          | Optional account; account for `transfer`   | Read asset definitions, holders, and movements, resolve asset aliases, and prepare or submit a transfer     |
| `/v1/nfts`, `/v1/rwas`                                                                  | Optional account                           | List and query NFTs and real-world asset lots                                                               |
| `/v1/nft-offers/*`                                                                      | None                                       | Read one-shot NFT sale offers and whether the native NFT market is available                                |
| `/v1/bonds/*`                                                                           | None                                       | Read bonds and the entitlements of their holders                                                            |
| `/v1/confidential/assets/{definition_id}/transitions`                                   | None                                       | Read the policy transitions of a confidential asset                                                         |
| `/v1/controls/asset-transfer/query`                                                     | Account                                    | Read the freeze and limit controls that apply to an asset transfer                                          |
| `/v1/repo/agreements`                                                                   | None for the list; account to query        | List repurchase agreements                                                                                  |
| `/v1/subscriptions/*`                                                                   | None to read; account to change            | Read plans and subscriptions, record usage, charge, pause, resume, or cancel                                |
| `/v1/retail/recipients/*`                                                               | Account                                    | Look up a payment recipient through the bank routes that the operator configured                            |
| `/v1/fees/quote`, `/v1/fee-sponsor-programs/by-id`, `/v1/fee-sponsor-enrollments/by-id` | Account                                    | Quote the fee intent of a transaction and read fee-sponsor programs and enrollments                         |
| `/v1/validation-fee/*`                                                                  | Account                                    | Quote validation fees and read the account's monthly status, statements, receipts, and governance proposals |
| `/v1/kagemusha/*`                                                                       | Account                                    | Enroll an offline-cash wallet and recover its load receipts and ledger finality                             |
| `/v1/iso20022/*`                                                                        | Operator, plus a participant or audit role | Submit and track [ISO 20022 messages](#iso-20022-bridge)                                                    |

### Transactions, History, and Proofs

| Route family                      | Authentication                                                                      | Purpose and main routes                                                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*`                  | Signed body to submit; none for `status`; operator for recovery and preflight       | Submit transactions and follow them through the pipeline                                                                                         |
| `/v1/transactions/query`          | Optional account                                                                    | Query committed transactions, newest first                                                                                                       |
| `/v1/explorer/*`                  | Optional account; account for `metrics`                                             | [Explorer views](#ledger-visibility-and-explorer-cursors) of accounts, assets, domains, blocks, transactions, and instructions, with SSE streams |
| `/v1/ledger/*`                    | None for `headers`, `state`, and `state-proof`; account for blocks and block proofs | Read block headers, state roots, and proofs that an entry belongs to a block                                                                     |
| `/v1/bridge/finality/*`           | None                                                                                | Read finality proofs and bundles that a client outside the validator set can verify                                                              |
| `/v1/proofs/*`                    | None for one proof; signed body to query; operator for `retention`                  | Read the records of verified proofs                                                                                                              |
| `/v1/zk/*`                        | None for keys, proofs, and tags; account for the rest                               | Read verifying keys and proof records, store proof attachments, and verify a batch of proofs                                                     |
| `/v1/privacy/*`                   | Account for `capabilities`; issuer credential for issuance                          | Read privacy protocol capabilities and issue anonymous credentials when the deployment configures an issuer                                      |
| `/v1/triggers/*`                  | Operator for `completed`; none for lifecycle proofs                                 | Read completed trigger executions and trigger lifecycle witnesses                                                                                |
| `/v1/amx/debit-approval/{height}` | Account with `CanReadAllLedgerData`                                                 | Prove a debit approval of an atomic cross-data space transaction at one height                                                                    |

### Contracts, Governance, and Applications

| Route family                      | Authentication                                                                             | Purpose and main routes                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*`                 | Optional account for activity, events, and rollups; none for `state`; account for the rest | Call, simulate, view, and inspect [smart contracts](/blockchain/smart-contracts.md)                                                |
| `/v1/gov/*`                       | Account for most routes; none for anonymous ballots                                        | Read referenda, locks, and tallies, draft Parliament proposals and transitions, and cast ballots; `/v1/gov/stream` streams updates |
| `/v1/ministry/agenda/proposals/*` | Account                                                                                    | Draft and read agenda proposals for the Ministry of Information                                                                    |
| `/v1/musubi/*`                    | Account                                                                                    | Query the Musubi package registry under `queries/` and build its instructions under `instructions/`                                |
| `/v1/games/*`                     | None                                                                                       | Read the supported game profiles, sessions, and session proofs                                                                     |
| `/v1/ram-lfe/*`                   | None for policies; account to execute                                                      | Run [hidden-function programs](/blockchain/ram-lfe.md#torii-routes) and verify their receipts                                      |
| `/v1/soracles/*`                  | None                                                                                       | Read oracle feeds, their history, and the latest DeFi attestation                                                                  |
| `/v1/connect/*`                   | Connect session tokens                                                                     | Create [Iroha Connect](/cookbook/wallet-connect.md) sessions between an app and a wallet and relay their WebSocket frames          |
| `/v1/kaigi/*`                     | See [Kaigi sessions](#kaigi-sessions)                                                      | Read meeting records, signaling metadata, and relay state                                                                          |
| `/v1/notify/devices`              | Account                                                                                    | Register or remove a device for push notifications                                                                                 |
| `/v1/webhooks/*`                  | Operator                                                                                   | Register, list, or delete webhooks                                                                                                 |
| `/v1/mcp`                         | Those of the selected tool's route                                                         | Offer Torii routes as Model Context Protocol tools; the default profile is `read_only` and hides operator routes                   |

### SORA Nexus, Bridges, and Storage {#nexus-bridges-and-storage}

| Route family                                        | Authentication                                                                                               | Purpose and main routes                                                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*`                                       | None for lifecycle, staking, and public lanes; account or an identity-bound signature for private settlement | Read data space lifecycle, validators, stake, and pending rewards; prepare staking; carry out private settlements and private swaps |
| `/v1/sccp/*`                                        | None                                                                                                         | Read SCCP light clients, committees, messages, proofs, controls, and governance readiness                                          |
| `/v1/da/*`                                          | None for manifests, commitments, and policies; account to ingest or prove                                    | Ingest [data-availability](/blockchain/sora-nexus-services.md) payloads and prove or verify their commitments                      |
| `/v1/sorafs/*`                                      | Depends on the task                                                                                          | Pin, publish, repair, and audit stored content; discover providers; follow appeals, moderation, billing, and transparency reports  |
| `/routing/v1/*`                                     | None                                                                                                         | Find the providers of a content ID or the addresses of a peer                                                                      |
| `/sorafs/cid/{cid}`, `/.well-known/sorafs/manifest` | None                                                                                                         | Serve SoraFS content from this node                                                                                                |
| `/v1/evidence/*`                                    | Account of an assigned juror, auditor, or reviewer                                                           | View SoraFS moderation evidence under a time-limited session, legal holds, and an access log                                       |
| `/v1/soracloud/*`                                   | Account; none for public discovery                                                                           | Deploy and operate SoraCloud services, apps, agents, models, and training jobs                                                     |
| `/v1/content/{bundle}/{path}`                       | Depends on the bundle manifest                                                                               | Serve a file from an on-chain content bundle                                                                                       |
| `/api/*`, `/v1/app-api/*`, `/v1/api/cid/*`          | Set by the hosted service                                                                                    | Route requests to an application hosted on SoraCloud                                                                               |
| `/v1/soradns/directory/*`                           | None                                                                                                         | Read the latest SoraDNS resolver directory and its events                                                                          |
| `/v1/vpn/*`                                         | Account; none for `profile`                                                                                  | Quote and open SoraNet VPN sessions and read their receipts                                                                        |
| `/v1/soranet/privacy/*`                             | Operator                                                                                                     | Collect privacy-preserving relay telemetry                                                                                         |

SCCP is the SORA cross-chain protocol. Its routes only read committed state; a transfer needs a route that Parliament has activated, and the protocol is not qualified for production use.

### Node Operation

| Route family                          | Authentication                                                | Purpose and main routes                                                                                    |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*`                          | None for `capabilities`; operator or account for projections  | Read the ABI version, data-model version, and query capabilities of the node                               |
| `/v1/configuration`, `/v1/policy`     | Operator                                                      | Read the active node configuration and admission policy                                                    |
| `/v1/operator/auth/*`                 | WebAuthn, or operator to manage credentials                   | Enroll operator security keys and open [operator sessions](#operator-request-protocol)                     |
| `/v1/telemetry/*`                     | None                                                          | Read the latest peer telemetry snapshot or stream live network telemetry                                   |
| `/v1/sumeragi/*`, `/v1/runtime/*`     | See [consensus and runtime](#consensus-and-runtime-endpoints) | Observe consensus and prepare runtime upgrades                                                             |
| `/v1/debug/*`, `/debug/pprof/profile` | Operator                                                      | Inspect the cross-data space proof cache; CPU profiling needs a build with the `profiling-endpoint` feature |

### Pipeline status read limits

`GET /v1/pipeline/transactions/status` can refuse a read because of resource limits:

- **413, `history_read_exceeds_request_budget`:** A required history item exceeds the request budget. `details.field` identifies the resource, `details.actual` the required quantity, and `details.expected` the limit. The response has no retry hint; repeating the same request with the same budget does not resolve this limit.
- **429:** Local read capacity prevented completion. Wait according to `Retry-After` and the matching `details.retry_after_seconds` hint before retrying.

Neither refusal establishes transaction absence or a terminal execution outcome.

## Collection Queries

Routes that list a collection, such as `/v1/accounts`, `/v1/assets/definitions`, `/v1/nfts`, `/v1/transactions/query`, and `/v1/subscriptions`, share one query language. Send the controls as query parameters to the `GET` route or as JSON members to the matching `POST .../query` route.

| Control         | Meaning                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter`        | Condition on the row fields, at most 32 KiB                                                  |
| `sort`          | Up to 8 fields separated by commas; a leading `-` sorts in descending order                  |
| `select`        | Up to 64 fields to return                                                                    |
| `limit`         | Rows per page; the default is 100 and the maximum is 500 unless the operator changes them    |
| `cursor`        | The `next_cursor` value of the previous page                                                 |
| `include_total` | Count every matching row and return the count as `total`                                     |
| `aggregate`     | `POST` only: group rows and compute `count`, `sum`, `min`, `max`, `avg`, or `distinct_count` |

A filter compares fields with `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is null`, or `exists()`, and combines conditions with `and`, `or`, and `not`. The response always has the same shape:

```json
{ "items": [], "next_cursor": null }
```

Continue until `next_cursor` is `null`. A page can be short or empty and still have a next page. History collections, such as transactions, account history, asset movements, and contract events, return the newest rows first and reject `sort`, `include_total`, and `aggregate`.

Torii ignores nothing silently: an unknown parameter, a field that the collection does not expose, or a malformed value returns `400` with a code that names the control, such as `invalid_filter` or `invalid_cursor`. A query that inspects too many rows fails with `query_scan_limit_exceeded`; narrow the filter. The [collection query specification](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md) lists the fields of every collection.

These collections share one query language and page envelope. Where both methods exist, `GET` and `POST …/query` share query semantics, and only `POST` accepts `aggregate`. For repo agreements, `POST` requires a canonical account signature, while `GET` permits unsigned reads:

| Collection | List | Query |
| --- | --- | --- |
| domains | `GET /v1/domains` | `POST /v1/domains/query` |
| accounts | `GET /v1/accounts` | `POST /v1/accounts/query` |
| asset definitions | `GET /v1/assets/definitions` | `POST /v1/assets/definitions/query` |
| NFTs | `GET /v1/nfts` | `POST /v1/nfts/query` |
| RWA lots | `GET /v1/rwas` | `POST /v1/rwas/query` |
| account balances | `GET /v1/accounts/{account_id}/assets` | `POST /v1/accounts/{account_id}/assets/query` |
| asset holders | `GET /v1/assets/{definition_id}/holders` | `POST /v1/assets/{definition_id}/holders/query` |
| asset movements | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
| transactions | — | `POST /v1/transactions/query` |
| account transactions | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
| repo agreements | `GET /v1/repo/agreements` | `POST /v1/repo/agreements/query` |
| account permissions | `GET /v1/accounts/{account_id}/permissions` | `POST /v1/accounts/{account_id}/permissions/query` |
| subscription plans | `GET /v1/subscriptions/plans` | `POST /v1/subscriptions/plans/query` |
| subscriptions | `GET /v1/subscriptions` | `POST /v1/subscriptions/query` |
| UAID manifests | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
| account movements | `GET /v1/accounts/{account_id}/history` | `POST /v1/accounts/{account_id}/history/query` |
| contract activity | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| contract events | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| bonds | `GET /v1/bonds` | — |
| bond entitlements | `GET /v1/bonds/{bond_id}/entitlements` | — |

Permission rows contain `name` and `payload`, including direct and role-inherited grants. Subscription plans contain `id`, `provider`, `billing`, and `pricing`. Subscriptions are flat rows with `id`, `owned_by`, a lower-case `status`, their state fields, `invoice`, and `plan`. UAID manifest records are in `items`; the UAID scopes the path and cursor.

## Account Authentication, Visibility, and Explorer Cursors

### App Account Request Protocol

<FlowScene name="signedRequest">

1. The client builds the request bytes for one network and signs them.
2. The request carries the account, the public key, the signature, the time, and a nonce.
3. Torii checks that the key belongs to the account, that the signature is valid, and that the request is recent and new.
4. Torii reads only the data spaces that this account may see.
5. The client receives the result.

</FlowScene>

App-facing routes accept either no authentication headers, one direct single-key proof, or one multisig witness. Every authentication header must appear at most once.

For a direct proof, send all five headers together:

- `X-Iroha-Account`: the exact canonical lowercase `0x` account-address hex or an active canonical ASCII account alias. I105 text is not safe as an HTTP field value; use the canonical hex spelling for that account.
- `X-Iroha-Public-Key`: the signer's canonical public-key bytes, without an algorithm tag, as strict padded base64. An account ID is a commitment to a controller and does not contain the key, so the request must present it.
- `X-Iroha-Signature`: the strict padded-base64 signature payload.
- `X-Iroha-Timestamp-Ms`: a canonical unsigned decimal Unix timestamp in milliseconds, within the configured skew window.
- `X-Iroha-Nonce`: 1 to 256 printable ASCII bytes (`0x21` through `0x7e`), unique within the replay window.

The registered single-key controller signs these exact bytes:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Canonical query construction parses the raw query as `application/x-www-form-urlencoded` (`+` means space), percent-decodes its pairs, sorts them by `(key, value)`, and form-encodes them again. The protocol admits at most 64 decoded pairs and 64 KiB of raw query text. Hash the body bytes exactly as transmitted. Do not insert a separator between the fixed 32-byte network ID and the uppercase method.

The V1 verifier also caps the method token at 32 bytes, the percent-encoded request path at 64 KiB, and a direct account identity at 36 KiB before parsing. Account aliases have the tighter structural limit of three name segments plus their separators. Exceeding a bound fails authentication before signature verification or source-sized allocation.

An account can register a separate off-chain signing key once the network has activated the `iroha.account.signing_key.v1` addition. Such an account authenticates Torii requests only with that key: requests signed by its controller, and multisig witnesses, are refused. The signature then covers a purpose-bound envelope around the request instead of the request bytes alone. Read the registered key and its generation from `GET /v1/accounts/{account_id}/signing-key`, and see the [signing-key specification](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md) for the envelope.

A multisig controller must instead send `X-Iroha-Witness` as strict padded-base64 canonical Norito and omit `X-Iroha-Public-Key`, `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms`, and `X-Iroha-Nonce`. `X-Iroha-Account` is optional in this form; when present, it must equal the witness `subject_account`. The `CanonicalRequestWitnessV1` contains `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, an Iroha `Hash` of the exact-network request bytes through the body digest but without freshness fields, at most 64 member signatures, and the account's multisig policy. Each signature names its member by index, in increasing order. Each member signs the canonical Norito encoding of that same payload without the signatures and the policy. Torii checks that the policy matches the account commitment, and the verified members must satisfy it. The encoded witness is capped at 1 MiB.

Supplying no authentication headers selects anonymous access. Supplying any partial, mixed, repeated, malformed, stale, or replayed proof fails authentication; it never falls back to anonymous visibility.

### Operator Request Protocol

Routes marked as operator-authenticated require all four singleton headers:

- `x-iroha-operator-public-key`: the canonical Iroha multihash public key.
- `x-iroha-operator-timestamp-ms`: the canonical unsigned decimal Unix timestamp in milliseconds.
- `x-iroha-operator-nonce`: 1 to 256 printable ASCII bytes, unique for that key within the replay window.
- `x-iroha-operator-signature`: the strict padded-base64 signature payload.

Header values must not contain surrounding whitespace. The operator key signs:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

The path, query, body, timestamp, and nonce rules are the same canonical rules used by the app protocol. The key must also be admitted by `[torii.operator_signatures]`: list it in `allowed_public_keys`, or explicitly enable `allow_node_key` when using the node key. Replay-cache saturation fails closed with `503 Service Unavailable`.

The exact request signature is always mandatory. When `[torii.operator_auth].enabled = true`, each ordinary operator route also requires a valid `x-iroha-operator-session`; when `require_mtls = true`, it additionally requires `x-forwarded-client-cert` from a trusted ingress. Neither factor replaces the request signature.

WebAuthn enrollment and login use these four JSON endpoints:

| Method and endpoint                           | Purpose                                  |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | Begin WebAuthn credential enrollment     |
| `POST /v1/operator/auth/registration/verify`  | Verify and persist the credential        |
| `POST /v1/operator/auth/login/options`        | Begin WebAuthn authentication            |
| `POST /v1/operator/auth/login/verify`         | Verify the assertion and issue a session |

Configure `torii.operator_auth.tokens` with dedicated bootstrap values. Before any credential exists, send one as `x-iroha-operator-token` to begin the first registration. That token never authorizes an ordinary operator route, and listener `x-api-token` values are never reused for this flow. Once a credential exists, enrolling another credential requires an authenticated session. Login verification returns the session token to send alongside every fresh exact-network operator request signature. Credentials persist under `<torii.data_dir>/operator_auth/operator_webauthn.json`. An operator lists them with `GET /v1/operator/auth/credentials` and removes one with `DELETE /v1/operator/auth/credentials/{credential_id}`.

ISO 20022 routes apply two independent checks. The request must first pass this operator allowlist and signature protocol; the ISO handler then requires the same key to occupy the exact participant or audit role described below.

### Ledger Visibility and Explorer Cursors

App-facing ledger reads use the optional app account boundary above. An unsigned request receives only data spaces configured as public. A valid signed request adds data spaces bound to the caller's current UAID, each restricted data space named by an exact `CanReadRestrictedDataspace { dataspace }` permission, or all routes when the account has `CanReadAllLedgerData`.

Use the route that matches the caller's authority:

| Method and endpoint                      | Authentication and visibility                                                          |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query`            | Optional account signature; applies the caller's visibility                            |
| `POST /v1/pipeline/transactions/details` | Signed query body; reads one transaction in full                                       |
| `GET /v1/triggers/completed`             | Operator request signature; reads trigger completions from committed execution results |

The same visibility object filters account, domain, asset-definition, asset, NFT, RWA, holder, and Explorer reads. An absent object and an object that is outside the caller's visible routes are intentionally indistinguishable. Committed transaction and instruction history is shown only when every route leg recorded for the transaction is visible. A mixed-data space transaction is therefore hidden when even one participant leg is outside the caller's scope; missing, stale, or malformed routing context is visible only to a global reader.

Torii applies this scope before user filters, pagination, counts, or projections on SSE, WebSocket, contract-event, and replay paths. Long-lived streams re-evaluate the same authorization as ledger permissions change and terminate with a generic authorization failure after access is revoked.

Explorer collections accept the `filter`, `select`, `limit`, and `cursor` controls of [collection queries](#collection-queries) and reject `sort`, `include_total`, and `aggregate`. The world-backed collections (accounts, domains, asset definitions, assets, NFTs, and RWAs) use opaque canonical base64url keyset cursors. The default page limit is 25, the maximum is 100, and one page inspects at most 512 candidate keys. Each cursor is bound to its collection, filters, canonical last key, and the caller's visible route-set digest, so it cannot be replayed on another query or after the caller's visibility changes.

The feeds are `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions`, and `instructions/latest`. Read one with `GET /v1/explorer/{collection}` or `POST /v1/explorer/{collection}/query`. A `blocks` page can hold up to 1,000 rows. Membership filters accept one string equality in the outer conjunction: `domain` and `with_asset` for accounts, `domain` for NFTs and RWAs, `asset_id` for transactions, and `account` or `asset_id` for instructions.

Block, transaction, latest-transaction, instruction, and latest-instruction history cursors additionally pin the committed snapshot height and block hash. Every response contains `items` and `next_cursor`. A cursor for another route or filter set, a changed visibility digest, or a snapshot that the node can no longer validate fails closed. History scanning remains inside Torii's query-admission permit while the blocking worker runs.

Explorer SSE streams emit filtered summaries and recompute visibility as ledger permissions change: losing access held at admission closes the feed, and revoking a data space grant acquired later narrows subsequent output. Event streams such as `GET /v1/events/sse` end once the reader loses any data space scope the stream has observed. The native `GET /v1/blocks/stream` route is different: it emits complete signed blocks, requires `CanReadAllLedgerData` during the handshake, and closes if that permission is later revoked. Do not use the native stream for an explorer scoped to data spaces.

The live `GET /v1/sumeragi/status/sse` consensus-diagnostic stream is also not an anonymous data space feed. It requires the complete operator-signature header quartet on every connection attempt. Clients generate a fresh signature for the exact stream URI and do not follow redirects or replay a signed attempt through an automatic transport retry.

## ISO 20022 Bridge

Torii mounts the ISO 20022 bridge under `/v1/iso20022/*` in every build; it serves submissions only when `torii.iso_bridge.enabled` is set. The bridge is intentionally scoped: it is not a general-purpose ISO 20022 clearing gateway, but a supported subset for turning selected payment messages into signed atomic settlements on Iroha and for tracking their ledger status.

Configure a durable local `torii.iso_bridge.store_dir` before admitting any submission. The configuration field is optional only so a node can start for read-only or diagnostic use: every authenticated ISO submission requires the directory, and returns retryable `503 Service Unavailable` when persistence is absent or a replay-tombstone or rich-record write fails.

### Torii ISO 20022 Endpoints

| Method and endpoint                          | Purpose                                                                                            |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008`                  | Submit an FI-to-FI customer credit transfer and build the matching atomic settlement               |
| `POST /v1/iso20022/pacs009`                  | Submit an FI-to-FI credit transfer used for PvP or securities-related cash funding                 |
| `POST /v1/iso20022/pacs002`                  | Submit a counterparty-owned payment status report; settlement needs committed transaction evidence |
| `POST /v1/iso20022/pacs004`                  | Submit a counterparty-owned payment return                                                         |
| `POST /v1/iso20022/camt056`                  | Submit an originator-owned payment cancellation request                                            |
| `POST /v1/iso20022/sese023`                  | Submit a securities settlement instruction                                                         |
| `POST /v1/iso20022/sese024`                  | Submit a counterparty-owned securities settlement status message                                   |
| `POST /v1/iso20022/sese025`                  | Submit a counterparty-owned securities settlement confirmation                                     |
| `POST /v1/iso20022/colr012`                  | Submit a collateral substitution message                                                           |
| `GET /v1/iso20022/messages/{msg_id}`         | Read the canonical bridge record for one message                                                   |
| `GET /v1/iso20022/audit/messages`            | Read the tamper-evident message audit manifest                                                     |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | Render the current payment status as `pacs.002` XML                                                |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | Render the current payment return as `pacs.004` XML                                                |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | Render the current cancellation resolution as `camt.029` XML                                       |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | Render the current settlement status as `sese.024` XML                                             |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | Render the current settlement confirmation as `sese.025` XML                                       |

`pacs.008` submissions must provide the message ID, a UETR, interbank settlement amount, currency, settlement date, debtor and creditor IBANs, and debtor and creditor BICs. When reference data is configured, the bridge also checks the BIC, IBAN, and ISO 4217 currency crosswalks before the generated transaction enters the pipeline.

`pacs.009` submissions must provide the business message ID, message definition ID, creation time, a UETR, interbank settlement amount, currency, settlement date, instructing and instructed agent BICs, and debtor and creditor IBANs. If the message includes `Purp`, the bridge accepts securities-purpose funding only: `Purp=SECU`.

Both endpoints accept XML ISO envelopes only. Each message must also carry one `NexusSettlement` element, in the namespace `urn:iroha:iso20022:nexus:v1`, inside `SplmtryData/Envlp`. It states the sender's settlement intent, and every field is required:

| Field               | Meaning                                                            |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId`         | The network that must execute the settlement                       |
| `ExpiresAtHeight`   | The committed block height after which the settlement must not run |
| `SourceAccountId`   | The account that the debtor IBAN maps to                           |
| `TargetAccountId`   | The account that the creditor IBAN maps to                         |
| `AssetDefinitionId` | The asset that the currency maps to                                |

The values must equal the accounts and asset that the gateway operator configured for the message; the bridge rejects a mismatch instead of choosing one side. Each configured currency also has a maximum amount. The bridge then submits one `SettleAtomic` instruction, so the settlement either completes in full or changes nothing.

The response is `202 Accepted` with `message_id`, `transaction_hash`, `status`, `pacs002_code`, and the resolved ledger/account/asset context. Acceptance is not settlement: poll the message record or its `pacs.002` document until the transaction commits.

### Participant Authorization and Lifecycle Ownership

Every enabled bridge has a participant catalog. Each participant entry has a unique participant ID, one or more operator public keys, one or more financial identifiers, an allowed-profile set, and the `originator`, `counterparty`, or both roles. Operator keys and financial identifiers cannot belong to more than one participant. Configure `audit_admin_keys` separately; an audit-admin key cannot also be a participant mutation key.

All ISO routes require a fresh operator signature. For an initial `pacs.008`, `pacs.009`, `sese.023`, or `colr.012` submission, the authenticated operator must belong to the participant identified by the application header `From` financial identity. The `To` identity must resolve to a configured participant with the `counterparty` role, and the selected profile must be allowed for both parties. Durable admission records the originator, counterparty, admitting participant and operator key, and the original profile and embedded-signature policy.

Lifecycle authorization is derived from that immutable record rather than from caller-selected values:

| Lifecycle message                              | Required participant                               |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | Original counterparty with the `counterparty` role |
| `camt.056`                                     | Original originator with the `originator` role     |

The original profile and signature policy remain pinned for the entire lifecycle, so a caller cannot select a weaker profile for an update. A `pacs.002` code that represents settlement (`ACSC`, `ACCP`, `SETT`, or `SETTLED`) changes the original record to settled only when Torii has committed evidence that the transaction succeeded. Until then the request returns `503` with the code `iso_settlement_outcome_pending`.

Either original party can read its message record and generated outbox documents. The audit endpoint returns only records in which the authenticated participant is the originator or counterparty. A separately configured audit administrator receives a global read-only audit view and cannot submit or change messages. Unknown participants and unrelated message identifiers are not disclosed.

### Durable Replay Identity and Signed Outbox Documents

Replay tombstones are the strict admission boundary. Torii aborts startup for an unreadable, oversized, malformed, misnamed, conflicting, or explicitly-incompatible tombstone. It also aborts for a rich record with an explicitly incompatible schema version, a participant, profile, or signature policy absent from current configuration, or a missing or mismatched live tombstone.

Other rich-record damage is handled differently: unreadable or oversized files, invalid JSON, invalid current-schema records, non-canonical filenames, and conflicting replay identities are logged or skipped. An unreadable or invalid current-version audit index is regenerated from the retained records; only an explicitly incompatible audit-index version aborts startup. Monitor startup logs and reconcile the regenerated audit manifest instead of assuming that every corrupt rich-record file prevents the node from serving.

Each retained rich record keeps immutable participant provenance. A separate durable tombstone keeps the message ID, payload hash, business message ID, and UETR for the complete deduplication TTL even after rich record details are pruned.

Torii persists replay admission before it signs or processes a lifecycle message. It never evicts an unexpired replay identity. If the configured capacity is entirely occupied by protected records or unexpired replay identities, submissions receive retryable `503 Service Unavailable` without mutating lifecycle or accounting state.

Every generated `pacs.002`, `pacs.004`, `camt.029`, `sese.024`, or `sese.025` document is returned as `application/xml` with these response headers:

| Header                         | Meaning                                               |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | Always `iroha.iso20022.outbound.v2`                   |
| `X-Iroha-Iso-Signer`           | Canonical public key for the configured bridge signer |
| `X-Iroha-Iso-Signature`        | Base64 signature over the domain-separated XML bytes  |

Verify the signature over the UTF-8 byte sequence `iroha.iso20022.outbound.v2`, one zero byte, and the exact response body. Do not reformat or normalize the XML before verification.

### Additional Parser and Mapping Support

The IVM ISO helper also validates and materializes the following message families for envelope validation, settlement mapping, or downstream reconciliation. They do not have standalone Torii routes.

| Message family                     | Current support                                                                                                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001`                         | Business application header validation for ISO envelopes, including `BizMsgIdr`, `MsgDefIdr`, creation time, and optional sender/receiver BIC fields |
| `pacs.007`, `pacs.028`, `pacs.029` | Payment reversal, status request, and investigation resolution/status parsing                                                                        |
| `pain.001`, `pain.002`             | Customer payment initiation and payment status report validation                                                                                     |
| `camt.052`, `camt.053`, `camt.054` | Account report, statement, and notification validation                                                                                               |

## Kaigi Sessions

Kaigi records meeting creation, membership changes, relay manifests, usage, and end state on Iroha. Applications own media and signaling transport. Private actions prove knowledge of an opening against the exact authenticated ledger context; signers, original participant accounts, duration, and billed gas remain ledger-visible.

The lifecycle consists of `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `RecordKaigiUsage`, and `EndKaigi`. In `ZkRosterV1` mode, create, join, leave, and end each require a complete commitment, nullifier, current roster root, and authorization proof. Private usage requires its distinct usage proof. A host signature alone cannot replace host creation or end authorization.

Torii exposes the following app-facing reads:

| Route                               | Authentication                          | Purpose                                    |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}`         | none                                    | current call record                        |
| `/v1/kaigi/calls/{call_id}/participation` | canonical exact-network account request | the signed caller's own standing |
| `/v1/kaigi/calls/{call_id}/signals` | canonical exact-network account request | paginated committed signaling metadata     |
| `/v1/kaigi/calls/{call_id}/events`  | canonical exact-network account request | call lifecycle stream                      |
| `/v1/kaigi/relays`                  | allow-listed operator request           | relay summary                              |
| `/v1/kaigi/relays/{relay_id}`       | allow-listed operator request           | one relay's registration and health detail |
| `/v1/kaigi/relays/health`           | allow-listed operator request           | aggregate relay health                     |
| `/v1/kaigi/relays/events`           | canonical exact-network account request | relay registration and health event stream |

The app-facing view is a projection, not the complete authoritative participation ledger. Obtain original identities and participation sequences from authenticated retained state when preparing a proof.

The `participation` and `events` call routes are not in `/openapi.json`.

Relay routes also depend on the deployment's app API and telemetry configuration. Kaigi domain events include `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated`, and `KaigiUsageSummary`. Route reachability alone does not establish proof, media, relay-transport, or deployment qualification.

### CLI Smoke Test

The quickstart command creates a transparent call and prints its identifier and connection hints. The configured account must have authority for the chosen existing fully qualified domain. Every command that submits a transaction needs an explicit fee payer: `--fee-payer authority` charges the submitting account.

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

Use separate registered host and participant accounts for the explicit transparent lifecycle. Run host actions with the host's client configuration and participant actions with the participant's configuration.

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

An authenticated room, which is the default, needs one host invitation per join. Choose `--room-policy public` to let any account join.

For private calls, the simplest choice is `--secret-file`: the CLI keeps the caller's secret in that owner-only file and proves each action locally. To use an external prover instead, use `create --privacy-mode zk-roster-v1` with `--commitment-hex`, `--nullifier-hex`, `--roster-root-hex`, and `--proof-hex`; each later private lifecycle action also needs its complete proof artifacts. The scalar arguments are canonical 32-byte little-endian Pasta values, not marked ledger hashes. The node must have active governed keys selected by `zk.kaigi_authorization_vk` and `zk.kaigi_usage_vk`. Proof or policy failures reject the requested private action.

See [Kaigi authorization in JavaScript](/guide/tutorials/kaigi.md) for the current proof generator, retained-state workflow, and qualification limits.

## Status and Metrics

The status and metrics endpoints are the first things to wire into dashboards:

- `/status` exposes top-level peer, block, queue, and consensus fields
- `/metrics` exposes Prometheus counters, gauges, and histograms

`/status` answers `503` with the code `status_state_busy` when the node is busy with a ledger update. Retry after a moment; `/status/blocks` and `/health` are lighter checks.

SORA Nexus routing is mandatory. Status output includes the configured data spaces and lanes; their catalogs and committed routing state determine the reported topology.

## JSON vs. Norito

Endpoints that offer both representations, such as `/status` and `/v1/sumeragi/status`, answer in JSON when the request has no `Accept` header or only `*/*` or `application/*` ranges with a nonzero quality. Ask for Norito explicitly:

```http
Accept: application/x-norito
```

An endpoint that produces only one representation rejects an `Accept` value that excludes it with `406`. When an endpoint accepts typed Norito directly, use `application/x-norito` as the request content type. See [Norito](/reference/norito.md#torii-and-norito-rpc) for the transport details.

## Telemetry Profiles

Endpoint visibility depends on the node's root-level `telemetry_profile` setting. The current configuration exposes five profile levels:

| Profile     | `/status` | `/metrics` | Developer routes |
| ----------- | --------- | ---------- | ---------------- |
| `disabled`  | no        | no         | no               |
| `operator`  | yes       | no         | no               |
| `extended`  | yes       | yes        | no               |
| `developer` | yes       | no         | yes              |
| `full`      | yes       | yes        | yes              |

The default profile is `operator`. Developer routes are `/v1/sumeragi/params`, `/v1/sumeragi/bls-keys`, and `/v1/debug/axt/cache`. The consensus stream `/v1/sumeragi/status/sse` needs `extended`, `developer`, or `full`. The other consensus and telemetry routes work in every profile except `disabled`.

## CLI Shortcuts

The `iroha` CLI already wraps many of these endpoints:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` works only on a node with the `developer` or `full` [telemetry profile](#telemetry-profiles).

## Upstream References

- [README API and observability overview](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [ISO 20022 bridge implementation](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [Performance and metrics](/guide/advanced/metrics.md)
