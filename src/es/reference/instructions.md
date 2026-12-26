---
translation_locale: es
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Instrucciones especiales de Iroha {#iroha-special-instructions}

Una instrucción especial de Iroha (ISI) es un comando con tipo que cambia el estado del libro mayor. En esta página se enumeran todas las instrucciones integradas en el modelo de datos, para que encuentres el nombre exacto que debes usar con un SDK. Para ver ejemplos y orientación, consulta [Instrucciones](/es/blockchain/instructions.md).

## Disponibilidad {#availability}

Una instrucción puede estar en el modelo de datos sin que se pueda usar en todas las redes. Las tablas siguientes usan estos valores con el ejecutor predeterminado:

| Disponibilidad | Significado |
| --- | --- |
| Predeterminada | Cualquier red acepta la instrucción, con sujeción a los [permisos](/es/reference/permissions.md). |
| Génesis | La red acepta la instrucción solo en el bloque génesis. |
| Activación | La red rechaza la instrucción hasta que un conjunto de cambios aprobado por la gobernanza activa su función. |
| Ejecutor | El ejecutor predeterminado rechaza la instrucción. La red debe instalar un ejecutor que la admita. |
| Cerrada | El modelo de datos puede decodificar la instrucción, pero ninguna red puede ejecutarla. |

## Instrucciones principales {#core-instructions}

Las cajas como `RegisterBox` agrupan una operación sobre varios tipos de objetos. Todas ellas están disponibles de forma predeterminada.

| Instrucción | Variantes |
| --- | --- |
| [`RegisterBox`](/es/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/es/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/es/blockchain/instructions.md#mint-burn) | cantidad de `Asset`, `TriggerRepetitions` |
| [`BurnBox`](/es/blockchain/instructions.md#mint-burn) | cantidad de `Asset`, `TriggerRepetitions` |
| [`TransferBox`](/es/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, cantidad de `Asset`, `Nft` |
| [`TransferAssetBatch`](/es/blockchain/instructions.md#transfer) | varias transferencias de activos en una sola instrucción |
| [`SetKeyValueBox`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) | Metadatos de `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| [`RemoveKeyValueBox`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) | Metadatos de `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | metadatos de un saldo de activo |
| [`GrantBox`](/es/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/es/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/es/blockchain/instructions.md#setparameter) | actualización de un parámetro de la cadena |
| [`ExecuteTrigger`](/es/blockchain/instructions.md#executetrigger) | ejecución de un disparador |
| [`Upgrade`](/es/blockchain/instructions.md#other-instructions) | actualización del ejecutor |
| [`Log`](/es/blockchain/instructions.md#other-instructions) | entrada de registro del ejecutor |
| [`CustomInstruction`](/es/blockchain/instructions.md#other-instructions) | carga útil JSON definida por el ejecutor. El ejecutor predeterminado solo acepta las cargas útiles multifirma. |
| `Keepalive` | solicita un bloque que aplique trabajo de gobernanza o de puente que ya corresponde ejecutar |

La carga útil genérica `Register<Domain>` está reservada para el bloque génesis. Después del génesis, crea los dominios con `EnsureAlias`.

`InvalidInstruction` también aparece en el registro. Es un marcador de posición que representa una instrucción que el nodo no pudo decodificar. No la envíes nunca.

## Cuentas y alias {#accounts-and-aliases}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `EnsureAlias` | Crear o reparar un dominio, un alias de espacio de datos o un alias de cuenta. | Predeterminada |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Renovar el arrendamiento de un alias a mano o automáticamente. | Predeterminada |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Hacer que un alias apunte a otra cuenta o elegir el alias principal de una cuenta. | Predeterminada |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Vincular un alias a una definición de activo o a un contrato. | Predeterminada |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Cambiar los miembros o el quórum de una cuenta multifirma. | Predeterminada |
| `ReplaceAccountController` | Sustituir la clave o la política multifirma que controla una cuenta. | Predeterminada |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Elegir los guardianes que pueden recuperar una cuenta. | Predeterminada |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Llevar a cabo una recuperación de cuenta. | Predeterminada |
| `SetAccountSigningKeyV1` | Instalar o revocar una clave de firma fuera de la cadena. | Activación |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Gestionar identificadores privados, como una dirección de correo electrónico, que apuntan a una cuenta. | Predeterminada |

Consulta [Cuentas](/es/blockchain/accounts.md) y [Dominios](/es/blockchain/domains.md).

## Activos {#assets}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Registrar una definición de activo que pertenece directamente a un espacio de datos. | Predeterminada |
| `SetAssetTransferAvailability` | Habilitar o deshabilitar las transferencias entrantes y salientes de una cuenta. | Predeterminada |
| `SetAssetTransferBlacklist` | Bloquear o permitir las transferencias salientes de una cuenta. | Predeterminada |
| `SetAssetTransferControl` | Fijar límites de salida diarios, semanales y mensuales. | Predeterminada |
| `SetAssetHoldingLimit` | Fijar el saldo máximo que puede tener una cuenta. | Predeterminada |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Emitir un activo con un límite diario por persona. | Predeterminada |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Aplicar una misma política a todas las cuentas de una persona. | Predeterminada |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Exigir que todos los titulares de un activo estén clasificados. | Predeterminada |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Vincular billeteras a instituciones financieras y mover fondos a la institución vinculada. | Predeterminada |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Hacer que la transacción falle si el registro de la institución no coincide. | Predeterminada |
| `InitializeAssetEscrowReadScopeV1` | Preparar un activo para que su propietario pueda listar todos sus depósitos en garantía. | Predeterminada |

Consulta [Activos](/es/blockchain/assets.md) e [Instrumentos financieros](/es/blockchain/financial-instruments.md).

## Depósito en garantía {#escrow}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| [Depósito en garantía nativo de activos](/es/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Predeterminada |
| [Bloqueos genéricos de activos](/es/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Predeterminada |
| [Depósito en garantía condicional](/es/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Predeterminada |
| [Bloqueos controlados por contratos](/es/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Predeterminada, desde un contrato |

## Instrumentos financieros {#financial-instruments}

En [Instrumentos financieros](/es/blockchain/financial-instruments.md) se explica cada familia.

| Instrucción | Variantes | Disponibilidad |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Predeterminada |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Predeterminada |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Predeterminada |
| [`RwaInstructionBox`](/es/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Ejecutor |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Ejecutor |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Ejecutor |

## Contratos inteligentes {#smart-contracts}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Guardar el bytecode del contrato y después su manifiesto. | Predeterminada |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Subir un bytecode grande por fragmentos. | Predeterminada |
| `RemoveSmartContractBytes` | Eliminar bytecode sin usar. | Predeterminada |
| `CommitContractDeployment` | Desplegar código guardado en una dirección de contrato nueva o existente. | Predeterminada |
| `ActivateContractInstance`, `DeactivateContractInstance` | Vincular código a una dirección de contrato o suspenderla. | Predeterminada |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Traspasar un contrato a otro propietario. | Predeterminada |
| `SetContractParliamentDelegation` | Permitir que el Parlamento actualice o suspenda un contrato, o dejar de permitirlo. | Predeterminada |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Registrar un disparador o una propuesta multifirma que usa el código activo en el momento de su ejecución. | Activación |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | Registrar código y disparadores para el servicio C10 del entorno de ejecución. | Activación |

Consulta [Contratos inteligentes](/es/blockchain/smart-contracts.md).

## Liquidación privada e intercambios {#private-settlement-and-swaps}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| [Liquidación privada atómica](/es/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Predeterminada, pero la función del nodo está desactivada |
| Pools de liquidación con relleno | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Activación |
| Intercambios privados | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Activación |

## Privacidad y pruebas de conocimiento cero {#privacy-and-zero-knowledge-proofs}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Verificar una prueba y conservar su registro, o eliminar registros antiguos. | Predeterminada |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Gestionar claves de verificación. | Génesis |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Elegir cómo se puede tener un activo de forma confidencial. | Génesis |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Realizar una elección de conocimiento cero. | Ejecutor |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Gestionar parámetros confidenciales. | Ejecutor |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Enviar una prueba a un protocolo de privacidad. | Predeterminada |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Publicar raíces y programar cambios de políticas o de límites. | Predeterminada |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Crear el estado inicial de un protocolo de privacidad. | Predeterminada |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | Gestionar políticas de zkACE. | Predeterminada |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Gestionar políticas de emisores de Bootle–Lantern. | Predeterminada |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Gestionar emisores de Vega. | Predeterminada |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | Gestionar anclas de confianza de zk-X.509. | Predeterminada |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | Gestionar políticas de certificados de zk-X.509. | Predeterminada |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Gestionar listas de revocación de zk-X.509. | Predeterminada |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Operar el pool Ironwood. | Activación |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | Gestionar programas de [RAM-LFE](/es/blockchain/ram-lfe.md). | Predeterminada |

Consulta [Transacciones anónimas](/es/blockchain/anonymous-transactions.md).

## Nodos, staking y comisiones {#peers-staking-and-fees}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Registrar un nodo del comité con una prueba de posesión. | Predeterminada |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Gestionar claves de consenso. | Predeterminada |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Entrar en un carril público como validador, operar en él y abandonarlo. | Predeterminada |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Depositar en stake, retirar el stake y cobrar recompensas. | Predeterminada |
| `SlashPublicLaneValidator` | Penalizar a un validador. | Génesis |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Gestionar un programa que paga comisiones por otras cuentas. | Predeterminada |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Gestionar los beneficiarios y los fondos de un programa de patrocinio. | Predeterminada |

Consulta [Staking](/es/blockchain/staking.md) y [Patrocinador de comisiones de un espacio de datos privado](/es/get-started/private-dataspace-fee-sponsor.md).

## Espacios de datos {#dataspaces}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Registrar un espacio de datos privado y anclar su estado. | Predeterminada |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Gestionar manifiestos de capacidades. | Predeterminada |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Mover activos entre espacios de datos en una sola transacción atómica (AMX). | Predeterminada |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Gestionar avales de dominio. | Ejecutor |

Consulta [Servicios de SORA Nexus](/es/blockchain/sora-nexus-services.md).

## Gobernanza y entorno de ejecución {#governance-and-runtime}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Proponer el despliegue de un contrato protegido, un cambio en su ciclo de vida o una suspensión de emergencia. | Predeterminada |
| `ProposeGlobalDataTriggerPermissionGovernance` | Proponer la concesión o la revocación de un permiso global de disparadores de datos. | Predeterminada |
| `ProposeRuntimeUpgradeProposal` | Proponer un conjunto de cambios del entorno de ejecución. | Predeterminada |
| `ProposeEndorsedRuntimeUpgradeProposal` | Proponer un conjunto de cambios del entorno de ejecución con avales de validadores. | Activación |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | Proponer cambios de SCCP, de proveedores de SoraFS o de comisiones de validación. | Predeterminada |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Iniciar un procedimiento del Parlamento y hacerlo avanzar. | Predeterminada |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Votar en un referéndum. | Predeterminada |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Penalizar o devolver una fianza de gobernanza. | Predeterminada |
| `RegisterCitizen`, `UnregisterCitizen` | Entrar en el registro de ciudadanos o abandonarlo. | Predeterminada |
| `SubmitAgendaProposal` | Enviar una propuesta al Consejo de Agenda. | Predeterminada |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Realizar votaciones del Parlamento con papeletas anónimas. | Activación |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Atestar la compatibilidad con un cambio del entorno de ejecución o restringir uno defectuoso. | Predeterminada |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Proteger los pasos que completan una obligación abierta cuando cambia el entorno de ejecución. | Activación |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Mantener el historial del entorno de ejecución de una red. | Activación |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Administrar el entorno de ejecución de una red secundaria. | Activación |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Programar una activación concreta del entorno de ejecución. | Activación |

Consulta [Gobernanza](/es/blockchain/governance.md).

## Puentes {#bridges}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Enviar una prueba de puente y registrar su recibo. | Predeterminada |
| `InitializeSccpV1` | Configurar SORA Cross-Chain Protocol (SCCP). Las demás instrucciones de SCCP lo necesitan. | Génesis |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | Enviar y liquidar mensajes de SCCP. | Predeterminada |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | Actualizar un cliente ligero de SCCP o denunciar cabeceras contradictorias. | Predeterminada |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Denunciar mensajes de SCCP falsificados. | Predeterminada |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | Pausar rápidamente una ruta de SCCP. | Predeterminada |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Financiar la conciliación de una ruta o probar una rotación de claves. | Activación |

## Soracloud {#soracloud}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Desplegar y actualizar servicios. | Predeterminada |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Gestionar la configuración, los secretos y el estado de los servicios. | Predeterminada |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Registrar la ejecución y el uso de los servicios. | Predeterminada |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Gestionar hosts y réplicas de Inrou. | Predeterminada |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Ejecutar agentes. | Predeterminada |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Gestionar los gastos y los mensajes de los agentes. | Predeterminada |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Hacer seguimiento de los trabajos de entrenamiento. | Predeterminada |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Gestionar modelos y pesos. | Predeterminada |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Compartir el arrendamiento de un modelo alojado. | Predeterminada |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Calcular sobre datos cifrados. | Predeterminada |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Buzón ordenado. | Cerrada |

## SoraFS {#sorafs}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Gestionar el contenido fijado. | Predeterminada |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Configurar un proveedor de almacenamiento. | Predeterminada |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | Proponer cambios en las autoridades de SoraFS. | Activación |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Declarar y disputar la capacidad de almacenamiento. | Predeterminada |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Gestionar órdenes de replicación. | Predeterminada |
| `SetPricingSchedule`, `UpsertProviderCredit` | Fijar los precios y el crédito de los proveedores. | Predeterminada |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Negociar almacenamiento en el libro de órdenes. | Predeterminada |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Gestionar las reservas y el alquiler de los proveedores. | Predeterminada |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Reparar datos almacenados. | Predeterminada |
| `ApplySorafsRepairV1` | Seleccionar las definiciones de reparación e iniciar la reparación de SoraFS, una vez por red. | Activación |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Registrar los resultados de las pruebas de almacenamiento. | Predeterminada |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | Gestionar credenciales PoP. | Predeterminada |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Registrar la reputación de los proveedores. | Predeterminada |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Tramitar casos de moderación. | Predeterminada |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Gestionar las autoridades de los tokens de flujo y de las versiones. | Predeterminada |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Propiedad de los proveedores y autoridades de los manifiestos de versión y de la topología. | Cerrada |

## Contenido, SoraDNS y paquetes de Musubi {#content-soradns-and-musubi-packages}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Publicar o retirar un paquete de contenido. | Génesis, o más tarde, cuando la gobernanza active la publicación de contenido |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | Gestionar el directorio de resolutores de SoraDNS. | Génesis |
| `SubmitDirectoryDraft` | Enviar un borrador del directorio de SoraDNS. | Ejecutor |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | Publicar un paquete de [Musubi](/es/guide/tutorials/musubi.md). | Predeterminada |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Mantener los paquetes y el registro. | Ejecutor |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Gestionar los mantenedores de paquetes. | Ejecutor |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Gestionar los alias globales de paquetes. | Ejecutor |

## Llamadas, VPN, juegos, oráculos y dinero sin conexión {#calls-vpn-games-oracles-and-offline-money}

| Instrucciones | Propósito | Disponibilidad |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | Gestionar llamadas de [Kaigi](/es/guide/tutorials/kaigi.md). | Predeterminada |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Gestionar los nodos de retransmisión de Kaigi. | Predeterminada |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Usar claves multimedia por miembro y llamadas de pago. | Activación |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | Pagar un arrendamiento de [VPN](/es/guide/security/vpn.md). | Predeterminada |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Verificar pruebas de ejecución de programas. | Predeterminada |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Realizar una sesión de juego y liquidar sus apuestas. | Predeterminada |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Crear puntos de control de una sesión de reproducción de Stock y liquidarla. | Activación |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Dividir un juego entre varios libros mayores y mover unidades de uno a otro. | Activación |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Operar fuentes de datos de oráculos. | Ejecutor |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Vincular cuentas de redes sociales y enviarles recompensas. | Ejecutor |
| `KagemushaWalletLedgerV1` | Cargar y canjear dinero sin conexión de KAGEMUSHA. | Predeterminada |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Canjear dinero de KAGEMUSHA con pruebas Spartan. | Activación |

Para ver el esquema autoritativo del nodo y un comando que lo captura, consulta [Esquema del modelo de datos](./data-model-schema.md).

::: details Diagrama: familias de instrucciones principales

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
