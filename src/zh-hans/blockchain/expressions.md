---
translation_locale: zh-hans
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 表达式、条件与逻辑 {#expressions-conditionals-logic}

[Iroha 特殊指令](./instructions.md)包含的是确切的值，而不是表达式。一条 `Transfer` 指明一个来源、一个目标和一个金额，要么成功，要么失败。如果需要进行计算、判断条件或根据账本状态作出决定，从本页的工具中选择一种。

| 你想要 | 使用 |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 运行多个步骤，使其全部应用或全部不应用 | 一笔包含多条指令的交易，或 `Batch` |
| 在链上计算值或执行分支 | 用 Kotodama 编写的[智能合约](./smart-contracts.md) |
| 在发生某件事时作出反应 | 带有[事件过滤器](./filters.md)的[触发器](./triggers.md) |
| 在满足条件之前锁定资产 | [原生资产托管](./escrow.md) |
| 只允许特定账户执行某项操作 | [权限与角色](./permissions.md) |
| 根据账本之外的数据作出决定 | 在应用中计算，然后提交包含确切值的指令 |

## 无需合约的条件 {#conditions-without-a-contract}

指令会检查自身的前提条件。对不存在的资产定义执行 `Mint` 会失败，`Transfer` 的金额超过余额时也会失败。一条指令失败会导致整笔交易被拒绝，因此应将相互依赖的指令放在同一笔交易中。

不要在通过[查询](./queries.md)读取状态后就假定它保持不变。在你的交易运行之前，另一笔交易可能会更改它。应让指令或合约在执行时检查条件。

## 合约中的条件 {#conditions-in-a-contract}

Kotodama 提供算术运算符、比较运算符、逻辑运算符、`if` 和循环。以下合约为每杯咖啡返回 10 个积分，并拒绝对负数计数：

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` 是只读入口点：任何人都可以调用它，而且它不会更改任何内容。每个验证节点都使用相同的输入运行相同的字节码，因此都会得到相同的结果。关于如何编译、部署和调用合约，参见[智能合约](./smart-contracts.md)。
