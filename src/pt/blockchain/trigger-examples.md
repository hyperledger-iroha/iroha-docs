---
translation_locale: pt
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Exemplo de gatilho de evento {#event-trigger-example}

Este exemplo planeja um gatilho de dados passo a passo. Um gatilho de dados executa uma ação quando um objeto do livro-razão muda. Os IDs de conta do exemplo não contêm um domínio.

Suponha que uma rede tenha:

- uma conta canônica controlada pela chave de Alice
- uma conta canônica controlada pela chave do Mad Hatter
- uma definição de ativo projetada como `tea` em `wonderland.universal`
- um saldo desse ativo em cada uma das contas

O objetivo é registrar um gatilho que observe o saldo de chá de Alice e transfira chá da conta do Mad Hatter quando o evento de dados correspondente for emitido.

## 1. Preparar contas e ativos {#_1-prepare-accounts-and-assets}

Registre primeiro as contas participantes e a definição de ativo. Um ID de conta vem do controlador da conta, como sua chave. Os domínios usam a forma `domain.dataspace`:

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

A definição de ativo continua tendo um endereço opaco canônico. Armazene ou consulte esse endereço após o registro e use-o na ação do gatilho.

## 2. Escolher a autoridade do gatilho {#_2-choose-the-trigger-authority}

A autoridade do gatilho é a conta com a qual o gatilho é executado. Em um gatilho de dados, a autoridade também determina o que o gatilho pode observar. Ela deve ser proprietária do objeto exato que o filtro indica.

Para observar o saldo de chá de Alice, a autoridade pode ser:

- a conta de Alice, porque ela é a titular do saldo
- a conta proprietária da definição `tea`

Nenhuma outra conta, como uma conta técnica dedicada, pode observar esse saldo. A exceção é uma autoridade para a qual o Parlamento tenha concedido `CanRegisterGlobalDataTrigger`. Consulte [Escopo dos gatilhos de dados](/pt/blockchain/triggers.md#data-trigger-scope-and-capacity).

Este exemplo usa o proprietário da definição `tea`. Essa conta não é a titular do chá do Mad Hatter, portanto precisa de uma permissão para movê-lo. O Mad Hatter concede à autoridade `CanTransferAsset` para esse saldo exato.

## 3. Definir o executável {#_3-define-the-executable}

O executável é a sequência de instruções que o gatilho envia quando o filtro de eventos corresponde. Neste exemplo, ele contém uma transferência:

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

Use os construtores tipados do SDK para a carga útil final da transação. Analise ou consulte os IDs canônicos antes de montar o executável.

## 4. Definir o filtro de eventos {#_4-define-the-event-filter}

Use um filtro de eventos de dados que restrinja os eventos ao objeto que interessa a você:

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

Selecione somente o evento de que você precisa, como ativos adicionados ou removidos. A própria transferência altera o saldo de Alice. Se o filtro também corresponder a essa mudança, o gatilho dispara repetidamente até atingir o limite de profundidade, e toda a transação falha. Aqui, selecione somente ativos removidos, para que a transferência que adiciona chá não corresponda.

Um filtro que corresponde a todos os eventos de dados precisa de `CanRegisterGlobalDataTrigger`.

## 5. Registrar o gatilho {#_5-register-the-trigger}

Registre o gatilho com:

- um `TriggerId` estável
- a sequência executável de instruções
- `Repeats::Indefinitely` ou `Repeats::Exactly(n)`
- a autoridade do gatilho
- o filtro de eventos
- metadados opcionais

O registro do gatilho é, em si, uma transação normal. A autoridade do gatilho pode assiná-la. Outra conta precisa de `CanRegisterTrigger` para essa autoridade.

## Ordem de execução {#execution-order}

Um gatilho de dados é executado dentro da transação que causou o evento:

1. As instruções da transação são executadas e emitem eventos de dados.
2. Cada evento é comparado com os gatilhos de dados registrados.
3. Um gatilho correspondente é executado imediatamente. Suas instruções podem emitir mais eventos, que podem disparar mais gatilhos. Por padrão, essa sequência pode ter até três gatilhos de profundidade.
4. A transação e todos os gatilhos têm sucesso ou falham juntos. Se o Mad Hatter não tiver mais chá, o gatilho falha, e a transação que alterou o saldo de Alice também falha.

Se um gatilho usar `Repeats::Exactly(n)`, o Iroha o remove após a última execução. Cunhe mais repetições antes disso ou registre o gatilho novamente.
