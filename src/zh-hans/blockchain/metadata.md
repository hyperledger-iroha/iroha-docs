---
translation_locale: zh-hans
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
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
