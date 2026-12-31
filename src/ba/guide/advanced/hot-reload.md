---
translation_locale: ba
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Docker контейнерында Iroha-ны туҡтатмайынса яңыртыу {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Эште туҡтатмайынса яңыртыуҙы локаль мөхиттә хаталар эҙләгәндә генә ҡулланығыҙ. Ғәҙәти локаль эш барышында образды яңынан йыйыуҙы йәки яңы Kagami тупланмаһынан булдырылған Docker Compose стегын яңынан эшләтеп ебәреүҙе һайлағыҙ.

Docker мөхитендә бер үк версиянан йыйылған башҡарылма файлдар менән дүрт валидатор төҙөү һәм эшләтеп ебәреү өсөн [Башлау Iroha 3](/ba/get-started/launch-iroha.md#docker-kit) ҡулланмаһын ҡарағыҙ.

## Төйөндөң башҡарылма файлын алмаштырыу {#replace-the-peer-binary}

Төп проекттың эш киңлегендә Linux өсөн фон хеҙмәтенең бинар файлын йыйығыҙ. Йыйыу маҡсаты образдың CPU төрөнә һәм C китапханаһына тап килергә тейеш. Мәҫәлән, түбәндәге команданы ҡулланығыҙ:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Уны төйөндөң эшләп торған контейнерына күсерегеҙ, шунан шул контейнерҙы яңынан эшләтеп ебәрегеҙ:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Бөтә төйөндәрҙә лә Iroha-ның бер үк версияһы эшләргә тейеш. Протоколдары йәки башҡарыу сәйәсәттәре айырылған төйөндәр бер-береһенә тоташыуҙан баш тарта.

Контейнерҙың исемен `docker ps` командаһы менән тикшерегеҙ. Булдырылған стекта төйөн контейнерҙары `./docker-compose.yml` файлында билдәләнә.

## Ваҡытлыса селтәрҙә генезис блогын яңынан раҫлау {#recommit-genesis-in-a-disposable-network}

Төйөн генезис блогын һаҡлағысы буш булғанда ғына реестрҙа раҫлай. Бер тапҡыр ҡулланыла торған Docker селтәре өсөн хеҙмәттәр йыйылмаһын туҡтатығыҙ, иҫке тупланманы торошо менән бергә юйығыҙ, яңы тупланма булдырығыҙ һәм хеҙмәттәрҙе яңынан эшләтеп ебәрегеҙ:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Был ғәмәл иҫке селтәрҙең реестрын юя. Compose файлын миҫалда күрһәтелгәнсә тупланма каталогынан ситтә һаҡлағыҙ. `kagami docker` BLS-normal валидаторҙары менән генә эшләй, `localnet generate` өсөн был ғәҙәттәге вариант.

Торошон һаҡлап ҡалырға кәрәк булған селтәрҙә генезис блогын алмаштырмағыҙ.

## Үҙ конфигурацияғыҙҙы ҡулланыу {#use-custom-configuration}

Төйөн конфигурацияһы TOML форматында яҙыла. Булдырылған тупланмала һәр төйөнгә бер файл тура килә, улар `peer0.toml` файлынан `peer3.toml` файлына тиклем атала. Compose файлы уларҙың һәр береһен хешы менән бергә үҙ эсенә ала һәм төйөндөң асҡыстарын һәм торошон `./localnet/nodes/` каталогынан тоташтыра.

Көйләүҙе үҙгәртеү өсөн `./localnet` каталогындағы төйөн файлын мөхәррирләгеҙ, `kagami docker` командаһын `--force` менән ҡабат башҡарығыҙ һәм хеҙмәттәр йыйылмаһын яңынан эшләтеп ебәрегеҙ. Контейнер эсендәге күсермәне үҙгәртмәгеҙ. Булдырылған файлдарҙы бергә һаҡлағыҙ, сөнки төйөн үҙенең ҡултамғалы генезис блогына тап килмәгән конфигурацияны кире ҡаға.
