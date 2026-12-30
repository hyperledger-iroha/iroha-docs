---
translation_locale: kk
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Интеграция ақауларын жою {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

[Транзакциям тоқтап қалды](./overview.md#transaction-stuck) · [Балансыма өзгеріс енбеді](./overview.md#balance-unchanged) · [Taira faucet қызметінен қаражат алынбады](./overview.md#faucet-failed)

## Клиент қосыла алмайды {#client-cannot-connect}

Клиент конфигурациясы түйіннің Torii мекенжайын көрсететінін тексеріңіз:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI арқылы тексергенде дәл сол файлды айқын көрсетіңіз:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Түйін Docker немесе Kubernetes ортасында жұмыс істесе, клиент процесінен қолжетімді хост немесе қызмет мекенжайын пайдаланыңыз. Контейнер ішіндегі `127.0.0.1` хост машинасын білдірмейді.

::: details Жылдам тексерулер · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` маршрутын тек процестің жауап беретінін анықтау үшін пайдаланыңыз. Трафикті қабылдау туралы шешімге `/readyz` маршрутын қолданыңыз. Ол `Ready` деп немесе себебін көрсетпейтін `service_unavailable` қатесімен `503` деп жауап береді. `503` алсаңыз, `/status` жауабын және түйін журналын оқыңыз.

:::

Жалпыға ашық Taira сынақтары үшін соңғы нүктені қол қойылмаған сұраныспен тексеруден бастаңыз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Бұл пәрмендер `502`, TLS, DNS немесе тайм-аут қателерімен аяқталса, аккаунт кілттерін немесе транзакция мазмұндарын жөндеуге кіріспес бұрын желіге қол жеткізуді түзетіңіз немесе жалпыға ашық сынақ желісінің соңғы нүктесін күтіңіз.

**Тексеру**

Тексерулерді қолданба іске қосылған хосттан орындаңыз. URL мекенжайын түзетіп, `Ready` жауабын күтіңіз де, SDK арқылы қайта оқыңыз.

## Транзакциялар қабылданбайды {#transactions-are-rejected}

Транзакция сәтсіздіктерінің көбі сәйкестік немесе авторизация сәйкессіздігінен болады:

- клиент басқа желінің `chain` немесе `network_id` мәнін пайдаланады, мысалы, жаңа жергілікті желі жасағаннан кейін
- аккаунт генезисте немесе бұрынғы транзакцияда тіркелмеген
- аккаунтта орындаушы модуль талап ететін рұқсат токені немесе рөл жоқ
- аккаунт транзакция комиссиясын төлей алмайды
- домен ID-інде `domain.dataspace` сияқты деректер кеңістігімен нақтылау жоқ

[Транзакциялар қабылданбайды](./overview.md#transaction-rejected)

## Сұраулар бос нәтиже қайтарады {#queries-return-empty-results}

Сұраудың бос нәтижесі әрқашан сұраудың сәтсіз болғанын білдірмейді. Мыналарды тексеріңіз:

- нысанды жасауы тиіс транзакция бекітілген
- сұралған домен, актив анықтамасы немесе аккаунт ID-і канондық
- беттеу немесе сүзгілер күтілген жолды шығарып тастамайды
- клиент басқа жергілікті желіге емес, көзделген желіге қосылған

Доменді тексеруді ең кең сұраудан бастаңыз:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[Балансыма өзгеріс енбеді](./overview.md#balance-unchanged)

## Оқиғалар немесе блоктар ағыны мерзімінен бұрын тоқтайды {#event-or-block-streams-stop-early}

Блок және оқиға ағындарының мысалдары Torii ағындық соңғы нүктелеріне сүйенеді. Түйіннің әлі жұмыс істеп тұрғанын тексеріп, содан кейін тайм-аутпен сынап көріңіз:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` оқиғалар әлі келіп жатса да, сол уақыттан кейін бүкіл жазылымды аяқтайды. `ledger blocks` үшін `CanReadAllLedgerData` рұқсаты бар аккаунт қажет. Жасалған жергілікті желі клиентінде ол бар.

[Оқиғалар немесе блоктар ағыны мерзімінен бұрын тоқтайды](./overview.md#event-stream)

HTTP арқылы біріктіру кезінде соңғы нүкте жолдарын ағымдағы [Torii соңғы нүктелерінің анықтамасымен](/kk/reference/torii-endpoints.md) салыстырыңыз.
