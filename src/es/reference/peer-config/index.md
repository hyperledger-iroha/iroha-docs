---
translation_locale: es
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Configurar Iroha {#configuring-iroha}

La configuración local de los nodos se define en archivos TOML. Es distinta de la configuración en la cadena, que se cambia mediante instrucciones [`SetParameter`](/es/blockchain/instructions.md#setparameter). El comportamiento en producción debe estar representado en un archivo de configuración o en un parámetro en la cadena; las variables de entorno no sirven para activar funciones.

En esta página se muestra cómo escribir un archivo de nodo, dividirlo en varios archivos y comprobar el resultado. Para una introducción, consulta [Configurar un nodo](/es/guide/configure/overview.md).

Usa el argumento [`--config`](../iroha3d-cli#arg-config) de la CLI para indicar la ruta del archivo de configuración.

Para consultar la configuración que el nodo en ejecución expone a los clientes, firma [`GET /v1/configuration`](/es/reference/torii-endpoints.md#operator-request-protocol) con una clave de operador autorizada. Reinicia el nodo después de editar su archivo TOML.

`kagami node init` escribe un archivo de nodo que ya funciona. El archivo útil más pequeño extiende un archivo que comparten todos los nodos y añade los valores de un solo nodo:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Plantilla {#template}

[Parámetros de configuración](./params.md) explica los ajustes habituales. [Todos los ajustes del nodo](./all-parameters.md) enumera todos los ajustes e indica qué ocurre con los desconocidos, los renombrados y los eliminados.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Componer archivos de configuración {#composing-configuration-files}

Los archivos de configuración TOML tienen un campo adicional `extends` que apunta a otros archivos TOML. Puede ser una sola ruta o varias:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha lee de forma recursiva todos los archivos indicados en `extends` y los compone en capas, en las que los últimos sobrescriben a los anteriores parámetro a parámetro. Por ejemplo, al leer `config.toml`:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

La configuración resultante será `chain` de `a.toml`, `max_content_len` de `b.toml` y `torii.address` de `config.toml` (sobrescribe el de `b.toml`).

También se aplican estas reglas:

- Una ruta en `extends` parte del directorio del archivo que la contiene.
- Cuando inicias el nodo con `--config`, este no lee valores de configuración de las variables de entorno.
- Una lista es un solo valor. Un archivo posterior sustituye la lista entera.
- Un archivo de nodo puede cargar como máximo 64 archivos, con una profundidad de 32 niveles. Los archivos no pueden hacer referencia unos a otros en círculo ni ser enlaces simbólicos.

## Solución de problemas {#troubleshooting}

Comprueba un archivo sin iniciar el nodo. El comando informa de los ajustes que faltan, son incorrectos o son desconocidos:

```bash
iroha3d --config config.toml --check-config
```

Pasa la opción [`--trace-config`](../iroha3d-cli#arg-trace-config) de la CLI para ver una traza de cómo se lee y se analiza la configuración.
