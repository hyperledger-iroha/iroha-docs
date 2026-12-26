---
translation_locale: pt
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Tokens de permissão {#permission-tokens}

Um token de permissão indica uma operação que uma conta pode realizar e, muitas vezes, o objeto exato ao qual ela se aplica. Esta página lista todos os tipos de token do modelo de dados do executor, a carga útil de que cada um precisa e quem pode concedê-lo. Para o guia conceitual sobre papéis e permissões, consulte [Permissões](/pt/blockchain/permissions.md).

O executor aplica as verificações de permissão. As regras desta página descrevem o executor padrão. Uma rede que instala seu próprio executor pode aplicar regras diferentes.

## Formato do token {#token-format}

Um token é um objeto JSON com `name` e `payload`. A carga útil indica o objeto ao qual o token se aplica:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Um token sem campos tem a carga útil `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

Nas tabelas abaixo, um travessão na coluna de carga útil significa `null`. Os nomes e as cargas úteis dos tokens são comparados de forma exata. A rede rejeita uma concessão com um nome desconhecido.

## Tokens padrão {#default-tokens}

### Nós, parâmetros, papéis e executor {#peers-parameters-roles-and-executor}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanManagePeers` | — | Registrar nós ou cancelar seu registro. |
| `CanSetParameters` | — | Definir parâmetros de configuração na cadeia. |
| `CanSetHijiriParameters` | — | Atualizar a política de taxas do Hijiri e os registros de risco das contas. Nenhum cálculo de taxa usa esses registros. |
| `CanManageRoles` | — | Registrar, conceder ou revogar papéis, ou cancelar seu registro. |
| `CanUpgradeExecutor` | — | Atualizar o executor do ambiente de execução. |

### Domínios {#domains}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanRegisterDomain` | — | Registrar um domínio. |
| `CanUnregisterDomain` | `domain` | Cancelar o registro de um domínio. |
| `CanModifyDomainMetadata` | `domain` | Modificar os metadados de um domínio. |

### Contas e aliases {#accounts-and-aliases}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Registrar uma conta em um domínio. |
| `CanUnregisterAccount` | `account` | Cancelar o registro de uma conta. |
| `CanModifyAccountMetadata` | `account` | Modificar os metadados de uma conta. |
| `CanReplaceAccountController` | `account` | Substituir o controlador de uma conta. |
| `CanManageAccountAlias` | `scope` | Registrar, vincular ou atualizar aliases de conta em um escopo. |
| `CanResolveAccountAlias` | `scope` | Resolver aliases de conta em um escopo. |
| `CanDelegateAccountAliasResolution` | `scope` | Conceder ou revogar o acesso à resolução de aliases em um escopo. |

Um `scope` seleciona um alias, um domínio ou os aliases na raiz de um espaço de dados. Os três tipos são independentes: o acesso a um domínio não inclui o acesso ao seu espaço de dados.

### Ativos {#assets}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Cancelar o registro de uma definição de ativo. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Modificar os metadados de uma definição de ativo. |
| `CanManageAssetDefinitionAlias` | `scope` | Registrar, vincular, limpar ou substituir aliases de definições de ativos em um escopo. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Gerenciar a política confidencial e os papéis de verificador de uma definição de ativo. |
| `CanManageKagemushaWallet` | `asset_definition` | Registrar a conta do signatário como reserva do esquema KAGEMUSHA. |
| `CanMintAssetWithDefinition` | `asset_definition` | Cunhar ativos de uma definição específica. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Cunhar uma definição em uma única conta exata. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Queimar ativos de uma definição específica. |
| `CanBurnAsset` | `asset` | Queimar um saldo de ativo específico. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Transferir ativos de uma definição específica. |
| `CanTransferAsset` | `asset` | Transferir um saldo de ativo específico. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Modificar os metadados dos saldos de uma definição específica. |
| `CanModifyAssetMetadata` | `asset` | Modificar os metadados de um saldo de ativo específico. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Habilitar ou desabilitar transferências de entrada e de saída para uma conta e um ativo. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Definir um limite diário de transferência para contas com um alias nesse domínio e espaço de dados. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Definir o maior saldo que uma conta pode manter. |

Consulte [Controles de transferência de ativos](/pt/blockchain/financial-instruments.md#asset-transfer-controls) para saber mais sobre os três últimos tokens.

### NFTs {#nfts}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Registrar um NFT em um domínio. |
| `CanUnregisterNft` | `nft` | Cancelar o registro de um NFT. |
| `CanTransferNft` | `nft` | Transferir um NFT. |
| `CanModifyNftMetadata` | `nft` | Modificar os metadados de um NFT. |

### Escrow e liquidação {#escrow-and-settlement}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Resolver um escrow de ativos em disputa. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Debitar um saldo para uma única liquidação exata. |
| `CanPrepareAmx` | `approval` | Preparar um débito exato para uma transferência entre espaços de dados. |
| `CanManageFxCorridors` | — | Delegar a governança dos corredores FX. |
| `CanSetFxCorridorPolicy` | `policy_id` | Publicar a próxima revisão da política de um corredor FX. |

### Gatilhos {#triggers}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Registrar um gatilho que é executado como outra conta. |
| `CanRegisterGlobalDataTrigger` | `authority` | Registrar um gatilho de dados que observa objetos que não pertencem à sua autoridade. |
| `CanExecuteTrigger` | `trigger` | Executar um gatilho. |
| `CanUnregisterTrigger` | `trigger` | Cancelar o registro de um gatilho. |
| `CanModifyTrigger` | `trigger` | Alterar o número de repetições restantes de um gatilho. |
| `CanModifyTriggerMetadata` | `trigger` | Modificar os metadados de um gatilho. |

### Contratos inteligentes {#smart-contracts}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Remover bytecode de contrato não utilizado e delegar hooks de ciclo de vida. |
| `CanGrantSmartContractCodeManagement` | — | Conceder ou revogar `CanManageSmartContractCode`. |
| `CanUseContractPermission` | `contract`, `permission` | Usar uma permissão declarada por um contrato implantado. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Executar um hook de ciclo de vida de um contrato implantado. |

O registro de código de contrato não precisa de nenhum token. Qualquer conta registrada pode registrar um artefato verificado e pagar por ele.

### Leitura dos dados do livro-razão {#reading-ledger-data}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Ler todo o estado do livro-razão, incluindo listas de contas, saldos, transações e blocos. |
| `CanReadAccountData` | `account` | Ler os dados privados de uma conta. |
| `CanReadRestrictedDataspace` | `dataspace` | Ler dados não públicos de um espaço de dados. |
| `CanReadCertifiedOriginals` | — | Ler os originais certificados completos de nomes de recursos e de autoridades. |
| `CanReadStateRow` | `table`, `key_hex` | Ler uma linha exata do estado global. |
| `CanReadStateScope` | `scope` | Ler as linhas de estado em um escopo governado. |

[Consultas](/pt/reference/queries.md#who-can-run-a-query) lista quais consultas precisam desses tokens.

### Governança {#governance}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Propor uma implantação de contrato. |
| `CanProposeRuntimeChangeSet` | — | Propor que o Parlamento agende ou cancele um conjunto de mudanças do ambiente de execução. |
| `CanProposeSccpRouteGovernance` | — | Enviar propostas de governança do SCCP ao Parlamento. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Enviar um voto em um referendo. |
| `CanEnactGovernance` | — | Colocar em vigor um referendo aprovado. |
| `CanManageParliament` | — | Gerenciar os parâmetros e a composição do Parlamento. |
| `CanSlashGovernanceLock` | `referendum_id` | Aplicar slashing aos bloqueios de caução de governança de um referendo. |
| `CanRestituteGovernanceLock` | `referendum_id` | Restituir, após um recurso, bloqueios de caução de governança que sofreram slashing. |
| `CanManageVerifyingKeys` | — | Registrar e rotacionar chaves de verificação. |
| `CanManageConsensusKeys` | — | Gerenciar chaves de consenso e comitês de endosso. |
| `CanManageConfidentialParams` | — | Publicar parâmetros confidenciais e alterar seu estado no ciclo de vida. |
| `CanPublishContentBundle` | — | Publicar pacotes de conteúdo depois do gênesis. |

### Espaços de dados e patrocinadores de taxas {#dataspaces-and-fee-sponsors}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Publicar manifestos de capacidades para um espaço de dados. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Publicar, substituir, revogar ou expirar o manifesto de uma conta universal. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Gerenciar manifestos de contas com um alias em um domínio. |
| `CanManageFeeSponsorProgram` | `sponsor` | Gerenciar os programas de patrocínio de taxas de um patrocinador. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Inscrever ou remover beneficiários de um programa de patrocínio. |

### Soracloud {#soracloud}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanManageSoracloud` | — | Gerenciar serviços do Soracloud. |
| `CanGovernSoracloudFhe` | — | Governar a política de computação criptografada do Soracloud. |

### SoraFS {#sorafs}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Vincular ou atualizar um alias de manifesto. |
| `CanDeclareSorafsCapacity` | — | Declarar a capacidade de armazenamento de um provedor. |
| `CanSubmitSorafsTelemetry` | — | Enviar a telemetria de capacidade de um provedor. |
| `CanFileSorafsCapacityDispute` | — | Abrir uma disputa de capacidade. |
| `CanResolveSorafsCapacityDispute` | — | Registrar o resultado definitivo de uma disputa de capacidade. |
| `CanIssueSorafsReplicationOrder` | — | Emitir ordens de replicação. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Concluir o trabalho de replicação de um provedor. |
| `CanSetSorafsPricing` | — | Definir tabelas de preços. |
| `CanSetSorafsReservePolicy` | — | Governar o livro-razão de reservas e aluguéis. |
| `CanUpsertSorafsProviderCredit` | — | Criar ou atualizar registros de crédito de provedores. |
| `CanOperateSorafsRepair` | `provider_id` | Operar tíquetes de reparo de um provedor. |
| `CanManageSorafsModeration` | — | Configurar, abrir, resolver e finalizar votações de moderação. |
| `CanManageSorafsPopRegistry` | — | Ativar ou rotacionar a política de emissores de PoP. |
| `CanOperateSorafsPopIssuer` | — | Publicar o estado das credenciais PoP e de suas revogações. |
| `CanManageSorafsProofOutcomePolicy` | — | Ativar ou rotacionar as chaves de validação das provas de armazenamento. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Registrar resultados de provas de um provedor. |
| `CanManageSorafsReputationJournalPolicy` | — | Ativar ou rotacionar a política do registrador de reputação. |
| `CanRecordSorafsReputationJournal` | — | Enviar entradas de reputação. |
| `CanManageSorafsStreamTokenGateway` | — | Governar as políticas e os operadores dos gateways de tokens de stream. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Operar um gateway de tokens de stream. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Verificar um gateway de tokens de stream como observador. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Configurar, inscrever ou revogar a custódia de tokens de stream. |
| `CanOperateSorafsStreamToken` | `provider_id` | Reservar, concluir ou expirar operações de tokens de stream. |
| `CanCheckSorafsStreamToken` | `provider_id` | Verificar operações de tokens de stream como observador. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Configurar, inscrever ou revogar a custódia da promoção final. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Reservar, concluir ou expirar operações de promoção final. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Verificar a assinatura da promoção final como observador. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Configurar, inscrever ou revogar a custódia da conta de transação. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Verificar a custódia da conta de transação como observador. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Configurar, inscrever ou revogar a custódia do signatário de topologia. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Reservar, concluir ou expirar a aprovação de topologia. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Verificar a aprovação de topologia como observador. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Configurar, inscrever ou revogar a custódia do manifesto de versão. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Reservar, concluir ou expirar operações do manifesto de versão. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Verificar a autoridade do manifesto de versão como observador. |

### SoraNet e oráculos {#soranet-and-oracles}

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | Escolher quem pode emitir cotações de VPN. |
| `CanIssueSoranetVpnQuote` | — | Emitir cotações assinadas de arrendamento de VPN. |
| `CanIngestSoranetPrivacy` | — | Enviar eventos ou parcelas de privacidade da SoraNet. |
| `CanRegisterOracleFeed` | — | Registrar feeds de oráculos. |
| `CanProposeOracleChange` | — | Propor mudanças em feeds de oráculos. |
| `CanVoteOracleChangeStage` | `stage` | Votar em uma etapa de uma mudança de oráculo. |
| `CanRollbackOracleChange` | — | Reverter uma mudança de oráculo. |
| `CanResolveOracleDispute` | — | Resolver disputas de oráculos. |
| `CanManageTwitterBindings` | — | Registrar ou revogar vínculos com o Twitter. |

### NEVO DPN {#nevo-dpn}

Estes tokens dão às contas seus papéis nos contratos DPN da NEVO.

| Token de permissão | Carga útil | Operação |
| --- | --- | --- |
| `DpnAdmin` | — | Administrar os contratos e gerenciar os outros tokens DPN. |
| `DpnUser` | — | Participar como usuário de aplicação. |
| `DpnInori` | — | Conduzir o fluxo de trabalho Inori. |
| `DpnSettlement` | — | Assinar liquidações. |
| `DpnEprGuard` | — | Atuar como guarda da origem EPR. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Conceder `DpnUser` a contas com um alias em um domínio. |

## Quem pode conceder um token {#who-can-grant-a-token}

Depois do gênesis, dois tipos de conta podem conceder ou revogar um token:

- **O proprietário do objeto que o token indica.** Por exemplo, o proprietário de uma definição de ativo pode conceder `CanMintAssetWithDefinition`, o titular de um ativo pode conceder `CanTransferAsset` e o proprietário de um domínio pode conceder `CanRegisterNft`.
- **Uma conta que já tem exatamente o mesmo token.** Ela pode repassar o token.

Quem tem os tokens abaixo não pode repassá-los. Somente a conta indicada pode concedê-los ou revogá-los:

| Token de permissão | Quem o concede |
| --- | --- |
| `CanReadAccountData` | A conta que o token indica. |
| `CanReadCertifiedOriginals` | Quem tem `CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | O proprietário do escopo de aliases ou quem tem `CanDelegateAccountAliasResolution` para ele. |
| `CanManageAssetDefinitionAlias` para um alias exato | O proprietário do escopo de aliases. |
| `CanExecuteSettlement`, `CanPrepareAmx` | O proprietário do saldo debitado. |
| `CanSetFxCorridorPolicy` | Quem tem `CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | A conta do patrocinador. |
| `CanManageSmartContractCode` | Quem tem `CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | Quem tem `CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` e os tokens `Dpn` | Uma conta que tenha `DpnAdmin` diretamente. |

Alguns tokens poderosos só podem ser concedidos ou revogados no bloco gênesis. Planeje quem os terá antes de lançar uma rede:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Tokens que precisam de ativação {#tokens-that-need-activation}

O executor padrão não aceita estes tokens até que a governança ative o recurso que os usa:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` é concedido pelo Parlamento a uma única conta exata. Um papel não pode contê-lo.

## Propriedade {#ownership}

Os tokens de permissão que dependem do proprietário devem referenciar os IDs canônicos de objetos usados pelo modelo de dados atual. Por exemplo, as permissões de conta se referem a IDs de conta canônicos sem domínio, as permissões de domínio se referem a IDs de domínio `domain.dataspace` e as permissões de ativo se referem a IDs canônicos de definição de ativo ou de ativo.

Quando uma transação falhar com um erro de autorização, verifique os dois lados:

- a conta que assina a transação é a conta canônica esperada
- o token de permissão ou o papel foi concedido para o ID de objeto exato usado na instrução
