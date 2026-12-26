---
translation_locale: ru
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Домены {#domains}

Домены — это именованные пространства имён, зарегистрированные в `World`. Домен уточняется родительским пространством данных, поэтому канонический идентификатор имеет вид:

```text
domain.dataspace
```

Например, `payments.universal` обозначает домен `payments` в пространстве данных `universal`.

## Структура {#structure}

Зарегистрированный `Domain` содержит:

- `id`: `DomainId` с указанием пространства данных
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

Сопоставьте публичный каталог полос с псевдонимами пространств данных:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Используйте первую команду, когда приложению нужно проверить, существует ли домен. Используйте каталог полос, когда нужно узнать, является ли пространство данных публичным или ограниченным и не отстаёт ли оно от основной полосы.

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
