---
translation_locale: ru
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Разрешения и роли {#permissions-and-roles}

## Результат {#outcome}

Разрешите второму аккаунту обновлять метаданные вашего аккаунта — и ничего больше. Вы напрямую выдадите одно разрешение с ограниченной областью действия, проверите делегированную запись и отзовёте его. Затем вы включите то же разрешение в роль, которую можно использовать повторно.

## Предварительные требования {#prerequisites}

- Сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) с файлом `./localnet/client.toml` и бинарные файлы `iroha` и `kagami`.
- `jq`.
- Для шагов с ролью — подписант с разрешением `CanManageRoles`. Это разрешение выдаёт генезис; в сгенерированной локальной сети оно не выдано. См. [Конфигурация генезиса](/ru/guide/configure/genesis.md).

Аккаунт, к которому вы открываете доступ, — это клиентский аккаунт сети. Создайте аккаунт-делегат и отправьте ему немного XOR на комиссии. Перевод также регистрирует аккаунт:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## Шаги {#steps}

### 1. Выдайте разрешение, ограниченное одним аккаунтом {#_1-grant-a-permission-scoped-to-one-account}

Токены разрешений — это типизированные объекты JSON. Указывайте аккаунт внутри `payload` как ID I105; псевдоним в этом строгом поле недействителен.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Аккаунт сам управляет своими метаданными, поэтому может выдать это разрешение другому аккаунту без участия администратора.

### 2. Воспользуйтесь делегированным разрешением {#_2-exercise-the-delegated-permission}

Для записи используйте подписанта делегата и его баланс для комиссии. Значения JSON читаются из стандартного ввода.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Включите разрешение в роль {#_3-put-the-permission-in-a-role}

Роль — это именованный набор разрешений. Используйте её, если одинаковый доступ нужен нескольким аккаунтам. Подписанту требуется `CanManageRoles`. `ledger role register` создаёт пустую роль и назначает её подписанту; следующие команды добавляют разрешение и назначают роль делегату:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Та же модель доступна клиентам Rust. Здесь `client` — это `iroha::blocking::Client`, который подписывает как `registrar_account`; этот аккаунт становится первым владельцем роли, так же как и при работе через CLI. Все три переменные с аккаунтами — уже разобранные значения `AccountId`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. Отзовите доступ {#_4-revoke-the-access}

У разрешений и ролей нет срока действия. Отзывайте их, когда доступ больше не нужен:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Пропустите вторую команду, если вы не создавали роль.

## Проверка {#verify}

После шага 2 прочитайте разрешение и точное значение, записанное делегатом:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

В списке разрешений должно быть `CanModifyAccountMetadata`, ограниченное аккаунтом `TARGET_ACCOUNT`, а чтение метаданных должно вернуть `"delegated"`.

После шага 3 прочитайте обе стороны назначения:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

После шага 4 повторите запись из шага 2. Сеть должна её отклонить.

## Устранение неполадок {#troubleshooting}

- `Can't register role` означает, что у подписанта нет `CanManageRoles`. Не заменяйте разрешение с ограниченной областью действия более широким; попросите оператора сети выдать нужное разрешение.
- Если при выдаче разрешения возникает ошибка с его именем, подписант не управляет объектом, указанным в полезной нагрузке разрешения. Передать его дальше может только целевой аккаунт или аккаунт, у которого это разрешение уже есть.
- Ошибка разбора полезной нагрузки обычно означает, что `account` помещён рядом с `payload`, вместо ID I105 передан псевдоним или значение JSON дважды заключено в кавычки.
- Отказ из-за комиссии относится к подписанту, который отправляет этот шаг. Отдельно пополните управляющий аккаунт и аккаунт-делегат.
- Чтобы прочитать роли или разрешения другого аккаунта, нужно разрешение `CanReadAccountData` для этого аккаунта или `CanReadAllLedgerData`.
- Для очистки выполните `account role revoke`, затем `ledger role permission revoke` и наконец `ledger role unregister`; каждая команда — отдельная запись и должна включать `--fee-payer authority`.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты ролей на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Интеграционные тесты разрешений на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Встроенная модель данных разрешений на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Разрешения и роли](/ru/blockchain/permissions.md)
- [Справочник по токенам разрешений](/ru/reference/permissions.md)
- [Метаданные](./metadata.md)
