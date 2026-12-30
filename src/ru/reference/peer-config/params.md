---
translation_locale: ru
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Параметры конфигурации {#configuration-parameters}

На этой странице перечислены параметры узла `iroha3d`. Для большинства узлов задают только адреса и ключи, потому что у всех остальных параметров есть значения по умолчанию. Чтобы узнать, как писать и объединять файлы, сначала прочитайте раздел [Настройка Iroha](./index.md).

- Имя вида `torii.address` означает ключ `address` в таблице `[torii]`.
- **Env** указывает переменную окружения. Узел, который вы запускаете с `--config`, её игнорирует.
- Узел отклоняет файл, который содержит неизвестный ключ.
- Эти параметры локальны для одного узла. Правила, общие для всех валидаторов, например интервал между блоками, задаются в [генезис-блоке](/ru/reference/genesis.md).

В некоторых разделах сервисов гораздо больше ключей, чем показано на этой странице. Все они определены в [исходном коде конфигурации](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs).

[[toc]]

## Корневой уровень {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Имя цепочки. Все узлы сети используют одно и то же значение, и оно должно совпадать с подписанным генезис-блоком.

Укажите в `chain` выбранный оператором `ChainId`. Используйте от 1 до 128 символов ASCII с учётом регистра. Первый и последний символы должны быть буквами или цифрами. Между ними также допустимы символы `.`, `_`, `:`, `-`.

Транзакции не содержат этого значения. Они содержат [ID сети](#param-genesis-expected-hash), то есть хеш генезис-блока, поэтому транзакция, подписанная для одной сети, недействительна в другой.

<param-table type=string env=CHAIN />

::: code-group

```toml [Config File]
chain = "00000000-0000-0000-0000-000000000000"
```

```shell [Environment]
CHAIN="00000000-0000-0000-0000-000000000000"
```

:::

### `public_key` <Badge text="required" /> {#param-public-key}

Открытый ключ узла. Это должен быть ключ ML-DSA-65 или BLS-normal, и все валидаторы сети используют один и тот же алгоритм.

<param-table type="public-key" env="PUBLIC_KEY" />

::: code-group

```toml [Config File]
public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

```shell [Environment]
PUBLIC_KEY="ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

:::

### `private_key` {#param-private-key}

Закрытый ключ узла. Он должен соответствовать `public_key`.

Задайте ровно один из параметров: `private_key` или [`private_key_file`](#param-private-key-file). Файл ключа позволяет не хранить секрет в конфигурации.

<param-table env="PRIVATE_KEY">
<template #type>

Строка, multihash закрытого ключа

</template>
</param-table>

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `private_key_file` {#param-private-key-file}

Файл, который содержит только закрытый ключ узла и больше ничего. Читать его должен иметь право только владелец процесса узла.

Если задан [`data_dir`](#param-data-dir), а ключ не настроен, узел использует `<data_dir>/secrets/validator.key`.

<param-table type="file-path" env="PRIVATE_KEY_FILE" />

::: code-group

```toml [Config File]
private_key_file = "./secrets/validator.key"
```

```shell [Environment]
PRIVATE_KEY_FILE="./secrets/validator.key"
```

:::

### `data_dir` {#param-data-dir}

Каталог узла. Пути к данным состояния, которые не заданы в файле, размещаются в `<data_dir>/state/`, а файлы ключей — в `<data_dir>/secrets/`. Относительный путь отсчитывается от каталога файла, в котором он задан.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

Число, которое выбирает префикс [адресов аккаунтов](/ru/reference/i105.md). Используйте `753` для Minamoto, `369` для Taira или другое значение для собственной сети. Все узлы и клиенты сети должны использовать одно и то же значение.

<param-table type="number" default-value="753" env="CHAIN_DISCRIMINANT" />

::: code-group

```toml [Config File]
chain_discriminant = 369
```

```shell [Environment]
CHAIN_DISCRIMINANT=369
```

:::

### `trusted_peers` {#param-trusted-peers}

Список заранее заданных доверенных узлов.

Все они должны использовать тот же алгоритм консенсуса, что и этот узел: ML-DSA-65 или BLS-normal. Для каждого валидатора укажите также соответствующую запись [`trusted_peers_pop`](#param-trusted-peers-pop).

<param-table env="TRUSTED_PEERS">
<template #type>

Массив строк, обозначающих узлы. Используйте `PUBLIC_KEY@ADDRESS`, если адрес P2P известен; отдельный `PUBLIC_KEY` тоже принимается, и тогда адрес узла определяется через gossip-сообщения.

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers = [
    "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
    "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338",
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS='[
  "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
  "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338"
]'
```

:::

### `trusted_peers_pop` {#param-trusted-peers-pop}

Записи с доказательствами владения ключом для доверенных узлов-валидаторов. Доказательство показывает, что валидатор владеет закрытым ключом, который соответствует его открытому ключу. Доверенный узел без такой записи — наблюдатель: он следит за цепочкой, но не голосует.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

Массив объектов с полями `public_key` и `pop_hex`

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers_pop = [
  { public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2", pop_hex = "8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08" },
  { public_key = "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77", pop_hex = "a14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913" },
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS_POP='[
  {"public_key":"ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2","pop_hex":"0x8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08"},
  {"public_key":"ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77","pop_hex":"0xa14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913"}
]'
```

:::

### Другие корневые параметры {#root-other}

| Параметр | По умолчанию | Назначение |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | выводится из ключа узла | Ключ Ed25519, который идентифицирует узел в транспортном рукопожатии SoraNet |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | выводится из ключа узла | Закрытая часть этого ключа; задайте не более одного параметра |
| `telemetry_profile` | `operator` | См. [Телеметрия](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | Остановить узел, когда закрывается его стандартный ввод. Только для программы, которая контролирует работу узла |

## Генезис {#genesis}

При первом запуске и перезапусках требуется ровно один источник корня доверия генезиса: `genesis.expected_hash` или `genesis.expected_hash_file`. Сгенерированные конфигурации узлов используют второй вариант, указывающий на файл `genesis.expected_hash` рядом с подписанным блоком. Сохраняйте эту привязку при копировании сгенерированного профиля.

### `genesis.file` {#param-genesis-file}

Путь к файлу с полезной нагрузкой подписанного генезис-блока, созданного командой `kagami genesis sign`. В сгенерированных профилях это обычно файл Norito `.nrt`.

<param-table type="file-path" env="GENESIS" />

::: code-group

```toml [Config File]
[genesis]
file = "./genesis.signed.nrt"
```

```shell [Environment]
GENESIS="./genesis.signed.nrt"
```

:::

### `genesis.public_key` <Badge text="required" /> {#param-genesis-public-key}

Открытый ключ из пары ключей генезиса.

<param-table type="public-key" env="GENESIS_PUBLIC_KEY" />

::: code-group

```toml [Config File]
[genesis]
public_key = "ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

```shell [Environment]
GENESIS_PUBLIC_KEY="ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

:::

### `genesis.expected_hash_file` {#param-genesis-expected-hash-file}

Файл, который содержит ID сети, то есть хеш подписанного генезис-блока. Kagami записывает его при подписании генезиса. Узел отказывается запускаться, если его генезис-блок или сохранённая цепочка имеют другой хеш.

Этот параметр или [`genesis.expected_hash`](#param-genesis-expected-hash) нужен узлу при каждом запуске.

<param-table type="file-path" env="GENESIS_EXPECTED_HASH_FILE" />

::: code-group

```toml [Config File]
[genesis]
expected_hash_file = "./genesis.expected_hash"
```

```shell [Environment]
GENESIS_EXPECTED_HASH_FILE="./genesis.expected_hash"
```

:::

### `genesis.expected_hash` {#param-genesis-expected-hash}

Сам ID сети — для файла, который не должен ссылаться на другой файл. Скопируйте полное значение, которое записывает Kagami, вместе с префиксом `hash:` и контрольной суммой.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Необязательный путь к неподписанному манифесту генезиса. При запуске узел сравнивает его с подписанным генезис-блоком.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Сеть {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Адрес для обмена данными p2p в целях консенсуса (sumeragi) и синхронизации блоков (block_sync).

<param-table type="socket-addr" env="P2P_ADDRESS" />

::: code-group

```toml [Config File]
[network]
address = "0.0.0.0:1337"
```

```shell [Environment]
P2P_ADDRESS=0.0.0.0:1337
```

:::

### `network.public_address` <Badge text="required" /> {#param-network-public-address}

Одноранговый адрес узла (внешний, каким его видят другие узлы).

Передаётся подключённым узлам в gossip-сообщениях, чтобы они могли передать его другим узлам.

<param-table type="socket-addr" env="P2P_PUBLIC_ADDRESS" />

::: code-group

```toml [Config File]
[network]
public_address = "203.0.113.7:1337"
```

```shell [Environment]
P2P_PUBLIC_ADDRESS=203.0.113.7:1337
```

:::

### `network.block_gossip_size` {#param-network-block-gossip-size}

Наибольшее число узлов, которые получают одно сообщение синхронизации блоков.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Интервал времени между сообщениями синхронизации блоков. Наименьший интервал — 100 миллисекунд, а наибольший задаёт `network.block_gossip_max_period_ms` (по умолчанию 30 секунд).

Более частый обмен gossip-сообщениями сокращает время синхронизации, но может перегрузить сеть.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Наибольшее число транзакций в пакетном gossip-сообщении, не более 512.

При меньшем размере синхронизация занимает больше времени, но это полезно при большой потере пакетов.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Период повторной отправки ожидающих транзакций другим узлам. Новая транзакция пересылается сразу и не ждёт этого периода.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Время, по истечении которого соединение с неактивным узлом разрывается.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Ограничения подключений и доступ {#network-limits}

| Параметр | По умолчанию | Назначение |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | без ограничения | Число одновременных входящих подключений узлов |
| `network.max_total_connections` | встроенный лимит | Число всех одновременных подключений узлов |
| `network.preauth_timeout_ms` | `30_000` | Время, за которое новое подключение должно подтвердить свою идентичность |
| `network.preauth_max_connections_per_ip` | `8` | Число подключений с одного IP-адреса, которые ещё не подтвердили свою идентичность |
| `network.dial_timeout_ms` | `5_000` | Предельное время одной попытки исходящего подключения |
| `network.allowlist_only` | `false` | Принимать только узлы, ключ которых есть в `network.allow_keys` |
| `network.allow_keys`, `network.deny_keys` | пусто | Открытые ключи узлов, которые нужно принимать или отклонять |
| `network.allow_cidrs`, `network.deny_cidrs` | пусто | Диапазоны IP-адресов, которые нужно принимать или отклонять |
| `network.max_frame_bytes` | около 32 MiB | Наибольший размер зашифрованного сообщения. Env: `P2P_MAX_FRAME_BYTES` |

### Транспорт и ретрансляторы {#network-transport}

| Параметр | По умолчанию | Назначение |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | Оставьте `false`. Узлы подключаются по TLS поверх TCP, и со значением `true` узел отказывается запускаться. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Отправлять небольшие пакеты TCP без задержки. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | нет | Прокси для исходящих подключений к узлам |
| `network.relay_mode` | `disabled` | Пересылка для узлов, которые не могут подключиться друг к другу: `disabled`, `hub`, `spoke` или `assist` |
| `network.relay_hub_addresses` | пусто | Концентраторы ретрансляции, к которым подключается узел в режиме `spoke` или `assist` |
| `network.soranet_vpn.enabled` | `false` | Сервис SoraNet VPN. См. [SoraNet](/ru/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Адрес, на котором сервер Torii должен принимать соединения и к которому клиенты отправляют свои запросы.

<param-table type=socket-addr env=API_ADDRESS />

::: code-group

```toml [Config File]
[torii]
address = "0.0.0.0:8080"
```

```shell [Environment]
API_ADDRESS=0.0.0.0:8080
```

:::

### `torii.max_content_len` {#param-torii-max-content-len}

Наибольшее число байтов в необработанном теле запроса, которое принимают [конечные точки Torii](/ru/reference/torii-endpoints.md).

Этот лимит нужен для защиты от атак DOS.

<param-table>
<template #type>

Число (байтов)

</template>
<template #default-value>

`64_000_000` (64 миллиона байтов)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Время, в течение которого запрос может оставаться в хранилище без обращений.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Верхний предел числа активных запросов.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Верхний предел числа активных запросов одного пользователя.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Ограничения запросов {#torii-limits}

Ограничения частоты с пометкой «очень высокое» не замедляют обычную работу. Для публичного узла задайте меньшие значения.

| Параметр | По умолчанию | Назначение |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Число одновременных соединений TCP |
| `torii.transport.http.max_connections_per_ip` | `64` | Число соединений TCP с одного IP-адреса |
| `torii.transport.http.max_streams_per_client` | `32` | Число потоков событий и сеансов WebSocket для одного клиента |
| `torii.transport.trusted_proxy_cidrs` | пусто | Обратные прокси, у которых адрес клиента берётся из заголовка `X-Forwarded-For` |
| `torii.preauth_rate_per_ip_per_sec` | очень высокое | Число запросов в секунду с одного IP-адреса |
| `torii.query_rate_per_authority_per_sec` | очень высокое | Число запросов к реестру в секунду от одного аккаунта |
| `torii.tx_rate_per_authority_per_sec` | очень высокое | Число транзакций в секунду от одного аккаунта |
| `torii.query_max_inflight` | `256` | Число одновременно выполняемых запросов к реестру |
| `torii.query_heavy_max_inflight` | `64` | Число одновременно выполняемых ресурсоёмких запросов к реестру |
| `torii.app_api_default_list_limit` | `100` | Число строк в ответе со списком, если клиент не задал лимит |
| `torii.app_api_max_list_limit` | `500` | Наибольшее число строк, которое может запросить клиент |
| `torii.events_buffer_capacity` | `10_000` | Число событий, которые хранятся для медленных клиентов потока |
| `torii.ws_message_timeout_ms` | `10_000` | Предельное время для одного сообщения WebSocket |

### Аутентификация {#torii-auth}

Заголовки запросов описаны в разделе [Кратко об аутентификации](/ru/reference/torii-endpoints.md#authentication-at-a-glance).

| Параметр | По умолчанию | Назначение |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Принимать подписанные запросы оператора |
| `torii.operator_signatures.allow_node_key` | `true` | Принимать запросы, подписанные ключом узла |
| `torii.operator_signatures.allowed_public_keys` | пусто | Другие открытые ключи операторов |
| `torii.operator_auth.enabled` | `false` | Дополнительно требовать сеанс оператора, который начинается с ключа доступа (WebAuthn). Сеанс не заменяет подпись запроса |
| `torii.operator_auth.tokens` | пусто | Токены, с которыми можно зарегистрировать первый ключ доступа |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | нет | Домен и веб-адреса для ключей доступа |
| `torii.app_auth_max_clock_skew_secs` | `60` | Допустимое расхождение часов для подписанных запросов аккаунта |
| `torii.app_auth_nonce_ttl_secs` | `300` | Сколько времени узел помнит nonce запроса. Значение должно более чем вдвое превышать допустимое расхождение часов |
| `torii.require_api_token` | `false` | Требовать токен API для маршрутов приложений |
| `torii.api_tokens` | нет | Принимаемые токены API |

### Сервисы {#torii-services}

| Параметр | По умолчанию | Назначение |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Файлы, которые хранит Torii, например вложения и очереди вебхуков |
| `torii.transport.https.address` | нет | Дополнительный адрес для приёма подключений HTTPS. Задайте также `certificate_chain` и `private_key` в той же таблице |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, пусто | Веб-страницы в других доменах, которым разрешено обращаться к Torii |
| `torii.mcp.enabled` | `true` | Маршрут `/v1/mcp` для ИИ-агентов |
| `torii.mcp.profile` | `read_only` | Инструменты, доступные агентам: `read_only`, `writer` или `operator` |
| `torii.connect.enabled` | `true` | Сеансы кошельков IrohaConnect. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Маршруты вебхуков. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Push-уведомления на мобильные устройства |
| `torii.iso_bridge.enabled` | `false` | Платёжные сообщения ISO 20022. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Фоновая проверка доказательств во вложениях. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Клиенты, которым разрешены тела Norito. См. [Norito](/ru/reference/norito.md) |
| `torii.account_onboarding` | нет | Таблица, которая позволяет узлу оплачивать создание аккаунтов |
| `torii.faucet` | нет | Таблица, которая включает отправку тестовых активов новым аккаунтам |

## Журналирование {#logger}

### `logger.level` {#param-logger-level}

_Общая_ подробность журнала (для точной настройки см. [`logger.filter`](#param-logger-filter)).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Строка, возможные значения:

- `TRACE`: все события, включая низкоуровневые операции.
- `DEBUG`: сообщения отладочного уровня, полезные для диагностики.
- `INFO`: общие информационные сообщения.
- `WARN`: предупреждения о возможных проблемах.
- `ERROR`: ошибки, которые нарушают нормальную работу, но позволяют её продолжить.

Выберите уровень, который лучше всего подходит для вашего случая. Подробнее о том, как использовать разные уровни журнала, см. [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels).

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
level = "INFO"
```

```shell [Environment]
LOG_LEVEL=INFO
```

:::

### `logger.filter` {#param-logger-filter}

Точные фильтры журнала в дополнение к [`logger.level`](#param-logger-level). Позволяют настроить подробность журнала для каждой _цели_ (target).

<param-table type=string env=LOG_FILTER>
<template #type>

Строка, которая состоит из одной или нескольких директив через запятую. У каждой директивы может быть соответствующий максимальный _уровень_ подробности, который включает (то есть _отбирает_) подходящие спаны и события. Iroha считает менее избирательные уровни (например, `trace` или `info`) более подробными, чем более избирательные (например, `error` или `warn`).

В общем виде синтаксис директив состоит из нескольких частей:

```
target[span{field=value}]=level
```

Подробнее см. [документацию `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

</template>

</param-table>

::: code-group

```toml [Config File]
[logger]
filter = "iroha_core=debug,iroha_p2p=debug"
```

```shell [Environment]
LOG_FILTER=iroha_core=debug,iroha_p2p=debug
```

:::

::: info Сочетание с [`logger.level`](#param-logger-level)

`logger.filter` действует _вместе_ с [`logger.level`](#param-logger-level), и ни один из них не заменяет другой.

Например, если для `logger.level` задано `INFO`, а для `logger.filter` — `iroha_core=debug`, итоговый набор фильтров будет `info,iroha_core=debug` (то есть `info` для всех модулей и `debug` для `iroha_core`).

:::

### `logger.format` {#param-logger-format}

Формат журналов.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Строка, возможные значения:

- `full`: форматирование по умолчанию. Для каждого события выводится удобочитаемая запись в одну строку; контекст текущего спана показан перед отформатированным представлением события.
- `compact`: вариант форматирования по умолчанию, оптимизированный для коротких строк. Поля из контекста текущего спана добавляются к полям отформатированного события, а имена спанов не показываются; уровень подробности сокращён до одного символа.
- `pretty`: очень наглядные многострочные записи, оптимизированные для чтения человеком. Этот формат предназначен прежде всего для локальной разработки и отладки, а также для приложений командной строки, где автоматический анализ и компактное хранение журналов менее важны, чем удобство чтения и внешний вид.
- `json`: выводит журналы в формате JSON, разделённом переводами строк. Этот формат предназначен для промышленной эксплуатации с системами, в которых структурированные журналы JSON обрабатывают инструменты анализа и просмотра. Вывод JSON не оптимизирован для чтения человеком.

Подробности и примеры вывода см. в [документации `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
format = "json"
```

```shell [Environment]
LOG_FORMAT=json
```

:::

### `logger.terminal_colors` {#param-logger-terminal-colors}

Использовать цвета ANSI в выводе терминала. `iroha3d` всегда заменяет это значение своим параметром [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors), поэтому задавайте его.

## Kura {#kura}

_Kura_ — это подсистема постоянного хранения Iroha (по-японски _склад_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

В памяти хранится не более N последних блоков.

Более старые блоки удаляются из памяти и при необходимости загружаются с диска.

<param-table type=number default-value=1024 env=KURA_BLOCKS_IN_MEMORY />

::: code-group

```toml [Config File]
[kura]
blocks_in_memory = 1024
```

```shell [Environment]
KURA_BLOCKS_IN_MEMORY=1024
```

:::

### `kura.init_mode` {#param-kura-init-mode}

Режим инициализации Kura. `strict` — обычный режим, он же используется по умолчанию: прежде чем узел станет активным, проверяются каноническая история, артефакты восстановления, вспомогательные индексы и учёт места в хранилище.

`fast` — аварийный режим с ограниченной функциональностью. Он нужен, чтобы восстановить возможность наблюдать за узлом, когда полная проверка при запуске грозит простоем. Для него требуются хранилище, ранее инициализированное в режиме `strict`, и текущее поколение снимка, в котором ровно пять артефактов: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` и `snapshot.merkle.json`. Подпись оператора с разделением доменов связывает объявленный дайджест полезной нагрузки и ограниченный манифест; манифест связывает длину полезной нагрузки, идентичность цепочки и сети, конечные высоту и хеш, хеш политики SCCP и наличие данных о происхождении начальной загрузки. Режим Fast отклоняет такие данные о происхождении и требует, чтобы в надёжно сохранённых данных Kura были точно те же маркер, число блоков и граница вершины. Узлы первого релиза принимают ровно эти пять артефактов и отклоняют любое другое их число или другой набор имён файлов.

Режим Fast инвентаризирует эти пять имён и связывает файлы полезной нагрузки и дерева Меркла по метаданным, но не читает, не хеширует, не разбирает и не декодирует их содержимое. Он строит минимальное состояние World и SORA Nexus из подписанного манифеста, отображает точный префикс хешей Kura только для чтения и не открывает World снимка, массив хешей блоков, историю транзакций, производные индексы и устойчивые журналы восстановления. Проверки дерева Меркла, каноничности и семантики снимка, согласование исторических блоков/финальности/SCCP, восстановление активной высоты Sumeragi, журналы слияния и запросов, источники манифестов и соответствия требованиям линий, архивы SoraFS на основе Kura, рекурсивный учёт хранилища и необязательные средства согласования сервисов остаются отложенными. Локальный допуск транзакций, предложения блоков, голосование, канонические записи и вспомогательные производители остаются отключёнными. Сам Kura запрещает запуск средств записи и устойчивые изменения; очереди сохранения конвейера и FASTPQ немедленно отклоняют работу, а не сохраняют или кодируют её. APIs чтения Kura также отключают восстановление и синхронизацию устойчивого хранения: временные вспомогательные записи не переводятся в постоянные, отсутствующие артефакты линий не публикуются, а барьеры прогресса не синхронизируются через fsync. Sumeragi и gossip транзакций не запускаются. Torii предоставляет только операции проверки здоровья, работоспособности, готовности, узлов и конфигурации; версия API, статус, метрики и все обычные маршруты состояния и истории остаются недоступными. Готовность остаётся недоступной до перезапуска в режиме Strict.

Используйте `fast` только при инциденте. Когда работа сервиса стабилизируется, остановите узел, верните `strict` и перезапустите его, чтобы все отложенные проверки и перестроения индексов выполнились до того, как узел снова начнёт создавать блоки. Режиму Fast не нужен отложенный журнал слияния; он не создаёт, не исправляет, не усекает и не импортирует каноническое хранилище. Неопубликованные окончания и ожидающие этапы вспомогательного восстановления он пропускает, не читая и не изменяя, и оставляет для восстановления в режиме Strict. Импортированные данные о происхождении снимка, содержащие только хеши, остаются недоступными. Если текущего снимка нет или он недействителен, запуск сразу завершается ошибкой; Fast никогда не переходит к перестроению из пустого мира или воспроизведению истории.

<param-table default-value=strict>
<template #type>

Строка, возможные значения:

- `strict`: полная проверка и обычное создание блоков
- `fast`: ограниченный аварийный запуск; узел не создаёт блоки до перезапуска в режиме Strict

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Задаёт каталог[^paths], в котором хранятся блоки.

См. также [`snapshot.store_dir`](#param-snapshot-store-dir).

<param-table env=KURA_STORE_DIR type=file-path default-value=./storage />

::: code-group

```toml [Config File]
[kura]
store_dir = "/path/to/storage"
```

```shell [Environment]
KURA_STORE_DIR=/path/to/storage
```

:::

### Использование диска и надёжность хранения {#kura-durability}

| Параметр | По умолчанию | Назначение |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Наибольший объём диска для хранения блоков; `0` означает отсутствие ограничения. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` сбрасывает записи на диск через заданный интервал; `always` — после каждой записи. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | Интервал для `batched`. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Флаг, который включает вывод новых блоков в консоль.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Логическое значение

</template>
</param-table>

::: code-group

```toml [Config File]
[kura.debug]
output_new_blocks = true
```

```shell [Environment]
KURA_DEBUG_OUTPUT_NEW_BLOCKS=true
```

:::

## Очередь {#queue}

### `queue.capacity` {#param-queue-capacity}

Верхний предел числа транзакций, ожидающих в очереди.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Верхний предел числа транзакций одного пользователя, ожидающих в очереди.

Используйте этот параметр, чтобы ограничить нагрузку.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Если по истечении этого времени транзакция всё ещё находится в очереди, она будет удалена.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Другие ограничения очереди {#queue-other}

| Параметр | По умолчанию | Назначение |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Расчётный объём памяти для транзакций в очереди |
| `queue.expired_cull_interval_ms` | `1_000` | Время между проверками на просроченные транзакции |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Число проверенных анонимных бюллетеней Парламента, которые ожидают блока. Они не расходуют `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi — это механизм [консенсуса](/ru/blockchain/consensus.md). Режим консенсуса, интервал между блоками, комитет и кворум задаются генезисом и реестром. Приведённые здесь параметры управляют только локальным узлом.

### `sumeragi.role` {#param-sumeragi-role}

Роль узла в консенсусе.

<param-table default-value=validator>
<template #type>

Строка, возможные значения:

- `validator`: участвует в создании блоков и голосовании
- `observer`: получает блоки и не голосует

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Безопасность ключей {#sumeragi-key-safety}

Валидатор ни в коем случае не должен подписывать два разных голоса для одного и того же шага. Эти файлы предотвращают это после перезапуска. Не восстанавливайте их из резервной копии.

| Параметр | По умолчанию | Назначение |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | рядом с `kura.store_dir`, с именем `<name>-sumeragi-records` | Запись о том, что подписал каждый ключ консенсуса. Каталог должен находиться вне `kura.store_dir` |
| `sumeragi.installation_log` | рядом с `kura.store_dir`, с именем `<name>-sumeragi-installation.log` | Запись о ключах, установленных на этом узле. Файл должен находиться вне `records_dir` |
| `sumeragi.retired_keys` | пусто | Старые ключи консенсуса после ротации. Оставьте их в списке навсегда |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Допустимые алгоритмы ключей консенсуса |
| `sumeragi.keys.activation_lead_blocks` | `1` | Наименьшее число блоков между публикацией нового ключа и его использованием |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Число блоков, в течение которых действительны и старый, и новый ключ |

### Переопределение тайм-аутов {#sumeragi-timing}

Узел выбирает эти значения по размеру комитета. Задавайте их, только если измерения выявили проблему. При запуске узел проверяет весь набор.

| Параметр | До 9 участников | 10 и более участников | Назначение |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Первоначальное предельное время вида |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Наибольшее предельное время вида |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Время до повторной отправки узлом своих голосов |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Время между сообщениями о статусе при простое |
| `sumeragi.build_timeout_ms` | `200` | `200` | Время, за которое лидер должен собрать блок |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Время до повторного запроса отсутствующего тела блока |
| `sumeragi.sync_batch` | `64` | `64` | Число записей в одном запросе синхронизации |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Время до повторения запроса синхронизации |
| `sumeragi.max_observers` | `64` | `64` | Число наблюдателей, которых отслеживает узел |

## SORA Nexus {#nexus}

`[nexus]` описывает полосы и пространства данных сети. Большую часть этого раздела фиксирует подписанный генезис, поэтому узлы с другими значениями отказываются запускаться. Изменяйте его только через файл, общий для всех узлов. См. [Полосы и пространства данных](/ru/blockchain/lanes-and-dataspaces.md).

| Параметр | По умолчанию | Назначение |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, пусто | Полосы при запуске сети |
| `nexus.dataspace_catalog` | пусто | Пространства данных помимо `universal` |
| `nexus.routing_policy` | встроенная | Правила, которые направляют транзакцию в полосу |
| `nexus.autoscale.enabled` | `false` | Добавлять и удалять полосы при изменении нагрузки |
| `nexus.registry.manifest_directory` | нет | Каталог файлов манифестов полос |
| `nexus.compliance.enabled` | `false` | Проверять транзакции полосы на соответствие политике |
| `nexus.storage.local_budget_bytes` | нет | Общий объём диска для блоков, снимков состояния и данных SoraFS |

## Атомарные приватные расчёты SORA Nexus {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` ограничивает хранилище и запросы, которые один узел использует для [приватных расчётов](/ru/get-started/atomic-private-settlement.md). Эти параметры не включают функцию и не меняют то, что принимает цепочка. Это определяет политика в реестре.

| Параметр | По умолчанию | Назначение |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Число зашифрованных записей о расчётах, которые хранятся на этом узле |
| `sidecar_max_total_bytes` | 3 GiB | Общий размер этих записей |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Число записей, которые может удерживать один спонсор, пока валидаторы их не сертифицировали |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Размер записей, которые может удерживать один спонсор, пока валидаторы их не сертифицировали |
| `max_inflight_requests` | `32` | Число одновременно выполняемых запросов одного вида |
| `max_inflight_requests_per_account` | `8` | Число одновременно выполняемых запросов одного аккаунта |

## Снимок {#snapshot}

Этот модуль отвечает за чтение и запись снимков [представления мирового состояния](/ru/blockchain/world#world-state-view-wsv).

Снимки хранят сериализованную контрольную точку представления мирового состояния, чтобы узел мог перезапуститься, не воспроизводя каждый блок из Kura. Kura остаётся долговременной историей блоков и достоверным источником для воспроизведения; снимки лишь ускоряют запуск. При запуске Iroha сверяет метаданные снимка с настроенной цепочкой и сохранёнными блоками и только затем решает, загрузить снимок или перейти к воспроизведению.

::: tip Удаление снимков

Если с системой снимков что-то не так и вы хотите начать с чистого листа (в отношении снимков), можно удалить каталог, указанный в [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

Режим работы системы снимков.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Строка, возможные значения:

- `read_write`: Iroha создаёт снимки с периодом, заданным в [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). При запуске Iroha читает существующий снимок, если он есть, и проверяет, что он соответствует хранилищу блоков.
- `readonly`: аналогичен `read_write`, но Iroha не создаёт снимков.
- `disabled`: Iroha не создаёт новые снимки и не читает существующий при запуске.

</template>
</param-table>

::: code-group

```toml [Config File]
[snapshot]
mode = "readonly"
```

```shell [Environment]
SNAPSHOT_MODE=readonly
```

:::

### `snapshot.create_every_ms` {#param-snapshot-create-every-ms}

Частота создания снимков.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Каталог для хранения снимков. Если изменить `kura.store_dir` и не задать этот параметр, узел использует каталог `snapshot` внутри него.

См. также [`kura.store_dir`](#param-kura-store-dir)

<param-table type=file-path default-value=./storage/snapshot env=SNAPSHOT_STORE_DIR />

::: code-group

```toml [Config File]
[snapshot]
store_dir = "/path/to/storage"
```

```shell [Environment]
SNAPSHOT_STORE_DIR="/path/to/storage"
```

:::

### Подпись и размер {#snapshot-signing}

| Параметр | По умолчанию | Назначение |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | ключ узла | Ключ, которым подписываются новые снимки |
| `snapshot.verification_public_key` | ключ узла | Ключ, которым проверяется снимок перед загрузкой |
| `snapshot.max_payload_bytes` | 1 GiB | Наибольший снимок, который загружает узел |

## Телеметрия {#telemetry}

`telemetry_profile` определяет, какие измерения выполняет узел и какие маршруты их отдают. Раздел `[telemetry]` отдельный и необязательный. Он отправляет диагностические данные узла во внешний сборщик телеметрии.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Строка, возможные значения:

- `disabled`: без телеметрии
- `operator`: метрики и маршруты статуса
- `extended`: `operator` и более медленные, более подробные измерения
- `developer`: `operator` и данные для разработчиков
- `full`: всё, что поддерживает сборка

</template>
</param-table>

::: code-group

```toml [Config File]
# "extended" also serves /metrics. The default, "operator", does not.
telemetry_profile = "extended"
```

```shell [Environment]
TELEMETRY_PROFILE=extended
```

:::

### `telemetry.url` {#param-telemetry-url}

URL WebSocket сборщика телеметрии. Он должен начинаться с `ws://` или `wss://`.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Наименьшее время ожидания перед повторным подключением.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Наибольший показатель степени числа 2, который используется для увеличения задержки между повторными подключениями.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Путь к файлу, в который записывается dev-телеметрия

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Оповещения и целостность {#telemetry-other}

| Параметр | По умолчанию | Назначение |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | нет | Отправлять оповещения в чат Telegram. Задайте оба параметра |
| `telemetry.telegram_min_level` | нет | Самый низкий уровень, который вызывает оповещение, например `WARN` |
| `telemetry_integrity.enabled` | `true` | Связывать экспортируемые записи хешами, чтобы пропажа записи была заметна |
| `telemetry_integrity.state_dir` | нет | Каталог, в котором цепочка хешей сохраняется после перезапуска |

## Хранение и выполнение {#storage-and-execution}

| Параметр | По умолчанию | Назначение |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Перемещать редко используемое состояние на диск |
| `tiered_state.cold_store_root` | нет | Каталог для этого состояния |
| `pipeline.workers` | `0` | Число потоков, которые подготавливают транзакции; при `0` выбирает узел |
| `pipeline.parallel_apply` | `true` | Применять неконфликтующие транзакции параллельно |
| `concurrency.scheduler_max_threads` | `0` | Наибольшее число потоков планировщика; `0` — использовать все процессоры. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Использовать аппаратное ускорение, если оно доступно. Без него результаты те же |
| `accel.max_gpus` | нет | Наибольшее число GPU, которые использует узел; `0` — не использовать их |
| `norito.max_archive_len` | 1 GiB | Наибольший архив Norito, который читает узел. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | Инструкции процессора для алгоритмов SM: `auto`, `force-enable` или `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

Алгоритмы, которыми могут подписывать аккаунты, задаёт генезис, а не `[crypto]`.

## Сетевое время {#nts}

`[nts]` сравнивает часы узлов. Этот раздел не меняет консенсус и временные метки блоков.

| Параметр | По умолчанию | Назначение |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Время между замерами часов |
| `nts.max_offset_ms` | `1_000` | Расхождение часов, при котором узел сообщает о проблеме. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` записывает проблему в журнал; `reject` ещё и отклоняет транзакции, которые зависят от сетевого времени. Env: `NTS_ENFORCEMENT_MODE` |

## Разделы сервисов {#services}

Каждый из этих разделов настраивает один необязательный сервис. Параметры, нужные сервису, описаны по ссылке.

| Раздел | По умолчанию | Назначение | Подробнее |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Выключен | Хранение файлов, закрепление и шлюз | [SoraFS](/ru/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Переключателя нет; определяется реестром | Размещённые приложения и виртуальные машины Inrou | [Soracloud](/ru/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Включён | Ключи и файлы сеансов для потоковой передачи Norito | [Потоковая передача Norito](/ru/reference/norito.md#norito-streaming) |
| `[gov]` | Задан генезисом | Активы для голосования, залоги, размеры комитетов и периоды голосования | [Управление](/ru/blockchain/governance.md) |
| `[oracle]` | Задан генезисом | Вознаграждения, штрафы и число одобрений для оракулов | [Исходный код конфигурации](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | Определяется `confidential.enabled` | Приватные активы и проверка доказательств | [Анонимные транзакции](/ru/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Выключен, если нет конечных точек | Внешние сервисы оценки рисков | [Мониторинг мошенничества](/ru/guide/security/fraud-monitoring.md) |
| `[sccp]` | Включён | Служба, которая обслуживает межцепочечные клиенты | [Исходный код конфигурации](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` выключен | Вычислительные вызовы и маршруты содержимого | [Исходный код конфигурации](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
