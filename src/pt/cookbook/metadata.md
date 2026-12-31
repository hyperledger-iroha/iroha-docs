---
translation_locale: pt
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Metadados {#metadata}

## Resultado {#outcome}

Leia metadados na Taira, defina e verifique um valor de metadados de conta com uma transação que paga a taxa explicitamente e remova o valor em seguida. Os metadados são um pequeno mapa de valores JSON armazenado em uma conta, um domínio, uma definição de ativo, um NFT ou um gatilho.

## Pré-requisitos {#prerequisites}

- `curl`, `jq`, Python 3.11 ou posterior e a CLI `iroha` atual.
- Um `taira.client.toml` com fundos, obtido em [Conectar-se à Taira](./connect-to-taira.md).
- Autoridade sobre os metadados da conta de destino. O exemplo tem como alvo a própria autoridade configurada; outra conta exige uma permissão exata.

## Passos {#steps}

### 1. Ler metadados sem um signatário {#_1-read-metadata-without-a-signer}

Os metadados são um mapa verificado de `Name` para JSON. Mapas vazios e uma saída filtrada vazia são resultados válidos.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Use metadados para campos pequenos de descrição ou de indexação. Mantenha cargas úteis grandes fora do livro-razão e, em vez delas, armazene um digest, um URI ou uma referência do SoraFS.

### 2. Derivar a conta-alvo {#_2-derive-the-target-account}

Leia somente a chave pública na configuração da Taira e converta-a para a forma I105 canônica sem domínio.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Definir um valor JSON {#_3-set-one-json-value}

O JSON lido da entrada padrão se torna o valor `cookbook_profile` da conta. Ele deve ser [JSON canônico](/pt/blockchain/metadata.md#json-input-for-the-cli): chaves ordenadas, sem espaços e sem quebra de linha no final. A opção global `--metadata <PATH>` é diferente: ela anexa um mapa à própria transação, não à conta.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

O CLI cota a taxa exata, no ativo de taxa da Taira, antes de assinar; depois envia a transação e aguarda a finalização aplicada antes de retornar.

::: warning Limite de permissão

O executor da rede decide quem pode alterar cada objeto. Atualizar outra conta normalmente exige `CanModifyAccountMetadata`; domínios, definições de ativo, NFTs e gatilhos têm suas próprias permissões de metadados específicas para cada alvo. Para ensaiar localmente, execute os mesmos comandos com `./localnet/client.toml` e o ID I105 canônico dessa conta.

:::

### 4. Remover a chave {#_4-remove-the-key}

Primeiro, leia o valor confirmado; depois, envie uma transação de remoção separada.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Em aplicações Python, os construtores tipados correspondentes são `Instruction.set_account_key_value` e `Instruction.remove_account_key_value`; envie-os com o utilitário de espera do [tutorial de Python](/pt/guide/tutorials/python.md#shared-setup).

## Verificar {#verify}

Após a transação de definição, `meta get` deve retornar o objeto com `version: 1`. Após a remoção, uma busca direta não deve mais retornar um valor:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

A leitura separada da conta distingue uma chave de metadados ausente de uma falha de rede ou de conta. O código de produção também deve verificar o valor JSON inteiro após defini-lo.

## Solução de problemas {#troubleshooting}

- A entrada padrão deve conter um único valor JSON válido. As strings precisam das aspas do JSON; objetos e arrays devem estar bem formados.
- As chaves de metadados são valores `Name` e diferenciam maiúsculas de minúsculas após a análise. Mantenha um vocabulário estável de chaves em vez de criar chaves versionadas a cada mudança de esquema.
- `--metadata` define metadados de transação; não define metadados de objetos do livro-razão. Para estes, use o subcomando `meta set` da entidade.
- Um valor antigo logo após uma gravação pode significar que a leitura chegou a um nó que está um bloco atrás. Repita a consulta antes de reenviar.
- Uma rejeição de permissão identifica o objeto de destino e o limite de autoridade. Ensaie localmente ou solicite o token exato; não mova dados privados da aplicação para um campo de metadados público a fim de evitar o controle de acesso.
- Nunca armazene chaves privadas, identificadores pessoais brutos, tokens de acesso ou documentos grandes nos metadados.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Testes de integração de consultas de metadados no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Construtores de transações do SDK para Python no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Metadados](/pt/blockchain/metadata.md)
- [Metadados e opções de armazenamento no livro-razão](/pt/guide/configure/metadata-and-store-assets.md)
- [Referência de instruções](/pt/reference/instructions.md)
- [Tokens de permissão](/pt/reference/permissions.md)
