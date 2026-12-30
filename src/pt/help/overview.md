---
translation_locale: pt
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Solução de problemas {#troubleshooting}

Use a URL e a configuração do cliente da mesma rede. Substitua os valores entre `<…>`.

[Meu pagamento chegou?](/pt/get-started/using-iroha.md#did-my-payment-arrive) · [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md) · [Guias de operação (runbooks)](/pt/guide/best-practices/operations.md#runbooks) · [Obter suporte](./index.md#community)

<DiagnosticGuide />

## Minha transação está parada {#transaction-stuck}

Se o envio atingir o timeout depois de retornar um hash, consulte esse hash antes de montar outra transação. Um reenvio às cegas cria uma nova carga útil cotada e assinada.

::: details Verificações rápidas · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

O último comando só é bem-sucedido depois que a transação atinge o estado terminal `Applied`. Guarde o hash nas evidências de teste; nunca armazene com ele a chave privada nem a configuração completa do cliente.

:::

O HTTP `202` ou um status de fila comprova somente a admissão. Continue consultando o status tipado até Applied, Rejected, Expired ou o timeout limitado.

[Enviar e verificar transações](/pt/cookbook/submit-and-verify-transactions.md#verify)

## As transações são rejeitadas {#transaction-rejected}

`Rejected` indica que a execução falhou. Leia o motivo antes de alterar a instrução, as permissões, o pagamento das taxas ou o estado do qual a instrução depende.

::: details Verificações rápidas · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Uma cotação da taxa pode ser rejeitada antes da assinatura. Verifique `--fee-payer authority`, o saldo de XOR da autoridade e o ID da rede.

:::

**Verificar**

Corrija a causa informada. Se uma nova tentativa for autorizada, verifique se o novo hash chega a `Applied`.

[As transações são rejeitadas](./integration-issues.md#transactions-are-rejected)

## Meu saldo não mudou {#balance-unchanged}

Confira a rede, o destinatário e o ativo. Após `Applied`, compare o saldo com o valor esperado. Este exemplo consulta XOR.

::: details Verificações rápidas · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Um `404` do explorador logo após Applied pode significar que o nó que você acessou está um bloco atrás. Repita a leitura; não reenvie a transação.

[As consultas retornam resultados vazios](./integration-issues.md#queries-return-empty-results)

## O SDK não se conecta {#sdk-connection}

Execute as verificações no host do aplicativo. Corrija a URL, aguarde `Ready` e repita a leitura com o SDK.

::: details Verificações rápidas · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Use `/livez` somente para decidir se o processo responde. Use `/readyz` para a admissão de tráfego. Ele responde `Ready`, ou `503` com um erro `service_unavailable` que não informa o motivo. Se você receber `503`, leia `/status` e o log do nó.

:::

Se o nó for executado em Docker ou Kubernetes, use o endereço do host ou do serviço que seja acessível a partir do processo do cliente. `127.0.0.1` dentro de um contêiner não é a máquina host.

[O cliente não consegue se conectar](./integration-issues.md#client-cannot-connect)

## A torneira da Taira falhou {#faucet-failed}

Um `503` do faucet com o código `account_faucet_disabled` significa que esta implantação não tem faucet. Em caso de `502` ou timeout, aguarde a recuperação do serviço. Se `submit` foi interrompido, continue o resgate existente com `taira account faucet resume --journal ./taira-faucet-journal` antes de preparar outro.

::: details Verificações rápidas · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

A política identifica o emissor, o ativo e a quantidade. Depois de executar `prepare` e `submit`, confira se o saldo reflete o valor solicitado.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Resgatar XOR da rede de testes](/pt/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Os streams de eventos ou de blocos param antes do esperado {#event-stream}

Um evento `stream_error` indica que o servidor detectou atraso ou outra condição terminal do stream. O Torii envia esse evento uma vez e fecha o stream.

::: details Verificações rápidas · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Solicite um stream de eventos, com JSON como alternativa para respostas de erro. Desabilite o buffer do curl. O comando termina após 15 segundos; receber apenas comentários de heartbeat durante um período sem atividade é válido.

:::

Não envie `Last-Event-ID`. O endpoint SSE do Torii é um stream em tempo real distribuído a todos os inscritos, não um log para reenviar eventos passados, e rejeita solicitações de reenvio.

Abra um novo fluxo e consulte o estado atual do livro-razão para cobrir a lacuna. Compare o próximo evento com uma leitura direta do mesmo objeto.

[Receber eventos em tempo real](/pt/cookbook/stream-events.md#verify)

## Meu nó não produz blocos {#no-blocks}

`blocks` é a altura do livro-razão, `peers` conta os nós conectados e `queue_size` conta as transações que estão aguardando. Os validadores não criam blocos vazios, então é normal que a altura não mude em uma rede ociosa.

::: details Verificações rápidas · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Se houver trabalho na fila e a altura parar em todos os nós, verifique o quórum e restabeleça a conectividade. Acione a equipe de plantão se as confirmações não forem retomadas.

[Consenso parado](/pt/guide/best-practices/operations.md#stalled-consensus) · [Saturação da fila](/pt/guide/best-practices/operations.md#queue-saturation) · [Uma rede nova não cria blocos](./deployment-issues.md#new-network-creates-no-blocks)

## Verificar as chaves {#check-the-keys}

`iroha3d --config <file> --check-config` informa uma chave privada que não corresponde a `public_key`.

::: details Verificações rápidas · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Valida a configuração resolvida e o material de gênesis disponível e, em seguida, encerra sem vincular sockets de rede. O daemon exibe `Ready` quando a configuração e o gênesis são válidos, ou `Pending` quando a configuração é válida, mas o bloco gênesis não está disponível localmente. Assim como em uma inicialização real, uma identidade ausente de transporte SoraNet ou de streaming é criada antes.

:::

- [`public_key`](/pt/reference/peer-config/params.md#param-public-key) e a chave no arquivo `secrets/validator.key` do nó
- [`trusted_peers`](/pt/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/pt/reference/peer-config/params.md#param-trusted-peers-pop), que deve conter uma prova de posse para cada validador

[Solução de problemas de configuração](./configuration-issues.md)
