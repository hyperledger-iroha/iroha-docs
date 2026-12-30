# Queries

Iroha queries read ledger state without mutating it. The current data model exposes two broad query shapes:

- **singular queries**, which return one object or one value
- **iterable queries**, which return batches of whole items

Use SDK typed builders or the CLI instead of constructing query envelopes by hand. The names below are the current query types exposed by `iroha_data_model::query`.

For application listings, use [Torii collection queries](/cookbook/query-ledger-state.md), which provide filtering, sorting, selected fields, aggregates, and cursor paging. Signed `POST /v1/query` admits singular queries and ten iterable starts. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1`, and `FindAssetEscrowsByAssetDefinitionV1` require ephemeral cursor mode, which returns the first batch without a continuation. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1`, and `FindAssetFiLinkV1` also admit stored cursors. All ten require the match-all predicate, bounded counting, a zero offset, and no metadata sorting. Torii refuses every other iterable shape with HTTP 400 `query_validation_failed` and a message that starts with `signed_query_shape_not_admitted`, names the query, and lists the collection endpoints. The catalog below also covers queries used by on-chain execution; a query's presence here does not mean signed `/v1/query` admits it.

## Who Can Run a Query

A query is signed by a registered account, and the executor checks what that account may read. The **Access** column in each table uses these values under the default executor:

| Access | Who can run the query |
| --- | --- |
| Any account | Every registered account. |
| Subject | The account the query is about, a holder of `CanReadAccountData` for that account, or a holder of `CanReadAllLedgerData`. |
| Ledger-wide | A holder of `CanReadAllLedgerData`. |

Other values name the account or [permission token](/reference/permissions.md) that is needed. `CanReadAllLedgerData` can be granted only in the genesis block, so choose its holders before you launch a network.

## Runtime and Configuration

| Query | Purpose | Access |
| --- | --- | --- |
| `FindAbiVersion` | Return the executor ABI version. | Any account |
| `FindExecutorDataModel` | Return the executor data-model description. | Any account |
| `FindParameters` | Return on-chain executor configuration parameters. | Any account |

## Accounts and Permissions

| Query | Purpose | Access |
| --- | --- | --- |
| `FindAccountById` | Find one account by canonical account ID. | Subject |
| `FindAccountController` | Return the key or multisig policy that controls an account. | Subject |
| `FindAccountByAlias` | Resolve an account alias to an account. | `CanResolveAccountAlias` |
| `FindAccounts` | List registered accounts. | Ledger-wide |
| `FindAccountIds` | List registered account IDs. | Ledger-wide |
| `FindAccountsWithAsset` | List accounts that hold a given asset definition. | Ledger-wide |
| `FindAliasesByAccountId` | List aliases bound to an account. | Subject, and `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Find the recovery policy for an alias. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Find the recovery request for an alias. | `CanResolveAccountAlias` |
| `FindRoles` | List roles. | Ledger-wide |
| `FindRoleIds` | List role IDs. | Ledger-wide |
| `FindRolesByAccountId` | List roles granted to an account. | Subject |
| `FindPermissionsByAccountId` | List permissions granted to an account. | Subject |

## Domains and Peers

| Query | Purpose | Access |
| --- | --- | --- |
| `FindDomainById` | Find one domain by `DomainId`. | Any account |
| `FindDomains` | List registered domains. | Any account |
| `FindDomainsByAccountId` | List domains owned by an account. | Subject |
| `FindDomainEndorsements` | List domain endorsement records. | Ledger-wide |
| `FindDomainEndorsementPolicy` | Return the domain endorsement policy. | Any account |
| `FindDomainCommittee` | Return the domain committee. | Any account |
| `FindPeers` | List trusted peers known to the ledger. | Ledger-wide |

## Assets, NFTs, and RWAs

| Query | Purpose | Access |
| --- | --- | --- |
| `FindAssets` | List asset balances. | Ledger-wide |
| `FindAssetDefinitions` | List asset definitions. | Ledger-wide |
| `FindAssetsByAccountId` | List assets held by an account. | Subject |
| `FindAssetById` | Find one asset balance by `AssetId`. | Subject (the holder) |
| `FindAssetDefinitionById` | Find one asset definition by ID. | Any account |
| `FindAssetDefinitionDirectHome` | Find the data space that directly owns an asset definition. | Any account |
| `FindNfts` | List NFTs. | Ledger-wide |
| `FindNftById` | Find one NFT by ID. | Ledger-wide |
| `FindNftsByAccountId` | List NFTs owned by an account. | Subject |
| `FindNftSaleOfferById` | Find one NFT sale offer. | Ledger-wide |
| `FindRwas` | List registered real-world-asset lots. | Ledger-wide |

These queries read identity and institution records that an asset owner can attach to a definition:

| Query | Purpose | Access |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | List the per-person policies of an asset, or select one. | Definition owner |
| `FindAssetUidEnrollmentV1` | Show whether an asset requires every holder to be enrolled. | Definition owner |
| `FindAssetFiContextV1` | Return the financial-institution context of an asset. | Definition owner |
| `FindAssetFiLinkV1` | Return the institution a wallet is linked to for an asset. | Definition owner or the wallet |
| `FindAssetFiTransferReceiptV1` | Find one institution transfer receipt. | Definition owner or the wallet |

## Financial Instruments

See [Financial Instruments](/blockchain/financial-instruments.md) for the instructions that create these records.

| Query | Purpose | Access |
| --- | --- | --- |
| `FindBonds` | List bonds. | Ledger-wide |
| `FindBondById` | Find one bond. | Ledger-wide |
| `FindRepoAgreements` | List repurchase agreements. | Ledger-wide |
| `FindSettlementReceiptById` | Find the receipt of one completed settlement. | Subject (the account in the settlement ID) |
| `FindFxCorridorPolicyRegistry` | Return every FX corridor policy. | Ledger-wide |
| `FindFxCorridorPolicyById` | Find one FX corridor policy. | Ledger-wide |

## Escrow and Proof Records

Escrow queries inspect the records created by [native asset escrow ISIs](/blockchain/escrow.md), including marketplace escrows, generic asset locks, and conditional escrows.

| Query | Purpose | Access |
| --- | --- | --- |
| `FindAssetEscrows` | List asset escrow records. | Ledger-wide |
| `FindAssetEscrowById` | Find one asset escrow by ID. | Ledger-wide |
| `FindAssetEscrowsBySeller` | List asset escrows by seller. | Subject (the seller) |
| `FindAssetEscrowsByBuyer` | List asset escrows by buyer. | Subject (the buyer) |
| `FindAssetEscrowsByStatus` | List asset escrows by status. | Ledger-wide |
| `FindAssetEscrowsByAssetDefinitionV1` | List every escrow of one asset definition. | Definition owner |
| `FindProofRecordById` | Find one proof record by ID. | Ledger-wide |
| `FindProofRecords` | List proof records. | Ledger-wide |
| `FindProofRecordsByBackend` | List proof records for a proof backend. | Ledger-wide |
| `FindProofRecordsByStatus` | List proof records by status. | Ledger-wide |
| `FindExecutionProofVerificationById` | Find the receipt of one verified execution proof. | Any account |

## SORA Nexus, Data Availability, and Packages {#nexus-data-availability-and-packages}

| Query | Purpose | Access |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | List fee sponsor programs. | Ledger-wide |
| `FindFeeSponsorProgramIds` | List fee sponsor program IDs. | Ledger-wide |
| `FindFeeSponsorProgramById` | Find one fee sponsor program. | Subject (the sponsor) |
| `FindFeeSponsorProgramsBySponsor` | List the programs of one sponsor. | Subject (the sponsor) |
| `FindDataspaceNameOwnerById` | Resolve a data space-name owner. | Any account |
| `FindDaPinIntentByTicket` | Find a data-availability pin intent by ticket. | Ledger-wide |
| `FindDaPinIntentByManifest` | Find a pin intent by manifest reference. | Ledger-wide |
| `FindDaPinIntentByAlias` | Find a pin intent by alias. | Ledger-wide |
| `FindDaPinIntentByLaneEpochSequence` | Find a pin intent by lane, epoch, and sequence. | Ledger-wide |
| `FindMusubiExactPackageV1` | Read one exact package record and its current revisions. | Any account |
| `FindMusubiExactReleaseV1` | Read one exact release snapshot. | Any account |
| `FindMusubiProviderBundleAttestationV1` | Read one provider's archive-bundle attestation. | Any account |
| `FindMusubiResolverIndexV1` | Page the finalized resolver index. | Any account |
| `FindMusubiVersionsV1` | Page finalized versions for one package. | Any account |
| `FindMusubiMaintainersV1` | Page accepted maintainers and pending invitations. | Any account |
| `FindMusubiArchiveLocationsV1` | Page finalized SoraFS locations for one archive. | Any account |
| `FindMusubiArchiveRetentionV1` | Page archive-retention records. | Any account |
| `FindMusubiAliasV1` | Read the current target and revision of a global alias. | Any account |
| `FindMusubiAliasHistoryV1` | Page the immutable retarget history of a global alias. | Any account |
| `FindMusubiOrderedPrefixV1` | Page packages under one ordered structural prefix. | Any account |

## Oracles and Social Bindings

| Query | Purpose | Access |
| --- | --- | --- |
| `FindOracleFeeds` | List oracle feeds. | Any account |
| `FindOracleFeedById` | Find one oracle feed. | Any account |
| `FindOracleHistoryByFeedId` | List the retained history of a feed. | Ledger-wide |
| `FindOracleProviderStatsByFeedId` | List provider statistics for a feed. | Ledger-wide |
| `FindOracleProviderStatsByKey` | Find the statistics of one provider for one feed. | Ledger-wide |
| `FindOracleDisputes` | List oracle disputes. | Ledger-wide |
| `FindOracleDisputesByFeedId` | List disputes for a feed. | Ledger-wide |
| `FindOracleDisputeById` | Find one dispute. | Ledger-wide |
| `FindOracleChanges` | List proposed feed changes. | Ledger-wide |
| `FindOracleChangeById` | Find one proposed feed change. | Ledger-wide |
| `FindDefiOracleAttestationsByKey` | List DeFi oracle attestations for a domain and subject. | Ledger-wide |
| `FindLatestDefiOracleAttestation` | Find the latest DeFi oracle attestation for a domain and subject. | Ledger-wide |
| `FindTwitterBindingByHash` | Resolve a Twitter binding by hash. | Ledger-wide |
| `FindTwitterBindingsByUaid` | List Twitter bindings of a universal account. | Ledger-wide |

## Triggers, Contracts, Transactions, and Blocks

| Query | Purpose | Access |
| --- | --- | --- |
| `FindActiveTriggerIds` | List active trigger IDs. | Ledger-wide |
| `FindTriggers` | List triggers. | Ledger-wide |
| `FindTriggerById` | Find one trigger by ID. | Ledger-wide |
| `FindContractManifestByArtifactId` | Find a smart-contract manifest by data space and code hash. | Any account |
| `FindGameSessionById` | Find one game session. | Any account |
| `FindReplayGameSessionById` | Find one replay game session with its signed inputs. | Any account |
| `FindTransactions` | List committed transactions. | Ledger-wide, or Subject when the filter selects one exact authority |
| `FindBlocks` | List blocks. | Ledger-wide |
| `FindBlockHeaders` | List block headers. | Ledger-wide |

## SoraFS

SoraFS queries read storage records that the ledger holds.

| Query | Purpose | Access |
| --- | --- | --- |
| `FindSorafsProviderOwner` | Resolve the owner of a SoraFS provider. | Any account |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Read one pin manifest or page through them. | Any account |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Read the storage orderbook policy and counters. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Read orders. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Read the cancellation of an order. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Read trades. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Read settlement receipts. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Read settlement channels. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Page orderbook events. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Read the reserve and rent policy. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Read provider reserve accounts. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Read reserve movements. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Read reserve appeals. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Page reserve events. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Read repair tasks. | Any account |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Read repair counters and events. | Any account |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Read storage-proof outcomes. | Any account |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | Read the PoP issuer policy and registry counters. | Any account |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | Read PoP credential commitments. | Any account |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Read PoP revocations. | Any account |
| `FindSorafsPopAuditDigestBySequence` | Read one PoP audit entry. | Any account |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Read citizen-bond commitments. | Ledger-wide |
| `FindSorafsReputationJournalAuthorityPolicy` | Read the reputation recorder policy. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal`, or `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Read reputation entries. | Any account |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Read the moderation policy and counters. | Any account |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Read one appeal or case. | Any account |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Read a juror's commitment or reveal. | Any account |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Read a challenge or an outcome. | Any account |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Read no-show penalties and events. | Any account |
| `FindSorafsModerationJurorEligibility` | Read a juror's eligibility. | The juror, or `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Read a full moderation snapshot. | `CanManageSorafsModeration` |

## Filtering and Pagination

Use the collection SDK builders or the CLI `list` commands to filter, sort, select fields, and follow listing cursors. Signed iterable queries return whole items: their selector has one data-free layout and never projects. The JSON authoring envelope rejects unknown parameters, including `ids_projection`, `lane_id`, and `dsid`. A stored cursor lives only in the Torii process that served the first request, so send each continuation to that same instance until no cursor remains; after a restart or failover, start the query again.

| Parameter | Meaning |
| --- | --- |
| `limit`, `offset` | How many rows to return in total, and how many to skip first. |
| `fetch_size` | How many rows to return in one batch. The default is 100 and the maximum is 10,000. |
| `sort_by_metadata_key`, `order` | Sort rows by a metadata key, ascending or descending. |

When more rows remain, the response carries a cursor. Send the cursor to the same Torii endpoint, signed by the same account, to read the next batch.
