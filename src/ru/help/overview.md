---
translation_locale: ru
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Устранение неполадок {#troubleshooting}

Используйте URL и конфигурацию клиента для одной и той же сети. Замените значения в `<…>`.

[Пришел ли мой платеж?](/ru/get-started/using-iroha.md#did-my-payment-arrive) · [Запуск Iroha 3](/ru/get-started/launch-iroha.md) · [Руководства по эксплуатации](/ru/guide/best-practices/operations.md#runbooks) · [Получение поддержки](./index.md#community)

<DiagnosticGuide />

## Транзакция зависла {#transaction-stuck}

Если тайм-аут отправки наступил после получения хеша, запросите этот хеш, прежде чем собирать другую транзакцию. Повторная отправка вслепую создаёт новую полезную нагрузку с новой оценкой и подписью.

::: details Быстрые проверки · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Последняя команда завершается успешно, только когда транзакция достигает конечного состояния `Applied`. Сохраните хеш в материалах тестирования; никогда не храните вместе с ним закрытый ключ или полную конфигурацию клиента.

:::

Ответ HTTP `202` или статус нахождения в очереди доказывает только допуск. Продолжайте опрашивать типизированный статус, пока он не станет Applied, Rejected или Expired или пока не истечёт заданный тайм-аут.

[Отправка и проверка транзакций](/ru/cookbook/submit-and-verify-transactions.md#verify)

## Транзакции отклоняются {#transaction-rejected}

Статус `Rejected` означает, что выполнить транзакцию не удалось. Изучите причину отказа, прежде чем менять инструкцию, разрешения, способ оплаты комиссии или состояние, от которого зависит инструкция.

::: details Быстрые проверки · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Запрос оценки комиссии может быть отклонён до подписания. Проверьте `--fee-payer authority`, баланс XOR полномочного аккаунта и ID сети.

:::

**Проверка**

Устраните указанную причину. Если новая попытка разрешена, проверьте статус `Applied` по новому хешу.

[Транзакции отклоняются](./integration-issues.md#transactions-are-rejected)

## Баланс не изменился {#balance-unchanged}

Проверьте сеть, получателя и актив. После `Applied` сравните баланс с ожидаемой суммой. В примере проверяется баланс XOR.

::: details Быстрые проверки · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Ответ `404` от обозревателя сразу после статуса Applied может означать, что узел, к которому вы обратились, отстаёт на один блок. Повторите чтение; не отправляйте транзакцию ещё раз.

[Запросы возвращают пустой результат](./integration-issues.md#queries-return-empty-results)

## SDK не подключается {#sdk-connection}

Выполните проверки на хосте приложения. Исправьте URL, дождитесь `Ready` и повторите запрос через SDK.

::: details Быстрые проверки · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Используйте `/livez`, только чтобы определить, отвечает ли процесс. Для допуска трафика используйте `/readyz`. Он отвечает `Ready` или `503` с ошибкой `service_unavailable`, в которой причина не указана. Если вы получили `503`, прочитайте `/status` и журнал узла.

:::

Если узел работает в Docker или Kubernetes, используйте адрес хоста или сервиса, доступный из процесса клиента. `127.0.0.1` внутри контейнера — это не хост-компьютер.

[Клиент не может подключиться](./integration-issues.md#client-cannot-connect)

## Не удалось получить средства из крана Taira {#faucet-failed}

Ответ `503` от крана с кодом `account_faucet_disabled` означает, что в этом развёртывании крана нет. При ответе `502` или тайм-ауте дождитесь восстановления сервиса. Если выполнение `submit` было прервано, продолжите существующую заявку командой `taira account faucet resume --journal ./taira-faucet-journal`, прежде чем готовить другую.

::: details Быстрые проверки · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

В правилах указаны эмитент, актив и сумма. После выполнения `prepare` и `submit` проверьте, что запрошенная сумма зачислена на баланс.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Получите тестовые XOR](/ru/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Потоки событий или блоков прерываются раньше времени {#event-stream}

Событие `stream_error` означает, что сервер обнаружил отставание или другое состояние, завершающее поток. Torii отправляет это событие один раз и закрывает поток.

::: details Быстрые проверки · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Запросите поток событий, указав JSON как резервный вариант для ответов с ошибкой. Отключите буферизацию curl. Команда завершается через 15 секунд; если в спокойный период приходят только комментарии для поддержания соединения, это нормально.

:::

Не отправляйте `Last-Event-ID`. Конечная точка SSE Torii — это активный поток с рассылкой, а не журнал воспроизведения, поэтому она отклоняет запросы на воспроизведение.

Откройте новый поток и запросите текущее состояние реестра, чтобы восполнить пробел. Сопоставьте следующее событие с результатом прямого чтения того же объекта.

[Потоковое получение событий](/ru/cookbook/stream-events.md#verify)

## Узел не создаёт блоки {#no-blocks}

`blocks` — высота реестра, `peers` — число подключённых узлов, а `queue_size` — число ожидающих транзакций. Валидаторы не создают пустые блоки, поэтому неизменная высота в простаивающей сети — это нормально.

::: details Быстрые проверки · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Если очередь не пуста, а высота нигде не растёт, проверьте кворум и восстановите связь. Если фиксация блоков не возобновилась, обратитесь к дежурной команде.

[Остановленный консенсус](/ru/guide/best-practices/operations.md#stalled-consensus) · [Заполнение очереди](/ru/guide/best-practices/operations.md#queue-saturation) · [Новая сеть не создаёт блоки](./deployment-issues.md#new-network-creates-no-blocks)

## Проверьте ключи {#check-the-keys}

`iroha3d --config <file> --check-config` сообщает, если закрытый ключ не соответствует `public_key`.

::: details Быстрые проверки · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Проверить итоговую конфигурацию и доступные материалы генезиса, а затем завершить работу, не занимая сетевые сокеты. Демон выводит `Ready`, если конфигурация и генезис действительны, или `Pending`, если конфигурация действительна, но генезис-блок локально недоступен. Как и при настоящем запуске, отсутствующая идентичность транспорта SoraNet или потоковой передачи сначала создаётся.

:::

- [`public_key`](/ru/reference/peer-config/params.md#param-public-key) и ключ в файле `secrets/validator.key` этого узла
- [`trusted_peers`](/ru/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ru/reference/peer-config/params.md#param-trusted-peers-pop), где должно быть доказательство владения ключом для каждого валидатора

[Устранение неполадок с конфигурацией](./configuration-issues.md)
