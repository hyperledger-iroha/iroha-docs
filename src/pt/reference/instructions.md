---
translation_locale: pt
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Instruções Especiais do Iroha {#iroha-special-instructions}

Uma Instrução Especial do Iroha (ISI) é um comando tipado que muda o estado do livro-razão. Esta página lista todas as instruções incorporadas ao modelo de dados, para que você encontre o nome exato a usar com um SDK. Para exemplos e orientações, consulte [Instruções](/pt/blockchain/instructions.md).

## Disponibilidade {#availability}

Uma instrução pode estar no modelo de dados sem ser utilizável em todas as redes. As tabelas abaixo usam estes valores, válidos com o executor padrão:

| Disponibilidade | Significado |
| --- | --- |
| Padrão | Qualquer rede aceita a instrução, sujeita a [permissões](/pt/reference/permissions.md). |
| Gênesis | A rede aceita a instrução somente no bloco gênesis. |
| Ativação | A rede rejeita a instrução até que um conjunto de mudanças governado ative seu recurso. |
| Executor | O executor padrão rejeita a instrução. A rede deve instalar um executor que a admita. |
| Fechada | O modelo de dados consegue decodificar a instrução, mas nenhuma rede pode executá-la. |

## Instruções principais {#core-instructions}

Tipos agrupadores como `RegisterBox` reúnem uma mesma operação para vários tipos de objeto. Todos eles estão disponíveis por padrão.

| Instrução | Variantes |
| --- | --- |
| [`RegisterBox`](/pt/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/pt/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/pt/blockchain/instructions.md#mint-burn) | Quantidade de `Asset`, `TriggerRepetitions` |
| [`BurnBox`](/pt/blockchain/instructions.md#mint-burn) | Quantidade de `Asset`, `TriggerRepetitions` |
| [`TransferBox`](/pt/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, quantidade de `Asset`, `Nft` |
| [`TransferAssetBatch`](/pt/blockchain/instructions.md#transfer) | várias transferências de ativos em uma instrução |
| [`SetKeyValueBox`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) | metadados de `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| [`RemoveKeyValueBox`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) | metadados de `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | metadados de um saldo de ativo |
| [`GrantBox`](/pt/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/pt/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/pt/blockchain/instructions.md#setparameter) | atualização de parâmetro da cadeia |
| [`ExecuteTrigger`](/pt/blockchain/instructions.md#executetrigger) | execução de gatilho |
| [`Upgrade`](/pt/blockchain/instructions.md#other-instructions) | atualização do executor |
| [`Log`](/pt/blockchain/instructions.md#other-instructions) | entrada de log do executor |
| [`CustomInstruction`](/pt/blockchain/instructions.md#other-instructions) | Carga útil JSON definida pelo executor. O executor padrão aceita apenas as cargas úteis multisig. |
| `Keepalive` | solicita um bloco que aplique trabalho de governança ou de ponte já devido |

A carga útil genérica `Register<Domain>` é reservada ao bloco gênesis. Depois do gênesis, crie domínios com `EnsureAlias`.

`InvalidInstruction` também aparece no registro. É um marcador que representa uma instrução que o nó não conseguiu decodificar. Nunca o envie.

## Contas e aliases {#accounts-and-aliases}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `EnsureAlias` | Cria ou repara um domínio, um alias de espaço de dados ou um alias de conta. | Padrão |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Renovam o arrendamento de um alias manual ou automaticamente. | Padrão |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Apontam um alias para outra conta ou escolhem o alias principal de uma conta. | Padrão |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Vinculam um alias a uma definição de ativo ou a um contrato. | Padrão |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Alteram os membros ou o quórum de uma conta multisig. | Padrão |
| `ReplaceAccountController` | Substitui a chave ou a política multisig que controla uma conta. | Padrão |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Escolhem os guardiões que podem recuperar uma conta. | Padrão |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Conduzem uma recuperação de conta. | Padrão |
| `SetAccountSigningKeyV1` | Instala ou revoga uma chave de assinatura fora da cadeia. | Ativação |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Gerenciam identificadores privados, como um endereço de e-mail, que apontam para uma conta. | Padrão |

Consulte [Contas](/pt/blockchain/accounts.md) e [Domínios](/pt/blockchain/domains.md).

## Ativos {#assets}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Registra uma definição de ativo que pertence diretamente a um espaço de dados. | Padrão |
| `SetAssetTransferAvailability` | Habilita ou desabilita transferências de entrada e de saída para uma conta. | Padrão |
| `SetAssetTransferBlacklist` | Bloqueia ou permite transferências de saída de uma conta. | Padrão |
| `SetAssetTransferControl` | Define limites de saída diários, semanais e mensais. | Padrão |
| `SetAssetHoldingLimit` | Define o maior saldo que uma conta pode manter. | Padrão |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Emitem um ativo com um limite diário por pessoa. | Padrão |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Aplicam uma única política a todas as contas da mesma pessoa. | Padrão |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Exigem que todo titular de um ativo seja classificado. | Padrão |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Vinculam carteiras a instituições financeiras e movimentam fundos para a instituição vinculada. | Padrão |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Fazem a transação falhar, a menos que o registro da instituição corresponda. | Padrão |
| `InitializeAssetEscrowReadScopeV1` | Prepara um ativo para que seu proprietário possa listar todos os seus escrows. | Padrão |

Consulte [Ativos](/pt/blockchain/assets.md) e [Instrumentos financeiros](/pt/blockchain/financial-instruments.md).

## Escrow {#escrow}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| [Escrow nativo de ativos](/pt/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Padrão |
| [Bloqueios genéricos de ativos](/pt/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Padrão |
| [Escrow condicional](/pt/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Padrão |
| [Bloqueios controlados por contrato](/pt/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Padrão, a partir de um contrato |

## Instrumentos financeiros {#financial-instruments}

[Instrumentos financeiros](/pt/blockchain/financial-instruments.md) explica cada família.

| Instrução | Variantes | Disponibilidade |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Padrão |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Padrão |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Padrão |
| [`RwaInstructionBox`](/pt/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Executor |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Executor |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Executor |

## Contratos inteligentes {#smart-contracts}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Armazenam o bytecode de um contrato e, em seguida, seu manifesto. | Padrão |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Enviam bytecode grande em chunks. | Padrão |
| `RemoveSmartContractBytes` | Remove bytecode não utilizado. | Padrão |
| `CommitContractDeployment` | Implanta código armazenado em um endereço de contrato novo ou existente. | Padrão |
| `ActivateContractInstance`, `DeactivateContractInstance` | Vinculam código a um endereço de contrato ou o suspendem. | Padrão |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Transferem um contrato para outro proprietário. | Padrão |
| `SetContractParliamentDelegation` | Permite que o Parlamento atualize ou suspenda um contrato, ou deixa de permitir. | Padrão |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Registram um gatilho ou uma proposta multisig que usa o código ativo no momento da execução. | Ativação |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | Registram código e gatilhos para o serviço C10 do ambiente de execução. | Ativação |

Consulte [Contratos inteligentes](/pt/blockchain/smart-contracts.md).

## Liquidação privada e trocas {#private-settlement-and-swaps}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| [Liquidação privada atômica](/pt/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Padrão, mas o recurso do nó está desativado |
| Pools de liquidação com preenchimento | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Ativação |
| Trocas privadas | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Ativação |

## Privacidade e provas de conhecimento zero {#privacy-and-zero-knowledge-proofs}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Verificam uma prova e mantêm seu registro, ou removem registros antigos. | Padrão |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Gerenciam chaves de verificação. | Gênesis |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Escolhem como um ativo pode ser mantido de forma confidencial. | Gênesis |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Conduzem uma eleição de conhecimento zero. | Executor |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Gerenciam parâmetros confidenciais. | Executor |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Enviam uma prova a um protocolo de privacidade. | Padrão |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Publicam raízes e agendam mudanças de política ou de limites. | Padrão |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Criam o estado inicial de um protocolo de privacidade. | Padrão |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | Gerenciam políticas zkACE. | Padrão |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Gerenciam políticas de emissores Bootle–Lantern. | Padrão |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Gerenciam emissores Vega. | Padrão |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | Gerenciam âncoras de confiança zk-X.509. | Padrão |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | Gerenciam políticas de certificados zk-X.509. | Padrão |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Gerenciam listas de revogação zk-X.509. | Padrão |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Operam o pool Ironwood. | Ativação |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | Gerenciam programas [RAM-LFE](/pt/blockchain/ram-lfe.md). | Padrão |

Consulte [Transações anônimas](/pt/blockchain/anonymous-transactions.md).

## Nós, staking e taxas {#peers-staking-and-fees}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Registra um nó do comitê com uma prova de posse. | Padrão |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Gerenciam chaves de consenso. | Padrão |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Permitem entrar em uma pista pública, operar nela e sair dela como validador. | Padrão |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Colocam tokens em stake, retiram-nos do stake e coletam recompensas. | Padrão |
| `SlashPublicLaneValidator` | Aplica slashing a um validador. | Gênesis |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Gerenciam um programa que paga taxas por outras contas. | Padrão |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Gerenciam os beneficiários e os fundos de um programa de patrocínio. | Padrão |

Consulte [Staking](/pt/blockchain/staking.md) e [Patrocinador de taxas de um espaço de dados privado](/pt/get-started/private-dataspace-fee-sponsor.md).

## Espaços de dados {#dataspaces}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Registram um espaço de dados privado e ancoram seu estado. | Padrão |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Gerenciam manifestos de capacidades. | Padrão |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Movem ativos entre espaços de dados em uma única transação atômica (AMX). | Padrão |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Gerenciam endossos de domínio. | Executor |

Consulte [Serviços da SORA Nexus](/pt/blockchain/sora-nexus-services.md).

## Governança e ambiente de execução {#governance-and-runtime}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Propõem uma implantação de contrato protegida, uma mudança de ciclo de vida ou uma suspensão de emergência. | Padrão |
| `ProposeGlobalDataTriggerPermissionGovernance` | Propõe conceder ou revogar uma permissão global de gatilho de dados. | Padrão |
| `ProposeRuntimeUpgradeProposal` | Propõe um conjunto de mudanças do ambiente de execução. | Padrão |
| `ProposeEndorsedRuntimeUpgradeProposal` | Propõe um conjunto de mudanças do ambiente de execução com endossos de validadores. | Ativação |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | Propõem mudanças no SCCP, em provedores do SoraFS ou nas taxas de validação. | Padrão |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Iniciam um procedimento do Parlamento e o fazem avançar. | Padrão |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Votam em um referendo. | Padrão |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Aplicam slashing a uma caução de governança ou a restituem. | Padrão |
| `RegisterCitizen`, `UnregisterCitizen` | Incluem uma conta no registro de cidadãos ou a retiram dele. | Padrão |
| `SubmitAgendaProposal` | Envia uma proposta ao Conselho de Agenda. | Padrão |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Conduzem votações do Parlamento com votos anônimos. | Ativação |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Atestam o suporte a uma mudança do ambiente de execução ou restringem uma mudança defeituosa. | Padrão |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Protegem as etapas que concluem uma obrigação em aberto ao longo de mudanças do ambiente de execução. | Ativação |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Mantêm o histórico do ambiente de execução de uma rede. | Ativação |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Administram o ambiente de execução de uma rede filha. | Ativação |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Agendam uma ativação específica do ambiente de execução. | Ativação |

Consulte [Governança](/pt/blockchain/governance.md).

## Pontes {#bridges}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Enviam uma prova de ponte e registram seu recibo. | Padrão |
| `InitializeSccpV1` | Configura o Protocolo Cross-Chain da SORA (SCCP). As outras instruções do SCCP dependem dele. | Gênesis |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | Enviam e liquidam mensagens do SCCP. | Padrão |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | Atualizam um cliente leve do SCCP ou denunciam cabeçalhos conflitantes. | Padrão |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Denunciam mensagens forjadas do SCCP. | Padrão |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | Pausam rapidamente uma rota do SCCP. | Padrão |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Financiam a reconciliação de uma rota ou provam uma rotação de chaves. | Ativação |

## Soracloud {#soracloud}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Implantam e atualizam serviços. | Padrão |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Gerenciam a configuração, os segredos e o estado dos serviços. | Padrão |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Registram a execução e o uso dos serviços. | Padrão |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Gerenciam hosts e réplicas do Inrou. | Padrão |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Executam agentes. | Padrão |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Gerenciam os gastos e as mensagens dos agentes. | Padrão |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Acompanham trabalhos de treinamento. | Padrão |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Gerenciam modelos e pesos. | Padrão |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Compartilham o arrendamento de um modelo hospedado. | Padrão |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Realizam computação sobre dados criptografados. | Padrão |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Caixa de mensagens ordenada. | Fechada |

## SoraFS {#sorafs}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Gerenciam conteúdo fixado. | Padrão |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Configuram um provedor de armazenamento. | Padrão |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | Propõem mudanças nas autoridades do SoraFS. | Ativação |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Declaram e contestam capacidade de armazenamento. | Padrão |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Gerenciam ordens de replicação. | Padrão |
| `SetPricingSchedule`, `UpsertProviderCredit` | Definem preços e o crédito de provedores. | Padrão |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Negociam armazenamento no livro de ofertas. | Padrão |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Gerenciam as reservas e o aluguel dos provedores. | Padrão |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Reparam dados armazenados. | Padrão |
| `ApplySorafsRepairV1` | Seleciona as definições de reparo e inicia o reparo do SoraFS, uma vez por rede. | Ativação |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Registram resultados de provas de armazenamento. | Padrão |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | Gerenciam credenciais PoP. | Padrão |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Registram a reputação dos provedores. | Padrão |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Conduzem casos de moderação. | Padrão |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Gerenciam as autoridades de tokens de stream e de versões. | Padrão |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Propriedade de provedores e autoridades de manifesto de versão e de topologia. | Fechada |

## Conteúdo, SoraDNS e pacotes do Musubi {#content-soradns-and-musubi-packages}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Publicam ou desativam um pacote de conteúdo. | Gênesis, ou depois que a governança ativar a publicação de conteúdo |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | Gerenciam o diretório de resolvedores do SoraDNS. | Gênesis |
| `SubmitDirectoryDraft` | Envia um rascunho do diretório do SoraDNS. | Executor |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | Publicam um pacote do [Musubi](/pt/guide/tutorials/musubi.md). | Padrão |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Mantêm os pacotes e o registro. | Executor |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Gerenciam os mantenedores de pacotes. | Executor |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Gerenciam aliases globais de pacotes. | Executor |

## Chamadas, VPN, jogos, oráculos e dinheiro offline {#calls-vpn-games-oracles-and-offline-money}

| Instruções | Finalidade | Disponibilidade |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | Conduzem chamadas do [Kaigi](/pt/guide/tutorials/kaigi.md). | Padrão |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Gerenciam nós de retransmissão do Kaigi. | Padrão |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Usam chaves de mídia por membro e chamadas pagas. | Ativação |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | Pagam o arrendamento de uma [VPN](/pt/guide/security/vpn.md). | Padrão |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Verificam provas de execução de programas. | Padrão |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Conduzem uma sessão de jogo e liquidam suas apostas. | Padrão |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Registram um checkpoint e liquidam uma sessão de reexecução Stock. | Ativação |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Dividem um jogo entre livros-razão e movem unidades entre eles. | Ativação |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Operam feeds de oráculos. | Executor |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Vinculam contas de redes sociais e enviam recompensas a elas. | Executor |
| `KagemushaWalletLedgerV1` | Carrega e resgata dinheiro offline do KAGEMUSHA. | Padrão |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Resgatam dinheiro do KAGEMUSHA com provas Spartan. | Ativação |

Para obter o esquema autoritativo do nó e um comando que o captura, consulte [Esquema do modelo de dados](./data-model-schema.md).

::: details Diagrama: famílias principais de instruções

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
