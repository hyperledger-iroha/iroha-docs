---
translation_locale: fr
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Requêtes {#queries}

Iroha interroge l'état du grand livre blockchain sans le modifier. Le modèle de données actuel expose deux grandes formes de requêtes :

- requêtes singulières, qui renvoient un objet ou une valeur
- **requêtes itérables**, qui renvoient des lots d'éléments entiers

Utilisez les constructeurs typés SDK ou le CLI au lieu de construire manuellement des conteneurs de données de requête. Les noms ci-dessous sont les types de requête actuellement exposés par `iroha_data_model::query`.

Pour les listes d'application, utilisez les [requêtes de collection Torii](/fr/cookbook/query-ledger-state.md), qui offrent le filtrage, le tri, la sélection de champs, les agrégats et la pagination par curseur. Le `POST /v1/query` signé admet les requêtes singulières et dix démarrages itérables. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` et `FindAssetEscrowsByAssetDefinitionV1` exigent le mode curseur éphémère, qui renvoie le premier lot sans continuation. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` et `FindAssetFiLinkV1` admettent aussi les curseurs stockés. Ces dix requêtes exigent toutes le prédicat qui correspond à tout, un comptage borné, un décalage nul et aucun tri par métadonnées. Torii refuse toute autre forme itérable avec HTTP 400 `query_validation_failed` et un message qui commence par `signed_query_shape_not_admitted`, nomme la requête et liste les points de terminaison de collection. Le catalogue ci-dessous couvre aussi les requêtes utilisées par l'exécution sur la chaîne ; la présence d'une requête ici ne signifie pas que le `/v1/query` signé l'admet.

## Exécution et configuration logicielle {#runtime-and-configuration}

|Requête|But|
| --- | --- |
| `FindAbiVersion` |Retourner la version de l'exécuteur ABI.|
| `FindExecutorDataModel` |Retournez la description du modèle de données de l'exécuteur.|
| `FindParameters` |Retourner les paramètres de configuration de l'exécuteur sur la chaîne.|

## Comptes et autorisations {#accounts-and-permissions}

|Requête|But|
| --- | --- |
| `FindAccountById` |Trouvez un compte par identifiant de compte canonique.|
| `FindAccountByAlias` |Résoudre un alias de compte en un compte.|
| `FindAccounts` |Lister les comptes enregistrés.|
| `FindAccountIds` |Lister les identifiants de compte enregistrés.|
| `FindAccountsWithAsset` |Lister les comptes qui détiennent une définition d'actif donnée.|
| `FindAliasesByAccountId` |Lister les alias associés à un compte.|
| `FindAccountRecoveryPolicyByAlias` |Trouvez la politique de récupération pour un alias.|
| `FindAccountRecoveryRequestByAlias` |Trouvez la demande de récupération pour un alias.|
| `FindRoles` |Lister les rôles.|
| `FindRoleIds` |Lister les identifiants de rôle.|
| `FindRolesByAccountId` |Lister les rôles attribués à un compte.|
| `FindPermissionsByAccountId` |Lister les permissions accordées à un compte.|

## Domaines et pairs réseau {#domains-and-peers}

|Requête|But|
| --- | --- |
| `FindDomainById` |Trouvez un domaine par `DomainId`.|
| `FindDomains` |Lister les domaines enregistrés.|
| `FindDomainsByAccountId` |Lister les domaines possédés par un compte.|
| `FindDomainEndorsements` |Lister les enregistrements d'approbation de domaine.|
| `FindDomainEndorsementPolicy` |Retournez la politique d'approbation de domaine.|
| `FindDomainCommittee` |Retournez le comité de domaine.|
| `FindPeers` |Lister les pairs réseau de confiance connus du registre blockchain.|

## Actifs, NFTs, et RWAs {#assets-nfts-and-rwas}

|Requête|But|
| --- | --- |
| `FindAssets` |Lister les soldes des actifs.|
| `FindAssetDefinitions` |Lister les définitions d'actifs.|
| `FindAssetsByAccountId` |Lister les actifs détenus par un compte.|
| `FindAssetById` |Trouvez le solde d'un actif par `AssetId`.|
| `FindAssetDefinitionById` |Trouver une définition d’actif par ID.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Lister les politiques d’UID d’une définition d’actif, avec un filtre facultatif par UID. Seul le propriétaire de la définition peut les consulter. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Indiquer au propriétaire de la définition d’actif si l’inscription obligatoire par UID est active pour tous les détenteurs. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Consulter l’admissibilité d’un établissement financier, son attestation pour une référence opaque et le lien actuel du portefeuille. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Rechercher un reçu de transfert immuable à partir de la définition et de l’incarnation de l’actif, du portefeuille source, du hachage de l’appel d’exécution et de l’indice dans la trace de cet appel. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Consulter le contexte actuel de l’établissement financier pour une approbation de lien ou un transfert précis, en indiquant l’incarnation de l’actif et l’UID attendus. |
| `FindNfts` |Liste NFTs.|
| `FindNftsByAccountId` |Liste NFTs détenue par un compte.|
| `FindRwas` |Lister les lots d’actifs réels enregistrés.|

## Compte séquestre et dossiers de preuve {#escrow-and-proof-records}

Les requêtes d'entiercement inspectent les enregistrements créés par [séquestre d’actif natif ISIs](/fr/blockchain/escrow.md), y compris les séquestres de marché, les verrouillages d'actifs génériques et les séquestres conditionnels.

|Requête|But|
| --- | --- |
| `FindAssetEscrows` |Lister les registres d'entiercement des actifs.|
| `FindAssetEscrowById` |Trouver un séquestre d'actif par ID.|
| `FindAssetEscrowsBySeller` |Lister les séquestres d'actifs par vendeur.|
| `FindAssetEscrowsByBuyer` |Lister les séquestres d'actifs par acheteur.|
| `FindAssetEscrowsByStatus` |Lister les séquestres d'actifs par statut.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Consulter le périmètre de séquestre initialisé et tous ses enregistrements pour une incarnation de l’actif, même si le nombre d’enregistrements est nul. |
| `FindProofRecordById` |Trouver un enregistrement de preuve par ID.|
| `FindProofRecords` |Lister les dossiers de preuve.|
| `FindProofRecordsByBackend` |Lister les enregistrements de preuve pour un backend de preuve.|
| `FindProofRecordsByStatus` |Lister les dossiers de preuve par statut.|

## SORA Nexus, Disponibilité des données et packages {#nexus-data-availability-and-packages}

|Requête|But|
| --- | --- |
| `FindRepoAgreements` |Lister les accords de pension livrée et de pension livrée inversée stockés sur la chaîne.|
| `FindTwitterBindingByHash` |Résoudre une liaison Twitter par hachage cryptographique.|
| `FindDaPinIntentByTicket` |Trouvez une intention de broche de disponibilité des données par ticket.|
| `FindDaPinIntentByManifest` |Trouver une intention de pin par référence au manifeste technique.|
| `FindDaPinIntentByAlias` |Trouver une intention d'épingle par alias.|
| `FindDaPinIntentByLaneEpochSequence` |Trouvez une intention d'épingle par voie d'exécution, époque et séquence.|
| `FindSorafsProviderOwner` |Résoudre le propriétaire d'un fournisseur SoraFS.|
| `FindDataspaceNameOwnerById` |Résoudre le propriétaire SNS actif d'un alias d'espace de données.|
| `FindMusubiExactPackageV1` |Lisez un enregistrement de package exact et ses révisions actuelles.|
| `FindMusubiExactReleaseV1` |Lire un instantané de version exact.|
| `FindMusubiProviderBundleAttestationV1` |Lisez l'attestation du lot d'archives d'un fournisseur.|
| `FindMusubiResolverIndexV1` |Parcourez l'index finalisé du résolveur.|
| `FindMusubiVersionsV1` |Pages des versions finalisées pour un paquet.|
| `FindMusubiMaintainersV1` |Page des mainteneurs acceptés et des invitations en attente.|
| `FindMusubiArchiveLocationsV1` |Page finalisée SoraFS des emplacements pour une archive.|
| `FindMusubiArchiveRetentionV1` |Page des dossiers de conservation des archives.|
| `FindMusubiAliasV1` |Lire la cible actuelle et la révision d'un alias global.|
| `FindMusubiAliasHistoryV1` |Pagez l'historique de retargeting immuable d'un alias global.|
| `FindMusubiOrderedPrefixV1` |Page des packages sous un préfixe structuré ordonné.|

## Déclencheurs, Contrats, Transactions et Blocs {#triggers-contracts-transactions-and-blocks}

|Requête|But|
| --- | --- |
| `FindActiveTriggerIds` |Lister les ID de déclencheurs actifs.|
| `FindTriggers` |Lister les déclencheurs.|
| `FindTriggerById` |Trouvez un déclencheur par ID.|
| `FindContractManifestByArtifactId` |Trouvez un manifeste technique de contrat intelligent par son identifiant d'artefact d'espace de données.|
| `FindTransactions` |Lister les transactions validées.|
| `FindBlocks` |Lister les blocs.|
| `FindBlockHeaders` |Lister les en-têtes de bloc.|

## Filtrage et pagination {#filtering-and-pagination}

Utilisez les constructeurs SDK de collection ou les commandes `list` du CLI pour filtrer, trier, sélectionner des champs et suivre les curseurs de liste. Les requêtes itérables signées renvoient des éléments entiers : leur sélecteur a une seule disposition sans données et ne projette jamais. L'enveloppe de rédaction JSON rejette les paramètres inconnus, y compris `ids_projection`, `lane_id` et `dsid`. Un curseur stocké ne vit que dans le processus Torii qui a servi la première requête ; envoyez donc chaque continuation à cette même instance jusqu'à ce qu'il ne reste plus de curseur. Après un redémarrage ou un basculement, relancez la requête.
