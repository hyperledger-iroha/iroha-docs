---
translation_locale: zh-hant
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# 後設資料 {#metadata}

後設資料是附加到帳本物件上的、經過檢查的鍵值映射。鍵是 `Name` 值，值是 JSON（`Json`）承載資料。

下列物件可以攜帶後設資料:

- 域名
- 帳戶
- 資產
- 資產定義
- NFTs
- RWAs
- 觸發器
- 交易

使用在賬本狀態下屬於的小型描述或索引欄位的後設資料. 大型有效載荷應儲存在 WSV 外,並由一個摘要, URI 或 SoraFS 路徑引用.

關於選擇後設資料,資產 NFTs,RWAs 或鏈外儲存的指南,請參見 [後設資料和賬本儲存選擇](/zh-hant/guide/configure/metadata-and-store-assets.md).

## 在 Taira 試看. {#try-it-on-taira}

透過正常的資源閱讀,可以看到後設資料.該命令列出目前具有後設資料的 Taira 資產定義:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

使用域名和帳戶的模式:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

將空輸出視為有效的結果. 這意味著 Taira 物件的當前頁面沒有後設資料,而不是端點失敗了.

## 更新後設資料 {#updating-metadata}

用 Iroha 特殊指令更改後設資料:

- [`SetKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue)插入或取代一個鑰匙
- [`RemoveKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) 刪除一個鑰匙

提交交易的授權主體必須具備目前執行階段驗證器要求的權限。如需預設權限介面，請參閱[權限權杖](/zh-hant/reference/permissions.md)。

請使用有餘額的測試帳戶和一個新的中繼資料鍵。寫入會覆蓋舊值。請分別檢查讀取權限與修改中繼資料的權限。每個範例應獨立執行，僅在執行時提供簽署金鑰。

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

已註冊的簽署者可透過 `FindAccountById` 讀取自己的後設資料。`CanReadAccountData` 允許讀取特定帳戶後設資料的所有鍵和值。`CanReadAllLedgerData` 涵蓋所有帳戶。自訂執行器可進一步限制讀取權限。使用預設執行器將欄位從自己的帳戶移至另一個帳戶時，須具備目的帳戶的 `CanModifyAccountMetadata` 權限。

這個 Rust 範例透過一筆交易在兩個不同帳戶之間移動兩個欄位。先前的讀取是獨立操作，目的地欄位的值可能遭覆寫。若可能同時寫入，請在執行交易時檢查實際值是否符合預期。此範例使用 [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453)。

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

## 事件 {#events}

中繼資料發生變更時會發出資料事件。通用事件有效負載為 `MetadataChanged<Id>`：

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

使用 [資料事件過濾器](/zh-hant/blockchain/filters.md#data-event-filters),只會訂閱對整合重要的實體型別或物件 ID 的後設資料事件.

## 查詢 {#queries}

後設資料會作為被查詢物件的一部分傳回。例如，可使用 [`FindAccountById`](/zh-hant/reference/queries.md#accounts-and-permissions)、[`FindDomainById`](/zh-hant/reference/queries.md#domains-and-peers) 或 [`FindAssetDefinitionById`](/zh-hant/reference/queries.md#assets-nfts-and-rwas)。對於 NFTs，使用 [`FindNfts`](/zh-hant/reference/queries.md#assets-nfts-and-rwas) 或 [`FindNftsByAccountId`](/zh-hant/reference/queries.md#assets-nfts-and-rwas)；對於 RWA 批次，使用 [`FindRwas`](/zh-hant/reference/queries.md#assets-nfts-and-rwas)。然後讀取物件的後設資料欄位。NFT 查詢回應會將 NFT `content` 映射作為記錄的後設資料公開。

後設資料鍵是帳本狀態的一部分，因此應保持穩定；如果 JSON 值能明確攜帶版本，就不要把應用程式特定的版本編碼到鍵名中。
