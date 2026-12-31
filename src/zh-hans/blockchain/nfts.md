---
translation_locale: zh-hans
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

Iroha NFT 是具有一个所有者的唯一账本对象。当一条记录需要自己的身份、元数据、生命周期事件和所有权转移语义，但不需要数值余额时，使用 NFT。

与数值[资产](/zh-hans/blockchain/assets.md)不同，NFT 没有精度、可铸造性，也没有按账户划分的数量。NFT 以一个已注册对象的形式存在，所有权直接在该对象上跟踪。

## 结构 {#structure}

已注册的 `Nft` 包含：

- `id`：一个 `NftId`
- `content`：描述该 NFT 的元数据
- `owned_by`：拥有该 NFT 的账户

`content` 字段是一个 `Metadata` 映射。保持其紧凑：在其中存储描述字段、稳定引用、哈希值、URI 或 SoraFS 路径。将大型文档、媒体或频繁变化的应用状态存储在链下，只在 NFT 上保留可验证的引用。

## 在 Taira 上试用 {#try-it-on-taira}

检查公共 Taira 测试网当前是否有 NFT 记录：

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

在实时 OpenAPI 文档中检查节点公开的 NFT 路由：

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

在公共测试网上，空的 `items` 数组是有效响应。它表示当前页中没有 NFT，而不是 NFT 指令不可用。

## NFT ID {#nft-ids}

`NftId` 使用以下文本形式：

```text
name$domain
name$domain.dataspace
```

例如，`badge$docs.universal` 标识 `docs.universal` 域中的 `badge` NFT。如果省略数据空间，解析器会使用 `universal` 数据空间，因此 `badge$docs` 会解析为 `badge$docs.universal`。

为 NFT ID 使用稳定的名称。该 ID 是对象身份，供指令、查询、权限、事件过滤器和应用引用使用。

## 生命周期 {#lifecycle}

NFT 生命周期操作使用 Iroha 特殊指令：

- [`Register`](/zh-hans/blockchain/instructions.md#un-register) 使用初始 `content` 创建 NFT。签名的账户成为所有者。
- [`Unregister`](/zh-hans/blockchain/instructions.md#un-register) 移除 NFT。
- [`Transfer`](/zh-hans/blockchain/instructions.md#transfer) 更改 `owned_by`。
- [`SetKeyValue` 和 `RemoveKeyValue`](/zh-hans/blockchain/instructions.md#setkeyvalue-removekeyvalue) 更新 NFT 元数据。

## 在本地试用 {#try-it-locally}

这些示例假定你已启动本地网络，并且拥有按照 [CLI 指南](/zh-hans/get-started/operate-iroha-via-cli.md)生成的客户端配置。提交交易的命令通过 `--fee-payer authority` 指定费用支付方：

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

生成的本地网络不会为其客户端注册应用域。请将 `NFT_DOMAIN` 设为签名账户拥有的域，或该账户具有 `CanRegisterNft` 权限的域。要创建域，请使用[域](/zh-hans/blockchain/domains.md#registration)中介绍的声明式 `app alias setup plan` 和 `app alias setup apply` 工作流。

注册一个 NFT。注册命令从标准输入读取初始内容 JSON：

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

直接查看该 NFT，然后列出所有 NFT：

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

添加一个元数据键，然后再次读取该 NFT：

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

移除该元数据键：

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

可选择转移 NFT。使用 `ledger nft get` 从 `owned_by` 读取当前所有者，并使用 `account list --all` 查找目标账户 ID。

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

演练结束后移除示例 NFT。该 NFT 所在域的所有者可以移除它，即使它已被转移到另一个账户：

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## 查询与事件 {#queries-and-events}

使用 [`FindNfts`](/zh-hans/reference/queries.md#assets-nfts-and-rwas) 列出 NFT，使用 [`FindNftById`](/zh-hans/reference/queries.md#assets-nfts-and-rwas) 读取其中一个，使用 [`FindNftsByAccountId`](/zh-hans/reference/queries.md#assets-nfts-and-rwas) 列出某个账户拥有的 NFT。

NFT 的注册、删除、转移和元数据更新都会发出 NFT 数据事件。订阅账本变更，或构建对 NFT 生命周期事件作出反应的触发器时，使用 `Nft` 数据事件过滤器。

## 权限 {#permissions}

域的所有者控制域中的 NFT。NFT 的所有者可以转移它，但如果没有令牌，则不能更改其内容或将其移除：

| 操作 | 默认可以执行的账户 | 授予其他账户的令牌 |
| --- | --- | --- |
| 注册 NFT | 域所有者 | `CanRegisterNft` |
| 注销 NFT | 域所有者 | `CanUnregisterNft` |
| 转移 NFT | NFT 所有者或域所有者 | `CanTransferNft` |
| 更改 NFT 内容 | 域所有者 | `CanModifyNftMetadata` |

这些规则由网络的[执行器](/zh-hans/blockchain/permissions.md#runtime-validators)强制执行，因此网络可以通过升级执行器来自定义授权。默认令牌列表参见[权限令牌](/zh-hans/reference/permissions.md)。

## 出售 NFT {#selling-nfts}

普通转移不会收取付款。数据模型还提供固定价格销售：卖方以某个价格出售 NFT，买方在一个步骤中付款并收到它。默认执行器会拒绝这些指令。参见 [NFT 出售要约](/zh-hans/blockchain/financial-instruments.md#nft-offers)。

## 何时使用 NFT {#choosing-nfts}

对于唯一性和所有权很重要的记录，使用 NFT：

- 证书、徽章、许可证和认证声明
- 会员资格或访问记录
- 与身份绑定或由账户拥有的应用记录
- 对链下媒体、文档或清单的引用

对于同质化余额，使用数值资产；如果数据只是现有账本对象的一个紧凑属性，使用普通的[元数据](/zh-hans/blockchain/metadata.md)。

相关内容：

- [资产](/zh-hans/blockchain/assets.md)
- [元数据](/zh-hans/blockchain/metadata.md)
- [指令](/zh-hans/blockchain/instructions.md)
- [查询](/zh-hans/blockchain/queries.md)
