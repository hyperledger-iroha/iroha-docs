---
translation_locale: zh-hant
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 觸發器 {#triggers}

## 成果 {#outcome}

將一個小程式儲存在帳本上，並於稍後執行。您將註冊一個最多可執行三次的觸發器、執行一次、等待達到 Applied 的最終性，並從已提交的區塊歷史記錄中確認其成功完成。

## 先決條件 {#prerequisites}

- [啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 中產生的本機網路（包含 `./localnet/client.toml`），以及目前版本的 `iroha` CLI。
- 網路的維運人員金鑰，用於讀取完成記錄。產生的網路會將其儲存在 `./localnet/runtime/operator-signer.key`。

帳戶不需要特殊權限，就可以註冊、執行及移除自己的觸發器。若要在 Taira 上執行此範例，請使用 `taira.client.toml`，並依照步驟 3 所述讀取完成記錄。

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## 步驟 {#steps}

### 1. 註冊由指令支援的觸發器 {#_1-register-an-instruction-backed-trigger}

觸發器包含一個動作、一個指明何時執行的篩選條件、一個重複次數，以及一個授權主體。`--emit-instructions` 會印出命令的指令而不送出，因此您可以將任何 CLI 寫入操作作為動作。為了保持簡短，此範例使用一則日誌訊息：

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

`--filter execute` 會建立只有在有人呼叫時才執行的觸發器。其他篩選條件包括 `time`（用於開始時間與選用的週期）與 `data`（用於帳本事件，例如帳戶或資產的變更）。

觸發器的授權主體會授權動作中的指令。除非您傳入 `--authority`，否則授權主體就是簽署者。

### 2. 在執行前檢視宣告 {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

在支付另一筆費用之前，確認 I105 授權主體、執行篩選器、剩餘的重複次數，以及 `executable` 中編碼的單一指令。

### 3. 執行並等待兩個層級的結果 {#_3-execute-and-wait-for-both-layers}

交易與觸發器動作各有不同的結果。`--wait` 會等待直到交易成為 Applied。`--trace` 還會從區塊歷史記錄讀取觸發器的完成情況，這需要維運人員金鑰：

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

如果您不是該網路的維運人員，請省略金鑰與 `--trace`。執行觸發器之前，先在第二個終端機中啟動此命令：

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust 用戶端會建構相同的兩個具型別指令。其中 `client` 是以 `authority` 中的 `AccountId` 身分簽署的 `iroha::blocking::Client`：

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

## 驗證 {#verify}

從已提交的區塊歷史記錄讀取完成情況，並檢視遞減後的重複次數：

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

至少必須有一筆完成記錄回報成功。觸發器必須維持啟用，且剩餘兩次執行。送出成功但觸發器沒有成功完成，並不足以作為驗證。

完成後移除觸發器：

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## 疑難排解 {#troubleshooting}

- `Can't register trigger owned by another account` 表示 `--authority` 指定了簽署者以外的帳戶。這需要所指定帳戶的 `CanRegisterTrigger`。其他帳戶需要 `CanExecuteTrigger` 才能執行您的觸發器，並需要 `CanUnregisterTrigger` 才能移除它。
- 交易可能達到 Applied，而觸發器動作卻回報失敗。請讀取完成結果與錯誤，然後針對每個內嵌指令檢查觸發器授權主體的權限。
- 找不到觸發器，表示註冊遭到拒絕，或您使用的是另一個網路。
- 與維運人員權限有關的錯誤，表示金鑰檔案不存在、其路徑不是絕對路徑，或節點不接受該金鑰。
- 當重複次數減至零時，網路會移除觸發器。應在此之前使用 `trigger mint --id "$TRIGGER_ID" --repetitions 3` 增加次數，或重新註冊觸發器。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的呼叫式觸發器整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [固定提交中的事件與觸發器整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [固定提交中的觸發器指令執行](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [觸發器](/zh-hant/blockchain/triggers.md)
- [觸發器範例](/zh-hant/blockchain/trigger-examples.md)
- [事件](./stream-events.md)
