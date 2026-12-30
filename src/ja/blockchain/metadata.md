---
translation_locale: ja
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# メタデータ {#metadata}

メタデータは、ブロックチェーン台帳オブジェクトに添付されたチェック済みのキーと値のマップです。キーは`Name`の値で、値は JSON（`Json`）のペイロードです。

次のオブジェクトはメタデータを保持できます:

- ドメイン
- アカウント
- 資産
- 資産の定義
- NFTs
- RWAs
- トリガー
- 取引

ブロックチェーンの台帳状態に属する小さな説明的または索引用フィールドにはメタデータを使用してください。大きなペイロードは WSV の外部に保存し、暗号学的ダイジェスト値、URI、または SoraFS パスで参照する必要があります。

メタデータ、アセット、NFTs、RWAs、またはオフチェーンストレージの選択に関するガイドについては、[メタデータとブロックチェーン台帳の保存の選択肢](/ja/guide/configure/metadata-and-store-assets.md)を参照してください。

## Taira でこのワークフローを実行してください {#try-it-on-taira}

メタデータは通常のリソース読み取りを通じて表示されます。このコマンドは、現在メタデータを持っている Taira 資産定義を一覧表示します:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ドメインとアカウントにも同じパターンを使用してください:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

空の出力を有効な結果として扱います。これは、Taira オブジェクトの現在のページにメタデータが含まれていないことを意味し、API エンドポイントが失敗したことを意味するわけではありません。

## メタデータを更新中 {#updating-metadata}

メタデータは Iroha 命令操作で変更されます：

- [`SetKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) キーを挿入または置き換えます
- [`RemoveKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) キーを取り除く

取引を提出する認可主体は、アクティブなソフトウェアランタイムバリデータによって要求される権限を持っている必要があります。デフォルトの権限範囲については、[許可トークン](/ja/reference/permissions.md) を参照してください。

十分な残高のあるテスト用アカウントと、新しいメタデータキーを使ってください。書き込むと以前の値が上書きされます。読み取り権限とメタデータの変更権限は別々に確認してください。各例は個別に実行し、署名鍵は実行時にのみ渡してください。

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

登録済みの署名者は `FindAccountById` で自分のメタデータを読み取れます。`CanReadAccountData` は特定のアカウントのメタデータに含まれるすべてのキーと値の読み取りを許可します。`CanReadAllLedgerData` は全アカウントが対象です。カスタム実行器では読み取りをさらに制限できます。既定の実行器で自分のアカウントから別のアカウントへフィールドを移すには、移動先に対する `CanModifyAccountMetadata` が必要です。

このRustの例では、1つのトランザクションで異なるアカウント間の2つのフィールドを移動します。先に行う読み取りは別の操作です。移動先の値が上書きされる可能性があります。並行して書き込みが行われる場合は、実行時に値が想定どおりか確認してください。この例では [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) を使用します。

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

## イベント {#events}

メタデータが変更されると、データイベントが発生します。一般的なイベントペイロードは `MetadataChanged<Id>` です:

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

統合に重要なエンティティタイプまたはオブジェクトIDのメタデータイベントのみに登録するには、[データイベントフィルター](/ja/blockchain/filters.md#data-event-filters) を使用してください。

## クエリ {#queries}

メタデータは、クエリされたオブジェクトの一部として返されます。例えば、使用します [`FindAccountById`](/ja/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ja/reference/queries.md#domains-and-peers), または [`FindAssetDefinitionById`](/ja/reference/queries.md#assets-nfts-and-rwas). 使う [`FindNfts`](/ja/reference/queries.md#assets-nfts-and-rwas) または [`FindNftsByAccountId`](/ja/reference/queries.md#assets-nfts-and-rwas) のために NFTs, そして [`FindRwas`](/ja/reference/queries.md#assets-nfts-and-rwas) 〜のために RWA たくさん。それからオブジェクトのメタデータフィールドを読みます。 NFT クエリの応答は〜をさらけ出す NFT `content` レコードのメタデータとしてマップする。

メタデータキーはブロックチェーン台帳の状態の一部であるため、安定させ、JSON の値がそのバージョンを明示的に持てる場合には、アプリケーション固有のバージョン変更をキー名にエンコードすることを避けてください。
