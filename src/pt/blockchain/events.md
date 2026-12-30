---
translation_locale: pt
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Eventos {#events}

Os eventos são emitidos quando certas coisas acontecem na blockchain, por exemplo quando uma conta é criada ou um bloco é confirmado. As aplicações se inscrevem neles para saber das mudanças sem fazer consultas periódicas, e os [gatilhos](./triggers.md) os usam para iniciar trabalho na cadeia. Há diferentes tipos de eventos:

- eventos de pipeline
- eventos de dados
- eventos de tempo
- eventos de execução de gatilhos

## Eventos do pipeline {#pipeline-events}

Os eventos de pipeline informam como uma transação ou um bloco avança pela rede. Um nó envia um evento sempre que o status muda:

| Entidade | Status | Significado |
| ----------- | ----------- | ------------------------------------------------------------ |
| Transação | `Queued` | O nó aceitou a transação, e ela aguarda um bloco |
| Transação | `Expired` | A transação esperou tempo demais e não será executada |
| Transação | `Approved` | A transação foi executada com sucesso em um bloco |
| Transação | `Rejected` | A transação foi executada e falhou; o evento traz o motivo |
| Bloco | `Created` | Este nó, como líder, montou o bloco |
| Bloco | `Approved` | O nó verificou o bloco e o considerou válido |
| Bloco | `Rejected` | O nó considerou o bloco inválido; o evento traz o motivo |
| Bloco | `Committed` | Um quórum chegou a um acordo sobre o bloco; ele é definitivo |
| Bloco | `Applied` | O nó atualizou seu estado mundial; as consultas veem o resultado |

Um evento de transação também traz o hash da transação, a altura do bloco quando ela já existe e os IDs da pista e do espaço de dados. Para saber que um pagamento é definitivo e visível para as consultas, aguarde o evento `Applied` do bloco dele.

Existem mais dois tipos para ferramentas: `Warning` informa um problema percebido durante a execução de um bloco, e `Witness` transporta a testemunha de execução de um bloco.

### Experimentar na Taira {#try-it-on-taira}

Verifique se o stream público de eventos de pipeline está disponível:

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

Para obter um snapshot que você possa inspecionar sem manter um stream aberto, leia as transações recentes do explorador:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Abra a rota SSE em um terminal quando precisar de eventos em tempo real:

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

Se nenhuma transação for enviada enquanto o stream estiver aberto, o comando poderá ficar sem exibir nada, mesmo que a rota esteja funcionando corretamente.

### Formas de se inscrever {#ways-to-subscribe}

| Interface | Use-a para |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | Eventos enviados pelo servidor para navegadores e scripts. O parâmetro `filter` os restringe |
| `/v1/events/ws` | Um stream WebSocket de eventos tipados com qualquer [filtro de eventos](./filters.md) |
| `/v1/blocks/stream` | Um stream WebSocket de blocos completos a partir de uma altura que você escolhe |
| `GET /v1/contracts/events/sse` | Eventos emitidos por contratos inteligentes |
| `GET /v1/accounts/{account_id}/history/sse` | Mudanças que dizem respeito a uma conta |
| `iroha ledger events <kind>` | A CLI, por exemplo `transaction`, `block` ou `state` |

O `filter` de SSE é uma expressão JSON sobre campos como `tx_status`, `tx_hash`, `tx_lane_id`, `block_status` e `block_height`. Este exemplo mostra somente transações aprovadas:

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

Um stream de eventos não tem histórico. Depois que uma conexão cair, leia o estado atual com uma consulta antes de continuar. O stream de blocos pode começar em uma altura anterior; use-o quando não puder perder nada. A [receita de streaming de eventos](/pt/cookbook/stream-events.md) mostra as duas etapas.

## Eventos de dados {#data-events}

Os eventos de dados são emitidos quando há uma mudança em dados do livro-razão, como nós, domínios, contas, ativos, definições de ativos, NFTs, RWAs, gatilhos, papéis, configuração na cadeia, estado do executor, provas, escrows, pontes ou objetos específicos da SORA Nexus. Esses tipos de eventos são usados em [filtros de eventos de dados](./filters.md#data-event-filters).

Uma transação rejeitada não aplica nenhuma de suas instruções e, portanto, não emite nenhum dos eventos de dados delas. Um evento de dados pode iniciar um [gatilho de dados](./triggers.md), cujas próprias mudanças emitem mais eventos de dados no mesmo bloco.

## Eventos de tempo {#time-events}

Cada bloco produz um evento de tempo. Ele cobre o intervalo entre o horário do bloco anterior e o horário deste bloco e inicia os [gatilhos de tempo](./triggers.md#time-triggers) previstos para esse intervalo.

Um gatilho de tempo é executado em todos os blocos (`PreCommit`) ou conforme um agendamento com um horário de início e um período opcional. Os horários vêm dos blocos, não do relógio de um nó.

::: info Agendamentos em uma rede ociosa

O Iroha não cria blocos vazios, portanto um gatilho agendado aguarda o próximo bloco. Se o gatilho precisar ser executado no horário em uma rede ociosa, registre-o com a chave de metadados `native_progress_attempts`, um número de 1 a 1.024. A rede então cria um bloco para ele quando chega o horário, até esse número de vezes.

:::

## Eventos de execução de gatilho {#trigger-execution-events}

Os eventos de execução de gatilho são emitidos quando a instrução [`ExecuteTrigger`](./instructions.md#executetrigger) é executada. Eles trazem o ID do gatilho, a conta chamadora e os argumentos. Os eventos de conclusão de gatilho são emitidos depois que a ação de um gatilho termina. Eles trazem o resultado: sucesso ou uma mensagem de falha.
