---
translation_locale: pt
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Enviar e verificar transações {#submit-and-verify-transactions}

## Resultado {#outcome}

Faça a verificação prévia de uma transação na Taira, aceite uma cotação exata da taxa, assine-a e envie-a, aguarde a finalidade Applied e verifique a transação confirmada pelo hash.

<FlowScene name="feeQuote">

1. O cliente envia a transação não assinada ao Torii e pede uma cotação da taxa.
2. O Torii retorna a taxa exata.
3. O cliente adiciona a cotação à transação e a assina.
4. O cliente envia a transação assinada uma única vez.
5. Os validadores a confirmam em um bloco.
6. O cliente consulta o status até ler `Applied`.

</FlowScene>

## Pré-requisitos {#prerequisites}

- Um `taira.client.toml` com fundos e o `TAIRA_ACCOUNT_ID` produzidos em [Conectar-se à Taira](./connect-to-taira.md).
- A CLI `iroha` atual e `jq`.
- Um signatário descartável da Taira. Não reutilize a chave dele nem estes comandos de gravação na Minamoto.

## Passos {#steps}

### 1. Verificar previamente o endpoint, a autoridade e o saldo para a taxa {#_1-preflight-the-endpoint-authority-and-fee-balance}

Leia primeiro o snapshot da fila e, em seguida, comprove que o saldo da autoridade para a taxa está visível.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Pare se a conta ou o saldo para a taxa não existir. Uma instrução válida não pode passar pela admissão de taxas quando a autoridade dela não pode pagar.

### 2. Cotar, assinar e enviar uma única vez {#_2-quote-sign-and-submit-once}

A CLI envia a carga útil exata e não assinada para obter uma cotação da taxa, vincula à transação a intenção de pagamento aceita, assina e envia. O modo JSON retorna juntos o hash da transação, a transação assinada e a cotação aceita.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Não use `--no-wait` nesta receita. O comando aguarda a confirmação antes de gravar um recibo de sucesso.

### 3. Aguardar o estado terminal do pipeline {#_3-wait-for-terminal-pipeline-state}

Use o utilitário tipado de status em vez de deduzir o sucesso da aceitação HTTP ou da admissão na fila. Com `--wait`, o comando consulta toda a rede e só é bem-sucedido quando a transação está Applied.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` e `Expired` são falhas terminais, não estados de sucesso que permitam uma nova tentativa. Registre o motivo antes de alterar ou montar novamente a transação.

### 4. Ler a transação armazenada {#_4-read-the-stored-transaction}

O status do pipeline responde se o processamento terminou. Uma consulta da transação verifica que a transação admitida está armazenada com o mesmo hash.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

O explorador é uma segunda visualização, somente leitura, da mesma transação. Ele escreve o hash em letras maiúsculas com uma soma de verificação, como `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Para enviar suas próprias instruções, passe um array JSON delas por pipe a `tx stdin`. Qualquer comando de gravação da CLI exibe suas instruções em vez de enviá-las quando você adiciona `--emit-instructions`, e `--stdin-instructions` coloca as instruções recebidas por pipe antes das instruções do próprio comando. Este exemplo envia duas instruções em uma única transação atômica:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Para uma instrução que altera o estado, termine com uma consulta do objeto alterado. As receitas [Metadados](./metadata.md), [Ativos fungíveis](./fungible-assets.md) e [NFTs](./nfts.md) incluem essas leituras do estado posterior.

## Verificar {#verify}

Verifique se todos os três registros concordam com o mesmo hash criptográfico e se o explorador relata `Committed` em vez de `Rejected`:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Guarde o recibo de envio e o status definitivo como evidência de teste. Eles contêm material público da transação, não a chave de assinatura.

## Solução de problemas {#troubleshooting}

- O HTTP `202` ou um status de fila comprova somente a admissão. Continue consultando o status tipado até Applied, Rejected, Expired ou o timeout limitado.
- Se o envio atingir o timeout depois de retornar um hash, consulte esse hash antes de montar outra transação. Um reenvio às cegas cria uma nova carga útil cotada e assinada.
- Para um pagamento que não deve ser enviado duas vezes, assine-o com `tx prepare --journal <DIR> < instructions.json` e, em seguida, envie-o com `tx submit --journal <DIR>`. Após uma interrupção, `tx resume` acompanha a mesma transação assinada e nunca envia uma nova.
- Uma cotação da taxa pode ser rejeitada antes da assinatura. Verifique `--fee-payer authority`, o saldo de XOR da autoridade e o ID da rede.
- `Rejected` geralmente indica um problema de validação da instrução, de permissões, de taxas ou de estado desatualizado. É uma evidência confirmada de uma execução com falha e não deve ser reclassificada como uma nova tentativa de transporte.
- Um `404` do explorador logo após Applied pode significar que o nó que você acessou está um bloco atrás. Repita a leitura; não reenvie a transação.
- Se uma instrução privilegiada funcionar em uma rede local gerada, mas a Taira a rejeitar, obtenha a permissão exata da Taira ou a atribuição do namespace governado. O resultado local não concede autoridade na rede pública.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Implementação do envio de transações e da cotação de taxas no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Implementação e testes da confirmação de transações no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Transações](/pt/blockchain/transactions.md)
- [Guia da CLI](/pt/get-started/operate-iroha-via-cli.md)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
