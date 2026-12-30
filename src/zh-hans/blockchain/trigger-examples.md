---
translation_locale: zh-hans
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 事件触发器示例 {#event-trigger-example}

本示例逐步规划一个数据触发器。数据触发器在账本对象发生变化时运行某个操作。示例中的账户 ID 不包含域。

假设某个网络包含：

- 由 Alice 的密钥控制的规范账户
- 由 Mad Hatter 的密钥控制的规范账户
- 在 `wonderland.universal` 下投影为 `tea` 的资产定义
- 每个账户各自持有的该资产余额

目标是注册一个触发器，用于观察 Alice 的茶余额，并在发出匹配的数据事件时，从 Mad Hatter 的账户转移茶。

## 1. 准备账户与资产 {#_1-prepare-accounts-and-assets}

首先注册参与的账户和资产定义。账户 ID 来自账户的控制方，例如其密钥。域使用 `domain.dataspace` 形式：

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

该资产定义仍具有规范的不透明地址。注册后，存储或查询该地址，并在触发器操作中使用它。

## 2. 选择触发器的授权账户 {#_2-choose-the-trigger-authority}

触发器的授权账户是触发器运行时所使用的身份账户。对于数据触发器，授权账户还决定触发器可以监视什么。它必须拥有过滤器所指定的确切对象。

要监视 Alice 的茶余额，授权账户可以是：

- Alice 的账户，因为它持有该余额
- 拥有 `tea` 定义的账户

其他任何账户，例如专用的技术账户，都不能监视该余额。例外情况是议会已向其授予 `CanRegisterGlobalDataTrigger` 的授权账户。参见[数据触发器范围](/zh-hans/blockchain/triggers.md#data-trigger-scope-and-capacity)。

本示例使用 `tea` 定义的所有者。该账户并不持有 Mad Hatter 的茶，因此需要转移这些茶的权限。Mad Hatter 向该授权账户授予针对该确切余额的 `CanTransferAsset`。

## 3. 定义可执行内容 {#_3-define-the-executable}

可执行内容是事件过滤器匹配时触发器提交的指令序列。在本示例中，它只包含一笔转移：

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

使用 SDK 的带类型构建器来构建最终的交易载荷。在构建可执行内容之前，先解析或查询规范 ID。

## 4. 定义事件过滤器 {#_4-define-the-event-filter}

使用数据事件过滤器，将事件范围缩小到你关心的对象：

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

只匹配你需要的事件，例如资产增加或移除。这次转移本身也会更改 Alice 的余额。如果过滤器也匹配该更改，触发器就会反复触发，直到达到深度限制，整笔交易随之失败。在这里，只匹配资产移除事件，这样增加茶的转移就不会匹配。

匹配所有数据事件的过滤器需要 `CanRegisterGlobalDataTrigger`。

## 5. 注册触发器 {#_5-register-the-trigger}

使用以下内容注册触发器：

- 稳定的 `TriggerId`
- 可执行的指令序列
- `Repeats::Indefinitely` 或 `Repeats::Exactly(n)`
- 触发器的授权账户
- 事件过滤器
- 可选的元数据

注册触发器本身是一笔普通交易。可以由触发器的授权账户签名。其他账户则需要针对该授权账户的 `CanRegisterTrigger`。

## 执行顺序 {#execution-order}

数据触发器在引发该事件的交易内部运行：

1. 交易的指令运行并发出数据事件。
2. 将每个事件与已注册的数据触发器进行匹配。
3. 匹配的触发器立即运行。它的指令可以发出更多事件，从而触发更多触发器。默认情况下，这条链的深度最多为三个触发器。
4. 交易和所有触发器一起成功或一起失败。如果 Mad Hatter 没有剩余的茶，触发器会失败，更改 Alice 余额的交易也会失败。

如果触发器使用 `Repeats::Exactly(n)`，Iroha 会在最后一次运行后将其移除。在此之前铸造更多重复次数，或者重新注册该触发器。
