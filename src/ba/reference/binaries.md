---
translation_locale: ba
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Iroha бинарҙар менән эшләү {#working-with-iroha-binaries}

Iroha 3 операторҙың эш ағымдары дүрт төп бинар тирәләй әйләнә:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) бер-береһе менән бәйләнештә булыу өсөн
- `iroha3d_taira` — Taira валидаторын эшләтеп ебәреү өсөн стандарт ҡорал
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli) өсөн CLI һәм оператор командалары
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) өсөн асҡыстар, генездар, локаль селтәрҙәр һәм профилдәр

## Сығанаҡтан төҙөгөҙ {#build-from-source}

Эш киңлегенең өҫкө ағымында тамырҙан:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Һуңынан сығарыу бинарҙары `target/release/` тибында була.

Команда өҫкө йөҙөн тикшереү өсөн:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Репозиториянан туранан-тура эшләгеҙ {#run-directly-from-the-repository}

Әгәр һеҙ бөтә донъяға бер нәмә лә урынлаштырырға теләмәйһегеҙ икән, `cargo run` ҡулланып:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Һүрәт {#docker-image}

Docker мөхитендә бер үк версиянан йыйылған башҡарылма файлдар менән дүрт валидатор төҙөү һәм эшләтеп ебәреү өсөн [Башлау Iroha 3](/ba/get-started/launch-iroha.md) ҡулланмаһын ҡарағыҙ.

## Ниндәй бинар ҡулланырға кәрәк? {#which-binary-should-i-use}

- Йәмәғәт Taira валидатор сығарылышынан ситтә пирҙарығыҙҙы башлаған йәки эшләгәндә `iroha3d` ҡулланығыҙ.
- `iroha3d_taira --sora` бойороғон стандарт Taira валидаторын урынлаштырғанда ғына ҡулланығыҙ: ул Taira сылбырына, һаҡлауға һәм эш барышында ҡултамға ҡуйыусыға ҡуйылған талаптарҙың үтәлеүен тәьмин итә.
- `iroha` ҡулланып, иҫәп-хисапҡа һорау бирергә, транзакцияларҙы тапшырырға йәки операторҙың һуңғы пункттарын тикшереүгә кәрәк.
- Ключтар, генез манифестары, профил тупланмалары йәки локаль селтәр активтары кәрәк булғанда `kagami` ҡулланығыҙ.
