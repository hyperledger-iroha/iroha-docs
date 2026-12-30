---
translation_locale: zh-hans
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 触发器 {#triggers}

## 结果 {#outcome}

将一个小程序存储在账本上，稍后运行它。你将注册一个最多可运行三次的触发器，执行一次，等待 Applied 最终状态，并从已提交的区块历史记录中确认其成功完成。

## 前提条件 {#prerequisites}

- 按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络（包含 `./localnet/client.toml`），以及当前的 `iroha` CLI。
- 网络的运维密钥，用于读取完成历史记录。生成的网络将其存储在 `./localnet/runtime/operator-signer.key` 中。

账户无需特殊权限即可注册、运行和移除自己的触发器。要在 Taira 上运行本示例，使用 `taira.client.toml`，并按照第 3 步所述读取完成结果。

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## 步骤 {#steps}

### 1. 注册基于指令的触发器 {#_1-register-an-instruction-backed-trigger}

触发器包含一个操作、一个说明何时运行的过滤器、一个重复次数和一个授权账户。`--emit-instructions` 会输出命令的指令而不提交，因此可以将任何 CLI 写入用作该操作。一条日志消息可以使本示例保持简短：

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` 创建只在有人调用时才运行的触发器。其他过滤器包括 `time`（用于开始时间和可选周期）和 `data`（用于账本事件，例如账户或资产的变更）。

触发器的授权账户为操作中的指令提供授权。除非传入 `--authority`，否则它就是签名者。

### 2. 执行前检查声明 {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

在支付另一笔费用之前，确认 I105 授权主体、执行过滤器、剩余的重复次数，以及 `executable` 中编码的单一指令。

### 3. 执行并等待两层结果 {#_3-execute-and-wait-for-both-layers}

交易和触发器操作有各自的结果。`--wait` 会等待交易变为 Applied。`--trace` 还会从区块历史记录中读取触发器的完成情况，这需要运维密钥：

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

如果你不是该网络的运维人员，省略密钥和 `--trace`。在执行触发器之前，在第二个终端中启动以下命令：

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust 客户端构建同样的两条带类型的指令。此处的 `client` 是以 `authority` 中的 `AccountId` 身份签名的 `iroha::blocking::Client`：

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## 验证 {#verify}

从已提交的区块历史记录中读取完成结果，并检查减少后的重复次数：

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

至少一次完成必须报告成功。触发器必须保持活动状态，并剩余两次执行。如果提交成功，但触发器没有成功完成，则不足以作为验证。

完成后移除触发器：

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## 故障排除 {#troubleshooting}

- `Can't register trigger owned by another account` 表示 `--authority` 指定了签名者以外的账户。这需要针对指定账户的 `CanRegisterTrigger`。其他账户需要 `CanExecuteTrigger` 才能运行你的触发器，需要 `CanUnregisterTrigger` 才能移除它。
- 交易可能达到 Applied，而触发器操作报告失败。读取完成结果和错误；然后检查触发器的授权账户是否拥有每条内嵌指令所需的权限。
- 找不到触发器，表示注册被拒绝，或者你使用的是另一个网络。
- 有关运维权限的错误表示密钥文件缺失、其路径不是绝对路径，或节点不接受该密钥。
- 重复次数降为零时，网络会移除该触发器。在此之前，使用 `trigger mint --id "$TRIGGER_ID" --repetitions 3` 增加次数，或者重新注册触发器。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中按调用触发的触发器集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [固定提交版本中的事件和触发器集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [固定提交版本中的触发器指令执行](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [触发器](/zh-hans/blockchain/triggers.md)
- [触发器示例](/zh-hans/blockchain/trigger-examples.md)
- [事件](./stream-events.md)
