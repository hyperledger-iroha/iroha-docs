# Permission Tokens

A permission token names one operation an account may perform, and often the exact object it applies to. This page lists every token type in the executor data model, the payload each one needs, and who can grant it. For the conceptual guide to roles and permissions, see [Permissions](/blockchain/permissions.md).

The executor enforces permission checks. The rules on this page describe the default executor. A network that installs its own executor can apply different rules.

## Token Format

A token is a JSON object with a `name` and a `payload`. The payload names the object the token applies to:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

A token without fields has the payload `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

In the tables below, a dash in the payload column means `null`. Token names and payloads are matched exactly. The network rejects a grant with an unknown name.

## Default Tokens

### Peers, Parameters, Roles, and Executor

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanManagePeers` | — | Register or unregister peers. |
| `CanSetParameters` | — | Set on-chain configuration parameters. |
| `CanSetHijiriParameters` | — | Update the Hijiri fee policy and account-risk records. No fee calculation uses these records. |
| `CanManageRoles` | — | Register, unregister, grant, or revoke roles. |
| `CanUpgradeExecutor` | — | Upgrade the runtime executor. |

### Domains

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanRegisterDomain` | — | Register a domain. |
| `CanUnregisterDomain` | `domain` | Unregister a domain. |
| `CanModifyDomainMetadata` | `domain` | Modify domain metadata. |

### Accounts and Aliases

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Register an account within a domain. |
| `CanUnregisterAccount` | `account` | Unregister an account. |
| `CanModifyAccountMetadata` | `account` | Modify account metadata. |
| `CanReplaceAccountController` | `account` | Replace the controller of an account. |
| `CanManageAccountAlias` | `scope` | Register, bind, or update account aliases in a scope. |
| `CanResolveAccountAlias` | `scope` | Resolve account aliases in a scope. |
| `CanDelegateAccountAliasResolution` | `scope` | Grant or revoke alias-resolution access in a scope. |

A `scope` selects one alias, one domain, or the aliases at the root of one data space. The three kinds are independent: access to a domain does not include access to its data space.

### Assets

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Unregister an asset definition. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Modify asset-definition metadata. |
| `CanManageAssetDefinitionAlias` | `scope` | Register, bind, clear, or replace asset-definition aliases in a scope. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Manage the confidential policy and verifier roles of an asset definition. |
| `CanManageKagemushaWallet` | `asset_definition` | Register the signer's account as a KAGEMUSHA scheme reserve. |
| `CanMintAssetWithDefinition` | `asset_definition` | Mint assets for a specific definition. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Mint one definition into one exact account. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Burn assets for a specific definition. |
| `CanBurnAsset` | `asset` | Burn a specific asset balance. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Transfer assets for a specific definition. |
| `CanTransferAsset` | `asset` | Transfer a specific asset balance. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Modify metadata on balances of a specific definition. |
| `CanModifyAssetMetadata` | `asset` | Modify metadata on a specific asset balance. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Enable or disable incoming and outgoing transfers for one account and asset. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Set a daily transfer limit on accounts with an alias in that domain and data space. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Set the largest balance one account may hold. |

See [Asset transfer controls](/blockchain/financial-instruments.md#asset-transfer-controls) for the last three tokens.

### NFTs

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Register an NFT in a domain. |
| `CanUnregisterNft` | `nft` | Unregister an NFT. |
| `CanTransferNft` | `nft` | Transfer an NFT. |
| `CanModifyNftMetadata` | `nft` | Modify NFT metadata. |

### Escrow and Settlement

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Resolve a disputed asset escrow. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Debit one balance for one exact settlement. |
| `CanPrepareAmx` | `approval` | Prepare one exact debit for a cross-data space transfer. |
| `CanManageFxCorridors` | — | Delegate the governance of FX corridors. |
| `CanSetFxCorridorPolicy` | `policy_id` | Publish the next revision of one FX corridor policy. |

### Triggers

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Register a trigger that runs as another account. |
| `CanRegisterGlobalDataTrigger` | `authority` | Register a data trigger that watches objects its authority does not own. |
| `CanExecuteTrigger` | `trigger` | Execute a trigger. |
| `CanUnregisterTrigger` | `trigger` | Unregister a trigger. |
| `CanModifyTrigger` | `trigger` | Change the number of repetitions left on a trigger. |
| `CanModifyTriggerMetadata` | `trigger` | Modify trigger metadata. |

### Smart Contracts

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Remove unused contract bytecode and delegate lifecycle hooks. |
| `CanGrantSmartContractCodeManagement` | — | Grant or revoke `CanManageSmartContractCode`. |
| `CanUseContractPermission` | `contract`, `permission` | Use a permission that one deployed contract declares. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Run one lifecycle hook of one deployed contract. |

Registering contract code needs no token. Any registered account can register a verified artifact and pay for it.

### Reading Ledger Data

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Read all ledger state, including account lists, balances, transactions, and blocks. |
| `CanReadAccountData` | `account` | Read the private data of one account. |
| `CanReadRestrictedDataspace` | `dataspace` | Read non-public data from one data space. |
| `CanReadCertifiedOriginals` | — | Read complete certified resource-name and authority originals. |
| `CanReadStateRow` | `table`, `key_hex` | Read one exact row of the global state. |
| `CanReadStateScope` | `scope` | Read the state rows in one governed scope. |

[Queries](/reference/queries.md#who-can-run-a-query) lists which queries need these tokens.

### Governance

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Propose a contract deployment. |
| `CanProposeRuntimeChangeSet` | — | Propose that Parliament schedule or cancel a runtime change set. |
| `CanProposeSccpRouteGovernance` | — | Submit SCCP governance proposals to Parliament. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Submit a ballot to a referendum. |
| `CanEnactGovernance` | — | Enact an approved referendum. |
| `CanManageParliament` | — | Manage Parliament parameters and membership. |
| `CanSlashGovernanceLock` | `referendum_id` | Slash governance bond locks for a referendum. |
| `CanRestituteGovernanceLock` | `referendum_id` | Return slashed governance bond locks after an appeal. |
| `CanManageVerifyingKeys` | — | Register and rotate verifying keys. |
| `CanManageConsensusKeys` | — | Manage consensus keys and endorsement committees. |
| `CanManageConfidentialParams` | — | Publish confidential parameters and change their lifecycle state. |
| `CanPublishContentBundle` | — | Publish content bundles after genesis. |

### Data Spaces and Fee Sponsors {#dataspaces-and-fee-sponsors}

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Publish capability manifests for a data space. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Publish, replace, revoke, or expire one universal account's manifest. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Manage manifests for accounts with an alias in one domain. |
| `CanManageFeeSponsorProgram` | `sponsor` | Manage the fee sponsor programs of one sponsor. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Enroll or remove beneficiaries of one sponsor program. |

### Soracloud

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanManageSoracloud` | — | Manage Soracloud services. |
| `CanGovernSoracloudFhe` | — | Govern Soracloud encrypted-computation policy. |

### SoraFS

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Bind or update a manifest alias. |
| `CanDeclareSorafsCapacity` | — | Declare storage capacity for a provider. |
| `CanSubmitSorafsTelemetry` | — | Submit capacity telemetry for a provider. |
| `CanFileSorafsCapacityDispute` | — | File a capacity dispute. |
| `CanResolveSorafsCapacityDispute` | — | Record the final outcome of a capacity dispute. |
| `CanIssueSorafsReplicationOrder` | — | Issue replication orders. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Complete the replication work of one provider. |
| `CanSetSorafsPricing` | — | Set pricing schedules. |
| `CanSetSorafsReservePolicy` | — | Govern the reserve and rent ledger. |
| `CanUpsertSorafsProviderCredit` | — | Create or update provider credit records. |
| `CanOperateSorafsRepair` | `provider_id` | Operate repair tickets for one provider. |
| `CanManageSorafsModeration` | — | Configure, open, resolve, and finalize moderation ballots. |
| `CanManageSorafsPopRegistry` | — | Activate or rotate the PoP issuer policy. |
| `CanOperateSorafsPopIssuer` | — | Publish PoP credential and revocation state. |
| `CanManageSorafsProofOutcomePolicy` | — | Activate or rotate the validation keys for storage proofs. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Record proof outcomes for one provider. |
| `CanManageSorafsReputationJournalPolicy` | — | Activate or rotate the reputation recorder policy. |
| `CanRecordSorafsReputationJournal` | — | Submit reputation entries. |
| `CanManageSorafsStreamTokenGateway` | — | Govern stream-token gateway policies and operators. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Operate one stream-token gateway. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Check one stream-token gateway as an observer. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Configure, enroll, or revoke stream-token custody. |
| `CanOperateSorafsStreamToken` | `provider_id` | Reserve, complete, or expire stream-token operations. |
| `CanCheckSorafsStreamToken` | `provider_id` | Check stream-token operations as an observer. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Configure, enroll, or revoke final-promotion custody. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Reserve, complete, or expire final-promotion operations. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Check final-promotion signing as an observer. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Configure, enroll, or revoke transaction-account custody. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Check transaction-account custody as an observer. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Configure, enroll, or revoke topology signer custody. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Reserve, complete, or expire topology approval. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Check topology approval as an observer. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Configure, enroll, or revoke release-manifest custody. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Reserve, complete, or expire release-manifest operations. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Check release-manifest authority as an observer. |

### SoraNet and Oracles

| Permission token | Payload | Operation |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | Choose who may issue VPN quotes. |
| `CanIssueSoranetVpnQuote` | — | Issue signed VPN lease quotes. |
| `CanIngestSoranetPrivacy` | — | Submit SoraNet privacy events or shares. |
| `CanRegisterOracleFeed` | — | Register oracle feeds. |
| `CanProposeOracleChange` | — | Propose oracle feed changes. |
| `CanVoteOracleChangeStage` | `stage` | Vote in one stage of an oracle change. |
| `CanRollbackOracleChange` | — | Roll back an oracle change. |
| `CanResolveOracleDispute` | — | Resolve oracle disputes. |
| `CanManageTwitterBindings` | — | Record or revoke Twitter bindings. |

### NEVO DPN

These tokens give accounts their roles in the NEVO DPN contracts.

| Permission token | Payload | Operation |
| --- | --- | --- |
| `DpnAdmin` | — | Administer the contracts and manage the other DPN tokens. |
| `DpnUser` | — | Take part as an application user. |
| `DpnInori` | — | Run the Inori workflow. |
| `DpnSettlement` | — | Sign settlements. |
| `DpnEprGuard` | — | Act as the EPR source guard. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Grant `DpnUser` to accounts with an alias in one domain. |

## Who Can Grant a Token

After genesis, two kinds of account can grant or revoke a token:

- **The owner of the object the token names.** For example, an asset-definition owner can grant `CanMintAssetWithDefinition`, an asset holder can grant `CanTransferAsset`, and a domain owner can grant `CanRegisterNft`.
- **An account that already holds the exact same token.** It can pass the token on.

A holder cannot pass on these tokens. Only the account shown can grant or revoke them:

| Permission token | Who grants it |
| --- | --- |
| `CanReadAccountData` | The account the token names. |
| `CanReadCertifiedOriginals` | A holder of `CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | The owner of the alias scope, or a holder of `CanDelegateAccountAliasResolution` for it. |
| `CanManageAssetDefinitionAlias` for one exact alias | The owner of the alias scope. |
| `CanExecuteSettlement`, `CanPrepareAmx` | The owner of the debited balance. |
| `CanSetFxCorridorPolicy` | A holder of `CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | The sponsor account. |
| `CanManageSmartContractCode` | A holder of `CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | A holder of `CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` and the `Dpn` tokens | An account that directly holds `DpnAdmin`. |

Some powerful tokens can be granted or revoked only in the genesis block. Plan their holders before you launch a network:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Tokens That Need Activation

The default executor does not accept these tokens until governance activates the feature that uses them:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` is granted by Parliament to one exact account. A role cannot carry it.

## Ownership

Owner-sensitive permission tokens must reference the canonical object IDs used by the current data model. For example, account permissions refer to canonical domainless account IDs, domain permissions refer to `domain.dataspace` domain IDs, and asset permissions refer to canonical asset definition or asset IDs.

When a transaction fails with an authorization error, verify both sides:

- the account signing the transaction is the expected canonical account
- the permission token or role was granted for the exact object ID used in the instruction
