---
translation_locale: ru
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Консоль Torii API {#torii-api-console}

С помощью актуального документа OpenAPI с работающей конечной точки Torii можно изучать маршруты, отправлять тестовые запросы, копировать команды curl и генерировать код клиента.

<ToriiApiConsole />

## Требования {#requirements}

- Конечная точка Torii должна предоставлять `/openapi.json`.
- Для проверки в браузере правила CORS должны разрешать источник этой документации.
- Браузер должен иметь прямой доступ к конечной точке.
- Для генерации кода нужны Node.js, pnpm и среда выполнения Java для OpenAPI Generator.

По умолчанию консоль использует `https://taira.sora.org`. Для локальной разработки обычно подходит `http://127.0.0.1:8080`, если Torii работает на вашем компьютере.

## Сначала попробуйте Taira {#try-taira-first}

Прежде чем генерировать клиент, проверьте, что публичный документ OpenAPI доступен с вашего компьютера:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Затем вставьте `https://taira.sora.org/openapi.json` в консоль и попробуйте маршрут только для чтения, например `GET /status`, `GET /v1/domains` или `GET /v1/assets/definitions`. Операции с подписанными транзакциями и закрытыми ключами выполняйте в клиенте SDK или CLI, который загружает секреты из вашего окружения.

## Сгенерированные клиенты {#generated-clients}

Команда генератора использует тот же актуальный документ OpenAPI, который загружает консоль. Это удобно для маршрутов JSON оператора, обозревателя, приложений и телеметрии.

Для подписанных транзакций реестра, подписанных запросов и нативных полезных нагрузок Norito предпочитайте официальные Iroha SDK. Клиенты OpenAPI не собирают за вас подписи, не управляют ключами аккаунтов и не кодируют тела транзакций Norito.

Чтобы посмотреть все генераторы, которые поддерживает OpenAPI Generator, выполните:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
