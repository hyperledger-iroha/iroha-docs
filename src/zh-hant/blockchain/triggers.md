---
translation_locale: zh-hant
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# 觸發器 {#triggers}

觸發器將事件過濾器繫結到可執行的操作. 當事件與觸發器的過濾器匹配時, Iroha 將觸發器操作作為區塊執行的一部分進行評估.

## 結構 {#structure}

已註冊的 `Trigger` 包含:

- `id`：封裝 `Name` 的 `TriggerId`
- `action`:可執行,授權主體,過濾器,重複政策,重新嘗試政策和後設資料

該行動包括:

- `executable`: `Instructions`,`ContractCall`, `Ivm`或 `IvmProved`
- `repeats`: `Indefinitely`或`Exactly(n)`
- `authority`:指引可執行的帳戶
- `filter`:一個 `EventFilterBox`
- `retry_policy`:規定的時間觸發器的可選重新試驗行為
- `metadata`:任意的觸發器後設資料

## 事件過濾器 {#event-filters}

觸發器條件使用與訂閱相同的事件過濾模型.最高階事件過濾器可以匹配:

- 管道事件
- 資料事件
- 時間事件
- 觸發執行事件
- 觸發完成事件

最適合工作流程的最小過濾器. 寬過濾器對於診斷有用,但它們在區塊執行過程中增加工作.

目前的過濾器家庭見 [過濾器](/zh-hant/blockchain/filters.md).

## 時間觸發器 {#time-triggers}

時間觸發器使用時間事件過濾器.當世界狀態檢視達到匹配的時間條件時, Iroha 會在觸發器許可權下執行觸發器操作.時間觸發程式是可以使用下面描述的重試政策的觸發器型別.

## 重複 {#repetition}

`Repeats::Indefinitely`將觸發器保持活躍,直到它沒有註冊.

`Repeats::Exactly(n)` 允許 trigger 觸發固定次數。次數用盡後，如果仍需要相同行為，請註冊新的 trigger。

## 授權主體和許可證 {#authority-and-permissions}

觸發器 authority 是呼叫 executable 時使用的帳戶。對於長期執行的觸發器，請使用專用技術帳戶，使所需許可權明確，並與維運人員的個人帳戶隔離。

授權主體需要具備執行指令或合約呼叫所要求的權限。在創世之外，直接為另一個授權主體執行 `Register::trigger` 需要 `CanRegisterTrigger { authority }`。合約啟用可以在合約自身的已註冊主體下註冊清單觸發器。

### 資料觸發器的範圍與容量 {#data-trigger-scope-and-capacity}

資料觸發器的過濾器必須限定在其授權主體所擁有的對象之內：

- `Account` 過濾器必須指定授權主體自己的帳戶
- `Domain`、`AssetDefinition`、`Nft` 或 `Rwa` 過濾器必須指定一個由該授權主體擁有的域、資產定義、NFT 或 RWA
- `Trigger` 過濾器必須指定一個具有相同授權主體的觸發器
- `Bond` 過濾器必須指定一個由該授權主體擁有的資產定義
- `Asset` 過濾器必須至少約束資產、其資產定義、轉帳的來源帳戶或目標帳戶中的一項，且每項約束都必須屬於該授權主體：帳戶為該授權主體的資產 ID、其擁有的資產定義，或其自己的帳戶

其他所有資料過濾器都要求觸發器授權主體持有 `CanRegisterGlobalDataTrigger { authority }`。這包括 `Any`、沒有對象匹配器的過濾器、指定了授權主體並不擁有的對象的過濾器，以及其他事件族，例如 `Peer`、`Role`、`Configuration`、`RuntimeUpgrade` 和 `Governance`。Iroha 直接根據註冊帳戶自身的權限檢查此權限，因此角色無法賦予該權限。議會透過由已質押保證金的公民提交的 `ProposeGlobalDataTriggerPermissionGovernance` 提案，為單個帳戶授予或撤銷該權限；創世必須先授予該權限，才能註冊此類觸發器。在創世之外，直接為另一個授權主體註冊觸發器仍需要 `CanRegisterTrigger`。

每當觸發器即將觸發時，Iroha 都會重新檢查其範圍。所屬範圍觸發器的授權主體不再擁有該對象期間，該觸發器會被跳過；註冊帳戶缺少該權限期間，全域觸發器會被跳過。

Iroha 允許每個觸發器授權主體最多擁有 64 個資料觸發器，總數最多 4,096 個。對於每個資料事件，它會在一個以確切對象和事件族為鍵的索引中查詢候選觸發器，並按觸發器 ID 順序對其求值；正在觸發的觸發器所發出的事件，會以深度優先方式在下一個候選觸發器之前處理。一筆交易最多可以觸發資料觸發器 256 次（包括級聯觸發），巢狀深度受智慧合約 `execution_depth` 參數限制。索引掃描、過濾器檢查、觸發，以及觸發器主體的指令和 IVM 執行，都會消耗共享的區塊 gas 預算。

資料觸發器級聯與發出該事件的交易、時間觸發器觸發或管道觸發器觸發保持原子性。如果某個觸發器失敗、超出觸發次數或深度限制，或耗盡 gas 預算，Iroha 會將該級聯連同其起源一起回滾。

## 重試原則 {#retry-policy}

時間觸發器可以選擇啟用重試原則。重試原則包含：

- `max_retries`：首次觸發失敗後允許的重試次數
- `retry_after_ms`：Iroha 在下一次重試符合執行條件前等待的時間

重試次數耗盡後，系統會取消註冊該觸發器。

## 查詢 {#queries}

使用當前的觸發器查詢檢查觸發狀態:

- [`FindTriggers`](/zh-hant/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/zh-hant/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/zh-hant/reference/queries.md#triggers-contracts-transactions-and-blocks)

此外,請參見:

- [事件觸發器示例](/zh-hant/blockchain/trigger-examples.md)
- [事件](/zh-hant/blockchain/events.md)
- [指示](/zh-hant/blockchain/instructions.md)
- [許可證](/zh-hant/blockchain/permissions.md)
