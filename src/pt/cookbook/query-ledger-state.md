---
translation_locale: pt
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Consultar o estado do livro-razão da blockchain {#query-ledger-state}

## Resultado {#outcome}

Leia e projete recursos JSON do Taira e, depois, use consultas de coleção do Torii por HTTP, a partir do CLI e dos SDKs com filtros, ordenação, projeção no lado do servidor, agregações, limites de página e continuação opaca com `next_cursor`. Você também vai paginar o histórico de transações e os feeds do Explorer, e manterá as listagens fora das consultas tipadas assinadas, que não as filtram, ordenam nem projetam.

## Pré-requisitos {#prerequisites}

- `curl`, `jq`, Node.js 24, e o atual `iroha` CLI.
- Acesso somente leitura Taira.
- Para os exemplos do CLI, uma configuração de cliente para Taira ou uma rede local gerada.
- Para o exemplo Rust, um projeto fixado na mesma revisão de origem Iroha que a rede de destino.
- Para os exemplos de SDK, `@iroha/iroha-js` ou `iroha_python` dessa revisão.

## Passos {#steps}

### 1. Folhear um recurso público Taira {#_1-page-through-a-public-taira-resource}

Rotas de recursos são úteis para dashboards e verificações básicas. Solicite JSON, vincule a cada página e projete apenas os campos que a aplicação precisa após verificar a resposta.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

Esta superfície HTTP pagina com `limit` e um `next_cursor` opaco; envie-o de volta sem alterações como `cursor` até que seja `null`. `total` só aparece quando você solicita `include_total=true`, o que custa uma varredura completa.

### 2. Filtrar uma coleção com o CLI {#_2-filter-a-collection-with-the-cli}

O CLI envia o filtro, a projeção e o tamanho da página para o endpoint da coleção e imprime uma página, `{items, next_cursor}`. Adicione `--all` para seguir `next_cursor` até que seja `null`.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

A filtragem acontece antes da paginação. Cada coleção aceita apenas seus próprios campos; um campo desconhecido retorna `invalid_filter` em vez de não corresponder a nada.

Os filtros são lidos como uma cláusula SQL `WHERE`:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

As comparações são `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` e `not in [...]`; `exists(field)`, `field is null` e `field is not null` testam a presença. Combine-as com `and`, `or`, `not` e parênteses. `metadata.<key>` endereça uma entrada de metadados; coloque entre crases um segmento de caminho que não seja um identificador, como `display-name`. Os decimais são exatos, portanto `10.5` e `"10.5"` são o mesmo literal. `!=` e `not in` também correspondem a linhas que não têm o campo.

Todo comando `list` de coleção, incluindo `ledger asset list`, `tx list` e os comandos `explorer`, aceita as mesmas opções: `--filter` (alias `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` e `--include-total`. Com `-o jsonl`, `--all` imprime uma linha por vez à medida que as páginas chegam:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Classificar por uma chave de metadados estável {#_3-sort-by-a-stable-metadata-key}

As chaves de ordenação de coleção aceitam campos declarados e `metadata.<key>`; prefixe uma chave com `-` para ordem decrescente. Linhas sem a chave vêm primeiro na ordem crescente e os empates seguem a identidade da linha, portanto use uma chave populada de forma consistente em toda a coleção.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` é uma projeção no lado do servidor: `--select id,metadata` retorna apenas esses campos, e um campo desconhecido retorna `invalid_select`. Cada campo selecionado mantém seu caminho JSON da linha completa, portanto `select=id,alias_binding.status` em definições de ativos produz `{"id": …, "alias_binding": {"status": …}}`, com `null` para um campo que a linha não tem. Consultas tipadas assinadas sempre retornam itens inteiros, portanto projete seus resultados no lado do cliente com `jq` ou JavaScript como acima.

### 4. Permitir que o iterador Rust siga cursores opacos {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` define o tamanho da página. O iterador retornado por `list` solicita a próxima página com o `next_cursor` do servidor somente depois que a página atual é consumida, e `take` delimita o resultado lógico. Aqui `client` é um `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` retorna uma página com seu `next_cursor`. `iroha::collections` reexporta a linguagem de consulta compartilhada do Torii, portanto um filtro construído como `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` é renderizado e validado exatamente como o Torii o interpreta. O `iroha::client::Client` assíncrono tem os mesmos métodos; seu `list` retorna um fluxo que você lê com `TryStreamExt::try_next`.

Um `next_cursor` é uma posição opaca de conjunto de chaves vinculada à sua coleção, caminho, filtro, ordenação e agregação. Nunca o analise nem o sintetize, e não o reutilize com um filtro ou ordenação diferentes; o Torii rejeita isso com `invalid_cursor`. `limit`, `select` e `include_total` podem mudar entre as páginas. Linhas inseridas ou removidas entre páginas nunca fazem uma página posterior repetir ou pular linhas não relacionadas.

### 5. Enviar uma consulta JSON e agregar linhas {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` aceita os mesmos controles como um objeto JSON. Seu `filter` também pode usar a forma JSON que os programas constroem: nós com `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ou `is_null`) e `args`. Os decimais na forma JSON são strings exatas, como `"10.5"`.

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

Somente `POST` aceita `aggregate`, que agrupa as linhas filtradas e não pode ser combinado com `select`. `having` filtra os grupos, e `sort` pode usar campos de grupo e aliases de métricas:

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

As funções são `count`, `sum`, `min`, `max`, `avg` e `distinct_count`. Uma agregação aceita no máximo 8 campos `group_by` e 16 métricas. As agregações e `include_total` varrem todo o conjunto de correspondências, portanto solicite-os apenas quando precisar deles. `total` e `count` são exatos; `avg` arredonda em direção a zero com seis casas decimais ou com a escala da soma, o que for maior.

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

Os feeds do Explorer usam `GET /v1/explorer/{collection}` e `POST /v1/explorer/{collection}/query` com `filter`, `select`, `limit` e `cursor`. Os feeds são `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` e `instructions/latest`. Eles mantêm uma ordem fixa do servidor, rejeitam ordenação personalizada, `include_total=true` e agregação, e retornam por padrão 25 linhas por página, com no máximo 100. Uma página filtrada pode estar vazia e ter uma continuação, e o cursor vincula o filtro completo e a visibilidade do chamador.

Seletores de pertencimento, como `domain` em contas, servem apenas para filtrar e aceitam uma única igualdade de string na conjunção externa:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

A [referência de endpoints](/pt/reference/torii-endpoints.md#collection-queries) lista os seletores de pertencimento de cada feed.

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

O filtro de domínio exato deve retornar apenas `universal.universal`. Verifique o resultado em vez de contar apenas uma saída bem-sucedida CLI:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Para consultas de aplicativo paginadas, também teste se os IDs não se repetem entre as páginas, se o limite lógico solicitado nunca é excedido e se um cursor rejeitado reinicia a partir de um ponto de verificação documentado.

## Solução de problemas {#troubleshooting}

- Uma consulta singular não aceita parâmetros iteráveis de filtro, ordenação, paginação ou busca. Use a consulta de lista correspondente quando esses controles forem necessários.
- `limit` é o tamanho da página, não o resultado total: no mínimo 1 e no máximo o `torii.app_api_max_list_limit` do nó (padrão 500); o padrão do Torii é 100. Siga `next_cursor`, `--all` ou o iterador do SDK para ler mais.
- `invalid_cursor` significa que o cursor está malformado ou pertence a outra coleção, caminho, filtro, ordenação ou agregação. Reinicie a consulta; não tente reparar o valor opaco.
- Um filtro seletivo pode retornar uma página curta ou vazia com um `next_cursor` não nulo. Continue seguindo-o até que seja `null`.
- `--filter` e o parâmetro HTTP `filter` usam a gramática de texto do Torii, como `id = "universal.universal"` ou `exists(metadata.tier)`. Um objeto de predicado JSON não é texto de filtro e falha como um `filter` inválido; somente o corpo de um `POST …/query` aceita a forma JSON.
- `invalid_filter` com uma posição como `(column 17)` aponta para um erro de sintaxe. Use `and`, `or` e `not` em vez de `&&`, `||` e `!`, coloque valores de texto entre aspas e envolva segmentos de caminho como `display-name` em crases.
- Para um campo de coleção desconhecido, `details.expected` lista os campos aceitos, e `details.hint`, quando presente, sugere um nome semelhante ou um caminho `metadata.<key>`. Para um parâmetro ou membro do corpo desconhecido, `invalid_query` lista os nomes aceitos. O CLI imprime essas dicas e sai com o status `4` para opções inválidas e para as rejeições `invalid_*` do Torii.
- `query_scan_limit_exceeded` abrange os limites de linhas, grupos e valores distintos, além de varreduras de histórico que não conseguem produzir uma continuação segura. Restrinja o filtro, por exemplo com limites de `block_height` em coleções de histórico. `query_capacity_exceeded` pode significar que a leitura excedeu seu orçamento de bytes admitido; use uma página menor ou uma consulta mais seletiva.
- As linhas podem ganhar campos; ignore os campos que seu cliente não conhece.
- Consultas amplas e ilimitadas aumentam o trabalho dos pares na rede e a memória do cliente. Defina um limite lógico e um tamanho de página apropriados para o consumidor.
- O `/v1/query` assinado não é a API de listagem. Ele admite consultas singulares e alguns inícios iteráveis sem filtro, e recusa outras, como `FindDomains` ou `FindAssetDefinitions`, com `signed_query_shape_not_admitted`. Endpoints de coleção, comandos `list` do CLI e leitores de coleção do SDK compartilham uma única gramática de filtro, ordenação e cursor.

## Fonte e documentos relacionados {#source-and-related-docs}

- [Contrato de consultas de coleção do Torii no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Linguagem de consulta compartilhada no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Opções de coleção do CLI no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Leituras de coleção e iterador de cursor do Rust no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Admissão de consultas assinadas no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Consultas](/pt/blockchain/queries.md)
- [Referência de consulta](/pt/reference/queries.md)
- [Endpoints de coleção do Torii](/pt/reference/torii-endpoints.md#collection-queries)
- [Eventos de fluxo](/pt/cookbook/stream-events.md)
- [JavaScript e TypeScript](/pt/guide/tutorials/javascript.md)
