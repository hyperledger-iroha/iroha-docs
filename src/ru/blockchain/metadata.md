---
translation_locale: ru
translation_source: /blockchain/metadata.md
translation_source_hash: b2097e4267384d969b1893f085a368535406e3a27318378cb58dafcfb5a77471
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

Используйте тестовый счёт с достаточным балансом и новый ключ метаданных. Запись заменяет предыдущее значение. Проверяйте право на чтение отдельно от права на изменение метаданных. Запускайте каждый пример отдельно и передавайте ключи подписи только во время выполнения.

```bash
printf '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Зарегистрированные подписанты могут читать собственные метаданные с помощью `FindAccountById`. Разрешение `CanReadAccountData` позволяет читать все ключи и значения метаданных одной конкретной учётной записи. Разрешение `CanReadAllLedgerData` распространяется на все учётные записи. Пользовательский исполнитель может дополнительно ограничить чтение. При стандартном исполнителе для переноса полей из своей учётной записи в другую нужно разрешение `CanModifyAccountMetadata` для целевой учётной записи.

В этом примере на Rust два поля переносятся между разными счетами за одну транзакцию. Предварительное чтение выполняется отдельно. Значения в целевом счёте могут быть перезаписаны. Если возможна одновременная запись, сверяйте значения с ожидаемыми во время исполнения транзакции. В этом примере используется [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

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
