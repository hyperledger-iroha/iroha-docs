---
translation_locale: pt
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Modelagem de dados {#data-modeling}

Os dados do livro-razão devem ser modelados em torno da propriedade, do comportamento de transferência, dos limites de permissão e dos padrões de consulta. Escolha a menor representação na cadeia que possa sustentar a auditabilidade e a execução determinística.

## Domínios e contas {#domains-and-accounts}

- Use domínios para representar limites administrativos e de política. Mantenha estáveis os nomes de domínio, porque eles aparecem nos aliases de contas e de ativos. Os IDs de conta não contêm um domínio.
- Evite sobrecarregar uma única conta com responsabilidades não relacionadas. Use contas separadas para usuários, serviços, gatilhos, operadores e patrocinadores de taxas.
- Use identificadores canônicos de contas e de domínios na configuração e nos testes. Os nomes do Iroha diferenciam maiúsculas de minúsculas após a análise canônica.
- Mantenha as identidades de teste e de produção visivelmente distintas em nomes, domínios e caminhos de arquivos de configuração.

Consulte [Domínios](/pt/blockchain/domains.md), [Contas](/pt/blockchain/accounts.md) e [Convenções de nomenclatura](/pt/reference/naming.md).

## Ativos e NFTs {#assets-and-nfts}

- Use ativos numéricos para saldos fungíveis e quantidades transferíveis.
- Use NFTs ou objetos específicos do domínio de negócio para registros com um proprietário único.
- Evite codificar somente em metadados um estado que tenha valor. Ativos e NFTs fornecem eventos de ciclo de vida, semântica de transferência e verificações de permissão que os metadados não oferecem.
- Defina a precisão, a política de oferta, a responsabilidade do emissor e a autoridade de queima e cunhagem antes de expor um ativo a aplicações.

Consulte [Ativos](/pt/blockchain/assets.md), [NFTs](/pt/blockchain/nfts.md) e [RWAs](/pt/blockchain/rwas.md).

## Metadados {#metadata}

- Use metadados para atributos compactos de objetos do livro-razão, como rótulos, IDs de integração, indicadores de política, hashes, URIs ou referências endereçadas por conteúdo.
- Mantenha as chaves de metadados estáveis e documentadas. Alterar os nomes das chaves depois que clientes dependem deles cria um problema de migração.
- Não armazene diretamente nos metadados documentos grandes, logs, dados privados de usuários nem estado de aplicação que mude com muita frequência.
- Quando os metadados apontarem para dados fora da cadeia, armazene uma referência verificável, como um hash de conteúdo, um URI, um caminho do SoraFS, uma referência de manifesto ou um compromisso compacto.

Consulte [Metadados e opções de armazenamento no livro-razão](/pt/guide/configure/metadata-and-store-assets.md) e [Metadados](/pt/blockchain/metadata.md).

## Permissões por modelo {#permissions-by-model}

- Projete os papéis em torno das operações de negócio, não de conveniências de implementação. Um papel com o nome de uma função ou de um serviço é mais fácil de auditar do que um papel com o nome de uma capacidade técnica ampla.
- Limite o escopo dos tokens de permissão ao menor objeto que atenda ao fluxo de trabalho.
- Trate como permissões de alto impacto as de cunhagem, queima, gerenciamento de nós, mudanças do executor, gerenciamento de gatilhos e alteração de metadados.
- Decida antes do lançamento quem detém as permissões que valem para toda a rede. Com o executor padrão, somente o gênesis pode conceder algumas delas, incluindo `CanManagePeers`, `CanManageRoles` e `CanUpgradeExecutor`.
- Adicione procedimentos explícitos de revogação e de rotação para permissões temporárias.

Consulte [Permissões](/pt/blockchain/permissions.md) e [Tokens de permissão](/pt/reference/permissions.md).

## Formato das consultas {#query-shape}

- Escolha identificadores e chaves de metadados que atendam às consultas de que sua aplicação precisará com mais frequência.
- Use paginação em conjuntos de resultados amplos e evite interfaces de usuário que exijam varreduras irrestritas de todo o livro-razão para ações normais.
- Mantenha os índices fora da cadeia reconstruíveis a partir dos dados e eventos do livro-razão sempre que forem usados para um comportamento crítico da aplicação.
