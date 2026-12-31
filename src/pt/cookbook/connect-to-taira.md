---
translation_locale: pt
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+claude-opus-5-5
---

# Conectar-se à Taira {#connect-to-taira}

## Resultado {#outcome}

Confirme que a Taira está acessível, derive o ID de conta I105 canônico de uma configuração de cliente local, adicione XOR da rede de testes à conta signatária e envie uma transação de teste com a taxa cotada. Esta receita nunca envia uma gravação à Minamoto.

## Pré-requisitos {#prerequisites}

- `curl`, `jq` e os binários `iroha` e `kagami` de [Instalar o Iroha 3](/pt/get-started/install-iroha.md).
- Um `taira.client.toml` criado com a cadeia, o ID da rede, o endpoint e o perfil de conta da Taira e uma chave dedicada da rede de testes. Siga [Criar uma configuração de cliente da Taira](/pt/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) e mantenha o arquivo e a chave dele fora do controle de versão.

## Passos {#steps}

### 1. Distinguir entre processo ativo e nó pronto {#_1-separate-liveness-from-readiness}

`/livez` e `/readyz` são sondagens em texto simples, e `/status` retorna JSON. Um nó em execução pode retornar legitimamente `503` em `/readyz` quando ainda não consegue participar do consenso.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

Use `/livez` apenas para decidir se o processo responde. Use `/readyz` para admissão de tráfego. Seu `503` é um envelope de erro `service_unavailable` sem detalhes do bloqueador, então execute os diagnósticos abaixo antes de tratá-lo como uma interrupção.

### 2. Executar os diagnósticos públicos {#_2-run-the-public-diagnostics}

Esta verificação é somente leitura e não carrega a configuração do signatário:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Não prossiga para uma gravação quando o diagnóstico informar uma falha grave de DNS, TLS, cadeia ou endpoint. Uma fila pública saturada é transitória; aguarde e tente novamente com uma política limitada.

### 3. Derivar o ID da conta da Taira sem exibir um segredo {#_3-derive-the-taira-account-id-without-printing-a-secret}

Leia somente a chave pública na configuração e, em seguida, codifique-a com o perfil I105 da Taira. Um ID de conta não contém um domínio.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

A saída é um endereço I105 canônico sem domínio. Nomes como `wallet@payments.universal` são aliases e devem ser resolvidos antes de serem usados em campos de conta estritos.

### 4. Resgatar XOR da rede de testes {#_4-claim-testnet-xor}

A Taira cobra as taxas em XOR (`xor#universal`). Leia a política do faucet, prepare um resgate assinado e envie-o. O faucet cria a sua conta se ela não existir e paga as taxas do resgate.

A política do serviço de financiamento da testnet indica a definição atual do ativo de taxa. Mantenha seu ID Base58 em vez de copiar um ID de outra rede ou de uma execução antiga. A política é composta de dados de descoberta não assinados, então a automação deve fixar o emissor, a definição de ativo e a quantidade que espera em vez de confiar em cada resposta.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` resolve o desafio de prova de trabalho do faucet e salva o resgate assinado em um novo diretório. `submit` o envia e aguarda o resultado. Em seguida, leia o saldo:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` seguido de `musubi wallet fund` faz o mesmo trabalho em dois comandos, com uma chave que o Musubi gerencia.

## Verificar {#verify}

Envie uma instrução de log, guarde o recibo JSON e aguarde a finalidade Applied. A escolha explícita de `--fee-payer authority` faz parte do que você assina, e a CLI obtém uma cotação exata da taxa antes de assinar. A omissão de `--no-wait` faz o envio aguardar a confirmação; a leitura explícita do status comprova o estado final do pipeline.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

O último comando só é bem-sucedido depois que a transação atinge o estado terminal `Applied`. Guarde o hash nas evidências de teste; nunca armazene com ele a chave privada nem a configuração completa do cliente.

## Solução de problemas {#troubleshooting}

- `/livez`, `/health` e `/readyz` retornam `406` quando solicitados apenas por JSON, porque respondem em `text/plain`. Envie os cabeçalhos `Accept` mostrados acima.
- `/readyz` pode retornar `503` enquanto `/livez` e `/status` funcionam. Aguarde o nó; gerar novas chaves não mudará a prontidão dele.
- Um `502` ou tempo limite do dispensador durante `submit` deixa o resultado da reivindicação desconhecido: execute `taira account faucet resume` com a mesma configuração e o mesmo diário em vez de preparar outra reivindicação. Uma âncora de prova de trabalho obsoleta faz `prepare` falhar; prepare novamente em um novo diretório de diário.
- Um erro de ID da rede significa que a Taira foi reinicializada ou que a configuração é para outra rede. Compare `network_id` com o valor que o operador publica.
- Um erro de prefixo I105 significa que a chave pública foi codificada com o perfil errado. Execute novamente `iroha tools address convert --profile taira`.
- A rejeição de uma cotação de taxa geralmente indica que a conta com autoridade não tem fundos ou que o `network_id` configurado não é o da Taira. A ausência de `--fee-payer`, ou uma chave de taxa como `gas_asset_id` em `--metadata`, falha localmente antes da cotação.
- O registro, a cunhagem ou o gerenciamento de namespace ainda podem ser rejeitados depois que este teste for bem-sucedido. Essas operações exigem permissões separadas no ambiente de execução; ensaie-as na rede local gerada quando o acesso à Taira não tiver sido concedido.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Diagnósticos do CLI Taira e origem canário](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) e [comandos do serviço de financiamento da testnet](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs) no commit fixado
- [Código-fonte da seleção explícita de taxas e do envio pela CLI no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Guia de contas e do faucet da Taira](/pt/get-started/sora-nexus-dataspaces.md)
- [Configuração do cliente](/pt/guide/configure/client-configuration.md)
- [Transações](/pt/blockchain/transactions.md)
