---
translation_locale: ba
translation_source: /reference/data-model-schema.md
translation_source_hash: 7e6cebdb3dd69b2b5f62ef847fdbd75931da02241cc8a971f816c430086d69f4
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Мәғлүмәттәр моделе схемаһы {#data-model-schema}

Мәғлүмәттәр моделе схемаһында Iroha транзакцияларҙа, уҡыу һорауҙарында, ваҡиғаларҙа һәм һаҡланған торошта ҡулланған бөтә типтар һанап үтелә. Схеманы клиент өсөн типтар булдырыу йәки ике йыйылманы сағыштырыу өсөн ҡулланығыҙ.

## Тулы схеманы алыу {#get-the-full-schema}

Kagami үҙ йыйылмаһының схемаһын JSON форматында яҙа:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` ҡоралын үҙегеҙ тоташырға йыйынған төйөн менән бер үк сығанаҡ код версияһынан йыйығыҙ һәм файлды ул тасуирлаған йыйылма янында һаҡлағыҙ. Репозиторийҙа ошо версия өсөн файл да бар — [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/references/schema.json).

Файл бер JSON объектынан тора. Һәр асҡыс — тип исеме, ә һәр ҡиммәт ошо типтың башҡа типтарҙан нисек төҙөлөүен тасуирлай. Мәҫәлән, исемендә `Transfer` булған типтарҙы табығыҙ, шунан бер билдәләмәне сығарығыҙ:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Генезис блогы манифесының схемаһын да яҙыу өсөн `--genesis-out <FILE>` өҫтәгеҙ.

## Эшләп торған төйөндө тикшереү {#check-a-running-node}

Torii `GET /v1/schema` адресы буйынса ҡыҫҡаса мәғлүмәт бирә. Унда һәр төргә ҡараған типтар һаны һәм алфавит тәртибендәге тәүге 64 тип исеме бар. Тип билдәләмәләре унда инмәй.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Һандар төрлө булһа, ике төйөн төрлө мәғлүмәттәр моделдәре менән эшләй. Һандарҙың тигеҙ булыуы моделдәрҙең бер үк булыуын иҫбатламай, шуға күрә быны тәьмин итеү өсөн сығанаҡ кодтың бер үк версияларын ҡулланығыҙ.

Маршрут `iroha3d` ҡоралының ғәҙәттәге йыйылмаһына инә. Йыйғанда Cargo-ның `schema-endpoint` мөмкинлеге ҡабыҙылмаһа, йыйылма `404` ҡайтара.

## Бәйле белешмәләр {#related-references}

Схема HTTP маршруттарын түгел, типтарҙы тасуирлай. Һорауҙар һәм яуаптар өсөн [Torii API консолен](./torii-api-console.md) ҡулланығыҙ. Был типтарҙың бинар формаһы тураһында [Norito](./norito.md) бүлеген ҡарағыҙ.
