---
translation_locale: ru
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Метаданные {#metadata}

Метаданные — это проверяемый словарь «ключ — значение», прикреплённый к объектам реестра. Ключи — это значения `Name`, а значения — полезные нагрузки JSON (`Json`).

Следующие объекты могут иметь метаданные:

- домены
- аккаунты
- балансы активов
- определения активов
- NFT
- RWA
- триггеры
- транзакции

Используйте метаданные для небольших описательных или индексных полей, которым место в состоянии реестра. Большие полезные нагрузки следует хранить вне WSV и ссылаться на них по дайджесту, URI или пути SoraFS.

О том, как выбрать между метаданными, активами, NFT, RWA и хранением вне реестра, см. [Метаданные и варианты хранения в реестре](/ru/guide/configure/metadata-and-store-assets.md).

## Попробуйте в Taira {#try-it-on-taira}

Метаданные видны при обычном чтении ресурсов. Эта команда выводит определения активов Taira, у которых сейчас есть метаданные:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Используйте тот же шаблон для доменов и аккаунтов:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Считайте пустой вывод допустимым результатом. Он означает, что на текущей странице объектов Taira нет метаданных, а не то, что конечная точка вернула ошибку.

## Обновление метаданных {#updating-metadata}

Метаданные изменяются с помощью специальных инструкций Iroha:

- [`SetKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) добавляет или заменяет ключ
- [`RemoveKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) удаляет ключ

Обе инструкции работают с доменами, аккаунтами, определениями активов, NFT, RWA и триггерами. Для баланса актива есть собственная пара — `SetAssetKeyValue` и `RemoveAssetKeyValue`. Метаданные транзакции входят в подписанную транзакцию, и изменить их позже нельзя.

По умолчанию значения метаданных в транзакции могут иметь до 8 уровней вложенности. Лимит задаёт ончейн-параметр `max_metadata_depth`. Некоторые ключи аккаунтов зарезервированы для самого реестра, например ключ, в котором хранятся ограничения на переводы активов, и запись в них отклоняется.

У полномочного аккаунта, который отправляет транзакцию, должно быть разрешение, требуемое активным валидатором среды выполнения. Набор разрешений по умолчанию см. в разделе [Токены разрешений](/ru/reference/permissions.md).

## Ввод JSON для CLI {#json-input-for-the-cli}

`meta set` читает значение из стандартного ввода и принимает его только в виде канонического JSON:

- ключи объектов расположены в алфавитном порядке
- между частями нет пробелов и переводов строк
- после значения нет перевода строки

В противном случае команда останавливается с сообщением `Json payload is valid but not in canonical lexical form`. Используйте `printf`, а не `echo`, потому что `echo` добавляет перевод строки. Большинство существующих файлов JSON преобразует команда `jq -cSj .`:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

То же правило действует для поля `payload` в разрешении. В окружающем его JSON пробелы и переводы строк допустимы.

## События {#events}

При изменении метаданных создаются события данных. Общая полезная нагрузка события — `MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

При добавлении или замене ключа создаётся событие `MetadataInserted`, а при удалении — `MetadataRemoved`.

Используйте [фильтры событий данных](/ru/blockchain/filters.md#data-event-filters), чтобы подписываться только на события метаданных для того типа сущности или ID объекта, который важен для интеграции.

## Запросы {#queries}

Метаданные возвращаются как часть запрошенного объекта. Например, используйте [`FindAccountById`](/ru/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ru/reference/queries.md#domains-and-peers) или [`FindAssetDefinitionById`](/ru/reference/queries.md#assets-nfts-and-rwas). Для NFT используйте [`FindNfts`](/ru/reference/queries.md#assets-nfts-and-rwas) или [`FindNftsByAccountId`](/ru/reference/queries.md#assets-nfts-and-rwas), а для лотов RWA — [`FindRwas`](/ru/reference/queries.md#assets-nfts-and-rwas). Затем прочитайте поле метаданных объекта. В ответах на запросы NFT метаданные записи представлены словарём `content` этого NFT.

Ключи метаданных входят в состояние реестра, поэтому не меняйте их без необходимости и не кодируйте в имени ключа часто меняющиеся версии приложения, если версию можно явно указать в значении JSON.
