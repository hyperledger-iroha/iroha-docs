---
translation_locale: ja
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API コンソール {#torii-api-console}

稼働中の Torii エンドポイントが提供する最新の OpenAPI ドキュメントを使用して、ルートの調査、テストリクエストの送信、curl コマンドのコピー、クライアントコードの生成を行えます。

<ToriiApiConsole />

## 要件 {#requirements}

- Torii エンドポイントが `/openapi.json` を公開している必要があります。
- ブラウザーでテストするには、CORS でこのドキュメントのオリジンを許可する必要があります。
- ブラウザーがエンドポイントに直接到達できる必要があります。
- コードを生成するには、Node.js、pnpm、および OpenAPI Generator 用の Java ランタイムが必要です。

コンソールの既定値は `https://taira.sora.org` です。手元のマシンで Torii を実行している場合、ローカル開発では通常 `http://127.0.0.1:8080` を使用できます。

## まず Taira で試す {#try-taira-first}

クライアントを生成する前に、手元のマシンから公開 OpenAPI ドキュメントに到達できることを確認します：

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

次に、`https://taira.sora.org/openapi.json` をコンソールに貼り付け、`GET /status`、`GET /v1/domains`、`GET /v1/assets/definitions` などの読み取り専用ルートを試します。署名付きトランザクションや秘密鍵を使う処理は、ランタイム環境から秘密情報を読み込む SDK または CLI クライアントで行ってください。

## 生成されたクライアント {#generated-clients}

生成コマンドは、コンソールが読み込むものと同じ稼働中の OpenAPI ドキュメントを使用します。これは、JSON を使用する運用者、エクスプローラー、アプリ、テレメトリのルートに役立ちます。

署名付きの台帳トランザクション、署名付きクエリ、Norito ネイティブのペイロードには、公式の Iroha SDK を優先してください。OpenAPI クライアントは、署名の組み立て、アカウント鍵の管理、Norito トランザクションボディのエンコードを行いません。

OpenAPI Generator が対応しているすべてのジェネレーターを確認するには、次を実行します：

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
