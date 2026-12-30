---
translation_locale: ba
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Iroha башҡарылма файлдары менән эшләү {#working-with-iroha-binaries}

Был биттә һәр Iroha программаһының нимә эшләгәне, уны нисек йыйырға һәм эшләтеп ебәрергә икәне аңлатыла.

Iroha 3 операторы эшендә дүрт төп башҡарылма файл ҡулланыла:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) — селтәр төйөнө демонын эшләтеп ебәреү өсөн
- Taira валидаторын эшләтеп ебәреү өсөн каноник ҡорал — `iroha3d_taira`
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) — CLI һәм оператор командалары өсөн
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) — асҡыстар, генезис блогы, локаль селтәрҙәр һәм профилдәр менән эшләү өсөн

Репозиторийҙа айырым бурыстар өсөн ҡоралдар ҙа бар:

| Башҡарылма файл | Тәғәйенләнеше |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama пакеттары](/ba/guide/tutorials/musubi.md) менән идара итеү |
| `koto` | Kotodama контракттарын компиляциялау һәм һынау, редакторҙа тел менән эшләү мөмкинлеген тәьмин итеү |
| `iroha_monitor` | Терминалдан бер нисә селтәр төйөнөн күҙәтеү |
| `izanami` | Һынау төйөндәренән торған селтәрҙә [хаос һынауҙарын](/ba/guide/advanced/chaos-testing.md) үткәреү |

## Сығанаҡ кодтан йыйыу {#build-from-source}

Төп репозиторийҙың эш киңлеге тамырында:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Шунан сығарылыштың башҡарылма файлдарын `target/release/` каталогында таба алаһығыҙ.

`kagami` һәм `iroha3d` файлдарын бер үк эш күсермәһенән йыйығыҙ. `kagami localnet up` йәнәшәләге `iroha3d` башҡарылма файлын эшләтеп ебәрә һәм башҡа сығанаҡтан алынған файлды кире ҡаға.

Ҡулланып булған командаларҙы ҡарау өсөн:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Туранан-тура репозиторийҙан эшләтеү {#run-directly-from-the-repository}

Бер нәмәне лә бөтә система өсөн урынлаштырырға теләмәһәгеҙ, `cargo run` ҡулланығыҙ:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker образы {#docker-image}

Төп репозиторийҙың эш киңлегендә эш күсермәһендәге кодҡа тап килгән Docker Compose файлдарын булдырыу өсөн `kagami localnet generate` һәм `kagami docker` ҡулланыла. Образды Kagami менән бер үк Git версияһынан йыйырға кәрәк. Уны локаль тег менән йыйығыҙ:

```bash
docker build -t hyperledger/iroha:dev .
```

CLI-ҙы контейнерҙа эшләтеп ебәрегеҙ:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami-ҙы контейнерҙа эшләтеп ебәрегеҙ:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Төйөндө эшләтеп ебәреү өсөн тәүҙә локаль селтәр һәм Compose файлы булдырығыҙ:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` каталогындағы файлдарҙа йәшерен асҡыстар бар. Төйөн каталогтарының хужаһы итеп контейнерҙа демонды эшләтеп ебәргән ҡулланыусының ID-һы күрһәтелергә тейеш. Linux-та `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` хужаһы дөрөҫ билдәләнгән проект әҙерләй.

Docker мөхитендә бер үк версиянан йыйылған башҡарылма файлдар менән дүрт валидатор төҙөү һәм эшләтеп ебәреү өсөн [Башлау Iroha 3](/ba/get-started/launch-iroha.md#docker-kit) ҡулланмаһын ҡарағыҙ.

Контейнерҙар кәрәкмәһә, `kagami localnet up` дүрт валидаторҙан торған селтәрҙе туранан-тура эшләтеп ебәрә һәм уның менән идара итә.

## Ҡайһы башҡарылма файлды ҡулланырға {#which-binary-should-i-use}

- Төйөндәрҙе Taira валидаторҙары өсөн асыҡ сығарылыштан тыш эшләтеп ебәргәндә йәки улар менән идара иткәндә `iroha3d` ҡулланығыҙ.
- `iroha3d_taira --sora` командаһын Taira валидаторын каноник тәртиптә йәйелдереү өсөн генә ҡулланығыҙ. Ул Taira-ның блоктар сылбыры, һаҡлағыс һәм башҡарыу мөхитендә ҡул ҡуйыусы өсөн билдәләнгән профилен мотлаҡ ҡулланыуҙы тәьмин итә. Команда Unix системаларында ғына эшләй.
- Реестрға уҡыу һорауҙары ебәреү, транзакциялар ебәреү йәки оператор өсөн тәғәйенләнгән мөрәжәғәт нөктәләрен тикшереү өсөн `iroha` ҡулланығыҙ.
- Асҡыстар, генезис блогы манифестары, профиль тупланмалары йәки локаль селтәр ресурстары кәрәк булһа, `kagami` ҡулланығыҙ.
