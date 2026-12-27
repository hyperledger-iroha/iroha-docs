---
translation_locale: zh-hans
translation_source: /blockchain/metadata.md
translation_source_hash: 59f1d5f28f9b1aa95f19589b7707f47541de5db7b3b2982eed47757b69e1b643
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# 元数据 {#metadata}

元数据是附加到账本对象上的、经过检查的键值映射。键是 `Name` 值，值是 JSON（`Json`）载荷。

下列对象可以携带元数据:

- 域名
- 账户
- 资产
- 资产定义
- NFTs
- RWAs
- 触发器
- 交易

使用在账本状态下属于的小型描述或索引字段的元数据. 大型有效载荷应存储在 WSV 外,并由一个摘要, URI 或 SoraFS 路径引用.

关于选择元数据,资产 NFTs,RWAs 或链外存储的指南,请参见 [元数据和账本存储选择](/zh-hans/guide/configure/metadata-and-store-assets.md).

## 在 Taira 试看. {#try-it-on-taira}

通过正常的资源阅读,可以看到元数据.该命令列出目前具有元数据的 Taira 资产定义:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

使用域名和帐户的模式:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

将空输出视为有效的结果. 这意味着 Taira 对象的当前页面没有元数据,而不是端点失败了.

## 更新元数据 {#updating-metadata}

用 Iroha 特殊指令更改元数据:

- [`SetKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue)插入或取代一个钥匙
- [`RemoveKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) 删除一个钥匙

提交交易的授权主体必须具备当前运行时验证器要求的权限。有关默认权限接口，请参阅[权限令牌](/zh-hans/reference/permissions.md)。

请使用有余额的测试账户和一个新的元数据键。写入会覆盖旧值。请分别检查读取权限和修改元数据的权限。各示例应独立运行，签名密钥仅在运行时提供。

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

这个 Rust 示例通过一笔交易在两个不同账户之间移动两个字段。之前的读取是独立操作，目标字段的值可能被覆盖。如果可能发生并发写入，请在执行交易时检查实际值是否符合预期。

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

let fee = || FeePaymentIntent::authority(Vec::new(), None);
let label: Name = "demoLabel".parse()?;
let active: Name = "demoActive".parse()?;
client.submit_all([
    SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
    SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
], fee())?;

let account = client.client().query_single(FindAccountById::new(source.clone()))?;
let mut changes = Vec::<InstructionBox>::new();
for key in [label, active] {
    let value = account.metadata().get(&key).cloned()
        .ok_or_else(|| eyre::eyre!("missing source key"))?;
    changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
    changes.push(RemoveKeyValue::account(source.clone(), key).into());
}
client.submit_all(changes, fee())?;
```

## 事件 {#events}

元数据发生变化时会发出数据事件。通用事件有效载荷为 `MetadataChanged<Id>`：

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

使用 [数据事件过滤器](/zh-hans/blockchain/filters.md#data-event-filters),只会订阅对集成重要的实体类型或对象 ID 的元数据事件.

## 查询 {#queries}

元数据会作为被查询对象的一部分返回。例如，可使用 [`FindAccountById`](/zh-hans/reference/queries.md#accounts-and-permissions)、[`FindDomainById`](/zh-hans/reference/queries.md#domains-and-peers) 或 [`FindAssetDefinitionById`](/zh-hans/reference/queries.md#assets-nfts-and-rwas)。对于 NFTs，使用 [`FindNfts`](/zh-hans/reference/queries.md#assets-nfts-and-rwas) 或 [`FindNftsByAccountId`](/zh-hans/reference/queries.md#assets-nfts-and-rwas)；对于 RWA 批次，使用 [`FindRwas`](/zh-hans/reference/queries.md#assets-nfts-and-rwas)。然后读取对象的元数据字段。NFT 查询响应会将 NFT `content` 映射作为记录的元数据公开。

元数据键是账本状态的一部分，因此应保持稳定；如果 JSON 值能够明确携带版本，就不要把应用特定的版本编码到键名中。
