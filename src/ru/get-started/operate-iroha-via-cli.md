---
translation_locale: ru
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Работа с Iroha 3 через CLI {#operate-iroha-3-via-cli}

Бинарный файл `iroha` — это клиент командной строки для Iroha 3. С его помощью можно запрашивать состояние реестра, отправлять транзакции и проверять конечные точки оператора.

## 1. Предварительные требования {#_1-prerequisites}

Сначала запустите локальную сеть:

- [Запуск Iroha 3](./launch-iroha.md)

В примерах ниже предполагается, что `iroha` доступен через `PATH` и используется сгенерированная конфигурация клиента из локальной сети, созданной в разделе [Запуск Iroha 3](./launch-iroha.md):

```bash
./localnet/client.toml
```

## 2. Базовая настройка CLI {#_2-basic-cli-setup}

Выведите справку верхнего уровня:

```bash
iroha --help
```

У каждой группы и команды есть собственная справка, например `iroha ledger asset --help`. Команды CLI разделены на такие группы верхнего уровня:

| Группа | Назначение |
| --- | --- |
| `account` | аккаунты, их метаданные, роли, разрешения и история |
| `ledger` | домены, активы, NFT, роли, параметры, аккаунты с мультиподписью, блоки и события |
| `tx` | статус транзакций, пакеты и вспомогательные команды для транзакций |
| `explorer` | ленты обозревателя с фильтрами и постраничной выдачей |
| `trigger` | регистрация, просмотр и запуск триггеров |
| `contract` | код контрактов, псевдонимы, вызовы, функции просмотра и локальная отладка |
| `app` | вспомогательные команды для API приложений, например настройка псевдонимов и управление |
| `dataspace` | планирование, применение и проверка определения пространства данных |
| `ops` | диагностика для операторов |
| `taira` | тестовая сеть Taira: диагностика, кран и подключение новых пользователей |
| `tools` | преобразование адресов, помощники для ключей и другие утилиты разработчика |
| `offline`, `soracloud`, `sccp` | офлайн-кодировщики и отчёты, сервисы приложений SoraCloud, межсетевые переводы и доказательства SORA |

Глобальные параметры указываются перед именем группы:

| Параметр | Действие |
| --- | --- |
| `--config <PATH>` | выбирает конфигурацию клиента |
| `--fee-payer authority` | комиссию за транзакцию платит подписывающий аккаунт; для каждой отправляемой транзакции нужно явно указать плательщика комиссии |
| `--output-format text` или `json` | выбирает формат вывода; по умолчанию в терминале используется текст, а в конвейере — JSON |
| `--machine` | строгий режим автоматизации: вывод JSON и никакой резервной конфигурации |

Чтобы вместо этого платил спонсор, используйте `--fee-payer sponsor` с параметрами спонсора `--fee-program` и `--fee-program-revision`.

## 3. Попробуйте публичную тестовую сеть Taira {#_3-try-the-public-taira-testnet}

Проверки Taira, доступные только для чтения, можно выполнить ещё до запуска локального узла и создания подписанта. Эти команды используют публичные JSON-маршруты Torii и не расходуют тестовые XOR.

Проверьте статус Taira:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Выведите домены, видимые неаутентифицированному читателю:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Выведите несколько определений активов и их текущий объём в обращении:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Если у вас есть актуальный бинарный файл `iroha`, запустите диагностику Taira:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Создавайте `taira.client.toml`, только когда будете готовы проверять команды с подписью. О конфигурации см. [Подключение к пространствам данных SORA Nexus](/ru/get-started/sora-nexus-dataspaces.md), о кране — [Получение тестовых XOR в Taira](/ru/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). Не выполняйте команды записи в Taira, пока кран не пополнит аккаунт.

Когда баланс станет виден, отправьте небольшую транзакцию:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Основные команды реестра {#_4-basic-ledger-commands}

Выведите список всех доменов:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

У команд просмотра списков одинаковые параметры: `--filter`, `--sort`, `--select`, `--limit` и `--cursor`. Например, так можно показать определения активов только с двумя полями:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Прочитайте баланс XOR аккаунта клиента:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Отправьте простую тестовую транзакцию:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Команда, которая отправляет транзакцию, получает оценку комиссии, подписывает и отправляет транзакцию и ждёт её применения. В квитанции есть её `hash`. По нему транзакцию можно найти снова:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Прочитайте недавний блок или подпишитесь на события блоков:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` выводит каждое событие в формате Norito, закодированном в Base64. Чтобы читать события как JSON, используйте [маршрут потока событий](/ru/cookbook/stream-events.md).

### Создание домена {#create-a-domain}

Домен — это имя в аренде, поэтому у `ledger domain` нет команды `register`. Кошелёк Musubi запрашивает котировку аренды на один год, оплачивает её и регистрирует домен на ваш аккаунт:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` копирует ключ подписанта в приватное хранилище кошельков Musubi под именем `local`. Без `--wallet` обе команды используют кошелёк с именем `default`.

Клиент `iroha` может сделать то же самое по намерению в формате JSON, которое вы сначала проверяете. Намерение описано в [API регистратора SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md). Примените план в течение минуты или создайте его заново:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Намерение закрепляет ID пространства данных, канонический аккаунт владельца, срок аренды и защитные значения текущей котировки. Не копируйте защитные значения вручную из другой сети.

## 5. Команды оператора {#_5-operator-commands}

Командам оператора консенсуса нужен ключ, который принимают валидаторы. Не храните его в `client.toml`, а явно передавайте файл, доступный только владельцу. Путь должен быть абсолютным. В сгенерированной локальной сети такой ключ есть:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Диагностика очереди, конвейера, выборов и полос, не являющаяся достоверным источником:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Полосы консенсуса и состояние этого узла в каждой из них:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Записанные свидетельства неправомерного поведения валидаторов:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Некоторым командам оператора, например `ops sumeragi params`, нужен также узел с [профилем телеметрии](/ru/reference/torii-endpoints.md#telemetry-profiles) `developer` или `full`. Сгенерированная локальная сеть использует `extended`. Чтобы прочитать параметры в реестре без ключа оператора, выполните:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Что дальше {#_6-where-to-go-next}

- [Сборник рецептов](/ru/cookbook/)
- [Практические руководства по SDK](/ru/guide/tutorials/)
- [Конечные точки Torii](/ru/reference/torii-endpoints.md)
- [Работа с бинарными файлами Iroha](/ru/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Чтобы записать полный справочник команд в файл Markdown, выполните:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
