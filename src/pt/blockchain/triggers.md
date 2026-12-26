---
translation_locale: pt
translation_source: /blockchain/triggers.md
translation_source_hash: 5c38d563f11e5b4845ac3e004b598f197372fa77b280d4cff0fa85b82703d5f8
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Gatilhos {#triggers}

Os gatilhos vinculam um filtro de eventos a uma ação executável. Quando um evento corresponde ao filtro do gatilho, o Iroha avalia a ação do gatilho como parte da execução do bloco.

<FlowScene name="trigger">

1. Uma transação altera o livro-razão, e a mudança produz um evento.
2. O Iroha compara o evento com o filtro de cada gatilho.
3. O gatilho correspondente inicia sua ação sob sua própria autoridade.
4. A ação altera o estado mundial como parte do mesmo bloco.

</FlowScene>

## Estrutura {#structure}

Um `Trigger` registrado contém:

- `id`: um `TriggerId` que encapsula um `Name`
- `action`: o executável, a autoridade, o filtro, a política de repetição, a política de novas tentativas e os metadados

A ação contém:

- `executable`: `Instructions`, `ContractCall`, `Ivm` ou `Batch`
- `repeats`: `Indefinitely` ou `Exactly(n)`
- `authority`: a conta que invoca o executável
- `filter`: um `EventFilterBox`
- `retry_policy`: o comportamento opcional de novas tentativas para gatilhos de tempo agendados
- `metadata`: metadados arbitrários do gatilho

`Batch` é uma lista ordenada de instruções e chamadas de contrato que têm sucesso ou falham juntas. Uma `ContractCall` não pode conter argumentos fixos: o ponto de entrada chamado os obtém do evento que disparou o gatilho. O modelo de dados também define `IvmProved`, mas o registro de gatilhos o rejeita.

## Filtros de eventos {#event-filters}

As condições dos gatilhos usam o mesmo modelo de filtro de eventos que as inscrições. O filtro de eventos define o tipo do gatilho:

| Tipo de gatilho | Filtro | Quando é executado |
| --- | --- | --- |
| Dados | `Data` | Dentro da transação que altera um objeto correspondente do livro-razão. |
| Por chamada | `ExecuteTrigger` | Dentro da transação que envia uma instrução [`ExecuteTrigger`](/pt/blockchain/instructions.md#executetrigger). |
| Tempo | `Time` | Uma vez em cada bloco (`PreCommit`) ou segundo um agendamento. |
| Pipeline | `Pipeline` | Quando uma transação é aprovada ou rejeitada, ou quando um bloco é aprovado. |

Você pode se inscrever em eventos de conclusão de gatilhos, mas um gatilho não pode usá-los como filtro. Os gatilhos de tempo e de pipeline não reagem ao bloco que os registra.

Prefira o filtro mais restrito que corresponda ao fluxo de trabalho. Os filtros amplos são úteis para diagnósticos, mas aumentam o trabalho durante a execução dos blocos.

Consulte [Filtros](/pt/blockchain/filters.md) para conhecer as famílias de filtros.

## Gatilhos de tempo {#time-triggers}

Os gatilhos de tempo usam um filtro de eventos de tempo. Quando a visão do estado mundial atinge uma condição de tempo correspondente, o Iroha executa a ação do gatilho sob a autoridade do gatilho. Um agendamento tem um horário de início e um período opcional. Sem período, o gatilho é executado uma única vez. Os gatilhos de tempo agendados podem usar a política de novas tentativas descrita abaixo.

### Agendamentos em uma rede ociosa {#schedules-on-an-idle-network}

O Iroha não produz blocos quando não há trabalho. Por padrão, um gatilho agendado é, portanto, executado no primeiro bloco após seu horário previsto, e uma rede ociosa pode atrasá-lo.

Para que os validadores produzam um bloco para um agendamento vencido, defina a chave de metadados `native_progress_attempts` ao registrar o gatilho. O valor dela é um número inteiro de 1 a 1.024:

- Cada execução usa uma tentativa, quer a ação tenha sucesso, quer falhe.
- Em zero, o gatilho continua registrado, mas volta a aguardar outro trabalho.
- Você não pode alterar nem recarregar o valor depois. Registre o gatilho novamente para obter mais tentativas.
- A própria ação de um gatilho não pode registrar um gatilho com essa chave.

Uma rede mantém no máximo 4.096 gatilhos de tempo.

## Repetição {#repetition}

`Repeats::Indefinitely` mantém um gatilho ativo até que seu registro seja cancelado.

`Repeats::Exactly(n)` permite que o gatilho dispare um número fixo de vezes. O Iroha remove o gatilho após a última execução. Até lá, a autoridade do gatilho, ou uma conta com `CanModifyTrigger`, pode adicionar ou remover repetições com [`Mint` e `Burn`](/pt/blockchain/instructions.md#mint-burn). Depois disso, registre o gatilho novamente se ainda precisar dele.

## Pausar um gatilho {#pausing-a-trigger}

Defina a chave de metadados `__enabled` como `false` para parar um gatilho sem removê-lo. Defina-a como `true`, ou remova-a, para retomar. A CLI tem um comando para cada operação:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## Autoridade e permissões {#authority-and-permissions}

A autoridade do gatilho é a conta usada para invocar o executável. Use uma conta técnica dedicada para gatilhos duradouros de tempo, de pipeline e por chamada, para que as permissões necessárias sejam explícitas e fiquem isoladas da conta pessoal de um operador. A autoridade de um gatilho de dados deve ser proprietária do objeto que o gatilho observa.

A autoridade precisa das permissões exigidas pelas instruções executáveis ou pela chamada de contrato. Uma conta pode registrar gatilhos para sua própria autoridade. Para registrar um para outra autoridade, precisa de `CanRegisterTrigger`. Somente a autoridade do gatilho, ou uma conta com `CanExecuteTrigger`, pode executar um gatilho por chamada.

### Escopo e capacidade dos gatilhos de dados {#data-trigger-scope-and-capacity}

Um gatilho de dados comum deve vincular seu filtro a um único objeto exato que pertença à autoridade do gatilho. Os filtros de conta devem indicar essa conta exata. Da mesma forma, os filtros de definição de ativo, domínio, NFT, RWA e gatilho devem indicar uma entidade exata que pertença à autoridade. Um filtro de título de dívida precisa do proprietário da definição de ativo do título. Um filtro de ativo precisa da conta titular do saldo ou do proprietário da definição de ativo dele. `Any`, um critério de correspondência não vinculado, um objeto de terceiros e as famílias de eventos de sistema ou de governança não são gatilhos comuns no escopo de uma conta.

Somente o Parlamento pode conceder `CanRegisterGlobalDataTrigger`. A concessão é armazenada diretamente em uma única conta exata, indica essa mesma autoridade exata do gatilho e pode ser revogada pelo mesmo ciclo de vida do Parlamento. Ela não é herdada por meio de um papel e não dispensa `CanRegisterTrigger` quando uma conta registra um gatilho para outra autoridade.

O consenso admite no máximo 64 gatilhos de dados para uma mesma autoridade e 4.096 gatilhos de dados no total. Índices por objeto exato e por família de eventos selecionam os candidatos na ordem canônica dos identificadores. Uma transação de origem pode causar no máximo 256 disparos de gatilhos de dados, incluindo os disparos em cascata. Uma sequência de gatilhos pode ter a profundidade definida pelo parâmetro `smart_contract.execution_depth`, que é 3 por padrão. Cada verificação de filtro indexado, disparo, instrução nativa e instrução da VM consome o mesmo orçamento de gás do bloco.

A execução do gatilho é atômica com a transação que emitiu o evento correspondente. Se um gatilho autorizado falhar, ultrapassar seu limite de disparos ou de profundidade de execução ou esgotar o gás, o Iroha reverterá tanto os efeitos do gatilho quanto a transação de origem.

## Política de novas tentativas {#retry-policy}

Os gatilhos de tempo podem adotar uma política de novas tentativas. Uma política de novas tentativas define:

- `max_retries`: quantas novas tentativas são permitidas após um primeiro disparo com falha
- `retry_after_ms`: quanto tempo o Iroha espera até que uma nova tentativa possa ocorrer

Somente os gatilhos de tempo agendados aceitam uma política de novas tentativas. Quando o limite de novas tentativas se esgota, o registro do gatilho é cancelado.

## Consultas {#queries}

Use as consultas de gatilhos para inspecionar o estado deles:

- [`FindTriggers`](/pt/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/pt/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/pt/reference/queries.md#triggers-contracts-transactions-and-blocks)

Consulte também:

- [Exemplo de gatilho de evento](/pt/blockchain/trigger-examples.md)
- [Eventos](/pt/blockchain/events.md)
- [Instruções](/pt/blockchain/instructions.md)
- [Permissões](/pt/blockchain/permissions.md)
