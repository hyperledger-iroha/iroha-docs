---
translation_locale: ru
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

NFT в Iroha — это уникальный объект реестра с одним владельцем. Используйте NFT, когда записи нужны собственная идентичность, метаданные, события жизненного цикла и передача владения, но не нужен числовой баланс.

В отличие от числового [актива](/ru/blockchain/assets.md), у NFT нет точности, возможности выпуска и количеств на аккаунтах. NFT существует как один зарегистрированный объект, и владение учитывается прямо в этом объекте.

## Структура {#structure}

Зарегистрированный `Nft` содержит:

- `id`: идентификатор `NftId`
- `content`: метаданные, которые описывают NFT
- `owned_by`: аккаунт, которому принадлежит NFT

Поле `content` — это словарь `Metadata`. Пусть он будет компактным: храните в нём описательные поля, постоянные ссылки, хеши, URI или пути SoraFS. Большие документы, медиафайлы и часто меняющееся состояние приложения храните вне реестра, а в NFT оставляйте только проверяемую ссылку.

## Попробуйте в Taira {#try-it-on-taira}

Проверьте, есть ли сейчас записи NFT в публичной тестовой сети Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Найдите в действующем документе OpenAPI маршруты NFT, которые предоставляет узел:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Пустой массив `items` — допустимый ответ в публичной тестовой сети. Он означает, что на текущей странице нет NFT, а не то, что инструкции NFT недоступны.

## NFT Идентификаторы {#nft-ids}

Текстовая форма `NftId`:

```text
name$domain
name$domain.dataspace
```

Например, `badge$docs.universal` обозначает NFT `badge` в домене `docs.universal`. Если пространство данных не указано, парсер использует пространство данных `universal`, поэтому `badge$docs` разрешается в `badge$docs.universal`.

Используйте для ID NFT постоянные имена. ID — это идентичность объекта, которую используют инструкции, запросы, разрешения, фильтры событий и ссылки в приложениях.

## Жизненный цикл {#lifecycle}

Для операций жизненного цикла NFT используются специальные инструкции Iroha:

- [`Register`](/ru/blockchain/instructions.md#un-register) создаёт NFT с начальным содержимым `content`. Владельцем становится подписывающий аккаунт.
- [`Unregister`](/ru/blockchain/instructions.md#un-register) удаляет NFT.
- [`Transfer`](/ru/blockchain/instructions.md#transfer) изменяет `owned_by`.
- [`SetKeyValue` и `RemoveKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) обновляют метаданные NFT.

## Попробуйте локально {#try-it-locally}

В этих примерах предполагается, что вы запустили локальную сеть и у вас есть сгенерированная конфигурация клиента из [руководства по CLI](/ru/get-started/operate-iroha-via-cli.md). В командах, которые отправляют транзакцию, плательщик комиссии указан с помощью `--fee-payer authority`:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Сгенерированная локальная сеть не регистрирует домен приложения для своего клиента. Задайте в `NFT_DOMAIN` домен, принадлежащий учётной записи подписанта, либо домен, для которого у неё есть разрешение `CanRegisterNft`. Для создания домена используйте декларативную процедуру `app alias setup plan` и `app alias setup apply`, описанную в разделе [Домены](/ru/blockchain/domains.md#registration).

Зарегистрируйте NFT. При регистрации начальное содержимое JSON читается из стандартного ввода:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

Просмотрите сам NFT, а затем выведите список всех NFT:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Добавьте ключ метаданных и снова прочитайте NFT:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Удалите ключ метаданных:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

При необходимости передайте NFT. Команда `ledger nft get` позволяет прочитать текущего владельца из `owned_by`, а `account list --all` — найти идентификатор учётной записи получателя.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Закончив работу с примером, удалите созданный в нём NFT. Владелец домена этого NFT может удалить его даже после передачи другому аккаунту:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Запросы и события {#queries-and-events}

Используйте [`FindNfts`](/ru/reference/queries.md#assets-nfts-and-rwas), чтобы получить список NFT, [`FindNftById`](/ru/reference/queries.md#assets-nfts-and-rwas), чтобы прочитать один из них, и [`FindNftsByAccountId`](/ru/reference/queries.md#assets-nfts-and-rwas), чтобы получить список NFT, принадлежащих аккаунту.

Регистрация, удаление, передача и обновление метаданных NFT создают события данных NFT. Используйте фильтр событий данных `Nft`, когда подписываетесь на изменения реестра или создаёте триггеры, которые реагируют на события жизненного цикла NFT.

## Разрешения {#permissions}

Владелец домена управляет находящимися в нём NFT. Владелец NFT может передать его, но не может без токена изменить его содержимое или удалить его:

| Действие | Кто может выполнить по умолчанию | Токен для другого аккаунта |
| --- | --- | --- |
| Зарегистрировать NFT | Владелец домена | `CanRegisterNft` |
| Отменить регистрацию NFT | Владелец домена | `CanUnregisterNft` |
| Передать NFT | Владелец NFT или владелец домена | `CanTransferNft` |
| Изменить содержимое NFT | Владелец домена | `CanModifyNftMetadata` |

Соблюдение этих правил обеспечивает [исполнитель](/ru/blockchain/permissions.md#runtime-validators) сети, поэтому сеть может настроить авторизацию, обновив его. Список токенов по умолчанию см. в разделе [Токены разрешений](/ru/reference/permissions.md).

## Продажа NFT {#selling-nfts}

Простая передача не взимает плату. В модели данных есть и продажа по фиксированной цене: продавец предлагает NFT по определённой цене, а покупатель платит и получает его за один шаг. Исполнитель по умолчанию отклоняет эти инструкции. См. [Предложения NFT](/ru/blockchain/financial-instruments.md#nft-offers).

## Когда выбирать NFT {#choosing-nfts}

Используйте NFT для записей, в которых важны уникальность и владение:

- сертификаты, знаки отличия, лицензии и подтверждения
- записи о членстве или доступе
- записи приложения, привязанные к идентичности или принадлежащие аккаунту
- ссылки на медиафайлы, документы или манифесты вне реестра

Для взаимозаменяемых балансов используйте числовой актив, а если данные — это лишь компактный атрибут существующего объекта реестра, используйте обычные [метаданные](/ru/blockchain/metadata.md).

См. также:

- [Активы](/ru/blockchain/assets.md)
- [Метаданные](/ru/blockchain/metadata.md)
- [Инструкции](/ru/blockchain/instructions.md)
- [Запросы](/ru/blockchain/queries.md)
