---
translation_locale: pt
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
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
- `balance_scope_policy`: se os saldos são globais ou restritos a um espaço de dados
- `owning_domain`: o domínio ao qual a definição pertence, se houver
- `owned_by`: a conta que registrou a definição ou é proprietária dela
- `total_quantity`: a quantidade total emitida
- `confidential_policy`: a política para operações com o ativo blindado

Os IDs das definições de ativos são endereços opacos canônicos. Quando uma definição é construída a partir de um domínio e um nome, o Iroha pode manter essa projeção de domínio/nome para a UX e as consultas, mas a forma textual canônica é o endereço gerado.

## Saldo de ativo {#asset-balance}

Um `Asset` contém:

- `id`: um `AssetId`, que combina a definição de ativo, a conta titular e o escopo opcional do saldo
- `value`: um saldo `Quantity`, que não pode ser negativo

A conta titular é canônica e sem domínio. A definição de ativo pode ser projetada em um domínio qualificado pelo espaço de dados, por exemplo `payments.universal`.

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
- `DataspaceRestricted`: os saldos são particionados pelo contexto do espaço de dados

Os saldos restritos a um espaço de dados são úteis quando a mesma definição de ativo é usada em vários espaços de dados do Nexus, mas os saldos devem permanecer isolados.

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

Os três exemplos são leituras. Para cunhar, queimar ou transferir ativos na Taira, use uma conta com fundos do faucet e o fluxo com salvaguardas descrito em [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md).

Todo comando `ledger asset mint`, `burn` e `transfer` precisa de um pagador da taxa. Use `--fee-payer authority` para pagar com a conta que assina.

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
