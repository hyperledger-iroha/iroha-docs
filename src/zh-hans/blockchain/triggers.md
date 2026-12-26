---
translation_locale: zh-hans
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# 触发器 {#triggers}

触发器将事件过滤器绑定到可执行的操作. 当事件与触发器的过滤器匹配时, Iroha 将触发器操作作为区块执行的一部分进行评估.

## 结构 {#structure}

已注册的 `Trigger` 包含:

- `id`：封装 `Name` 的 `TriggerId`
- `action`:可执行,授权主体,过滤器,重复政策,重新尝试政策和元数据

该行动包括:

- `executable`: `Instructions`,`ContractCall`, `Ivm`或 `IvmProved`
- `repeats`: `Indefinitely`或`Exactly(n)`
- `authority`:指引可执行的账户
- `filter`:一个 `EventFilterBox`
- `retry_policy`:规定的时间触发器的可选重新试验行为
- `metadata`:任意的触发器元数据

## 事件过滤器 {#event-filters}

触发器条件使用与订阅相同的事件过滤模型.最高级事件过滤器可以匹配:

- 管道事件
- 数据事件
- 时间事件
- 触发执行事件
- 触发完成事件

最适合工作流程的最小过滤器. 宽过滤器对于诊断有用,但它们在区块执行过程中增加工作.

目前的过滤器家庭见 [过滤器](/zh-hans/blockchain/filters.md).

## 时间触发器 {#time-triggers}

时间触发器使用时间事件过滤器.当世界状态视图达到匹配的时间条件时, Iroha 会在触发器权限下执行触发器操作.时间触发程序是可以使用下面描述的重试政策的触发器类型.

## 重复 {#repetition}

`Repeats::Indefinitely`将触发器保持活跃,直到它没有注册.

`Repeats::Exactly(n)` 允许 trigger 触发固定次数。次数用尽后，如果仍需要相同行为，请注册新的 trigger。

## 授权主体和许可证 {#authority-and-permissions}

触发器 authority 是调用 executable 时使用的账户。对于长期运行的触发器，请使用专用技术账户，使所需权限明确，并与运营人员的个人账户隔离。

授权主体需要具备执行指令或合约调用所要求的权限。在创世之外，直接为另一个授权主体执行 `Register::trigger` 需要 `CanRegisterTrigger { authority }`。合约激活可以在合约自身的已注册主体下注册清单触发器。

### 数据触发器的范围和容量 {#data-trigger-scope-and-capacity}

数据触发器的过滤器必须限定在其授权主体所拥有的对象之内：

- `Account` 过滤器必须指定授权主体自己的账户
- `Domain`、`AssetDefinition`、`Nft` 或 `Rwa` 过滤器必须指定一个由该授权主体拥有的域、资产定义、NFT 或 RWA
- `Trigger` 过滤器必须指定一个具有相同授权主体的触发器
- `Bond` 过滤器必须指定一个由该授权主体拥有的资产定义
- `Asset` 过滤器必须至少约束资产、其资产定义、转账的来源账户或目标账户中的一项，且每项约束都必须属于该授权主体：账户为该授权主体的资产 ID、其拥有的资产定义，或其自己的账户

其他所有数据过滤器都要求触发器授权主体持有 `CanRegisterGlobalDataTrigger { authority }`。这包括 `Any`、没有对象匹配器的过滤器、指定了授权主体并不拥有的对象的过滤器，以及其他事件族，例如 `Peer`、`Role`、`Configuration`、`RuntimeUpgrade` 和 `Governance`。Iroha 直接根据注册账户自身的权限检查此权限，因此角色无法赋予该权限。议会通过由已质押保证金的公民提交的 `ProposeGlobalDataTriggerPermissionGovernance` 提案，为单个账户授予或撤销该权限；创世必须先授予该权限，才能注册此类触发器。在创世之外，直接为另一个授权主体注册触发器仍需要 `CanRegisterTrigger`。

每当触发器即将触发时，Iroha 都会重新检查其范围。所属范围触发器的授权主体不再拥有该对象期间，该触发器会被跳过；注册账户缺少该权限期间，全局触发器会被跳过。

Iroha 允许每个触发器授权主体最多拥有 64 个数据触发器，总数最多 4,096 个。对于每个数据事件，它会在一个以确切对象和事件族为键的索引中查找候选触发器，并按触发器 ID 顺序对其求值；正在触发的触发器所发出的事件，会以深度优先方式在下一个候选触发器之前处理。一笔交易最多可以触发数据触发器 256 次（包括级联触发），嵌套深度受智能合约 `execution_depth` 参数限制。索引扫描、过滤器检查、触发，以及触发器主体的指令和 IVM 执行，都会消耗共享的区块 gas 预算。

数据触发器级联与发出该事件的交易、时间触发器触发或管道触发器触发保持原子性。如果某个触发器失败、超出触发次数或深度限制，或耗尽 gas 预算，Iroha 会将该级联连同其起源一起回滚。

## 重试策略 {#retry-policy}

时间触发器可以选择启用重试策略。重试策略包含：

- `max_retries`：首次触发失败后允许的重试次数
- `retry_after_ms`：Iroha 在下一次重试符合执行条件前等待的时间

重试次数耗尽后，系统会注销该触发器。

## 查询 {#queries}

使用当前的触发器查询检查触发状态:

- [`FindTriggers`](/zh-hans/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/zh-hans/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/zh-hans/reference/queries.md#triggers-contracts-transactions-and-blocks)

此外,请参见:

- [事件触发器示例](/zh-hans/blockchain/trigger-examples.md)
- [事件](/zh-hans/blockchain/events.md)
- [指示](/zh-hans/blockchain/instructions.md)
- [许可证](/zh-hans/blockchain/permissions.md)
