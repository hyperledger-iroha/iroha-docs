---
translation_locale: ru
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Конфигурация клиента {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

Iroha CLI и клиенты SDK используют конфигурацию TOML. Текущий вариант по умолчанию находится в репозитории в `defaults/client.toml`; сгенерированные локальные сети также записывают соответствующий `client.toml` в свой выходной каталог.

::: details Шаблон конфигурации клиента

<<< @/snippets/client.template.toml

:::

## Создайте конфигурацию клиента {#build-a-client-configuration}

Выберите сеть и загрузите стартовый шаблон. Замените заполнители на своем компьютере. Уточните идентификаторы цепочки и сети у оператора. Храните закрытый ключ в отдельном файле.

<ClientTemplate />

## Основные поля {#core-fields}

Конфигурация клиента как минимум определяет цепочку, сеть, конечную точку Torii и подписывающий аккаунт:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` выбирает цепочку, к которой относятся отправляемые транзакции.
- `network_id_file` указывает файл `genesis.expected_hash`, который Kagami записывает рядом с подписанным генезисом. Чтобы записать значение прямо в файле конфигурации, используйте `network_id = "hash:..."`. Задайте ровно один из этих двух параметров. ID сети выводится из генезис-блока, поэтому он различает две сети с одинаковым ID цепочки.
- `network_id` — это полученный из генезиса идентификатор сети, к которому привязан каждый подписанный запрос. Настройте ровно одно из полей `network_id` или `network_id_file`. Узел публикует значение через `GET /v1/accounts/capabilities`.
- `torii_url` указывает на HTTP API Torii узла.
- `[account].chain_discriminant` выбирает сетевой префикс [адресов аккаунтов I105](/ru/reference/i105.md). Для публичной сети SORA вместо него можно указать `profile = "taira"` или `profile = "minamoto"`.
- `[account].public_key` и соответствующий закрытый ключ подписывают транзакции. Задайте ровно один из параметров `private_key_file` и `private_key`. Файл ключа должен быть обычным файлом, который может читать только его владелец.

Неизвестные ключи отклоняются. ID аккаунта не содержит домена, поэтому в `[account]` нет поля `domain`.

Аккаунт уже должен существовать в реестре. В локальной сети по умолчанию об этом заботится манифест генезиса из комплекта.

## Базовая аутентификация {#basic-authentication}

Необязательный раздел `[basic_auth]` добавляет к запросам клиента HTTP-заголовок `Authorization`. Сами узлы Iroha не обрабатывают эти учётные данные; используйте их, когда Torii находится за обратным прокси, например Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Настройки транзакций {#transaction-settings}

Поведение транзакций настраивается в разделе `[transaction]`:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` — срок жизни транзакции в миллисекундах.
- `status_timeout_ms` определяет, как долго клиент ждёт статуса транзакции.
- `nonce = true` указывает клиенту добавлять nonce, чтобы у повторяющихся транзакций были разные хеши.

Показаны значения по умолчанию. `time_to_live_ms` должно быть не меньше 1000, а `status_timeout_ms` не может быть больше `time_to_live_ms`.

Конфигурация не указывает, кто платит комиссии за транзакции. В CLI выбирайте плательщика в каждой команде, которая отправляет транзакцию, например с помощью `--fee-payer authority`.

## Переопределение через переменные окружения {#environment-overrides}

SDK и CLI читают следующие переменные. Если переменная задана, она имеет приоритет над файлом:

| Переменная | Поле |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Настройки очереди Connect {#connect-queue-settings}

CLI `iroha` также читает необязательный раздел `[connect]` с настройками локального состояния очереди:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI использует этот каталог для просмотра и экспорта диагностики очереди [Iroha Connect](/ru/cookbook/wallet-connect.md). Значение по умолчанию — `~/.iroha/connect`. Этот раздел относится только к CLI: программа, которая загружает тот же файл через SDK для Rust, должна сначала удалить его.

## Генерация конфигураций {#generating-configurations}

Для одноразовых локальных сетей лучше использовать Kagami: он записывает согласованные конфигурации Iroha 3, генезис, скрипты и README:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Запустите узлы командой `bash ./localnet/start.sh`, а затем используйте в CLI сгенерированный `./localnet/client.toml`:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Для сети на отдельных машинах `kagami network create` записывает `client.toml` для аккаунта оператора. См. [Ключи для развёртывания сети](/ru/guide/configure/keys-for-network-deployment.md).
