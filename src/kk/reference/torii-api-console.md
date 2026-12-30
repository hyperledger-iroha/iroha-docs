---
translation_locale: kk
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API консолі {#torii-api-console}

Маршруттарды қарау, сынақ сұраныстарын жіберу, curl пәрмендерін көшіру және клиент кодын жасау үшін жұмыс істеп тұрған Torii соңғы нүктесінің нақты OpenAPI құжатын пайдаланыңыз.

<ToriiApiConsole />

## Талаптар {#requirements}

- Torii соңғы нүктесі `/openapi.json` маршрутын ашық ұсынуы тиіс.
- Браузерде сынау үшін CORS осы құжаттама сайтына рұқсат беруі керек.
- Браузер соңғы нүктеге тікелей қосыла алуы тиіс.
- Код жасау үшін Node.js, pnpm және OpenAPI Generator құралына арналған Java орындау ортасы қажет.

Консоль әдепкі бойынша `https://taira.sora.org` мекенжайын пайдаланады. Torii өз машинаңызда іске қосылған болса, жергілікті әзірлеуде әдетте `http://127.0.0.1:8080` жұмыс істейді.

## Алдымен Taira желісін сынап көру {#try-taira-first}

Клиент кодын жасамас бұрын жалпыға ашық OpenAPI құжаты машинаңыздан қолжетімді екенін тексеріңіз:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Содан кейін консольге `https://taira.sora.org/openapi.json` мекенжайын қойып, `GET /status`, `GET /v1/domains` немесе `GET /v1/assets/definitions` сияқты тек оқу маршрутын сынап көріңіз. Қол қойылған транзакциялар мен жеке кілттерді қажет ететін процестерді құпия деректерді өзіңіздің орындалу ортаңыздан жүктейтін SDK немесе CLI клиентіне қалдырыңыз.

## Генерацияланған клиенттер {#generated-clients}

Генератор пәрмені консоль жүктейтін дәл сол нақты OpenAPI құжатын пайдаланады. Бұл JSON пайдаланатын оператор, шолғыш, қолданба және телеметрия маршруттары үшін пайдалы.

Қол қойылған тізілім транзакциялары, қол қойылған сұраулар және Norito пішіміндегі мазмұндар үшін ресми Iroha SDK құралдарын таңдаңыз. OpenAPI клиенттері сіз үшін қолтаңбаларды құрастырмайды, аккаунт кілттерін басқармайды және Norito транзакция мазмұндарын кодтамайды.

OpenAPI Generator қолдайтын барлық генераторды қарап шығу үшін мынаны іске қосыңыз:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
