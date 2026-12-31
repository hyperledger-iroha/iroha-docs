---
translation_locale: zh-hans
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API 控制台 {#torii-api-console}

使用正在运行的 Torii 端点所提供的实时 OpenAPI 文档，查看路由、发送测试请求、复制 curl 命令并生成客户端代码。

<ToriiApiConsole />

## 要求 {#requirements}

- Torii 端点必须提供 `/openapi.json`。
- 在浏览器中测试时，CORS 必须允许本文档站点的来源。
- 浏览器必须能够直接访问该端点。
- 生成代码需要 Node.js、pnpm，以及供 OpenAPI Generator 使用的 Java 运行时。

控制台默认使用 `https://taira.sora.org`。如果在自己的机器上运行 Torii，本地开发通常使用 `http://127.0.0.1:8080`。

## 先试用 Taira {#try-taira-first}

在生成客户端之前，检查是否可以从你的机器访问公开的 OpenAPI 文档：

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

然后将 `https://taira.sora.org/openapi.json` 粘贴到控制台中，并尝试一个只读路由，例如 `GET /status`、`GET /v1/domains` 或 `GET /v1/assets/definitions`。已签名交易和涉及私钥的流程，应留给从你的运行时环境中加载机密信息的 SDK 客户端或 CLI 客户端处理。

## 生成的客户端 {#generated-clients}

生成器命令使用与控制台所加载的相同的实时 OpenAPI 文档。这适用于 JSON 形式的运维路由、区块浏览器路由、应用路由和遥测路由。

对于已签名的账本交易、已签名的查询和 Norito 原生载荷，优先使用官方 Iroha SDK。OpenAPI 客户端不会为你组装签名、管理账户密钥或对 Norito 交易正文进行编码。

要查看 OpenAPI Generator 支持的所有生成器，运行：

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
