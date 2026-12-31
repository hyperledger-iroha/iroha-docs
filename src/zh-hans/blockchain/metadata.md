---
translation_locale: zh-hans
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 元数据 {#metadata}

元数据是附加到账本对象的、经过检查的键值映射。键是 `Name` 值，值是 JSON（`Json`）载荷。

以下对象可以携带元数据：

- 域
- 账户
- 资产余额
- 资产定义
- NFT
- RWA
- 触发器
- 交易

将元数据用于应存放在账本状态中的小型描述字段或索引字段。大型载荷应存储在 WSV 之外，并通过摘要、URI 或 SoraFS 路径引用。

关于如何在元数据、资产、NFT、RWA 和链下存储之间进行选择，参见[元数据与账本存储方案选择](/zh-hans/guide/configure/metadata-and-store-assets.md)。

## 在 Taira 上试用 {#try-it-on-taira}

通过普通的资源读取即可看到元数据。以下命令列出当前带有元数据的 Taira 资产定义：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

对域和账户使用相同的模式：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

将空输出视为有效结果。它表示当前页的 Taira 对象没有携带元数据，而不是端点发生故障。

## 更新元数据 {#updating-metadata}

使用 Iroha 特殊指令更改元数据：

- [`SetKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) 插入或替换一个键
- [`RemoveKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) 移除一个键

两者都适用于域、账户、资产定义、NFT、RWA 和触发器。资产余额有自己的一对指令：`SetAssetKeyValue` 和 `RemoveAssetKeyValue`。交易元数据是已签名交易的一部分，之后无法更改。

默认情况下，交易中的元数据值最多可以嵌套 8 层。该限制由链上参数 `max_metadata_depth` 设置。某些账户键保留给账本自身使用，例如存储资产转移控制的键，对这些键的写入会被拒绝。

提交交易的授权主体必须具备当前运行时验证器要求的权限。有关默认权限接口，请参阅[权限令牌](/zh-hans/reference/permissions.md)。

请使用有余额的测试账户和一个新的元数据键。写入会覆盖旧值。请分别检查读取权限和修改元数据的权限。各示例应独立运行，签名密钥仅在运行时提供。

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

已注册的签名者可通过 `FindAccountById` 读取自己的元数据。`CanReadAccountData` 允许读取指定账户元数据的所有键和值。`CanReadAllLedgerData` 涵盖所有账户。自定义执行器可以进一步限制读取权限。使用默认执行器将字段从自己的账户移至另一个账户时，需要拥有目标账户的 `CanModifyAccountMetadata` 权限。

这个 Rust 示例通过一笔交易在两个不同账户之间移动两个字段。之前的读取是独立操作，目标字段的值可能被覆盖。如果可能发生并发写入，请在执行交易时检查实际值是否符合预期。本示例使用 [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415)。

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

## 字段属于哪个对象 {#which-object-owns-a-field}

一个元数据字段属于一个对象。该对象决定谁可以更改该字段、谁可以读取它，以及它之后会怎样：

| 字段放在哪里 | 字段描述什么 | 谁可以更改它 |
| --- | --- | --- |
| 账户 | 一个客户或一个系统 | 该账户，或针对该账户的 `CanModifyAccountMetadata` 的持有者 |
| 资产定义 | 整个货币或代币，适用于每个持有者 | 该定义的所有者，或 `CanModifyAssetDefinitionMetadata` 的持有者 |
| 资产余额 | 一个账户中一种资产的余额 | 持有该余额的账户、该定义的所有者，或者 `CanModifyAssetMetadata` 或 `CanModifyAssetMetadataWithDefinition` 的持有者 |
| 域 | 一个组织或一个命名空间 | 该域的所有者，或 `CanModifyDomainMetadata` 的持有者 |
| NFT | 一件独一无二的物品。物品更换所有者时，字段随之转移 | 该 NFT 所在域的所有者，或 `CanModifyNftMetadata` 的持有者。仅凭 NFT 所有者的身份无法更改它 |
| 交易 | 一个请求。之后任何人都无法更改它 | 签名者，且只能在签名之前 |

例如，客户的忠诚度等级应放在客户的账户上。手表的保修信息应放在该手表的 NFT 上，因为下一位所有者需要它。

没有用于存储键值数据的资产类型。如果你需要一个由多个账户共享的“存储区”，使用域或 NFT 的元数据，或者使用[合约](/zh-hans/blockchain/smart-contracts.md)的状态。参见[元数据与账本存储方案选择](/zh-hans/guide/configure/metadata-and-store-assets.md)。

## 通过合约更改元数据 {#change-metadata-from-a-contract}

合约使用 `ledger::account::set_metadata` 和 `ledger::nft::set_metadata` 更改元数据。以下合约存储客户的忠诚度等级：

<<< @/public/examples/contracts/labels.ko{kotodama}

需要两项权限。缺少其中任何一项，调用都会失败，并且不会发生任何更改：

- **调用方。** 合约的所有者将 `Editor` 授予每个可以更改等级的账户。所有者自己的账户也需要这项授权。
- **合约。** 合约以自己的账户而不是调用方的身份执行操作。因此，每个客户都要将针对自己账户的 `CanModifyAccountMetadata` 授予合约的账户。

在单项更改和多项更改之间选择：

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| 一次调用中的账户数 | 1 | 最多 16 |
| 如果一个账户失败 | 其他调用不受影响 | 所有账户都不会更改 |
| 交易和费用 | 每个账户一笔 | 整个列表一笔，但消耗更多 gas |
| 适用于 | 相互独立的更改 | 必须一起进行的更改 |

Kotodama 列表有固定的最大长度，最大可设为 64。如果账户更多，发送多次调用，并记录哪些调用已经完成。

`json { level: level }` 将整数存储为十进制字符串，例如 `{"level":"2"}`。`get_int` 只能读取这种形式。如果客户端写入 JSON 数字 `2`，合约会因解码错误而停止。在每个客户端中，都要将整数写为字符串。

## CLI 的 JSON 输入 {#json-input-for-the-cli}

`meta set` 从标准输入读取值，并且只接受规范 JSON：

- 对象的键按字母顺序排列
- 各部分之间没有空格或换行符
- 值之后没有换行符

否则，命令会停止并显示 `Json payload is valid but not in canonical lexical form`。使用 `printf` 而不是 `echo`，因为 `echo` 会添加换行符。`jq -cSj .` 可以转换大多数现有的 JSON 文件：

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

同样的规则适用于权限的 `payload`。其外围的 JSON 可以包含空格和换行符。

## 事件 {#events}

元数据发生变化时会发出数据事件。通用的事件载荷是 `MetadataChanged<Id>`：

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

添加或替换键时，事件为 `MetadataInserted`；删除键时，事件为 `MetadataRemoved`。

使用[数据事件过滤器](/zh-hans/blockchain/filters.md#data-event-filters)，只订阅与某项集成有关的实体类型或对象 ID 的元数据事件。

## 查询 {#queries}

元数据作为所查询对象的一部分返回。例如，使用 [`FindAccountById`](/zh-hans/reference/queries.md#accounts-and-permissions)、[`FindDomainById`](/zh-hans/reference/queries.md#domains-and-peers) 或 [`FindAssetDefinitionById`](/zh-hans/reference/queries.md#assets-nfts-and-rwas)。对于 NFT，使用 [`FindNfts`](/zh-hans/reference/queries.md#assets-nfts-and-rwas) 或 [`FindNftsByAccountId`](/zh-hans/reference/queries.md#assets-nfts-and-rwas)；对于 RWA 批次，使用 [`FindRwas`](/zh-hans/reference/queries.md#assets-nfts-and-rwas)。然后读取对象的元数据字段。NFT 查询响应将 NFT 的 `content` 映射作为记录元数据公开。

元数据键是账本状态的一部分，因此应保持其稳定；如果 JSON 值可以显式携带应用特定的版本，就不要将频繁变化的版本编码到键名中。
