---
translation_locale: pt
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Consultar o estado do livro-razão {#query-ledger-state}

## Resultado {#outcome}

Leia domínios, contas, ativos, NFTs e transações com filtros, ordenação, seleção de campos e paginação. Você usará a mesma linguagem de consulta por HTTP, na CLI e em Rust e lerá registros individuais com uma consulta assinada.

## Pré-requisitos {#prerequisites}

- `curl`, `jq`, Node.js 24 e a CLI `iroha` atual.
- Acesso somente leitura à Taira.
- Para os exemplos da CLI e de Rust, uma configuração de cliente para a Taira ou para uma [rede local](/pt/get-started/launch-iroha.md) gerada.
- Para o exemplo em Rust, um projeto fixado na mesma revisão do código-fonte do Iroha que a rede de destino.
- Para os exemplos de SDK, `@iroha/iroha-js` ou `iroha_python` dessa revisão.

## Passos {#steps}

### 1. Paginar um recurso público da Taira {#_1-page-through-a-public-taira-resource}

Todas as coleções aceitam os mesmos controles:

| Controle | Exemplo | Significado |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | linhas a manter, escritas como uma cláusula SQL `WHERE` |
| `sort` | `-quantity,id` | chaves de ordenação; `-` significa ordem decrescente |
| `select` | `id,name` | campos a retornar |
| `limit` | `50` | linhas por página; o padrão é 100, e os nós permitem até 500 por padrão |
| `cursor` | o `next_cursor` anterior | continua depois de uma página |
| `include_total` | `true` | também retorna o número exato de linhas correspondentes |

Uma página contém `items` e `next_cursor`. Leia as páginas até que `next_cursor` seja `null`. Uma página pode ser curta, ou até vazia, e ainda ter um cursor.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

Um total custa uma varredura completa; portanto, solicite-o somente quando for exibi-lo.

Filtros longos cabem melhor no corpo de um `POST`. `POST` também pode agrupar linhas e calcular totais por grupo. Este exemplo conta os domínios de cada proprietário:

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

As funções são `count`, `sum`, `min`, `max`, `avg` e `distinct_count`. Uma agregação aceita no máximo 8 campos `group_by` e 16 métricas. As agregações e `include_total` varrem todo o conjunto de correspondências, portanto solicite-os apenas quando precisar deles. `total` e `count` são exatos; `avg` arredonda em direção a zero com seis casas decimais ou com a escala da soma, o que for maior.

`POST …/query` aceita os mesmos controles como um objeto JSON. Seu `filter` também pode usar a forma JSON que os programas constroem: nós com `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ou `is_null`) e `args`. Os decimais na forma JSON são strings exatas, como `"10.5"`.

### 2. Filtrar e processar em lote com a CLI {#_2-filter-and-batch-with-the-cli}

Os comandos `list` da CLI recebem os mesmos controles como opções:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

As comparações são `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` e `not in [...]`; `exists(field)`, `field is null` e `field is not null` testam a presença. Combine-as com `and`, `or`, `not` e parênteses. `metadata.<key>` endereça uma entrada de metadados; coloque entre crases um segmento de caminho que não seja um identificador, como `display-name`. Os decimais são exatos, portanto `10.5` e `"10.5"` são o mesmo literal. `!=` e `not in` também correspondem a linhas que não têm o campo.

`--all` segue todos os cursores. Com `-o jsonl`, exibe uma linha por registro à medida que as páginas chegam:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Filtrar por metadados e selecionar campos {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` acessa uma entrada de metadados. Filtre por ela, ordene por ela ou retorne-a. Coloque entre crases uma chave que não seja um identificador simples:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

As chaves de ordenação de coleção aceitam campos declarados e `metadata.<key>`; prefixe uma chave com `-` para ordem decrescente. Linhas sem a chave vêm primeiro na ordem crescente e os empates seguem a identidade da linha, portanto use uma chave populada de forma consistente em toda a coleção.

### 4. Paginar em Rust {#_4-page-from-rust}

O cliente Rust monta a mesma consulta a partir de partes tipadas. `list_page` lê uma página, e `list` retorna um iterador que busca mais páginas quando precisa delas:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

Um `next_cursor` é uma posição opaca de conjunto de chaves vinculada à sua coleção, caminho, filtro, ordenação e agregação. Nunca o analise nem o sintetize, e não o reutilize com um filtro ou ordenação diferentes; o Torii rejeita isso com `invalid_cursor`. `limit`, `select` e `include_total` podem mudar entre as páginas. Linhas inseridas ou removidas entre páginas nunca fazem uma página posterior repetir ou pular linhas não relacionadas.

### 5. Ler um registro com uma consulta assinada {#_5-read-one-record-with-a-signed-query}

Comandos como `account get` e `ledger asset get` enviam uma consulta assinada para um único registro. `ledger query stdin` envia qualquer consulta compatível como JSON, por exemplo, os parâmetros da rede:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

A assinatura permite que a rede retorne dados que somente a sua conta pode ler. A [referência de consultas](/pt/reference/queries.md) lista os tipos de consulta.

### 6. Paginar o histórico de transações {#_6-page-through-transaction-history}

Transações (`POST /v1/transactions/query`), transações de conta (`/v1/accounts/{account_id}/transactions`), movimentações de conta (`/v1/accounts/{account_id}/history`), atividade de contratos (`/v1/contracts/activity`) e eventos de contratos (`/v1/contracts/events`) são coleções de histórico. As linhas vêm da mais recente para a mais antiga e o cursor guarda coordenadas de bloco, portanto transações confirmadas enquanto você pagina nunca deslocam as páginas posteriores. As coleções de histórico rejeitam ordenação personalizada, `include_total=true` e agregação. Um limite inferior de `block_height` no `and` de nível superior do filtro encerra a varredura mais cedo:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Cada página tem um orçamento de varredura limitado, portanto um filtro seletivo pode retornar uma página curta ou vazia junto com um `next_cursor`; continue seguindo-o até que seja `null`. Se a varredura esgotar seu orçamento antes de poder emitir uma continuação segura, a solicitação falha com `query_scan_limit_exceeded`.

As linhas de transações trazem `block_height` e `block_index`. Um campo de lista corresponde quando qualquer elemento corresponde, portanto `asset_definition_ids = "<DEFINITION_ID>"` mantém as transações cujas instruções explícitas, incluindo instruções dentro de uma proposta multiassinatura, referenciam essa definição. Os efeitos sobre ativos de chamadas de contrato não aparecem nesse campo. As movimentações de conta acrescentam `movement_index`, de modo que várias movimentações de uma mesma transação são paginadas de forma independente, e trazem `asset_id` e `asset_definition_id` para filtragem. Os eventos de contratos são ordenados por `block_height`, `output_index` e `emission_index`.

### 7. Ler os feeds do Explorer {#_7-read-explorer-feeds}

Os feeds do Explorer usam `GET /v1/explorer/{collection}` e `POST /v1/explorer/{collection}/query` com `filter`, `select`, `limit` e `cursor`. Os feeds são `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` e `instructions/latest`. Eles mantêm uma ordem fixa do servidor, rejeitam ordenação personalizada, `include_total=true` e agregação, e retornam por padrão 25 linhas por página, com no máximo 100, ou 1.000 para `blocks`. Uma página filtrada pode estar vazia e ter uma continuação, e o cursor vincula o filtro completo e a visibilidade do chamador.

Seletores de pertencimento, como `domain` em contas, servem apenas para filtrar e aceitam uma única igualdade de string na conjunção externa:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

A [referência de endpoints](/pt/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) lista os seletores de pertencimento de cada feed.

### 8. Ler permissões, assinaturas e manifestos a partir de um SDK {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

As linhas de permissões efetivas contêm `name` e `payload`, incluindo concessões herdadas de funções. Os planos de assinatura contêm `id`, `provider`, `billing` e `pricing`; as assinaturas são linhas planas com `id`, `owned_by`, um `status` em minúsculas, campos de estado, `invoice` e `plan`. Os registros de manifesto UAID ficam em `items`, com escopo definido pelo UAID no caminho. Os SDKs de JavaScript, Python, Swift, Kotlin e C# expõem os mesmos controles de consulta, a mesma página e o mesmo iterador de cursor para coleções.

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

## Verificar {#verify}

O filtro de domínio exato deve retornar apenas `universal.universal`. Verifique o resultado em vez de considerar suficiente que a CLI termine com sucesso:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Em consultas paginadas de aplicações, teste também se os IDs não se repetem entre as páginas e se o seu código para quando `next_cursor` é `null`.

## Solução de problemas {#troubleshooting}

- `400 invalid_query` lista os nomes de parâmetro aceitos. Cada controle só pode aparecer uma vez.
- `400 invalid_filter` informa a coluna de um erro de sintaxe ou o nome de campo mais próximo quando um campo é desconhecido. Em um shell, coloque o filtro inteiro entre aspas simples.
- `400 invalid_cursor` significa que o filtro, a ordenação ou o caminho mudou entre as páginas. Comece novamente pela primeira página. `limit` e `select` podem mudar.
- `--filter` e o parâmetro HTTP `filter` usam a gramática de texto do Torii, como `id = "universal.universal"` ou `exists(metadata.tier)`. Um objeto de predicado JSON não é texto de filtro e falha como um `filter` inválido; somente o corpo de um `POST …/query` aceita a forma JSON.
- `signed_query_shape_not_admitted` significa que uma consulta assinada solicitou uma listagem. Use um comando de coleção. As consultas assinadas aceitam tipos de registro único e algumas listas completas de IDs.
- `query_scan_limit_exceeded` abrange os limites de linhas, grupos e valores distintos, além de varreduras de histórico que não conseguem produzir uma continuação segura. Restrinja o filtro, por exemplo com limites de `block_height` em coleções de histórico. `query_capacity_exceeded` pode significar que a leitura excedeu seu orçamento de bytes admitido; use uma página menor ou uma consulta mais seletiva.
- As linhas podem ganhar campos; ignore os campos que seu cliente não conhece.
- Um nó público retorna somente dados públicos a uma requisição não assinada. Uma linha ausente pode ser uma regra de visibilidade, não um objeto inexistente.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Especificação das consultas de coleções no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [JSON de consulta assinada no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Linguagem de consulta compartilhada no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Opções de coleção do CLI no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Leituras de coleção e iterador de cursor do Rust no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Exemplo em Rust de consulta de coleções no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Consultas](/pt/blockchain/queries.md)
- [Referência de consultas](/pt/reference/queries.md)
- [Endpoints de coleção do Torii](/pt/reference/torii-endpoints.md#collection-queries)
- [Eventos de fluxo](/pt/cookbook/stream-events.md)
- [JavaScript e TypeScript](/pt/guide/tutorials/javascript.md)
