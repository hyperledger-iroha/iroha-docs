---
translation_locale: zh-hant
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API 主控台 {#torii-api-console}

使用執行中的 Torii 端點所提供的即時 OpenAPI 文件，檢視路由、傳送測試請求、複製 curl 命令並產生用戶端程式碼。

<ToriiApiConsole />

## 需求 {#requirements}

- Torii 端點必須公開 `/openapi.json`。
- 瀏覽器測試需要 CORS 允許此文件網站的來源。
- 瀏覽器必須能夠直接連線至該端點。
- 產生程式碼需要 Node.js、pnpm，以及供 OpenAPI Generator 使用的 Java 執行環境。

主控台預設使用 `https://taira.sora.org`。當您在自己的機器上執行 Torii 時，本機開發通常可以使用 `http://127.0.0.1:8080`。

## 先試用 Taira {#try-taira-first}

產生用戶端之前，請檢查是否可以從您的機器連線至公開的 OpenAPI 文件：

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

然後將 `https://taira.sora.org/openapi.json` 貼到主控台，並嘗試唯讀路由，例如 `GET /status`、`GET /v1/domains` 或 `GET /v1/assets/definitions`。需要已簽署交易與私鑰的流程，請留給會從執行階段環境載入機密資訊的 SDK 或 CLI 用戶端。

## 產生的用戶端 {#generated-clients}

產生器命令使用與主控台所載入相同的即時 OpenAPI 文件。它適用於 JSON 的維運、區塊瀏覽器、應用程式與遙測路由。

對於已簽署的帳本交易、已簽署的查詢與 Norito 原生酬載，請優先使用官方的 Iroha SDK。OpenAPI 用戶端不會為您組合簽章、管理帳戶金鑰或編碼 Norito 交易本文。

若要檢視 OpenAPI Generator 支援的每個產生器，請執行：

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
