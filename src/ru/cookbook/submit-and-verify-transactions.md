---
translation_locale: ru
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 7ee9f4ca3641323302fe3ba14cee800f8ebb9c2b22a81f10a0cfdd4b11daf206
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Отправка и проверка транзакций {#submit-and-verify-transactions}

## Результат {#outcome}

Предварительно проверьте транзакцию в Taira, примите точную оценку комиссии, подпишите и отправьте транзакцию, дождитесь окончательного статуса Applied и проверьте зафиксированную транзакцию по хешу.

<FlowScene name="feeQuote">

1. Клиент отправляет неподписанную транзакцию в Torii и запрашивает оценку комиссии.
2. Torii возвращает точную комиссию.
3. Клиент добавляет оценку комиссии в транзакцию и подписывает её.
4. Клиент один раз отправляет подписанную транзакцию.
5. Валидаторы фиксируют её в блоке.
6. Клиент запрашивает статус, пока не получит `Applied`.

</FlowScene>

## Предварительные требования {#prerequisites}

- Файл `taira.client.toml` для аккаунта со средствами и `TAIRA_ACCOUNT_ID`, полученные в разделе [Подключение к Taira](./connect-to-taira.md).
- Текущий `iroha` CLI и `jq`.
- Одноразовый подписант Taira. Не используйте его ключ и эти команды записи в Minamoto.

## Шаги {#steps}

### 1. Предварительно проверьте конечную точку, полномочный аккаунт и баланс для комиссии {#_1-preflight-the-endpoint-authority-and-fee-balance}

Сначала прочитайте снимок очереди, затем убедитесь, что виден баланс полномочного аккаунта, с которого платится комиссия.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Остановитесь, если нет аккаунта или баланса для комиссии. Даже действительная инструкция не пройдёт проверку комиссии при допуске, если её полномочный аккаунт не может заплатить.

### 2. Запросите оценку комиссии, подпишите и отправьте один раз {#_2-quote-sign-and-submit-once}

CLI отправляет точную неподписанную полезную нагрузку для оценки комиссии, включает принятое намерение оплаты в транзакцию, подписывает её и отправляет. В режиме JSON возвращаются вместе хеш транзакции, подписанная транзакция и принятая оценка.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Не используйте `--no-wait` в этом рецепте. Команда ждёт подтверждения, прежде чем записать квитанцию об успехе.

### 3. Дождитесь конечного состояния конвейера {#_3-wait-for-terminal-pipeline-state}

Используйте типизированную вспомогательную команду статуса, а не делайте вывод об успехе по принятию HTTP-запроса или допуску в очередь. С `--wait` команда опрашивает всю сеть и завершается успешно, только когда транзакция получает статус Applied.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` и `Expired` — это конечные ошибки, а не успешные состояния, после которых можно повторить попытку. Запишите их причину, прежде чем изменять или пересобирать транзакцию.

### 4. Прочитайте сохранённую транзакцию {#_4-read-the-stored-transaction}

Статус конвейера показывает, завершилась ли обработка. Запрос транзакции подтверждает, что допущенная транзакция сохранена под тем же хешем.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

Обозреватель — это второе представление той же транзакции, только для чтения. Он записывает хеш в верхнем регистре с контрольной суммой: `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Чтобы отправить собственные инструкции, передайте их массив JSON по каналу в `tx stdin`. Любая команда записи CLI выводит свои инструкции вместо их отправки, если добавить `--emit-instructions`, а `--stdin-instructions` ставит переданные по каналу инструкции перед собственными инструкциями команды. Этот пример отправляет две инструкции в одной атомарной транзакции:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Для инструкции, меняющей состояние, завершите проверку запросом изменённого объекта. Такие чтения итогового состояния есть в рецептах [Метаданные](./metadata.md), [Взаимозаменяемые активы](./fungible-assets.md) и [NFT](./nfts.md).

## Проверка {#verify}

Убедитесь, что во всех трёх записях указан один и тот же хеш и что обозреватель больше не показывает состояние ожидания:

```bash
test "$(jq -r '.hash' taira-submission.json)" = "$TAIRA_TX_HASH"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | contains($hash)) and .status == "Committed"'
```

Сохраните квитанцию об отправке и конечный статус как подтверждение теста. Они содержат публичные данные транзакции, а не ключ подписи.

## Устранение неполадок {#troubleshooting}

- Ответ HTTP `202` или статус нахождения в очереди доказывает только допуск. Продолжайте опрашивать типизированный статус, пока он не станет Applied, Rejected или Expired или пока не истечёт заданный тайм-аут.
- Если тайм-аут отправки наступил после получения хеша, запросите этот хеш, прежде чем собирать другую транзакцию. Повторная отправка вслепую создаёт новую полезную нагрузку с новой оценкой и подписью.
- Если платёж нельзя отправлять дважды, подпишите его командой `tx prepare --journal <DIR> < instructions.json`, затем отправьте командой `tx submit --journal <DIR>`. После прерывания `tx resume` отслеживает ту же подписанную транзакцию и никогда не отправляет новую.
- Запрос оценки комиссии может быть отклонён до подписания. Проверьте `--fee-payer authority`, баланс XOR полномочного аккаунта и ID сети.
- Статус `Rejected` обычно указывает на проблему с проверкой инструкций, разрешениями или комиссиями либо на устаревшее состояние. Это зафиксированное свидетельство неудачного исполнения, и его не следует считать поводом для повторной попытки из-за сбоя передачи.
- Ответ `404` от обозревателя сразу после статуса Applied может означать, что узел, к которому вы обратились, отстаёт на один блок. Повторите чтение; не отправляйте транзакцию ещё раз.
- Если привилегированная инструкция работает в сгенерированной локальной сети, но Taira её отклоняет, получите точное разрешение Taira или утверждённое управлением пространство имён. Локальный результат не даёт полномочий в публичной сети.

## Исходный код и связанные документы {#source-and-related-docs}

- [Реализация отправки транзакций и оценки комиссии на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Реализация и тесты подтверждения транзакций на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/src/client.rs)
- [Транзакции](/ru/blockchain/transactions.md)
- [Руководство по CLI](/ru/get-started/operate-iroha-via-cli.md)
- [Конечные точки Torii](/ru/reference/torii-endpoints.md)
