---
translation_locale: pt
translation_source: /cookbook/index.md
translation_source_hash: 1fc8744cf7d610659380c2922cd158e0a41ab88ee955976d9eb3c0a04bd593f5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Livro de receitas de aplicações do Iroha 3 {#iroha-3-application-cookbook}

Desenvolva com o Iroha 3 usando receitas pequenas e verificáveis. As leituras usam a rede de testes pública Taira. A maioria das gravações é executada em uma rede local que você gera na sua própria máquina, na qual a conta do cliente tem fundos e a maioria das permissões necessárias. Os comandos usam IDs de conta I105, seleção explícita da taxa e o comportamento registrado no commit [`a75648058b70af6a961af0570ed8142520aeca8b`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b) do Iroha.

Comece por [Iniciar o Iroha](/pt/get-started/launch-iroha.md) para obter uma rede local e o `./localnet/client.toml` dela. Para enviar transações à rede de testes, siga [Conectar-se à Taira](./connect-to-taira.md), que cria `taira.client.toml`.

## Níveis de acesso {#access-levels}

- **Leitura pública** — é executada na Taira sem um signatário.
- **Gravação na Taira** — precisa de uma conta na Taira com fundos do faucet.
- **Rede local** — é executada em uma rede local gerada. Os mesmos comandos funcionam na Taira quando a sua conta detém o domínio, a permissão ou o saldo que a receita indica; o sucesso local não confere autoridade na Taira.

Nenhuma receita deste livro envia uma gravação à Minamoto.

## Iniciar e enviar {#start-and-submit}

| Receita | Nível de acesso | O que você obtém ao final |
| --------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| [Conectar-se à Taira](./connect-to-taira.md) | Gravação na Taira | Uma conta I105 com fundos e uma transação de teste aplicada |
| [Enviar e verificar transações](./submit-and-verify-transactions.md) | Gravação na Taira | Uma transação cotada, o resultado terminal do pipeline e o recibo armazenado |

## Estado do livro-razão {#ledger-state}

| Receita | Nível de acesso | O que você obtém ao final |
| ------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| [Contas e aliases](./accounts-and-aliases.md) | Leitura pública, depois rede local | Uma conta I105 e um alias legível que pode ser resolvido |
| [Ativos fungíveis](./fungible-assets.md) | Leitura pública, depois rede local | Uma definição registrada, um saldo cunhado e uma transferência verificada |
| [NFTs](./nfts.md) | Leitura pública, depois rede local | Um NFT registrado, a propriedade transferida e a consulta do estado posterior |
| [Metadados](./metadata.md) | Leitura pública, depois gravação na Taira | Uma gravação de metadados seguida de uma leitura exata |
| [Consultar o estado do livro-razão](./query-ledger-state.md) | Leitura pública | Resultados paginados e filtrados sem nenhuma gravação |

## Acesso e automação {#access-and-automation}

| Receita | Nível de acesso | O que você obtém ao final |
| --------------------------------------------------- | ------------- | --------------------------------------------------------------------- |
| [Permissões e papéis](./permissions-and-roles.md) | Rede local | Uma permissão com escopo definido usada por outra conta e depois reunida em um papel |
| [Receber eventos em tempo real](./stream-events.md) | Leitura pública | Um consumidor SSE que se reconecta e reconcilia o estado após uma desconexão |
| [Gatilhos](./triggers.md) | Rede local | Um gatilho por chamada, o recibo da execução e o evento de conclusão |
| [Multisig](./multisig.md) | Rede local | Uma conta multisig ponderada e uma proposta aprovada pelo quórum |

## Padrões de aplicação {#application-patterns}

| Receita | Nível de acesso | O que você obtém ao final |
| --------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| [Contratos inteligentes](./smart-contracts.md) | Rede local, depois gravação na Taira | Um contrato Kotodama testado, sua implantação e uma chamada de contrato |
| [Wallet Connect](./wallet-connect.md) | Rede local | Uma transferência de ativo aprovada pela carteira e o hash da transação |
| [Escrow nativo](./native-escrow.md) | Rede local | Um bloqueio nativo ou um escrow de mercado com o estado final consultado |

## Interfaces de exemplo verificadas {#verified-example-surfaces}

As marcas abaixo descrevem os exemplos de cada receita, não todos os SDKs que podem acessar o recurso.

| Receita | HTTP / curl | CLI | Rust | JavaScript | Python | Kotodama |
| --------------------- | :---------: | :-: | :--: | :--------: | :----: | :------: |
| Conectar-se à Taira | ✓ | ✓ | — | — | — | — |
| Enviar e verificar | ✓ | ✓ | — | — | — | — |
| Contas e aliases | ✓ | ✓ | — | — | — | — |
| Ativos fungíveis | ✓ | ✓ | — | ✓ | — | — |
| NFTs | ✓ | ✓ | — | — | — | ✓ |
| Metadados | ✓ | ✓ | — | — | — | — |
| Consultar o estado do livro-razão | ✓ | ✓ | ✓ | ✓ | — | — |
| Permissões e papéis | — | ✓ | ✓ | — | — | — |
| Receber eventos em tempo real | ✓ | ✓ | — | ✓ | — | — |
| Gatilhos | — | ✓ | ✓ | — | — | — |
| Multisig | — | ✓ | ✓ | — | — | — |
| Contratos inteligentes | — | ✓ | — | — | — | ✓ |
| Wallet Connect | — | ✓ | ✓ | ✓ | — | — |
| Escrow nativo | — | — | ✓ | ✓ | ✓ | ✓ |

Cada receita contém links para orientações de arquitetura de produção, operações, SDK e API. A própria receita mostra um único caminho bem-sucedido. Ela também inclui as verificações necessárias para comprovar o resultado.
