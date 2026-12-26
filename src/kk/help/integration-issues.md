---
translation_locale: kk
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Интеграция ақауларын жою {#troubleshooting-integration-issues}

Бұл бөлімде Iroha 3 интеграциясының ақауларын жоюға арналған кеңестер берілген. Кездескен мәселе мұнда сипатталмаған болса, бізге [Telegram](https://t.me/hyperledgeriroha) арқылы хабарласыңыз.

## Клиент қосыла алмайды {#client-cannot-connect}

Клиент конфигурациясы түйіннің Torii мекенжайын көрсететінін тексеріңіз:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI арқылы тексергенде дәл сол файлды айқын көрсетіңіз:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

Түйін Docker немесе Kubernetes ортасында жұмыс істесе, клиент процесінен қолжетімді хост немесе қызмет мекенжайын пайдаланыңыз. Контейнер ішіндегі `127.0.0.1` хост машинасын білдірмейді.

Жалпыға ашық Taira сынақтары үшін соңғы нүктені қол қойылмаған сұраныспен тексеруден бастаңыз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Бұл пәрмендер `502`, TLS, DNS немесе тайм-аут қателерімен аяқталса, аккаунт кілттерін немесе транзакция мазмұндарын жөндеуге кіріспес бұрын желіге қол жеткізуді түзетіңіз немесе жалпыға ашық сынақ желісінің соңғы нүктесін күтіңіз.

## Транзакциялар қабылданбайды {#transactions-are-rejected}

Транзакция сәтсіздіктерінің көбі сәйкестік немесе авторизация сәйкессіздігінен болады:

- клиент басқа желінің `chain` немесе `network_id` мәнін пайдаланады, мысалы, жаңа жергілікті желі жасағаннан кейін
- аккаунт генезисте немесе бұрынғы транзакцияда тіркелмеген
- аккаунтта орындаушы модуль талап ететін рұқсат токені немесе рөл жоқ
- аккаунт транзакция комиссиясын төлей алмайды
- домен ID-інде деректер кеңістігінің нақтылауы жоқ, ол `domain.dataspace` түрінде болуы керек

Сынақ транзакциясын жіберіңіз. Транзакция жіберетін әрбір CLI пәрменіне `--fee-payer` қажет. Қателерді оқу жеңіл болуы үшін жөндеу кезінде `--output-format text` пайдаланыңыз:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## Сұраулар бос нәтиже қайтарады {#queries-return-empty-results}

Сұраудың бос нәтижесі әрқашан сұраудың сәтсіз болғанын білдірмейді. Мыналарды тексеріңіз:

- нысанды жасауы тиіс транзакция бекітілген
- сұралған домен, актив анықтамасы немесе аккаунт ID-і канондық
- беттеу немесе сүзгілер күтілген жолды шығарып тастамайды
- клиент басқа жергілікті желіге емес, көзделген желіге қосылған

Доменді тексеруді ең кең сұраудан бастаңыз:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## Оқиғалар немесе блоктар ағыны мерзімінен бұрын тоқтайды {#event-or-block-streams-stop-early}

Блок және оқиға ағындарының мысалдары Torii ағындық соңғы нүктелеріне сүйенеді. Түйіннің әлі жұмыс істеп тұрғанын тексеріп, содан кейін тайм-аутпен сынап көріңіз:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` оқиғалар әлі келіп жатса да, сол уақыттан кейін бүкіл жазылымды аяқтайды. `ledger blocks` үшін `CanReadAllLedgerData` рұқсаты бар аккаунт қажет. Жасалған жергілікті желі клиентінде ол бар.

HTTP арқылы біріктіру кезінде соңғы нүкте жолдарын ағымдағы [Torii соңғы нүктелерінің анықтамасымен](/kk/reference/torii-endpoints.md) салыстырыңыз.
