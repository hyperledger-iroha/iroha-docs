---
translation_locale: kk
translation_source: /reference/data-model-schema.md
translation_source_hash: 7e6cebdb3dd69b2b5f62ef847fdbd75931da02241cc8a971f816c430086d69f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Деректер моделінің схемасы {#data-model-schema}

Деректер моделінің схемасы Iroha транзакцияларда, сұрауларда, оқиғаларда және сақталған күйде пайдаланатын әрбір типті тізіп береді. Оны клиентке арналған типтерді жасау немесе екі құрастырылымды салыстыру үшін пайдаланыңыз.

## Толық схеманы алу {#get-the-full-schema}

Kagami өз құрастырылымының схемасын JSON түрінде жазады:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` құралын интеграцияңыз бағытталған түйінмен бірдей бастапқы код ревизиясынан құрастырып, файлды ол сипаттайтын құрастырылымның қасында сақтаңыз. Репозиторийде осы ревизияның файлы да бар: [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/references/schema.json).

Файл — бір JSON нысаны. Әр кілт — тип атауы, ал әр мән сол типтің басқа типтерден қалай құралғанын сипаттайды. Мысалы, құрамында `Transfer` бар атауларды тауып, содан кейін бір анықтаманы шығарыңыз:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Генезис манифестінің схемасын да жазу үшін `--genesis-out <FILE>` опциясын қосыңыз.

## Жұмыс істеп тұрған түйінді тексеру {#check-a-running-node}

Torii қысқаша мәліметті `GET /v1/schema` арқылы береді. Онда әр түрдегі типтердің саны және әліпби ретімен алғашқы 64 тип атауы болады. Онда тип анықтамалары жоқ.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Сандардың әртүрлі болуы екі түйіннің әртүрлі деректер модельдерін іске қосатынын көрсетеді. Сандардың тең болуы модельдердің бірдей екенін дәлелдемейді, сондықтан ол үшін сәйкес бастапқы код ревизияларын пайдаланыңыз.

Бұл маршрут әдепкі `iroha3d` құрастырылымына кіреді. `schema-endpoint` Cargo мүмкіндігі жоқ құрастырылым `404` қайтарады.

## Қатысты анықтамалар {#related-references}

Схема HTTP маршруттарын емес, типтерді сипаттайды. Сұраныстар мен жауаптар үшін [Torii API консолін](./torii-api-console.md) пайдаланыңыз. Бұл типтердің екілік пішімін [Norito](./norito.md) бетінен қараңыз.
