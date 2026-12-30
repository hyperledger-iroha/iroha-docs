---
translation_locale: ru
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Аккаунты и псевдонимы {#accounts-and-aliases}

## Результат {#outcome}

Научитесь безопасно работать с каноническими ID аккаунтов I105, которые не содержат домена, и с отдельно привязанными удобочитаемыми псевдонимами, например `treasury@payments.universal`. Вы посмотрите аккаунты Taira, выведете собственный канонический ID и разрешите псевдонимы. В локальной сети вы также зарегистрируете второй аккаунт и дадите своему аккаунту псевдоним.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Python 3.11 или новее и текущий `iroha` CLI.
- Файл `taira.client.toml` из раздела [Подключение к Taira](./connect-to-taira.md), если вы просматриваете собственный аккаунт.
- Аккаунт, созданный через кран Taira или утверждённый управлением процесс подключения сети: без него чтение, относящееся к конкретному аккаунту, не будет успешным.
- Для шагов с записью — локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) и бинарные файлы `kagami` и `musubi`.

## Шаги {#steps}

### 1. Изучите канонические аккаунты в Taira {#_1-inspect-canonical-accounts-on-taira}

Публичный список аккаунтов всегда возвращает канонические ID I105. Псевдонимы необязательны. Запросите их с помощью `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

ID из `.id` подходит для полей, где требуется строгий ID аккаунта. Не добавляйте к нему домен. Псевдоним — это ключ поиска для пользователей, а не ещё один канонический идентификатор.

### 2. Получите и нормализуйте свой ID I105 для Taira {#_2-derive-and-normalize-your-taira-i105-id}

Прочитайте из локальной конфигурации только открытый ключ. Один и тот же открытый ключ кодируется по-разному для разных профилей публичных сетей, поэтому явно выберите `taira`.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Нормализованное значение должно совпадать с `TAIRA_ACCOUNT_ID`. ID — это коммитмент открытого ключа: он идентифицирует аккаунт, но не раскрывает ключ.

### 3. Прочитайте аккаунт и его активы {#_3-read-the-account-and-its-assets}

Когда аккаунт создан, запросите его напрямую и получите ограниченную страницу активов. Прежде чем использовать значение I105 в пути, примените к нему URL-кодирование.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

На последней странице `next_cursor` равен `null`. В остальных случаях передайте его обратно как `cursor`.

### 4. Найдите псевдонимы, привязанные к аккаунту {#_4-look-up-aliases-bound-to-the-account}

Обратный резолвер принимает один точный канонический идентификатор аккаунта. Строки публичного пространства данных можно читать без заголовков подписи запроса; ограниченные пространства данных требуют авторизованного подписанного запроса.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

Значение `total: 0` допустимо: псевдоним аккаунту не обязателен. Если привязка есть, разрешите её точный полный псевдоним и сравните полученный ID аккаунта:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Зарегистрируйте аккаунт в локальной сети {#_5-register-an-account-on-a-local-network}

Kagami может создавать конфигурации клиента с новыми ключами. Эта команда создаёт конфигурацию для `alice` в `./localnet/clients/alice.toml`. Выходной каталог должен быть новым или пустым, поэтому, создавая конфигурации позже, указывайте другой `--out-dir`:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` — это префикс адреса сгенерированной локальной сети. Если зарегистрировать ID, закрытый ключ которого утрачен, получится аккаунт, которым нельзя пользоваться, поэтому храните `alice.toml` вместе с остальными локальными ключами.

### 6. Привяжите псевдоним в локальной сети {#_6-bind-an-alias-on-a-local-network}

Псевдоним — это арендуемое имя, как и домен. Сначала получите домен, в котором он будет находиться:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Затем опишите псевдоним `treasury@docs.universal` для аккаунта клиента. Защитные значения котировки ограничивают арендную плату и указывают ценовую политику, которую вы принимаете:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` — это ID ценовой политики для псевдонимов аккаунтов. Создайте план изменения, проверьте котировку арендной платы и примените план в течение минуты:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

Полученный `account_id` — это значение `OWNER`.

::: warning Граница разрешений

Кран Taira может создать аккаунт заявителя, но это не даёт общих прав на регистрацию аккаунтов или управление псевдонимами. Для регистрации другого аккаунта может потребоваться `CanRegisterAccount`. Для псевдонима также нужны действующая аренда и права на его домен или пространство данных.

:::

## Проверка {#verify}

Убедитесь, что открытый ключ из конфигурации, кодировка I105 и привязка псевдонима ведут к одному каноническому ID аккаунта:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Храните канонические ID аккаунтов. Используйте канонические ID для подписей, разрешений и инструкций транзакций. Разрешайте псевдоним на границе приложения. Сохраняйте канонический ID аккаунта, который использовался в операции.

## Устранение неполадок {#troubleshooting}

- Ошибка разбора или префикса обычно означает, что адрес закодирован для другого профиля сети. Нормализуйте его с помощью `--profile taira` и отклоняйте несоответствия.
- Ответ `404` для аккаунта означает, что аккаунт ещё не существует. Завершите получение средств из крана, прежде чем отправлять запись.
- Значение `total: 0` при обратном поиске означает, что нет ни одного видимого привязанного псевдонима; это не ошибка поиска аккаунта.
- `401` или `403` через маршрут-псевдоним указывают на ограниченное пространство данных или недостаточные права на точное разрешение. Не используйте широкий поиск по префиксу в качестве резервного варианта.
- Удобочитаемое значение `name@domain.dataspace` принимается не везде, где требуется канонический ID I105. Сначала разрешите его.
- Если локальная регистрация аккаунта проходит, а Taira её отклоняет, дело в авторизации. Получите `CanRegisterAccount`; не меняйте ID аккаунта, чтобы обойти проверку.

## Исходный код и связанные документы {#source-and-related-docs}

- [Реализация канонических адресов аккаунтов на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Дымовые тесты конечных точек аккаунтов Torii](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) и [тесты маршрутов псевдонимов](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) на закрепленной версии исходного кода
- [Аккаунты](/ru/blockchain/accounts.md)
- [Псевдонимы в модели данных](/ru/blockchain/data-model.md#aliases)
- [Соглашения об именовании](/ru/reference/naming.md)
- [Токены разрешений](/ru/reference/permissions.md)
