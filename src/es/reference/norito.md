---
translation_locale: es
translation_source: /reference/norito.md
translation_source_hash: 38f263305df28e815e6c35a8f6d34e3b1017de3626f7c86ded2a01d33a0ae1e9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Norito {#norito}

Norito es la capa de serialización canónica de Iroha. Es el formato de bytes que se usa cuando los nodos, los SDK, las herramientas de la CLI, Torii, Kura y los artefactos generados deben coincidir exactamente en la misma carga útil.

Usa Norito cuando los datos formen parte del consenso, la firma, el cálculo de hashes, la persistencia o la interoperabilidad entre varios SDK. Usa JSON cuando un endpoint ofrezca de forma explícita una proyección legible para operadores, paneles o depuración rápida.

En esta página se explica cómo se construye una trama Norito, cómo la comprueban los decodificadores y qué funciones auxiliares y opciones usan los desarrolladores de Iroha. Los desarrolladores de aplicaciones normalmente pueden dejar que un SDK produzca y lea estos bytes.

## Dónde aparece Norito {#where-norito-appears}

| Superficie | Cómo se usa Norito |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Transacciones y consultas | Las cargas útiles firmadas de transacciones y consultas que se envían a través de Torii se codifican en Norito. |
| Génesis | `kagami genesis sign` produce un bloque `.nrt` firmado que los nodos cargan al iniciarse. |
| Respuestas tipadas de Torii | Los endpoints que admiten respuestas binarias tipadas usan `Accept: application/x-norito`. |
| SDK | Los clientes de Rust, Python, JavaScript, Kotlin/Java, Swift, Android y .NET usan constructores o bindings de Norito en lugar de montar los bytes a mano. |
| Almacenamiento de Kura | Los bloques, sus registros auxiliares y los diarios de recuperación se guardan como datos Norito. |
| Manifiestos | Los manifiestos de SORA Nexus, de disponibilidad de datos, de SoraFS, de streaming y los orientados a aplicaciones usan Norito cuando el manifiesto se debe firmar o cuando se debe calcular su hash. |
| Streaming | Norito Streaming usa manifiestos, cabeceras de segmento, tramas de control y datos de prueba de conformidad en Norito. |

Norito no es un lenguaje de contratos inteligentes. Es el sobre y el códec deterministas que transportan transacciones, llamadas a contratos, manifiestos y cargas útiles tipadas de la API.

## Modelo de carga útil {#payload-model}

Toda carga útil Norito que se transmite o se guarda en disco se enmarca con una cabecera seguida de los bytes codificados de la carga útil. Las cargas útiles sin cabecera (bare) se reservan para el cálculo interno de hashes, las pruebas de rendimiento y las API auxiliares que envuelven de inmediato el resultado en una cabecera antes del transporte.

| Campo de la cabecera | Tamaño | Propósito |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| Número mágico | 4 bytes | ASCII `NRT0`; sirve para rechazar cuanto antes los datos que no son Norito. |
| Versión mayor | 1 byte | Versión mayor del formato. Las cargas útiles actuales usan `0`. |
| Versión menor | 1 byte | Diseño de la carga útil: `0x00` para el diseño estándar, `0x01` para el diseño denso. |
| Hash del esquema | 16 bytes | Identidad del tipo que usan los decodificadores tipados para rechazar cargas útiles inesperadas. |
| Compresión | 1 byte | `0 = None`, `1 = Zstd`. Los valores desconocidos se rechazan. |
| Longitud de la carga útil | 8 bytes | Longitud de la carga útil sin comprimir como `u64` little-endian. |
| CRC64 | 8 bytes | Suma de comprobación CRC64-XZ de la carga útil sin comprimir, en little-endian. |
| Indicadores | 1 byte | Indicadores de diseño del diseño estándar; siempre `0x00` en el diseño denso. |

<ByteLayout name="norito">

1. Los cuatro primeros bytes forman `NRT0`. Cualquier otra cosa no es Norito.
2. La versión mayor es `0`.
3. La versión menor selecciona el diseño de la carga útil: `00` para el diseño estándar.
4. El hash del esquema identifica el tipo, de modo que un decodificador nunca lee el tipo equivocado.
5. El byte de compresión es `00` si no hay compresión o `01` para Zstd.
6. La longitud de la carga útil cuenta los bytes después de descomprimir.
7. La suma de comprobación CRC64 detecta bytes dañados en la carga útil.
8. Los indicadores describen el diseño de los prefijos de longitud.

</ByteLayout>

La cabecera ocupa 40 bytes. Los decodificadores validan el número mágico, la versión, la máscara de indicadores admitidos, la longitud de la carga útil, la suma de comprobación y el hash del esquema antes de reconstruir el valor tipado. Una trama sin comprimir en el diseño estándar puede tener bytes a cero entre la cabecera y la carga útil para que esta empiece con la alineación que necesita su tipo. Los decodificadores comprueban el número exacto de estos bytes.

## Indicadores de diseño {#layout-flags}

Norito guarda las opciones de diseño en el último byte de la cabecera. Las utilidades v1 predeterminadas emiten `COMPACT_LEN` (`0x02`) para usar prefijos compactos de longitud en cada valor. Los prefijos explícitos de longitud de ancho fijo siguen siendo legibles cuando quien llama codifica con `flags = 0x00`.

| Indicador | Hexadecimal | Efecto |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | Usa varints canónicos sin signo para los prefijos de longitud de cada valor. |

Todos los demás bits están reservados. Los codificadores nunca emiten un bit reservado, y los decodificadores rechazan una cabecera que contenga alguno.

Los indicadores son explícitos. Los decodificadores no deducen el diseño a partir de la forma de la carga útil ni de heurísticas. Las combinaciones desconocidas o no válidas se rechazan para que todos los nodos interpreten una carga útil de la misma manera.

### Diseño denso {#dense-layout}

El diseño denso es un segundo diseño de carga útil, más pequeño. Una trama lo selecciona con la versión menor `0x01` y los indicadores `0x00`. Se diferencia del diseño estándar en lo siguiente:

- cada prefijo de longitud y cada recuento de secuencias, mapas y conjuntos es un varint en su forma más corta
- los arrays de bytes de tamaño fijo y las secuencias de bytes se guardan como bytes sin procesar, sin una longitud para cada byte
- la etiqueta de un enum es un varint en lugar de un entero de 4 bytes
- la trama no tiene relleno de alineación

Los codificadores producen el diseño estándar salvo que quien los llama pida el denso, y una trama de un diseño nunca se decodifica como si fuera del otro. La función auxiliar de almacenamiento `to_storage_bytes` escribe tramas densas. Ninguna definición del libro mayor selecciona el diseño denso, así que las transacciones, las consultas y los bloques usan el estándar.

## Reglas de codificación {#encoding-rules}

Norito usa diseños deterministas para las formas de datos habituales que aparecen en el modelo de datos de Iroha:

Las reglas siguientes describen el diseño estándar.

- Las cadenas son `[len][utf8-bytes]`; `len` sigue `COMPACT_LEN` cuando está activado.
- Cuando `COMPACT_LEN` está activado, la longitud de cada valor usa un varint compacto.
- Cuando `COMPACT_LEN` está ausente, la longitud de cada valor es un `u64` little-endian de 8 bytes.
- Las cabeceras de longitud de las secuencias son `u64` little-endian fijos de 8 bytes en v1.
- `Vec<u8>` se codifica como `[len_u64][raw-bytes]` en lugar de una longitud por byte.
- Las demás secuencias guardan cada elemento como `[len][payload]`.
- Los structs guardan sus campos en el orden de declaración, cada uno como `[len][payload]`. La forma binaria no contiene nombres de campo, número de campos ni tabla de desplazamientos.
- Un enum es una etiqueta `u32` little-endian de 4 bytes seguida de los campos de la variante.
- Los mapas codifican el número de entradas con un `u64` fijo y usan un orden determinista de las claves. Las entradas de `HashMap` se ordenan por clave antes de codificarse; `BTreeMap` usa su orden natural.
- `BigInt` usa los bytes mínimos en complemento a dos, en little-endian, con una longitud en bytes de tipo `u32`. El valor es un entero con signo de 4096 bits, así que necesita como máximo 512 bytes.
- `Numeric` se codifica como `(mantissa, scale)`, donde la mantisa guarda el valor entero y la escala guarda el número de decimales.

Estas reglas son importantes para las firmas y los hashes. Dos SDK que construyen la misma transacción lógica deben producir los mismos bytes canónicos.

## Hashes de esquema {#schema-hashes}

Las cargas útiles tipadas de Norito llevan en la cabecera un hash del esquema de 16 bytes. El hash es el principio de un resumen SHA-256 del nombre de protocolo declarado para el tipo, como `iroha.numeric.QuantityValueV1`. Los tipos de Rust declaran ese nombre con `#[derive(NoritoSchema)]` y `#[norito_schema(name = "...")]`, de modo que mover o renombrar un tipo de Rust no cambia sus tramas.

Los decodificadores tipados rechazan los esquemas que no coinciden. Esto evita que los clientes decodifiquen por accidente una trama Norito válida con el tipo equivocado, y es el modo de fallo habitual cuando los datos de prueba de un SDK se desvían del modelo de datos del nodo.

## Compresión y aceleración {#compression-and-acceleration}

Norito admite compresión explícita y adaptativa sin cambiar la carga útil lógica:

| Característica | Propósito |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes` | Codificar una cabecera seguida de una carga útil sin comprimir. |
| `to_compressed_bytes` | Codificar con Zstd y registrar la etiqueta de compresión en la cabecera. |
| `to_bytes_auto` | Aplicar heurísticas deterministas para decidir si vale la pena comprimir. |
| Aceleración de CRC64 | Usa CRC64-XZ portátil en todas partes, con CLMUL en x86_64 o PMULL en aarch64 cuando está disponible. |
| `to_storage_bytes` | Codificar un registro de almacenamiento en el diseño denso y conservar la más pequeña de las dos formas, sin comprimir o con Zstd. |
| CRC64 y compresión en GPU | Funciones auxiliares opcionales pueden acelerar las cargas útiles grandes y, si no es posible, recurren a las rutas de CPU. CRC64 admite Metal y CUDA; la compresión admite Metal. |

La aceleración por hardware nunca cambia el contenido decodificado. Los aceleradores de CRC y JSON deben coincidir bit a bit con la salida portable. Los bytes de la trama Zstd pueden diferir entre los codificadores de CPU y GPU, pero la carga útil decodificada y los metadatos de la cabecera Norito siguen siendo deterministas para la validación.

## Compatibilidad con JSON {#json-support}

Norito incluye una implementación nativa de JSON para los endpoints y las herramientas que necesitan JSON sin salir del sistema de tipos de Norito.

| Característica de JSON | Caso de uso |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | Codificación y decodificación deterministas de JSON tipado. |
| Funciones auxiliares de formato legible y de escritura | Salida de la CLI, datos de prueba e integración de streaming con `std::io`. |
| Valores DOM | Manipulación mediante programación con el modelo de valores JSON de Norito. |
| JSON tipado rápido | Decodificación y codificación basadas en una cinta estructural para los tipos de respuesta más frecuentes. |
| Lector sin copia | Análisis de tokens que toma prestadas las cadenas de la entrada cuando es posible. |
| Aceleradores de la etapa 1 | Indexación estructural opcional con AVX2, NEON, Metal o CUDA, con alternativa escalar. |

El código de Iroha debería dar preferencia a las utilidades `norito::json` para las cargas útiles tipadas de la API. Añadir `serde_json` sin más a las rutas de producción supone el riesgo de apartarse del esquema y del tratamiento de los campos que esperan los SDK y los extractores de Torii.

## Derivación automática {#derive-support}

Los tipos de datos de Rust usan por lo general macros derive en lugar de código de códec manual. La capa derive puede generar códecs binarios Norito, esquemas y utilidades JSON.

Los atributos de campo habituales son:

| Atributo | Efecto |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]` | Usa un nombre estable en el esquema y en JSON. La forma binaria no guarda nombres de campo. |
| `#[norito(skip)]` | El codificador omite el campo. El decodificador proporciona su valor `Default`. |
| `#[norito(default)]` | Usa `Default` cuando el campo no aparece en JSON. El campo sigue siendo obligatorio en la forma binaria. |
| `#[norito(skip_serializing_if = "...")]` | Omite el campo en JSON cuando se cumple el predicado. |
| `#[norito(flatten)]` | Coloca los campos de un struct anidado directamente en el objeto que lo contiene. |
| `#[norito(with = "module")]` | Delega la codificación y decodificación JSON del campo en un módulo auxiliar. |

Los contenedores también aceptan `rename_all`, `deny_unknown_fields`, `tag`, `content` y `validate`, que indica una función que comprueba un valor después de la decodificación binaria. El conjunto es cerrado: un atributo desconocido es un error de compilación.

Las macros derive también exponen estimaciones de la longitud codificada y cálculos de la longitud exacta cuando es posible. Los codificadores usan esas estimaciones para reservar búferes y evitar copias adicionales.

## Familias de características del crate {#crate-feature-families}

Al compilar Iroha o los enlaces de los SDK desde el código fuente, las características de Norito seleccionan qué utilidades y aceleradores están disponibles:

| Familia de características | Qué habilita |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec` | El conjunto predeterminado: compresión, codificación por columnas, lectores y escritores de JSON y aceleración portátil. |
| `base-codec` | El códec mínimo, compatible con JSON. |
| `compression` | Compatibilidad con Zstd para las cargas útiles con cabecera. |
| `columnar` | Norito Column Blocks, códecs de filas adaptativos y vistas prestadas para rutas con muchos recorridos; se incluye en el conjunto de características predeterminado `node-codec`. |
| `simd-accel` | Aceleración por CPU cuando está disponible, con una alternativa determinista. |
| `json` | Analizador, escritor y DOM nativos de JSON, derives tipados y rutas rápidas. |
| `json-std-io` | Funciones auxiliares de lectura y escritura basadas en la implementación de JSON. |
| `parallel-stage1-rayon` | Indexación estructural de JSON en varios hilos. |
| `metal-stage1`, `cuda-stage1` | Backends opcionales de GPU para el índice estructural de JSON. |
| `metal-crc64`, `cuda-crc64` | Funciones auxiliares opcionales de CRC64 en GPU para cargas útiles grandes. |
| `gpu-compression` | Aceleración opcional de Zstd con Metal para cargas útiles grandes. |
| `stage1-validate` | Validación de depuración que compara los índices estructurales de JSON acelerados con la salida escalar. |

La disponibilidad de las características puede variar entre SDK y perfiles de compilación de versión. El formato de transmisión sigue dependiendo de la cabecera y del esquema, no de las opciones de compilación locales. Las macros derive, las longitudes compactas y las comprobaciones de panic en torno a los decodificadores que pueden fallar están siempre disponibles y no necesitan ninguna característica.

## Torii y Norito RPC {#torii-and-norito-rpc}

Torii expone JSON en muchas rutas de operador, pero las rutas binarias tipadas usan Norito. El tipo de contenido de los cuerpos HTTP Norito tipados actuales es `application/x-norito`.

Usa estas cabeceras cuando un endpoint acepte o devuelva Norito tipado:

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

Cuando un endpoint admite ambas representaciones, los clientes pueden enviar una lista de preferencias explícita:

```http
Accept: application/x-norito, application/json
```

Los fallos de decodificación se presentan como errores tipados de Torii y se cuentan en la telemetría. Las causas habituales son un número mágico no válido, una versión no admitida, un indicador de característica no admitido, una suma de comprobación que no coincide, UTF-8 con formato incorrecto, una etiqueta de enum no válida y un esquema que no coincide.

Los ajustes `torii.transport.norito_rpc` controlan quién puede enviar cuerpos de solicitud en Norito. `stage = "ga"`, el valor predeterminado, admite a todos los clientes; `"canary"` admite solo los tokens de `allowed_clients`; `"disabled"` rechaza los cuerpos en Norito. Define `require_mtls` cuando un proxy de entrada deba presentar un certificado de cliente. Conviene que los paneles de los operadores sigan la latencia de las solicitudes, los fallos, las conexiones activas, los bytes de respuesta y `torii_norito_decode_failures_total` por separado del tráfico JSON.

## Norito Streaming {#norito-streaming}

Norito Streaming extiende el mismo enfoque determinista a las interfaces de medios y de transporte en tiempo real. Sus elementos principales son:

| Función de streaming | Propósito |
| --- | --- |
| Manifiestos | Declaran los compromisos de los segmentos, las rutas de privacidad, las capacidades, el perfil del códec, el conjunto de cifrado y los metadatos de la clave de contenido. |
| Cabeceras de segmento | Vinculan el número de segmento, la duración, el número de fragmentos, los tiempos, el modo de entropía, el resumen de audio y las raíces de Merkle. |
| Compromisos de fragmentos | Permiten a los espectadores y a los nodos de retransmisión verificar los fragmentos de la carga útil con el manifiesto antes de servirlos o decodificarlos. |
| Tramas de control | Transportan anuncios de manifiestos, información de retorno, actualizaciones de claves y negociación de capacidades. |
| Actualizaciones de claves HPKE | Rotan los secretos de transporte con el conjunto negociado y contadores que aumentan de forma monótona. |
| Negociación de capacidades | Calcula la intersección de los bits de características admitidos, los límites de los datagramas, la cadencia de la información de retorno y los requisitos de privacidad. |
| FEC e información de retorno | Usan informes deterministas del receptor y decisiones de paridad para rutas en tiempo real con pérdidas. |
| Vectores de conformidad | Los datos de prueba compartidos entre lenguajes demuestran que los SDK decodifican los mismos manifiestos, segmentos y flujos de entropía. |

Los códecs y perfiles de entropía específicos del streaming son independientes del formato principal de Norito para transacciones y consultas, pero sus manifiestos y datos de control siguen usando Norito, de modo que se puedan reproducir las evidencias del enrutamiento, la facturación y las auditorías.

## Recomendaciones operativas {#operational-guidance}

- Da preferencia a los constructores de los SDK y a los enlaces generados frente a los bytes Norito creados a mano.
- Trata un esquema que no coincide como un problema de versión o de datos de prueba, no como un fallo transitorio de la red.
- Archiva los artefactos `.nrt`, `.norito` y de manifiesto en el paquete de la versión o del incidente que los produjo.
- Usa Norito como fuente de verdad para los datos firmados, con hash o persistentes. Usa las proyecciones JSON para los paneles y la inspección manual.
- Cuando añadas un nuevo endpoint tipado de Torii, documenta si acepta JSON, Norito o ambos, y expón los tipos de contenido admitidos en `/openapi.json`.
- Antes de habilitar un acelerador, ejecuta pruebas de paridad con la salida escalar. Si un acelerador falla, usa la alternativa escalar determinista. La semántica de la carga útil no debe cambiar.

## Páginas relacionadas {#related-pages}

- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Referencia del génesis](/es/reference/genesis.md)
- [Esquema del modelo de datos](/es/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/es/guide/tutorials/javascript.md)
- [Python SDK](/es/guide/tutorials/python.md)
- [SDK de Swift e iOS](/es/guide/tutorials/swift.md)

## Referencias del repositorio original {#upstream-references}

- [Especificación del formato Norito](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/norito/README.md)
