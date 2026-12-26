---
translation_locale: pt
translation_source: /help/integration-issues.md
translation_source_hash: b3ecb5b9ce1023ac098f32f26548c34f1be91a36316dd9680f7f9633f4f3be65
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Solução de problemas de integração {#troubleshooting-integration-issues}

[Minha transação está parada](./overview.md#transaction-stuck) · [Meu saldo não mudou](./overview.md#balance-unchanged) · [A torneira da Taira falhou](./overview.md#faucet-failed)

## O cliente não consegue se conectar {#client-cannot-connect}

Verifique se a configuração do cliente aponta para o endereço do Torii do nó:

```toml
torii_url = "http://127.0.0.1:8080/"
```

Para verificações com a CLI, passe o mesmo arquivo explicitamente:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

Se o nó for executado em Docker ou Kubernetes, use o endereço do host ou do serviço que seja acessível a partir do processo do cliente. `127.0.0.1` dentro de um contêiner não é a máquina host.

::: details Verificações rápidas · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Use `/livez` somente para decidir se o processo responde. Use `/readyz` para a admissão de tráfego. Ele responde `Ready`, ou `503` com uma frase que indica o motivo.

:::

Para testes públicos na Taira, comece com uma sondagem não assinada do endpoint:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Se esses comandos falharem com erros `502`, de TLS, de DNS ou de timeout, corrija a conectividade da rede ou espere pelo endpoint público da rede de testes antes de depurar chaves de conta ou cargas úteis de transações.

**Verificar**

Execute as verificações no host do aplicativo. Corrija a URL, aguarde `Ready` e repita a leitura com o SDK.

## As transações são rejeitadas {#transactions-are-rejected}

A maioria das falhas de transação é causada por uma divergência de identidade ou de autorização:

- o cliente usa o `chain` ou o `network_id` de outra rede, por exemplo depois que você gerou uma nova rede local
- a conta não está registrada no gênesis nem por uma transação anterior
- a conta não tem o token de permissão ou o papel que o executor exige
- a conta não pode pagar a taxa da transação
- falta a um ID de domínio a qualificação do espaço de dados, como `domain.dataspace`

[As transações são rejeitadas](./overview.md#transaction-rejected)

## As consultas retornam resultados vazios {#queries-return-empty-results}

Resultados de consulta vazios nem sempre significam que a consulta falhou. Verifique se:

- a transação que deveria criar o objeto foi confirmada
- o ID do domínio, da definição de ativo ou da conta consultado é canônico
- a paginação ou os filtros não estão excluindo a linha esperada
- o cliente está conectado à rede pretendida, não a outra rede local

Para verificar domínios, comece com a consulta mais ampla:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

[Meu saldo não mudou](./overview.md#balance-unchanged)

## Os streams de eventos ou de blocos param antes do esperado {#event-or-block-streams-stop-early}

Os exemplos de streams de blocos e de eventos dependem dos endpoints de streaming do Torii. Verifique se o nó ainda está em execução e teste com um timeout:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` encerra a inscrição inteira após esse tempo, mesmo quando ainda estão chegando eventos. `ledger blocks` precisa de uma conta com a permissão `CanReadAllLedgerData`. O cliente gerado da rede local a tem.

[Os streams de eventos ou de blocos param antes do esperado](./overview.md#event-stream)

Para integrações HTTP, compare os caminhos dos seus endpoints com a [referência de endpoints do Torii](/pt/reference/torii-endpoints.md) atual.
