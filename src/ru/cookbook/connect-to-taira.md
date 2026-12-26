---
translation_locale: ru
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Подключение к Taira {#connect-to-taira}

## Результат {#outcome}

Убедитесь, что Taira доступна, выведите канонический ID аккаунта I105 из локальной конфигурации клиента, пополните аккаунт подписанта тестовыми XOR и отправьте одну тестовую транзакцию с оценкой комиссии. Этот рецепт никогда не отправляет запись в Minamoto.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Python 3.11 или новее и бинарные файлы `iroha` и `kagami` из раздела [Установка Iroha 3](/ru/get-started/install-iroha.md).
- Файл `taira.client.toml`, созданный с цепочкой, ID сети, конечной точкой и профилем аккаунта Taira и отдельным тестовым ключом. Следуйте разделу [Создание конфигурации клиента Taira](/ru/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) и не добавляйте этот файл и его ключ в систему контроля версий.

## Шаги {#steps}

### 1. Разделите проверки работоспособности и готовности {#_1-separate-liveness-from-readiness}

`/livez` и `/readyz` — это проверки, отвечающие обычным текстом, а `/status` возвращает JSON. Работающий узел может обоснованно вернуть `503` из `/readyz`, если он ещё не может участвовать в консенсусе.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

Используйте `/livez`, только чтобы определить, отвечает ли процесс. Для допуска трафика используйте `/readyz`. Он отвечает `Ready` или `503` с одним предложением, в котором указана причина.

### 2. Запустите публичную диагностику {#_2-run-the-public-diagnostics}

Эта проверка только читает данные и не загружает конфигурацию подписанта:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Не переходите к записи, если команда doctor сообщает о серьёзном сбое DNS, TLS, цепочки или конечной точки. Переполнение публичной очереди временное; подождите и повторите попытку с ограниченным числом повторов.

### 3. Получите ID аккаунта Taira, не выводя секрет {#_3-derive-the-taira-account-id-without-printing-a-secret}

Прочитайте из конфигурации только открытый ключ, затем закодируйте его по профилю Taira I105. ID аккаунта не содержит домена.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Результат — канонический адрес I105 без домена. Имена вроде `wallet@payments.universal` — это псевдонимы, и их нужно разрешить, прежде чем использовать в полях, где требуется строгий ID аккаунта.

### 4. Получите тестовые XOR {#_4-claim-testnet-xor}

Taira взимает комиссии в XOR (`xor#universal`). Прочитайте политику крана, подготовьте подписанную заявку и отправьте её. Кран создаёт ваш аккаунт, если его ещё нет, и платит комиссии за эту заявку.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` решает задачу крана на доказательство работы и сохраняет подписанную заявку в новом каталоге. `submit` отправляет её и ждёт результата. Затем прочитайте баланс:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create`, а затем `musubi wallet fund` выполняют ту же работу двумя командами, с ключом, которым управляет Musubi.

## Проверка {#verify}

Отправьте инструкцию записи в журнал, сохраните квитанцию JSON и дождитесь окончательности Applied. Явный выбор `--fee-payer authority` входит в то, что вы подписываете, и CLI получает точную оценку комиссии до подписания. Если не указывать `--no-wait`, отправка ждёт подтверждения; явное чтение статуса доказывает конечное состояние конвейера.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

Последняя команда завершается успешно, только когда транзакция достигает конечного состояния `Applied`. Сохраните хеш в материалах тестирования; никогда не храните вместе с ним закрытый ключ или полную конфигурацию клиента.

## Устранение неполадок {#troubleshooting}

- `/readyz` может возвращать `503`, пока `/livez` и `/status` работают. Дождитесь готовности узла; повторная генерация ключей на неё не повлияет.
- Ответ `404` от крана означает, что в этом развёртывании крана нет. Ответ `502` или тайм-аут — это сбой публичного сервиса; повторите попытку позже. Если выполнение `submit` было прервано, запустите `taira account faucet resume --journal ./taira-faucet-journal`, прежде чем готовить другую заявку.
- Ошибка ID сети означает, что сеть Taira была сброшена или конфигурация предназначена для другой сети. Сравните `network_id` со значением, которое публикует оператор.
- Ошибка префикса I105 означает, что открытый ключ закодирован с неверным профилем. Снова выполните `iroha tools address convert --profile taira`.
- Отказ в оценке комиссии обычно означает, что у полномочного аккаунта нет XOR или плательщик комиссии не был указан явно.
- Даже если этот тест прошёл успешно, регистрация, выпуск или управление пространством имён всё ещё могут быть отклонены. Для этих операций нужны отдельные разрешения среды выполнения; если доступ в Taira не выдан, отработайте их в сгенерированной локальной сети.

## Исходный код и связанные документы {#source-and-related-docs}

- [Исходный код диагностики и крана в CLI Taira на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [Исходный код явного выбора комиссии и отправки в CLI на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Руководство по аккаунту и крану Taira](/ru/get-started/sora-nexus-dataspaces.md)
- [Конфигурация клиента](/ru/guide/configure/client-configuration.md)
- [Транзакции](/ru/blockchain/transactions.md)
