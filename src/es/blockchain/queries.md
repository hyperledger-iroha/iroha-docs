---
translation_locale: es
translation_source: /blockchain/queries.md
translation_source_hash: 167157481c6e0b13b435a8e50a0c31e88f1980f3f9631de43f79325d2bcce9a1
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

Los resultados de las consultas se pueden [ordenar](#sorting), [paginar](#pagination) y [filtrar](#filters) en el nodo, todo a la vez.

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

for domain in client.client().query(FindDomains).execute()? {
    println!("{}", domain?.id());
}
```

Los demás SDK ofrecen las mismas lecturas de colecciones; consulta las [guías de cada lenguaje](/es/guide/tutorials/index.md). En la línea de comandos, usa los subcomandos `list` y `get`, por ejemplo `iroha ledger asset list`.

## Paginación {#pagination}

Una ruta de colección devuelve una página cada vez. `limit` fija el tamaño de la página. Si hay más filas, la respuesta contiene `next_cursor`. Envíalo de vuelta sin modificarlo, con el mismo filtro y el mismo orden, para obtener la página siguiente. Detente solo cuando falte `next_cursor`: una página puede ser corta, o incluso estar vacía, aunque queden más filas. En Rust, `client.list(...)` sigue el cursor por ti y `client.list_page(...)` devuelve una sola página.

La respuesta no incluye un total a menos que pidas `include_total`. El recuento lee todas las filas que coinciden, así que evítalo en colecciones grandes.

Una consulta iterable del libro mayor devuelve su resultado en lotes, de 100 elementos cada uno de forma predeterminada. El iterador solicita el lote siguiente cuando lo necesita. Usa `with_fetch_size` para cambiar el tamaño del lote, hasta 10 000, y `with_pagination` para fijar un desplazamiento y un límite.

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

Una consulta iterable del libro mayor acepta un predicado tipado con `filter` o `filter_with`.

## Ordenación {#sorting}

Una ruta de colección ordena por los campos que admite. Añade varias claves para resolver los empates y pon `-` delante de una clave para el orden descendente, por ejemplo `sort=-quantity,id`. Las colecciones de historial, como las transacciones, siempre devuelven primero la fila más reciente y no aceptan un orden.

Una consulta iterable del libro mayor ordena por una clave de [metadatos](/es/blockchain/metadata.md). Un uso típico es una cuenta con una entrada de metadatos `registered-on`, que te permite enumerar las cuentas en el orden de su registro. Usa `with_sorting(Sorting::by_metadata_key(key))`.

## Referencia {#reference}

Consulta la [lista de consultas existentes](/es/reference/queries.md) para obtener información detallada sobre ellas.
