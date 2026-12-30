---
translation_locale: ru
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Метаданные {#metadata}

## Результат {#outcome}

Прочитайте метаданные в Taira, задайте и проверьте одно значение метаданных аккаунта с помощью транзакции с явно указанным плательщиком комиссии, а затем удалите это значение. Метаданные — это небольшой словарь значений JSON, который хранится у аккаунта, домена, определения актива, NFT или триггера.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Python 3.11 или новее и текущий `iroha` CLI.
- Файл `taira.client.toml` для аккаунта со средствами из раздела [Подключение к Taira](./connect-to-taira.md).
- Полномочия на метаданные целевого аккаунта. Пример работает с метаданными самого настроенного полномочного аккаунта; для другого аккаунта нужно точное разрешение.

## Шаги {#steps}

### 1. Прочитайте метаданные без подписанта {#_1-read-metadata-without-a-signer}

Метаданные — это проверяемое отображение `Name` в JSON. Пустые отображения и пустой результат фильтрации допустимы.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Используйте метаданные для небольших описательных или индексных полей. Большие полезные нагрузки размещайте вне реестра, а в реестре храните дайджест, URI или ссылку SoraFS.

### 2. Получите ID целевого аккаунта {#_2-derive-the-target-account}

Прочитайте из конфигурации Taira только открытый ключ и преобразуйте его в каноническую форму I105 без домена.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Установите одно значение JSON {#_3-set-one-json-value}

JSON, прочитанный из стандартного ввода, становится значением `cookbook_profile` аккаунта. Это должен быть [канонический JSON](/ru/blockchain/metadata.md#json-input-for-the-cli): ключи отсортированы, пробелов нет, перевода строки в конце нет. Глобальный параметр `--metadata <PATH>` работает иначе: он прикрепляет словарь к самой транзакции, а не к аккаунту.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI получает точную котировку комиссии в активе комиссии Taira до подписания, затем отправляет транзакцию и дожидается финальности Applied, прежде чем вернуть управление.

::: warning Граница разрешений

Кто может изменять каждый объект, решает исполнитель сети. Для обновления другого аккаунта обычно нужно `CanModifyAccountMetadata`; у доменов, определений активов, NFT и триггеров есть собственные разрешения на метаданные конкретного объекта. Чтобы отработать это локально, выполните те же команды с `./localnet/client.toml` и каноническим ID I105 этого аккаунта.

:::

### 4. Удалите ключ {#_4-remove-the-key}

Сначала прочитайте зафиксированное значение, затем отправьте отдельную транзакцию удаления.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Для приложений на Python соответствующие типизированные построители — `Instruction.set_account_key_value` и `Instruction.remove_account_key_value`; отправляйте их вспомогательной функцией с ожиданием из [практического руководства по Python](/ru/guide/tutorials/python.md#shared-setup).

## Проверка {#verify}

После транзакции установки `meta get` должна вернуть объект с `version: 1`. После удаления прямой поиск больше не должен возвращать значение:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

Отдельное чтение аккаунта позволяет отличить отсутствующий ключ метаданных от ошибки сети или аккаунта. Код для промышленной эксплуатации должен также проверять всё значение JSON после его установки.

## Устранение неполадок {#troubleshooting}

- Стандартный ввод должен содержать одно правильное значение JSON. Строки нужно заключать в кавычки JSON; объекты и массивы должны быть синтаксически правильными.
- Ключи метаданных — это значения `Name`; после разбора они чувствительны к регистру. Придерживайтесь постоянного набора ключей, а не создавайте версии ключей при каждом изменении схемы.
- `--metadata` — это метаданные транзакции; он не задаёт метаданные объекта реестра. Для них используйте подкоманду `meta set` соответствующей сущности.
- Старое значение сразу после записи может означать, что чтение попало на узел, отстающий на один блок. Повторите запрос, прежде чем отправлять запись ещё раз.
- Отклонение из-за разрешения указывает целевой объект и границу полномочий. Отработайте операцию локально или запросите точный токен; не переносите приватные данные приложения в публичное поле метаданных, чтобы обойти контроль доступа.
- Никогда не храните в метаданных закрытые ключи, необработанные персональные идентификаторы, токены доступа и большие документы.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты запросов метаданных на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Построители транзакций Python SDK на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Метаданные](/ru/blockchain/metadata.md)
- [Метаданные и варианты хранения в реестре](/ru/guide/configure/metadata-and-store-assets.md)
- [Справочник инструкций](/ru/reference/instructions.md)
- [Токены разрешений](/ru/reference/permissions.md)
