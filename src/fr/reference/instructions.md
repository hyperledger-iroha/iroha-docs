---
translation_locale: fr
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Instructions spéciales Iroha {#iroha-special-instructions}

Une instruction spéciale Iroha (ISI) est une commande typée qui modifie l’état du registre. Cette page énumère toutes les instructions intégrées au modèle de données, afin que vous puissiez trouver le nom exact à utiliser avec un SDK. Pour des exemples et des conseils, voir [Instructions](/fr/blockchain/instructions.md).

## Disponibilité {#availability}

Une instruction peut figurer dans le modèle de données sans être utilisable sur tous les réseaux. Les tableaux ci-dessous emploient les valeurs suivantes, avec l’exécuteur par défaut :

| Disponibilité | Signification |
| --- | --- |
| Par défaut | Tout réseau accepte l’instruction, sous réserve des [permissions](/fr/reference/permissions.md). |
| Genèse | Le réseau n’accepte l’instruction que dans le bloc de genèse. |
| Activation | Le réseau rejette l’instruction tant qu’un lot de changements soumis à la gouvernance n’a pas activé sa fonctionnalité. |
| Exécuteur | L’exécuteur par défaut rejette l’instruction. Le réseau doit installer un exécuteur qui l’admet. |
| Fermée | Le modèle de données peut décoder l’instruction, mais aucun réseau ne peut l’exécuter. |

## Instructions de base {#core-instructions}

Les boîtes comme `RegisterBox` regroupent une même opération pour plusieurs types d’objets. Toutes sont disponibles par défaut.

| Instruction | Variantes |
| --- | --- |
| [`RegisterBox`](/fr/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/fr/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/fr/blockchain/instructions.md#mint-burn) | quantité d’`Asset`, `TriggerRepetitions` |
| [`BurnBox`](/fr/blockchain/instructions.md#mint-burn) | quantité d’`Asset`, `TriggerRepetitions` |
| [`TransferBox`](/fr/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, quantité d’`Asset`, `Nft` |
| [`TransferAssetBatch`](/fr/blockchain/instructions.md#transfer) | plusieurs transferts d’actifs dans une seule instruction |
| [`SetKeyValueBox`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) | métadonnées de `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| [`RemoveKeyValueBox`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) | métadonnées de `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | métadonnées d’un solde d’actif |
| [`GrantBox`](/fr/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/fr/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/fr/blockchain/instructions.md#setparameter) | mise à jour d’un paramètre de la chaîne |
| [`ExecuteTrigger`](/fr/blockchain/instructions.md#executetrigger) | exécution d’un déclencheur |
| [`Upgrade`](/fr/blockchain/instructions.md#other-instructions) | mise à niveau de l’exécuteur |
| [`Log`](/fr/blockchain/instructions.md#other-instructions) | entrée de journal de l’exécuteur |
| [`CustomInstruction`](/fr/blockchain/instructions.md#other-instructions) | charge utile JSON définie par l’exécuteur. L’exécuteur par défaut n’accepte que les charges utiles multisignatures. |
| `Keepalive` | demande un bloc qui applique le travail de gouvernance ou de pont déjà arrivé à échéance |

La charge utile générique `Register<Domain>` est réservée au bloc de genèse. Après la genèse, créez les domaines avec `EnsureAlias`.

`InvalidInstruction` figure aussi dans le registre des instructions. C’est une valeur de substitution qui représente une instruction que le nœud n’a pas pu décoder. Ne la soumettez jamais.

## Comptes et alias {#accounts-and-aliases}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `EnsureAlias` | Créer ou réparer un domaine, un alias d’espace de données ou un alias de compte. | Par défaut |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Renouveler le bail d’un alias à la main ou automatiquement. | Par défaut |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Faire pointer un alias vers un autre compte, ou choisir l’alias principal d’un compte. | Par défaut |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Lier un alias à une définition d’actif ou à un contrat. | Par défaut |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Modifier les membres ou le quorum d’un compte multisignature. | Par défaut |
| `ReplaceAccountController` | Remplacer la clé ou la politique multisignature qui contrôle un compte. | Par défaut |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Choisir les gardiens qui peuvent récupérer un compte. | Par défaut |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Mener la récupération d’un compte. | Par défaut |
| `SetAccountSigningKeyV1` | Installer ou révoquer une clé de signature hors chaîne. | Activation |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Gérer les identifiants privés, comme une adresse e-mail, qui désignent un compte. | Par défaut |

Voir [Comptes](/fr/blockchain/accounts.md) et [Domaines](/fr/blockchain/domains.md).

## Actifs {#assets}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Enregistrer une définition d’actif qui appartient directement à un espace de données. | Par défaut |
| `SetAssetTransferAvailability` | Activer ou désactiver les transferts entrants et sortants d’un compte. | Par défaut |
| `SetAssetTransferBlacklist` | Bloquer ou autoriser les transferts sortants d’un compte. | Par défaut |
| `SetAssetTransferControl` | Définir les limites sortantes quotidiennes, hebdomadaires et mensuelles. | Par défaut |
| `SetAssetHoldingLimit` | Définir le solde maximal qu’un compte peut détenir. | Par défaut |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Émettre un actif avec une seule limite quotidienne par personne. | Par défaut |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Appliquer une même politique à tous les comptes d’une même personne. | Par défaut |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Exiger que tout détenteur d’un actif soit classé. | Par défaut |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Lier des portefeuilles à des institutions financières et déplacer des fonds vers l’institution liée. | Par défaut |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Faire échouer la transaction si l’enregistrement de l’institution ne correspond pas. | Par défaut |
| `InitializeAssetEscrowReadScopeV1` | Préparer un actif pour que son propriétaire puisse énumérer tous ses séquestres. | Par défaut |

Voir [Actifs](/fr/blockchain/assets.md) et [Instruments financiers](/fr/blockchain/financial-instruments.md).

## Séquestre {#escrow}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| [Séquestre natif d’actifs](/fr/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Par défaut |
| [Verrous d’actifs génériques](/fr/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Par défaut |
| [Séquestre conditionnel](/fr/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Par défaut |
| [Verrous contrôlés par un contrat](/fr/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Par défaut, depuis un contrat |

## Instruments financiers {#financial-instruments}

[Instruments financiers](/fr/blockchain/financial-instruments.md) explique chaque famille.

| Instruction | Variantes | Disponibilité |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Par défaut |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Par défaut |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Par défaut |
| [`RwaInstructionBox`](/fr/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Exécuteur |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Exécuteur |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Exécuteur |

## Contrats intelligents {#smart-contracts}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Stocker le bytecode d’un contrat, puis son manifeste. | Par défaut |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Envoyer un bytecode volumineux par fragments. | Par défaut |
| `RemoveSmartContractBytes` | Supprimer un bytecode inutilisé. | Par défaut |
| `CommitContractDeployment` | Déployer du code stocké à une adresse de contrat nouvelle ou existante. | Par défaut |
| `ActivateContractInstance`, `DeactivateContractInstance` | Lier du code à une adresse de contrat, ou le suspendre. | Par défaut |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Transférer un contrat à un autre propriétaire. | Par défaut |
| `SetContractParliamentDelegation` | Autoriser le Parlement à mettre à niveau ou à suspendre un contrat, ou lui retirer cette autorisation. | Par défaut |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Enregistrer un déclencheur ou une proposition multisignature qui utilise le code actif au moment de son exécution. | Activation |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | Enregistrer du code et des déclencheurs pour le service d’exécution C10. | Activation |

Voir [Contrats intelligents](/fr/blockchain/smart-contracts.md).

## Règlement et échanges privés {#private-settlement-and-swaps}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| [Règlement privé atomique](/fr/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Par défaut, mais la fonctionnalité du nœud est désactivée |
| Pools de règlement avec remplissage | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Activation |
| Échanges privés | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Activation |

## Confidentialité et preuves à divulgation nulle de connaissance {#privacy-and-zero-knowledge-proofs}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Vérifier une preuve et conserver son enregistrement, ou supprimer les anciens enregistrements. | Par défaut |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Gérer les clés de vérification. | Genèse |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Choisir comment un actif peut être détenu de façon confidentielle. | Genèse |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Organiser une élection à divulgation nulle de connaissance. | Exécuteur |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Gérer les paramètres confidentiels. | Exécuteur |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Soumettre une preuve à un protocole de confidentialité. | Par défaut |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Publier des racines et programmer des changements de politique ou de limites. | Par défaut |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Créer l’état initial d’un protocole de confidentialité. | Par défaut |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | Gérer les politiques zkACE. | Par défaut |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Gérer les politiques d’émetteur Bootle–Lantern. | Par défaut |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Gérer les émetteurs Vega. | Par défaut |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | Gérer les ancres de confiance zk-X.509. | Par défaut |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | Gérer les politiques de certificat zk-X.509. | Par défaut |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Gérer les listes de révocation zk-X.509. | Par défaut |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Faire fonctionner le pool Ironwood. | Activation |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | Gérer les programmes [RAM-LFE](/fr/blockchain/ram-lfe.md). | Par défaut |

Voir [Transactions anonymes](/fr/blockchain/anonymous-transactions.md).

## Pairs, staking et frais {#peers-staking-and-fees}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Enregistrer un pair du comité avec une preuve de possession. | Par défaut |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Gérer les clés de consensus. | Par défaut |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Rejoindre une voie publique comme validateur, y opérer et la quitter. | Par défaut |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Déposer une mise, la retirer et percevoir les récompenses. | Par défaut |
| `SlashPublicLaneValidator` | Pénaliser un validateur. | Genèse |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Gérer un programme qui paie les frais d’autres comptes. | Par défaut |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Gérer les bénéficiaires et les fonds d’un programme de sponsoring. | Par défaut |

Voir [Staking](/fr/blockchain/staking.md) et [Sponsor des frais d’un espace de données privé](/fr/get-started/private-dataspace-fee-sponsor.md).

## Espaces de données {#dataspaces}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Enregistrer un espace de données privé et ancrer son état. | Par défaut |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Gérer les manifestes de capacités. | Par défaut |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Déplacer des actifs entre espaces de données dans une seule transaction atomique (AMX). | Par défaut |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Gérer les approbations de domaine. | Exécuteur |

Voir [Services SORA Nexus](/fr/blockchain/sora-nexus-services.md).

## Gouvernance et environnement d’exécution {#governance-and-runtime}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Proposer le déploiement d’un contrat protégé, un changement de son cycle de vie ou une suspension d’urgence. | Par défaut |
| `ProposeGlobalDataTriggerPermissionGovernance` | Proposer d’accorder ou de révoquer une permission de déclencheur de données global. | Par défaut |
| `ProposeRuntimeUpgradeProposal` | Proposer un lot de changements de l’environnement d’exécution. | Par défaut |
| `ProposeEndorsedRuntimeUpgradeProposal` | Proposer un lot de changements de l’environnement d’exécution avec l’approbation de validateurs. | Activation |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | Proposer des changements concernant SCCP, les fournisseurs SoraFS ou les frais de validation. | Par défaut |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Lancer une procédure du Parlement et la faire avancer. | Par défaut |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Voter à un référendum. | Par défaut |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Pénaliser ou restituer une caution de gouvernance. | Par défaut |
| `RegisterCitizen`, `UnregisterCitizen` | S’inscrire sur la liste des citoyens ou la quitter. | Par défaut |
| `SubmitAgendaProposal` | Soumettre une proposition au Conseil de l’ordre du jour. | Par défaut |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Organiser les votes du Parlement avec des bulletins anonymes. | Activation |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Attester la prise en charge d’une modification de l’environnement d’exécution, ou en restreindre une défectueuse. | Par défaut |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Protéger, d’une modification de l’environnement d’exécution à l’autre, les étapes qui achèvent une obligation en cours. | Activation |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Tenir à jour l’historique de l’environnement d’exécution d’un réseau. | Activation |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Administrer l’environnement d’exécution d’un réseau enfant. | Activation |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Programmer une activation précise de l’environnement d’exécution. | Activation |

Voir [Gouvernance](/fr/blockchain/governance.md).

## Ponts {#bridges}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Soumettre une preuve de pont et enregistrer son reçu. | Par défaut |
| `InitializeSccpV1` | Mettre en place le SORA Cross-Chain Protocol (SCCP). Les autres instructions SCCP en ont besoin. | Genèse |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | Envoyer et régler des messages SCCP. | Par défaut |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | Mettre à jour un client léger SCCP, ou signaler des en-têtes contradictoires. | Par défaut |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Signaler des messages SCCP falsifiés. | Par défaut |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | Suspendre rapidement une route SCCP. | Par défaut |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Financer le rapprochement d’une route, ou prouver une rotation des clés. | Activation |

## Soracloud {#soracloud}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Déployer et mettre à jour des services. | Par défaut |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Gérer la configuration, les secrets et l’état des services. | Par défaut |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Enregistrer l’exécution et l’utilisation des services. | Par défaut |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Gérer les hôtes et les réplicas Inrou. | Par défaut |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Exécuter des agents. | Par défaut |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Gérer les dépenses et les messages des agents. | Par défaut |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Suivre les tâches d’entraînement. | Par défaut |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Gérer les modèles et leurs poids. | Par défaut |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Partager le bail d’un modèle hébergé. | Par défaut |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Effectuer des calculs sur des données chiffrées. | Par défaut |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Boîte de messages ordonnée. | Fermée |

## SoraFS {#sorafs}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Gérer le contenu épinglé. | Par défaut |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Mettre en place un fournisseur de stockage. | Par défaut |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | Proposer des changements concernant les autorités SoraFS. | Activation |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Déclarer et contester une capacité de stockage. | Par défaut |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Gérer les ordres de réplication. | Par défaut |
| `SetPricingSchedule`, `UpsertProviderCredit` | Définir les tarifs et le crédit des fournisseurs. | Par défaut |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Négocier du stockage dans le carnet d’ordres. | Par défaut |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Gérer les réserves et le loyer des fournisseurs. | Par défaut |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Réparer des données stockées. | Par défaut |
| `ApplySorafsRepairV1` | Sélectionner les définitions de réparation et démarrer la réparation SoraFS, une seule fois par réseau. | Activation |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Enregistrer les résultats des preuves de stockage. | Par défaut |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | Gérer les justificatifs PoP. | Par défaut |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Enregistrer la réputation des fournisseurs. | Par défaut |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Traiter les dossiers de modération. | Par défaut |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Gérer les autorités chargées des jetons de flux et de la publication des versions. | Par défaut |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Propriété des fournisseurs, autorités chargées des manifestes de version et de la topologie. | Fermée |

## Contenu, SoraDNS et paquets Musubi {#content-soradns-and-musubi-packages}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Publier ou retirer un ensemble de contenu. | Genèse, ou plus tard, une fois que la gouvernance a activé la publication de contenu |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | Gérer l’annuaire des résolveurs SoraDNS. | Genèse |
| `SubmitDirectoryDraft` | Soumettre un projet d’annuaire SoraDNS. | Exécuteur |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | Publier un paquet [Musubi](/fr/guide/tutorials/musubi.md). | Par défaut |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Assurer la maintenance des paquets et du registre de paquets. | Exécuteur |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Gérer les mainteneurs des paquets. | Exécuteur |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Gérer les alias globaux des paquets. | Exécuteur |

## Appels, VPN, jeux, oracles et monnaie hors ligne {#calls-vpn-games-oracles-and-offline-money}

| Instructions | Rôle | Disponibilité |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | Mener des appels [Kaigi](/fr/guide/tutorials/kaigi.md). | Par défaut |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Gérer les relais Kaigi. | Par défaut |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Utiliser des clés multimédias propres à chaque membre et des appels payants. | Activation |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | Payer un bail [VPN](/fr/guide/security/vpn.md). | Par défaut |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Vérifier des preuves d’exécution de programme. | Par défaut |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Mener une session de jeu et régler ses mises. | Par défaut |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Enregistrer un point de contrôle d’une session de rejeu Stock et la régler. | Activation |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Répartir un jeu entre plusieurs registres et déplacer des unités de l’un à l’autre. | Activation |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Faire fonctionner des flux d’oracle. | Exécuteur |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Lier des comptes de réseaux sociaux et leur envoyer des récompenses. | Exécuteur |
| `KagemushaWalletLedgerV1` | Charger et encaisser de la monnaie hors ligne KAGEMUSHA. | Par défaut |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Encaisser de la monnaie KAGEMUSHA avec des preuves Spartan. | Activation |

Pour le schéma qui fait autorité sur le nœud et une commande qui le capture, voir [Schéma du modèle de données](./data-model-schema.md).

::: details Diagramme : familles d’instructions de base

```mermaid
classDiagram
direction LR

class InstructionBox {
    RegisterBox
    UnregisterBox
    MintBox
    BurnBox
    TransferBox
    SetKeyValueBox
    RemoveKeyValueBox
    GrantBox
    RevokeBox
    SetParameter
    ExecuteTrigger
    Upgrade
    Log
    CustomInstruction
    NativeEscrowInstructions
}

class RegisterBox {
    Peer
    Domain
    Account
    AssetDefinition
    Nft
    Role
    Trigger
}

class TransferBox {
    Domain
    AssetDefinition
    Asset
    Nft
}

class MetadataBoxes {
    Domain
    Account
    AssetDefinition
    Nft
    Trigger
}

class NativeEscrowInstructions {
    OpenAssetEscrow
    OpenAssetLock
    OpenConditionalEscrow
    ResolveEscrowDispute
}

InstructionBox --> RegisterBox
InstructionBox --> TransferBox
InstructionBox --> MetadataBoxes
InstructionBox --> NativeEscrowInstructions
```

:::
