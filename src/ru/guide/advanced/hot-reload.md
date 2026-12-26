---
translation_locale: ru
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 5fc2eacb2a5e357149282c74e041563625536421227185dd4668476ce3431ed5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Горячая перезагрузка Iroha в контейнере Docker {#hot-reload-iroha-in-a-docker-container}

Используйте горячую перезагрузку только для локальной отладки. При обычной локальной разработке лучше пересобрать образ или перезапустить сгенерированный стек Docker Compose из нового комплекта Kagami.

## Замена бинарного файла узла {#replace-the-peer-binary}

Соберите из основного рабочего пространства бинарный файл демона для Linux. Целевая платформа должна соответствовать типу CPU и библиотеке C в образе, например:

```bash
cargo build --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Скопируйте его в работающий контейнер узла, а затем перезапустите этот контейнер:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Все узлы должны работать на одной и той же ревизии Iroha. Узлы с разным протоколом или разной политикой исполнения отказываются соединяться друг с другом.

Уточните имя контейнера с помощью `docker ps`. В сгенерированном стеке контейнеры узлов описаны в `./docker-compose.yml`.

## Повторная фиксация генезиса в одноразовой сети {#recommit-genesis-in-a-disposable-network}

Узел фиксирует генезис, только если его хранилище пусто. Для одноразовой сети Docker остановите стек, удалите старый комплект файлов вместе с его состоянием, сгенерируйте новый комплект и запустите стек снова:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Эта операция удаляет реестр старой сети. Храните файл Compose вне каталога комплекта, как показано. `kagami docker` поддерживает только валидаторы BLS-normal; этот алгоритм `localnet generate` использует по умолчанию.

Не заменяйте генезис в сети, состояние которой нужно сохранить.

## Использование собственной конфигурации {#use-custom-configuration}

Конфигурация узла хранится в формате TOML. В сгенерированном комплекте на каждый узел приходится один файл, от `peer0.toml` до `peer3.toml`. Файл Compose встраивает каждый из них вместе с его хешем и монтирует ключи и состояние узла из `./localnet/nodes/`.

Чтобы изменить настройку, отредактируйте файл узла в `./localnet`, снова выполните `kagami docker` с флагом `--force` и ещё раз запустите стек. Не редактируйте копию внутри контейнера. Храните сгенерированные файлы вместе: узел отклоняет конфигурацию, которая не соответствует его подписанному генезису.
