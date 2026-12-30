---
translation_locale: pt
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# Explorar Taira {#explore-taira}

Inspecione a rede de teste pública em seu navegador. Comece com o exemplo offline ou solicite um instantâneo de Taira. Você não precisa de carteira, tokens ou instalação.

## Ler um bloco {#read-a-block}

A altura conta blocos. A fila conta as transações que aguardam para entrar em um bloco. Uma rede ociosa pode permanecer na mesma altura.

`peers` — O número de outros nós conectados a este nó.

<TairaExplorer />

## Ler um recibo {#read-a-receipt}

Combine o hash do recibo com o hash da sua carteira. O número do bloco informa onde a transação foi registrada. Um bloco pode conter transações rejeitadas, portanto verifique também o resultado individual.

- `authority` — A conta que autorizou a transação.
- `status` — O resultado registrado no bloco. Compare as duas transações no bloco de exemplo. Apenas uma foi concluída com sucesso.

A pesquisa envia apenas um hash de transação pública para Taira. Nunca insira uma chave privada. Se faltar um recibo, verifique a rede e verifique o mesmo hash novamente mais tarde.

## Experimente você mesmo {#try-it-yourself}

[Pratique um pagamento de carteira](/pt/get-started/using-iroha.md)

[Leia dados públicos com código](/pt/cookbook/query-ledger-state.md)

[Crie e financie uma conta de teste](/pt/cookbook/connect-to-taira.md)
