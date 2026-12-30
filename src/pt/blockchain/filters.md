---
translation_locale: pt
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Filtros {#filters}

Os filtros restringem os streams de eventos e as condições de gatilho. Um inscrito usa um filtro para receber somente os eventos de que precisa. Um gatilho usa um filtro para dizer o que o inicia. O filtro de eventos de nível superior é `EventFilterBox`, que pode corresponder a estas famílias de eventos:

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

Use o filtro mais restrito que corresponda ao fluxo de trabalho. Filtros amplos, como `DataEventFilter::Any`, são úteis para diagnósticos, mas fazem com que cada evento arque com o custo da correspondência com gatilhos ou inscritos.

## Filtros de eventos de dados {#data-event-filters}

`DataEventFilter` corresponde a eventos de dados do livro-razão. Ele tem estas variantes:

| Variante | Família de eventos |
| --- | --- |
| `Any` | Qualquer evento de dados |
| `Peer` | Eventos do ciclo de vida de nós |
| `Domain` | Eventos do ciclo de vida e dos metadados de domínios |
| `Account` | Eventos do ciclo de vida, dos metadados, de alias e de identidade de contas |
| `Asset` | Eventos de saldo e de metadados de ativos |
| `AssetDefinition` | Eventos do ciclo de vida, da política e dos metadados de definições de ativos |
| `Nft` | Eventos do ciclo de vida e dos metadados de um NFT |
| `Rwa` | Eventos do ciclo de vida de ativos do mundo real |
| `Trigger` | Eventos do ciclo de vida e dos metadados de gatilhos |
| `Role` | Eventos do ciclo de vida de papéis |
| `Configuration` | Eventos de configuração na cadeia |
| `Executor` | Eventos do executor do ambiente de execução |
| `Proof` | Eventos do ciclo de vida da verificação de provas |
| `VerifyingKey` | Eventos do registro de chaves de verificação |
| `RuntimeUpgrade` | Eventos de atualização do ambiente de execução |
| `Soradns` | Eventos de governança do diretório de resolvedores |
| `Sorafs` | Eventos de conformidade do gateway do SoraFS |
| `Musubi` | Eventos do registro de pacotes de contratos |
| `SpaceDirectory` | Eventos do ciclo de vida dos manifestos do Diretório de Espaços |
| `Escrow` | Eventos do ciclo de vida do escrow nativo transparente de ativos |
| `Oracle` | Eventos de feeds de oráculos |
| `Social` | Eventos de incentivos virais |
| `Bridge` | Eventos de pontes |
| `Governance` | Eventos de governança |
| `GameSession` | Eventos de sessões de jogo, de uma sessão ou de todas |
| `Sccp` | Eventos de mensagens entre cadeias |
| `KagemushaLoadCommitted` | Cargas de dinheiro offline que foram confirmadas, de um recibo ou de todos |
| `Bond` | Eventos do ciclo de vida de títulos de dívida, de um título ou de todos |

Os eventos do ciclo de vida de contratos inteligentes não têm um filtro próprio. Somente `Any` corresponde a eles.

A maioria dos filtros concretos também permite um critério opcional de correspondência por ID e uma máscara de conjunto de eventos. Por exemplo, um filtro de ativos pode corresponder a um ativo ou a uma classe de eventos de ativos, enquanto um filtro de gatilhos pode corresponder a um ID de gatilho e a um conjunto de eventos de gatilho.

Este filtro corresponde a todo pagamento de um ativo que credita uma conta:

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## Filtros do pipeline {#pipeline-filters}

Os filtros de pipeline correspondem a eventos de processamento: de transações, de blocos e de testemunhas. Use-os em inscrições operacionais, painéis de processamento de blocos e gatilhos que reagem ao estado do pipeline e não a objetos de dados do livro-razão.

| Filtro | Condições opcionais |
| ------------- | ------------------------------------------------------ |
| `Transaction` | Hash, altura do bloco, ID da pista, ID do espaço de dados e status |
| `Block` | Altura e status |
| `Witness` | Hash do bloco, altura e visão |

Este filtro acompanha uma transação:

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## Filtros de gatilhos {#trigger-filters}

Os gatilhos armazenam sua condição como um `EventFilterBox`. Uma ação de gatilho também armazena:

- um executável
- uma política de repetição
- uma conta de autoridade
- uma política opcional de novas tentativas para gatilhos de tempo
- metadados

Todos os validadores devem ver as mesmas condições de gatilho, portanto um gatilho só pode usar eventos que sejam iguais em todos os nós. Um filtro de pipeline em um gatilho deve selecionar o status de transação `Approved` ou `Rejected` ou o status de bloco `Approved`. Um gatilho não pode usar um filtro `TriggerCompleted`. As inscrições não têm esses limites.

A autoridade do gatilho deve ter as permissões exigidas pelo executável. Prefira contas técnicas dedicadas para gatilhos duradouros.

## Filtros de consultas {#query-filters}

Os filtros de consulta são separados dos filtros de eventos. As consultas iteráveis podem oferecer suporte a predicados e seletores. Use os filtros tipados do SDK específicos de cada consulta para que a entrada do filtro corresponda ao tipo de saída da consulta.

Consulte também:

- [Eventos](/pt/blockchain/events.md)
- [Escrow nativo de ativos](/pt/blockchain/escrow.md#queries-and-events)
- [Gatilhos](/pt/blockchain/triggers.md)
- [Consultas](/pt/blockchain/queries.md)
- [Referência de consultas](/pt/reference/queries.md)
