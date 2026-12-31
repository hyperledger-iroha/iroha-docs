---
translation_locale: ru
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Домены {#domains}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

Домены — это именованные пространства имён, зарегистрированные в `World`. Домен уточняется родительским пространством данных, поэтому канонический идентификатор имеет вид:

```text
domain.dataspace
```

Например, `payments.universal` обозначает домен `payments` внутри пространства данных `universal`.

В одном пространстве данных два банка могут владеть отдельными доменами. То же относится к филиалам. Общей программой лояльности можно управлять через один счёт, назначив его владельцем домена программы. Для каждого псевдонима отдельно определите, на какой счёт он указывает. Совпадение локальных имён само по себе не означает, что это один и тот же счёт.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Структура {#structure}

Зарегистрированный `Domain` содержит:

- `id`: идентификатор `DomainId`, дополненный пространством данных
- `logo`: необязательный URI `SoraFS` логотипа домена
- `metadata`: произвольные метаданные «ключ — значение»
- `owned_by`: аккаунт, который владеет доменом, обычно тот, который его зарегистрировал

Начальная полезная нагрузка, из которой создаётся домен, — `NewDomain`. Она содержит `id`, необязательный `logo` и начальные `metadata`. Поле `owned_by` среда выполнения заполняет по полномочному аккаунту. Обычные клиенты не отправляют эту полезную нагрузку напрямую.

## Регистрация {#registration}

Обычно домен создают через декларативный процесс настройки псевдонима. При этом аренда SNS, права владельца, защитные значения котировки и строка домена остаются в одной атомарной транзакции `EnsureAlias`. `Register::Domain` работает только в генезис-блоке, а у команды `ledger domain` нет подкоманды `register`.

Создайте намерение `AliasSetupPlanRequestV1` без секретов с помощью SDK или сервиса подключения, а затем составьте по нему план через CLI на основе текущего состояния и отправьте именно этот план:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Намерение указывает `payments.universal`, числовой ID его пространства данных, канонического владельца I105, срок приобретения аренды и текущие защитные значения политики и платёжной котировки. Конечная точка планировщика — `POST /v1/aliases/setup/plan`; возвращённый ею план привязан к сети, полномочному аккаунту, состоянию и крайнему сроку. Для удаления домена по-прежнему служит [`Unregister`](/ru/blockchain/instructions.md#un-register).

Владелец домена может удалить домен, передать его другому аккаунту и регистрировать в нём определения активов и NFT. Другим аккаунтам нужен [токен разрешения](/ru/reference/permissions.md), например `CanUnregisterDomain`. Метаданные домена могут обновлять инструкциями [`SetKeyValue` и `RemoveKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) владелец или аккаунт с разрешением `CanModifyDomainMetadata`.

## Попробуйте в Taira {#try-it-on-taira}

Выведите список доменов, которые сейчас видны в публичной тестовой сети Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Сопоставьте публичный каталог линий с псевдонимами пространств данных:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Используйте первую команду, когда приложению нужно проверить существование домена. Каталог линий позволяет просмотреть линии, связанные с пространством данных, включая публичную или ограниченную видимость каждой линии и её состояние синхронизации относительно основной линии.

Настройка домена — это операция записи, за которую взимается комиссия. Прежде чем выполнять её в Taira, пополните аккаунт подписанта через кран, как описано в разделе [Получение тестовых XOR в Taira](/ru/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira):

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

При повторных запусках в тестовой сети составляйте намерение для уникального имени домена и используйте действующую политику Taira и защитные значения котировки для актива, в котором оплачиваются комиссии. Не используйте повторно план, составленный для локальной сети или Minamoto.

## Связь с другими сущностями {#relationship-to-other-entities}

Домены группируют объекты реестра и предоставляют пространство имён для данных, относящихся к домену. Определение актива может принадлежать домену, идентификаторы NFT и RWA содержат домен, а запросы могут перечислять домены или находить объекты в пределах домена. Идентификаторы аккаунтов не содержат домена, но аккаунты могут владеть доменами и хранить активы, определения которых находятся в доменах.

См. также:

- [Мир](/ru/blockchain/world.md)
- [Активы](/ru/blockchain/assets.md)
- [Метаданные](/ru/blockchain/metadata.md)
- [Соглашения об именовании](/ru/reference/naming.md)
