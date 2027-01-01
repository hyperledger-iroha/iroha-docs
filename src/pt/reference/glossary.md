---
translation_locale: pt
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Glossário <!-- omit in toc --> {#glossary}

Definições curtas dos termos usados nesta documentação. Cada verbete contém um link para a página que explica o termo por completo.

- [Rede e consenso](#network-and-consensus)
- [Componentes do nó](#node-components)
- [Objetos do livro-razão](#ledger-objects)
- [Transações e programas](#transactions-and-programs)
- [SORA Nexus e aplicações](#sora-nexus-and-applications)

## Rede e consenso {#network-and-consensus}

### Livros-razão em blockchain {#blockchain-ledgers}

Um livro-razão em blockchain é um registro que muitos computadores mantêm em conjunto. As transações são agrupadas em blocos, e cada bloco indica o hash do bloco anterior. Uma alteração em um bloco antigo muda seu hash, e assim os outros computadores a percebem.

### Nó (peer) {#peer}

No Iroha, um nó (peer) é uma instância do processo do Iroha à qual outros processos do Iroha e aplicações cliente podem se conectar. O programa é `iroha3d`. Uma única máquina pode hospedar vários nós do Iroha.

Outras blockchains podem usar o termo "node" para o mesmo conceito.

Um nó pode ser um processo em seu sistema host. Ele também pode estar contido em um contêiner Docker e em um pod do Kubernetes.

### Validador {#validator}

Um nó que vota nos blocos. Um nó que acompanha a cadeia sem direito a voto é um _observador_. Consulte [Quórum e observadores](/pt/blockchain/consensus.md#quorum-and-observers).

### Bloco gênesis {#genesis-block}

O primeiro bloco de uma rede. Ele cria as primeiras contas, os primeiros ativos e as primeiras configurações. Todos os nós precisam do mesmo bloco gênesis assinado. Consulte [Bloco gênesis](/pt/guide/configure/genesis.md).

### ID da rede {#network-id}

O hash do bloco gênesis. As requisições e transações assinadas o contêm, de modo que uma assinatura feita para uma rede não é válida em outra. Uma rede também tem um _ID da cadeia_, que é um rótulo da configuração, e um _discriminante da cadeia_, que é o número que define o prefixo de seus endereços de conta.

### Tolerância a falhas bizantinas (BFT) {#byzantine-fault-tolerance-bft}

A capacidade de funcionar corretamente quando alguns validadores falham ou agem de forma desonesta. Um comitê de `3f + 1` validadores tolera `f` validadores com falha: 1 de 4, 2 de 7 ou 3 de 10.

### Quórum {#quorum}

O número de validadores que devem concordar para que uma etapa seja concluída: `2f + 1` de `3f + 1`.

### Altura {#height}

A posição de um bloco na cadeia. O bloco gênesis tem altura 1.

### Visão {#view}

Uma tentativa de chegar a um acordo sobre o bloco em uma determinada altura.

### Mudança de visão {#view-change}

Um processo que ocorre quando uma tentativa de consenso falha. O próximo validador na ordem torna-se o [líder](#leader) da visão seguinte. Consulte [Mudanças de visão e recuperação](/pt/blockchain/consensus.md#view-changes-and-recovery).

### Líder {#leader}

O validador que constrói o bloco em uma visão. Todos os validadores calculam a mesma ordem para cada época a partir de dados aleatórios compartilhados. A posição de líder avança nessa ordem a cada altura e após cada visão que falha.

### Época {#epoch}

Um intervalo de alturas com um comitê de validadores e uma semente aleatória fixos. Consulte [Épocas e eleições](/pt/blockchain/consensus.md#epochs-and-elections).

### NPoS {#npos}

Prova de participação nomeada (Nominated Proof-of-Stake). Neste modo, os tokens em stake decidem quais validadores entram no comitê. No modo permissionado, quem decide são os membros da rede. Consulte [Staking](/pt/blockchain/staking.md).

## Componentes do nó {#node-components}

### Sumeragi (Imperador) {#sumeragi-emperor}

O módulo do Iroha responsável pelo [consenso](/pt/blockchain/consensus.md).

### Torii (Portão) {#torii-gate}

O servidor HTTP de um [nó](#peer). Ele recebe transações e consultas, transmite eventos em tempo real e atende às rotas de status e de operador. Consulte [Endpoints do Torii](./torii-endpoints.md).

### Kura (Armazém) {#kura-warehouse}

Armazenamento persistente de blocos. O Kura armazena em disco os blocos assinados, os hashes dos blocos, os índices de altura, os sidecars de recuperação e os metadados das listas de validadores das confirmações. A [visão do estado mundial](#world-state-view-wsv) é reconstruída a partir dos blocos do Kura quando um snapshot do estado não está disponível ou está atrasado em relação ao armazenamento local de blocos. Consulte [Armazenamento do Kura](/pt/blockchain/world.md#kura-storage).

### Visão do estado mundial (WSV) {#world-state-view-wsv}

Representação em memória do estado atual da blockchain. A WSV contém o `World`, os hashes dos blocos confirmados, os índices de transações, a topologia do consenso e os índices derivados usados pelas consultas. Ela só é atualizada por meio de blocos confirmados e pode ser reconstruída a partir do [Kura](#kura-warehouse). Consulte [Visão do estado mundial](/pt/blockchain/world.md#world-state-view-wsv).

### Kagami (mestre e modelo e/ou espelho) {#kagami-teacher-and-exemplar-and-or-looking-glass}

A ferramenta do operador. Ela cria chaves, blocos gênesis e redes locais completas, além de inspecionar blocos e esquemas. Consulte [Trabalhar com os binários do Iroha](./binaries.md).

### Norito {#norito}

O formato binário das transações, dos blocos, do armazenamento e da maioria dos corpos de mensagens do Torii. Consulte [Norito](./norito.md).

### Versionamento {#versioning}

A primeira versão do Iroha 3 oferece suporte a uma única versão canônica do formato de transmissão de blocos. O endpoint `/v1/api/version` informa `SignedBlock::WIRE_VERSION` após a aplicação do gênese e retorna uma resposta de indisponibilidade antes disso. Essa informação descreve o formato de transmissão suportado; não negocia compatibilidade entre diferentes estruturas de protocolo nem autoriza uma atualização da rede.

### Árvore de Merkle (árvore de hashes) {#merkle-tree-hash-tree}

Uma árvore de hashes. Ela prova que um item pertence a um conjunto grande sem enviar o conjunto inteiro. O cabeçalho de um bloco contém a raiz de Merkle de suas transações, portanto um cliente pode verificar que uma transação está no bloco. Consulte a [Wikipédia](https://en.wikipedia.org/wiki/Merkle_tree) para obter mais detalhes.

## Objetos do livro-razão {#ledger-objects}

### Conta {#account}

Uma identidade que possui ativos e assina transações. Ela é controlada por uma chave ou por um grupo de chaves. Consulte [Contas](/pt/blockchain/accounts.md).

### ID de conta e I105 {#account-id-and-i105}

Um ID de conta é um valor de 50 bytes calculado a partir das regras que controlam a conta. I105 é sua forma textual, que também indica a rede. Consulte [Endereços de conta I105](./i105.md).

### Alias {#alias}

Um rótulo legível que aponta para uma conta, uma definição de ativo ou um contrato, como `alice@wonderland.universal`. Consulte [Convenções de nomenclatura](./naming.md).

### Domínio {#domain}

Um grupo nomeado de ativos e outros objetos, com um proprietário. Seu nome completo inclui um espaço de dados, como `wonderland.universal`. Consulte [Domínios](/pt/blockchain/domains.md).

### Ativo {#asset}

No contexto das blockchains, um ativo é a representação de um objeto de valor na blockchain.

Há mais informações sobre ativos [aqui](/pt/blockchain/assets.md).

### Ativos fungíveis {#fungible-assets}

Esses ativos podem ser facilmente trocados por outros do mesmo tipo porque são intercambiáveis. Por exemplo, todas as unidades de uma mesma moeda têm valor igual.

### Ativos não fungíveis {#non-fungible-assets}

Um ativo não fungível (NFT) é um objeto único com conteúdo próprio e um só proprietário. Consulte [NFTs](/pt/blockchain/nfts.md).

### Ativos do mundo real {#real-world-assets}

Um registro de ativo do mundo real (RWA) representa uma quantidade de algo fora do livro-razão, como mercadorias em um depósito. Consulte [RWAs](/pt/blockchain/rwas.md).

### Política de cunhagem {#mintability}

Uma configuração da definição de ativo que indica com que frequência novas unidades podem ser cunhadas: sem limite, uma vez, um número fixo de vezes ou nunca. Consulte [Política de cunhagem](/pt/blockchain/assets.md#mintability).

### Metadados {#metadata}

Valores JSON nomeados associados a uma conta, um domínio, uma definição de ativo ou outro objeto. Consulte [Metadados](/pt/blockchain/metadata.md).

### Permissão e papel {#permission-and-role}

Uma permissão autoriza uma conta a realizar um tipo de ação. Um papel é um grupo nomeado de permissões. Consulte [Permissões](/pt/blockchain/permissions.md).

## Transações e programas {#transactions-and-programs}

### Transação {#transaction}

Uma solicitação assinada para alterar o livro-razão. Ela contém instruções ou um programa. Todas as suas mudanças são aplicadas, ou nenhuma é. Consulte [Transações](/pt/blockchain/transactions.md).

### Instruções Especiais do Iroha (ISI) {#iroha-special-instructions-isi}

As operações incorporadas que mudam o estado do livro-razão, como `Register`, `Mint` e `Transfer`. Saiba mais sobre ISI [aqui](/pt/blockchain/instructions.md).

### Instrução Especial do Iroha personalizada {#custom-iroha-special-instruction}

Uma instrução cujo conteúdo é definido pelo _executor_ da própria rede. O executor é o programa que verifica e executa as instruções, e todos os nós devem usar o mesmo.

### Consulta do Iroha {#iroha-query}

Uma solicitação para ler a visão do estado mundial sem modificá-la. Saiba mais sobre consultas [aqui](/pt/blockchain/queries.md).

### Evento {#event}

Um aviso de que algo aconteceu no livro-razão, como uma transferência ou um bloco confirmado. Os clientes podem se inscrever para receber eventos. Consulte [Eventos](/pt/blockchain/events.md).

### Contratos inteligentes {#smart-contracts}

Programas que ficam armazenados no livro-razão e são executados em transações ou gatilhos. Consulte [Contratos inteligentes](/pt/blockchain/smart-contracts.md).

### Kotodama {#kotodama}

A linguagem para escrever contratos inteligentes do Iroha. O compilador produz um arquivo `.to` que é executado na Máquina Virtual do Iroha.

### IVM {#ivm}

A Máquina Virtual do Iroha. Ela executa contratos compilados com um limite de trabalho, para que todos os validadores obtenham o mesmo resultado.

### Gatilhos {#triggers}

Um gatilho executa instruções ou um contrato quando ocorre um evento: uma mudança nos dados do livro-razão, um bloco, um horário ou uma chamada direta. Saiba mais sobre gatilhos [aqui](/pt/blockchain/triggers.md).

### Musubi {#musubi}

O gerenciador de pacotes para bibliotecas de código-fonte em Kotodama. Consulte [Pacotes do Musubi](/pt/guide/tutorials/musubi.md).

### Hijiri {#hijiri}

Registros na cadeia que atribuem às contas um valor de risco e definem um multiplicador de taxa para cada faixa de risco. O livro-razão armazena e verifica esses registros, mas nenhum cálculo de taxa os usa. Eles não afetam a classificação dos nós nem a votação do consenso.

## SORA Nexus e aplicações {#sora-nexus-and-applications}

### Espaço de dados {#data-space}

Um ambiente com seus próprios nomes, saldos, permissões e política. Consulte [Pistas e espaços de dados](/pt/blockchain/lanes-and-dataspaces.md).

Um espaço de dados é um ambiente do SORA Nexus para o estado, a autoridade, a governança, a política de privacidade e acesso e os aplicativos de uma instituição ou de uma aplicação. `DataSpaceId` o identifica, e o catálogo de espaços de dados (`[[nexus.dataspace_catalog]]`) o define. As faixas fazem referência a entradas do catálogo de espaços de dados, mas nunca as criam.

Um espaço de dados e suas [faixas](#lane) são distintos: várias faixas podem servir a um mesmo espaço de dados, e adicionar uma faixa não cria um espaço de dados. A [configuração padrão do SORA Nexus](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml), por exemplo, atribui as faixas `core`, `governance` e `zk` ao espaço de dados `universal`.

Todo espaço de dados está vinculado à SORA Nexus, mesmo quando sua finalidade é local. Um espaço de dados com finalidade local tem sua própria raiz: uma fronteira de execução separada, com sua própria gênese assinada, seu próprio State e sua instância de consenso. A gênese indica a cadeia global como superior dessa raiz. Uma entrada do catálogo de espaços de dados não cria, por si só, uma raiz desse tipo. Consulte [Consenso multifaixa](/pt/blockchain/consensus.md#multilane-consensus).

### Pista {#lane}

Uma faixa é um mecanismo de roteamento, disseminação e certificação de um [espaço de dados](#data-space). O catálogo de faixas (`[[nexus.lane_catalog]]`) define as faixas. No `LaneConfig` de cada faixa, `id` é seu `LaneId` e `dataspace_id` é o `DataSpaceId` de seu espaço de dados. Os dois identificadores não são intercambiáveis, nem mesmo em uma implantação com uma faixa por espaço de dados.

A cadeia global sequencia diretamente a faixa `0`; as demais faixas públicas ativas certificam lotes ordenados que a cadeia global mescla e executa sobre o estado compartilhado. Um certificado de faixa não altera o State e não constitui a finalidade do State. Consulte [Consenso multifaixa](/pt/blockchain/consensus.md#multilane-consensus).

Uma entrada de `lane_catalog` não inicia uma pista de certificação. Quem faz isso é o parâmetro na cadeia `sumeragi_lane_policy`. Consulte [Configurar pistas](/pt/blockchain/lanes-and-dataspaces.md#configure-lanes).

### UAID {#uaid}

Um ID de conta universal, escrito como `uaid:` seguido de um hash em hexadecimal. Ele conecta uma identidade às suas contas em vários espaços de dados. Consulte [FHE e UAID](/pt/blockchain/sora-nexus-services.md#fhe-and-uaid).

### Kagemusha {#kagemusha}

A carteira de pagamentos offline. Dois dispositivos podem trocar valores sem conexão com um nó.

### Kaigi {#kaigi}

Chamadas privadas de áudio e vídeo cuja participação e pagamento são registrados no livro-razão. Consulte [Autorização do Kaigi](/pt/guide/tutorials/kaigi.md).

### SoraFS {#sorafs}

Armazenamento para arquivos fora dos blocos. O conteúdo é localizado por seu hash, e os provedores provam que ainda o mantêm. Consulte [SoraFS](/pt/blockchain/sora-nexus-services.md#sorafs).

### Soracloud {#soracloud}

Hospedagem de aplicações nos nós da SORA Nexus. Consulte [Soracloud](/pt/blockchain/sora-nexus-services.md#soracloud).

### SoraNet {#soranet}

Uma rede de retransmissão que oculta qual cliente se comunica com qual serviço. Consulte [SoraNet](/pt/blockchain/sora-nexus-services.md#soranet).
