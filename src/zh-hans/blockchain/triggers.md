---
translation_locale: zh-hans
translation_source: /blockchain/triggers.md
translation_source_hash: 5c38d563f11e5b4845ac3e004b598f197372fa77b280d4cff0fa85b82703d5f8
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 触发器 {#triggers}

触发器将事件过滤器与可执行的操作绑定在一起。当事件与触发器的过滤器匹配时，Iroha 会在区块执行过程中处理触发器操作。

<FlowScene name="trigger">

1. 交易更改账本，该更改产生一个事件。
2. Iroha 将该事件与每个触发器的过滤器进行比较。
3. 匹配的触发器以自己的授权账户启动其操作。
4. 该操作作为同一区块的一部分更改世界状态。

</FlowScene>

## 结构 {#structure}

已注册的 `Trigger` 包含：

- `id`：封装 `Name` 的 `TriggerId`
- `action`：可执行内容、授权账户、过滤器、重复策略、重试策略和元数据

该操作包含：

- `executable`：`Instructions`、`ContractCall`、`Ivm` 或 `Batch`
- `repeats`：`Indefinitely` 或 `Exactly(n)`
- `authority`：调用可执行内容的账户
- `filter`：一个 `EventFilterBox`
- `retry_policy`：按计划运行的时间触发器的可选重试行为
- `metadata`：任意触发器元数据

`Batch` 是指令和合约调用的有序列表，它们一起成功或一起失败。`ContractCall` 不能携带固定参数：被调用的入口点从引发触发器的事件中获取参数。数据模型还定义了 `IvmProved`，但触发器注册会拒绝它。

## 事件过滤器 {#event-filters}

触发条件使用与订阅相同的事件过滤器模型。事件过滤器决定触发器的类型：

| 触发器类型 | 过滤器 | 运行时机 |
| --- | --- | --- |
| 数据 | `Data` | 在更改匹配账本对象的交易内部。 |
| 按调用 | `ExecuteTrigger` | 在提交 [`ExecuteTrigger`](/zh-hans/blockchain/instructions.md#executetrigger) 指令的交易内部。 |
| 时间 | `Time` | 每个区块一次（`PreCommit`），或按计划运行。 |
| 流水线 | `Pipeline` | 当交易获得批准或被拒绝，或者区块获得批准时。 |

你可以订阅触发器完成事件，但触发器不能将其用作自己的过滤器。时间触发器和流水线触发器不会对注册它们的那个区块作出反应。

优先使用与工作流匹配的最窄过滤器。宽泛的过滤器适合用于诊断，但会增加区块执行期间的工作量。

过滤器系列参见[过滤器](/zh-hans/blockchain/filters.md)。

## 时间触发器 {#time-triggers}

时间触发器使用时间事件过滤器。当世界状态视图达到匹配的时间条件时，Iroha 以触发器的授权账户执行触发器操作。计划包含开始时间和可选的周期。如果没有周期，触发器只运行一次。按计划运行的时间触发器可以使用下文所述的重试策略。

### 空闲网络上的计划 {#schedules-on-an-idle-network}

没有工作时，Iroha 不会产生区块。因此，默认情况下，按计划运行的触发器会在到期时间之后的第一个区块中运行，空闲网络可能会使其延迟。

要让验证节点为到期的计划产生区块，在注册触发器时设置元数据键 `native_progress_attempts`。其值为 1 到 1,024 之间的整数：

- 无论操作成功还是失败，每次运行都会使用一次尝试。
- 降至零时，触发器仍保持注册，但会再次等待其他工作。
- 之后无法更改或补充该值。要获得更多尝试次数，重新注册触发器。
- 触发器自身的操作不能注册带有此键的触发器。

一个网络最多保留 4,096 个时间触发器。

## 重复执行 {#repetition}

`Repeats::Indefinitely` 使触发器保持活动状态，直到将其注销。

`Repeats::Exactly(n)` 允许触发器触发固定的次数。Iroha 会在最后一次运行后移除该触发器。在此之前，触发器的授权账户或具有 `CanModifyTrigger` 的账户可以使用 [`Mint` 和 `Burn`](/zh-hans/blockchain/instructions.md#mint-burn) 增加或减少重复次数。之后，如果仍需要该触发器，则重新注册。

## 暂停触发器 {#pausing-a-trigger}

将元数据键 `__enabled` 设置为 `false`，可以停止触发器而不移除它。将其设置为 `true` 或移除该键，即可恢复。CLI 为这两种操作各提供一个命令：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## 授权账户与权限 {#authority-and-permissions}

触发器的授权账户是用于调用可执行内容的账户。对于长期存在的时间触发器、流水线触发器和按调用触发器，使用专用的技术账户，使所需权限明确，并与运维人员的个人账户隔离。数据触发器的授权账户必须拥有触发器所监视的对象。

授权账户需要具备可执行指令或合约调用所需的权限。账户可以注册以自身为授权账户的触发器。要注册以另一个账户为授权账户的触发器，则需要 `CanRegisterTrigger`。只有触发器的授权账户或具有 `CanExecuteTrigger` 的账户，才能执行按调用触发器。

### 数据触发器的范围与容量 {#data-trigger-scope-and-capacity}

普通的数据触发器必须将其过滤器绑定到由触发器授权账户拥有的一个确切主体。账户过滤器必须指定该确切账户。资产定义、域、NFT、RWA 和触发器过滤器同样必须指定由该授权账户拥有的确切实体。债券过滤器需要债券资产定义的所有者。资产过滤器需要持有余额的账户，或其资产定义的所有者。`Any`、未绑定的匹配器、不属于自己的主体，以及系统或治理事件系列，都不属于普通的账户范围触发器。

只有议会才能授予 `CanRegisterGlobalDataTrigger`。该授权直接存储在一个确切的账户上，指定的也是同一个确切的触发器授权账户，并且可以通过同样的议会生命周期撤销。它不能通过角色继承，并且当一个账户为另一个授权账户注册触发器时，它不会免除 `CanRegisterTrigger` 的要求。

共识允许每个授权账户最多拥有 64 个数据触发器，全局最多 4,096 个数据触发器。确切主体索引和事件系列索引按规范标识符顺序选出候选触发器。一笔源交易最多可以引发 256 次数据触发器触发，包括级联触发。触发器链的深度最多可以达到 `smart_contract.execution_depth` 参数的值，默认为 3。每次索引过滤器检查、触发、原生指令和 VM 指令都消耗同一份区块 gas 预算。

触发器的执行与发出匹配事件的交易构成一个原子整体。如果获得授权的触发器失败、超出其触发次数限制或执行深度限制，或者耗尽 gas，Iroha 会同时回滚触发器的效果和源交易。

## 重试策略 {#retry-policy}

时间触发器可以选择启用重试策略。重试策略设置：

- `max_retries`：首次触发失败后允许的重试次数
- `retry_after_ms`：Iroha 等待多长时间后才可以进行重试

只有按计划运行的时间触发器才接受重试策略。重试预算耗尽时，触发器会被注销。

## 查询 {#queries}

使用触发器查询来检查触发器状态：

- [`FindTriggers`](/zh-hans/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/zh-hans/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/zh-hans/reference/queries.md#triggers-contracts-transactions-and-blocks)

相关内容：

- [事件触发器示例](/zh-hans/blockchain/trigger-examples.md)
- [事件](/zh-hans/blockchain/events.md)
- [指令](/zh-hans/blockchain/instructions.md)
- [权限](/zh-hans/blockchain/permissions.md)
