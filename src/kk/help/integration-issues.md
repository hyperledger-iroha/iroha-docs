---
translation_locale: kk
translation_source: /help/integration-issues.md
translation_source_hash: 060f8f4acd1e786ec32dd7373a7577cac11abf72da66103b1ab941e983bae489
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Интеграция мәселелерін түзету {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Бұл бөлім Iroha 3 интеграциясы үшін ақауларды жою кеңестерін ұсынады. Егер сіз кездестіріп отырған мәселеңіз мұнда сипатталмаған болса, бізге [Телеграм](https://t.me/hyperledgeriroha) арқылы хабарласыңыз.

## Клиент қосыла алмайды {#client-cannot-connect}

Клиент конфигурациясының желі серіктесінің Torii мекенжайына бағытталғанын тексеріңіз:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI тексерістері үшін бір файлды нақты көрсетіп өтіңіз:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Егер желідегі серіктес Docker немесе Kubernetes-та жұмыс істесе, клиент процесінен қолжетімді хост немесе қызмет мекенжайын пайдаланыңыз. Контейнер ішіндегі `127.0.0.1` хост машинасы емес.

Қоғамдық Taira тесттер үшін, қолтаңбасыз API ұштау нүкте зондынан бастаңыз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Егер осы командалар `502`, TLS, DNS немесе уақытша шығу қателерімен сәтсіз болса, желіге қосылуды түзетіңіз немесе аккаунт кілттері мен транзакция деректерін тексеруден бұрын қоғамдық тесттік желінің API нүктесін күтіңіз.

## Транзакциялар қабылданбады {#transactions-are-rejected}

Көбінесе транзакция сәтсіздіктерінің себебі жеке куәлік немесе авторизация сәйкес келмеуінен болады:

- клиент конфигурациясындағы есептік жазбаның ашық кілті қол қою үшін қолданылған жеке кілтпен сәйкес келмейді
- шот блокчейн генезисінде немесе бұрынғы транзакция арқылы тіркелмеген
- есептік жазбада бағдарламаны іске қосу ортасын тексеруші талап ететін рұқсат белгісі немесе рөл жоқ
- домен ID-інде `domain.dataspace` сияқты деректер кеңістігімен нақтылау жоқ

CLI командаларын түзету кезінде қателерді оқуды жеңілдету үшін `--output-format text` пайдаланыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority --output-format text tx ping --msg "hello"
```

## Сұраулар бос нәтижелер қайтарады {#queries-return-empty-results}

Бос сұрау нәтижелері әрқашан сұраудың сәтсіз болғанын білдірмейді. Тексеріңіз:

- объектіні жасау керек болған транзакция аяқталды
- сұралған домен, активтің анықтамасы немесе есептік жазба идентификаторы бір протоколдық стандартта
- бағдарламалау немесе сүзгілер күтілген жолды шығарып тастаған жоқ
- клиент мақсатты желіге қосылған, басқа жергілікті желіге емес

Доменді тексеру үшін ең жалпы сұраудан бастаңыз:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

## Оқиға немесе блок ағындары ерте тоқтайды {#event-or-block-streams-stop-early}

Блок және оқиға ағыны мысалдары Torii ағынындағы API соңғы нүктелерге сүйенеді. Желілік серіктестің әлі жұмыс істеп тұрғанын тексеріп, содан кейін таймаутпен тексеріңіз:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

HTTP интеграциялары үшін, өзіңіздің API соңғы нүктелер жолдарын қазіргі [Torii API нүкте сілтемесі](/kk/reference/torii-endpoints.md) жолдарымен салыстырыңыз.
