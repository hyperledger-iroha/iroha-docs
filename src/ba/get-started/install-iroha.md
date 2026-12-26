---
translation_locale: ba
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Iroha 3-тө урынлаштырыу {#install-iroha-3}

Был биттә төп проекттың `hyperledger-iroha/iroha` эш киңлеген ҡулланып, Iroha 3 ҡоралдарын һәм башҡарылма файлдарын урынлаштырыуҙың ғәмәлдәге тәртибе тасуирлана.

## 1. Алдан үтәлергә тейешле шарттар {#_1-prerequisites}

Тәүҙә түбәндәгеләрҙе урынлаштырығыҙ:

- `rust-toolchain.toml` файлында беркетелгән ҡоралдар йыйылмаһы (`1.99.1`) автоматик рәүештә урынлаштырылһын өсөн [rustup](https://www.rust-lang.org/tools/install)
- `git`
- теләк буйынса, Linux-та локаль селтәрҙе контейнерҙарҙа эшләтеү өсөн Compose v2 менән Docker
- теләк буйынса, проектта ҡатнашыусыларға тикшереүҙәр үткәреү өсөн Python 3.11 йәки яңыраҡ версия һәм [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. Эш киңлеген клонлау {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Эш күсермәһендә `make doctor` командаһын башҡарығыҙ. Ул нимә етмәүен һәм һәр етмәгән компонентты урынлаштырыу командаһын күрһәтер.

## 3. Эш киңлеген йыйыу {#_3-build-the-workspace}

Фон хеҙмәтен, команда юлы клиентын һәм селтәр ҡоралын бергә йыйығыҙ, унан уларҙы `PATH` үҙгәреүсеһендә күрһәтелгән каталогҡа урынлаштырығыҙ:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` үҙе менән бер каталогтағы `iroha3d` программаһын эшләтеп ебәрә һәм тикшерә, шуға күрә икеһен дә бер үк эш күсермәһенән йыйығыҙ.

Контракт пакеттары өсөн Kotodama ҡоралдарын да йыйығыҙ:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Оптималләштерелгән бинар файлдар алыу өсөн `--release` өҫтәгеҙ һәм элекке каталог урынына `target/release` каталогын ҡулланығыҙ:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Йыйылған башҡарылма файлдар `target/debug/` йәки `target/release/` каталогына яҙыла.

`cargo build --workspace` бөтә крейттарҙы компиляциялай. Был яҡынса 20 минут ваҡыт ала. Был команда Iroha-ның үҙе өҫтөндә эшләгәндә генә кәрәк.

## 4. Урынлаштырылған ҡоралдарҙы тикшереү {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

Ғәҙәттә түбәндәге бинар файлдарҙы ҡулланырһығыҙ:

| Бинар файл | Тәғәйенләнеше |
| --- | --- |
| `iroha3d` | төйөндө эшләтеп ебәреү |
| `iroha3d_taira` | алдан билдәләнгән селтәр схемаһы менән Taira валидаторын эшләтеп ебәреү |
| `iroha` | реестрҙы уҡыу, транзакциялар ебәреү һәм операторҙың мөрәжәғәт нөктәләренә һорауҙар ебәреү |
| `kagami` | локаль селтәрҙәрҙе эшләтеп ебәреү, контракттарҙы йәйелдереү, асҡыстар һәм генезис булдырыу |
| `musubi` | Kotodama контракттары пакеттарын йыйыу, һынау, йәйелдереү һәм саҡырыу |
| `koto` | Kotodama сығанаҡ кодының айырым файлдарын тикшереү, компиляциялау, һынау һәм форматлау |

## 5. Мотлаҡ булмаған юл: локаль селтәр һәм Docker {#_5-optional-localnet-and-docker-path}

Kagami эш күсермәһендәге кодҡа тап килгән локаль селтәрҙәр булдыра:

- `kagami localnet up` һеҙҙең өсөн дүрт валидаторлы селтәрҙе эшләтеп ебәрә һәм уның менән идара итә
- `kagami localnet generate` һеҙ һайлаған каталогҡа төйөндәрҙең конфигурацияларын, ҡул ҡуйылған генезисты, клиент конфигурацияһын, эшләтеп ебәреү һәм туҡтатыу скрипттарын яҙа
- `kagami docker` булдырылған каталог өсөн Docker Compose файлын яҙа

[Iroha 3-тө эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлегенә күсегеҙ.
