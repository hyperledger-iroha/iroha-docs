---
translation_locale: es
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Fragmentos de código {#code-snippets}

Los fragmentos de código generados mantienen los ejemplos vinculados al código, la configuración y los esquemas de la revisión de Iroha que los produjo.

## Actualizar los artefactos de Iroha {#refreshing-iroha-artifacts}

Los fragmentos derivados de Iroha se guardan en el repositorio para que las compilaciones normales del sitio no requieran acceso a la red ni un repositorio contiguo. Actualízalos de forma explícita:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

El flujo de trabajo `etc/refresh-iroha.ts`, incluido en el repositorio, verifica la copia de trabajo limpia del código fuente con `provenance/iroha.json`, regenera `/src/snippets` y la instantánea de OpenAPI de Torii, y actualiza los hashes SHA-256. Revisa juntos los cambios de contenido y de procedencia. La instalación normal de dependencias y las compilaciones de VitePress usan los archivos guardados en el repositorio sin descargar una rama que pueda cambiar.

## Incluir fragmentos {#including-snippets}

Usa la [sintaxis de fragmentos de código de VitePress](https://vitepress.dev/guide/markdown#import-code-snippets) para incluir código fuente generado o local:

```md
<<< @/snippets/client.template.toml
```

Se puede incluir una región de código con nombre añadiendo al final el nombre de la región:

```md
<<< @/example_code/lorem.rs#ipsum
```

Procura que los ejemplos escritos a mano sean pequeños. Da preferencia a los artefactos actualizados del código fuente para las interfaces públicas, las plantillas de configuración, los esquemas generados y la salida de los comandos.
