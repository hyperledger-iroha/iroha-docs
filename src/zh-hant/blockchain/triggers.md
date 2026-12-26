---
translation_locale: zh-hant
translation_source: /blockchain/triggers.md
translation_source_hash: 5c38d563f11e5b4845ac3e004b598f197372fa77b280d4cff0fa85b82703d5f8
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 觸發器 {#triggers}

觸發器會將事件篩選器與可執行的動作繫結。當事件符合觸發器的篩選器時，Iroha 會在區塊執行過程中評估觸發器動作。

<FlowScene name="trigger">

1. 交易變更帳本，而該變更會產生事件。
2. Iroha 將該事件與每個觸發器的篩選條件進行比較。
3. 相符的觸發器以自己的授權主體啟動其動作。
4. 該動作會在同一個區塊中變更世界狀態。

</FlowScene>

## 結構 {#structure}

已註冊的 `Trigger` 包含：

- `id`：封裝 `Name` 的 `TriggerId`
- `action`：可執行內容、授權主體、篩選器、重複政策、重試政策與中繼資料

動作包含：

- `executable`：`Instructions`、`ContractCall`、`Ivm` 或 `Batch`
- `repeats`：`Indefinitely` 或 `Exactly(n)`
- `authority`：叫用可執行內容的帳戶
- `filter`：`EventFilterBox`
- `retry_policy`：已排程時間觸發器的選用重試行為
- `metadata`：任意的觸發器中繼資料

`Batch` 是由指令與合約呼叫組成的有序清單，全部一起成功或失敗。`ContractCall` 無法攜帶固定引數：所呼叫的進入點會從引發觸發器的事件中取得引數。資料模型還定義了 `IvmProved`，但註冊觸發器時會拒絕它。

## 事件篩選器 {#event-filters}

觸發器條件使用與訂閱相同的事件篩選模型。事件篩選條件決定觸發器的種類：

| 觸發器種類 | 篩選條件 | 執行時機 |
| --- | --- | --- |
| 資料 | `Data` | 在變更相符帳本物件的交易之內。 |
| 呼叫式 | `ExecuteTrigger` | 在送出 [`ExecuteTrigger`](/zh-hant/blockchain/instructions.md#executetrigger) 指令的交易之內。 |
| 時間 | `Time` | 在每個區塊中執行一次（`PreCommit`），或依排程執行。 |
| 管線 | `Pipeline` | 當交易獲核准或遭拒絕，或區塊獲核准時。 |

您可以訂閱觸發器完成事件，但觸發器不能將其用作篩選條件。時間觸發器與管線觸發器不會對註冊它們的區塊做出反應。

建議使用符合工作流程需求的最窄篩選條件。廣泛的篩選器適合用於診斷，但會增加區塊執行期間的工作量。

篩選條件的各個類別請參閱[篩選條件](/zh-hant/blockchain/filters.md)。

## 時間觸發器 {#time-triggers}

時間觸發器使用時間事件篩選條件。當世界狀態檢視達到相符的時間條件時，Iroha 會以觸發器的授權主體執行觸發器動作。排程具有開始時間與選用的週期。如果沒有週期，觸發器就只會執行一次。依排程執行的時間觸發器可以使用下述的重試政策。

### 閒置網路上的排程 {#schedules-on-an-idle-network}

沒有工作時，Iroha 不會產生區塊。因此在預設情況下，排程的觸發器會在其排定時間之後的第一個區塊中執行，而閒置的網路可能會使其延遲。

若要讓驗證節點為已到執行時間的排程產生區塊，請在註冊觸發器時設定中繼資料鍵 `native_progress_attempts`。其值為 1 至 1,024 的整數：

- 每次執行都會用掉一次嘗試，無論動作成功或失敗。
- 減至零時，觸發器仍保持註冊，但會再次等待其他工作。
- 之後無法變更或補充該值。若要取得更多嘗試次數，請重新註冊觸發器。
- 觸發器自身的動作無法註冊帶有此鍵的觸發器。

一個網路最多保留 4,096 個時間觸發器。

## 重複次數 {#repetition}

`Repeats::Indefinitely` 會讓觸發器保持作用中，直到取消註冊為止。

`Repeats::Exactly(n)` 允許觸發器觸發固定的次數。Iroha 會在最後一次執行後移除觸發器。在此之前，觸發器的授權主體或具有 `CanModifyTrigger` 的帳戶，可以使用 [`Mint` 與 `Burn`](/zh-hant/blockchain/instructions.md#mint-burn) 增加或減少重複次數。之後如果仍需要該觸發器，請重新註冊。

## 暫停觸發器 {#pausing-a-trigger}

將中繼資料鍵 `__enabled` 設為 `false`，即可停止觸發器而不將其移除。將其設為 `true` 或移除該鍵，即可恢復。CLI 為這兩種操作各提供一個命令：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## 授權主體與權限 {#authority-and-permissions}

觸發器的授權主體是用來呼叫可執行內容的帳戶。對於長期運作的時間觸發器、管線觸發器與呼叫式觸發器，請使用專用的技術帳戶，讓所需的權限明確，並與維運人員的個人帳戶隔離。資料觸發器的授權主體必須擁有該觸發器所監看的物件。

授權主體需要可執行指令或合約呼叫所要求的權限。帳戶可以為自己的授權主體註冊觸發器。若要為其他授權主體註冊觸發器，則需要 `CanRegisterTrigger`。只有觸發器的授權主體或具有 `CanExecuteTrigger` 的帳戶，才能執行呼叫式觸發器。

### 資料觸發器的範圍與容量 {#data-trigger-scope-and-capacity}

一般的資料觸發器必須將其篩選條件繫結至由觸發器授權主體所擁有的單一確切對象。帳戶篩選條件必須指名該確切帳戶。資產定義、網域、NFT、RWA 與觸發器的篩選條件，同樣必須指名由授權主體擁有的確切實體。債券篩選條件需要該債券資產定義的擁有者。資產篩選條件則需要持有該餘額的帳戶，或其資產定義的擁有者。`Any`、未繫結的比對器、不屬於自己的對象，以及系統或治理事件類別，都不屬於一般的帳戶範圍觸發器。

只有議會可以授予 `CanRegisterGlobalDataTrigger`。該授予會直接儲存在單一確切的帳戶上，指名同一個確切的觸發器授權主體，並可透過相同的議會生命週期撤銷。它不會透過角色繼承，而且當某個帳戶為另一個授權主體註冊觸發器時，也不會免除對 `CanRegisterTrigger` 的要求。

共識允許單一授權主體最多有 64 個資料觸發器，全域則最多有 4,096 個資料觸發器。確切對象與事件類別的索引會依規範識別碼順序選出候選項目。單一起始交易最多可以引發 256 次資料觸發器觸發，包括連鎖觸發。觸發器連鎖的深度上限為 `smart_contract.execution_depth` 參數，預設為 3。每次索引篩選檢查、觸發、原生指令與 VM 指令，都會消耗同一份區塊 gas 預算。

觸發器執行與發出相符事件的交易具有原子性。如果已獲授權的觸發器失敗、超出其觸發次數或執行深度的上限，或耗盡 gas，Iroha 會將觸發器的效果與原始交易一併回復。

## 重試政策 {#retry-policy}

時間觸發器可以選用重試政策。重試政策會設定：

- `max_retries`：初次觸發失敗之後，允許重試的次數
- `retry_after_ms`：Iroha 在可以重試之前等待的時間

只有依排程執行的時間觸發器接受重試政策。重試預算用盡時，會取消註冊該觸發器。

## 查詢 {#queries}

使用觸發器查詢檢視觸發器狀態：

- [`FindTriggers`](/zh-hant/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/zh-hant/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/zh-hant/reference/queries.md#triggers-contracts-transactions-and-blocks)

另請參閱：

- [事件觸發器範例](/zh-hant/blockchain/trigger-examples.md)
- [事件](/zh-hant/blockchain/events.md)
- [指令](/zh-hant/blockchain/instructions.md)
- [權限](/zh-hant/blockchain/permissions.md)
