---
translation_locale: pt
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Ativos fungíveis {#fungible-assets}

## Resultado {#outcome}

Crie seu próprio token. Inspecione as definições de ativo em uso na Taira; depois, registre, cunhe, transfira e queime um ativo em uma rede local gerada e confira os saldos. A receita usa IDs de definição de ativo canônicos em Base58 sem prefixo, aliases qualificados por domínio, IDs de conta I105 sem domínio e pagamento explícito da taxa.

## Pré-requisitos {#prerequisites}

- `curl`, `jq`, Node.js 24 e os binários atuais `iroha`, `kagami` e `musubi`.
- Acesso somente leitura à Taira.
- Para o passo a passo de gravação, uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md), com `./localnet/client.toml` e o Torii em `http://127.0.0.1:8080`.

## Passos {#steps}

### 1. Inspecionar definições da Taira sem um signatário {#_1-inspect-taira-definitions-without-a-signer}

As definições de ativos possuem um ID Base58 opaco, nome de exibição, política de emissão de ativos, escala numérica, alias opcional, proprietário, domínio ou espaço de dados proprietário opcional, política de saldo e quantidade total. O saldo concreto também inclui sua conta titular e escopo opcional de espaço de dados.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

Execute a forma em JavaScript com `node taira-assets.mjs`. Os IDs públicos de ativo são valores Base58 simples; um valor legível como `cookbook_credit#docs.universal` é um alias que é resolvido para um desses IDs.

### 2. Preparar a autoridade local e o destino {#_2-prepare-the-local-authority-and-destination}

Toda definição de ativo pertence a um domínio de propriedade de quem a cria. Adquira um domínio para a conta de cliente local:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Derive o ID da conta do cliente a partir da chave pública dele e, em seguida, crie uma segunda conta que recebe o ativo. Nenhuma chave privada é exibida.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Se você já executou outra receita nesta rede, pule os comandos `musubi`, `kagami` e `account register` e defina apenas as variáveis.

### 3. Registrar uma definição numérica {#_3-register-a-numeric-definition}

Um alias como `cookbook_credit#docs.universal` permite que as pessoas usem um nome legível em vez do ID em Base58. O proprietário de um domínio pode conceder a si mesmo a permissão para gerenciar aliases de ativo nesse domínio:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

A CLI só aceita o `payload` como [JSON canônico](/pt/blockchain/metadata.md#json-input-for-the-cli), sem espaços.

Registre a definição. A escala `2` permite dois dígitos fracionários; omitir `--mint-once` mantém a política padrão `Infinitely`.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

O ID é um exemplo para uma rede privada. Uma definição na Taira precisa de um ID próprio e de um domínio que a sua conta arrende nela. Em Rust, `AssetDefinitionId::derive_from_components(domain, name)` deriva um ID válido a partir do seu domínio e do nome do ativo.

### 4. Cunhar, transferir e queimar {#_4-mint-transfer-and-burn}

Todos os comandos de gravação selecionam explicitamente a autoridade como pagadora da taxa. A CLI cota a transação exata antes de assinar e aguarda por padrão.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Após a queima, espere um saldo de origem de `64.50`, um saldo de destino de `25.50` e uma quantidade total de `90.00`.

::: warning Limite de permissão

Na Taira, use `--fee-payer authority` para cada gravação; o CLI cota a taxa exata, no ativo de taxa da Taira, antes de assinar. O registro exige ser proprietário do `--domain` da definição, e um alias também precisa de `CanManageAssetDefinitionAlias`. A emissão exige ser proprietário da definição ou possuir `CanMintAssetWithDefinition` ou `CanMintAssetToAccount`; transferência e queima exigem autoridade sobre o saldo de origem. Uma conta financiada pelo serviço de financiamento da testnet não é automaticamente um emissor.

:::

## Verificar {#verify}

Leia os dois saldos concretos e, em seguida, a definição. Essas consultas do estado posterior são o critério de sucesso; um recibo de envio, por si só, não é. O último comando lista todos os titulares:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

As asserções da aplicação devem comparar os valores numéricos como decimais de ponto fixo, não como valores binários de ponto flutuante, e devem verificar o ID da definição, além da conta.

## Solução de problemas {#troubleshooting}

- Um ID que contém `#` é um alias ou um literal de saldo concreto, não um ID canônico de definição de ativo. Use o valor Base58 simples com `--definition` ou passe um alias vinculado com `--definition-alias`.
- Erros de `Scale` significam que uma quantidade tem mais dígitos fracionários do que a definição permite.
- Uma rejeição de `Mintability` significa que a política `Once`, `Not` ou `Limited(n)` esgotou ou proibiu a cunhagem. Não reescreva o histórico; use a política retornada pela consulta da definição.
- Por padrão, uma transferência para um ID de conta que não está registrado cria a conta. Uma rede pode desativar isso; por esse motivo, a etapa 2 registra primeiro o destino.
- `Can't register asset definition` significa que o signatário não é proprietário do domínio em `--domain`. Um erro sobre `CanManageAssetDefinitionAlias` significa que falta a concessão para o alias.
- Uma rejeição por causa da taxa ocorre antes que a instrução seja executada. Selecione o pagador e verifique o saldo de XOR dele.
- Se a definição local fixa já existir de uma execução anterior, inicie uma nova rede local gerada ou continue com o estado já existente. Nunca substitua o ID Base58 por uma string aleatória malformada.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Testes de integração do ciclo de vida de ativos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Exemplos em Rust de construção de ativos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Ativos](/pt/blockchain/assets.md)
- [Instruções](/pt/blockchain/instructions.md)
- [Tokens de permissão](/pt/reference/permissions.md)
- [JavaScript e TypeScript](/pt/guide/tutorials/javascript.md)
