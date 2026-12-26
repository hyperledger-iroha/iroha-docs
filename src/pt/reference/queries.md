---
translation_locale: pt
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Consultas {#queries}

Iroha consultas leem o estado do livro-razão da blockchain sem modificá-lo. O modelo de dados atual expõe dois formatos amplos de consulta:

- consultas singulares, que retornam um objeto ou um valor
- **consultas iteráveis**, que retornam lotes de itens inteiros

Use os construtores digitados SDK ou o CLI em vez de construir manualmente contêineres de dados de consulta. Os nomes abaixo são os tipos de consulta atualmente expostos por `iroha_data_model::query`.

Para listagens de aplicações, use as [consultas de coleção do Torii](/pt/cookbook/query-ledger-state.md), que oferecem filtragem, ordenação, campos selecionados, agregações e paginação por cursor. O `POST /v1/query` assinado admite consultas singulares e dez inícios iteráveis. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` e `FindAssetEscrowsByAssetDefinitionV1` exigem o modo de cursor efêmero, que retorna o primeiro lote sem continuação. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` e `FindAssetFiLinkV1` também admitem cursores armazenados. As dez exigem o predicado que corresponde a tudo, contagem limitada, deslocamento zero e nenhuma ordenação por metadados. O Torii recusa qualquer outra forma iterável com HTTP 400 `query_validation_failed` e uma mensagem que começa com `signed_query_shape_not_admitted`, nomeia a consulta e lista os endpoints de coleção. O catálogo abaixo também abrange consultas usadas pela execução na cadeia; a presença de uma consulta aqui não significa que o `/v1/query` assinado a admita.

## tempo de execução de software e configuração {#runtime-and-configuration}

|Consulta|Propósito|
| --- | --- |
| `FindAbiVersion` |Retorne a versão do executor ABI.|
| `FindExecutorDataModel` |Retorne a descrição do modelo de dados do executor.|
| `FindParameters` |Retorna os parâmetros de configuração do executor na cadeia.|

## Contas e Permissões {#accounts-and-permissions}

|Consulta|Propósito|
| --- | --- |
| `FindAccountById` |Encontre uma conta pelo ID de conta canônico.|
| `FindAccountByAlias` |Resolva um apelido de conta para uma conta.|
| `FindAccounts` |Listar contas registradas.|
| `FindAccountIds` |Liste os IDs de conta registrados.|
| `FindAccountsWithAsset` |Listar contas que possuem uma determinada definição de ativo.|
| `FindAliasesByAccountId` |Listar apelidos vinculados a uma conta.|
| `FindAccountRecoveryPolicyByAlias` |Encontre a política de recuperação para um alias.|
| `FindAccountRecoveryRequestByAlias` |Encontre a solicitação de recuperação para um alias.|
| `FindRoles` |Listar funções.|
| `FindRoleIds` |Listar IDs de função.|
| `FindRolesByAccountId` |Listar funções concedidas a uma conta.|
| `FindPermissionsByAccountId` |Listar permissões concedidas a uma conta.|

## Domínios e pares de rede {#domains-and-peers}

|Consulta|Propósito|
| --- | --- |
| `FindDomainById` |Encontre um domínio por `DomainId`.|
| `FindDomains` |Listar domínios registrados.|
| `FindDomainsByAccountId` |Liste os domínios possuídos por uma conta.|
| `FindDomainEndorsements` |Listar registros de endosso de domínio.|
| `FindDomainEndorsementPolicy` |Retorne a política de endosso do domínio.|
| `FindDomainCommittee` |Retorne o comitê de domínio.|
| `FindPeers` |Liste os pares de rede confiáveis conhecidos pelo livro-razão da blockchain.|

## Ativos, NFTs, e RWAs {#assets-nfts-and-rwas}

|Consulta|Propósito|
| --- | --- |
| `FindAssets` |Listar saldos de ativos.|
| `FindAssetDefinitions` |Listar definições de ativos.|
| `FindAssetsByAccountId` |Listar os ativos mantidos por uma conta.|
| `FindAssetById` |Encontre um saldo de ativo por `AssetId`.|
| `FindAssetDefinitionById` |Encontre uma definição de ativo pelo ID.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Listar as políticas de UID de uma definição de ativo, com filtro opcional por UID. Apenas o proprietário da definição pode consultá-las. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Mostrar ao proprietário da definição do ativo se a inscrição obrigatória por UID está ativa para todos os detentores. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Consultar a elegibilidade de uma instituição financeira, seu atestado relativo a uma referência opaca e o vínculo atual da carteira. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Buscar um comprovante imutável de transferência pela definição e pela instância do ativo, pela carteira de origem, pelo hash da chamada de execução e pelo índice no registro da chamada. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Consultar o contexto atual da instituição financeira para uma aprovação de vínculo ou transferência específica, informando a instância esperada do ativo e o UID esperado. |
| `FindNfts` | Lista NFTs. |
| `FindNftsByAccountId` |Lista NFTs pertencente a uma conta.|
| `FindRwas` |Listar lotes de ativos do mundo real registrados.|

## Depósito em garantia e registros de prova {#escrow-and-proof-records}

As consultas de escrow inspecionam os registros criados pelas [ISIs de custódia de ativo nativo](/pt/blockchain/escrow.md), incluindo escrows do mercado, bloqueios genéricos de ativos e escrows condicionais.

|Consulta|Propósito|
| --- | --- |
| `FindAssetEscrows` |Listar registros de caução de ativos.|
| `FindAssetEscrowById` |Encontre um depósito em garantia de ativo por ID.|
| `FindAssetEscrowsBySeller` |Listar cauções de ativos por vendedor.|
| `FindAssetEscrowsByBuyer` |Listar cauções de ativos por comprador.|
| `FindAssetEscrowsByStatus` |Listar cauções de ativos por status.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Consultar o escopo de caução inicializado e todos os seus registros para uma instância do ativo, mesmo quando o número de registros é zero. |
| `FindProofRecordById` |Encontre um registro de prova pelo ID.|
| `FindProofRecords` |Listar registros de prova.|
| `FindProofRecordsByBackend` |Listar registros de prova para um backend de prova.|
| `FindProofRecordsByStatus` |Listar registros de prova por status.|

## SORA Nexus, Disponibilidade de Dados e Pacotes {#nexus-data-availability-and-packages}

|Consulta|Propósito|
| --- | --- |
| `FindRepoAgreements` |Listar acordos de recompra e de recompra reversa armazenados na cadeia.|
| `FindTwitterBindingByHash` |Resolva uma vinculação do Twitter por hash criptográfico.|
| `FindDaPinIntentByTicket` |Encontrar uma intenção de pino de disponibilidade de dados por ticket.|
| `FindDaPinIntentByManifest` |Encontre uma intenção de pin por referência de manifesto técnico.|
| `FindDaPinIntentByAlias` |Encontrar uma intenção de pin pelo alias.|
| `FindDaPinIntentByLaneEpochSequence` |Encontre uma intenção de pin por pista de execução, época e sequência.|
| `FindSorafsProviderOwner` |Resolva o proprietário de um provedor SoraFS.|
| `FindDataspaceNameOwnerById` |Resolve o proprietário SNS ativo de um alias de espaço de dados.|
| `FindMusubiExactPackageV1` |Leia um registro exato de pacote e suas revisões atuais.|
| `FindMusubiExactReleaseV1` |Leia um instantâneo exato da versão.|
| `FindMusubiProviderBundleAttestationV1` |Leia a declaração de atestado do pacote de arquivamento de um provedor.|
| `FindMusubiResolverIndexV1` |Pagine o índice definitivo do resolvedor.|
| `FindMusubiVersionsV1` |Versões finalizadas da página para um pacote.|
| `FindMusubiMaintainersV1` |Página aceita mantenedores e convites pendentes.|
| `FindMusubiArchiveLocationsV1` |Página finalizada SoraFS localizações para um arquivo.|
| `FindMusubiArchiveRetentionV1` |Página de registros de retenção de arquivos.|
| `FindMusubiAliasV1` |Leia o alvo atual e a revisão de um alias global.|
| `FindMusubiAliasHistoryV1` |Página o histórico de retargeting imutável de um alias global.|
| `FindMusubiOrderedPrefixV1` |Pacotes de página sob um prefixo estrutural ordenado.|

## Gatilhos, Contratos, Transações e Blocos {#triggers-contracts-transactions-and-blocks}

|Consulta|Propósito|
| --- | --- |
| `FindActiveTriggerIds` |Listar IDs de gatilho ativos.|
| `FindTriggers` |Listar gatilhos.|
| `FindTriggerById` |Encontre um gatilho pelo ID.|
| `FindContractManifestByArtifactId` |Encontre um manifesto técnico de contrato inteligente pelo seu ID de artefato do espaço de dados.|
| `FindTransactions` |Listar transações confirmadas.|
| `FindBlocks` |Listar blocos.|
| `FindBlockHeaders` |Listar cabeçalhos de bloco.|

## Filtragem e Paginação {#filtering-and-pagination}

Use os construtores de coleção do SDK ou os comandos `list` do CLI para filtrar, ordenar, selecionar campos e seguir cursores de listagem. Consultas iteráveis assinadas retornam itens inteiros: seu seletor tem um único formato sem dados e nunca projeta. O envelope de autoria JSON rejeita parâmetros desconhecidos, incluindo `ids_projection`, `lane_id` e `dsid`. Um cursor armazenado existe apenas no processo do Torii que atendeu à primeira solicitação, portanto envie cada continuação para essa mesma instância até que não reste nenhum cursor; após uma reinicialização ou uma comutação por falha, inicie a consulta novamente.
