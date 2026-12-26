---
translation_locale: es
translation_source: /reference/peer-config/index.md
translation_source_hash: d82e506560e46db46767c35e94fd37786856596f36d1dd2de6e1dce0b057a6d7
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Configurando Iroha {#configuring-iroha}

La configuración del par de la red local se establece en TOML archivos. Esto es diferente de la configuración en cadena modificada a través de [`SetParameter`](/es/blockchain/instructions.md#setparameter) instrucciones. El comportamiento de producción debe representarse en una configuración archivo o un parámetro en cadena; las variables de entorno no son puertas de función.

Usar [`--config`](../iroha3d-cli#arg-config) CLI argumento para especificar la ruta al archivo de configuración.

Para consultar la configuración que el nodo en ejecución expone a los clientes, firma [`GET /v1/configuration`](/es/reference/torii-endpoints.md#configuration-reads-and-updates) con una clave de operador autorizada. Reinicia el nodo después de editar su archivo TOML.

## Plantilla {#template}

Para una descripción detallada de cada parámetro, por favor consulte la referencia [Parámetros](./params.md).

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Componiendo archivos de configuración {#composing-configuration-files}

Los archivos de configuración TOML tienen un campo adicional `extends`, que apunta a otros archivos TOML. Puede ser una sola ruta o múltiples rutas:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha leerá recursivamente todos los archivos especificados en `extends` y los compondrá en capas, donde los últimos sobrescriben a los anteriores a nivel de parámetros. Por ejemplo, si se lee `config.toml`:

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

La configuración resultante será `chain` de `a.toml`, `max_content_len` de `b.toml`, y `torii.address` de `config.toml` (sobrescribe `b.toml`).

## Solución de problemas {#troubleshooting}

Pasar [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI bandera para ver un rastro de cómo se lee y analiza la configuración.
