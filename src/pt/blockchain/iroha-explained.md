---
translation_locale: pt
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# O Iroha explicado {#iroha-explained}

O Iroha 3 é a plataforma Hyperledger Iroha em sua primeira versão. O mesmo núcleo dá suporte a redes hospedadas por você e ao modelo de execução da SORA Nexus para espaços de dados e roteamento em várias pistas.

O Iroha mantém um livro-razão compartilhado de contas, ativos e outros objetos. Os clientes o alteram com transações assinadas, e um grupo de validadores entra em acordo sobre cada mudança. Esta página apresenta os principais componentes, acompanha uma transação por eles e mostra como o livro-razão é dividido em espaços de dados.

## Componentes fundamentais {#core-building-blocks}

- **`iroha3d`** executa os nós
- **Torii** é o gateway de clientes e operadores
- **Sumeragi** cuida do consenso
- **Norito** é o [formato binário canônico](/pt/reference/norito.md)
- **IVM** executa contratos inteligentes portáveis e bytecode
- **Kotodama** compila contratos `.ko` de alto nível para bytecode `.to` da IVM
- **Kagami** prepara chaves, o gênesis, perfis e redes locais
- **As camadas de serviço da SORA Nexus** acrescentam o Soracloud, o Inrou, a SoraNet, o SoraFS e o SoraDNS para hospedagem de aplicações, transporte com privacidade, armazenamento e nomenclatura

## Modelo de execução {#execution-model}

Toda mudança no estado mundial acontece por meio de transações. As transações contêm instruções, chamadas de contrato ou bytecode da IVM, e o Torii é o principal meio pelo qual os clientes as enviam ou observam seus efeitos.

<FlowScene name="transaction">

1. Um cliente assina uma transação e a envia ao Torii em qualquer nó.
2. O nó a verifica, a coloca em sua fila e a compartilha com outros nós.
3. O líder atual do Sumeragi a coloca em um bloco e envia o bloco aos outros validadores. Cada um executa o bloco e vota no resultado que calculou.
4. Quando um quórum concorda, o bloco é definitivo. Cada nó o armazena no Kura e atualiza seu estado mundial.
5. O cliente fica sabendo do resultado pelo status da transação ou por um evento.

</FlowScene>

Uma transação é aplicada por completo ou não é aplicada. Se uma instrução falhar, a transação será rejeitada e nenhuma de suas instruções terá efeito.

- Os espaços de dados separam nomes, saldos e políticas dentro de um único modelo de livro-razão
- As pistas certificam transações em paralelo antes que a cadeia global as execute
- O roteamento decide qual pista e qual espaço de dados tratam uma transação

## Arquitetura com vários espaços de dados {#multi-dataspace-architecture}

Um espaço de dados é um ambiente da SORA Nexus com seus próprios nomes, saldos, permissões e políticas. A maioria dos espaços de dados fica dentro da cadeia global: eles compartilham um único `World`, e todos os validadores globais executam suas transações. Um espaço de dados também pode ter finalidade local, com seu próprio gênesis assinado, validadores e estado mundial. Ele continua vinculado à SORA Nexus: seu gênesis indica a cadeia global como superior. [Pistas e espaços de dados](/pt/blockchain/lanes-and-dataspaces.md) compara os dois casos.

Em tempo de execução, um espaço de dados é representado por um `DataSpaceId` numérico e metadados do catálogo. `DataSpaceId::UNIVERSAL` é reservado como `0`; o catálogo padrão contém o espaço de dados `universal`. Cada espaço de dados configurado tem:

- um ID numérico único
- um apelido único como `universal` ou um nome institucional registrado explicitamente
- uma descrição opcional para as interfaces de operador
- um valor `fault_tolerance` diferente de zero, usado para dimensionar os comitês do espaço de dados e de retransmissão

`DataSpaceCatalog` define espaços de dados, enquanto `LaneCatalog` define faixas de execução. Cada faixa de execução faz referência a exatamente um espaço de dados por meio de `dataspace_id`; um espaço de dados pode conter várias faixas de execução. `DataSpaceId` e `LaneId` são identidades distintas, e um alias de faixa de execução não cria outro espaço de dados.

A configuração do nó também tem um catálogo de pistas. Uma entrada de pista contém um `LaneId`, o `DataSpaceId` que ela atende, um alias, a visibilidade (`public` ou `restricted`), o perfil de armazenamento (`full_replica`, `commitment_only` ou `split_replica`), o esquema de prova e metadados opcionais de governança, liquidação e agendador. Uma entrada do catálogo define a política para uma classe de trabalho. Ela não inicia uma pista de certificação separada: isso requer o parâmetro na cadeia `sumeragi_lane_policy`.

O caminho de roteamento é:

1. A configuração monta um `DataSpaceCatalog`, um `LaneCatalog` e uma `LaneRoutingPolicy` validados.
2. A fila de transações pede ao roteador de pistas ativo uma `RoutingDecision` que contém um ID de pista e um ID de espaço de dados.
3. Na execução global, lotes completos do plano de controle e coordenadores entre espaços de dados usam a faixa de execução `0`. Destinos concretos não universais de instrução ou endereço de contrato selecionam uma faixa de execução fixa admitida, com o espaço de dados e o comitê correspondentes, antes das regras de conta ou rótulo de instrução. Os demais trabalhos seguem as regras explícitas confirmadas e a distribuição padrão em fragmentos; destinos universais concretos permanecem em faixas de execução universais.
4. A rota resolvida é verificada nos dois catálogos. Pistas desconhecidas, espaços de dados desconhecidos e incompatibilidades entre pista e espaço de dados são erros de roteamento determinísticos. Uma transação que envolve dois espaços de dados diferentes é rejeitada antes de entrar na fila. Para isso, use um [protocolo atômico entre espaços de dados](/pt/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces).
5. A telemetria mantém a atribuição visível na forma de atividade e trabalho pendente por pista e por espaço de dados.

É por isso que os identificadores de objetos são importantes. Os domínios incluem o alias do espaço de dados em seu ID, por exemplo `payments.universal`, para que as escritas no escopo de um domínio possam ser roteadas. As contas permanecem canônicas e sem domínio, portanto a mesma conta pode ser vinculada a diferentes escopos de aplicação sem alterar seu `AccountId`. Uma definição de ativo pode ter um domínio proprietário ou um espaço de dados de origem, o que permite que as operações com ativos herdem a rota correta do espaço de dados.

Por padrão, o nó usa uma única pista em `universal`. O perfil SORA incluído, que `iroha3d --sora` seleciona, define três pistas nesse mesmo espaço de dados (`DataSpaceId::UNIVERSAL == 0`):

| Pista | ID | Visibilidade da pista | Carga de trabalho |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Tráfego comum do livro-razão e roteamento padrão. |
| `governance` | 1 | `public` | Instruções de governança. |
| `zk` | 2 | `public` | Anexos de conhecimento zero e implantação de contratos. |

`DataSpaceId::UNIVERSAL == 0` é a base reservada. Os nomes `governance` e `zk` acima identificam faixas de execução, não espaços de dados separados. Limites institucionais diferentes exigem entradas explícitas de espaço de dados; um espaço de dados que executa suas próprias transações também precisa de sua própria raiz assinada, vinculada à SORA Nexus.

Todas as pistas de um espaço de dados têm a mesma visibilidade, e `universal` é sempre público. As transações de um espaço de dados `restricted` são compartilhadas apenas com os nós autorizados a recebê-las. A visibilidade, por si só, não torna os dados confidenciais.

Essas relações são definidas pelos [construtores de perfil](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs), pela [implementação das faixas de execução](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs) e pelo [contrato das raízes independentes](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) no commit fixado.

O Sumeragi sempre usa a disponibilidade de dados. Ela faz parte do protocolo de consenso do Iroha 3 e não pode ser desativada por um perfil de implantação.

O comportamento em tempo de execução vem dos arquivos de configuração e dos parâmetros na cadeia. As variáveis de ambiente não controlam a ativação de recursos em produção.

## Leia em seguida {#read-next}

- [Consenso](/pt/blockchain/consensus.md)
- [Pistas e espaços de dados](/pt/blockchain/lanes-and-dataspaces.md)
- [Serviços da SORA Nexus](/pt/blockchain/sora-nexus-services.md)
- [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md)
- [Mundo, WSV e armazenamento do Kura](/pt/blockchain/world.md)
- [Referência do gênesis](/pt/reference/genesis.md)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
