---
translation_locale: ru
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Устранение неполадок при интеграции {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

[Транзакция зависла](./overview.md#transaction-stuck) · [Баланс не изменился](./overview.md#balance-unchanged) · [Не удалось получить средства из крана Taira](./overview.md#faucet-failed)

## Клиент не может подключиться {#client-cannot-connect}

Проверьте, что конфигурация клиента указывает на адрес Torii нужного узла:

```toml
torii_url = "http://127.0.0.1:8080/"
```

Для проверок через CLI явно передайте тот же файл:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Если узел работает в Docker или Kubernetes, используйте адрес хоста или сервиса, доступный из процесса клиента. `127.0.0.1` внутри контейнера — это не хост-компьютер.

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

Публичные тесты в Taira начинайте с проверки конечной точки без подписи:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Если эти команды завершаются ошибками `502`, TLS, DNS или тайм-аута, восстановите сетевую доступность или дождитесь, пока заработает конечная точка публичной тестовой сети, и только потом отлаживайте ключи аккаунтов или полезные нагрузки транзакций.

**Проверка**

Выполните проверки на хосте приложения. Исправьте URL, дождитесь `Ready` и повторите запрос через SDK.

## Транзакции отклоняются {#transactions-are-rejected}

Большинство сбоев транзакций вызвано несоответствием идентификаторов или прав:

- клиент использует `chain` или `network_id` другой сети, например после того, как вы создали новую локальную сеть
- аккаунт не зарегистрирован ни в генезисе, ни предыдущей транзакцией
- у аккаунта нет токена разрешения или роли, которых требует исполнитель
- аккаунт не может оплатить комиссию за транзакцию
- в идентификаторе домена не указано пространство данных, как в форме `domain.dataspace`

[Транзакции отклоняются](./overview.md#transaction-rejected)

## Запросы возвращают пустой результат {#queries-return-empty-results}

Пустой результат не всегда означает, что запрос завершился ошибкой. Проверьте следующее:

- транзакция, которая должна создать объект, зафиксирована
- запрошенный ID домена, определения актива или аккаунта является каноническим
- постраничная выдача или фильтры не исключают ожидаемую строку
- клиент подключён к нужной сети, а не к другой локальной сети

Проверку доменов начните с самого широкого запроса:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[Баланс не изменился](./overview.md#balance-unchanged)

## Потоки событий или блоков прерываются раньше времени {#event-or-block-streams-stop-early}

Примеры потоков блоков и событий используют конечные точки потоковой передачи Torii. Убедитесь, что узел всё ещё работает, а затем выполните проверку с тайм-аутом:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` завершает всю подписку по истечении этого времени, даже если события ещё поступают. Для `ledger blocks` нужен аккаунт с разрешением `CanReadAllLedgerData`. У созданного клиента локальной сети оно есть.

[Потоки событий или блоков прерываются раньше времени](./overview.md#event-stream)

При интеграции по HTTP сравните пути своих конечных точек с текущим [справочником по конечным точкам Torii](/ru/reference/torii-endpoints.md).
