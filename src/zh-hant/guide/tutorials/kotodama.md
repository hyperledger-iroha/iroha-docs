---
translation_locale: zh-hant
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Kotodama 語言之旅 {#kotodama-language-tour}

Kotodama 將 `.ko` 原始碼編譯為面向 Iroha 虛擬機器（IVM）的 `.to` 位元組碼。`seiyaku` 是一個已部署的合約，具有命名的公共入口點、持久狀態和明確的存取規則。`module` 包含可重複使用的原始碼宣告，套件可以將其匯出。

單個原始檔請使用 `koto` 編譯器，包含 `Musubi.toml`、依賴和多個目標的專案請使用 [Musubi](./musubi.md)。請從同一原始碼修訂版本建置編譯器、SDK 和節點，使它們的 ABI V1 和 gas 規則保持一致。在 Iroha 檢出目錄中，可以透過 `cargo run -p kotodama_toolchain --bin koto --` 執行編譯器，或者像下文命令所假定的那樣，將建置好的 `koto` 二進位檔案放入 `PATH`。

## 完整的合約 {#a-complete-contract}

將以下內容儲存為 `counter.ko`：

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

檢查、格式化、編譯並檢視其公共介面：

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

預設建置設定為 `dev`，輸出位於 `target/kotodama/dev` 下：`counter.to`、`counter.manifest.json`，以及包含原始碼對應在內的、以雜湊為鍵的附屬檔案。`.to` 製品繫結節點所接納的介面。其清單和原始碼對應使工具能夠針對該確切製品編碼呼叫並解釋失敗原因。

已部署的實例在其 `hajimari` 鉤子完成之前一直處於待定狀態；執行該鉤子的帳戶需要適用於部署地址及該鉤子確切選擇器的 [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) 權限。實例的目前帳戶所有者可以針對已部署地址，將 `Increment` 作為 `CanUseContractPermission` 授予可以呼叫 `increment` 的帳戶。已取得這項授權的帳戶也可以將它授予其他帳戶。任何人都可以呼叫 `current`，因為其宣告明確寫有 `authorize(anyone)`。針對一個已部署地址的授權不會開放另一個地址，即使兩者執行完全相同的位元組碼。

## 品牌關鍵字 {#the-branded-keywords}

每對羅馬字和漢字寫法都是同一個關鍵字。可以自由混用這兩種拼寫；格式化會保留您所寫的拼寫。

| 羅馬字 | 漢字 | 在合約中的含義 |
| ---------- | -------- | ------------------------------- |
| `seiyaku`  | `誓約`   | 合約宣告 |
| `kotoage`  | `言挙げ` | 公共變更入口點 |
|`hajimari`|`始まり`| 初次啟用合約時執行的生命週期鉤子         |
| `kaizen`   | `改善`   | 替換程式碼時的遷移鉤子 |

公開讀取請使用 `view fn`，私有輔助函式請使用 `fn`。檢視的純度會貫穿輔助函式呼叫進行檢查。生命週期鉤子使用由執行階段控制的授權，在原始碼中沒有 `authorize` 子句。

編輯器會解釋這兩種拼寫。終端也提供相同的術語表：

```sh
koto explain kotoage
koto explain 言挙げ
```

## 宣告與呼叫 {#declarations-and-calls}

宣告將型別放在前面：`int amount`。呼叫使用參數宣告的標籤來指定實參：`amount: 30`。私有函式呼叫也接受位置參數；呼叫其他合約則要求提供每個標籤。授權子句位於回傳型別之前，例如 `authorize(anyone) -> int`。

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

`let` 建立不可變繫結；`var` 允許賦值。更新從狀態讀取的本地記錄不會自動儲存它。請將更新後的記錄寫回其純量狀態槽或 `StateMap` 條目。

`int` 用於經過檢查的整數，`decimal` 用於有符號十進位值，`quantity` 用於非負數量。算術運算絕不會靜默迴繞或切換為浮點數。`int` 除法會向零截斷。精確結果無法表示的 `decimal` 或 `quantity` 除法會以帶型別的數值故障終止；當舍入屬於應用規則的一部分時，請使用顯式的舍入操作。在 JSON API 邊界上，這些數值為十進位字串。

## 名義列舉 {#nominal-enums}

有限的應用值請使用普通 `enum`。每個變體都有顯式的非零代碼；宣告順序不決定其身份。匹配表示式必須對每個變體恰好覆蓋一次。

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

來自不同宣告的型別即使變體名稱和代碼相同，也保持相互區分。列舉值可以出現在記錄、可選值、結果、有界清單和儲存狀態中。JSON 呼叫使用確切的變體名稱，例如 `{"status":"Paused"}`，並拒絕數值代碼或限定的原始碼表示式。已簽名的清單在 `enum_types` 中記錄普通列舉；應用錯誤有其單獨的目錄。

## 缺失值與應用錯誤 {#missing-values-and-application-errors}

`Option<T>` 使值的缺失變得明確。`StateMap.get(key)` 回傳一個可選值；請根據應用規則使用匹配表示式、顯式預設值或 `.expect(Error::Variant)`。`Option::none` 與存在的單元值不同。`.unwrap_or(value)` 的預設參數會被立即求值；`.expect(error)` 僅在失敗時才對其錯誤表示式求值。

`error enum` 使用顯式的非零代碼宣告名義應用失敗。`require(condition, Error::Variant)` 會在條件為假時中止。拒絕會標識確切的錯誤型別和變體。`Result<T, E>` 使入口點能夠回傳可恢復的應用錯誤。其錯誤載荷可以是任何受支援的值型別，包括普通列舉。使用 `require` 或 `.expect` 觸發拒絕需要一個 `error enum` 變體。

從公共變更中回傳外層 `Result::err` 會回滾該次呼叫的狀態和已排隊的效果，包括成功的巢狀呼叫。錯誤值、已消耗的 gas 和讀取依賴會保留。巢狀在另一個回傳值中的 `Result` 只是普通資料。私有輔助函式保留普通的值語義。

## 授權與保管 {#authority-and-custody}

入口點權限控制誰可以呼叫該入口點。帳本操作還會針對正在執行的合約主體檢查各自的權限。授予 `Increment` 並不會授予轉移資金或更改他人中繼資料的權限。

`context::authority()` 標識直接呼叫方。在巢狀合約呼叫中，它是發起呼叫的合約的主體。使用 `context::seiyaku_subject()` 取得目前合約自身的主體。執行階段會拒絕對已處於活動狀態的合約地址發起呼叫（包括檢視），並將巢狀深度限制為 32 層呼叫。

應用角色請使用已宣告的實例權限。當應用需要共享的鏈權限時，顯式的 `import permission` 會繫結該權限；任意字串並不是授權策略。

## 帶型別的合約呼叫與事件 {#typed-contract-calls-and-events}

匯入您打算呼叫的合約的完整 `.to` 製品。匯入路徑相對於原始檔，並保留在其所屬套件的原始碼清單中。例如，在原始檔旁邊儲存 `pool.to` 後，在發起呼叫的 `seiyaku` 內宣告 `import seiyaku "pool.to" as Pool;`。在變更函式內部，繫結地址並呼叫匯入的方法：

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

編譯器會根據該已接納的製品檢查方法名、標籤、參數型別和回傳型別。在執行階段，地址必須解析到相同的程式碼雜湊和入口點。因此，替換被呼叫方的程式碼後，需要針對其新製品重新建置呼叫方。該引用是不透明的；請使用其已接納的方法，而不是無型別的選擇器或 JSON 載荷。

檢視可以呼叫另一個檢視。變更入口點可以呼叫檢視或變更。每次巢狀呼叫都會執行被呼叫方的生命週期和權限規則。使用者型別在跨越邊界時保留其完整的名義身份。對於由 `Pool` 自身宣告的公共型別，請使用 `Pool::Receipt`；對於由其 `Data` 模組宣告的無歧義公共型別，請使用 `Pool::Data::Receipt`。對於相互衝突的依賴版本，請顯式繫結確切的身份：

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

上面的計數器宣告了 `Incremented`，並在成功更新後發出該事件。已簽名的介面固定了事件模式。每次已提交的事件發出都會按發出順序記錄合約地址、程式碼雜湊、入口點、呼叫方以及與模式繫結的載荷。失敗或已回滾的呼叫不會發布其任何事件。

## 測試合約 {#test-the-contract}

將以下內容儲存為 `counter.ko` 旁邊的 `counter.test.ko`：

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

測試參數是普通的帶型別值：`step: 3` 是一個整數，游標或名義記錄在呼叫過程中保持其型別。編譯器會在執行測試之前拒絕缺失、多餘、型別錯誤或拼寫錯誤的參數。測試模組中的私有輔助函式也可以呼叫 `test::` 內建函式，因此可以共享準備邏輯；合約自身的輔助函式則不能。

每個測試都從其自己的測試資料環境開始。`actor("owner")` 根據其別名和所選鏈判別符確定性地派生一個測試帳戶。這些帳戶是本地測試資料。啟用是顯式的：在 `hajimari` 完成之前的普通呼叫會報告生命週期拒絕。測試報告包含 gas 和週期計數以及原始碼位置。失敗的 `test::assert_eq` 在能夠渲染時還會報告實際值和預期值。追蹤會顯示已更改的暫存器和語句位置，包括內嵌後的輔助函式來源。

測試資料控制項如下：

| 操作 | 用途 |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | 註冊一個確定性或顯式標識的測試參與者。 |
| `caller(account)` | 選擇初始呼叫方；也接受參與者別名。 |
| `register_account(account)` | 預置一個規範帳戶身份。 |
| `register_account_alias(alias, account[, dataspace])` | 將別名繫結到帳戶，必要時建立其測試資料帳戶。 |
| `register_domain(domain)` | 預置一個域。 |
| `register_asset_definition(asset_definition[, mintability])` | 預置一個資產定義。 |
|`set_balance(account, asset_definition, amount)`| 在測試資料配置中為帳戶提供資金。                                               |
| `set_account_metadata(account, key, value)` | 預置帳戶中繼資料。 |
| `grant_permission([account,] permission)` | 向帳戶或初始呼叫方授予帳本權限。 |
| `grant_seiyaku_permission(account, permission)` | 授予目標實例的一項已宣告權限。 |
| `grant_seiyaku_lifecycle_permission(account, hook)` | 授予對一個已宣告生命週期鉤子的存取權限。 |
| `grant_seiyaku_effect_permission(permission)` | 向目標合約主體授予一項帳本權限。 |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | 允許目標主體轉移該資產餘額；若為全域餘額，請省略 `dataspace`。 |
| `state_set(path, value)` | 在目標實例下預置一個已編碼的持久值。 |
| `upgrade_from("previous.to")` | 驗證預置的先前狀態，並將目前目標暫存為替換程式碼。 |
| `vrf_epoch_seed(epoch, seed)` | 為一個確切紀元預置 32 位元組的 VRF 種子；未預置的紀元保持缺失。 |
| `public_input(name, value)` | 提供一個已編碼的公共輸入封裝。 |

對於遷移測試，請在 `upgrade_from` 之前預置舊的純量值，並將先前的完整製品納入測試的原始碼清單。然後對替換程式碼呼叫 `kaizen`。不相容的儲存模式會被拒絕；失敗的遷移會保留待處理的轉換並回滾其效果，因此測試可以檢查修正後的重試。

## 持久變更與診斷 {#durable-changes-and-diagnostics}

替換程式碼會保留已儲存的狀態。升級檢查會拒絕被刪除或更改型別的儲存欄位。新增的對映從空開始；新增的純量狀態需要 `kaizen` 和一個有效的初始化值，遷移才能完成。失敗的遷移會使轉換保持待處理狀態，以便重試。在部署之前，請將替換程式碼與先前的完整製品進行對照檢查：

```sh
koto build --upgrade-from previous.to counter.ko
```

編譯器會報告診斷代碼及其原始碼範圍，並在有可用修復時一併給出。使用 `koto explain CODE` 取得解釋。LSP 診斷、命令列檢查和測試編譯共享同一個編譯器。

執行階段故障帶有封閉的故障型別、程式碼雜湊、入口點身份和執行位置。匹配的原始碼對應會將指令偏移解析到原始碼。巢狀失敗會保留發起合約的位置。名義應用拒絕與 VM 故障保持區分。

規範性參考是固定版本的 [Kotodama V1 語言規範](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md)；`koto --help` 和 `koto <command> --help` 會列出所有選項。接下來請繼續閱讀 [Musubi 套件](./musubi.md)、[確定性與隨機性教學](./randomness.md)和[智慧合約生命週期](../../blockchain/smart-contracts.md)。
