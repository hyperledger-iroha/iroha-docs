# Queries

Iroha queries read ledger state without mutating it. The current data model exposes two broad query shapes:

- **singular queries**, which return one object or one value
- **iterable queries**, which return batches of whole items

Use SDK typed builders or the CLI instead of constructing query envelopes by hand. The names below are the current query types exposed by `iroha_data_model::query`.

For application listings, use [Torii collection queries](/cookbook/query-ledger-state.md), which provide filtering, sorting, selected fields, aggregates, and cursor paging. Signed `POST /v1/query` admits singular queries and ten iterable starts. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1`, and `FindAssetEscrowsByAssetDefinitionV1` require ephemeral cursor mode, which returns the first batch without a continuation. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1`, and `FindAssetFiLinkV1` also admit stored cursors. All ten require the match-all predicate, bounded counting, a zero offset, and no metadata sorting. Torii refuses every other iterable shape with HTTP 400 `query_validation_failed` and a message that starts with `signed_query_shape_not_admitted`, names the query, and lists the collection endpoints. The catalog below also covers queries used by on-chain execution; a query's presence here does not mean signed `/v1/query` admits it.

## Runtime and Configuration

| Query | Purpose |
| --- | --- |
| `FindAbiVersion` | Return the executor ABI version. |
| `FindExecutorDataModel` | Return the executor data-model description. |
| `FindParameters` | Return on-chain executor configuration parameters. |

## Accounts and Permissions

| Query | Purpose |
| --- | --- |
| `FindAccountById` | Find one account by canonical account ID. |
| `FindAccountByAlias` | Resolve an account alias to an account. |
| `FindAccounts` | List registered accounts. |
| `FindAccountIds` | List registered account IDs. |
| `FindAccountsWithAsset` | List accounts that hold a given asset definition. |
| `FindAliasesByAccountId` | List aliases bound to an account. |
| `FindAccountRecoveryPolicyByAlias` | Find the recovery policy for an alias. |
| `FindAccountRecoveryRequestByAlias` | Find the recovery request for an alias. |
| `FindRoles` | List roles. |
| `FindRoleIds` | List role IDs. |
| `FindRolesByAccountId` | List roles granted to an account. |
| `FindPermissionsByAccountId` | List permissions granted to an account. |

## Domains and Peers

| Query | Purpose |
| --- | --- |
| `FindDomainById` | Find one domain by `DomainId`. |
| `FindDomains` | List registered domains. |
| `FindDomainsByAccountId` | List domains owned by an account. |
| `FindDomainEndorsements` | List domain endorsement records. |
| `FindDomainEndorsementPolicy` | Return the domain endorsement policy. |
| `FindDomainCommittee` | Return the domain committee. |
| `FindPeers` | List trusted peers known to the ledger. |

## Assets, NFTs, and RWAs

| Query | Purpose |
| --- | --- |
| `FindAssets` | List asset balances. |
| `FindAssetDefinitions` | List asset definitions. |
| `FindAssetsByAccountId` | List assets held by an account. |
| `FindAssetById` | Find one asset balance by `AssetId`. |
| `FindAssetDefinitionById` | Find one asset definition by ID. |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | List UID policies for one asset definition, optionally filtered by UID. Only the asset definition owner can read them. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Show the asset definition owner whether mandatory UID enrollment is active for all holders. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Read a financial institution’s eligibility, its attestation for an opaque reference, and the wallet’s current link. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Find an immutable transfer receipt by asset definition, incarnation, source wallet, execution call hash, and transcript index. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Read the current financial institution context for a specific link approval or transfer, given the expected asset incarnation and UID. |
| `FindNfts` | List NFTs. |
| `FindNftsByAccountId` | List NFTs owned by an account. |
| `FindRwas` | List registered real-world-asset lots. |

## Escrow and Proof Records

Escrow queries inspect the records created by [native asset escrow ISIs](/blockchain/escrow.md), including marketplace escrows, generic asset locks, and conditional escrows.

| Query | Purpose |
| --- | --- |
| `FindAssetEscrows` | List asset escrow records. |
| `FindAssetEscrowById` | Find one asset escrow by ID. |
| `FindAssetEscrowsBySeller` | List asset escrows by seller. |
| `FindAssetEscrowsByBuyer` | List asset escrows by buyer. |
| `FindAssetEscrowsByStatus` | List asset escrows by status. |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Read the initialized escrow scope and all its records for one asset incarnation, even when the record count is zero. |
| `FindProofRecordById` | Find one proof record by ID. |
| `FindProofRecords` | List proof records. |
| `FindProofRecordsByBackend` | List proof records for a proof backend. |
| `FindProofRecordsByStatus` | List proof records by status. |

## SORA Nexus, Data Availability, and Packages {#nexus-data-availability-and-packages}

| Query | Purpose |
| --- | --- |
| `FindRepoAgreements` | List repo and reverse-repo agreements stored on-chain. |
| `FindTwitterBindingByHash` | Resolve a Twitter binding by hash. |
| `FindDaPinIntentByTicket` | Find a data-availability pin intent by ticket. |
| `FindDaPinIntentByManifest` | Find a pin intent by manifest reference. |
| `FindDaPinIntentByAlias` | Find a pin intent by alias. |
| `FindDaPinIntentByLaneEpochSequence` | Find a pin intent by lane, epoch, and sequence. |
| `FindSorafsProviderOwner` | Resolve the owner of a SoraFS provider. |
| `FindDataspaceNameOwnerById` | Resolve the active SNS owner of a data space alias. |
| `FindMusubiExactPackageV1` | Read one exact package record and its current revisions. |
| `FindMusubiExactReleaseV1` | Read one exact release snapshot. |
| `FindMusubiProviderBundleAttestationV1` | Read one provider's archive-bundle attestation. |
| `FindMusubiResolverIndexV1` | Page the finalized resolver index. |
| `FindMusubiVersionsV1` | Page finalized versions for one package. |
| `FindMusubiMaintainersV1` | Page accepted maintainers and pending invitations. |
| `FindMusubiArchiveLocationsV1` | Page finalized SoraFS locations for one archive. |
| `FindMusubiArchiveRetentionV1` | Page archive-retention records. |
| `FindMusubiAliasV1` | Read the current target and revision of a global alias. |
| `FindMusubiAliasHistoryV1` | Page the immutable retarget history of a global alias. |
| `FindMusubiOrderedPrefixV1` | Page packages under one ordered structural prefix. |

## Triggers, Contracts, Transactions, and Blocks

| Query | Purpose |
| --- | --- |
| `FindActiveTriggerIds` | List active trigger IDs. |
| `FindTriggers` | List triggers. |
| `FindTriggerById` | Find one trigger by ID. |
| `FindContractManifestByArtifactId` | Find a smart-contract manifest by its data space artifact ID. |
| `FindTransactions` | List committed transactions. |
| `FindBlocks` | List blocks. |
| `FindBlockHeaders` | List block headers. |

## Filtering and Pagination

Use the collection SDK builders or the CLI `list` commands to filter, sort, select fields, and follow listing cursors. Signed iterable queries return whole items: their selector has one data-free layout and never projects. The JSON authoring envelope rejects unknown parameters, including `ids_projection`, `lane_id`, and `dsid`. A stored cursor lives only in the Torii process that served the first request, so send each continuation to that same instance until no cursor remains; after a restart or failover, start the query again.
