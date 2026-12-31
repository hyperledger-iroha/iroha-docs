---
translation_locale: ru
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Запуск Iroha непосредственно на хосте {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

Используйте этот порядок действий, если хотите запускать узлы непосредственно на хостах, а не через Docker Compose. Kagami создаёт согласованные между собой генезис, конфигурации узлов, конфигурацию клиента и скрипты запуска и остановки.

## 1. Сборка бинарных файлов {#_1-build-the-binaries}

В основном рабочем пространстве Iroha выполните:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

В результате появятся:

- `target/release/iroha3d` — демон узла
- `target/release/iroha` — CLI
- `target/release/kagami` для генерации ключей, генезиса, локальной сети и обычной сети

## 2. Создание локальной сети {#_2-generate-a-local-network}

Сгенерируйте локальную сеть Iroha 3 из четырёх узлов:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Выходной каталог должен быть новым или пустым. После генерации в нём находятся `genesis.json`, `genesis.signed.nrt`, по одному файлу `peerN.toml` на каждый узел, `client.toml`, вспомогательные скрипты и сгенерированный `README.md` с точными командами для этого комплекта файлов. Ключи и состояние каждого узла лежат в `nodes/peerN/`.

Узел `0` обслуживает Torii на порту 8080 и P2P на порту 1337. Каждый следующий узел использует следующий порт. Изменить их можно флагами `--base-api-port` и `--base-p2p-port`.

::: tip

`kagami localnet up` создаёт и запускает сеть из четырёх валидаторов, которой Kagami управляет за вас. Реестр сохраняется между запусками. Для работы с сетью используйте `kagami localnet status`, `logs` и `down`, а чтобы вывести её из использования — `kagami localnet reset <NAME>`.

:::

## 3. Запуск узлов {#_3-start-peers}

Для сгенерированной одноразовой локальной сети используйте сгенерированный скрипт:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Задайте `IROHAD_BIN`, чтобы выбрать бинарный файл `iroha3d`, который запускает скрипт. Каждый узел пишет журнал в `peerN.log`.

Если узлы нужно подключить к диспетчеру процессов, например systemd, запускайте каждый командой `iroha3d --config <file>`. Файл конфигурации, закрытые ключи, каталог хранилища и порты у каждого узла должны быть свои.

## 4. Эксплуатация сети {#_4-operate-the-network}

Используйте сгенерированную конфигурацию клиента:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Остановите сгенерированную локальную сеть командой:

```bash
bash ./localnet/stop.sh
```

## 5. Запуск узлов на отдельных хостах {#_5-run-peers-on-separate-hosts}

В локальной сети все ключи хранятся на одной машине, поэтому используйте её только для разработки. Для отдельных хостов выполните `kagami node init` на каждом из них и один раз `kagami network create`. Ни один закрытый ключ не покидает свой хост. Следуйте разделу [Создание первых валидаторов](/ru/guide/configure/peer-management.md#create-the-first-validators).

Для первого запуска новой сети нужен один дополнительный флаг:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Не указывайте этот флаг в юните systemd. Для всех последующих запусков достаточно команды:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Рекомендации по промышленной эксплуатации {#_6-production-notes}

- Генерируйте для промышленной эксплуатации новые закрытые ключи и храните их вне репозитория.
- Передайте всем узлам одинаковые `network.toml` и подписанный файл генезиса, чтобы у них совпадали список валидаторов и их доказательства владения ключом.
- Выполняйте `iroha3d --config <file> --check-config` перед каждым запуском с изменённым файлом.
- Исключите из резервных копий записи безопасности консенсуса (`kura-sumeragi-records` в каталоге состояния). Восстановленная старая запись может позволить валидатору проголосовать дважды.
- Привязывайте адреса прослушивания только к локальным интерфейсам хоста, если узел не должен быть доступен с других машин.
- Используйте обратный прокси или межсетевой экран для внешнего доступа к Torii, базовой аутентификации, TLS и ограничения частоты запросов.
- Не меняйте генезис или список валидаторов на отдельном узле. Они неизменны в течение всего срока существования сети.

Для локальной разработки в контейнерах используйте порядок действий с Docker Compose из раздела [Запуск Iroha 3](../../get-started/launch-iroha.md).
