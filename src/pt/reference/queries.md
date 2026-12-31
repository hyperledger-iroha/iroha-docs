---
translation_locale: pt
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Consultas {#queries}

As consultas do Iroha leem o estado do livro-razão sem alterá-lo. O modelo de dados atual expõe duas formas gerais de consulta:

- **consultas singulares**, que retornam um objeto ou um valor
- **consultas iteráveis**, que retornam lotes de itens inteiros

Use os construtores tipados dos SDKs ou a CLI em vez de construir envelopes de consulta manualmente. Os nomes abaixo são os tipos de consulta atuais expostos por `iroha_data_model::query`.

Para listagens de aplicações, use as [consultas de coleção do Torii](/pt/cookbook/query-ledger-state.md), que oferecem filtragem, ordenação, campos selecionados, agregações e paginação por cursor. O `POST /v1/query` assinado admite consultas singulares e dez inícios iteráveis. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` e `FindAssetEscrowsByAssetDefinitionV1` exigem o modo de cursor efêmero, que retorna o primeiro lote sem continuação. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` e `FindAssetFiLinkV1` também admitem cursores armazenados. As dez exigem o predicado que corresponde a tudo, contagem limitada, deslocamento zero e nenhuma ordenação por metadados. O Torii recusa qualquer outra forma iterável com HTTP 400 `query_validation_failed` e uma mensagem que começa com `signed_query_shape_not_admitted`, nomeia a consulta e lista os endpoints de coleção. O catálogo abaixo também abrange consultas usadas pela execução na cadeia; a presença de uma consulta aqui não significa que o `/v1/query` assinado a admita.

## Quem pode executar uma consulta {#who-can-run-a-query}

Uma consulta é assinada por uma conta registrada, e o executor verifica o que essa conta pode ler. A coluna **Acesso** de cada tabela usa estes valores com o executor padrão:

| Acesso | Quem pode executar a consulta |
| --- | --- |
| Qualquer conta | Todas as contas registradas. |
| Conta consultada | A conta a que a consulta se refere, quem tem `CanReadAccountData` para essa conta ou quem tem `CanReadAllLedgerData`. |
| Todo o livro-razão | Quem tem `CanReadAllLedgerData`. |

Outros valores indicam a conta ou o [token de permissão](/pt/reference/permissions.md) necessário. `CanReadAllLedgerData` só pode ser concedido no bloco gênesis, portanto escolha quem o terá antes de lançar uma rede.

## Ambiente de execução e configuração {#runtime-and-configuration}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindAbiVersion` | Retorna a versão da ABI do executor. | Qualquer conta |
| `FindExecutorDataModel` | Retorna a descrição do modelo de dados do executor. | Qualquer conta |
| `FindParameters` | Retorna os parâmetros de configuração do executor na cadeia. | Qualquer conta |

## Contas e permissões {#accounts-and-permissions}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindAccountById` | Busca uma conta pelo ID de conta canônico. | Conta consultada |
| `FindAccountController` | Retorna a chave ou a política multisig que controla uma conta. | Conta consultada |
| `FindAccountByAlias` | Resolve um alias de conta para uma conta. | `CanResolveAccountAlias` |
| `FindAccounts` | Lista as contas registradas. | Todo o livro-razão |
| `FindAccountIds` | Lista os IDs das contas registradas. | Todo o livro-razão |
| `FindAccountsWithAsset` | Lista as contas que detêm uma determinada definição de ativo. | Todo o livro-razão |
| `FindAliasesByAccountId` | Lista os aliases vinculados a uma conta. | Conta consultada e `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Busca a política de recuperação de um alias. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Busca a solicitação de recuperação de um alias. | `CanResolveAccountAlias` |
| `FindRoles` | Lista os papéis. | Todo o livro-razão |
| `FindRoleIds` | Lista os IDs dos papéis. | Todo o livro-razão |
| `FindRolesByAccountId` | Lista os papéis concedidos a uma conta. | Conta consultada |
| `FindPermissionsByAccountId` | Lista as permissões concedidas a uma conta. | Conta consultada |

## Domínios e nós {#domains-and-peers}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindDomainById` | Busca um domínio por `DomainId`. | Qualquer conta |
| `FindDomains` | Lista os domínios registrados. | Qualquer conta |
| `FindDomainsByAccountId` | Lista os domínios que pertencem a uma conta. | Conta consultada |
| `FindDomainEndorsements` | Lista os registros de endosso de domínios. | Todo o livro-razão |
| `FindDomainEndorsementPolicy` | Retorna a política de endosso do domínio. | Qualquer conta |
| `FindDomainCommittee` | Retorna o comitê do domínio. | Qualquer conta |
| `FindPeers` | Lista os nós confiáveis conhecidos pelo livro-razão. | Todo o livro-razão |

## Ativos, NFTs e RWAs {#assets-nfts-and-rwas}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindAssets` | Lista os saldos de ativos. | Todo o livro-razão |
| `FindAssetDefinitions` | Lista as definições de ativos. | Todo o livro-razão |
| `FindAssetsByAccountId` | Lista os ativos detidos por uma conta. | Conta consultada |
| `FindAssetById` | Busca um saldo de ativo por `AssetId`. | Conta consultada (o titular) |
| `FindAssetDefinitionById` | Busca uma definição de ativo por ID. | Qualquer conta |
| `FindAssetDefinitionDirectHome` | Busca o espaço de dados que é proprietário direto de uma definição de ativo. | Qualquer conta |
| `FindNfts` | Lista os NFTs. | Todo o livro-razão |
| `FindNftById` | Busca um NFT por ID. | Todo o livro-razão |
| `FindNftsByAccountId` | Lista os NFTs que pertencem a uma conta. | Conta consultada |
| `FindNftSaleOfferById` | Busca uma oferta de venda de NFT. | Todo o livro-razão |
| `FindRwas` | Lista os lotes de ativos do mundo real registrados. | Todo o livro-razão |

Estas consultas leem registros de identidade e de instituição que o proprietário de um ativo pode associar a uma definição:

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Lista as políticas por pessoa de um ativo ou seleciona uma delas. | Proprietário da definição |
| `FindAssetUidEnrollmentV1` | Mostra se um ativo exige que todos os titulares estejam inscritos. | Proprietário da definição |
| `FindAssetFiContextV1` | Retorna o contexto de instituição financeira de um ativo. | Proprietário da definição |
| `FindAssetFiLinkV1` | Retorna a instituição à qual uma carteira está vinculada para um ativo. | Proprietário da definição ou a carteira |
| `FindAssetFiTransferReceiptV1` | Busca um recibo de transferência entre instituições. | Proprietário da definição ou a carteira |

## Instrumentos financeiros {#financial-instruments}

Consulte [Instrumentos financeiros](/pt/blockchain/financial-instruments.md) para conhecer as instruções que criam esses registros.

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindBonds` | Lista os títulos de dívida. | Todo o livro-razão |
| `FindBondById` | Busca um título de dívida. | Todo o livro-razão |
| `FindRepoAgreements` | Lista os acordos de recompra. | Todo o livro-razão |
| `FindSettlementReceiptById` | Busca o recibo de uma liquidação concluída. | Conta consultada (a conta no ID da liquidação) |
| `FindFxCorridorPolicyRegistry` | Retorna todas as políticas de corredores FX. | Todo o livro-razão |
| `FindFxCorridorPolicyById` | Busca uma política de corredor FX. | Todo o livro-razão |

## Escrow e registros de prova {#escrow-and-proof-records}

As consultas de escrow inspecionam os registros criados pelas [ISIs de escrow nativo de ativos](/pt/blockchain/escrow.md), incluindo escrows de mercado, bloqueios genéricos de ativos e escrows condicionais.

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindAssetEscrows` | Lista os registros de escrow de ativos. | Todo o livro-razão |
| `FindAssetEscrowById` | Busca um escrow de ativos por ID. | Todo o livro-razão |
| `FindAssetEscrowsBySeller` | Lista os escrows de ativos por vendedor. | Conta consultada (o vendedor) |
| `FindAssetEscrowsByBuyer` | Lista os escrows de ativos por comprador. | Conta consultada (o comprador) |
| `FindAssetEscrowsByStatus` | Lista os escrows de ativos por status. | Todo o livro-razão |
| `FindAssetEscrowsByAssetDefinitionV1` | Lista todos os escrows de uma definição de ativo. | Proprietário da definição |
| `FindProofRecordById` | Busca um registro de prova por ID. | Todo o livro-razão |
| `FindProofRecords` | Lista os registros de provas. | Todo o livro-razão |
| `FindProofRecordsByBackend` | Lista os registros de provas de um backend de provas. | Todo o livro-razão |
| `FindProofRecordsByStatus` | Lista os registros de provas por status. | Todo o livro-razão |
| `FindExecutionProofVerificationById` | Busca o recibo de uma prova de execução verificada. | Qualquer conta |

## SORA Nexus, Disponibilidade de Dados e Pacotes {#nexus-data-availability-and-packages}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Lista os programas de patrocínio de taxas. | Todo o livro-razão |
| `FindFeeSponsorProgramIds` | Lista os IDs dos programas de patrocínio de taxas. | Todo o livro-razão |
| `FindFeeSponsorProgramById` | Busca um programa de patrocínio de taxas. | Conta consultada (o patrocinador) |
| `FindFeeSponsorProgramsBySponsor` | Lista os programas de um patrocinador. | Conta consultada (o patrocinador) |
| `FindDataspaceNameOwnerById` | Resolve o proprietário do nome de um espaço de dados. | Qualquer conta |
| `FindDaPinIntentByTicket` | Busca uma intenção de pin de disponibilidade de dados por tíquete. | Todo o livro-razão |
| `FindDaPinIntentByManifest` | Busca uma intenção de pin por referência de manifesto. | Todo o livro-razão |
| `FindDaPinIntentByAlias` | Busca uma intenção de pin por alias. | Todo o livro-razão |
| `FindDaPinIntentByLaneEpochSequence` | Busca uma intenção de pin por pista, época e sequência. | Todo o livro-razão |
| `FindMusubiExactPackageV1` | Lê o registro exato de um pacote e suas revisões atuais. | Qualquer conta |
| `FindMusubiExactReleaseV1` | Lê o snapshot exato de uma versão. | Qualquer conta |
| `FindMusubiProviderBundleAttestationV1` | Lê a atestação do pacote de arquivo emitida por um provedor. | Qualquer conta |
| `FindMusubiResolverIndexV1` | Lista, por páginas, o índice finalizado do resolvedor. | Qualquer conta |
| `FindMusubiVersionsV1` | Lista, por páginas, as versões finalizadas de um pacote. | Qualquer conta |
| `FindMusubiMaintainersV1` | Lista, por páginas, os mantenedores aceitos e os convites pendentes. | Qualquer conta |
| `FindMusubiArchiveLocationsV1` | Lista, por páginas, os locais finalizados no SoraFS de um arquivo empacotado. | Qualquer conta |
| `FindMusubiArchiveRetentionV1` | Lista, por páginas, os registros de retenção de arquivos empacotados. | Qualquer conta |
| `FindMusubiAliasV1` | Lê o destino e a revisão atuais de um alias global. | Qualquer conta |
| `FindMusubiAliasHistoryV1` | Lista, por páginas, o histórico imutável de redirecionamentos de um alias global. | Qualquer conta |
| `FindMusubiOrderedPrefixV1` | Lista, por páginas, os pacotes sob um prefixo estrutural ordenado. | Qualquer conta |

## Oráculos e vínculos sociais {#oracles-and-social-bindings}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindOracleFeeds` | Lista os feeds de oráculos. | Qualquer conta |
| `FindOracleFeedById` | Busca um feed de oráculo. | Qualquer conta |
| `FindOracleHistoryByFeedId` | Lista o histórico retido de um feed. | Todo o livro-razão |
| `FindOracleProviderStatsByFeedId` | Lista as estatísticas dos provedores de um feed. | Todo o livro-razão |
| `FindOracleProviderStatsByKey` | Busca as estatísticas de um provedor em um feed. | Todo o livro-razão |
| `FindOracleDisputes` | Lista as disputas de oráculos. | Todo o livro-razão |
| `FindOracleDisputesByFeedId` | Lista as disputas de um feed. | Todo o livro-razão |
| `FindOracleDisputeById` | Busca uma disputa. | Todo o livro-razão |
| `FindOracleChanges` | Lista as mudanças propostas para feeds. | Todo o livro-razão |
| `FindOracleChangeById` | Busca uma mudança proposta para um feed. | Todo o livro-razão |
| `FindDefiOracleAttestationsByKey` | Lista as atestações de oráculos DeFi de um domínio e um assunto. | Todo o livro-razão |
| `FindLatestDefiOracleAttestation` | Busca a atestação de oráculo DeFi mais recente de um domínio e um assunto. | Todo o livro-razão |
| `FindTwitterBindingByHash` | Resolve um vínculo com o Twitter por hash. | Todo o livro-razão |
| `FindTwitterBindingsByUaid` | Lista os vínculos com o Twitter de uma conta universal. | Todo o livro-razão |

## Gatilhos, contratos, transações e blocos {#triggers-contracts-transactions-and-blocks}

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindActiveTriggerIds` | Lista os IDs dos gatilhos ativos. | Todo o livro-razão |
| `FindTriggers` | Lista os gatilhos. | Todo o livro-razão |
| `FindTriggerById` | Busca um gatilho por ID. | Todo o livro-razão |
| `FindContractManifestByArtifactId` | Busca o manifesto de um contrato inteligente por espaço de dados e hash do código. | Qualquer conta |
| `FindGameSessionById` | Busca uma sessão de jogo. | Qualquer conta |
| `FindReplayGameSessionById` | Busca uma sessão de jogo de reexecução com suas entradas assinadas. | Qualquer conta |
| `FindTransactions` | Lista as transações confirmadas. | Todo o livro-razão, ou conta consultada quando o filtro seleciona uma única autoridade exata |
| `FindBlocks` | Lista os blocos. | Todo o livro-razão |
| `FindBlockHeaders` | Lista os cabeçalhos dos blocos. | Todo o livro-razão |

## SoraFS {#sorafs}

As consultas do SoraFS leem os registros de armazenamento que o livro-razão mantém.

| Consulta | Finalidade | Acesso |
| --- | --- | --- |
| `FindSorafsProviderOwner` | Resolve o proprietário de um provedor do SoraFS. | Qualquer conta |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Leem um manifesto de pin ou os percorrem por páginas. | Qualquer conta |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Leem a política e os contadores do livro de ofertas de armazenamento. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Leem ordens. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Lê o cancelamento de uma ordem. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Leem negociações. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Leem recibos de liquidação. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Leem canais de liquidação. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Lista, por páginas, os eventos do livro de ofertas. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Lê a política de reservas e aluguéis. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Leem as contas de reserva dos provedores. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Leem os movimentos de reservas. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Leem os recursos relativos a reservas. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Lista, por páginas, os eventos de reservas. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Leem as tarefas de reparo. | Qualquer conta |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Leem os contadores e os eventos de reparo. | Qualquer conta |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Leem os resultados das provas de armazenamento. | Qualquer conta |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | Leem a política de emissores de PoP e os contadores do registro. | Qualquer conta |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | Leem os compromissos das credenciais PoP. | Qualquer conta |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Leem as revogações de PoP. | Qualquer conta |
| `FindSorafsPopAuditDigestBySequence` | Lê uma entrada de auditoria de PoP. | Qualquer conta |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Leem os compromissos das cauções de cidadania. | Todo o livro-razão |
| `FindSorafsReputationJournalAuthorityPolicy` | Lê a política do registrador de reputação. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` ou `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Leem as entradas de reputação. | Qualquer conta |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Leem a política e os contadores de moderação. | Qualquer conta |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Leem um recurso ou um caso. | Qualquer conta |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Leem o compromisso ou a revelação de um jurado. | Qualquer conta |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Leem uma contestação ou um resultado. | Qualquer conta |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Leem as penalidades por não comparecimento e os eventos. | Qualquer conta |
| `FindSorafsModerationJurorEligibility` | Lê a elegibilidade de um jurado. | O jurado ou `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Lê um snapshot completo da moderação. | `CanManageSorafsModeration` |

## Filtragem e paginação {#filtering-and-pagination}

Use os construtores de coleção do SDK ou os comandos `list` do CLI para filtrar, ordenar, selecionar campos e seguir cursores de listagem. Consultas iteráveis assinadas retornam itens inteiros: seu seletor tem um único formato sem dados e nunca projeta. O envelope de autoria JSON rejeita parâmetros desconhecidos, incluindo `ids_projection`, `lane_id` e `dsid`. Um cursor armazenado existe apenas no processo do Torii que atendeu à primeira solicitação, portanto envie cada continuação para essa mesma instância até que não reste nenhum cursor; após uma reinicialização ou uma comutação por falha, inicie a consulta novamente.

| Parâmetro | Significado |
| --- | --- |
| `limit`, `offset` | Quantas linhas retornar no total e quantas pular antes. |
| `fetch_size` | Quantas linhas retornar em um lote. O padrão é 100 e o máximo é 10.000. |
| `sort_by_metadata_key`, `order` | Ordenação das linhas por uma chave de metadados, em ordem crescente ou decrescente. |

Quando ainda restam linhas, a resposta traz um cursor. Envie o cursor ao mesmo endpoint do Torii, assinado pela mesma conta, para ler o próximo lote.
