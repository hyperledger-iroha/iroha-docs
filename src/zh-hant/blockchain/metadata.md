---
translation_locale: zh-hant
translation_source: /blockchain/metadata.md
translation_source_hash: b2097e4267384d969b1893f085a368535406e3a27318378cb58dafcfb5a77471
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 中繼資料 {#metadata}

中繼資料是附加於帳本物件、經過檢查的鍵值對應表。鍵為 `Name` 值，而值為 JSON（`Json`）酬載。

以下物件可以帶有中繼資料：

- 網域
- 帳戶
- 資產餘額
- 資產定義
- NFT
- RWA
- 觸發器
- 交易

請將中繼資料用於屬於帳本狀態的小型描述性欄位或索引欄位。大型酬載應儲存在 WSV 之外，並以摘要、URI 或 SoraFS 路徑引用。

若要了解如何在中繼資料、資產、NFT、RWA 或鏈外儲存之間做選擇，請參閱[中繼資料與帳本儲存方式的選擇](/zh-hant/guide/configure/metadata-and-store-assets.md)。

## 在 Taira 上試用 {#try-it-on-taira}

中繼資料可以透過一般的資源讀取看到。以下命令會列出目前帶有中繼資料的 Taira 資產定義：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

網域與帳戶也使用相同的模式：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

請將空白輸出視為有效的結果。這表示目前這一頁的 Taira 物件沒有中繼資料，而不是端點發生失敗。

## 更新中繼資料 {#updating-metadata}

中繼資料透過 Iroha 特殊指令變更：

- [`SetKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) 插入或取代鍵
- [`RemoveKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) 移除鍵

兩者都適用於網域、帳戶、資產定義、NFT、RWA 與觸發器。資產餘額有自己的一對指令：`SetAssetKeyValue` 與 `RemoveAssetKeyValue`。交易中繼資料是已簽署交易的一部分，之後無法變更。

在交易中，中繼資料值預設最多可巢狀 8 層。此限制由鏈上參數 `max_metadata_depth` 設定。部分帳戶鍵保留給帳本自身使用，例如儲存資產移轉控制的鍵；對這些鍵的寫入會遭到拒絕。

提交交易的授權主體必須具備目前執行階段驗證器要求的權限。如需預設權限介面，請參閱[權限權杖](/zh-hant/reference/permissions.md)。

請使用有餘額的測試帳戶和一個新的中繼資料鍵。寫入會覆蓋舊值。請分別檢查讀取權限與修改中繼資料的權限。每個範例應獨立執行，僅在執行時提供簽署金鑰。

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

已註冊的簽署者可透過 `FindAccountById` 讀取自己的後設資料。`CanReadAccountData` 允許讀取特定帳戶後設資料的所有鍵和值。`CanReadAllLedgerData` 涵蓋所有帳戶。自訂執行器可進一步限制讀取權限。使用預設執行器將欄位從自己的帳戶移至另一個帳戶時，須具備目的帳戶的 `CanModifyAccountMetadata` 權限。

這個 Rust 範例透過一筆交易在兩個不同帳戶之間移動兩個欄位。先前的讀取是獨立操作，目的地欄位的值可能遭覆寫。若可能同時寫入，請在執行交易時檢查實際值是否符合預期。此範例使用 [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415)。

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

## CLI 的 JSON 輸入 {#json-input-for-the-cli}

`meta set` 會從標準輸入讀取值，且只接受規範 JSON 形式：

- 物件的鍵依字母順序排列
- 各部分之間沒有空格或換行
- 值之後沒有換行

否則，命令會停止並顯示 `Json payload is valid but not in canonical lexical form`。請使用 `printf` 而非 `echo`，因為 `echo` 會加上換行。`jq -cSj .` 可以轉換大多數現有的 JSON 檔案：

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

同樣的規則也適用於權限的 `payload`。其外層的 JSON 可以包含空格與換行。

## 事件 {#events}

中繼資料變更時會發出資料事件。通用的事件酬載為 `MetadataChanged<Id>`：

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

新增或取代鍵時的事件為 `MetadataInserted`，刪除鍵時則為 `MetadataRemoved`。

使用[資料事件篩選器](/zh-hant/blockchain/filters.md#data-event-filters)，只訂閱與您的整合相關的實體類型或物件 ID 的中繼資料事件。

## 查詢 {#queries}

中繼資料會作為所查詢物件的一部分回傳。例如，可以使用 [`FindAccountById`](/zh-hant/reference/queries.md#accounts-and-permissions)、[`FindDomainById`](/zh-hant/reference/queries.md#domains-and-peers) 或 [`FindAssetDefinitionById`](/zh-hant/reference/queries.md#assets-nfts-and-rwas)。NFT 請使用 [`FindNfts`](/zh-hant/reference/queries.md#assets-nfts-and-rwas) 或 [`FindNftsByAccountId`](/zh-hant/reference/queries.md#assets-nfts-and-rwas)，RWA 批次則使用 [`FindRwas`](/zh-hant/reference/queries.md#assets-nfts-and-rwas)。然後讀取物件的中繼資料欄位。NFT 查詢回應會將 NFT 的 `content` 對應表公開為記錄中繼資料。

中繼資料的鍵是帳本狀態的一部分，因此應保持穩定。如果 JSON 值可以明確帶有版本資訊，就應避免將應用程式專屬且經常變動的版本編碼到鍵名中。
