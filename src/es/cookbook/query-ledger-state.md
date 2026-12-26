---
translation_locale: es
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Consultar el estado del libro mayor {#query-ledger-state}

## Resultado {#outcome}

Lee dominios, cuentas, activos, NFT y transacciones con filtros, ordenación, selección de campos y paginación. Usarás el mismo lenguaje de consulta por HTTP, en la CLI y en Rust, y leerás registros individuales con una consulta firmada.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Node.js 24 y la CLI `iroha` actual.
- Acceso de solo lectura a Taira.
- Para los ejemplos de la CLI y de Rust, una configuración del cliente para Taira o una [red local](/es/get-started/launch-iroha.md) generada.
- Para el ejemplo de Rust, un proyecto fijado a la misma revisión del código fuente de Iroha que la red de destino.

## Pasos {#steps}

### 1. Paginar un recurso público de Taira {#_1-page-through-a-public-taira-resource}

Todas las colecciones aceptan los mismos controles:

| Control | Ejemplo | Significado |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | filas que se conservan, escritas como una cláusula `WHERE` de SQL |
| `sort` | `-quantity,id` | claves de ordenación; `-` significa orden descendente |
| `select` | `id,name` | campos que se devuelven |
| `limit` | `50` | filas por página; el valor predeterminado es 100 y los nodos permiten hasta 500 de forma predeterminada |
| `cursor` | el `next_cursor` anterior | continuar después de una página |
| `include_total` | `true` | devolver también el número exacto de filas que coinciden |

Una página contiene `items` y `next_cursor`. Lee páginas hasta que `next_cursor` sea `null`. Una página puede ser corta, o incluso estar vacía, y tener un cursor de todos modos.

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

Un total cuesta un recorrido completo, así que pídelo solo cuando lo muestres.

Los filtros largos encajan mejor en el cuerpo de un `POST`. `POST` también puede agrupar filas y calcular totales por grupo. Este ejemplo cuenta los dominios de cada propietario:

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

### 2. Filtrar y procesar por lotes con la CLI {#_2-filter-and-batch-with-the-cli}

Los comandos `list` de la CLI aceptan los mismos controles como opciones:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Los filtros admiten `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` e `is null`, combinados con `and`, `or` y `not`. Las cadenas llevan comillas dobles.

`--all` sigue todos los cursores. Con `-o jsonl`, muestra una fila por línea a medida que llegan las páginas:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Filtrar por metadatos y seleccionar campos {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` se refiere a una entrada de metadatos. Úsala para filtrar, para ordenar o como campo devuelto. Encierra entre comillas invertidas una clave que no sea un identificador simple:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Paginar desde Rust {#_4-page-from-rust}

El cliente de Rust construye la misma consulta a partir de partes tipadas. `list_page` lee una página, y `list` devuelve un iterador que obtiene más páginas cuando las necesita:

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

### 5. Leer un registro con una consulta firmada {#_5-read-one-record-with-a-signed-query}

Comandos como `account get` y `ledger asset get` envían una consulta firmada para un solo registro. `ledger query stdin` envía cualquier consulta admitida como JSON, por ejemplo los parámetros de la red:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

La firma permite que la red devuelva datos que solo tu cuenta puede leer. La [referencia de consultas](/es/reference/queries.md) enumera los tipos de consulta.

## Verificar {#verify}

El filtro exacto de dominio debería devolver solo `universal.universal`. Verifica el resultado en lugar de fiarte solo de que la CLI termine correctamente:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

En las consultas paginadas de las aplicaciones, comprueba también que los ID no se repitan entre páginas y que tu código se detenga cuando `next_cursor` sea `null`.

## Solución de problemas {#troubleshooting}

- `400 invalid_query` enumera los nombres de parámetro aceptados. Cada control puede aparecer una sola vez.
- `400 invalid_filter` indica la columna de un error de sintaxis, o el nombre de campo más parecido cuando un campo no se conoce. En una shell, encierra todo el filtro entre comillas simples.
- `400 invalid_cursor` significa que el filtro, el orden o la ruta cambiaron entre páginas. Empieza de nuevo desde la primera página. `limit` y `select` pueden cambiar.
- `signed_query_shape_not_admitted` significa que una consulta firmada pidió un listado. Usa en su lugar un comando de colección. Las consultas firmadas aceptan tipos de un solo registro y unas pocas listas completas de ID.
- `query_scan_limit_exceeded` significa que la consulta lee demasiadas filas. Añade un filtro por `id` o elimina `include_total`.
- Un nodo público solo devuelve datos públicos a una solicitud sin firmar. Una fila que falta puede deberse a una regla de visibilidad, no a que el objeto no exista.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Especificación de las consultas de colecciones en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [JSON de consultas firmadas en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Ejemplo de consulta de colecciones en Rust en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Consultas](/es/blockchain/queries.md)
- [Referencia de consultas](/es/reference/queries.md)
- [JavaScript y TypeScript](/es/guide/tutorials/javascript.md)
