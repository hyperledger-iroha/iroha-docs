---
translation_locale: pt
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Configuração do cliente {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Os clientes da CLI e do SDK do Iroha usam configuração TOML. O repositório inclui o padrão atual em `defaults/client.toml`; as redes locais geradas também gravam um `client.toml` correspondente no diretório de saída.

::: details Modelo de configuração do cliente

<<< @/snippets/client.template.toml

:::

## Construir uma configuração de cliente {#build-a-client-configuration}

Escolha uma rede e baixe um modelo inicial. Substitua os espaços reservados em sua própria máquina. Verifique os identificadores de cadeia e rede com a operadora. Mantenha a chave privada em um arquivo separado.

<ClientTemplate />

## Campos principais {#core-fields}

No mínimo, uma configuração de cliente identifica a cadeia, a rede, o endpoint do Torii e a conta que assina:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` seleciona a cadeia à qual pertencem as transações enviadas.
- `network_id_file` indica o arquivo `genesis.expected_hash` que o Kagami grava ao lado do gênesis assinado. Para escrever o valor no próprio arquivo, use `network_id = "hash:..."`. Defina exatamente um dos dois. O ID da rede vem do bloco gênesis, portanto distingue duas redes que compartilham um ID de cadeia.
- `network_id` é a identidade da rede derivada da gênese, à qual toda solicitação assinada se vincula. Configure exatamente um dos campos `network_id` ou `network_id_file`; um nó anuncia o valor em `GET /v1/accounts/capabilities`.
- `torii_url` aponta para a API HTTP do Torii do nó.
- `[account].chain_discriminant` seleciona o prefixo de rede dos [endereços de conta I105](/pt/reference/i105.md). Para uma rede pública da SORA, você pode escrever `profile = "taira"` ou `profile = "minamoto"`.
- `[account].public_key` e sua chave privada assinam as transações. Defina exatamente um entre `private_key_file` e `private_key`. Um arquivo de chave deve ser um arquivo regular que somente seu proprietário possa ler.

Chaves desconhecidas são rejeitadas. Um ID de conta não tem domínio, portanto `[account]` não tem um campo `domain`.

A conta já deve existir na cadeia. Na rede local padrão, o manifesto do gênesis incluído cuida disso.

## Autenticação básica {#basic-authentication}

A seção opcional `[basic_auth]` adiciona um cabeçalho HTTP `Authorization` às requisições do cliente. Os nós do Iroha não interpretam essas credenciais diretamente; use-as quando o Torii estiver atrás de um proxy reverso, como o Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Configurações de transação {#transaction-settings}

O comportamento das transações é configurado na seção `[transaction]`:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` é o tempo de vida da transação em milissegundos.
- `status_timeout_ms` controla quanto tempo o cliente espera pelo status da transação.
- `nonce = true` pede ao cliente que inclua um nonce para que transações repetidas produzam hashes diferentes.

Os valores mostrados são os padrões. `time_to_live_ms` deve ser de pelo menos 1000, e `status_timeout_ms` não pode ser maior que `time_to_live_ms`.

A configuração não informa quem paga as taxas de transação. Com a CLI, escolha o pagador em cada comando que envia uma transação, por exemplo `--fee-payer authority`.

## Substituições por variáveis de ambiente {#environment-overrides}

O SDK e a CLI leem estas variáveis. Uma variável definida prevalece sobre o arquivo:

| Variável | Campo |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Configurações da fila do Connect {#connect-queue-settings}

A CLI `iroha` também lê uma seção opcional `[connect]` para o estado local da fila:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

A CLI usa esse diretório para inspecionar e exportar diagnósticos da fila do [Iroha Connect](/pt/cookbook/wallet-connect.md). O padrão é `~/.iroha/connect`. A seção pertence à CLI: um programa que carrega o mesmo arquivo com o SDK para Rust deve removê-la primeiro.

## Gerar configurações {#generating-configurations}

Para redes locais descartáveis, prefira o Kagami, porque ele grava configurações do Iroha 3, gênesis, scripts e um README compatíveis entre si:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Inicie os nós com `bash ./localnet/start.sh` e depois use o arquivo gerado `./localnet/client.toml` com a CLI:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Em uma rede de máquinas separadas, `kagami network create` grava um `client.toml` para a conta do operador. Consulte [Chaves para a implantação da rede](/pt/guide/configure/keys-for-network-deployment.md).
