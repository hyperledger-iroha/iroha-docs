---
translation_locale: zh-hans
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# 智能合同 {#smart-contracts}

Iroha 交易执行`Executable`的有效载荷.目前的数据模型支持:

- `Executable::Instructions`:一个顺序的 Iroha 特殊指令集
- `Executable::ContractCall`:向部署的合同实例进行附属参考调用
- `Executable::Ivm`:Iroha VM 字节码
- `Executable::IvmProved`:Iroha VM 字节码,具有预先计算的指令覆盖和证明承诺.

Kotodama 是 Iroha 一个高层级的智能合同语言 `.ko` 源文件编译到确定性 IVM 通常存储的字节码 `.to` 用于部署的构件. Kotodama 目标 IVM 没有针对性 RISC-V 或 WebAssembly.

每条编译器诊断都有一个稳定的代码，详见 [Kotodama 诊断](/zh-hans/reference/kotodama-diagnostics.md)参考。

第一个版本仅支持 ABI 版本 1. 系统调用和指针-ABI 政策是通过录取和执行执行的无条件 V1 合同;没有替代运行模式.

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

## 什么时候使用智能合同 {#when-to-use-smart-contracts}

在交易可以直接表达时,使用正常指令:

- 登记或撤销物件
- 铸造、销毁或转移资产
- 更新的元数据
- 授予或撤销许可证
- 执行触发器
- 设置链上参数

使用智能合同,当交易需要包装逻辑时难以将其表达为静态指令序列,或者如果部署的合约实例应该通过参考调用.

## IVM 执行式 {#ivm-executables}

`Executable::Ivm`载有原始的 IVM 字节码.节点执行该字节码在连锁配置的运行时限制内.保持字节码小和确定性;合同是交易执行的一部分,因此影响共识.

`Executable::IvmProved` 适用于检测载体流,它载有:

- IVM 字节码
- 一个确定性指令覆盖
- 执行事件承诺
- gas政策承诺

证明将重叠链接到执行的字节码. 根据管道政策,验证人员可以作为额外的安全检查来验证证明和重播执行.

## IVM 系统调用 {#ivm-syscalls}

IVM 字节码通过编号的系统调用来调用宿主环境。以下 ABI 版本 1 的系统调用由固定版本的 Iroha 源码生成。

::: details ABI 版本 1 的系统调用

```generated-reference
ivm-syscalls
```

:::

## 部署的合同调用 {#deployed-contract-calls}

`Executable::ContractCall`通过地址调用部署的合同实例. 在合同代码被单独注册时,使用此指令,并且交易应以引用方式调用它,而不是每次携带字节代码.

## 合同使用周期和所有权 {#contract-lifecycle-and-ownership}

每个已部署地址都会保留一条 `ContractLifecycleControlV1` 记录，即使合约处于非活动状态也是如此。该记录包含不可变的首次部署来源、当前和待定所有者、任何可撤销的议会委托、活动代码哈希、非零的比较并交换修订号，以及任何保留的紧急冻结。直接部署会使部署账户成为所有者，并将其记录为部署来源。议会部署会使议会成为所有者，并将其提议者、提案内容 ID 和成功的治理尝试 ID 记录为来源。

向受保护命名空间进行原始部署会被拒绝。该命名空间中的地址只能通过经认证的议会部署路径创建。

生命周期所有者可以是一个账户，也可以是议会。账户所有者使用 `OfferContractOwnership`，并可通过 `CancelContractOwnershipOffer` 撤回要约。议会所有者使用经认证的 `OfferOwnership` 和 `CancelOwnershipOffer` 操作。待定账户通过 `AcceptContractOwnership` 接受要约，待定的议会则通过经认证的 `AcceptParliamentOwnership` 接受。接受要约会清除任何议会委托。账户在拥有合约或作为未完成要约中的待定所有者期间，不能被注销。

账户所有者可以允许议会激活或停用合约，之后也可以撤销该委托，但委托绝不允许议会转移所有权或更改委托。由议会拥有的变更以及议会的接受操作，均通过经认证的治理效果实施。

原始 `ActivateContractInstance` 和 `DeactivateContractInstance` 指令仅供当前账户所有者使用。它们必须携带记录中完全匹配的 `expected_revision`；过时或为零的修订版会以失败关闭方式失败。原始激活无法创建生命周期记录，并且会在更改 `active_code_hash` 前验证已注册的工件、清单和 ABI。停用会清除活动代码哈希，但保留所有权和来源。每次成功的生命周期转换都会推进修订版并发出完整的转换后状态。

激活也可以在一个清单声明的生命周期子中进行. `EntryPointKind::Hajimari` 进入点 (`hajimari`/`始まり`) 阶段 `Hajimari`. 重新将一个活跃地址转换为其表包含一个 `EntryPointKind::Kaizen` 进入点 (`kaizen`/`改善`) 阶段 `Kaizen`. 约束力立即变化,但合同还没有完成: `Kotoage` 和 `View` 调用被拒绝直到确切的阶段式子成功.另一个激活也被拒绝,而子还在等待.

在同一合约地址和新代码哈希上，通过 `Executable::ContractCall` 调用分阶段的钩子，使用准确的 `hajimari` 或 `kaizen` 入口点以及其清单声明的参数。调用方必须持有针对该钩子、按地址和选择器限定作用域的 `CanInvokeContractEntrypoint` 权限；仅凭所有权不足以授权该调用。当前的账户生命周期所有者、该确切权限的持有者、智能合约代码管理者或创世均可授予该权限。待处理标记包含由运行时生成的确定性 `transition_id` 和新的 `code_hash`；`Kaizen` 标记还包含 `previous_code_hash`。客户端既不计算也不提交 `transition_id`。钩子成功时会原子地消耗该标记，钩子失败时标记则保持待处理状态，以便稍后重试。

紧急级别的议会提案在绑定当前修订号、代码哈希和非零事件摘要时，可以施加最长 3,600 个区块的冻结。其政策陪审团证书需要获得至少三分之二原始席位的赞成票。冻结不会更改代码、所有权或委托。从施加高度起直至到期高度（不含到期高度），直接调用和由触发器发起的调用都会被阻止。到期会恢复执行，但不会抹除冻结。之后必须由经认证的 `CompleteEmergencyHoldRetrospective` 操作绑定确切的冻结 ID 和摘要以及非零的调查结论根，记录才会被清除；在该回顾仍未完成期间，不能施加另一次冻结。

当应用程序 API 启动时,请用 `GET /v1/gov/contracts/{contract_address}`读取保留状态.其 `found` 字段意味着存在生命周期记录,而不是地址目前具有活跃代码.

## 运营指导 {#operational-guidance}

- 保持合约的确定性.合对等节点为不应取决于本地墙钟时间,主机文件系统状态,网络调用或其他对等节点本地输入.
- 请保持 payload 精简。大型 bytecode 会增加交易大小和区块传播成本。
- 对于简单的账本更改,最喜欢输入说明.它们的审计更容易,执行也更便宜.
- 将合同升级和注册许可作为高风险的操作控制.

此外,请参见:

- [指示](/zh-hans/blockchain/instructions.md)
- [触发器](/zh-hans/blockchain/triggers.md)
- [许可证](/zh-hans/blockchain/permissions.md)
- [数据模型方案](/zh-hans/reference/data-model-schema.md)
