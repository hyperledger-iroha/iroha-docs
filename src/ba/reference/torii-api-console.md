---
translation_locale: ba
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra

aside: false
pageClass: torii-api-console-page
---

# Torii API консоле {#torii-api-console}

Маршруттарҙы ҡарау, һынау һорауҙары ебәреү, curl командаларын күсереп алыу һәм клиент кодын булдырыу өсөн эшләп торған Torii мөрәжәғәт нөктәһенән алынған ағымдағы OpenAPI документын ҡулланығыҙ.

<ToriiApiConsole />

## Талаптар {#requirements}

- Torii мөрәжәғәт нөктәһе аша `/openapi.json` документын алып булырға тейеш.
- Браузерҙа һынау өсөн CORS ошо документация урынлашҡан сығанаҡтан килгән һорауҙарға рөхсәт бирергә тейеш.
- Браузер мөрәжәғәт нөктәһенә туранан-тура тоташа алырға тейеш.
- Код булдырыу өсөн Node.js, pnpm һәм OpenAPI Generator өсөн Java башҡарыу мөхите кәрәк.

Айырым күрһәтелмәһә, консолдә `https://taira.sora.org` адресы ҡулланыла. Локаль мөхиттә ҡушымта эшләгәндә Torii-ҙы үҙ компьютерығыҙҙа эшләтеп ебәрһәгеҙ, ғәҙәттә, `http://127.0.0.1:8080` адресын ҡулланып була.

## Тәүҙә Taira-ла һынап ҡарау {#try-taira-first}

Клиент булдырыр алдынан үҙ компьютерығыҙҙан асыҡ OpenAPI документын алып булғанын тикшерегеҙ:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Шунан консолгә `https://taira.sora.org/openapi.json` адресын ҡуйығыҙ һәм `GET /status`, `GET /v1/domains` йәки `GET /v1/assets/definitions` кеүек уҡыу өсөн генә тәғәйенләнгән маршрутты һынап ҡарағыҙ. Ҡултамғалы транзакциялар һәм йәшерен асҡыстар менән эшләү өсөн йәшерен мәғлүмәттәрҙе башҡарыу мөхитегеҙҙән тейәгән SDK йәки CLI клиентын ҡулланығыҙ.

## Автоматик булдырылған клиенттар {#generated-clients}

Генератор командаһы консоль тейәгән шул уҡ ағымдағы OpenAPI документын ҡуллана. Был оператор, күҙәткес, ҡушымта һәм телеметрия өсөн тәғәйенләнгән JSON маршруттары менән эшләгәндә уңайлы.

Реестрҙың ҡултамғалы транзакциялары, ҡултамғалы уҡыу һорауҙары һәм туранан-тура Norito форматындағы файҙалы мәғлүмәттәр өсөн рәсми Iroha SDK йыйылмаларына өҫтөнлөк бирегеҙ. OpenAPI клиенттары һеҙҙең урынға ҡултамғаларҙы тупламай, аккаунт асҡыстары менән идара итмәй һәм транзакция тәндәрен Norito форматында кодламай.

OpenAPI Generator хуплаған бөтә генераторҙарҙы ҡарау өсөн түбәндәге команданы үтәгеҙ:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
