---
translation_locale: ru
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Работа с бинарными файлами Iroha {#working-with-iroha-binaries}

На этой странице объясняется, что делает каждая программа Iroha и как её собрать и запустить.

Работа оператора Iroha 3 строится вокруг четырёх основных бинарных файлов:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) — для запуска демона узла
- `iroha3d_taira` — канонический модуль запуска валидатора Taira
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) — для команд CLI и команд оператора
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) — для ключей, генезиса, локальных сетей и профилей

В репозитории также есть инструменты для отдельных задач:

| Бинарный файл | Назначение |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | Управление [пакетами Kotodama](/ru/guide/tutorials/musubi.md) |
| `koto` | Компиляция и тестирование контрактов Kotodama, поддержка языка в редакторах |
| `iroha_monitor` | Наблюдение за несколькими узлами из терминала |
| `izanami` | Запуск [хаос-тестов](/ru/guide/advanced/chaos-testing.md) в сети тестовых узлов |

## Сборка из исходного кода {#build-from-source}

В корне исходного рабочего пространства выполните:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

После этого релизные бинарные файлы будут доступны в `target/release/`.

Собирайте `kagami` и `iroha3d` из одной и той же рабочей копии. `kagami localnet up` запускает бинарный файл `iroha3d`, который лежит рядом, и отклоняет файл, собранный из другого исходного кода.

Чтобы посмотреть доступные команды:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Запуск непосредственно из репозитория {#run-directly-from-the-repository}

Если вы не хотите ничего устанавливать глобально, используйте `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Образ Docker {#docker-image}

Основное рабочее пространство использует `kagami localnet generate` и `kagami docker`, чтобы генерировать файлы Docker Compose, соответствующие коду рабочей копии. Образ нужно собрать из той же ревизии Git, что и Kagami. Соберите его с локальным тегом:

```bash
docker build -t hyperledger/iroha:dev .
```

Запустите CLI в контейнере:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Запустите Kagami в контейнере:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Для запуска узлов сначала сгенерируйте локальную сеть и файл Compose:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Файлы в `./localnet` содержат закрытые ключи. Каталогами узлов должен владеть пользователь с тем же ID, от имени которого демон работает в контейнере. В Linux команда `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` подготавливает проект с правильным владельцем файлов.

В руководстве [Запуск Iroha 3](/ru/get-started/launch-iroha.md#docker-kit) описано, как собрать и запустить четыре валидатора в Docker, используя двоичные файлы одной ревизии.

Если контейнеры вам не нужны, `kagami localnet up` напрямую запускает сеть из четырёх валидаторов и управляет ею.

## Какой бинарный файл выбрать? {#which-binary-should-i-use}

- Используйте `iroha3d`, когда запускаете или обслуживаете узлы вне публичного релиза валидатора Taira.
- Используйте `iroha3d_taira --sora` только для канонического развёртывания валидатора Taira; эта программа требует соблюдения профиля Taira для цепочки, хранилища и подписанта среды выполнения. Она работает только в системах Unix.
- Используйте `iroha`, если нужно запрашивать реестр, отправлять транзакции или просматривать конечные точки оператора.
- Используйте `kagami`, когда вам нужны ключи, манифесты генезиса, комплекты профилей или файлы локальной сети.
