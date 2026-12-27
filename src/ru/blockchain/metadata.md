---
translation_locale: ru
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Метаданные {#metadata}

Метаданные — это проверенная карта ключ-значение, прикреплённая к объектам распределённого реестра блокчейна. Ключи — это значения `Name`, а значения — это полезные нагрузки JSON (`Json`).

Следующие объекты могут содержать метаданные:

- домены
- счета
- активы
- определения активов
- NFTs
- RWAs
- триггеры
- транзакции

Используйте метаданные для небольших описательных или индексных полей, которые должны находиться в состоянии распределенного реестра блокчейна. Большие полезные нагрузки следует хранить за пределами WSV и ссылаться на них с помощью криптографического значения дайджеста, URI или пути SoraFS.

Для получения руководства по выбору метаданных, активов, NFTs, RWAs или хранения за пределами цепочки см. [Метаданные и распределенный реестр блокчейна Выбор хранилища](/ru/guide/configure/metadata-and-store-assets.md).

## Запустите этот рабочий процесс на Taira {#try-it-on-taira}

Метаданные видны при обычном чтении ресурсов. Эта команда перечисляет определения активов Taira, которые в настоящее время имеют метаданные:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Используйте ту же схему для доменов и учётных записей:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Рассматривайте пустой вывод как действительный результат. Это означает, что текущая страница объектов Taira не содержит метаданных, а не то, что конечная точка API не работает.

## Обновление метаданных {#updating-metadata}

Метаданные изменяются с помощью операций инструкции Iroha:

- [`SetKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) вставляет или заменяет ключ
- [`RemoveKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) удаляет ключ

Лицо, уполномоченное на проведение транзакции, должно иметь разрешение, требуемое активным программным средством проверки во время выполнения. Для стандартной области разрешений см. [Токены разрешений](/ru/reference/permissions.md).

Используйте тестовый счёт с достаточным балансом и новый ключ метаданных. Запись заменяет предыдущее значение. Проверяйте право на чтение отдельно от права на изменение метаданных. Запускайте каждый пример отдельно и передавайте ключи подписи только во время выполнения.

```bash
printf '%s\n' '{"tier":2}' |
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

В этом примере на Rust два поля переносятся между разными счетами за одну транзакцию. Предварительное чтение выполняется отдельно. Значения в целевом счёте могут быть перезаписаны. Если возможна одновременная запись, сверяйте значения с ожидаемыми во время исполнения транзакции. В этом примере используется [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453).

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

## События {#events}

События данных генерируются при изменении метаданных. Общая нагрузка события имеет вид `MetadataChanged<Id>`:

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

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

Используйте [фильтры событий данных](/ru/blockchain/filters.md#data-event-filters), чтобы подписываться только на события метаданных для типа сущности или идентификатора объекта, которые имеют значение для интеграции.

## Запросы {#queries}

Метаданные возвращаются как часть запрашиваемого объекта. Например, используйте [`FindAccountById`](/ru/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ru/reference/queries.md#domains-and-peers), или [`FindAssetDefinitionById`](/ru/reference/queries.md#assets-nfts-and-rwas). Использовать [`FindNfts`](/ru/reference/queries.md#assets-nfts-and-rwas) или [`FindNftsByAccountId`](/ru/reference/queries.md#assets-nfts-and-rwas) для NFTs, и [`FindRwas`](/ru/reference/queries.md#assets-nfts-and-rwas) для RWA много. Затем прочитайте поле метаданных объекта. NFT ответы на запросы раскрывают NFT `content` карта как метаданные записи.

Ключи метаданных являются частью распределенного состояния реестра блокчейна, поэтому сохраняйте их стабильными и избегайте кодирования изменений версий, специфичных для приложения, в названии ключа, когда значение JSON может явно содержать эту версию.
