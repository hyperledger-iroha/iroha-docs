---
translation_locale: es
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Consultar el estado del libro mayor {#query-ledger-state}

## Resultado {#outcome}

Lee dominios, cuentas, activos, NFT y transacciones con filtros, ordenación, selección de campos y paginación. Usarás el mismo lenguaje de consulta por HTTP, en la CLI y en Rust, y leerás registros individuales con una consulta firmada.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Node.js 24 y la CLI `iroha` actual.
- Acceso de solo lectura a Taira.
- Para los ejemplos de la CLI y de Rust, una configuración del cliente para Taira o una [red local](/es/get-started/launch-iroha.md) generada.
- Para el ejemplo de Rust, un proyecto fijado a la misma revisión del código fuente de Iroha que la red de destino.
- Para los ejemplos de SDK, `@iroha/iroha-js` o `iroha_python` de esa revisión.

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

Las funciones son `count`, `sum`, `min`, `max`, `avg` y `distinct_count`. Un agregado admite como máximo 8 campos `group_by` y 16 métricas. Los agregados e `include_total` recorren el conjunto completo de coincidencias, así que solicítelos solo cuando los necesite. `total` y `count` son exactos; `avg` redondea hacia cero con seis decimales o con la escala de la suma, lo que sea mayor.

`POST …/query` acepta los mismos controles como un objeto JSON. Su `filter` también puede usar la forma JSON que construyen los programas: nodos con `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` o `is_null`) y `args`. Los decimales en la forma JSON son cadenas exactas, como `"10.5"`.

### 2. Filtrar y procesar por lotes con la CLI {#_2-filter-and-batch-with-the-cli}

Los comandos `list` de la CLI aceptan los mismos controles como opciones:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Las comparaciones son `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` y `not in [...]`; `exists(field)`, `field is null` y `field is not null` comprueban la presencia. Combínelas con `and`, `or`, `not` y paréntesis. `metadata.<key>` direcciona una entrada de metadatos; entrecomille con acentos graves un segmento de ruta que no sea un identificador, como `display-name`. Los decimales son exactos, por lo que `10.5` y `"10.5"` son el mismo literal. `!=` y `not in` también coinciden con las filas que carecen del campo.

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

Las claves de ordenación de colección aceptan campos declarados y `metadata.<key>`; anteponga `-` a una clave para el orden descendente. Las filas sin la clave se ordenan primero en orden ascendente y los empates siguen la identidad de la fila, por lo que se debe usar una clave que esté poblada de manera consistente en toda la colección.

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

Un `next_cursor` es una posición opaca de conjunto de claves vinculada a su colección, ruta, filtro, ordenación y agregado. Nunca lo analice ni lo sintetice, y no lo reutilice con un filtro u ordenación diferentes; Torii lo rechaza con `invalid_cursor`. `limit`, `select` e `include_total` pueden cambiar entre páginas. Las filas insertadas o eliminadas entre páginas nunca hacen que una página posterior repita u omita filas no relacionadas.

### 5. Leer un registro con una consulta firmada {#_5-read-one-record-with-a-signed-query}

Comandos como `account get` y `ledger asset get` envían una consulta firmada para un solo registro. `ledger query stdin` envía cualquier consulta admitida como JSON, por ejemplo los parámetros de la red:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

La firma permite que la red devuelva datos que solo tu cuenta puede leer. La [referencia de consultas](/es/reference/queries.md) enumera los tipos de consulta.

### 6. Paginar el historial de transacciones {#_6-page-through-transaction-history}

Las transacciones (`POST /v1/transactions/query`), las transacciones de cuenta (`/v1/accounts/{account_id}/transactions`), los movimientos de cuenta (`/v1/accounts/{account_id}/history`), la actividad de contratos (`/v1/contracts/activity`) y los eventos de contratos (`/v1/contracts/events`) son colecciones de historial. Las filas llegan de la más reciente a la más antigua y el cursor contiene coordenadas de bloque, por lo que las transacciones confirmadas mientras pagina nunca desplazan las páginas posteriores. Las colecciones de historial rechazan la ordenación personalizada, `include_total=true` y la agregación. Un límite inferior de `block_height` en el `and` de nivel superior del filtro termina el recorrido antes:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Cada página tiene un presupuesto de recorrido limitado, por lo que un filtro selectivo puede devolver una página corta o vacía junto con un `next_cursor`; siga usándolo hasta que sea `null`. Si el recorrido agota su presupuesto antes de poder emitir una continuación segura, la solicitud falla con `query_scan_limit_exceeded`.

Las filas de transacciones incluyen `block_height` y `block_index`. Un campo de lista coincide cuando lo hace cualquiera de sus elementos, por lo que `asset_definition_ids = "<DEFINITION_ID>"` conserva las transacciones cuyas instrucciones explícitas, incluidas las instrucciones dentro de una propuesta multifirma, hacen referencia a esa definición. Los efectos sobre activos de las llamadas a contratos no aparecen en este campo. Los movimientos de cuenta añaden `movement_index`, de modo que varios movimientos de una misma transacción se paginan de forma independiente, e incluyen `asset_id` y `asset_definition_id` para filtrar. Los eventos de contratos se ordenan por `block_height`, `output_index` y `emission_index`.

### 7. Leer las fuentes de Explorer {#_7-read-explorer-feeds}

Las fuentes de Explorer usan `GET /v1/explorer/{collection}` y `POST /v1/explorer/{collection}/query` con `filter`, `select`, `limit` y `cursor`. Las fuentes son `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` e `instructions/latest`. Mantienen un orden fijo del servidor, rechazan la ordenación personalizada, `include_total=true` y la agregación, y devuelven de forma predeterminada 25 filas por página, con un máximo de 100, o de 1000 para `blocks`. Una página filtrada puede estar vacía y tener una continuación, y el cursor vincula el filtro completo y la visibilidad del llamador.

Los selectores de pertenencia, como `domain` en las cuentas, solo sirven para filtrar y admiten una única igualdad de cadena en la conjunción exterior:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

La [referencia de puntos de acceso](/es/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) enumera los selectores de pertenencia de cada fuente.

### 8. Leer permisos, suscripciones y manifiestos desde un SDK {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Las filas de permisos efectivos contienen `name` y `payload`, incluidas las concesiones heredadas de roles. Los planes de suscripción contienen `id`, `provider`, `billing` y `pricing`; las suscripciones son filas planas con `id`, `owned_by`, un `status` en minúsculas, campos de estado, `invoice` y `plan`. Los registros de manifiesto UAID están en `items`, con alcance según el UAID de la ruta. Los SDKs de JavaScript, Python, Swift, Kotlin y C# exponen los mismos controles de consulta, la misma página y el mismo iterador de cursor para colecciones.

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
- `--filter` y el parámetro HTTP `filter` usan la gramática de texto de Torii, como `id = "universal.universal"` o `exists(metadata.tier)`. Un objeto de predicado JSON no es texto de filtro y falla como un `filter` no válido; solo el cuerpo de un `POST …/query` acepta la forma JSON.
- `signed_query_shape_not_admitted` significa que una consulta firmada pidió un listado. Usa en su lugar un comando de colección. Las consultas firmadas aceptan tipos de un solo registro y unas pocas listas completas de ID.
- `query_scan_limit_exceeded` abarca los límites de filas, grupos y valores distintos, así como los recorridos de historial que no pueden producir una continuación segura. Restrinja el filtro, por ejemplo con límites de `block_height` en las colecciones de historial. `query_capacity_exceeded` puede significar que la lectura superó su presupuesto de bytes admitido; use una página más pequeña o una consulta más selectiva.
- Las filas pueden ganar campos; ignore los campos que su cliente no conozca.
- Un nodo público solo devuelve datos públicos a una solicitud sin firmar. Una fila que falta puede deberse a una regla de visibilidad, no a que el objeto no exista.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Especificación de las consultas de colecciones en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [JSON de consultas firmadas en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Lenguaje de consultas compartido en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Opciones de colección del CLI en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Lecturas de colecciones y el iterador de cursor de Rust en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Ejemplo de consulta de colecciones en Rust en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Consultas](/es/blockchain/queries.md)
- [Referencia de consultas](/es/reference/queries.md)
- [Puntos de acceso de colecciones de Torii](/es/reference/torii-endpoints.md#collection-queries)
- [Eventos de transmisión](/es/cookbook/stream-events.md)
- [JavaScript y TypeScript](/es/guide/tutorials/javascript.md)
