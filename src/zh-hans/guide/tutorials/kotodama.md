---
translation_locale: zh-hans
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Kotodama 语言之旅 {#kotodama-language-tour}

Kotodama 将 `.ko` 源代码编译为面向 Iroha 虚拟机（IVM）的 `.to` 字节码。`seiyaku` 是一个已部署的合约，具有命名的公共入口点、持久状态和明确的访问规则。`module` 包含可复用的源代码声明，包可以将其导出。

单个源文件请使用 `koto` 编译器，包含 `Musubi.toml`、依赖和多个目标的项目请使用 [Musubi](./musubi.md)。请从同一源码修订版本构建编译器、SDK 和节点，使它们的 ABI V1 和 gas 规则保持一致。在 Iroha 检出目录中，可以通过 `cargo run -p kotodama_toolchain --bin koto --` 运行编译器，或者像下文命令所假定的那样，将构建好的 `koto` 二进制文件放入 `PATH`。

## 完整的合约 {#a-complete-contract}

保存为 `counter.ko`:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

检查、格式化、编译并查看其公共接口：

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

默认构建配置为 `dev`，输出位于 `target/kotodama/dev` 下：`counter.to`、`counter.manifest.json`，以及包含源映射在内的、以哈希为键的附属文件。`.to` 制品绑定节点所接纳的接口。其清单和源映射使工具能够针对该确切制品编码调用并解释失败原因。

已部署的实例在其 `hajimari` 钩子完成之前一直处于待定状态；运行该钩子的账户需要适用于部署地址和该钩子确切选择器的 [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) 权限。实例的当前账户所有者可以针对已部署地址，将 `Increment` 作为 `CanUseContractPermission` 授予可以调用 `increment` 的账户。已取得这项授权的账户也可以将它授予其他账户。任何人都可以调用 `current`，因为其声明明确写有 `authorize(anyone)`。针对一个已部署地址的授权不会开放另一个地址，即使两者运行完全相同的字节码。

## 品牌关键字 {#the-branded-keywords}

每对罗马字和汉字写法都是同一个关键字。可以自由混用这两种拼写；格式化会保留您所写的拼写。

| 罗马字 | 汉字 | 在合约中的含义 |
| ---------- | -------- | ------------------------------- |
| `seiyaku`  | `誓約`   | 合约声明 |
| `kotoage`  | `言挙げ` | 公共变更入口点 |
|`hajimari`|`始まり`| 首次激活合约时执行的生命周期钩子         |
| `kaizen`   | `改善`   | 替换代码时的迁移钩子 |

公开读取请使用 `view fn`，私有辅助函数请使用 `fn`。视图的纯度会贯穿辅助函数调用进行检查。生命周期钩子使用由运行时控制的授权，在源代码中没有 `authorize` 子句。

编辑器会解释这两种拼写。终端也提供相同的术语表：

```sh
koto explain kotoage
koto explain 言挙げ
```

## 声明与调用 {#declarations-and-calls}

声明将类型放在前面：`int amount`。调用使用参数声明的标签来指定实参：`amount: 30`。私有函数调用也接受位置参数；调用其他合约则要求提供每个标签。授权子句位于返回类型之前，例如 `authorize(anyone) -> int`。

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` 创建不可变绑定；`var` 允许赋值。更新从状态读取的本地记录不会自动保存它。请将更新后的记录写回其标量状态槽或 `StateMap` 条目。

`int` 用于经过检查的整数，`decimal` 用于有符号十进制值，`quantity` 用于非负数量。算术运算绝不会静默回绕或切换为浮点数。`int` 除法会向零截断。精确结果无法表示的 `decimal` 或 `quantity` 除法会以带类型的数值故障终止；当舍入属于应用规则的一部分时，请使用显式的舍入操作。在 JSON API 边界上，这些数值为十进制字符串。

## 名义枚举 {#nominal-enums}

有限的应用值请使用普通 `enum`。每个变体都有显式的非零代码；声明顺序不决定其身份。匹配表达式必须对每个变体恰好覆盖一次。

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

来自不同声明的类型即使变体名称和代码相同，也保持相互区分。枚举值可以出现在记录、可选值、结果、有界列表和存储状态中。JSON 调用使用确切的变体名称，例如 `{"status":"Paused"}`，并拒绝数值代码或限定的源代码表达式。已签名的清单在 `enum_types` 中记录普通枚举；应用错误有其单独的目录。

## 缺失值与应用错误 {#missing-values-and-application-errors}

`Option<T>` 使值的缺失变得明确。`StateMap.get(key)` 返回一个可选值；请根据应用规则使用匹配表达式、显式默认值或 `.expect(Error::Variant)`。`Option::none` 与存在的单元值不同。`.unwrap_or(value)` 的默认参数会被立即求值；`.expect(error)` 仅在失败时才对其错误表达式求值。

`error enum` 使用显式的非零代码声明名义应用失败。`require(condition, Error::Variant)` 会在条件为假时中止。拒绝会标识确切的错误类型和变体。`Result<T, E>` 使入口点能够返回可恢复的应用错误。其错误载荷可以是任何受支持的值类型，包括普通枚举。使用 `require` 或 `.expect` 触发拒绝需要一个 `error enum` 变体。

从公共变更中返回外层 `Result::err` 会回滚该次调用的状态和已排队的效果，包括成功的嵌套调用。错误值、已消耗的 gas 和读取依赖会保留。嵌套在另一个返回值中的 `Result` 只是普通数据。私有辅助函数保留普通的值语义。

## 授权与保管 {#authority-and-custody}

入口点权限控制谁可以调用该入口点。账本操作还会针对正在执行的合约主体检查各自的权限。授予 `Increment` 并不会授予转移资金或更改他人元数据的权限。

`context::authority()` 标识直接调用方。在嵌套合约调用中，它是发起调用的合约的主体。使用 `context::seiyaku_subject()` 获取当前合约自身的主体。运行时会拒绝对已处于活动状态的合约地址发起调用（包括视图），并将嵌套深度限制为 32 层调用。

应用角色请使用已声明的实例权限。当应用需要共享的链权限时，显式的 `import permission` 会绑定该权限；任意字符串并不是授权策略。

## 带类型的合约调用与事件 {#typed-contract-calls-and-events}

导入您打算调用的合约的完整 `.to` 制品。导入路径相对于源文件，并保留在其所属包的源代码清单中。例如，在源文件旁边保存 `pool.to` 后，在发起调用的 `seiyaku` 内声明 `import seiyaku "pool.to" as Pool;`。在变更函数内部，绑定地址并调用导入的方法：

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

编译器会根据该已接纳的制品检查方法名、标签、参数类型和返回类型。在运行时，地址必须解析到相同的代码哈希和入口点。因此，替换被调用方的代码后，需要针对其新制品重新构建调用方。该引用是不透明的；请使用其已接纳的方法，而不是无类型的选择器或 JSON 载荷。

视图可以调用另一个视图。变更入口点可以调用视图或变更。每次嵌套调用都会执行被调用方的生命周期和权限规则。用户类型在跨越边界时保留其完整的名义身份。对于由 `Pool` 自身声明的公共类型，请使用 `Pool::Receipt`；对于由其 `Data` 模块声明的无歧义公共类型，请使用 `Pool::Data::Receipt`。对于相互冲突的依赖版本，请显式绑定确切的身份：

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

上面的计数器声明了 `Incremented`，并在成功更新后发出该事件。已签名的接口固定了事件模式。每次已提交的事件发出都会按发出顺序记录合约地址、代码哈希、入口点、调用方以及与模式绑定的载荷。失败或已回滚的调用不会发布其任何事件。

## 测试合约 {#test-the-contract}

将以下内容保存为 `counter.ko` 旁边的 `counter.test.ko`：

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

测试参数是普通的带类型值：`step: 3` 是一个整数，游标或名义记录在调用过程中保持其类型。编译器会在执行测试之前拒绝缺失、多余、类型错误或拼写错误的参数。测试模块中的私有辅助函数也可以调用 `test::` 内置函数，因此可以共享准备逻辑；合约自身的辅助函数则不能。

每个测试都从其自己的测试数据环境开始。`actor("owner")` 根据其别名和所选链判别符确定性地派生一个测试账户。这些账户是本地测试数据。激活是显式的：在 `hajimari` 完成之前的普通调用会报告生命周期拒绝。测试报告包含 gas 和周期计数以及源代码位置。失败的 `test::assert_eq` 在能够渲染时还会报告实际值和预期值。跟踪会显示已更改的寄存器和语句位置，包括内联后的辅助函数来源。

测试数据控制项如下：

| 操作 | 用途 |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | 注册一个确定性或显式标识的测试参与者。 |
| `caller(account)` | 选择初始调用方；也接受参与者别名。 |
| `register_account(account)` | 预置一个规范账户身份。 |
| `register_account_alias(alias, account[, dataspace])` | 将别名绑定到账户，必要时创建其测试数据账户。 |
| `register_domain(domain)` | 预置一个域。 |
| `register_asset_definition(asset_definition[, mintability])` | 预置一个资产定义。 |
|`set_balance(account, asset_definition, amount)`| 在测试数据配置中为账户提供资金。                                               |
| `set_account_metadata(account, key, value)` | 预置账户元数据。 |
| `grant_permission([account,] permission)` | 向账户或初始调用方授予账本权限。 |
| `grant_seiyaku_permission(account, permission)` | 授予目标实例的一项已声明权限。 |
| `grant_seiyaku_lifecycle_permission(account, hook)` | 授予对一个已声明生命周期钩子的访问权限。 |
| `grant_seiyaku_effect_permission(permission)` | 向目标合约主体授予一项账本权限。 |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | 允许目标主体转移该资产余额；对于全局余额，省略 `dataspace`。 |
| `state_set(path, value)` | 在目标实例下预置一个已编码的持久值。 |
| `upgrade_from("previous.to")` | 验证预置的先前状态，并将当前目标暂存为替换代码。 |
| `vrf_epoch_seed(epoch, seed)` | 为一个确切纪元预置 32 字节的 VRF 种子；未预置的纪元保持缺失。 |
| `public_input(name, value)` | 提供一个已编码的公共输入封装。 |

对于迁移测试，请在 `upgrade_from` 之前预置旧的标量值，并将先前的完整制品纳入测试的源代码清单。然后对替换代码调用 `kaizen`。不兼容的存储模式会被拒绝；失败的迁移会保留待处理的转换并回滚其效果，因此测试可以检查修正后的重试。

## 持久变更与诊断 {#durable-changes-and-diagnostics}

替换代码会保留已存储的状态。升级检查会拒绝被删除或更改类型的存储字段。新增的映射从空开始；新增的标量状态需要 `kaizen` 和一个有效的初始化值，迁移才能完成。失败的迁移会使转换保持待处理状态，以便重试。在部署之前，请将替换代码与先前的完整制品进行对照检查：

```sh
koto build --upgrade-from previous.to counter.ko
```

编译器会报告诊断代码及其源代码范围，并在有可用修复时一并给出。使用 `koto explain CODE` 获取解释。LSP 诊断、命令行检查和测试编译共享同一个编译器。

运行时故障带有封闭的故障类型、代码哈希、入口点身份和执行位置。匹配的源映射会将指令偏移解析到源代码。嵌套失败会保留发起合约的位置。名义应用拒绝与 VM 故障保持区分。

规范性参考是固定版本的 [Kotodama V1 语言规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md)；`koto --help` 和 `koto <command> --help` 会列出所有选项。接下来请继续阅读 [Musubi 包](./musubi.md)、[确定性与随机性教程](./randomness.md)和[智能合约生命周期](../../blockchain/smart-contracts.md)。
