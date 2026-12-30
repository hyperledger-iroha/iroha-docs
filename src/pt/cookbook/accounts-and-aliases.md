---
translation_locale: pt
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Contas e aliases {#accounts-and-aliases}

## Resultado {#outcome}

Trabalhe com segurança com IDs de conta I105 canônicos sem domínio e com aliases legíveis vinculados separadamente, como `treasury@payments.universal`. Você inspecionará contas da Taira, derivará seu próprio ID canônico e resolverá aliases. Em uma rede local, você também registrará uma segunda conta e dará um alias à sua.

## Pré-requisitos {#prerequisites}

- `curl`, `jq`, Python 3.11 ou posterior e a CLI `iroha` atual.
- Um `taira.client.toml` de [Conectar-se à Taira](./connect-to-taira.md) ao inspecionar sua própria conta.
- Uma conta provisionada pelo faucet da Taira ou pelo fluxo de cadastro governado da rede, antes de esperar que uma leitura específica da conta seja bem-sucedida.
- Para as etapas de gravação, a rede local de [Iniciar o Iroha](/pt/get-started/launch-iroha.md) e os binários `kagami` e `musubi`.

## Passos {#steps}

### 1. Inspecionar contas canônicas na Taira {#_1-inspect-canonical-accounts-on-taira}

A lista pública de contas sempre retorna IDs I105 canônicos. Os aliases são opcionais. Solicite-os com `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

Um ID obtido de `.id` é válido em campos de conta estritos. Não acrescente um domínio a ele. Um alias é uma chave de busca para o usuário, não outra identidade canônica.

### 2. Derivar e normalizar seu ID I105 da Taira {#_2-derive-and-normalize-your-taira-i105-id}

Leia somente a chave pública da configuração local. A mesma chave pública é codificada de forma diferente para perfis de redes públicas diferentes; portanto, selecione `taira` explicitamente.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

O valor normalizado deve ser idêntico a `TAIRA_ACCOUNT_ID`. O ID é um compromisso criptográfico com a chave pública: ele identifica a conta, mas não revela a chave.

### 3. Ler a conta e seus ativos {#_3-read-the-account-and-its-assets}

Depois que a conta for provisionada, consulte-a diretamente e liste uma página limitada de ativos. Aplique codificação de URL ao valor I105 antes de usá-lo em um caminho.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

`next_cursor` é `null` na última página. Caso contrário, passe-o de volta como `cursor`.

### 4. Consultar os aliases vinculados à conta {#_4-look-up-aliases-bound-to-the-account}

O resolvedor reverso aceita um ID de conta canônica exato. Linhas de espaço de dados público podem ser lidas sem cabeçalhos de assinatura de solicitação; espaços de dados restritos exigem uma solicitação assinada autorizada.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` é válido: uma conta não precisa de um alias. Quando existir um vínculo, resolva o alias exato totalmente qualificado e compare o ID de conta retornado:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Registrar uma conta em uma rede local {#_5-register-an-account-on-a-local-network}

O Kagami pode criar configurações de cliente com novas chaves. Este comando cria uma para `alice` em `./localnet/clients/alice.toml`. O diretório de saída deve ser novo ou estar vazio; portanto, use outro `--out-dir` quando criar mais configurações depois:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` é o prefixo de endereço de uma rede local gerada. Registrar um ID cuja chave privada foi descartada cria uma conta inutilizável; portanto, guarde `alice.toml` com as suas outras chaves locais.

### 6. Vincular um alias em uma rede local {#_6-bind-an-alias-on-a-local-network}

Um alias é um nome arrendado, como um domínio. Primeiro, adquira um domínio para contê-lo:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Em seguida, descreva o alias `treasury@docs.universal` para a conta do cliente. A proteção da cotação limita o aluguel e indica a política de preços que você aceita:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` é o ID da política de preços de aliases de conta. Planeje a mudança, confira o aluguel cotado e aplique o plano em até um minuto:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

O `account_id` resolvido é o valor de `OWNER`.

::: warning Limite de permissão

O faucet da Taira pode criar a conta de quem faz o resgate, mas isso não concede autoridade geral para registrar contas nem para gerenciar aliases. Registrar outra conta pode exigir `CanRegisterAccount`. Um alias também precisa de um arrendamento ativo e de autoridade sobre o seu domínio ou espaço de dados.

:::

## Verificar {#verify}

Comprove que a chave pública da configuração, a codificação I105 e o vínculo do alias convergem para um único ID de conta canônico:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Armazene IDs de conta canônicos. Use IDs canônicos para assinaturas, permissões e instruções de transação. Resolva um alias no limite da aplicação. Guarde o ID de conta canônico usado na operação.

## Solução de problemas {#troubleshooting}

- Um erro de análise ou de prefixo geralmente significa que um endereço foi codificado para outro perfil de rede. Normalize com `--profile taira` e rejeite divergências.
- Um `404` de conta significa que a conta ainda não existe. Conclua o resgate do faucet antes de enviar uma gravação.
- `total: 0` do resolvedor reverso significa que nenhum alias visível está vinculado; não é uma falha na busca da conta.
- `401` ou `403` de uma rota de alias indica um espaço de dados restrito ou permissão de resolução exata insuficiente. Não use busca por prefixo ampla como alternativa.
- Um valor legível `name@domain.dataspace` não é aceito em todos os lugares em que um ID I105 canônico é exigido. Resolva-o primeiro.
- Se o registro local da conta for bem-sucedido, mas a Taira o rejeitar, a diferença está na autorização. Obtenha `CanRegisterAccount`; não altere o ID da conta para contornar a validação.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Implementação do endereço de conta canônico no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Testes de fumaça dos endpoints de contas do Torii](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) e [testes das rotas de alias](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) no commit fixado
- [Contas](/pt/blockchain/accounts.md)
- [Aliases do modelo de dados](/pt/blockchain/data-model.md#aliases)
- [Convenções de nomenclatura](/pt/reference/naming.md)
- [Tokens de permissão](/pt/reference/permissions.md)
