---
translation_locale: zh-hant
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 智慧合約 {#smart-contracts}

智慧合約是在 Iroha 虛擬機器（IVM）上執行，並於交易中變更帳本狀態的程式。您可以用 Kotodama 撰寫智慧合約、加以部署，並呼叫其函式，這些函式稱為*進入點*。若要逐步部署並呼叫合約，請參閱[建置與部署智慧合約](/zh-hant/cookbook/smart-contracts.md)。

<FlowScene name="contract">

1. 將 Kotodama 原始碼編譯為 IVM 位元組碼。
2. 部署交易將位元組碼儲存在帳本上，並為其指定位址。
3. 用戶端簽署一筆交易，呼叫該位址上的進入點。
4. 每個驗證節點都在 IVM 中執行該程式，並得到相同的狀態變更。
5. 該呼叫會回報應用程式可以追蹤的事件。

</FlowScene>

一筆交易承載一個 `Executable` 酬載：

- `Executable::Instructions`：一組有序的 Iroha 特殊指令
- `Executable::ContractCall`：以參照方式呼叫已部署的合約執行個體
- `Executable::Batch`：由指令與合約呼叫依序混合組成，全部一起成功或失敗
- `Executable::Ivm`：Iroha VM 位元組碼

資料模型還定義了 `Executable::IvmProved`，用於附有輸出證明的位元組碼。沒有任何網路接受它：Torii 會以 `PRTRY:PROVED_EXECUTION_UNAVAILABLE` 拒絕此類交易。

Kotodama 是 Iroha 的高階智慧合約語言。`.ko` 原始檔會編譯為確定性的 IVM 位元組碼，慣例上儲存為 `.to` 構件以供部署。Kotodama 只以 IVM 為目標，不以 RISC-V 或 WebAssembly 為目標。

每則編譯器診斷都有一個穩定的代碼，詳見 [Kotodama 診斷](/zh-hant/reference/kotodama-diagnostics.md)參考。

IVM 是唯一的虛擬機器，而版本 1 是唯一的應用程式二進位介面（ABI）。ABI 定義程式可以使用的系統呼叫與資料格式。節點會在接受程式時加以檢查，並在執行程式時再次檢查。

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

## 何時使用智慧合約 {#when-to-use-smart-contracts}

當交易可以直接表達時，請使用一般指令：

- 註冊或取消註冊物件
- 鑄造、銷毀或移轉資產
- 更新中繼資料
- 授予或撤銷權限
- 執行觸發器
- 設定鏈上參數

當交易需要封裝好的邏輯，而該邏輯難以用靜態指令序列表達，或者應以參照方式呼叫已部署的合約執行個體時，請使用智慧合約。

## IVM 可執行內容 {#ivm-executables}

`Executable::Ivm` 帶有原始的 IVM 位元組碼。節點會在為該鏈所設定的執行階段限制內執行該位元組碼。請讓位元組碼保持精簡且具確定性；合約是交易執行的一部分，因此會影響共識。

已編譯的程式以 48 位元組的標頭開頭。標頭會載明標頭版本、執行限制、ABI 版本，以及程式編譯時所針對之 ABI 的雜湊。

<ByteLayout name="ivm">

1. 前四個位元組拼成 `IVM`，後面接著一個零位元組。
2. 標頭主要版本為 `1`。
3. 標頭次要版本為 `1`。
4. 模式為 `00`；若程式以零知識軌跡執行，則為 `01`。
5. 週期上限適用於零知識軌跡。其他程式則為零。
6. ABI 版本為 `1`。
7. ABI 雜湊指明程式所預期的確切系統呼叫集合。

</ByteLayout>

指令寬度為 32 位元，並使用 32 個 64 位元通用暫存器。暫存器 `r0` 的讀取值一律為零。請參閱[標頭規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md)與 [IVM README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md)。

下列限制適用於每次執行。網路可以變更這些值：

| 限制 | 預設值 |
| --- | --- |
| Gas | 簽署者在交易中設定的 gas 上限，且不得超過區塊的 gas 上限 |
| 記憶體 | 1 MiB |
| 輸出 | 4,096 個項目與 8 MiB |
| 已部署合約的位元組碼大小 | 16 MiB |

Gas 用來計量程式的工作量。程式若耗盡 gas 就會停止，且其所有變更都會復原。

## IVM 系統呼叫 {#ivm-syscalls}

IVM 位元組碼透過編號的系統呼叫來呼叫主機環境。以下 ABI 版本 1 的系統呼叫由固定版本的 Iroha 原始碼產生。

::: details ABI 版本 1 的系統呼叫

```generated-reference
ivm-syscalls
```

:::

## 呼叫已部署的合約 {#deployed-contract-calls}

`Executable::ContractCall` 會依位址呼叫已部署的合約執行個體。如果合約程式碼已另外註冊，且交易應以參照方式呼叫而不是每次都攜帶位元組碼，請使用此方式。該呼叫會指明合約位址、預期的程式碼雜湊、進入點及其引數。如果合約當時的程式碼不同，呼叫就會失敗。

合約位址以 `irohac` 開頭。它衍生自網路 ID、資料空間、部署者帳戶與部署編號，因此同一個合約在每個網路上的位址都不同。

Kotodama 有四種進入點：

| 宣告 | 用途 |
| --- | --- |
| `kotoage fn`（`言挙げ fn`） | 可以變更狀態的公開函式 |
| `view fn` | 只讀取狀態的公開函式 |
| `hajimari`（`始まり`） | 首次啟用後執行一次，用來設定狀態 |
| `kaizen`（`改善`） | 升級後執行一次，用來遷移狀態 |

每個公開函式都會宣告誰可以呼叫它。`authorize(anyone)` 接受每個帳戶。`authorize(Name)` 只接受持有合約權限 `Name` 的帳戶。合約擁有者使用 [`CanUseContractPermission`](/zh-hant/reference/permissions.md) 授予該權限。

## 合約生命週期與擁有權 {#contract-lifecycle-and-ownership}

每個已部署的位址都會保留一筆 `ContractLifecycleControlV1` 記錄，即使合約處於停用狀態也一樣。此記錄包含不可變的首次部署來源資訊、目前與待定的擁有者、任何可撤銷的議會委派、作用中的程式碼雜湊、上一個作用中程式碼的雜湊、非零的比較並交換修訂版，以及任何保留的緊急凍結。直接部署會將送出交易的帳戶指定為擁有者，並將其記錄為部署來源。議會部署則會將議會指定為擁有者，並且僅將提案者、提案內容 ID 與成功的治理審議程序 ID 記錄為來源資訊。

任何已註冊的帳戶只要支付費用，就可以註冊並部署合約構件。已設定的受保護命名空間則屬例外：在這些命名空間中，只有經認證的議會部署路徑才能建立第一筆生命週期記錄。

生命週期擁有者可以是單一帳戶，也可以是議會。帳戶擁有權的變更，是先使用 `OfferContractOwnership`，再由待定擁有者執行 `AcceptContractOwnership`；目前擁有者可以使用 `CancelContractOwnershipOffer` 撤回尚未接受的要約。接受要約後，會清除任何議會委派。當帳戶擁有某個合約，或在尚未處理的要約中是待定擁有者時，移除該帳戶會遭到拒絕。

擔任擁有者的帳戶可以允許議會升級、啟用或停用合約，之後再撤銷該委派。委派絕不允許議會移轉擁有權或變更委派本身。議會所擁有之合約的變更，以及由議會接受擁有權，都是透過經認證的治理效果來施行。

原始的 `ActivateContractInstance` 與 `DeactivateContractInstance` 指令僅供目前擁有該合約的帳戶使用。這些指令必須帶有與記錄完全相符的 `expected_revision`；過時或為零的修訂版一律拒絕。原始啟用無法建立生命週期記錄，並且會在變更 `active_code_hash` 之前驗證已註冊的構件、資訊清單與 ABI。新程式碼必須讓合約的狀態保持可讀：不得移除或重新命名現有的狀態鍵，也不得變更其型別。如果新增單一值，則必須具有 `kaizen` 掛鉤來設定該值。停用會清除作用中的程式碼雜湊，但保留擁有權與來源資訊。每次成功的生命週期轉換都會推進修訂版，並發出完整的轉換後狀態。

啟用時也可以預備一個在資訊清單中宣告的生命週期掛鉤。首次啟用時，如果資訊清單包含 `EntryPointKind::Hajimari` 進入點（`hajimari`/`始まり`），則會預備 `Hajimari`。如果將作用中的位址重新繫結至其資訊清單包含 `EntryPointKind::Kaizen` 進入點（`kaizen`/`改善`）的程式碼，則會預備 `Kaizen`。繫結會立即變更，但合約尚未就緒：在該確切的預備掛鉤成功之前，所有 `Kotoage` 與 `View` 呼叫都會遭到拒絕。當掛鉤仍待處理時，再次啟用也會遭到拒絕。

在相同的合約位址與新的程式碼雜湊上，使用 `Executable::ContractCall` 呼叫已就緒的掛鉤，並採用確切的 `hajimari` 或 `kaizen` 進入點，以及其資訊清單所宣告的引數。呼叫者需要針對該確切位址與掛鉤的 `CanInvokeContractEntrypoint` 權限。擁有該合約的帳戶可以授予此權限，也可以授予給自己。待處理標記包含由執行階段產生的確定性 `transition_id` 與新的 `code_hash`；`Kaizen` 標記還包含 `previous_code_hash`。用戶端既不計算也不送出 `transition_id`。成功的掛鉤會以原子方式消耗該標記，而失敗的掛鉤則會讓標記維持待處理，以便之後重試。

緊急層級的議會提案，只有在經過完整的議會管線，並取得原始政策陪審團席位至少三分之二的贊成票之後，才能實施凍結。凍結會與目前的修訂版、程式碼雜湊及一個非零的事故摘要繫結，且最長持續 3,600 個區塊。它只能暫停呼叫與觸發器執行：無法延長，也無法變更程式碼、擁有權或委派。從實施高度起，直到到期高度之前（不含到期高度），呼叫與相符的觸發器執行都會受到封鎖。到期後會自動恢復執行，但不會清除該凍結記錄。之後必須由經認證的 `CompleteEmergencyHoldRetrospective` 動作繫結確切的凍結 ID 與摘要，以及一個非零的調查結果根，記錄才會清除；在完成該事後檢討之前，無法實施另一次凍結。

啟用應用程式 API 後，經過身分驗證的用戶端可以使用 `GET /v1/gov/contracts/{contract_address}` 讀取保留的狀態。其 `found` 欄位表示存在生命週期記錄，而不表示該位址目前有作用中的程式碼。

## 維運指引 {#operational-guidance}

- 讓合約保持確定性。合約行為不得依賴本機時鐘時間、主機檔案系統狀態、網路呼叫或其他對等節點本機的輸入。
- 讓酬載保持精簡。大型位元組碼會增加交易大小與區塊傳播成本。
- 簡單的帳本變更建議使用具型別的指令。它們更容易稽核，執行成本也更低。
- 將合約擁有權與掛鉤權限視為高風險的維運控制項。擁有者可以替換合約的程式碼。

另請參閱：

- [建置與部署智慧合約](/zh-hant/cookbook/smart-contracts.md)
- [指令](/zh-hant/blockchain/instructions.md)
- [觸發器](/zh-hant/blockchain/triggers.md)
- [權限](/zh-hant/blockchain/permissions.md)
- [資料模型結構描述](/zh-hant/reference/data-model-schema.md)
