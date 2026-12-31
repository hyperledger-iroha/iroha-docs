---
translation_locale: pt
translation_source: /blockchain/transactions.md
translation_source_hash: 0d69da8272b9edf46dac7f98045effdf064abdeef65300deb5b85fa99e0fa5f1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Transações {#transactions}

Uma **transação** é uma solicitação assinada para executar trabalho na blockchain. A carga útil executável assume uma destas formas:

| Variante de `Executable` | Conteúdo |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | Uma sequência ordenada de [instruções](./instructions.md) |
| `ContractCall` | Uma chamada a um ponto de entrada de um contrato implantado |
| `Batch` | Uma combinação ordenada de instruções e chamadas de contrato |
| `Ivm` | Bytecode da IVM que é executado uma vez e não é implantado |
| `IvmProved` | Bytecode da IVM com uma prova de sua execução. A rede não o aceita: a fila rejeita todas as transações desse tipo |

Consulte [Contratos inteligentes](./smart-contracts.md) para conhecer o modelo atual de execução de contratos.

Uma transação é atômica. Todas as suas instruções e chamadas de contrato têm efeito juntas, em ordem, ou nenhuma tem.

As transações realizam trabalho executável ou que altera o estado. A inspeção somente leitura usa consultas assinadas ou endpoints públicos de leitura e não cria uma transação.

Uma transação admitida em um bloco confirmado é armazenada com o resultado de sua execução, inclusive uma rejeição na execução. As requisições rejeitadas antes da admissão em um bloco, como um envelope inválido ou uma transação recusada pela fila, não são armazenadas em um bloco.

## O que uma transação contém {#what-a-transaction-contains}

O remetente assina todos estes campos, portanto ninguém pode alterá-los no caminho:

| Campo | Significado |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | O `NetworkId`, derivado do bloco gênesis. Uma transação assinada para uma rede é inválida em todas as outras, mesmo que ambas usem o mesmo ID de cadeia |
| `authority` | A conta que envia a transação e cujas permissões se aplicam |
| `creation_time_ms` | Quando o cliente criou a transação |
| `time_to_live_ms` | Por quanto tempo a transação pode esperar. Depois disso, ela expira. Obrigatório e de no máximo um dia por padrão |
| `nonce` | Um número opcional que diferencia duas transações que, sem ele, seriam iguais |
| `instructions` | A carga útil executável |
| `fee_payment` | Quem paga as taxas e o máximo que concorda em pagar |
| `metadata` | [Metadados](./metadata.md) opcionais |
| `attachments` | Provas opcionais que as instruções usam |

`fee_payment` indica a autoridade ou um programa de patrocínio no livro-razão. O campo pode definir uma cobrança máxima para cada tipo de taxa e contém o limite de gás, que é obrigatório quando a transação executa um contrato ou bytecode da IVM. A assinatura cobre esse limite, portanto uma transação nunca pode custar mais do que seu remetente aceitou. As chaves de metadados `fee_sponsor`, `gas_limit` e `gas_asset_id` são rejeitadas.

Uma conta controlada por uma única chave assina uma vez. Uma conta com uma política multisig traz as assinaturas de membros suficientes para satisfazer a política.

A rede limita o tamanho de cada transação. Os padrões são parâmetros na cadeia que a governança pode alterar:

| Parâmetro | Padrão |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 dia |

## O que acontece com uma transação {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. Um nó aceita a transação e a coloca na fila.
2. Um validador a retira da fila e a coloca em um bloco.
3. Se todas as instruções tiverem sucesso, a transação é aprovada.
4. Se uma instrução falhar, a transação é rejeitada e não altera nada, exceto por eventuais taxas.
5. Se ela esperar mais do que seu tempo de vida, expira e nunca é executada.

</FlowScene>

| Status | Significado |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | Um nó aceitou a transação e ela aguarda um bloco |
| `Expired` | Ela esperou mais do que seu tempo de vida e não será executada |
| `Approved` | Ela foi executada com sucesso em um bloco |
| `Rejected` | Ela foi executada em um bloco e falhou. Não alterou nada, exceto por eventuais taxas, e o motivo é armazenado |

Uma transação é definitiva quando seu bloco é confirmado, e as consultas veem seus efeitos quando o bloco é aplicado. Tanto `submit_transaction_and_wait`, do cliente em Rust, quanto `iroha tx status --wait` aguardam esse ponto. Uma requisição HTTP aceita significa apenas que um nó colocou a transação na fila.

Para movimentar ativos preservando a privacidade, consulte [Transações anônimas](./anonymous-transactions.md). As transações anônimas usam notas de ativos blindados, compromissos, anuladores e provas de conhecimento zero em vez de mudanças públicas de saldo de conta para conta.

Para obter evidências de prova sobre efeitos selecionados de execução transparente, consulte [FastPQ](./fastpq.md). O FastPQ consome testemunhas de execução após a execução normal das transações e monta lotes determinísticos de provas para as transições de estado aceitas.

### Árvore de Merkle (árvore de hashes) {#merkle-tree-hash-tree}

Uma árvore de hashes. Ela prova que um item pertence a um conjunto grande sem enviar o conjunto inteiro. O cabeçalho de um bloco contém a raiz de Merkle de suas transações, portanto um cliente pode verificar que uma transação está no bloco. Consulte a [Wikipédia](https://en.wikipedia.org/wiki/Merkle_tree) para obter mais detalhes.

Com três folhas, o último hash sobe sem alterações. O verificador só precisa de um hash irmão e deve autenticar a raiz e o número de folhas. Armazenar os hashes intermediários em cache poupa trabalho nas provas seguintes. Confira o resultado da execução separadamente.

Na memória, `MerkleTree` marca os nós ausentes com `None`. Mesmo uma posição vazia ocupa memória. A árvore nunca substitui um nó ausente por um hash composto de zeros. Se ambos os filhos estiverem ausentes, o hash do nó pai não é calculado.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Experimentar na Taira {#try-it-on-taira}

Use as rotas do explorador para inspecionar blocos públicos recentes da Taira e status de transações sem uma conta de assinatura:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

O explorador escreve um hash como `hash:<HEX>#<CHECKSUM>`. A rota de detalhes recebe somente a parte hexadecimal, que também é o que a CLI e os SDKs exibem:

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Isso ainda é somente leitura. Enviar uma transação exige um envelope Norito assinado para a rede Taira, um pagamento de taxa e uma conta da Taira com fundos do faucet.

1. [Criar uma configuração de cliente da Taira](/pt/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [Derivar o ID da conta da Taira sem exibir um segredo](/pt/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [Resgatar XOR da rede de testes](/pt/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

Em seguida, envie uma transação pequena. `--fee-payer authority` indica que a conta que assina paga a taxa. A CLI pede uma cotação ao nó, assina a transação e aguarda até que ela seja aplicada:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

Consulte [Enviar e verificar transações](/pt/cookbook/submit-and-verify-transactions.md) para ver a receita completa.

## Transações offline {#offline-transactions}

O Iroha tem dois fluxos de trabalho de transações offline:

- A **assinatura offline** cria uma transação assinada normal enquanto o dispositivo de assinatura está desconectado. A transação não é processada até que um cliente online envie o envelope assinado ao Torii, portanto ela ainda precisa do ID de rede, da autoridade, das permissões, das taxas e do tempo de vida corretos.
- O **dinheiro offline Kagemusha** carrega dinheiro em uma carteira enquanto ela está online, permite que duas carteiras paguem uma à outra enquanto ambas estão offline e devolve o dinheiro ao livro-razão mais tarde. O livro-razão não pode ver um pagamento offline até que uma carteira volte a ficar online. Esse fluxo de trabalho está implementado, mas ainda não está qualificado para dinheiro real. Consulte [Pagar offline](/pt/blockchain/payments.md#pay-offline).

## Criar uma transação {#create-a-transaction}

Este é um exemplo de criação de uma nova transação com a instrução `Grant`. Nesta transação, Mouse concede a Alice o papel especificado (`role_id`). Consulte [o exemplo completo](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` vem da configuração do cliente. Em uma aplicação, use o cliente do [tutorial de Rust](/pt/guide/tutorials/rust.md), que também cota a taxa e envia a transação.
