---
translation_locale: pt
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Gatilhos {#triggers}

Os gatilhos vinculam um filtro de evento a uma ação executável. Quando um evento corresponde ao filtro do gatilho, Iroha avalia a ação do gatilho como parte da execução do bloco.

## Estrutura {#structure}

Um `Trigger` registrado contém:

- `id`: um `TriggerId` encapsulando um `Name`
- `action`: o executável, o principal de autorização, o filtro, a política de repetição, a política de tentativa e os metadados

A ação contém:

- `executable`: `Instructions`, `ContractCall`, `Ivm` ou `IvmProved`
- `repeats`: `Indefinitely` ou `Exactly(n)`
- `authority`: a conta que invoca o executável
- `filter`: um `EventFilterBox`
- `retry_policy`: comportamento de nova tentativa opcional para gatilhos de horário agendados
- `metadata`: metadados de gatilho arbitrário

## Filtros de Evento {#event-filters}

As condições de gatilho usam o mesmo modelo de filtro de eventos que as assinaturas. O filtro de eventos de nível superior pode corresponder a:

- eventos do pipeline de processamento
- eventos de dados
- eventos de tempo
- disparar eventos de execução
- disparar eventos de conclusão

Prefira o filtro mais estreito que corresponda ao fluxo de trabalho. Filtros amplos são úteis para diagnóstico, mas aumentam o trabalho durante a execução do bloco.

Veja [Filtros](/pt/blockchain/filters.md) para as famílias de filtros atuais.

## Gatilhos de Tempo {#time-triggers}

Os gatilhos de tempo utilizam um filtro de evento de tempo. Quando a visualização do estado do mundo atinge uma condição de tempo correspondente, Iroha executa a ação do gatilho sob o principal de autorização do gatilho. Os gatilhos de tempo são o tipo de gatilho que pode usar a política de reintento descrita abaixo.

## Repetição {#repetition}

`Repeats::Indefinitely` mantém um gatilho ativo até que ele seja desregistrado.

`Repeats::Exactly(n)` permite que o gatilho dispare um número fixo de vezes. Quando a contagem se esgota, registre um novo gatilho se o mesmo comportamento for necessário novamente.

## autorização principal e permissões {#authority-and-permissions}

O principal de autorização do gatilho é a conta usada para invocar o executável. Use uma conta técnica dedicada para gatilhos de longa duração, para que as permissões necessárias sejam explícitas e isoladas da conta pessoal de um operador.

O principal de autorização precisa das permissões exigidas pelas instruções executáveis ou pela chamada de contrato. Fora da gênese, um `Register::trigger` direto para outro principal de autorização exige `CanRegisterTrigger { authority }`. A ativação de um contrato pode registrar um gatilho do manifesto sob o próprio sujeito registrado do contrato.

### Escopo e capacidade dos gatilhos de dados {#data-trigger-scope-and-capacity}

O filtro de um gatilho de dados deve permanecer dentro de sujeitos pertencentes ao seu principal de autorização:

- um filtro `Account` deve nomear a própria conta do principal de autorização
- um filtro `Domain`, `AssetDefinition`, `Nft` ou `Rwa` deve nomear um domínio, uma definição de ativo, um NFT ou um RWA pertencente ao principal de autorização
- um filtro `Trigger` deve nomear um gatilho com o mesmo principal de autorização
- um filtro `Bond` deve nomear uma definição de ativo pertencente ao principal de autorização
- um filtro `Asset` deve restringir pelo menos um destes elementos: o ativo, sua definição de ativo ou a conta de origem ou de destino de uma transferência, e cada restrição deve pertencer ao principal de autorização: um ID de ativo cuja conta seja o principal de autorização, uma definição de ativo que ele possua ou sua própria conta

Todos os outros filtros de dados exigem `CanRegisterGlobalDataTrigger { authority }` para o principal de autorização do gatilho. Isso abrange `Any`, um filtro sem correspondência de sujeito, um filtro que nomeia um sujeito que o principal de autorização não possui e as demais famílias de eventos, como `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` e `Governance`. O Iroha verifica essa permissão diretamente nas permissões próprias da conta registradora, portanto uma função não pode conferi-la. O Parlamento a concede ou revoga para uma conta por meio de uma proposta `ProposeGlobalDataTriggerPermissionGovernance` enviada por um cidadão com caução depositada, e a gênese deve concedê-la antes de registrar esse tipo de gatilho. Um registro direto para outro principal de autorização continua exigindo `CanRegisterTrigger` fora da gênese.

O Iroha verifica novamente o escopo sempre que o gatilho for disparar. Um gatilho de escopo próprio é ignorado enquanto seu principal de autorização não possuir mais o sujeito, e um gatilho global é ignorado enquanto a conta registradora não tiver a permissão.

O Iroha admite no máximo 64 gatilhos de dados por principal de autorização de gatilho e 4,096 gatilhos de dados no total. Para cada evento de dados, ele procura candidatos em um índice chaveado por sujeito exato e família de eventos e os avalia na ordem de ID do gatilho; os eventos emitidos por um gatilho em disparo são processados em profundidade antes do próximo candidato. Uma transação pode disparar gatilhos de dados no máximo 256 vezes, incluindo cascatas, e o aninhamento é limitado pelo parâmetro `execution_depth` de contratos inteligentes. As varreduras de índice, as verificações de filtro, os disparos e as instruções e a execução IVM dos corpos dos gatilhos consomem o orçamento de gás compartilhado do bloco.

Uma cascata de gatilhos de dados é atômica com a transação, o disparo de gatilho de tempo ou o disparo de gatilho de pipeline que emitiu o evento. Se um gatilho falhar, exceder o limite de disparos ou de profundidade, ou esgotar o orçamento de gás, o Iroha reverte a cascata junto com sua origem.

## Política de Repetição {#retry-policy}

Gatilhos de tempo podem optar por uma política de nova tentativa. Uma política de nova tentativa define:

- `max_retries`: quantas tentativas de repetição são permitidas após uma falha inicial de disparo
- `retry_after_ms`: quanto tempo Iroha espera antes que uma nova tentativa se torne elegível

Quando o orçamento de tentativas é esgotado, o acionador é desregistrado.

## Consultas {#queries}

Use as consultas de gatilho atuais para inspecionar o estado do gatilho:

- [`FindTriggers`](/pt/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/pt/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/pt/reference/queries.md#triggers-contracts-transactions-and-blocks)

Veja também:

- [Exemplo de acionamento de evento](/pt/blockchain/trigger-examples.md)
- [Eventos](/pt/blockchain/events.md)
- [Instruções](/pt/blockchain/instructions.md)
- [Permissões](/pt/blockchain/permissions.md)
