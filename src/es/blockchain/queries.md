---
translation_locale: es
translation_source: /blockchain/queries.md
translation_source_hash: 401de330cd8ea2eab9e68322ec2528db106707651f92058c21ac49920efb786f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Consultas {#queries}

Los suscriptores y los filtros de eventos pueden seguir los cambios del estado de la blockchain. Usa una consulta cuando necesites ver directamente el estado actual.

Las consultas son objetos pequeños, parecidos a las instrucciones. Envía una a un nodo de Iroha para recibir datos de su vista actual del estado mundial.

Hay dos maneras de leer:

| Manera | Para qué usarla | Cómo funciona |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Rutas de colecciones | Listas en aplicaciones, paneles y scripts | JSON en rutas `/v1/...`, con filtros, ordenación y un cursor de página |
| Consultas firmadas del libro mayor | Un objeto exacto, o un resultado tipado en Rust o en un contrato inteligente | Una consulta tipada como `FindAccountById`, firmada por una cuenta |

Ambas leen el estado de un nodo después del último bloque que ha aplicado. Una consulta nunca cambia el libro mayor y no cuesta comisión.

Una red puede exponer otra información. La información consultable del estado mundial es la única cuya disponibilidad está garantizada en todas las redes de Iroha.

En cada despliegue de Iroha puede haber otra información disponible. Por ejemplo, la disponibilidad de los datos de telemetría depende de los administradores de la red. Solo ellos deciden si quieren dedicar capacidad de procesamiento a hacer un seguimiento del trabajo en lugar de usarla para el trabajo en sí. En cambio, algunas funciones son siempre obligatorias, como el acceso al saldo de tu cuenta.

Una ruta de colección puede [filtrar](#filters), [ordenar](#sorting) y [paginar](#pagination) sus resultados en el nodo con una sola solicitud.

Lo que devuelve una consulta depende de la cuenta que la firma. Toda cuenta registrada puede leer sus propios datos. Algunas consultas enumeran todo el libro mayor y necesitan el permiso `CanReadAllLedgerData`. La [referencia de consultas](/es/reference/queries.md) muestra la regla de acceso de cada una.

## Pruébalo en Taira {#try-it-on-taira}

Taira expone utilidades de consulta de solo lectura en JSON para recursos habituales. Úsalas para practicar la paginación y el tratamiento de respuestas antes de integrar un SDK:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

Para el diagnóstico de aplicaciones, mantén estas comprobaciones básicas separadas de las pruebas con transacciones firmadas. El fallo de una consulta de solo lectura suele apuntar a la disponibilidad del endpoint, la accesibilidad de la red o la compatibilidad de la ruta antes que a la configuración del firmante.

## Crear una consulta {#create-a-query}

Para leer una lista, descríbela con un `ListQuery` e indica la colección. Este ejemplo lee las definiciones de activos que son propiedad de la cuenta del cliente:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

Para leer un solo objeto o para obtener un valor tipado de Rust, envía una consulta del libro mayor. Una consulta _singular_ devuelve un valor y una consulta _iterable_ devuelve muchos:

```rust
let parameters = client.client().query_single(FindParameters)?;

for trigger in client.client().query(FindActiveTriggerIds).execute()? {
    println!("{}", trigger?);
}
```

Para listados de aplicaciones, use las [consultas de colección de Torii](/es/cookbook/query-ledger-state.md), que ofrecen filtrado, ordenación, campos seleccionados, agregados y paginación por cursor. El `POST /v1/query` firmado admite consultas singulares y diez inicios iterables. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` y `FindAssetEscrowsByAssetDefinitionV1` requieren el modo de cursor efímero, que devuelve el primer lote sin continuación. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` y `FindAssetFiLinkV1` también admiten cursores almacenados. Las diez requieren el predicado que coincide con todo, un conteo acotado, un desplazamiento cero y ninguna ordenación por metadatos. Torii rechaza cualquier otra forma iterable con HTTP 400 `query_validation_failed` y un mensaje que empieza por `signed_query_shape_not_admitted`, nombra la consulta y enumera los puntos de acceso de colección. El catálogo siguiente también abarca consultas usadas por la ejecución en cadena; que una consulta aparezca aquí no significa que el `/v1/query` firmado la admita.

Los demás SDK ofrecen las mismas lecturas de colecciones; consulta las [guías de cada lenguaje](/es/guide/tutorials/index.md). En la línea de comandos, usa los subcomandos `list` y `get`, por ejemplo `iroha ledger asset list`.

## Paginación {#pagination}

Una ruta de colección devuelve una página cada vez. `limit` fija el tamaño de la página. Si hay más filas, la respuesta contiene `next_cursor`. Envíalo de vuelta sin modificarlo, con el mismo filtro y el mismo orden, para obtener la página siguiente. Detente solo cuando falte `next_cursor`: una página puede ser corta, o incluso estar vacía, aunque queden más filas. En Rust, `client.list(...)` sigue el cursor por ti y `client.list_page(...)` devuelve una sola página.

La respuesta no incluye un total a menos que pidas `include_total`. El recuento lee todas las filas que coinciden, así que evítalo en colecciones grandes.

Una consulta iterable firmada devuelve su resultado en lotes, de 100 elementos cada uno de forma predeterminada. El iterador solicita el lote siguiente cuando lo necesita. Usa `with_fetch_size` para cambiar el tamaño del lote, hasta 10 000. Las consultas iterables firmadas no admiten filtros, criterios de ordenación ni desplazamientos.

## Filtros {#filters}

Al crear una consulta, puedes usar un filtro para que devuelva solo los resultados que coincidan con él.

Un filtro de colección compara campos y combina las comparaciones con `and`, `or` y `not`. La forma de texto se lee como una cláusula `WHERE` de SQL y funciona en el parámetro `filter` de una ruta y en la opción `--filter` de la CLI:

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| Texto | Rust | Coincide con |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1` | `field("a").eq(1)`, `.ne(1)` | Igual, distinto |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | Valores menores o mayores |
| `a in [1, 2]`, `a not in [1, 2]` | `.is_in([1, 2])`, `.not_in([1, 2])` | Uno de varios valores, o ninguno |
| `a is null`, `a is not null` | `.is_null()`, `.is_not_null()` | Valores ausentes o presentes |
| `exists(a)` | `.exists()` | Objetos que tienen el campo |

Usa `metadata.<key>` para filtrar por un valor de [metadatos](/es/blockchain/metadata.md).

## Ordenación {#sorting}

Una ruta de colección ordena por los campos que admite. Añade varias claves para resolver los empates y pon `-` delante de una clave para el orden descendente, por ejemplo `sort=-quantity,id`. Las colecciones de historial, como las transacciones, siempre devuelven primero la fila más reciente y no aceptan un orden.

## Referencia {#reference}

Consulta la [lista de consultas existentes](/es/reference/queries.md) para obtener información detallada sobre ellas.
