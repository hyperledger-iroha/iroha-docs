---
translation_locale: ru
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Взаимозаменяемые активы {#fungible-assets}

## Результат {#outcome}

Создайте собственный токен. Просмотрите действующие определения активов в Taira, затем зарегистрируйте, выпустите, переведите и уничтожьте актив в сгенерированной локальной сети и проверьте балансы. В рецепте используются канонические ID определений активов в Base58 без префикса, псевдонимы с указанием домена, ID аккаунтов I105 без домена и явная оплата комиссии.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Node.js 24 и текущие бинарные файлы `iroha`, `kagami` и `musubi`.
- Доступ к Taira только для чтения.
- Для пошагового примера записи — сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) с файлом `./localnet/client.toml` и Torii по адресу `http://127.0.0.1:8080`.

## Шаги {#steps}

### 1. Изучите определения активов в Taira без подписанта {#_1-inspect-taira-definitions-without-a-signer}

Определения активов имеют непрозрачный идентификатор Base58, отображаемое имя, политику выпуска активов, числовую шкалу, необязательный псевдоним, владельца, необязательный домен или пространство данных, которому принадлежит определение, политику баланса и общую сумму. Конкретный баланс также включает учетную запись держателя и необязательную область пространства данных.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

Вариант на JavaScript запускается командой `node taira-assets.mjs`. Публичные ID активов — это просто значения Base58; удобочитаемое значение вида `cookbook_credit#docs.universal` — это псевдоним, который разрешается в один из таких ID.

### 2. Подготовьте локальный полномочный аккаунт и получателя {#_2-prepare-the-local-authority-and-destination}

Каждое определение актива относится к домену, которым владеет его создатель. Получите домен для аккаунта локального клиента:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Выведите ID аккаунта клиента из его открытого ключа, затем создайте второй аккаунт, который получит актив. Закрытый ключ при этом не выводится на экран.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Если вы уже выполняли другой рецепт в этой сети, пропустите команды `musubi`, `kagami` и `account register` и только задайте переменные.

### 3. Зарегистрируйте определение числового актива {#_3-register-a-numeric-definition}

Псевдоним вида `cookbook_credit#docs.universal` позволяет использовать удобочитаемое имя вместо ID в Base58. Владелец домена может выдать себе разрешение управлять псевдонимами активов в этом домене:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI принимает `payload` только как [канонический JSON](/ru/blockchain/metadata.md#json-input-for-the-cli), без пробелов.

Зарегистрируйте определение. Точность `2` допускает два знака после запятой; если не указывать `--mint-once`, остаётся политика по умолчанию `Infinitely`.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Этот ID — пример для приватной сети. Определению в Taira нужны собственный ID и домен, который арендует там ваш аккаунт. В Rust `AssetDefinitionId::derive_from_components(domain, name)` выводит допустимый ID из вашего домена и имени актива.

### 4. Выпустите, переведите и уничтожьте токены {#_4-mint-transfer-and-burn}

Во всех командах записи полномочный аккаунт явно указан как плательщик комиссии. CLI получает оценку комиссии для точной транзакции до подписания и по умолчанию ждёт результата.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

После уничтожения ожидайте баланс источника `64.50`, баланс получателя `25.50` и общее количество `90.00`.

::: warning Граница разрешений

На Taira используйте `--fee-payer authority` для каждой записи; CLI получает точную котировку комиссии в активе комиссии Taira до подписания. Для регистрации нужно владеть доменом `--domain` определения, а для псевдонима также нужно `CanManageAssetDefinitionAlias`. Для выпуска нужно владеть определением или иметь `CanMintAssetWithDefinition` или `CanMintAssetToAccount`; перевод и уничтожение требуют полномочий над исходным балансом. Аккаунт, пополненный через службу финансирования тестовой сети, не становится автоматически эмитентом.

:::

## Проверка {#verify}

Прочитайте оба конкретных баланса, а затем определение. Критерий успеха — именно эти запросы итогового состояния; одной квитанции об отправке недостаточно. Последняя команда выводит список всех держателей:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Проверки в приложении должны сравнивать числовые значения как десятичные числа с фиксированной точкой, а не как двоичные числа с плавающей точкой, и проверять не только аккаунт, но и ID определения.

## Устранение неполадок {#troubleshooting}

- ID, содержащий `#`, — это псевдоним или литерал конкретного баланса, а не канонический ID определения актива. Передайте само значение Base58 в `--definition` или привязанный псевдоним в `--definition-alias`.
- Ошибки `Scale` означают, что в количестве больше дробных разрядов, чем допускает определение.
- Отклонение `Mintability` означает, что политика `Once`, `Not` или `Limited(n)` исчерпана или запрещает выпуск. Не переписывайте историю; используйте политику, которую возвращает запрос определения.
- По умолчанию перевод на незарегистрированный ID аккаунта создаёт этот аккаунт. Сеть может отключить такое поведение, поэтому на шаге 2 получатель сначала регистрируется.
- `Can't register asset definition` означает, что подписант не владеет доменом, указанным в `--domain`. Ошибка с упоминанием `CanManageAssetDefinitionAlias` означает, что разрешение на псевдоним не выдано.
- Отказ из-за комиссии происходит до выполнения инструкции. Выберите плательщика и проверьте его баланс XOR.
- Если фиксированное локальное определение уже осталось от прошлого запуска, запустите новую сгенерированную локальную сеть или продолжайте с существующим состоянием. Никогда не подставляйте вместо ID в формате Base58 неправильную случайную строку.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты жизненного цикла активов на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Примеры создания активов на Rust на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Активы](/ru/blockchain/assets.md)
- [Инструкции](/ru/blockchain/instructions.md)
- [Токены разрешений](/ru/reference/permissions.md)
- [JavaScript и TypeScript](/ru/guide/tutorials/javascript.md)
