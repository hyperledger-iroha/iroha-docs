---
translation_locale: kk
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha екілік файлдарымен жұмыс істеу {#working-with-iroha-binaries}

Бұл бетте әрбір Iroha бағдарламасының не істейтіні, сондай-ақ оны қалай құрастырып, іске қосуға болатыны түсіндіріледі.

Iroha 3 операторының жұмыс процесі төрт негізгі екілік файлға сүйенеді:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad) — түйін демонын іске қосу
- `iroha3d_taira` — Taira валидаторының канондық іске қосқышы
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli) — CLI және оператор пәрмендері
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami) — кілттер, генезис, жергілікті желілер және профильдер

Репозиторийде белгілі бір тапсырмаларға арналған құралдар да бар:

| Екілік файл | Мақсаты |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama пакеттерін](/kk/guide/tutorials/musubi.md) басқару |
| `koto` | Kotodama келісімшарттарын компиляциялау және сынау, редакторларға тіл қолдауын ұсыну |
| `iroha_monitor` | Бірнеше түйінді терминалдан бақылау |
| `izanami` | Сынақ түйіндерінің желісінде [хаос-сынақтарды](/kk/guide/advanced/chaos-testing.md) орындау |

## Бастапқы кодтан құрастыру {#build-from-source}

Негізгі жұмыс кеңістігінің түбірінен:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Содан кейін шығарылымның екілік файлдары `target/release/` ішінде қолжетімді болады.

`kagami` мен `iroha3d` файлдарын репозиторийдің бір жергілікті көшірмесінен құрастырыңыз. `kagami localnet up` өзінің қасындағы `iroha3d` екілік файлын іске қосады және басқа бастапқы кодтан алынғанынан бас тартады.

Пәрмендер интерфейсін қарап шығу үшін:

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## Репозиторийден тікелей іске қосу {#run-directly-from-the-repository}

Ештеңені жүйе деңгейінде орнатқыңыз келмесе, `cargo run` пайдаланыңыз:

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
```

## Docker образы {#docker-image}

Негізгі жұмыс кеңістігі жергілікті көшірмедегі кодқа сәйкес Docker Compose файлдарын жасау үшін `kagami localnet generate` және `kagami docker` пәрмендерін пайдаланады. Образ Kagami құралымен бірдей Git ревизиясынан құрастырылуы тиіс. Оны жергілікті тегпен құрастырыңыз:

```bash
docker build -t hyperledger/iroha:dev .
```

CLI құралын контейнерде іске қосыңыз:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami құралын контейнерде іске қосыңыз:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Түйінді іске қосу үшін алдымен жергілікті желіні және Compose файлын жасаңыз:

```bash
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` ішіндегі файлдарда жеке кілттер бар. Контейнерде демонды іске қосатын пайдаланушы ID-і түйін каталогтарының иесі болуы тиіс. Linux жүйесінде `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` жобаны дұрыс иелік құқығымен дайындайды.

Сізге контейнерлер қажет болмаса, `kagami localnet up` төрт валидаторлы желіні тікелей іске қосып, басқарады.

## Қай екілік файлды пайдалану керек? {#which-binary-should-i-use}

- Түйіндерді жалпыға ашық Taira валидатор шығарылымынан тыс іске қосқанда немесе пайдаланғанда `iroha3d` қолданыңыз.
- `iroha3d_taira --sora` файлын тек канондық Taira валидаторын орналастыру үшін пайдаланыңыз; ол Taira желісінің тізбек, қойма және орындау ортасындағы қол қоюшы профилін міндетті түрде қолданады. Ол тек Unix жүйелерінде жұмыс істейді.
- Тізілімге сұрау жіберу, транзакциялар жіберу немесе оператордың соңғы нүктелерін қарап шығу қажет болса, `iroha` құралын пайдаланыңыз.
- Кілттер, генезис манифестері, профиль бумалары немесе жергілікті желі файлдары қажет болғанда `kagami` пайдаланыңыз.
