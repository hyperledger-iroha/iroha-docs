---
translation_locale: pt
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Console da API do Torii {#torii-api-console}

Use o documento OpenAPI ativo de um endpoint do Torii em execução para inspecionar rotas, enviar requisições de teste, copiar comandos curl e gerar código de cliente.

<ToriiApiConsole />

## Requisitos {#requirements}

- O endpoint do Torii deve expor `/openapi.json`.
- Os testes no navegador exigem que o CORS permita a origem desta documentação.
- O navegador deve conseguir acessar o endpoint diretamente.
- A geração de código exige Node.js, pnpm e um ambiente de execução Java para o OpenAPI Generator.

O console usa `https://taira.sora.org` por padrão. O desenvolvimento local geralmente funciona com `http://127.0.0.1:8080` quando você executa o Torii em sua máquina.

## Experimentar primeiro a Taira {#try-taira-first}

Antes de gerar um cliente, verifique se o documento OpenAPI público está acessível a partir da sua máquina:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Em seguida, cole `https://taira.sora.org/openapi.json` no console e experimente uma rota somente leitura, como `GET /status`, `GET /v1/domains` ou `GET /v1/assets/definitions`. Reserve os fluxos com transações assinadas e chaves privadas para um SDK ou um cliente de CLI que carregue segredos do seu ambiente de execução.

## Clientes gerados {#generated-clients}

O comando do gerador usa o mesmo documento OpenAPI ativo que o console carrega. Isso é útil para rotas JSON de operador, do explorador, de aplicações e de telemetria.

Para transações assinadas do livro-razão, consultas assinadas e cargas úteis nativas em Norito, prefira os SDKs oficiais do Iroha. Os clientes OpenAPI não montam assinaturas, não gerenciam chaves de conta nem codificam corpos de transação em Norito para você.

Para inspecionar todos os geradores compatíveis com o OpenAPI Generator, execute:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
