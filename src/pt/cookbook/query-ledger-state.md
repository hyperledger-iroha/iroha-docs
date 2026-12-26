---
translation_locale: pt
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Consultar o estado do livro-razão {#query-ledger-state}

## Resultado {#outcome}

Leia domínios, contas, ativos, NFTs e transações com filtros, ordenação, seleção de campos e paginação. Você usará a mesma linguagem de consulta por HTTP, na CLI e em Rust e lerá registros individuais com uma consulta assinada.

## Pré-requisitos {#prerequisites}

- `curl`, `jq`, Node.js 24 e a CLI `iroha` atual.
- Acesso somente leitura à Taira.
- Para os exemplos da CLI e de Rust, uma configuração de cliente para a Taira ou para uma [rede local](/pt/get-started/launch-iroha.md) gerada.
- Para o exemplo em Rust, um projeto fixado na mesma revisão do código-fonte do Iroha que a rede de destino.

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

### 2. Filtrar e processar em lote com a CLI {#_2-filter-and-batch-with-the-cli}

Os comandos `list` da CLI recebem os mesmos controles como opções:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Os filtros aceitam `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` e `is null`, combinados com `and`, `or` e `not`. As strings usam aspas duplas.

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

### 5. Ler um registro com uma consulta assinada {#_5-read-one-record-with-a-signed-query}

Comandos como `account get` e `ledger asset get` enviam uma consulta assinada para um único registro. `ledger query stdin` envia qualquer consulta compatível como JSON, por exemplo, os parâmetros da rede:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

A assinatura permite que a rede retorne dados que somente a sua conta pode ler. A [referência de consultas](/pt/reference/queries.md) lista os tipos de consulta.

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
- `signed_query_shape_not_admitted` significa que uma consulta assinada solicitou uma listagem. Use um comando de coleção. As consultas assinadas aceitam tipos de registro único e algumas listas completas de IDs.
- `query_scan_limit_exceeded` significa que a consulta lê linhas demais. Adicione um filtro `id` ou remova `include_total`.
- Um nó público retorna somente dados públicos a uma requisição não assinada. Uma linha ausente pode ser uma regra de visibilidade, não um objeto inexistente.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Especificação das consultas de coleções no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [JSON de consulta assinada no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Exemplo em Rust de consulta de coleções no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Consultas](/pt/blockchain/queries.md)
- [Referência de consultas](/pt/reference/queries.md)
- [JavaScript e TypeScript](/pt/guide/tutorials/javascript.md)
