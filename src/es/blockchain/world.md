---
translation_locale: es
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Mundo {#world}

`World` es la entidad global que contiene a las demás entidades. En ella está todo lo que una consulta puede leer y una instrucción puede cambiar. En esta página se explica qué contiene `World`, cómo lo modifica un bloque confirmado y cómo un nodo almacena bloques y reconstruye su estado después de un reinicio. `World` consta de:

- parámetros en la cadena, como los límites de bloque y de transacción
- nodos registrados y la programación del consenso
- dominios registrados
- [cuentas](/es/blockchain/accounts.md) registradas y sus alias
- [definiciones de activos, saldos](/es/blockchain/assets.md), [NFT](/es/blockchain/nfts.md) y [RWA](/es/blockchain/rwas.md)
- [disparadores](/es/blockchain/triggers.md) registrados
- [roles](/es/blockchain/permissions.md#permission-groups-roles) registrados
- [definiciones de tokens de permiso](/es/blockchain/permissions.md#permission-tokens) registradas
- tokens de permiso de todas las cuentas
- [el ejecutor de tiempo de ejecución activo](/es/blockchain/permissions.md#runtime-validators)

Cuando se registran o se dan de baja dominios, nodos o roles, `World` es el destino de la [instrucción](/es/blockchain/instructions.md) de registro o de baja.

## Vista del estado mundial (WSV) {#world-state-view-wsv}

La vista del estado mundial es la representación en memoria del estado actual de la blockchain. Incluye `World`, los hashes de los bloques confirmados, los índices de transacciones y el comité de validadores actual. Las cargas útiles completas de los bloques se sirven desde Kura en lugar de duplicarse como datos mutables de la WSV.

La WSV es el estado que leen las consultas y que modifica la ejecución de bloques. No es por sí sola la fuente de verdad duradera. El historial duradero se almacena en [Kura](#kura-storage), y la WSV se puede reconstruir a partir de los bloques de Kura, o cargarse desde una instantánea del estado y ponerse después al día reproduciendo los bloques de Kura más recientes.

### Qué registra la WSV {#what-the-wsv-tracks}

La WSV es más amplia que el objeto `World`. En la práctica contiene:

- el `World`: parámetros, nodos, dominios, cuentas, activos, NFT, roles, permisos, disparadores, datos del ejecutor y otros objetos registrados del modelo de datos
- los hashes de los bloques confirmados y la última altura confirmada
- los índices de transacción a bloque que usan las consultas y los recibos
- la topología de confirmación actual y la anterior, que usa el consenso
- índices en memoria derivados de los bloques confirmados, como compromisos de disponibilidad de datos, cursores de recibos, intenciones de fijación y marcadores de proyección de consultas
- vistas de datos en un punto en el tiempo de la configuración de ejecución de software necesarias para la ejecución determinista de bloques, tales como criptografía, gobernanza, canal de procesamiento, contenido, liquidación y configuraciones SORA Nexus

Las consultas reciben normalmente una `StateView` de solo lectura sobre estas estructuras. Una vista es una instantánea coherente para ejecutar consultas; no permite modificar directamente la WSV.

### Cómo cambia la WSV {#how-the-wsv-changes}

Los cambios de la WSV se preparan antes de confirmarse. La ejecución de un bloque crea una capa de estado limitada al bloque, y cada transacción aceptada aplica sus instrucciones en una capa limitada a la transacción. Los disparadores de datos invocados por esas transacciones se ejecutan en el mismo contexto del bloque. Los disparadores de tiempo se evalúan después de los efectos de las transacciones del bloque.

Después de que el consenso confirma un bloque, el nodo aplica los bloques estrictamente en orden de altura:

1. Prepara el estado nuevo. Por lo general, reutiliza el resultado que calculó antes de votar; de lo contrario, ejecuta el bloque de nuevo.
2. Compara su resultado con el del certificado de confirmación.
3. Escribe de forma duradera en Kura el bloque y su certificado.
4. Confirma en un solo paso los cambios preparados de la WSV, de modo que los lectores nunca observan un bloque confirmado a medias.

Si el resultado propio del nodo difiere del resultado certificado, el nodo se detiene en lugar de aplicar el bloque. Entonces `iroha ops sumeragi status` informa `apply_diverged`. Las causas habituales son un estado dañado o una compilación de software distinta.

La regla crítica para el consenso es que los nodos deben llegar a la misma WSV a partir de los mismos bloques confirmados. Las modificaciones locales directas de los datos de la WSV eluden las instrucciones y hacen que los nodos discrepen durante la validación o la reproducción.

### Inicio y reproducción {#startup-and-replay}

Al iniciar, Iroha inicializa primero Kura y obtiene la altura de bloque almacenada. Después intenta cargar una instantánea del estado. Si no hay ninguna instantánea utilizable, Iroha crea un estado inicial y reproduce los bloques confirmados desde Kura. Si una instantánea es válida pero va por detrás de Kura, solo se reproduce el rango de alturas que falta.

La reproducción comprueba cada bloque almacenado y su certificado de confirmación, lo ejecuta y compara lo obtenido con el resultado certificado. Esto significa que Kura es la vía de recuperación de la WSV, mientras que las instantáneas son una optimización que evita reproducir toda la cadena.

De forma predeterminada, un nodo escribe una instantánea firmada cada 10 minutos en [`snapshot.store_dir`](/es/reference/peer-config/params.md#param-snapshot-store-dir).

::: info Las instantáneas necesitan el compromiso de estado con claves

Un nodo puede iniciarse desde una instantánea solo en una red que haya adoptado el compromiso de estado con claves, `iroha.keyed-state.radix-blake3.v1`, mediante una actualización del entorno de ejecución aprobada por la gobernanza. En otras redes, el nodo ignora las instantáneas que contienen datos y reproduce la cadena desde el génesis, así que un reinicio tarda más a medida que crece la cadena.

:::

## Almacenamiento de Kura {#kura-storage}

_Kura_ es el almacenamiento persistente de bloques de Iroha. Guarda bloques firmados y metadatos de recuperación. No guarda una segunda copia mutable de la WSV.

El almacenamiento de Kura tiene su raíz en [`kura.store_dir`](/es/reference/peer-config/params.md#param-kura-store-dir). Dentro de esa raíz, la cadena global y cada carril certificado tienen sus propios archivos:

| Ruta | Propósito |
| --- | --- |
| `blocks/canonical/blocks.data` | Bloques firmados contiguos, delimitados con Norito, cada uno con su certificado de confirmación. |
| `blocks/canonical/blocks.index` | Entradas `(start, length)` de tamaño fijo que asocian la altura de bloque a los bytes de `blocks.data`. |
| `blocks/canonical/blocks.hashes` | Hashes de los bloques por altura, para una búsqueda rápida y la validación al inicio. |
| `blocks/canonical/blocks.count.norito` | Marca de confirmación duradera que registra cuántas entradas del índice de bloques se pueden usar con seguridad. |
| `blocks/canonical/da_blocks/` | Cargas útiles de bloques desalojadas, que se conservan fuera de `blocks.data` cuando el control del presupuesto de disco saca los cuerpos antiguos del archivo activo. |
| `blocks/canonical/pipeline/sidecars.norito` y `sidecars.index` | Archivos auxiliares de recuperación del flujo de procesamiento, indexados por altura de bloque. |
| `lanes/<instance>/` | Bloques certificados de una encarnación de un [carril](/es/blockchain/lanes-and-dataspaces.md), un archivo por cada altura de carril. |

Hay dos directorios junto a la raíz de Kura, no dentro de ella:

| Ruta | Propósito |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | Cuerpos de bloques que el nodo ha aceptado pero todavía no ha aplicado. |
| `<store_dir>-sumeragi-records/` | Registros de seguridad de lo que ha firmado este validador. Exclúyelos de las copias de seguridad y nunca los copies; consulta [Cambios de vista y recuperación](/es/blockchain/consensus.md#view-changes-and-recovery). |

Kura mantiene en memoria un vector compacto de la cadena: cada altura tiene el hash del bloque y, de forma opcional, el cuerpo del bloque. El bloque génesis permanece en caché, y los [`kura.blocks_in_memory`](/es/reference/peer-config/params.md#param-kura-blocks-in-memory) bloques más recientes, sin contar el génesis, conservan sus cuerpos en memoria. Los cuerpos de los bloques más antiguos se descartan de la memoria y se vuelven a cargar desde los archivos de Kura cuando hacen falta.

Durante la inicialización, el modo `strict`, que es el predeterminado, valida cada bloque almacenado y su enlace con el bloque padre. El modo `fast` es solo para emergencias: el nodo inicia un diagnóstico limitado desde una instantánea firmada y no participa en el consenso. Vuelve a `strict` después. Consulta [`kura.init_mode`](/es/reference/peer-config/params.md#param-kura-init-mode).

Kura escribe los bloques nuevos mediante un proceso de escritura en segundo plano. Este añade las cargas útiles, los hashes y las entradas del índice de los bloques, y después avanza la marca duradera de recuento según la política de fsync configurada: `batched` de forma predeterminada, o `always`. Cuando el control del presupuesto de disco está activo, Kura puede desalojar los cuerpos de bloques más antiguos a `da_blocks/` y mantener disponibles los hashes y las entradas del índice para la validación y la búsqueda. De forma predeterminada no hay límite de disco.
