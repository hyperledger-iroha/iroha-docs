---
translation_locale: zh-hans
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 智能合约 {#smart-contracts}

智能合约是在 Iroha 虚拟机（IVM）上运行、并在交易中更改账本状态的程序。你可以使用 Kotodama 编写智能合约，部署它，并调用它的函数，这些函数称为*入口点*。要逐步部署和调用智能合约，参见[构建并部署智能合约](/zh-hans/cookbook/smart-contracts.md)。

<FlowScene name="contract">

1. 你将 Kotodama 源代码编译为 IVM 字节码。
2. 部署交易将字节码存储到账本上，并为其分配一个地址。
3. 客户端签署一笔交易，调用该地址上的入口点。
4. 每个验证节点都在 IVM 中运行该程序，并得到相同的状态更改。
5. 该调用报告事件，供应用程序跟踪。

</FlowScene>

一笔交易携带一个 `Executable` 载荷：

- `Executable::Instructions`：一组有序的 Iroha 特殊指令
- `Executable::ContractCall`：通过引用调用已部署的合约实例
- `Executable::Batch`：指令和合约调用的有序组合，它们一起成功或一起失败
- `Executable::Ivm`：Iroha VM 字节码

数据模型还定义了 `Executable::IvmProved`，用于附带输出证明的字节码。没有任何网络接受它：Torii 会以 `PRTRY:PROVED_EXECUTION_UNAVAILABLE` 拒绝此类交易。

Kotodama 是 Iroha 的高级智能合约语言。`.ko` 源文件会编译为确定性的 IVM 字节码，通常存储为用于部署的 `.to` 构件。Kotodama 只以 IVM 为目标，不以 RISC-V 或 WebAssembly 为目标。

每条编译器诊断都有一个稳定的代码，详见 [Kotodama 诊断](/zh-hans/reference/kotodama-diagnostics.md)参考。

IVM 是唯一的虚拟机，版本 1 是唯一的应用程序二进制接口（ABI）。ABI 定义程序可以使用的系统调用和数据格式。节点在接受程序时检查它，并在运行程序时再次检查。

## 使用记录 {#working-with-records}

将每个存储的实体保存在一条记录中。先将其读取到一个 `var` 绑定中，更新其字段，再显式地将记录存回。

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` 会以该错误拒绝缺失的值。映射条目的字段不能原地赋值，因此 `Values[id].value = ...` 会被拒绝；请改为复制记录、修改后再存回。实例作用域的 `CounterAdmin` 权限同时保护这两次写入。当前账户所有者或持有该确切权限的账户，可以将其作为 `CanUseContractPermission` 授予调用方，并指定已部署的 `contract` 地址和 `permission: "CounterAdmin"`。

## 何时使用智能合约 {#when-to-use-smart-contracts}

如果交易可以直接表达，使用普通指令：

- 注册或注销对象
- 铸造、销毁或转移资产
- 更新元数据
- 授予或撤销权限
- 执行触发器
- 设置链上参数

如果交易需要打包的逻辑，而这种逻辑难以用静态指令序列表达，或者应通过引用调用已部署的合约实例，就使用智能合约。

## IVM 可执行内容 {#ivm-executables}

`Executable::Ivm` 携带原始的 IVM 字节码。节点在为链配置的运行时限制内执行该字节码。保持字节码小巧且具有确定性；合约是交易执行的一部分，因此会影响共识。

编译后的程序以 48 字节的头部开始。它声明头部版本、执行限制、ABI 版本，以及编译该程序时所针对的 ABI 的哈希值。

<ByteLayout name="ivm">

1. 前四个字节是 `IVM` 后跟一个零字节。
2. 头部主版本号为 `1`。
3. 头部次版本号为 `1`。
4. 模式为 `00`；对于带有零知识轨迹运行的程序，模式为 `01`。
5. 周期限制适用于零知识轨迹。对于其他程序，该值为零。
6. ABI 版本为 `1`。
7. ABI 哈希值指明程序所需的确切系统调用集合。

</ByteLayout>

指令宽度为 32 位，使用 32 个 64 位通用寄存器。寄存器 `r0` 的读取值始终为零。参见[头部规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md)和 [IVM README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md)。

以下限制适用于每次运行。网络可以更改这些值：

| 限制 | 默认值 |
| --- | --- |
| Gas | 签名者在交易中设置的 gas 限额，不超过区块的 gas 限额 |
| 内存 | 1 MiB |
| 输出 | 4,096 项和 8 MiB |
| 已部署合约的字节码大小 | 16 MiB |

Gas 用于计量程序的工作量。gas 耗尽的程序会停止，其所有更改都会撤销。

## IVM 系统调用 {#ivm-syscalls}

IVM 字节码通过编号的系统调用来调用宿主环境。以下 ABI 版本 1 的系统调用由固定版本的 Iroha 源码生成。

::: details ABI 版本 1 的系统调用

```generated-reference
ivm-syscalls
```

:::

## 已部署合约的调用 {#deployed-contract-calls}

`Executable::ContractCall` 按地址调用已部署的合约实例。当合约代码已单独注册，且交易应通过引用调用它，而不是每次都携带字节码时，使用此方式。该调用指定合约地址、预期的代码哈希值、入口点及其参数。如果合约当时的代码与之不同，调用会失败。

合约地址以 `irohac` 开头。它由网络 ID、数据空间、部署者账户和部署编号派生而来，因此同一合约在每个网络上的地址都不同。

Kotodama 有四种入口点：

| 声明 | 用途 |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | 可以更改状态的公共函数 |
| `view fn` | 只读取状态的公共函数 |
| `hajimari` (`始まり`) | 首次激活后运行一次，用于设置状态 |
| `kaizen` (`改善`) | 升级后运行一次，用于迁移状态 |

每个公共函数都声明谁可以调用它。`authorize(anyone)` 允许所有账户调用。`authorize(Name)` 只允许持有该合约的 `Name` 权限的账户调用。合约所有者通过 [`CanUseContractPermission`](/zh-hans/reference/permissions.md) 授予该权限。

## 合约生命周期与所有权 {#contract-lifecycle-and-ownership}

每个已部署的地址都保留一条 `ContractLifecycleControlV1` 记录，合约处于非活动状态时也是如此。该记录包含不可变的首次部署来源信息、当前所有者和待接任所有者、任何可撤销的议会委派、活动代码哈希值、上一次处于活动状态的代码的哈希值、非零的比较并交换修订号，以及任何保留的紧急冻结。直接部署会将提交交易的账户指定为所有者，并将其记录为部署来源。议会部署将议会指定为所有者，而其提案人、提案内容 ID 和成功的治理审议流程 ID 仅作为来源信息记录。

任何已注册的账户只要支付费用，就可以注册合约构件并部署它。已配置的受保护命名空间是例外：在其中，只有经过认证的议会部署路径才能创建第一条生命周期记录。

生命周期的所有者要么是一个账户，要么是议会。账户所有权的变更先使用 `OfferContractOwnership`，再由待接任所有者使用 `AcceptContractOwnership`；当前所有者可以使用 `CancelContractOwnershipOffer` 撤回尚未接受的所有权移交。接受移交会清除任何议会委派。如果账户拥有合约，或者是某个未完成移交中的待接任所有者，则移除该账户的操作会被拒绝。

账户所有者可以允许议会升级、激活或停用合约，之后再撤销该委派。委派绝不允许议会转移所有权或更改委派本身。由议会拥有的合约的变更以及议会对所有权的接受，都通过经过认证的治理效果来实施。

原始的 `ActivateContractInstance` 和 `DeactivateContractInstance` 指令仅供当前拥有该合约的账户使用。它们必须携带该记录确切的 `expected_revision`；修订号过时或为零时一律拒绝。原始激活不能创建生命周期记录，并且会在更改 `active_code_hash` 之前验证已注册的构件、清单和 ABI。新代码必须保持合约状态可读：它不能移除或重命名现有的状态键，也不能更改其类型。如果它添加了单个值，则必须有一个 `kaizen` 钩子来设置该值。停用会清除活动代码哈希值，但保留所有权和来源信息。每次成功的生命周期转换都会使修订号递增，并发出完整的转换后状态。

激活还可以暂存一个由清单声明的生命周期钩子。如果首次激活的清单包含 `EntryPointKind::Hajimari` 入口点（`hajimari`/`始まり`），则会暂存 `Hajimari`。如果将活动地址重新绑定到清单包含 `EntryPointKind::Kaizen` 入口点（`kaizen`/`改善`）的代码，则会暂存 `Kaizen`。绑定会立即更改，但合约尚未就绪：在确切的已暂存钩子成功之前，每次 `Kotoage` 和 `View` 调用都会被拒绝。钩子处于待处理状态时，再次激活也会被拒绝。

使用 `Executable::ContractCall` 调用已暂存的钩子，合约地址不变，使用新的代码哈希值，并使用确切的 `hajimari` 或 `kaizen` 入口点及其清单声明的参数。调用方需要针对该确切地址和钩子的 `CanInvokeContractEntrypoint` 权限。拥有该合约的账户可以授予该权限，也可以授予自己。待处理标记包含由运行时生成的确定性 `transition_id` 和新的 `code_hash`；`Kaizen` 标记还包含 `previous_code_hash`。客户端既不计算也不提交 `transition_id`。钩子成功时以原子方式消耗该标记，失败时则保留该标记的待处理状态，以便之后重试。

紧急级别的议会提案只有通过完整的议会流程，并获得政策陪审团原始席位中至少三分之二的赞成票，才能施加冻结。冻结会绑定当前修订号、代码哈希值和一个非零的安全事件摘要，最长持续 3,600 个区块。它只能暂停调用和触发器执行：不能延长，也不能更改代码、所有权或委派。从施加冻结的高度开始，直到过期高度（不包括过期高度），调用和匹配的触发器执行都会被阻止。到期后会自动恢复执行，但不会清除冻结记录。之后必须通过一项经过认证的 `CompleteEmergencyHoldRetrospective` 操作，绑定确切的冻结 ID 和摘要，以及一个非零的调查结论根，才能清除该记录；在事后审查完成之前，不能施加另一次冻结。

启用应用 API 后，经过身份验证的客户端可以使用 `GET /v1/gov/contracts/{contract_address}` 读取保留的状态。其中的 `found` 字段表示存在生命周期记录，并不表示该地址当前有活动代码。

## 运维建议 {#operational-guidance}

- 保持合约的确定性。合约行为不得依赖本地挂钟时间、主机文件系统状态、网络调用或对等节点本地的其他输入。
- 保持载荷紧凑。大型字节码会增加交易大小和区块传播成本。
- 对于简单的账本变更，优先使用带类型的指令。它们更易于审计，执行成本也更低。
- 将合约所有权和钩子权限视为高风险的运维控制项。所有者可以替换合约的代码。

相关内容：

- [构建并部署智能合约](/zh-hans/cookbook/smart-contracts.md)
- [指令](/zh-hans/blockchain/instructions.md)
- [触发器](/zh-hans/blockchain/triggers.md)
- [权限](/zh-hans/blockchain/permissions.md)
- [数据模型 schema](/zh-hans/reference/data-model-schema.md)
