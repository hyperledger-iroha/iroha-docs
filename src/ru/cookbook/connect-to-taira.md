---
translation_locale: ru
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+claude-opus-5-5
---

# Подключение к Taira {#connect-to-taira}

## Результат {#outcome}

Убедитесь, что Taira доступна, выведите канонический ID аккаунта I105 из локальной конфигурации клиента, пополните аккаунт подписанта тестовыми XOR и отправьте одну тестовую транзакцию с оценкой комиссии. Этот рецепт никогда не отправляет запись в Minamoto.

## Предварительные требования {#prerequisites}

- `curl`, `jq` и бинарные файлы `iroha` и `kagami` из раздела [Установка Iroha 3](/ru/get-started/install-iroha.md).
- Файл `taira.client.toml`, созданный с цепочкой, ID сети, конечной точкой и профилем аккаунта Taira и отдельным тестовым ключом. Следуйте разделу [Создание конфигурации клиента Taira](/ru/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) и не добавляйте этот файл и его ключ в систему контроля версий.

## Шаги {#steps}

### 1. Разделите проверки работоспособности и готовности {#_1-separate-liveness-from-readiness}

`/livez` и `/readyz` — это проверки, отвечающие обычным текстом, а `/status` возвращает JSON. Работающий узел может обоснованно вернуть `503` из `/readyz`, если он ещё не может участвовать в консенсусе.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

Используйте `/livez` только для того, чтобы определить, отвечает ли процесс. Используйте `/readyz` для допуска трафика. Его `503` — это оболочка ошибки `service_unavailable` без сведений о блокировщике, поэтому выполните приведённую ниже диагностику, прежде чем считать это сбоем.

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

Политика службы финансирования тестовой сети указывает текущее определение актива комиссии. Сохраняйте его ID Base58 вместо того, чтобы копировать ID из другой сети или старого запуска. Политика — это неподписанные данные для обнаружения, поэтому автоматизация должна фиксировать ожидаемых эмитента, определение актива и сумму, а не доверять каждому ответу.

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

- `/livez`, `/health` и `/readyz` возвращают `406`, когда запрашивается только JSON, потому что они отвечают в `text/plain`. Отправляйте заголовки `Accept`, показанные выше.
- `/readyz` может возвращать `503`, пока `/livez` и `/status` работают. Дождитесь готовности узла; повторная генерация ключей на неё не повлияет.
- Ответ `502` или тайм-аут службы финансирования тестовой сети во время `submit` оставляет результат заявки неизвестным: выполните `taira account faucet resume` с той же конфигурацией и журналом вместо подготовки новой заявки. Устаревший якорь доказательства работы приводит к сбою `prepare`; подготовьте заявку заново в новом каталоге журнала.
- Ошибка ID сети означает, что сеть Taira была сброшена или конфигурация предназначена для другой сети. Сравните `network_id` со значением, которое публикует оператор.
- Ошибка префикса I105 означает, что открытый ключ закодирован с неверным профилем. Снова выполните `iroha tools address convert --profile taira`.
- Отклонение котировки комиссии обычно означает, что полномочный субъект не пополнен или настроенный `network_id` не принадлежит Taira. Отсутствие `--fee-payer` или ключ комиссии, например `gas_asset_id`, в `--metadata` приводит к локальной ошибке ещё до котировки.
- Даже если этот тест прошёл успешно, регистрация, выпуск или управление пространством имён всё ещё могут быть отклонены. Для этих операций нужны отдельные разрешения среды выполнения; если доступ в Taira не выдан, отработайте их в сгенерированной локальной сети.

## Исходный код и связанные документы {#source-and-related-docs}

- [Диагностика CLI Taira и исходный код канареечной проверки](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) и [команды крана](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs) на закрепленной версии исходного кода
- [Исходный код явного выбора комиссии и отправки в CLI на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Руководство по аккаунту и крану Taira](/ru/get-started/sora-nexus-dataspaces.md)
- [Конфигурация клиента](/ru/guide/configure/client-configuration.md)
- [Транзакции](/ru/blockchain/transactions.md)
