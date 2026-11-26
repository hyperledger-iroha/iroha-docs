---
translation_locale: zh-hant
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# 智慧合同 {#smart-contracts}

Iroha 交易執行`Executable`的有效載荷.目前的資料模型支援:

- `Executable::Instructions`:一個順序的 Iroha 特殊指令集
- `Executable::ContractCall`:向部署的合同例項進行附屬參考呼叫
- `Executable::Ivm`:Iroha VM 位元組碼
- `Executable::IvmProved`:Iroha VM 位元組碼,具有預先計算的指令覆蓋和證明承諾.

Kotodama 是 Iroha 一個高層級的智慧合同語言 `.ko` 原始檔編譯到確定性 IVM 通常儲存的位元組碼 `.to` 用於部署的構件. Kotodama 目標 IVM 沒有針對性 RISC-V 或 WebAssembly.

每則編譯器診斷都有一個穩定的代碼，詳見 [Kotodama 診斷](/zh-hant/reference/kotodama-diagnostics.md)參考。

第一個版本僅支援 ABI 版本 1. 系統呼叫和指標-ABI 政策是透過錄取和執行執行的無條件 V1 合同;沒有替代執行模式.

## 使用記錄 {#working-with-records}

將每個儲存的實體儲存在一條記錄中。先將其讀取到一個 `var` 繫結中，更新其欄位，再顯式地將記錄存回。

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

`expect(CounterError::Missing)` 會以該錯誤拒絕缺失的值。對映條目的欄位不能原地賦值，因此 `Values[id].value = ...` 會被拒絕；請改為複製記錄、修改後再存回。實例作用域的 `CounterAdmin` 權限同時保護這兩次寫入。目前帳戶所有者或持有該確切權限的帳戶，可以將其作為 `CanUseContractPermission` 授予呼叫方，並指定已部署的 `contract` 地址和 `permission: "CounterAdmin"`。

## 什麼時候使用智慧合同 {#when-to-use-smart-contracts}

在交易可以直接表達時,使用正常指令:

- 登記或撤銷物件
- 鑄造、銷毀或轉移資產
- 更新的後設資料
- 授予或撤銷許可證
- 執行觸發器
- 設定鏈上引數

使用智慧合同,當交易需要包裝邏輯時難以將其表達為靜態指令序列,或者如果部署的合約例項應該透過參考呼叫.

## IVM 執行式 {#ivm-executables}

`Executable::Ivm`載有原始的 IVM 位元組碼.節點執行該位元組碼在連鎖配置的執行階段限制內.保持位元組碼小和確定性;合同是交易執行的一部分,因此影響共識.

`Executable::IvmProved` 適用於檢測載體流,它載有:

- IVM 位元組碼
- 一個確定性指令覆蓋
- 執行事件承諾
- gas政策承諾

證明將重疊連結到執行的位元組碼. 根據管道政策,驗證人員可以作為額外的安全檢查來驗證證明和重播執行.

## IVM 系統呼叫 {#ivm-syscalls}

IVM 位元組碼透過編號的系統呼叫來呼叫主機環境。以下 ABI 版本 1 的系統呼叫由固定版本的 Iroha 原始碼產生。

::: details ABI 版本 1 的系統呼叫

```generated-reference
ivm-syscalls
```

:::

## 部署的合同呼叫 {#deployed-contract-calls}

`Executable::ContractCall`透過地址呼叫部署的合同例項. 在合同程式碼被單獨註冊時,使用此指令,並且交易應以引用方式呼叫它,而不是每次攜帶位元組程式碼.

## 合同使用週期和所有權 {#contract-lifecycle-and-ownership}

每個已部署地址都會保留一條 `ContractLifecycleControlV1` 記錄，即使合約處於非活動狀態也是如此。該記錄包含不可變的首次部署來源、目前和待定所有者、任何可撤銷的議會委託、活動程式碼雜湊、非零的比較並交換修訂號，以及任何保留的緊急凍結。直接部署會使部署帳戶成為所有者，並將其記錄為部署來源。議會部署會使議會成為所有者，並將其提議者、提案內容 ID 和成功的治理嘗試 ID 記錄為來源。

向受保護名稱空間進行原始部署會被拒絕。該名稱空間中的地址只能透過經認證的議會部署路徑建立。

生命週期所有者可以是一個帳戶，也可以是議會。帳戶所有者使用 `OfferContractOwnership`，並可透過 `CancelContractOwnershipOffer` 撤回要約。議會所有者使用經認證的 `OfferOwnership` 和 `CancelOwnershipOffer` 操作。待定帳戶透過 `AcceptContractOwnership` 接受要約，待定的議會則透過經認證的 `AcceptParliamentOwnership` 接受。接受要約會清除任何議會委託。帳戶在擁有合約或作為未完成要約中的待定所有者期間，不能被取消註冊。

帳戶所有者可以允許議會啟用或停用合約，之後也可以撤銷該委託，但委託絕不允許議會轉移所有權或更改委託。由議會擁有的變更以及議會的接受操作，均透過經認證的治理效果實施。

原始 `ActivateContractInstance` 和 `DeactivateContractInstance` 指令僅供目前帳戶擁有者使用。它們必須攜帶記錄中完全相符的 `expected_revision`；過時或為零的修訂版會以失敗關閉方式失敗。原始啟用無法建立生命週期記錄，並且會在變更 `active_code_hash` 前驗證已註冊的成品、資訊清單和 ABI。停用會清除作用中程式碼雜湊，但保留擁有權和來源。每次成功的生命週期轉換都會推進修訂版並發出完整的轉換後狀態。

啟用也可以在一個清單宣告的生命週期子中進行. `EntryPointKind::Hajimari` 進入點 (`hajimari`/`始まり`) 階段 `Hajimari`. 重新將一個活躍地址轉換為其表包含一個 `EntryPointKind::Kaizen` 進入點 (`kaizen`/`改善`) 階段 `Kaizen`. 約束力立即變化,但合同還沒有完成: `Kotoage` 和 `View` 呼叫被拒絕直到確切的階段式子成功.另一個啟用也被拒絕,而子還在等待.

在同一合約地址和新程式碼雜湊上，透過 `Executable::ContractCall` 呼叫分階段的鉤子，使用準確的 `hajimari` 或 `kaizen` 入口點以及其清單宣告的參數。呼叫方必須持有針對該鉤子、按地址和選擇器限定作用域的 `CanInvokeContractEntrypoint` 權限；僅憑所有權不足以授權該呼叫。目前的帳戶生命週期所有者、該確切權限的持有者、智慧合約程式碼管理者或創世均可授予該權限。待處理標記包含由執行階段生成的確定性 `transition_id` 和新的 `code_hash`；`Kaizen` 標記還包含 `previous_code_hash`。用戶端既不計算也不提交 `transition_id`。鉤子成功時會原子地消耗該標記，鉤子失敗時標記則保持待處理狀態，以便稍後重試。

緊急級別的議會提案在繫結目前修訂號、程式碼雜湊和非零事件摘要時，可以施加最長 3,600 個區塊的凍結。其政策陪審團證書需要獲得至少三分之二原始席位的贊成票。凍結不會更改程式碼、所有權或委託。從施加高度起直至到期高度（不含到期高度），直接呼叫和由觸發器發起的呼叫都會被阻止。到期會恢復執行，但不會抹除凍結。之後必須由經認證的 `CompleteEmergencyHoldRetrospective` 操作繫結確切的凍結 ID 和摘要以及非零的調查結論根，記錄才會被清除；在該回顧仍未完成期間，不能施加另一次凍結。

當應用程式 API 啟動時,請用 `GET /v1/gov/contracts/{contract_address}`讀取保留狀態.其 `found` 欄位意味著存在生命週期記錄,而不是地址目前具有活躍程式碼.

## 運營指導 {#operational-guidance}

- 保持合約的確定性.合對等節點為不應取決於本地牆鍾時間,主機檔案系統狀態,網路呼叫或其他對等節點本地輸入.
- 請保持 payload 精簡。大型 bytecode 會增加交易大小和區塊傳播成本。
- 對於簡單的賬本更改,最喜歡輸入說明.它們的審計更容易,執行也更便宜.
- 將合同升級和註冊許可作為高風險的操作控制.

此外,請參見:

- [指示](/zh-hant/blockchain/instructions.md)
- [觸發器](/zh-hant/blockchain/triggers.md)
- [許可證](/zh-hant/blockchain/permissions.md)
- [資料模型方案](/zh-hant/reference/data-model-schema.md)
