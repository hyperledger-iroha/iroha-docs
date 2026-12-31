---
translation_locale: ja
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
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

## フィールドはどのオブジェクトに属するか {#which-object-owns-a-field}

メタデータのフィールドは、1 つのオブジェクトに属します。フィールドを変更できる人、読み取れる人、その後フィールドがどうなるかは、そのオブジェクトによって決まります：

| フィールドを置く場所 | フィールドが表すもの | 変更できる人 |
| --- | --- | --- |
| アカウント | 1 人の顧客または 1 つのシステム | そのアカウント、またはそのアカウントに対する `CanModifyAccountMetadata` の保有者 |
| 資産定義 | すべての保有者に共通する、通貨またはトークン全体 | 定義の所有者、または `CanModifyAssetDefinitionMetadata` の保有者 |
| 資産残高 | 1 つのアカウントにある 1 つの資産の残高 | 残高を保有するアカウント、定義の所有者、または `CanModifyAssetMetadata` か `CanModifyAssetMetadataWithDefinition` の保有者 |
| ドメイン | 組織または名前空間 | ドメインの所有者、または `CanModifyDomainMetadata` の保有者 |
| NFT | 1 つしかない品物。新しい所有者に移ると、フィールドも一緒に移ります | NFT のドメインの所有者、または `CanModifyNftMetadata` の保有者。NFT の所有者であるだけでは変更できません |
| トランザクション | 1 つのリクエスト。後から変更することは誰にもできません | 署名者（署名する前のみ） |

たとえば、顧客のロイヤルティレベルは、顧客のアカウントに置きます。腕時計の保証は、次の所有者にも必要なので、腕時計の NFT に置きます。

キーと値のデータを保存する資産型はありません。複数のアカウントで共有する「ストア」が必要な場合は、ドメインや NFT のメタデータ、または[コントラクト](/ja/blockchain/smart-contracts.md)の状態を使ってください。[メタデータと台帳ストレージの選択](/ja/guide/configure/metadata-and-store-assets.md)を参照してください。

## コントラクトからメタデータを変更する {#change-metadata-from-a-contract}

コントラクトは、`ledger::account::set_metadata` と `ledger::nft::set_metadata` でメタデータを変更します。次のコントラクトは、顧客のロイヤルティレベルを保存します：

<<< @/public/examples/contracts/labels.ko{kotodama}

2 つの権限が必要です。どちらか一方でも欠けていると、呼び出しは失敗し、何も変更されません：

- **呼び出し元。** コントラクトの所有者は、レベルを変更してよい各アカウントに `Editor` を付与します。所有者自身のアカウントにも、この付与が必要です。
- **コントラクト。** コントラクトは、呼び出し元としてではなく、自身のアカウントとして動作します。そのため、各顧客は、自分のアカウントに対する `CanModifyAccountMetadata` を、コントラクトのアカウントに付与します。

1 件ずつ変更するか、まとめて変更するかを選びます：

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| 1 回の呼び出しで変更するアカウント数 | 1 | 最大 16 |
| 1 つのアカウントで失敗した場合 | ほかの呼び出しには影響しない | どのアカウントも変更されない |
| トランザクションと手数料 | アカウントごとに 1 件 | リスト全体で 1 件。ただし、ガスの消費は多くなる |
| 用途 | 互いに独立した変更 | まとめて行うべき変更 |

Kotodama のリストには固定の最大長があり、指定できる上限は 64 です。アカウントがそれより多い場合は、複数の呼び出しを送信し、どれが完了したかを記録してください。

`json { level: level }` は、整数を `{"level":"2"}` のような 10 進数の文字列として保存します。`get_int` が読み取れるのは、この形式だけです。クライアントが JSON の数値 `2` を書き込むと、コントラクトはデコードエラーで停止します。すべてのクライアントで、整数を文字列として書き込んでください。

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
