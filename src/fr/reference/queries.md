---
translation_locale: fr
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Requêtes {#queries}

Les requêtes Iroha lisent l’état du registre sans le modifier. Le modèle de données actuel expose deux grandes formes de requête :

- les **requêtes singulières**, qui renvoient un seul objet ou une seule valeur
- **requêtes itérables**, qui renvoient des lots d'éléments entiers

Utilisez les constructeurs typés du SDK ou la CLI au lieu de construire à la main des enveloppes de requête. Les noms ci-dessous sont les types de requête actuels exposés par `iroha_data_model::query`.

Pour les listes d'application, utilisez les [requêtes de collection Torii](/fr/cookbook/query-ledger-state.md), qui offrent le filtrage, le tri, la sélection de champs, les agrégats et la pagination par curseur. Le `POST /v1/query` signé admet les requêtes singulières et dix démarrages itérables. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` et `FindAssetEscrowsByAssetDefinitionV1` exigent le mode curseur éphémère, qui renvoie le premier lot sans continuation. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` et `FindAssetFiLinkV1` admettent aussi les curseurs stockés. Ces dix requêtes exigent toutes le prédicat qui correspond à tout, un comptage borné, un décalage nul et aucun tri par métadonnées. Torii refuse toute autre forme itérable avec HTTP 400 `query_validation_failed` et un message qui commence par `signed_query_shape_not_admitted`, nomme la requête et liste les points de terminaison de collection. Le catalogue ci-dessous couvre aussi les requêtes utilisées par l'exécution sur la chaîne ; la présence d'une requête ici ne signifie pas que le `/v1/query` signé l'admet.

## Qui peut exécuter une requête {#who-can-run-a-query}

Une requête est signée par un compte enregistré, et l’exécuteur vérifie ce que ce compte peut lire. Avec l’exécuteur par défaut, la colonne **Accès** de chaque tableau utilise les valeurs suivantes :

| Accès | Qui peut exécuter la requête |
| --- | --- |
| Tout compte | Tous les comptes enregistrés. |
| Compte concerné | Le compte sur lequel porte la requête, un détenteur de `CanReadAccountData` pour ce compte ou un détenteur de `CanReadAllLedgerData`. |
| Tout le registre | Un détenteur de `CanReadAllLedgerData`. |

Les autres valeurs indiquent le compte ou le [jeton de permission](/fr/reference/permissions.md) nécessaire. `CanReadAllLedgerData` ne peut être accordé que dans le bloc de genèse ; choisissez donc ses détenteurs avant de lancer un réseau.

## Environnement d’exécution et configuration {#runtime-and-configuration}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindAbiVersion` | Renvoyer la version de l’ABI de l’exécuteur. | Tout compte |
| `FindExecutorDataModel` | Renvoyer la description du modèle de données de l’exécuteur. | Tout compte |
| `FindParameters` | Renvoyer les paramètres de configuration de l’exécuteur sur la chaîne. | Tout compte |

## Comptes et permissions {#accounts-and-permissions}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindAccountById` | Trouver un compte par son ID de compte canonique. | Compte concerné |
| `FindAccountController` | Renvoyer la clé ou la politique multisignature qui contrôle un compte. | Compte concerné |
| `FindAccountByAlias` | Résoudre un alias de compte en compte. | `CanResolveAccountAlias` |
| `FindAccounts` | Énumérer les comptes enregistrés. | Tout le registre |
| `FindAccountIds` | Énumérer les ID des comptes enregistrés. | Tout le registre |
| `FindAccountsWithAsset` | Énumérer les comptes qui détiennent une définition d’actif donnée. | Tout le registre |
| `FindAliasesByAccountId` | Énumérer les alias liés à un compte. | Compte concerné, et `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Trouver la politique de récupération d’un alias. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Trouver la demande de récupération d’un alias. | `CanResolveAccountAlias` |
| `FindRoles` | Énumérer les rôles. | Tout le registre |
| `FindRoleIds` | Énumérer les ID des rôles. | Tout le registre |
| `FindRolesByAccountId` | Énumérer les rôles accordés à un compte. | Compte concerné |
| `FindPermissionsByAccountId` | Énumérer les permissions accordées à un compte. | Compte concerné |

## Domaines et pairs {#domains-and-peers}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindDomainById` | Trouver un domaine par `DomainId`. | Tout compte |
| `FindDomains` | Énumérer les domaines enregistrés. | Tout compte |
| `FindDomainsByAccountId` | Énumérer les domaines qui appartiennent à un compte. | Compte concerné |
| `FindDomainEndorsements` | Énumérer les enregistrements d’approbation de domaine. | Tout le registre |
| `FindDomainEndorsementPolicy` | Renvoyer la politique d’approbation du domaine. | Tout compte |
| `FindDomainCommittee` | Renvoyer le comité du domaine. | Tout compte |
| `FindPeers` | Énumérer les pairs de confiance connus du registre. | Tout le registre |

## Actifs, NFT et RWA {#assets-nfts-and-rwas}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindAssets` | Énumérer les soldes d’actifs. | Tout le registre |
| `FindAssetDefinitions` | Énumérer les définitions d’actifs. | Tout le registre |
| `FindAssetsByAccountId` | Énumérer les actifs détenus par un compte. | Compte concerné |
| `FindAssetById` | Trouver un solde d’actif par `AssetId`. | Compte concerné (le détenteur) |
| `FindAssetDefinitionById` | Trouver une définition d’actif par son ID. | Tout compte |
| `FindAssetDefinitionDirectHome` | Trouver l’espace de données auquel appartient directement une définition d’actif. | Tout compte |
| `FindNfts` | Énumérer les NFT. | Tout le registre |
| `FindNftById` | Trouver un NFT par son ID. | Tout le registre |
| `FindNftsByAccountId` | Énumérer les NFT qui appartiennent à un compte. | Compte concerné |
| `FindNftSaleOfferById` | Trouver une offre de vente de NFT. | Tout le registre |
| `FindRwas` | Énumérer les lots d’actifs du monde réel enregistrés. | Tout le registre |

Ces requêtes lisent les enregistrements d’identité et d’institution que le propriétaire d’un actif peut attacher à une définition :

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Énumérer les politiques par personne d’un actif, ou en sélectionner une. | Propriétaire de la définition |
| `FindAssetUidEnrollmentV1` | Indiquer si un actif exige l’inscription de tous ses détenteurs. | Propriétaire de la définition |
| `FindAssetFiContextV1` | Renvoyer le contexte d’institution financière d’un actif. | Propriétaire de la définition |
| `FindAssetFiLinkV1` | Renvoyer l’institution à laquelle un portefeuille est lié pour un actif. | Propriétaire de la définition ou portefeuille |
| `FindAssetFiTransferReceiptV1` | Trouver un reçu de transfert entre institutions. | Propriétaire de la définition ou portefeuille |

## Instruments financiers {#financial-instruments}

Voir [Instruments financiers](/fr/blockchain/financial-instruments.md) pour les instructions qui créent ces enregistrements.

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindBonds` | Énumérer les obligations. | Tout le registre |
| `FindBondById` | Trouver une obligation. | Tout le registre |
| `FindRepoAgreements` | Énumérer les accords de pension livrée. | Tout le registre |
| `FindSettlementReceiptById` | Trouver le reçu d’un règlement terminé. | Compte concerné (le compte qui figure dans l’ID de règlement) |
| `FindFxCorridorPolicyRegistry` | Renvoyer toutes les politiques de corridor FX. | Tout le registre |
| `FindFxCorridorPolicyById` | Trouver une politique de corridor FX. | Tout le registre |

## Enregistrements de séquestre et de preuve {#escrow-and-proof-records}

Les requêtes sur les séquestres examinent les enregistrements créés par les [ISI de séquestre natif d’actifs](/fr/blockchain/escrow.md), y compris les séquestres de place de marché, les verrous d’actifs génériques et les séquestres conditionnels.

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindAssetEscrows` | Énumérer les enregistrements de séquestre d’actifs. | Tout le registre |
| `FindAssetEscrowById` | Trouver un séquestre d’actifs par son ID. | Tout le registre |
| `FindAssetEscrowsBySeller` | Énumérer les séquestres d’actifs par vendeur. | Compte concerné (le vendeur) |
| `FindAssetEscrowsByBuyer` | Énumérer les séquestres d’actifs par acheteur. | Compte concerné (l’acheteur) |
| `FindAssetEscrowsByStatus` | Énumérer les séquestres d’actifs par statut. | Tout le registre |
| `FindAssetEscrowsByAssetDefinitionV1` | Énumérer tous les séquestres d’une définition d’actif. | Propriétaire de la définition |
| `FindProofRecordById` | Trouver un enregistrement de preuve par son ID. | Tout le registre |
| `FindProofRecords` | Énumérer les enregistrements de preuve. | Tout le registre |
| `FindProofRecordsByBackend` | Énumérer les enregistrements de preuve d’un moteur de preuve. | Tout le registre |
| `FindProofRecordsByStatus` | Énumérer les enregistrements de preuve par statut. | Tout le registre |
| `FindExecutionProofVerificationById` | Trouver le reçu d’une preuve d’exécution vérifiée. | Tout compte |

## SORA Nexus, Disponibilité des données et packages {#nexus-data-availability-and-packages}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Énumérer les programmes de sponsoring des frais. | Tout le registre |
| `FindFeeSponsorProgramIds` | Énumérer les ID des programmes de sponsoring des frais. | Tout le registre |
| `FindFeeSponsorProgramById` | Trouver un programme de sponsoring des frais. | Compte concerné (le sponsor) |
| `FindFeeSponsorProgramsBySponsor` | Énumérer les programmes d’un sponsor. | Compte concerné (le sponsor) |
| `FindDataspaceNameOwnerById` | Trouver le propriétaire du nom d’un espace de données. | Tout compte |
| `FindDaPinIntentByTicket` | Trouver une intention d’épinglage de disponibilité des données par ticket. | Tout le registre |
| `FindDaPinIntentByManifest` | Trouver une intention d’épinglage par référence de manifeste. | Tout le registre |
| `FindDaPinIntentByAlias` | Trouver une intention d’épinglage par alias. | Tout le registre |
| `FindDaPinIntentByLaneEpochSequence` | Trouver une intention d’épinglage par voie, époque et séquence. | Tout le registre |
| `FindMusubiExactPackageV1` | Lire un enregistrement de paquet précis et ses révisions actuelles. | Tout compte |
| `FindMusubiExactReleaseV1` | Lire l’instantané d’une version précise. | Tout compte |
| `FindMusubiProviderBundleAttestationV1` | Lire l’attestation d’un fournisseur sur un ensemble d’archives. | Tout compte |
| `FindMusubiResolverIndexV1` | Parcourir par pages l’index de résolution finalisé. | Tout compte |
| `FindMusubiVersionsV1` | Parcourir par pages les versions finalisées d’un paquet. | Tout compte |
| `FindMusubiMaintainersV1` | Parcourir par pages les mainteneurs acceptés et les invitations en attente. | Tout compte |
| `FindMusubiArchiveLocationsV1` | Parcourir par pages les emplacements SoraFS finalisés d’une archive. | Tout compte |
| `FindMusubiArchiveRetentionV1` | Parcourir par pages les enregistrements de conservation des archives. | Tout compte |
| `FindMusubiAliasV1` | Lire la cible et la révision actuelles d’un alias global. | Tout compte |
| `FindMusubiAliasHistoryV1` | Parcourir par pages l’historique immuable des changements de cible d’un alias global. | Tout compte |
| `FindMusubiOrderedPrefixV1` | Parcourir par pages les paquets sous un même préfixe structurel ordonné. | Tout compte |

## Oracles et liaisons sociales {#oracles-and-social-bindings}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindOracleFeeds` | Énumérer les flux d’oracle. | Tout compte |
| `FindOracleFeedById` | Trouver un flux d’oracle. | Tout compte |
| `FindOracleHistoryByFeedId` | Énumérer l’historique conservé d’un flux. | Tout le registre |
| `FindOracleProviderStatsByFeedId` | Énumérer les statistiques des fournisseurs d’un flux. | Tout le registre |
| `FindOracleProviderStatsByKey` | Trouver les statistiques d’un fournisseur pour un flux. | Tout le registre |
| `FindOracleDisputes` | Énumérer les litiges d’oracle. | Tout le registre |
| `FindOracleDisputesByFeedId` | Énumérer les litiges d’un flux. | Tout le registre |
| `FindOracleDisputeById` | Trouver un litige. | Tout le registre |
| `FindOracleChanges` | Énumérer les modifications de flux proposées. | Tout le registre |
| `FindOracleChangeById` | Trouver une modification de flux proposée. | Tout le registre |
| `FindDefiOracleAttestationsByKey` | Énumérer les attestations d’oracle DeFi pour un domaine et un sujet. | Tout le registre |
| `FindLatestDefiOracleAttestation` | Trouver la dernière attestation d’oracle DeFi pour un domaine et un sujet. | Tout le registre |
| `FindTwitterBindingByHash` | Résoudre une liaison Twitter par son hash. | Tout le registre |
| `FindTwitterBindingsByUaid` | Énumérer les liaisons Twitter d’un compte universel. | Tout le registre |

## Déclencheurs, contrats, transactions et blocs {#triggers-contracts-transactions-and-blocks}

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindActiveTriggerIds` | Énumérer les ID des déclencheurs actifs. | Tout le registre |
| `FindTriggers` | Énumérer les déclencheurs. | Tout le registre |
| `FindTriggerById` | Trouver un déclencheur par son ID. | Tout le registre |
| `FindContractManifestByArtifactId` | Trouver un manifeste de contrat intelligent par espace de données et hash du code. | Tout compte |
| `FindGameSessionById` | Trouver une session de jeu. | Tout compte |
| `FindReplayGameSessionById` | Trouver une session de jeu à rejeu avec ses entrées signées. | Tout compte |
| `FindTransactions` | Énumérer les transactions finalisées. | Tout le registre, ou compte concerné lorsque le filtre sélectionne une seule autorité précise |
| `FindBlocks` | Énumérer les blocs. | Tout le registre |
| `FindBlockHeaders` | Énumérer les en-têtes de bloc. | Tout le registre |

## SoraFS {#sorafs}

Les requêtes SoraFS lisent les enregistrements de stockage que détient le registre.

| Requête | Rôle | Accès |
| --- | --- | --- |
| `FindSorafsProviderOwner` | Trouver le propriétaire d’un fournisseur SoraFS. | Tout compte |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Lire un manifeste d’épinglage ou les parcourir par pages. | Tout compte |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Lire la politique et les compteurs du carnet d’ordres de stockage. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Lire les ordres. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Lire l’annulation d’un ordre. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Lire les transactions conclues dans le carnet d’ordres. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Lire les reçus de règlement. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Lire les canaux de règlement. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Parcourir par pages les événements du carnet d’ordres. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Lire la politique de réserve et de loyer. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Lire les comptes de réserve des fournisseurs. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Lire les mouvements de réserve. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Lire les recours relatifs aux réserves. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Parcourir par pages les événements de réserve. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Lire les tâches de réparation. | Tout compte |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Lire les compteurs et les événements de réparation. | Tout compte |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Lire les résultats des preuves de stockage. | Tout compte |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | Lire la politique d’émetteur PoP et les compteurs de son registre. | Tout compte |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | Lire les engagements des justificatifs PoP. | Tout compte |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Lire les révocations PoP. | Tout compte |
| `FindSorafsPopAuditDigestBySequence` | Lire une entrée d’audit PoP. | Tout compte |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Lire les engagements de caution des citoyens. | Tout le registre |
| `FindSorafsReputationJournalAuthorityPolicy` | Lire la politique d’enregistrement de la réputation. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` ou `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Lire les entrées de réputation. | Tout compte |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Lire la politique et les compteurs de modération. | Tout compte |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Lire un recours ou un dossier. | Tout compte |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Lire l’engagement d’un juré ou sa révélation. | Tout compte |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Lire une contestation ou une issue. | Tout compte |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Lire les pénalités d’absence et les événements. | Tout compte |
| `FindSorafsModerationJurorEligibility` | Lire l’éligibilité d’un juré. | Le juré, ou `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Lire un instantané complet de la modération. | `CanManageSorafsModeration` |

## Filtrage et pagination {#filtering-and-pagination}

Utilisez les constructeurs SDK de collection ou les commandes `list` du CLI pour filtrer, trier, sélectionner des champs et suivre les curseurs de liste. Les requêtes itérables signées renvoient des éléments entiers : leur sélecteur a une seule disposition sans données et ne projette jamais. L'enveloppe de rédaction JSON rejette les paramètres inconnus, y compris `ids_projection`, `lane_id` et `dsid`. Un curseur stocké ne vit que dans le processus Torii qui a servi la première requête ; envoyez donc chaque continuation à cette même instance jusqu'à ce qu'il ne reste plus de curseur. Après un redémarrage ou un basculement, relancez la requête.

| Paramètre | Signification |
| --- | --- |
| `limit`, `offset` | Nombre total de lignes à renvoyer, et nombre de lignes à ignorer au préalable. |
| `fetch_size` | Nombre de lignes à renvoyer dans un lot. La valeur par défaut est 100 et le maximum est 10 000. |
| `sort_by_metadata_key`, `order` | Trier les lignes selon une clé de métadonnées, par ordre croissant ou décroissant. |

Lorsqu’il reste des lignes, la réponse contient un curseur. Envoyez ce curseur au même point de terminaison Torii, signé par le même compte, pour lire le lot suivant.
