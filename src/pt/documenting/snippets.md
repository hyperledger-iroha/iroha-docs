---
translation_locale: pt
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Trechos de código {#code-snippets}

Os trechos de código gerados mantêm os exemplos vinculados ao código, à configuração e aos esquemas da revisão do Iroha que os produziu.

## Atualizar os artefatos do Iroha {#refreshing-iroha-artifacts}

Os trechos derivados do Iroha são incluídos no repositório para que as compilações comuns do site não exijam acesso à rede nem um repositório vizinho. Atualize-os explicitamente:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

O fluxo de trabalho `etc/refresh-iroha.ts`, incluído no repositório, compara o checkout limpo do código-fonte com `provenance/iroha.json`, gera novamente `/src/snippets` e o snapshot OpenAPI do Torii e atualiza os hashes SHA-256. Revise em conjunto as mudanças de conteúdo e de proveniência. A instalação normal de dependências e as compilações do VitePress usam os arquivos incluídos no repositório sem buscar uma branch mutável.

## Incluir trechos {#including-snippets}

Use a [sintaxe de trechos de código do VitePress](https://vitepress.dev/guide/markdown#import-code-snippets) para incluir código-fonte gerado ou local:

```md
<<< @/snippets/client.template.toml
```

Uma região de código nomeada pode ser incluída com o acréscimo do nome da região:

```md
<<< @/example_code/lorem.rs#ipsum
```

Mantenha pequenos os exemplos escritos à mão. Prefira artefatos atualizados do código-fonte para interfaces públicas, modelos de configuração, esquemas gerados e saídas de comandos.
