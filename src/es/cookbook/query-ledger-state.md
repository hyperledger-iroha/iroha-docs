---
translation_locale: es
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Consultar el estado del libro mayor de blockchain {#query-ledger-state}

## Resultado {#outcome}

Lea y proyecte recursos JSON de Taira y, después, use consultas de colección de Torii por HTTP, desde el CLI y desde los SDKs con filtros, ordenación, proyección del lado del servidor, agregados, límites de página y continuación opaca con `next_cursor`. También paginará el historial de transacciones y las fuentes de Explorer, y mantendrá los listados fuera de las consultas tipadas firmadas, que no los filtran, ordenan ni proyectan.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Node.js 24, y el actual `iroha` CLI.
- Acceso de solo lectura Taira.
- Para los ejemplos del CLI, una configuración de cliente para Taira o una red local generada.
- Para el ejemplo Rust, un proyecto fijado a la misma revisión de origen Iroha que la red objetivo.
- Para los ejemplos de SDK, `@iroha/iroha-js` o `iroha_python` de esa revisión.

## Pasos {#steps}

### 1. Hoja a través de un recurso público Taira {#_1-page-through-a-public-taira-resource}

Las rutas de recursos son útiles para paneles y verificaciones rápidas. Solicita JSON, enlaza cada página y proyecta solo los campos que la aplicación necesita después de revisar la respuesta.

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

Esta superficie HTTP pagina con `limit` y un `next_cursor` opaco; devuélvalo sin cambios como `cursor` hasta que sea `null`. `total` solo aparece cuando solicita `include_total=true`, lo que cuesta un recorrido completo.

### 2. Filtrar una colección con el CLI {#_2-filter-a-collection-with-the-cli}

El CLI envía el filtro, la proyección y el tamaño de página al endpoint de la colección e imprime una página, `{items, next_cursor}`. Añada `--all` para seguir `next_cursor` hasta que sea `null`.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

El filtrado ocurre antes de la paginación. Cada colección acepta solo sus propios campos; un campo desconocido devuelve `invalid_filter` en lugar de no coincidir con nada.

Los filtros se leen como una cláusula SQL `WHERE`:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Las comparaciones son `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` y `not in [...]`; `exists(field)`, `field is null` y `field is not null` comprueban la presencia. Combínelas con `and`, `or`, `not` y paréntesis. `metadata.<key>` direcciona una entrada de metadatos; entrecomille con acentos graves un segmento de ruta que no sea un identificador, como `display-name`. Los decimales son exactos, por lo que `10.5` y `"10.5"` son el mismo literal. `!=` y `not in` también coinciden con las filas que carecen del campo.

Cada comando `list` de colección, incluidos `ledger asset list`, `tx list` y los comandos `explorer`, acepta las mismas opciones: `--filter` (alias `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` y `--include-total`. Con `-o jsonl`, `--all` imprime una fila por línea a medida que llegan las páginas:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Ordenar por una clave de metadatos estable {#_3-sort-by-a-stable-metadata-key}

Las claves de ordenación de colección aceptan campos declarados y `metadata.<key>`; anteponga `-` a una clave para el orden descendente. Las filas sin la clave se ordenan primero en orden ascendente y los empates siguen la identidad de la fila, por lo que se debe usar una clave que esté poblada de manera consistente en toda la colección.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` es una proyección del lado del servidor: `--select id,metadata` devuelve solo esos campos, y un campo desconocido devuelve `invalid_select`. Cada campo seleccionado conserva su ruta JSON de la fila completa, por lo que `select=id,alias_binding.status` en las definiciones de activos produce `{"id": …, "alias_binding": {"status": …}}`, con `null` para un campo que la fila no tiene. Las consultas tipadas firmadas siempre devuelven elementos completos, así que proyecte sus resultados del lado del cliente con `jq` o JavaScript como se indicó anteriormente.

### 4. Dejar que el iterador Rust siga cursores opacos {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` establece el tamaño de página. El iterador devuelto por `list` solicita la página siguiente con el `next_cursor` del servidor solo después de consumir la página actual, y `take` delimita el resultado lógico. Aquí `client` es un `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` devuelve una página con su `next_cursor`. `iroha::collections` reexporta el lenguaje de consultas compartido de Torii, por lo que un filtro construido como `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` se representa y se valida exactamente como Torii lo analiza. El `iroha::client::Client` asíncrono tiene los mismos métodos; su `list` devuelve un flujo que se lee con `TryStreamExt::try_next`.

Un `next_cursor` es una posición opaca de conjunto de claves vinculada a su colección, ruta, filtro, ordenación y agregado. Nunca lo analice ni lo sintetice, y no lo reutilice con un filtro u ordenación diferentes; Torii lo rechaza con `invalid_cursor`. `limit`, `select` e `include_total` pueden cambiar entre páginas. Las filas insertadas o eliminadas entre páginas nunca hacen que una página posterior repita u omita filas no relacionadas.

### 5. Enviar una consulta JSON y agregar filas {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` acepta los mismos controles como un objeto JSON. Su `filter` también puede usar la forma JSON que construyen los programas: nodos con `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` o `is_null`) y `args`. Los decimales en la forma JSON son cadenas exactas, como `"10.5"`.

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

Solo `POST` acepta `aggregate`, que agrupa las filas filtradas y no se puede combinar con `select`. `having` filtra los grupos, y `sort` puede usar campos de grupo y alias de métricas:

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

Las funciones son `count`, `sum`, `min`, `max`, `avg` y `distinct_count`. Un agregado admite como máximo 8 campos `group_by` y 16 métricas. Los agregados e `include_total` recorren el conjunto completo de coincidencias, así que solicítelos solo cuando los necesite. `total` y `count` son exactos; `avg` redondea hacia cero con seis decimales o con la escala de la suma, lo que sea mayor.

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

Las fuentes de Explorer usan `GET /v1/explorer/{collection}` y `POST /v1/explorer/{collection}/query` con `filter`, `select`, `limit` y `cursor`. Las fuentes son `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` e `instructions/latest`. Mantienen un orden fijo del servidor, rechazan la ordenación personalizada, `include_total=true` y la agregación, y devuelven de forma predeterminada 25 filas por página, con un máximo de 100. Una página filtrada puede estar vacía y tener una continuación, y el cursor vincula el filtro completo y la visibilidad del llamador.

Los selectores de pertenencia, como `domain` en las cuentas, solo sirven para filtrar y admiten una única igualdad de cadena en la conjunción exterior:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

La [referencia de puntos de acceso](/es/reference/torii-endpoints.md#collection-queries) enumera los selectores de pertenencia de cada fuente.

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

El filtro de dominio exacto debería devolver solo `universal.universal`. Verifique el resultado en lugar de contar únicamente una salida exitosa CLI:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Para las consultas de aplicaciones con paginación, también pruebe que los IDs no se repitan entre páginas, que nunca se exceda el límite lógico solicitado y que un cursor rechazado reinicie desde un punto de control documentado.

## Solución de problemas {#troubleshooting}

- Una consulta singular no acepta parámetros de filtro, orden, paginación o recuperación iterables. Use la consulta de lista correspondiente cuando se necesiten esos controles.
- `limit` es el tamaño de página, no el resultado total: como mínimo 1 y como máximo el `torii.app_api_max_list_limit` del nodo (500 por defecto); el valor predeterminado de Torii es 100. Siga `next_cursor`, `--all` o el iterador del SDK para leer más.
- `invalid_cursor` significa que el cursor está mal formado o pertenece a otra colección, ruta, filtro, ordenación o agregado. Reinicie la consulta; no intente reparar el valor opaco.
- Un filtro selectivo puede devolver una página corta o vacía con un `next_cursor` no nulo. Siga recorriéndolo hasta que sea `null`.
- `--filter` y el parámetro HTTP `filter` usan la gramática de texto de Torii, como `id = "universal.universal"` o `exists(metadata.tier)`. Un objeto de predicado JSON no es texto de filtro y falla como un `filter` no válido; solo el cuerpo de un `POST …/query` acepta la forma JSON.
- `invalid_filter` con una posición como `(column 17)` señala un error de sintaxis. Use `and`, `or` y `not` en lugar de `&&`, `||` y `!`, entrecomille los valores de texto y encierre entre acentos graves los segmentos de ruta como `display-name`.
- Para un campo de colección desconocido, `details.expected` enumera los campos aceptados, y `details.hint`, cuando está presente, sugiere un nombre similar o una ruta `metadata.<key>`. Para un parámetro o miembro del cuerpo desconocido, `invalid_query` enumera los nombres aceptados. El CLI imprime estas sugerencias y termina con el estado `4` para opciones no válidas y para los rechazos `invalid_*` de Torii.
- `query_scan_limit_exceeded` abarca los límites de filas, grupos y valores distintos, así como los recorridos de historial que no pueden producir una continuación segura. Restrinja el filtro, por ejemplo con límites de `block_height` en las colecciones de historial. `query_capacity_exceeded` puede significar que la lectura superó su presupuesto de bytes admitido; use una página más pequeña o una consulta más selectiva.
- Las filas pueden ganar campos; ignore los campos que su cliente no conozca.
- Las consultas amplias y sin límites aumentan el trabajo de los pares de la red y la memoria del cliente. Establezca un límite lógico y un tamaño de página apropiados para el consumidor.
- El `/v1/query` firmado no es la API de listados. Admite consultas singulares y unos pocos inicios iterables sin filtrar, y rechaza otras, como `FindDomains` o `FindAssetDefinitions`, con `signed_query_shape_not_admitted`. Los endpoints de colección, los comandos `list` del CLI y los lectores de colecciones del SDK comparten una misma gramática de filtro, ordenación y cursor.

## Fuente y documentos relacionados {#source-and-related-docs}

- [Contrato de consultas de colección de Torii en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Lenguaje de consultas compartido en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Opciones de colección del CLI en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Lecturas de colecciones y el iterador de cursor de Rust en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Admisión de consultas firmadas en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Consultas](/es/blockchain/queries.md)
- [Referencia de consulta](/es/reference/queries.md)
- [Puntos de acceso de colecciones de Torii](/es/reference/torii-endpoints.md#collection-queries)
- [Eventos de transmisión](/es/cookbook/stream-events.md)
- [JavaScript y TypeScript](/es/guide/tutorials/javascript.md)
