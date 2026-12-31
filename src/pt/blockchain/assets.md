---
translation_locale: pt
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Ativos {#assets}

Um ativo do Iroha é um saldo numérico mantido por uma conta. Cada saldo concreto aponta para uma `AssetDefinition`, e a definição descreve como esse ativo pode ser nomeado, cunhado, exibido e particionado.

## Definição de ativo {#asset-definition}

Uma `AssetDefinition` contém:

- `id`: o endereço canônico da definição de ativo
- `name`: um nome de exibição legível
- `description`: uma descrição legível opcional
- `alias`: um alias opcional na forma `<name>#<domain>.<dataspace>` ou `<name>#<dataspace>`
- `spec`: a precisão numérica e as restrições dos saldos
- `mintable`: a política de cunhagem
- `logo`: um URI opcional do `SoraFS`
- `metadata`: metadados arbitrários de chave e valor
- `balance_scope_policy`: se os saldos são globais ou restritos ao espaço de dados
- `owning_domain`: o domínio ao qual a definição pertence, se houver
- `owned_by`: a conta que registrou a definição ou é proprietária dela
- `total_quantity`: a quantidade total emitida
- `confidential_policy`: a política para operações com o ativo blindado

Os IDs das definições de ativos são endereços opacos canônicos. Quando uma definição é construída a partir de um domínio e um nome, o Iroha pode manter essa projeção de domínio/nome para a UX e as consultas, mas a forma textual canônica é o endereço gerado.

## Saldo de ativo {#asset-balance}

Um `Asset` contém:

- `id`: um `AssetId`, que combina a definição de ativo, a conta titular e o escopo opcional do saldo
- `value`: um saldo `Quantity`, que não pode ser negativo

A conta do titular é canônica e sem domínio. A definição do ativo pode ser projetada sob um domínio qualificado por espaço de dados, por exemplo `payments.universal`.

A conta que registra a definição do ativo é sua primeira proprietária. No bloco gênese, atribua a definição à tesouraria e o domínio a um custodiante. Após a gênese, a tesouraria mantém a autoridade de emissão. Transferir o domínio não concede direitos de emissão nem movimenta os saldos dos clientes.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Política de cunhagem {#mintability}

As definições de ativos aceitam estes modos de cunhagem:

| Modo | Significado |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Oferta elástica. O ativo pode ser cunhado e queimado repetidamente. |
| `Once` | Token de oferta fixa. Pode ser cunhado uma vez e depois queimado. |
| `Not` | Token de oferta fixa que pode ser queimado, mas não cunhado novamente. |
| `Limited(n)` | A política permite emitir novas unidades do ativo em um número limitado de operações adicionais. |

Use `Infinitely` para ativos elásticos normais e `Once` ou `Limited(n)` para ativos de oferta fixa ou limitada. Não use `Not` como política inicial, a menos que a oferta do ativo já esteja estabelecida.

## Escopo do saldo {#balance-scope}

A `balance_scope_policy` controla como os saldos são agrupados:

- `Global`: um único grupo de saldo por conta e definição de ativo
- `DataspaceRestricted`: os saldos são particionados por contexto de espaço de dados

Saldos restritos por espaço de dados são úteis quando a mesma definição de ativo é usada em vários espaços de dados do SORA Nexus, mas os saldos devem permanecer isolados.

## Experimentar na Taira {#try-it-on-taira}

Estas chamadas somente leitura mostram definições de ativos reais na rede de testes pública Taira:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Encontre a definição atual do ativo XOR usado nas taxas da Taira:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Procure definições que contenham metadados:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Os três exemplos são leituras. Para emitir, queimar ou transferir ativos em Taira, use uma conta financiada pelo faucet e o fluxo protegido em [Desenvolver na SORA Nexus com Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md).

Para um exemplo de ativo com pagamento de taxas em Taira, primeiro financie a conta signatária por meio do fluxo preparado do faucet em [Obter XOR de testnet em Taira](/pt/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). Em seguida, passe `--fee-payer authority` nos comandos `ledger asset mint`, `ledger asset burn` e `ledger asset transfer`; a CLI informa a cotação exata da taxa, no ativo de taxas de Taira, antes de assinar:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Instruções {#instructions}

Os ativos podem ser registrados, cunhados, queimados e transferidos com as Instruções Especiais do Iroha:

- [`Register` e `Unregister`](/pt/blockchain/instructions.md#un-register)
- [`Mint` e `Burn`](/pt/blockchain/instructions.md#mint-burn)
- [`Transfer`](/pt/blockchain/instructions.md#transfer)
- [`SetKeyValue` e `RemoveKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Estas regras se aplicam por padrão:

| Ação | Quem pode executá-la | Tokens para outras contas |
| --- | --- | --- |
| Registrar uma definição em um domínio | Proprietário do domínio | Nenhum |
| Cunhar | Proprietário da definição | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Queimar | Titular do saldo ou proprietário da definição | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Transferir um saldo | Titular do saldo | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

O proprietário da definição também pode impor restrições às contas: bloquear transferências, limitar o valor de saída em um período ou limitar um saldo. Consulte [Controles de transferência de ativos](/pt/blockchain/financial-instruments.md#asset-transfer-controls).

Consulte também:

- [Guia da CLI](/pt/get-started/operate-iroha-via-cli.md)
- [Tutorial de Rust](/pt/guide/tutorials/rust.md)
- [Tutorial de Python](/pt/guide/tutorials/python.md)
- [Tutorial de JavaScript/TypeScript](/pt/guide/tutorials/javascript.md)
- [Modelo de dados](/pt/blockchain/data-model.md)
- [NFTs](/pt/blockchain/nfts.md)
- [Escrow nativo de ativos](/pt/blockchain/escrow.md)
- [Instrumentos financeiros](/pt/blockchain/financial-instruments.md)
