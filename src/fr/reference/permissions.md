---
translation_locale: fr
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Jetons de permission {#permission-tokens}

Un jeton de permission désigne une opération qu’un compte peut effectuer et, souvent, l’objet exact auquel elle s’applique. Cette page énumère tous les types de jetons du modèle de données de l’exécuteur, la charge utile dont chacun a besoin et qui peut l’accorder. Pour le guide conceptuel des rôles et des permissions, voir [Permissions](/fr/blockchain/permissions.md).

L’exécuteur applique les contrôles de permission. Les règles de cette page décrivent l’exécuteur par défaut. Un réseau qui installe son propre exécuteur peut appliquer des règles différentes.

## Format des jetons {#token-format}

Un jeton est un objet JSON doté d’un `name` et d’un `payload`. La charge utile désigne l’objet auquel le jeton s’applique :

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Un jeton sans champ a pour charge utile `null` :

```json
{ "name": "CanSetParameters", "payload": null }
```

Dans les tableaux ci-dessous, un tiret dans la colonne de la charge utile signifie `null`. Les noms et les charges utiles des jetons sont comparés à l’identique. Le réseau rejette un octroi dont le nom est inconnu.

## Jetons par défaut {#default-tokens}

### Pairs, paramètres, rôles et exécuteur {#peers-parameters-roles-and-executor}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanManagePeers` | — | Enregistrer ou désenregistrer des pairs. |
| `CanSetParameters` | — | Définir les paramètres de configuration sur la chaîne. |
| `CanSetHijiriParameters` | — | Mettre à jour la politique de frais Hijiri et les enregistrements de risque des comptes. Aucun calcul de frais n’utilise ces enregistrements. |
| `CanManageRoles` | — | Enregistrer, désenregistrer, accorder ou révoquer des rôles. |
| `CanUpgradeExecutor` | — | Mettre à niveau l’exécuteur de l’environnement d’exécution. |

### Domaines {#domains}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanRegisterDomain` | — | Enregistrer un domaine. |
| `CanUnregisterDomain` | `domain` | Désenregistrer un domaine. |
| `CanModifyDomainMetadata` | `domain` | Modifier les métadonnées d’un domaine. |

### Comptes et alias {#accounts-and-aliases}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Enregistrer un compte dans un domaine. |
| `CanUnregisterAccount` | `account` | Désenregistrer un compte. |
| `CanModifyAccountMetadata` | `account` | Modifier les métadonnées d’un compte. |
| `CanReplaceAccountController` | `account` | Remplacer le contrôleur d’un compte. |
| `CanManageAccountAlias` | `scope` | Enregistrer, lier ou mettre à jour des alias de compte dans une portée. |
| `CanResolveAccountAlias` | `scope` | Résoudre des alias de compte dans une portée. |
| `CanDelegateAccountAliasResolution` | `scope` | Accorder ou révoquer l’accès à la résolution des alias dans une portée. |

Un `scope` sélectionne un alias, un domaine ou les alias situés à la racine d’un espace de données. Ces trois types sont indépendants : l’accès à un domaine ne comprend pas l’accès à son espace de données.

### Actifs {#assets}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Désenregistrer une définition d’actif. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Modifier les métadonnées d’une définition d’actif. |
| `CanManageAssetDefinitionAlias` | `scope` | Enregistrer, lier, effacer ou remplacer des alias de définition d’actif dans une portée. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Gérer la politique de confidentialité et les rôles de vérificateur d’une définition d’actif. |
| `CanManageKagemushaWallet` | `asset_definition` | Enregistrer le compte du signataire comme réserve d’un système KAGEMUSHA. |
| `CanMintAssetWithDefinition` | `asset_definition` | Émettre des actifs d’une définition précise. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Émettre l’actif d’une seule définition vers un seul compte précis. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Détruire des actifs d’une définition précise. |
| `CanBurnAsset` | `asset` | Détruire des unités d’un solde d’actif précis. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Transférer des actifs d’une définition précise. |
| `CanTransferAsset` | `asset` | Transférer un solde d’actif précis. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Modifier les métadonnées des soldes d’une définition précise. |
| `CanModifyAssetMetadata` | `asset` | Modifier les métadonnées d’un solde d’actif précis. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Activer ou désactiver les transferts entrants et sortants pour un compte et un actif. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Définir une limite de transfert quotidienne pour les comptes qui ont un alias dans ce domaine et cet espace de données. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Définir le solde maximal qu’un compte peut détenir. |

Voir [Contrôles de transfert d’actifs](/fr/blockchain/financial-instruments.md#asset-transfer-controls) pour les trois derniers jetons.

### NFT {#nfts}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Enregistrer un NFT dans un domaine. |
| `CanUnregisterNft` | `nft` | Désenregistrer un NFT. |
| `CanTransferNft` | `nft` | Transférer un NFT. |
| `CanModifyNftMetadata` | `nft` | Modifier les métadonnées d’un NFT. |

### Séquestre et règlement {#escrow-and-settlement}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Résoudre un litige portant sur un séquestre d’actifs. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Débiter un solde pour un règlement précis. |
| `CanPrepareAmx` | `approval` | Préparer un débit précis pour un transfert entre espaces de données. |
| `CanManageFxCorridors` | — | Déléguer la gouvernance des corridors FX. |
| `CanSetFxCorridorPolicy` | `policy_id` | Publier la révision suivante de la politique d’un corridor FX. |

### Déclencheurs {#triggers}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Enregistrer un déclencheur qui s’exécute au nom d’un autre compte. |
| `CanRegisterGlobalDataTrigger` | `authority` | Enregistrer un déclencheur de données qui surveille des objets n’appartenant pas à son autorité. |
| `CanExecuteTrigger` | `trigger` | Exécuter un déclencheur. |
| `CanUnregisterTrigger` | `trigger` | Désenregistrer un déclencheur. |
| `CanModifyTrigger` | `trigger` | Modifier le nombre de répétitions restantes d’un déclencheur. |
| `CanModifyTriggerMetadata` | `trigger` | Modifier les métadonnées d’un déclencheur. |

### Contrats intelligents {#smart-contracts}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Supprimer le bytecode de contrat inutilisé et déléguer les hooks de cycle de vie. |
| `CanGrantSmartContractCodeManagement` | — | Accorder ou révoquer `CanManageSmartContractCode`. |
| `CanUseContractPermission` | `contract`, `permission` | Utiliser une permission déclarée par un contrat déployé. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Exécuter un hook de cycle de vie d’un contrat déployé. |

L’enregistrement du code d’un contrat n’exige aucun jeton. Tout compte enregistré peut enregistrer un artefact vérifié et en payer le coût.

### Lecture des données du registre {#reading-ledger-data}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Lire tout l’état du registre, y compris les listes de comptes, les soldes, les transactions et les blocs. |
| `CanReadAccountData` | `account` | Lire les données privées d’un compte. |
| `CanReadRestrictedDataspace` | `dataspace` | Lire les données non publiques d’un espace de données. |
| `CanReadCertifiedOriginals` | — | Lire les originaux certifiés complets des noms de ressource et des autorités. |
| `CanReadStateRow` | `table`, `key_hex` | Lire une ligne précise de l’état global. |
| `CanReadStateScope` | `scope` | Lire les lignes d’état d’une portée soumise à la gouvernance. |

[Requêtes](/fr/reference/queries.md#who-can-run-a-query) indique quelles requêtes exigent ces jetons.

### Gouvernance {#governance}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Proposer le déploiement d’un contrat. |
| `CanProposeRuntimeChangeSet` | — | Proposer que le Parlement programme ou annule un lot de changements de l’environnement d’exécution. |
| `CanProposeSccpRouteGovernance` | — | Soumettre au Parlement des propositions de gouvernance SCCP. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Soumettre un bulletin de vote à un référendum. |
| `CanEnactGovernance` | — | Promulguer un référendum approuvé. |
| `CanManageParliament` | — | Gérer les paramètres et la composition du Parlement. |
| `CanSlashGovernanceLock` | `referendum_id` | Pénaliser les verrous de caution de gouvernance d’un référendum. |
| `CanRestituteGovernanceLock` | `referendum_id` | Restituer, après un recours, les verrous de caution de gouvernance pénalisés. |
| `CanManageVerifyingKeys` | — | Enregistrer et renouveler les clés de vérification. |
| `CanManageConsensusKeys` | — | Gérer les clés de consensus et les comités d’approbation. |
| `CanManageConfidentialParams` | — | Publier des paramètres confidentiels et modifier leur état de cycle de vie. |
| `CanPublishContentBundle` | — | Publier des ensembles de contenu après la genèse. |

### Espaces de données et sponsors des frais {#dataspaces-and-fee-sponsors}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Publier des manifestes de capacités pour un espace de données. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Publier, remplacer, révoquer ou faire expirer le manifeste d’un compte universel. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Gérer les manifestes des comptes qui ont un alias dans un domaine. |
| `CanManageFeeSponsorProgram` | `sponsor` | Gérer les programmes de sponsoring des frais d’un sponsor. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Inscrire ou retirer des bénéficiaires d’un programme de sponsoring. |

### Soracloud {#soracloud}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanManageSoracloud` | — | Gérer les services Soracloud. |
| `CanGovernSoracloudFhe` | — | Régir la politique de calcul chiffré de Soracloud. |

### SoraFS {#sorafs}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Lier ou mettre à jour un alias de manifeste. |
| `CanDeclareSorafsCapacity` | — | Déclarer la capacité de stockage d’un fournisseur. |
| `CanSubmitSorafsTelemetry` | — | Soumettre la télémétrie de capacité d’un fournisseur. |
| `CanFileSorafsCapacityDispute` | — | Déposer une contestation de capacité. |
| `CanResolveSorafsCapacityDispute` | — | Enregistrer l’issue définitive d’une contestation de capacité. |
| `CanIssueSorafsReplicationOrder` | — | Émettre des ordres de réplication. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Achever le travail de réplication d’un fournisseur. |
| `CanSetSorafsPricing` | — | Définir les grilles tarifaires. |
| `CanSetSorafsReservePolicy` | — | Régir le registre des réserves et des loyers. |
| `CanUpsertSorafsProviderCredit` | — | Créer ou mettre à jour les enregistrements de crédit des fournisseurs. |
| `CanOperateSorafsRepair` | `provider_id` | Traiter les tickets de réparation d’un fournisseur. |
| `CanManageSorafsModeration` | — | Configurer, ouvrir, résoudre et finaliser les votes de modération. |
| `CanManageSorafsPopRegistry` | — | Activer ou renouveler la politique d’émetteur PoP. |
| `CanOperateSorafsPopIssuer` | — | Publier l’état des justificatifs PoP et de leurs révocations. |
| `CanManageSorafsProofOutcomePolicy` | — | Activer ou renouveler les clés de validation des preuves de stockage. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Enregistrer les résultats des preuves d’un fournisseur. |
| `CanManageSorafsReputationJournalPolicy` | — | Activer ou renouveler la politique d’enregistrement de la réputation. |
| `CanRecordSorafsReputationJournal` | — | Soumettre des entrées de réputation. |
| `CanManageSorafsStreamTokenGateway` | — | Régir les politiques et les opérateurs des passerelles de jetons de flux. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Exploiter une passerelle de jetons de flux. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Vérifier une passerelle de jetons de flux en tant qu’observateur. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Configurer, inscrire ou révoquer la garde des jetons de flux. |
| `CanOperateSorafsStreamToken` | `provider_id` | Réserver, achever ou faire expirer des opérations sur les jetons de flux. |
| `CanCheckSorafsStreamToken` | `provider_id` | Vérifier les opérations sur les jetons de flux en tant qu’observateur. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Configurer, inscrire ou révoquer la garde de la promotion finale. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Réserver, achever ou faire expirer des opérations de promotion finale. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Vérifier la signature de la promotion finale en tant qu’observateur. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Configurer, inscrire ou révoquer la garde du compte de transaction. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Vérifier la garde du compte de transaction en tant qu’observateur. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Configurer, inscrire ou révoquer la garde du signataire de la topologie. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Réserver, achever ou faire expirer l’approbation de la topologie. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Vérifier l’approbation de la topologie en tant qu’observateur. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Configurer, inscrire ou révoquer la garde du manifeste de version. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Réserver, achever ou faire expirer des opérations sur le manifeste de version. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Vérifier l’autorité du manifeste de version en tant qu’observateur. |

### SoraNet et oracles {#soranet-and-oracles}

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | Choisir qui peut émettre des devis VPN. |
| `CanIssueSoranetVpnQuote` | — | Émettre des devis de bail VPN signés. |
| `CanIngestSoranetPrivacy` | — | Soumettre des événements ou des parts de confidentialité SoraNet. |
| `CanRegisterOracleFeed` | — | Enregistrer des flux d’oracle. |
| `CanProposeOracleChange` | — | Proposer des modifications de flux d’oracle. |
| `CanVoteOracleChangeStage` | `stage` | Voter à une étape d’une modification d’oracle. |
| `CanRollbackOracleChange` | — | Annuler une modification d’oracle et revenir à l’état antérieur. |
| `CanResolveOracleDispute` | — | Résoudre des litiges d’oracle. |
| `CanManageTwitterBindings` | — | Enregistrer ou révoquer des liaisons Twitter. |

### NEVO DPN {#nevo-dpn}

Ces jetons donnent aux comptes leurs rôles dans les contrats NEVO DPN.

| Jeton de permission | Charge utile | Opération |
| --- | --- | --- |
| `DpnAdmin` | — | Administrer les contrats et gérer les autres jetons DPN. |
| `DpnUser` | — | Participer en tant qu’utilisateur de l’application. |
| `DpnInori` | — | Exécuter le processus Inori. |
| `DpnSettlement` | — | Signer les règlements. |
| `DpnEprGuard` | — | Assurer le rôle de garde de la source EPR. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Accorder `DpnUser` aux comptes qui ont un alias dans un domaine. |

## Qui peut accorder un jeton {#who-can-grant-a-token}

Après la genèse, deux types de comptes peuvent accorder ou révoquer un jeton :

- **Le propriétaire de l’objet que le jeton désigne.** Par exemple, le propriétaire d’une définition d’actif peut accorder `CanMintAssetWithDefinition`, le détenteur d’un actif peut accorder `CanTransferAsset` et le propriétaire d’un domaine peut accorder `CanRegisterNft`.
- **Un compte qui détient déjà exactement le même jeton.** Il peut le transmettre.

Un détenteur ne peut pas transmettre les jetons ci-dessous. Seul le compte indiqué peut les accorder ou les révoquer :

| Jeton de permission | Qui l’accorde |
| --- | --- |
| `CanReadAccountData` | Le compte que le jeton désigne. |
| `CanReadCertifiedOriginals` | Un détenteur de `CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | Le propriétaire de la portée d’alias, ou un détenteur de `CanDelegateAccountAliasResolution` pour celle-ci. |
| `CanManageAssetDefinitionAlias` pour un alias précis | Le propriétaire de la portée d’alias. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Le propriétaire du solde débité. |
| `CanSetFxCorridorPolicy` | Un détenteur de `CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | Le compte sponsor. |
| `CanManageSmartContractCode` | Un détenteur de `CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | Un détenteur de `CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` et les jetons `Dpn` | Un compte qui détient directement `DpnAdmin`. |

Certains jetons puissants ne peuvent être accordés ou révoqués que dans le bloc de genèse. Déterminez leurs détenteurs avant de lancer un réseau :

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Jetons qui nécessitent une activation {#tokens-that-need-activation}

L’exécuteur par défaut n’accepte pas ces jetons tant que la gouvernance n’a pas activé la fonctionnalité qui les utilise :

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` est accordé par le Parlement à un seul compte précis. Un rôle ne peut pas le porter.

## Propriété {#ownership}

Les jetons de permission liés à un propriétaire doivent désigner les ID d’objet canoniques utilisés par le modèle de données actuel. Par exemple, les permissions de compte désignent des ID de compte canoniques sans domaine, les permissions de domaine des ID de domaine `domain.dataspace`, et les permissions d’actif des ID canoniques de définition d’actif ou d’actif.

Lorsqu’une transaction échoue avec une erreur d’autorisation, vérifiez les deux côtés :

- le compte qui signe la transaction est bien le compte canonique attendu
- le jeton de permission ou le rôle a été accordé pour l’ID d’objet exact utilisé dans l’instruction
