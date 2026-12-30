---
translation_locale: kk
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha екілік файлдарымен жұмыс істеу {#working-with-iroha-binaries}

Бұл бетте әрбір Iroha бағдарламасының не істейтіні, сондай-ақ оны қалай құрастырып, іске қосуға болатыны түсіндіріледі.

Iroha 3 операторының жұмыс процесі төрт негізгі екілік файлға сүйенеді:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) — түйін демонын іске қосу
- `iroha3d_taira` — Taira валидаторының канондық іске қосқышы
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) — CLI және оператор пәрмендері
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) — кілттер, генезис, жергілікті желілер және профильдер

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
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Содан кейін шығарылымның екілік файлдары `target/release/` ішінде қолжетімді болады.

`kagami` мен `iroha3d` файлдарын репозиторийдің бір жергілікті көшірмесінен құрастырыңыз. `kagami localnet up` өзінің қасындағы `iroha3d` екілік файлын іске қосады және басқа бастапқы кодтан алынғанынан бас тартады.

Пәрмендер интерфейсін қарап шығу үшін:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Репозиторийден тікелей іске қосу {#run-directly-from-the-repository}

Ештеңені жүйе деңгейінде орнатқыңыз келмесе, `cargo run` пайдаланыңыз:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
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
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` ішіндегі файлдарда жеке кілттер бар. Контейнерде демонды іске қосатын пайдаланушы ID-і түйін каталогтарының иесі болуы тиіс. Linux жүйесінде `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` жобаны дұрыс иелік құқығымен дайындайды.

Docker ішінде бір нұсқадан жиналған екілік файлдармен төрт валидаторды құрып, іске қосу үшін [Iroha 3 іске қосу](/kk/get-started/launch-iroha.md#docker-kit) нұсқаулығын қараңыз.

Сізге контейнерлер қажет болмаса, `kagami localnet up` төрт валидаторлы желіні тікелей іске қосып, басқарады.

## Қай екілік файлды пайдалану керек? {#which-binary-should-i-use}

- Түйіндерді жалпыға ашық Taira валидатор шығарылымынан тыс іске қосқанда немесе пайдаланғанда `iroha3d` қолданыңыз.
- `iroha3d_taira --sora` файлын тек канондық Taira валидаторын орналастыру үшін пайдаланыңыз; ол Taira желісінің тізбек, қойма және орындау ортасындағы қол қоюшы профилін міндетті түрде қолданады. Ол тек Unix жүйелерінде жұмыс істейді.
- Тізілімге сұрау жіберу, транзакциялар жіберу немесе оператордың соңғы нүктелерін қарап шығу қажет болса, `iroha` құралын пайдаланыңыз.
- Кілттер, генезис манифестері, профиль бумалары немесе жергілікті желі файлдары қажет болғанда `kagami` пайдаланыңыз.
