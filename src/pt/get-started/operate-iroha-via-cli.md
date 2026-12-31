---
translation_locale: pt
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Operar o Iroha 3 pela CLI {#operate-iroha-3-via-cli}

O binário `iroha` é o cliente de linha de comando do Iroha 3. Use-o para consultar o estado do livro-razão, enviar transações e inspecionar endpoints de operador.

## 1. Pré-requisitos {#_1-prerequisites}

Primeiro, inicie uma rede local:

- [Iniciar o Iroha 3](./launch-iroha.md)

Os exemplos abaixo pressupõem que `iroha` está no seu `PATH` e usam a configuração de cliente gerada pela rede local criada em [Iniciar o Iroha 3](./launch-iroha.md):

```bash
./localnet/client.toml
```

## 2. Configuração básica da CLI {#_2-basic-cli-setup}

Mostre a ajuda de nível superior:

```bash
iroha --help
```

Cada grupo e cada comando tem sua própria ajuda, por exemplo `iroha ledger asset --help`. A CLI está organizada nestes grupos de comandos de nível superior:

| Grupo | Use-o para |
| --- | --- |
| `account` | contas, seus metadados, papéis, permissões e histórico |
| `ledger` | domínios, ativos, NFTs, papéis, parâmetros, contas multisig, blocos e eventos |
| `tx` | status de transações, lotes e auxiliares de transação |
| `explorer` | feeds do explorador com filtros e paginação |
| `trigger` | registrar, inspecionar e executar gatilhos |
| `contract` | código de contratos, aliases, chamadas, visualizações e depuração local |
| `app` | auxiliares da API de aplicações, como configuração de aliases e governança |
| `dataspace` | planejar, aplicar e verificar a definição de um espaço de dados |
| `ops` | diagnósticos de operador |
| `taira` | a rede de testes Taira: diagnósticos, faucet e cadastro |
| `tools` | conversão de endereços, auxiliares de chaves e outros utilitários para desenvolvedores |
| `offline`, `soracloud`, `sccp` | codificadores e relatórios offline, serviços de aplicações SoraCloud e transferências e provas entre cadeias da SORA |

As opções globais vêm antes do nome do grupo:

| Opção | Efeito |
| --- | --- |
| `--config <PATH>` | seleciona a configuração do cliente |
| `--fee-payer authority` | a conta que assina paga a taxa da transação; toda transação enviada precisa de um pagador da taxa explícito |
| `--output-format text` ou `json` | escolhe o formato de saída; o padrão é texto em um terminal e JSON em um pipe |
| `--machine` | modo de automação estrito: saída JSON e nenhuma configuração alternativa |

Para que um patrocinador pague, use `--fee-payer sponsor` com o `--fee-program` e a `--fee-program-revision` do patrocinador.

## 3. Experimentar a rede de testes pública Taira {#_3-try-the-public-taira-testnet}

Você pode experimentar verificações somente leitura na Taira antes de executar um nó local ou criar um signatário. Estes comandos usam rotas JSON públicas do Torii e não gastam XOR da rede de testes.

Verifique o status da Taira:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Liste os domínios visíveis para um leitor não autenticado:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Liste algumas definições de ativos e a oferta atual delas:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Se você tiver o binário `iroha` atual, execute o utilitário de diagnóstico da Taira:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Crie `taira.client.toml` somente quando estiver pronto para testar comandos assinados. Consulte [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md) para obter a configuração e [Obter XOR da rede de testes na Taira](/pt/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) para usar o faucet. Não execute comandos de escrita na Taira até que o faucet tenha enviado fundos para a conta.

Depois que o saldo estiver visível, envie uma pequena transação:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Comandos básicos do livro-razão {#_4-basic-ledger-commands}

Liste todos os domínios:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Os comandos de listagem compartilham as mesmas opções: `--filter`, `--sort`, `--select`, `--limit` e `--cursor`. Por exemplo, mostre as definições de ativos com apenas dois campos:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Leia o saldo de XOR da conta do cliente:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Envie uma transação ping simples:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Um comando que envia uma transação cota a taxa, assina, envia e aguarda até que a transação seja aplicada. O recibo contém o `hash` dela. Use-o para consultar a transação novamente:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Leia um bloco recente ou inscreva-se em eventos de bloco:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` exibe cada evento em Norito codificado em Base64. Para ler os eventos como JSON, use a [rota do stream de eventos](/pt/cookbook/stream-events.md).

### Criar um domínio {#create-a-domain}

Um domínio é um nome arrendado, por isso `ledger domain` não tem um comando `register`. A carteira do Musubi cota o aluguel de um ano, paga esse valor e registra o domínio na sua conta:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` copia o signatário para o armazenamento privado de carteiras do Musubi com o nome `local`. Sem `--wallet`, os dois comandos usam a carteira chamada `default`.

O cliente `iroha` pode fazer o mesmo a partir de uma intenção em JSON que você revisa antes. A [API do registrador SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) descreve a intenção. Aplique o plano em até um minuto ou crie-o novamente:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

A intenção fixa o ID do espaço de dados, a conta proprietária canônica, o prazo do arrendamento e a proteção da cotação atual. Não copie manualmente valores de proteção de outra rede.

## 5. Comandos de operador {#_5-operator-commands}

Os comandos de operador do consenso exigem uma chave aceita pelos validadores. Mantenha-a fora de `client.toml` e passe explicitamente o arquivo acessível apenas ao proprietário. O caminho deve ser absoluto. A rede local gerada inclui uma chave desse tipo:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Diagnósticos não autoritativos de fila, pipeline, eleição e pistas:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Pistas de consenso e o estado deste nó em cada uma delas:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Evidências registradas de comportamento indevido de validadores:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Alguns comandos de operador, como `ops sumeragi params`, também precisam de um nó com o [perfil de telemetria](/pt/reference/torii-endpoints.md#telemetry-profiles) `developer` ou `full`. A rede local gerada usa `extended`. Para ler os parâmetros da cadeia sem uma chave de operador, use:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Próximos passos {#_6-where-to-go-next}

- [Livro de receitas](/pt/cookbook/)
- [Tutoriais dos SDKs](/pt/guide/tutorials/)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Trabalhar com os binários do Iroha](/pt/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Para gravar a referência completa de comandos em um arquivo Markdown, execute:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
