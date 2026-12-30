---
translation_locale: ja
translation_source: /blockchain/metadata.md
translation_source_hash: b2097e4267384d969b1893f085a368535406e3a27318378cb58dafcfb5a77471
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# メタデータ {#metadata}

メタデータは、台帳オブジェクトに付加される、検査済みのキーと値のマップです。キーは `Name` 値で、値は JSON（`Json`）ペイロードです。

次のオブジェクトは、メタデータを持つことができます：

- ドメイン
- アカウント
- 資産残高
- 資産定義
- NFT
- RWA
- トリガー
- トランザクション

メタデータは、台帳の状態に属する、小さな説明用またはインデックス用のフィールドに使ってください。大きなペイロードは WSV の外に保存し、ダイジェスト、URI、または SoraFS パスで参照してください。

メタデータ、資産、NFT、RWA、オフチェーンストレージの選び方については、[メタデータと台帳ストレージの選択](/ja/guide/configure/metadata-and-store-assets.md)を参照してください。

## Taira で試す {#try-it-on-taira}

メタデータは、通常のリソースの読み取りで確認できます。このコマンドは、現在メタデータを持つ Taira の資産定義を一覧表示します：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ドメインとアカウントにも、同じパターンを使います：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

空の出力も有効な結果として扱ってください。これは、Taira のオブジェクトの現在のページにメタデータが含まれていないことを意味し、エンドポイントが失敗したことを意味するものではありません。

## メタデータを更新する {#updating-metadata}

メタデータは、Iroha 特殊命令で変更します：

- [`SetKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) は、キーを追加または置換する
- [`RemoveKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) は、キーを削除する

どちらも、ドメイン、アカウント、資産定義、NFT、RWA、トリガーに使えます。資産残高には、専用のペアである `SetAssetKeyValue` と `RemoveAssetKeyValue` があります。トランザクションメタデータは署名済みトランザクションの一部であり、後から変更することはできません。

メタデータの値は、既定では、トランザクション内で最大 8 レベルまで入れ子にできます。この上限は、オンチェーンパラメーター `max_metadata_depth` で設定します。資産の移転制御を保存するキーなど、一部のアカウントキーは台帳自体のために予約されており、それらへの書き込みは拒否されます。

トランザクションを送信する認可主体は、有効なランタイムバリデーターが要求する権限を持っていなければなりません。既定の権限の一覧については、[権限トークン](/ja/reference/permissions.md)を参照してください。

十分な残高のあるテスト用アカウントと、新しいメタデータキーを使ってください。書き込むと以前の値が上書きされます。読み取り権限とメタデータの変更権限は別々に確認してください。各例は個別に実行し、署名鍵は実行時にのみ渡してください。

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

登録済みの署名者は `FindAccountById` で自分のメタデータを読み取れます。`CanReadAccountData` は特定のアカウントのメタデータに含まれるすべてのキーと値の読み取りを許可します。`CanReadAllLedgerData` は全アカウントが対象です。カスタム実行器では読み取りをさらに制限できます。既定の実行器で自分のアカウントから別のアカウントへフィールドを移すには、移動先に対する `CanModifyAccountMetadata` が必要です。

このRustの例では、1つのトランザクションで異なるアカウント間の2つのフィールドを移動します。先に行う読み取りは別の操作です。移動先の値が上書きされる可能性があります。並行して書き込みが行われる場合は、実行時に値が想定どおりか確認してください。この例では [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) を使用します。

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

## CLI の JSON 入力 {#json-input-for-the-cli}

`meta set` は標準入力から値を読み取り、正規の JSON だけを受け付けます：

- オブジェクトのキーがアルファベット順に並んでいる
- 各要素の間に空白や改行がない
- 値の後に改行がない

それ以外の場合、コマンドは `Json payload is valid but not in canonical lexical form` と表示して停止します。`echo` ではなく `printf` を使ってください。`echo` は改行を追加するためです。既存の JSON ファイルのほとんどは、`jq -cSj .` で変換できます：

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

権限の `payload` にも同じルールが適用されます。その外側の JSON には、空白や改行があってもかまいません。

## イベント {#events}

メタデータが変更されると、データイベントが発行されます。汎用のイベントペイロードは `MetadataChanged<Id>` です：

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

イベントは、キーが追加または置換されたときは `MetadataInserted`、削除されたときは `MetadataRemoved` です。

[データイベントフィルター](/ja/blockchain/filters.md#data-event-filters)を使うと、統合に関係するエンティティ型またはオブジェクト ID のメタデータイベントだけを購読できます。

## クエリ {#queries}

メタデータは、照会したオブジェクトの一部として返されます。たとえば、[`FindAccountById`](/ja/reference/queries.md#accounts-and-permissions)、[`FindDomainById`](/ja/reference/queries.md#domains-and-peers)、または [`FindAssetDefinitionById`](/ja/reference/queries.md#assets-nfts-and-rwas) を使います。NFT には [`FindNfts`](/ja/reference/queries.md#assets-nfts-and-rwas) または [`FindNftsByAccountId`](/ja/reference/queries.md#assets-nfts-and-rwas) を、RWA ロットには [`FindRwas`](/ja/reference/queries.md#assets-nfts-and-rwas) を使います。その後、オブジェクトのメタデータフィールドを読み取ってください。NFT のクエリのレスポンスは、NFT の `content` マップをレコードのメタデータとして公開します。

メタデータのキーは台帳の状態の一部です。そのため、キーは変えずに使い続けてください。JSON 値でバージョンを明示できる場合は、アプリケーション固有のバージョンの変化をキー名に含めないでください。
