---
translation_locale: pt
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Mundo {#world}

`World` é a entidade global que contém as outras entidades. Tudo o que uma consulta pode ler e uma instrução pode alterar está nele. Esta página explica o que o `World` contém, como um bloco confirmado o altera e como um nó armazena blocos e reconstrói seu estado após uma reinicialização. O `World` é composto de:

- parâmetros na cadeia, como os limites de blocos e de transações
- nós registrados e a programação do consenso
- domínios registrados
- [contas](/pt/blockchain/accounts.md) registradas e seus aliases
- [definições de ativos, saldos](/pt/blockchain/assets.md), [NFTs](/pt/blockchain/nfts.md) e [RWAs](/pt/blockchain/rwas.md)
- [gatilhos](/pt/blockchain/triggers.md) registrados
- [papéis](/pt/blockchain/permissions.md#permission-groups-roles) registrados
- [definições de tokens de permissão](/pt/blockchain/permissions.md#permission-tokens) registradas
- tokens de permissão de todas as contas
- [o executor de tempo de execução ativo](/pt/blockchain/permissions.md#runtime-validators)

Quando domínios, nós ou papéis são registrados ou têm o registro cancelado, o `World` é o destino da [instrução](/pt/blockchain/instructions.md) de registro ou de cancelamento do registro.

## Visão do estado mundial (WSV) {#world-state-view-wsv}

A visão do estado mundial é a representação em memória do estado atual da blockchain. Ela inclui o `World`, os hashes dos blocos confirmados, os índices de transações e o comitê de validadores atual. As cargas úteis completas dos blocos são fornecidas pelo Kura, em vez de serem duplicadas como dados mutáveis da WSV.

A WSV é o estado que as consultas leem e que a execução dos blocos altera. Ela não é, por si só, a fonte durável da verdade. O histórico durável é armazenado no [Kura](#kura-storage), e a WSV pode ser reconstruída a partir dos blocos do Kura ou carregada de um snapshot do estado e depois atualizada com a reexecução dos blocos mais novos do Kura.

### O que a WSV acompanha {#what-the-wsv-tracks}

A WSV é mais ampla que o objeto `World`. Na prática, ela contém:

- o `World`: parâmetros, nós, domínios, contas, ativos, NFTs, papéis, permissões, gatilhos, dados do executor e outros objetos registrados do modelo de dados
- os hashes dos blocos confirmados e a altura confirmada mais recente
- os índices de transação para bloco usados por consultas e recibos
- as topologias de confirmação atual e anterior usadas pelo consenso
- os índices em memória derivados dos blocos confirmados, como compromissos de disponibilidade de dados, cursores de recibos, intenções de pin e marcadores de projeção de consultas
- instantâneos da configuração do ambiente de execução necessários à execução determinística dos blocos, como as configurações de criptografia, governança, pipeline, conteúdo, liquidação e SORA Nexus

As consultas normalmente recebem uma `StateView` somente leitura sobre essas estruturas. Uma visão é um snapshot consistente para a execução de consultas; ela não permite alterar diretamente a WSV.

### Como a WSV muda {#how-the-wsv-changes}

As mudanças na WSV são preparadas antes de serem confirmadas. A execução do bloco cria uma camada de estado com escopo de bloco, e cada transação aceita aplica suas instruções em uma camada com escopo de transação. Os gatilhos de dados invocados por essas transações são executados no mesmo contexto de bloco. Os gatilhos de tempo são avaliados após os efeitos das transações do bloco.

Depois que o consenso confirma um bloco, o nó aplica os blocos estritamente em ordem de altura:

1. Ele prepara o novo estado. Normalmente, reutiliza o resultado que calculou antes de votar; caso contrário, executa o bloco novamente.
2. Ele compara seu resultado com o resultado contido no certificado Commit.
3. Ele grava o bloco e seu certificado de forma durável no Kura.
4. Ele confirma em uma única etapa as mudanças preparadas na WSV, para que os leitores nunca observem um bloco parcialmente confirmado.

Se o resultado do próprio nó for diferente do resultado certificado, ele para em vez de aplicar o bloco. `iroha ops sumeragi status` informa então `apply_diverged`. As causas mais comuns são um estado danificado ou um build de software diferente.

A regra crítica para o consenso é que os nós devem chegar à mesma WSV a partir dos mesmos blocos confirmados. Edições locais diretas nos dados da WSV contornam as instruções e farão com que os nós divirjam durante a validação ou a reexecução.

### Inicialização e reexecução {#startup-and-replay}

Na inicialização, o Iroha inicia primeiro o Kura e obtém a altura dos blocos armazenados. Em seguida, tenta carregar um snapshot do estado. Se não houver nenhum snapshot utilizável, o Iroha cria um estado inicial e reexecuta os blocos confirmados a partir do Kura. Se um snapshot for válido, mas estiver atrás do Kura, somente o intervalo de alturas que falta é reexecutado.

A reexecução verifica cada bloco armazenado e seu certificado Commit, executa-o e compara o resultado com o resultado certificado. Isso significa que o Kura é o caminho de recuperação da WSV, enquanto os snapshots são uma otimização que evita reexecutar toda a cadeia.

Por padrão, um nó grava um snapshot assinado a cada 10 minutos em [`snapshot.store_dir`](/pt/reference/peer-config/params.md#param-snapshot-store-dir).

::: info Os snapshots precisam do compromisso de estado por chave

Um nó só pode iniciar a partir de um snapshot em uma rede que tenha adotado o compromisso de estado por chave, `iroha.keyed-state.radix-blake3.v1`, por meio de uma atualização governada do ambiente de execução. Em outras redes, o nó ignora os snapshots que contêm dados e reexecuta a cadeia desde o gênesis, portanto uma reinicialização demora mais à medida que a cadeia cresce.

:::

## Armazenamento do Kura {#kura-storage}

O _Kura_ é o armazenamento persistente de blocos do Iroha. Ele guarda os blocos assinados e os metadados de recuperação. Não guarda uma segunda cópia mutável da WSV.

O armazenamento do Kura tem como raiz [`kura.store_dir`](/pt/reference/peer-config/params.md#param-kura-store-dir). Dentro dessa raiz, a cadeia global e cada pista certificada têm seus próprios arquivos:

| Caminho | Finalidade |
| --- | --- |
| `blocks/canonical/blocks.data` | Blocos assinados contíguos em frames Norito, cada um com seu certificado Commit. |
| `blocks/canonical/blocks.index` | Entradas `(start, length)` de tamanho fixo que associam a altura de um bloco aos bytes em `blocks.data`. |
| `blocks/canonical/blocks.hashes` | Hashes de blocos por altura, para busca rápida e validação na inicialização. |
| `blocks/canonical/blocks.count.norito` | Marcador durável de confirmação que registra quantas entradas do índice de blocos podem ser usadas com segurança. |
| `blocks/canonical/da_blocks/` | Cargas úteis de blocos removidas de `blocks.data` e mantidas fora dele quando a aplicação do limite de disco retira corpos antigos do arquivo de acesso frequente. |
| `blocks/canonical/pipeline/sidecars.norito` e `sidecars.index` | Sidecars de recuperação do pipeline indexados pela altura do bloco. |
| `lanes/<instance>/` | Blocos certificados de uma encarnação de [pista](/pt/blockchain/lanes-and-dataspaces.md), um arquivo para cada altura da pista. |

Dois diretórios ficam ao lado da raiz do Kura, não dentro dela:

| Caminho | Finalidade |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | Corpos de blocos que o nó aceitou, mas ainda não aplicou. |
| `<store_dir>-sumeragi-records/` | Registros de segurança do que este validador assinou. Exclua-os dos backups e nunca os copie; consulte [Mudanças de visão e recuperação](/pt/blockchain/consensus.md#view-changes-and-recovery). |

O Kura mantém em memória um vetor compacto da cadeia: cada altura tem o hash do bloco e, opcionalmente, o corpo do bloco. O bloco gênesis permanece em cache, e os [`kura.blocks_in_memory`](/pt/reference/peer-config/params.md#param-kura-blocks-in-memory) blocos mais recentes, sem contar o gênesis, mantêm seus corpos na memória. Os corpos de blocos mais antigos são removidos da memória e recarregados dos arquivos do Kura quando necessário.

Durante a inicialização, o modo `strict`, que é o padrão, valida cada bloco armazenado e seu vínculo com o bloco anterior. O modo `fast` serve apenas para emergências: o nó inicia diagnósticos limitados a partir de um snapshot assinado e não participa do consenso. Volte ao modo `strict` depois. Consulte [`kura.init_mode`](/pt/reference/peer-config/params.md#param-kura-init-mode).

O Kura grava novos blocos por meio de um processo de gravação em segundo plano. Esse processo acrescenta as cargas úteis, os hashes e as entradas de índice dos blocos e depois avança o marcador durável de contagem segundo a política de fsync configurada: `batched` por padrão, ou `always`. Quando a aplicação do limite de disco está ativa, o Kura pode mover corpos de blocos mais antigos para `da_blocks/`, mantendo os hashes e as entradas de índice disponíveis para validação e busca. Por padrão, não há limite de disco.
