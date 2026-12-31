---
translation_locale: pt
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Domínios {#domains}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Os domínios são namespaces registrados no `World`. Um domínio é qualificado pelo espaço de dados ao qual pertence, portanto o identificador canônico é:

```text
domain.dataspace
```

Por exemplo, `payments.universal` nomeia o domínio `payments` dentro do espaço de dados `universal`.

Em um mesmo espaço de dados, dois bancos podem ter domínios separados, assim como suas agências. Um programa conjunto de recompensas pode atribuir o controle do domínio a uma única conta. Resolva cada alias separadamente. Nomes locais iguais não provam que as contas são idênticas.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Estrutura {#structure}

Um `Domain` registrado contém:

- `id`: o `DomainId` qualificado pelo espaço de dados
- `logo`: um URI opcional do `SoraFS` para o logotipo do domínio
- `metadata`: metadados arbitrários de chave e valor
- `owned_by`: a conta proprietária do domínio, normalmente a conta que o registrou

A carga útil de inicialização usada para materializar um domínio é `NewDomain`. Ela contém o `id`, o `logo` opcional e os `metadata` iniciais. O ambiente de execução preenche `owned_by` a partir da autoridade. Os clientes comuns não enviam essa carga útil diretamente.

## Registro {#registration}

A criação comum de domínios usa o fluxo declarativo de configuração de aliases. Isso mantém o arrendamento SNS, as capacidades do proprietário, a proteção da cotação e a linha do domínio em uma única transação `EnsureAlias` atômica. `Register::Domain` funciona somente no bloco gênesis, e o comando `ledger domain` não tem um subcomando `register`.

Crie uma intenção `AliasSetupPlanRequestV1` sem segredos com um SDK ou um serviço de cadastro e depois faça com que a CLI a planeje em relação ao estado atual e envie exatamente esse plano:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

A intenção identifica `payments.universal`, seu espaço de dados numérico, o proprietário I105 canônico, o prazo de aquisição do arrendamento e a proteção atual da cotação de política/pagamento. O endpoint do planejador é `POST /v1/aliases/setup/plan`; o plano que ele retorna fica vinculado à rede, à autoridade, ao estado e ao prazo. A remoção de domínios continua usando [`Unregister`](/pt/blockchain/instructions.md#un-register).

O proprietário do domínio pode remover o domínio, transferi-lo para outra conta e registrar nele definições de ativos e NFTs. Outras contas precisam de um [token de permissão](/pt/reference/permissions.md), como `CanUnregisterDomain`. Os metadados do domínio podem ser atualizados com [`SetKeyValue` e `RemoveKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) pelo proprietário ou por uma conta que tenha `CanModifyDomainMetadata`.

## Experimentar na Taira {#try-it-on-taira}

Liste os domínios visíveis no momento na rede de testes pública Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Relacione o catálogo público de faixas de execução aos aliases dos espaços de dados:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Use o primeiro comando quando um aplicativo precisar verificar se um domínio existe. Use o catálogo de faixas de execução para inspecionar as faixas de execução associadas a um espaço de dados, incluindo a visibilidade pública ou restrita de cada faixa de execução e seu status de sincronização em relação à faixa de execução principal.

A configuração de um domínio é uma escrita que paga taxa. Antes de experimentá-la na Taira, adicione fundos ao signatário por meio do faucet, conforme descrito em [Obter XOR da rede de testes na Taira](/pt/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira):

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Em execuções repetidas na rede de testes, monte a intenção para um nome de domínio único e use a política atual da Taira e a proteção da cotação do ativo de taxa. Não reutilize um plano produzido para a rede local ou para a Minamoto.

## Relação com outras entidades {#relationship-to-other-entities}

Os domínios agrupam objetos do livro-razão e fornecem um namespace para dados com escopo de domínio. Uma definição de ativo pode pertencer a um domínio, os identificadores de NFT e de RWA contêm um domínio, e as consultas podem listar domínios ou encontrar objetos no escopo de um domínio. Os identificadores de conta não contêm um domínio, mas as contas podem ser proprietárias de domínios e possuir ativos cujas definições ficam em domínios.

Consulte também:

- [Mundo](/pt/blockchain/world.md)
- [Ativos](/pt/blockchain/assets.md)
- [Metadados](/pt/blockchain/metadata.md)
- [Regras de nomenclatura](/pt/reference/naming.md)
